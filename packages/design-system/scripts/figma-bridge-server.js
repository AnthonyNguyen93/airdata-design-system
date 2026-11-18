const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT_DIR = path.resolve(__dirname, '..');
const SESSION_FILE = path.join(ROOT_DIR, 'figma/.bridge-session.json');
const ARTIFACTS_DIR = path.join(ROOT_DIR, 'figma/screens/native-validation');

const PORT = Number(process.env.AIRDATA_BRIDGE_PORT || 3846);
const TARGET_FILE_KEY = 'MMpjP9AnveDuv43uqRxMsQ';
const ALLOWED_ACTIONS = [
  'COMPOSE_SCREENS',
  'AUDIT_RENDERING',
  'REPAIR_RENDERING',
  'RUN_ALL',
  'CHECK_STATUS',
  'AUDIT_LIBRARY',
  'AUDIT_EXPANSION',
  'ORGANIZE_PAGES',
  'BUILD_CATALOG',
  'BUILD_STATES_DOCS',
  'DIAGNOSE_STATES_DOCS',
  'PROBE_LINKAGE',
  'AUDIT_PAGE_LAYOUT',
  'REPAIR_PAGE_LAYOUT',
  'AUDIT_ALL_ACTIVE_PAGES_LAYOUT'
];
const BUILD_BADGE = '20261118.1405-r33-select-cross-page-v1';

// Ensure cryptographically secure random session token
function getOrCreateSessionToken(forceRotate = false) {
  try {
    if (!forceRotate && fs.existsSync(SESSION_FILE)) {
      const data = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
      if (data.token && /^[0-9a-f]{64}$/i.test(data.token)) {
        return data.token;
      }
    }
  } catch (_) {}

  const token = crypto.randomBytes(32).toString('hex');
  fs.mkdirSync(path.dirname(SESSION_FILE), { recursive: true });
  fs.writeFileSync(SESSION_FILE, JSON.stringify({
    token,
    createdAt: new Date().toISOString(),
    rotatedAt: new Date().toISOString()
  }, null, 2), 'utf8');
  return token;
}

if (process.argv.includes('--rotate-token')) {
  getOrCreateSessionToken(true);
}
const SESSION_TOKEN = getOrCreateSessionToken();
const TOKEN_FINGERPRINT = crypto.createHash('sha256').update(SESSION_TOKEN).digest('hex').slice(0, 12);

// In-memory state
let activeJob = null;
let lastHeartbeat = 0;
let pluginInfo = null;
const jobHistory = [];

function setCorsHeaders(res, req) {
  const origin = req?.headers['origin'] || '*';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Airdata-Token, Authorization');
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 50 * 1024 * 1024) { // 50MB limit for screenshots
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function isAuthenticated(req, url) {
  const token = req.headers['x-airdata-token'] || url.searchParams.get('token');
  if (!token || typeof token !== 'string') return false;
  if (token.length !== SESSION_TOKEN.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(SESSION_TOKEN));
  } catch (_) {
    return false;
  }
}

async function handleRequest(req, res) {
  setCorsHeaders(res, req);
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;
  const remoteAddr = req.socket.remoteAddress;
  console.log(`[Bridge Server ${new Date().toISOString()}] ${req.method} ${pathname} from ${remoteAddr} (origin: ${req.headers['origin'] || 'none'})`);

  // 1. Status endpoint (public read for health check, redacts raw token)
  if (req.method === 'GET' && pathname === '/api/status') {
    const isPluginActive = (Date.now() - lastHeartbeat) < 120000;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      bridgeVersion: '1.3.0',
      serverBuild: BUILD_BADGE,
      buildBadge: BUILD_BADGE,
      targetFileKey: TARGET_FILE_KEY,
      tokenFingerprint: `sha256:${TOKEN_FINGERPRINT}`,
      pluginConnected: isPluginActive,
      pluginBuild: isPluginActive && pluginInfo ? pluginInfo.pluginBuild : null,
      lastHeartbeat: lastHeartbeat ? new Date(lastHeartbeat).toISOString() : null,
      pluginInfo: isPluginActive ? pluginInfo : null,
      activeJob: activeJob ? {
        id: activeJob.id,
        action: activeJob.action,
        status: activeJob.status,
        createdAt: activeJob.createdAt,
        startedAt: activeJob.startedAt
      } : null
    }));
    return;
  }

  // 2. Local pairing endpoint (negotiates session token with local Figma plugin)
  if (req.method === 'POST' && pathname === '/api/bridge/pair') {
    const remoteAddr = req.socket.remoteAddress;
    const isLocal = remoteAddr === '127.0.0.1' || remoteAddr === '::1' || remoteAddr === '::ffff:127.0.0.1';
    if (!isLocal) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Pairing only allowed from localhost loopback' }));
      return;
    }

    const origin = req.headers['origin'];
    if (origin && origin !== 'null' && !origin.startsWith('http://localhost') && !origin.startsWith('http://127.0.0.1') && !origin.includes('figma.com')) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Forbidden origin for pairing' }));
      return;
    }

    let pairBody = {};
    try { pairBody = await parseJsonBody(req); } catch (_) {}
    const clientBuild = pairBody?.pluginBuild || url.searchParams.get('pluginBuild') || 'unknown';

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      paired: true,
      token: SESSION_TOKEN,
      targetFileKey: TARGET_FILE_KEY,
      serverBuild: BUILD_BADGE,
      buildBadge: BUILD_BADGE,
      receivedPluginBuild: clientBuild
    }));
    return;
  }

  // Authentication check for all operations below
  if (!isAuthenticated(req, url)) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Unauthorized: Invalid or missing session token', needsPairing: true }));
    return;
  }

  // 3. Submit new Job
  if (req.method === 'POST' && pathname === '/api/jobs') {
    try {
      const body = await parseJsonBody(req);
      const action = body.action;

      if (!action || !ALLOWED_ACTIONS.includes(action)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: `Invalid action '${action}'. Allowed: ${ALLOWED_ACTIONS.join(', ')}` }));
        return;
      }

      if (body.targetFileKey && body.targetFileKey !== TARGET_FILE_KEY) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: `Target file mismatch: must be '${TARGET_FILE_KEY}'` }));
        return;
      }

      // Concurrency guard: reject if active job is currently queued or running
      if (activeJob && (activeJob.status === 'QUEUED' || activeJob.status === 'RUNNING')) {
        const age = Date.now() - new Date(activeJob.createdAt).getTime();
        if (age < 120000) {
          res.writeHead(409, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            error: 'Concurrency lock: A job is already active',
            activeJobId: activeJob.id,
            status: activeJob.status
          }));
          return;
        }
      }

      const jobId = 'job-' + Date.now() + '-' + crypto.randomBytes(4).toString('hex');
      activeJob = {
        id: jobId,
        action,
        params: body.params || {},
        status: 'QUEUED',
        createdAt: new Date().toISOString(),
        startedAt: null,
        completedAt: null,
        result: null,
        error: null,
        artifacts: []
      };

      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        message: 'Job queued successfully',
        jobId,
        action,
        status: 'QUEUED'
      }));
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: String(err.message || err) }));
    }
    return;
  }

  // Cancel / Clear active job
  if (req.method === 'DELETE' && (pathname === '/api/jobs' || pathname.startsWith('/api/jobs/'))) {
    const cleared = activeJob ? activeJob.id : null;
    activeJob = null;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Active job cleared', clearedJobId: cleared }));
    return;
  }

  // 4. Plugin Poll (called periodically by Figma plugin ui.html)
  if (req.method === 'GET' && pathname === '/api/bridge/poll') {
    lastHeartbeat = Date.now();
    const clientFileKey = url.searchParams.get('fileKey');
    const clientDocumentName = url.searchParams.get('docName');
    const clientBuild = url.searchParams.get('pluginBuild') || url.searchParams.get('build') || 'unknown';
    const clientType = url.searchParams.get('clientType') || 'figma-plugin';

    pluginInfo = {
      fileKey: clientFileKey || 'undefined',
      docName: clientDocumentName || 'undefined',
      pluginBuild: clientBuild,
      clientType,
      lastHeartbeat: new Date(lastHeartbeat).toISOString()
    };

    if (activeJob && activeJob.status === 'QUEUED') {
      const jobAge = Date.now() - new Date(activeJob.createdAt).getTime();
      if (jobAge > 300000) {
        activeJob.status = 'FAILED';
        activeJob.error = 'Expired: Job was queued for > 5 minutes without being picked up';
        activeJob = null;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ job: null, note: 'Previous job expired' }));
        return;
      }
      activeJob.status = 'RUNNING';
      activeJob.startedAt = new Date().toISOString();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        job: {
          id: activeJob.id,
          action: activeJob.action,
          params: activeJob.params || {},
          targetFileKey: TARGET_FILE_KEY
        }
      }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ job: null }));
    return;
  }

  // 4b. Step Artifact Streaming (called incrementally after each phase/export)
  if (req.method === 'POST' && pathname === '/api/bridge/artifact') {
    try {
      const body = await parseJsonBody(req);
      const jobId = body.jobId;
      const filename = body.filename;
      const pngBase64 = body.pngBase64;
      const jsonData = body.jsonData;
      const stepName = body.stepName || 'step';

      fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
      let savedPath = null;
      if (filename && pngBase64) {
        savedPath = path.join(ARTIFACTS_DIR, filename);
        fs.writeFileSync(savedPath, Buffer.from(pngBase64, 'base64'));
      } else if (filename && jsonData) {
        savedPath = path.join(ARTIFACTS_DIR, filename);
        fs.writeFileSync(savedPath, JSON.stringify(jsonData, null, 2), 'utf8');
      }

      if (savedPath) {
        if (activeJob && (!jobId || activeJob.id === jobId)) {
          if (!activeJob.artifacts.includes(savedPath)) {
            activeJob.artifacts.push(savedPath);
          }
        }
        console.log(`[Bridge Server] Saved step artifact: ${filename} for job ${jobId || 'active'} (${stepName})`);
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, saved: Boolean(savedPath), filename }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: String(err.message || err) }));
    }
    return;
  }

  // 5. Plugin Complete (called by Figma plugin when job finishes)
  if (req.method === 'POST' && pathname === '/api/bridge/complete') {
    try {
      const body = await parseJsonBody(req);
      const jobId = body.jobId;

      let targetJob = (activeJob && activeJob.id === jobId) ? activeJob : jobHistory.find(j => j.id === jobId);
      if (!targetJob) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: `Job '${jobId}' not found or mismatch` }));
        return;
      }

      targetJob.status = body.status === 'FAILED' ? 'FAILED' : (body.status === 'PARTIAL' ? 'PARTIAL' : 'COMPLETED');
      targetJob.completedAt = new Date().toISOString();
      targetJob.result = body.result || null;
      targetJob.error = body.error || null;

      // Save artifacts to repo
      fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
      const savedArtifacts = [];

      // 5a. Save result JSON
      if (body.result) {
        if (body.result.action === 'ORGANIZE_PAGES') {
          const orgPath = path.join(ARTIFACTS_DIR, 'airdata-pages-organization.json');
          fs.writeFileSync(orgPath, JSON.stringify(body.result, null, 2), 'utf8');
          savedArtifacts.push(orgPath);

          const dedicatedOrgPath = path.join(ARTIFACTS_DIR, 'airdata-organize-pages-result.json');
          fs.writeFileSync(dedicatedOrgPath, JSON.stringify(body.result, null, 2), 'utf8');
          savedArtifacts.push(dedicatedOrgPath);
        } else if (body.result.action === 'CHECK_STATUS') {
          const statusPath = path.join(ARTIFACTS_DIR, 'airdata-check-status-r8.json');
          fs.writeFileSync(statusPath, JSON.stringify(body.result, null, 2), 'utf8');
          savedArtifacts.push(statusPath);
        } else if (body.result.action === 'BUILD_CATALOG') {
          const catalogPath = path.join(ARTIFACTS_DIR, 'airdata-catalog-result.json');
          fs.writeFileSync(catalogPath, JSON.stringify(body.result, null, 2), 'utf8');
          savedArtifacts.push(catalogPath);
        } else if (body.result.action === 'BUILD_STATES_DOCS') {
          const batchTag = body.result.requestedBatch !== undefined ? `batch-${body.result.requestedBatch}` : 'all';
          const docsBatchPath = path.join(ARTIFACTS_DIR, `airdata-states-docs-${batchTag}.json`);
          fs.writeFileSync(docsBatchPath, JSON.stringify(body.result, null, 2), 'utf8');
          savedArtifacts.push(docsBatchPath);
          const docsPath = path.join(ARTIFACTS_DIR, 'airdata-states-docs-result.json');
          fs.writeFileSync(docsPath, JSON.stringify(body.result, null, 2), 'utf8');
          savedArtifacts.push(docsPath);
        } else if (body.result.action === 'DIAGNOSE_STATES_DOCS') {
          const diagPath = path.join(ARTIFACTS_DIR, 'airdata-diagnose-r24-result.json');
          fs.writeFileSync(diagPath, JSON.stringify(body.result, null, 2), 'utf8');
          savedArtifacts.push(diagPath);
        } else if (body.result.action === 'AUDIT_PAGE_LAYOUT') {
          const auditPath = path.join(ARTIFACTS_DIR, 'airdata-page02-layout-audit.json');
          fs.writeFileSync(auditPath, JSON.stringify(body.result, null, 2), 'utf8');
          savedArtifacts.push(auditPath);
        } else if (body.result.action === 'REPAIR_PAGE_LAYOUT') {
          const repairPath = path.join(ARTIFACTS_DIR, 'airdata-page02-layout-repair.json');
          fs.writeFileSync(repairPath, JSON.stringify(body.result, null, 2), 'utf8');
          savedArtifacts.push(repairPath);
          if (body.result.auditBefore) {
            const beforeAuditPath = path.join(ARTIFACTS_DIR, 'airdata-page02-layout-audit-before.json');
            fs.writeFileSync(beforeAuditPath, JSON.stringify(body.result.auditBefore, null, 2), 'utf8');
            savedArtifacts.push(beforeAuditPath);
          }
          if (body.result.auditAfter) {
            const afterAuditPath = path.join(ARTIFACTS_DIR, 'airdata-page02-layout-audit-after.json');
            fs.writeFileSync(afterAuditPath, JSON.stringify(body.result.auditAfter, null, 2), 'utf8');
            savedArtifacts.push(afterAuditPath);
          }
        } else if (body.result.action === 'AUDIT_ALL_ACTIVE_PAGES_LAYOUT') {
          const multiPath = path.join(ARTIFACTS_DIR, 'airdata-multi-pages-layout-audit.json');
          fs.writeFileSync(multiPath, JSON.stringify(body.result, null, 2), 'utf8');
          savedArtifacts.push(multiPath);
        } else {
          const jsonPath = path.join(ARTIFACTS_DIR, 'airdata-integrated-result.json');
          fs.writeFileSync(jsonPath, JSON.stringify(body.result, null, 2), 'utf8');
          savedArtifacts.push(jsonPath);
        }

        if (body.result.action === 'AUDIT_LIBRARY') {
          const auditPath = path.join(ARTIFACTS_DIR, 'airdata-library-audit.json');
          fs.writeFileSync(auditPath, JSON.stringify(body.result, null, 2), 'utf8');
          savedArtifacts.push(auditPath);
        }

        if (body.result.action === 'AUDIT_EXPANSION') {
          const expAuditPath = path.join(ARTIFACTS_DIR, 'airdata-expansion-audit.json');
          fs.writeFileSync(expAuditPath, JSON.stringify(body.result, null, 2), 'utf8');
          savedArtifacts.push(expAuditPath);

          // Update progress checkpoint across batches
          const progressPath = path.join(ARTIFACTS_DIR, 'expansion-audit-progress.json');
          let progress = { lastUpdated: new Date().toISOString(), sets: {} };
          if (fs.existsSync(progressPath)) {
            try { progress = JSON.parse(fs.readFileSync(progressPath, 'utf8')); } catch (_) {}
          }
          if (!progress.sets) progress.sets = {};
          const resultSets = body.result.sets || [];
          for (const s of resultSets) {
            if (s.actualVariants > 0 || !progress.sets[s.family]) {
              progress.sets[s.family] = s;
            }
          }
          progress.lastUpdated = new Date().toISOString();
          progress.completedSetsCount = Object.keys(progress.sets).length;
          fs.writeFileSync(progressPath, JSON.stringify(progress, null, 2), 'utf8');
          savedArtifacts.push(progressPath);
        }
      }

      // 5b. Save PNG screenshots
      const screenshots = body.screenshots || body.result?.postflight?.screenshots || body.result?.screenshots || [];
      const previewDir = path.join(ARTIFACTS_DIR, 'expansion-previews');
      for (const shot of screenshots) {
        if (shot.pngBase64) {
          let pngPath;
          if (shot.filename) {
            pngPath = path.join(ARTIFACTS_DIR, shot.filename);
          } else if (shot.family) {
            fs.mkdirSync(previewDir, { recursive: true });
            const safeFamily = shot.family.replace(/[^a-zA-Z0-9_-]/g, '_');
            pngPath = path.join(previewDir, `${safeFamily}.png`);
          } else {
            const safeName = 'airdata-screen-' + shot.nodeId.replace(/[^a-zA-Z0-9_-]/g, '_') + '.png';
            pngPath = path.join(ARTIFACTS_DIR, safeName);
          }
          const buffer = Buffer.from(shot.pngBase64, 'base64');
          fs.writeFileSync(pngPath, buffer);
          savedArtifacts.push(pngPath);
        }
      }

      targetJob.artifacts = Array.from(new Set([...(targetJob.artifacts || []), ...savedArtifacts]));
      if (!jobHistory.some(j => j.id === targetJob.id)) {
        jobHistory.push({ ...targetJob });
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        jobId,
        status: targetJob.status,
        artifactsSaved: targetJob.artifacts.length
      }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: String(err.message || err) }));
    }
    return;
  }

  // 6. Query Job Status
  if (req.method === 'GET' && pathname.startsWith('/api/jobs/')) {
    const jobId = pathname.slice('/api/jobs/'.length);
    let job = (activeJob && activeJob.id === jobId) ? activeJob : jobHistory.find(j => j.id === jobId);

    if (!job) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: `Job '${jobId}' not found` }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      id: job.id,
      action: job.action,
      status: job.status,
      createdAt: job.createdAt,
      startedAt: job.startedAt,
      completedAt: job.completedAt,
      artifacts: job.artifacts,
      result: job.result,
      error: job.error
    }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Endpoint not found' }));
}

const server = http.createServer(handleRequest);
const serverIpv6 = http.createServer(handleRequest);

function startBridgeServer() {
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`[Airdata Figma Bridge] Listening on http://localhost:${PORT} (127.0.0.1)`);
    console.log(`[Airdata Figma Bridge] Target Document: ${TARGET_FILE_KEY}`);
    console.log(`[Airdata Figma Bridge] Session Token Fingerprint: sha256:${TOKEN_FINGERPRINT}`);
  });
  try {
    serverIpv6.listen(PORT, '::1', () => {
      console.log(`[Airdata Figma Bridge] Listening on http://localhost:${PORT} (::1)`);
    });
  } catch (_) {}
  return server;
}

function closeBridgeServer(cb) {
  let pending = 2;
  const done = () => { if (--pending === 0 && cb) cb(); };
  try { server.close(done); } catch (_) { done(); }
  try { serverIpv6.close(done); } catch (_) { done(); }
}

if (require.main === module) {
  startBridgeServer();
}

module.exports = {
  server,
  serverIpv6,
  startBridgeServer,
  closeBridgeServer,
  PORT,
  TARGET_FILE_KEY,
  BUILD_BADGE,
  SESSION_TOKEN,
  ALLOWED_ACTIONS,
  ARTIFACTS_DIR
};
