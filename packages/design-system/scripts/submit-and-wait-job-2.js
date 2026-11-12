const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT_DIR = path.resolve(__dirname, '..');
const SESSION_FILE = path.join(ROOT_DIR, 'figma/.bridge-session.json');
const ARTIFACTS_DIR = path.join(ROOT_DIR, 'figma/screens/native-validation');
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

function hashFile(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

async function main() {
  const token = getSessionToken();
  if (!token) {
    console.error('Missing session token.');
    process.exit(1);
  }

  const status = await request('GET', '/api/status');
  console.log('=== Airdata Native Job 2 (Idempotence Verification) ===');
  console.log(`Bridge Server: http://localhost:${PORT}`);
  console.log(`Server Build: ${status.serverBuild || status.buildBadge}`);
  console.log(`Target Document: ${status.targetFileKey}`);

  // 1. Queue Job 2
  console.log('\nSubmitting Job 2: COMPOSE_SCREENS...');
  const submitRes = await request('POST', '/api/jobs', {
    action: 'COMPOSE_SCREENS',
    targetFileKey: status.targetFileKey
  }, token);

  const jobId = submitRes.jobId;
  console.log(`Job 2 queued with ID: ${jobId}`);

  // 2. Poll for completion
  console.log('Waiting for Figma Desktop to execute and complete Job 2...');
  const start = Date.now();
  let completed = null;

  while (Date.now() - start < 180000) {
    await new Promise(r => setTimeout(r, 2000));
    try {
      const j = await request('GET', `/api/jobs/${jobId}`, null, token);
      if (j.status === 'COMPLETED') {
        completed = j;
        break;
      }
      if (j.status === 'FAILED') {
        throw new Error(`Job 2 failed in Figma: ${j.error}`);
      }
      const elapsed = Math.round((Date.now() - start) / 1000);
      process.stdout.write(`\r[${elapsed}s] Job 2 status: ${j.status}...`);
    } catch (e) {
      if (e.message.includes('failed')) throw e;
    }
  }

  if (!completed) {
    throw new Error('Timeout waiting for Job 2 completion');
  }

  console.log(`\n\nJob 2 completed successfully!`);

  // 3. Backup Run 2 artifacts
  const run2Dir = path.join(ARTIFACTS_DIR, `run-2-${jobId}`);
  fs.mkdirSync(run2Dir, { recursive: true });

  const resultJsonPath = path.join(ARTIFACTS_DIR, 'airdata-integrated-result.json');
  fs.copyFileSync(resultJsonPath, path.join(run2Dir, 'airdata-integrated-result.json'));

  const expectedFrames = ['4131_6707', '4131_7021', '4131_7335', '4131_7675'];
  const run2Pngs = [];
  for (const fId of expectedFrames) {
    const pngName = `airdata-screen-${fId}.png`;
    const srcPng = path.join(ARTIFACTS_DIR, pngName);
    if (fs.existsSync(srcPng)) {
      fs.copyFileSync(srcPng, path.join(run2Dir, pngName));
      run2Pngs.push(pngName);
    }
  }

  // 4. Detailed comparison between Run 1 and Run 2
  const run1Dir = path.join(ARTIFACTS_DIR, 'run-1-job-1794473453552-e3556d4a');
  const r1Json = JSON.parse(fs.readFileSync(path.join(run1Dir, 'airdata-integrated-result.json'), 'utf8'));
  const r2Json = JSON.parse(fs.readFileSync(path.join(run2Dir, 'airdata-integrated-result.json'), 'utf8'));

  console.log('\n======================================================');
  console.log('=== IDEMPOTENCE & INTEGRITY VERIFICATION REPORT ===');
  console.log('======================================================');
  console.log(`Run 1 Job ID: job-1794473453552-e3556d4a`);
  console.log(`Run 2 Job ID: ${jobId}`);
  console.log('------------------------------------------------------');
  console.log(`Run 1 created=${r1Json.created}, reused=${r1Json.reused}`);
  console.log(`Run 2 created=${r2Json.created}, reused=${r2Json.reused}`);
  console.log(`Run 1 screenIds: ${JSON.stringify(r1Json.screenIds)}`);
  console.log(`Run 2 screenIds: ${JSON.stringify(r2Json.screenIds)}`);

  const sameFrames = JSON.stringify(r1Json.screenIds) === JSON.stringify(r2Json.screenIds);
  console.log(`Exact Frame IDs match: ${sameFrames ? 'YES (100% IDEMPOTENT)' : 'NO'}`);

  const r2Postflight = r2Json.postflight;
  console.log(`Run 2 Postflight Passed: ${r2Postflight?.passed}`);
  console.log(`Run 2 Issues Count: ${r2Postflight?.issues?.length || 0}`);
  console.log(`Run 2 Protected Masters Unchanged: ${r2Postflight?.protectedUnchanged}`);
  console.log(`Run 2 Reused Screens Unchanged: ${r2Postflight?.reusedUnchanged}`);

  console.log('\n--- Screenshot Hash Comparison ---');
  for (const fId of expectedFrames) {
    const pngName = `airdata-screen-${fId}.png`;
    const h1 = hashFile(path.join(run1Dir, pngName));
    const h2 = hashFile(path.join(run2Dir, pngName));
    console.log(`  Frame ${fId}:`);
    console.log(`    Run 1 SHA256: ${h1}`);
    console.log(`    Run 2 SHA256: ${h2}`);
    console.log(`    Identical:    ${h1 === h2 ? 'YES' : 'NO'}`);
  }

  // 5. Write native run comparison summary
  const summaryReport = {
    verifiedAt: new Date().toISOString(),
    document: status.targetFileKey,
    serverBuild: status.serverBuild || status.buildBadge,
    run1: {
      jobId: 'job-1794473453552-e3556d4a',
      created: r1Json.created,
      reused: r1Json.reused,
      screenIds: r1Json.screenIds,
      postflightPassed: r1Json.postflight?.passed,
      issuesCount: r1Json.postflight?.issues?.length || 0
    },
    run2: {
      jobId,
      created: r2Json.created,
      reused: r2Json.reused,
      screenIds: r2Json.screenIds,
      postflightPassed: r2Postflight?.passed,
      issuesCount: r2Postflight?.issues?.length || 0,
      protectedUnchanged: r2Postflight?.protectedUnchanged,
      reusedUnchanged: r2Postflight?.reusedUnchanged
    },
    idempotencePassed: (r2Json.created === 0 && r2Json.reused === 4 && sameFrames),
    artifacts: {
      run1Dir,
      run2Dir,
      pngs: run2Pngs
    }
  };

  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'native-qa-two-runs-summary.json'), JSON.stringify(summaryReport, null, 2), 'utf8');
  console.log(`\nWritten comprehensive QA summary: ${path.join(ARTIFACTS_DIR, 'native-qa-two-runs-summary.json')}`);
}

main().catch(err => {
  console.error('\nError running Job 2:', err);
  process.exit(1);
});

