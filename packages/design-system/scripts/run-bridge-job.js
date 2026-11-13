const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SESSION_FILE = path.join(ROOT_DIR, 'figma/.bridge-session.json');
const PORT = Number(process.env.AIRDATA_BRIDGE_PORT || 3846);

function getSessionToken() {
  if (fs.existsSync(SESSION_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
      if (data.token) return data.token;
    } catch (_) {}
  }
  return null;
}

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['x-airdata-token'] = token;

    const req = http.request({
      hostname: 'localhost',
      port: PORT,
      path,
      method,
      headers
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = data ? JSON.parse(data) : {};
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(json);
          } else {
            reject(new Error(json.error || `HTTP ${res.statusCode}: ${data}`));
          }
        } catch (e) {
          reject(new Error(`Failed to parse response: ${data}`));
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function main() {
  const args = process.argv.slice(2);
  let action = 'COMPOSE_SCREENS';
  let waitTimeout = 120000;
  const jobParams = {};

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--action' && args[i + 1]) action = args[++i];
    if (args[i] === '--timeout' && args[i + 1]) waitTimeout = Number(args[++i]);
    if (args[i] === '--batch' && args[i + 1]) jobParams.batch = Number(args[++i]);
    if (args[i] === '--batchSize' && args[i + 1]) jobParams.batchSize = Number(args[++i]);
    if (args[i] === '--force') jobParams.force = true;
    if (args[i] === '--params' && args[i + 1]) {
      try { Object.assign(jobParams, JSON.parse(args[++i])); } catch (_) {}
    }
  }

  console.log(`=== Airdata Figma Bridge Client ===`);
  console.log(`Action: ${action}`);
  if (Object.keys(jobParams).length > 0) console.log(`Params: ${JSON.stringify(jobParams)}`);
  console.log(`Target: http://localhost:${PORT}`);

  // 1. Check bridge server health (auto-start if not running)
  let status;
  try {
    status = await request('GET', '/api/status');
  } catch (err) {
    console.log(`Bridge server not detected on port ${PORT}. Auto-starting background server...`);
    const cp = require('node:child_process');
    const srvProcess = cp.spawn(process.execPath, [path.join(__dirname, 'figma-bridge-server.js')], {
      detached: true,
      stdio: 'ignore'
    });
    srvProcess.unref();

    // Wait up to 3 seconds for server to start
    for (let retry = 0; retry < 6; retry++) {
      await new Promise(r => setTimeout(r, 500));
      try {
        status = await request('GET', '/api/status');
        if (status && status.status === 'ok') break;
      } catch (_) {}
    }

    if (!status) {
      console.error(`\n[ERROR] Failed to auto-start bridge server on port ${PORT}: ${err.message}`);
      console.error(`Please run manually: node packages/design-system/scripts/figma-bridge-server.js\n`);
      process.exit(1);
    }
  }

  console.log(`Bridge server status: OK (Build: ${status.buildBadge})`);
  console.log(`Target file: ${status.targetFileKey}`);

  // 2. Check plugin connection
  const token = getSessionToken();
  if (!token) {
    console.error(`\n[ERROR] Missing session token at ${SESSION_FILE}.`);
    process.exit(1);
  }

  if (!status.pluginConnected) {
    console.log(`\n[WAITING] Figma plugin is not currently connected.`);
    console.log(`Please ensure Figma Desktop is open with file '${status.targetFileKey}'`);
    console.log(`and 'Airdata · Integrated Master & Screen Runner' plugin is open.`);
    console.log(`Waiting up to ${waitTimeout / 1000}s for plugin heartbeat...`);

    const startWait = Date.now();
    let connected = false;
    while (Date.now() - startWait < waitTimeout) {
      await new Promise(r => setTimeout(r, 1000));
      const s = await request('GET', '/api/status');
      if (s.pluginConnected) {
        connected = true;
        console.log(`[CONNECTED] Plugin connected from Figma Desktop!`);
        console.log(`Plugin Build: ${s.pluginBuild || 'unknown'} (Server Build: ${s.serverBuild || s.buildBadge})`);
        break;
      }
    }

    if (!connected) {
      console.error(`\n[ERROR] Timed out waiting for Figma plugin to connect.`);
      process.exit(1);
    }
  } else {
    console.log(`Plugin connection: ACTIVE`);
  }

  // 3. Submit job
  console.log(`\nSubmitting job: ${action}...`);
  let jobRes;
  try {
    jobRes = await request('POST', '/api/jobs', {
      action,
      params: jobParams,
      force: Boolean(jobParams.force),
      targetFileKey: status.targetFileKey
    }, token);
  } catch (err) {
    console.error(`[ERROR] Failed to queue job: ${err.message}`);
    process.exit(1);
  }

  const jobId = jobRes.jobId;
  console.log(`Job queued with ID: ${jobId}`);

  // 4. Poll job status
  console.log(`Waiting for Figma to execute and return artifacts...`);
  const startExec = Date.now();
  let completedJob = null;

  while (Date.now() - startExec < waitTimeout) {
    await new Promise(r => setTimeout(r, 1000));
    try {
      const j = await request('GET', `/api/jobs/${jobId}`, null, token);
      if (j.status === 'COMPLETED') {
        completedJob = j;
        break;
      }
      if (j.status === 'FAILED') {
        console.error(`\n[FAILED] Job ${jobId} failed in Figma Desktop: ${j.error}`);
        process.exit(1);
      }
      process.stdout.write('.');
    } catch (e) {
      // transient polling error
    }
  }

  if (!completedJob) {
    console.error(`\n[TIMEOUT] Job ${jobId} did not complete within ${waitTimeout / 1000}s.`);
    process.exit(1);
  }

  const durationSec = ((Date.now() - startExec) / 1000).toFixed(1);
  console.log(`\n\n=== Job Completed Successfully in ${durationSec}s ===`);
  console.log(`Job ID: ${completedJob.id}`);
  console.log(`Action: ${completedJob.action}`);

  if (completedJob.result) {
    const res = completedJob.result;
    if (res.action === 'AUDIT_EXPANSION') {
      const summary = res.summary || {};
      console.log(`\n--- Expansion Audit Result ---`);
      console.log(`Target Page: ${res.pageName} (${res.pageId})`);
      console.log(`Batch: ${res.batchInfo?.batch || 'all'}/${res.batchInfo?.totalBatches || 1} (${res.batchInfo?.setsInBatch || 0} sets in batch, ${res.batchInfo?.totalSetsOnPage || 20} total on page)`);
      console.log(`Confirmed Sets: ${summary.totalConfirmedSets}, Variants: ${summary.totalConfirmedVariants}`);
      console.log(`Status: ${summary.passedSets} Passed, ${summary.warningSets} Warning, ${summary.failedSets} Failed, ${summary.uninspectedSets} Uninspected`);
      console.log(`Variable Fills/Strokes: ${summary.totalBoundPaints}/${summary.totalPaints}`);
      console.log(`Typography Styles: ${summary.totalBoundTextNodes}/${summary.totalTextNodes}`);
      console.log(`Screenshots Captured: ${res.screenshots ? res.screenshots.length : 0}`);

      if (res.sets && res.sets.length > 0) {
        console.log(`\nSets Audited:`);
        for (const s of res.sets) {
          console.log(` [${s.status}] ${s.family}: actual=${s.actualVariants}, expected=${s.expectedVariants} (ID: ${s.id})`);
          if (s.errors && s.errors.length > 0) {
            s.errors.forEach(e => console.log(`    ❌ Error: ${e}`));
          }
          if (s.observations && s.observations.length > 0) {
            s.observations.forEach(o => console.log(`    ℹ Obs: ${o}`));
          }
        }
      }
    } else {
      console.log(`Created: ${res.created}, Reused: ${res.reused}`);
      if (res.postflight) {
        console.log(`Postflight passed: ${res.postflight.passed ? 'YES (0 issues)' : 'NO'}`);
        console.log(`Issues count: ${res.postflight.issues ? res.postflight.issues.length : 0}`);
        console.log(`Protected masters unchanged: ${res.postflight.protectedUnchanged}`);
        console.log(`Reused screens unchanged: ${res.postflight.reusedUnchanged}`);
      }
    }
  }

  console.log(`\nSaved Artifacts (${completedJob.artifacts.length}):`);
  for (const art of completedJob.artifacts) {
    console.log(` - ${art}`);
  }

  console.log(`\nVerification finished.`);
}

if (require.main === module) {
  main().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
  });
}

module.exports = { request, getSessionToken };
