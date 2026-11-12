const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SESSION_FILE = path.join(ROOT_DIR, 'figma/.bridge-session.json');
const ARTIFACTS_DIR = path.join(ROOT_DIR, 'figma/screens/native-validation');

const PORT = Number(process.env.AIRDATA_BRIDGE_PORT || 3846);
const TARGET_FILE_KEY = 'MMpjP9AnveDuv43uqRxMsQ';
const ALLOWED_ACTIONS = ['COMPOSE_SCREENS', 'AUDIT_RENDERING', 'REPAIR_RENDERING', 'RUN_ALL', 'CHECK_STATUS'];
const BUILD_BADGE = '20261110.1530-r4-preserve-value-bridge';

// Ensure session file exists
function getOrCreateSessionToken() {
  try {
    if (fs.existsSync(SESSION_FILE)) {
      const data = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
      if (data.token) return data.token;
    }
  } catch (_) {}
  const token = 'airdata-bridge-' + Math.random().toString(36).slice(2) + '-' + Date.now();
  fs.mkdirSync(path.dirname(SESSION_FILE), { recursive: true });
  fs.writeFileSync(SESSION_FILE, JSON.stringify({ token, createdAt: new Date().toISOString() }, null, 2), 'utf8');
  return token;
}

const SESSION_TOKEN = getOrCreateSessionToken();

// In-memory state
let activeJob = null;
let lastHeartbeat = 0;
let pluginInfo = null;
const jobHistory = [];

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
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
  return token === SESSION_TOKEN;
}

const server = http.createServer(async (req, res) => {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const pathname = url.pathname;

  // 1. Status endpoint (public read for health check)
  if (req.method === 'GET' && pathname === '/api/status') {
    const isPluginActive = (Date.now() - lastHeartbeat) < 5000;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      bridgeVersion: '1.0.0',
      buildBadge: BUILD_BADGE,
      targetFileKey: TARGET_FILE_KEY,
      pluginConnected: isPluginActive,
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

  // Authentication check for all /api/ endpoints below
  if (!isAuthenticated(req, url)) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Unauthorized: Invalid or missing session token' }));
    return;
  }

  // 2. Submit new Job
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
        // Check for stale job (> 120s)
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

      const jobId = 'job-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
      activeJob = {
        id: jobId,
        action,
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

  // 3. Plugin Poll (called periodically by Figma plugin ui.html)
  if (req.method === 'GET' && pathname === '/api/bridge/poll') {
    lastHeartbeat = Date.now();
    const clientFileKey = url.searchParams.get('fileKey');
    const clientDocumentName = url.searchParams.get('docName');
    if (clientFileKey || clientDocumentName) {
      pluginInfo = { fileKey: clientFileKey, docName: clientDocumentName };
    }

    if (activeJob && activeJob.status === 'QUEUED') {
      activeJob.status = 'RUNNING';
      activeJob.startedAt = new Date().toISOString();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        job: {
          id: activeJob.id,
          action: activeJob.action,
          targetFileKey: TARGET_FILE_KEY
        }
      }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ job: null }));
    return;
  }

  // 4. Plugin Complete (called by Figma plugin when job finishes)
  if (req.method === 'POST' && pathname === '/api/bridge/complete') {
    try {
      const body = await parseJsonBody(req);
      const jobId = body.jobId;

      if (!activeJob || activeJob.id !== jobId) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: `Job '${jobId}' not found or mismatch` }));
        return;
      }

      activeJob.status = body.status === 'FAILED' ? 'FAILED' : 'COMPLETED';
      activeJob.completedAt = new Date().toISOString();
      activeJob.result = body.result || null;
      activeJob.error = body.error || null;

      // Save artifacts to repo
      fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
      const savedArtifacts = [];

      // 4a. Save result JSON
      if (body.result) {
        const jsonPath = path.join(ARTIFACTS_DIR, 'airdata-integrated-result.json');
        fs.writeFileSync(jsonPath, JSON.stringify(body.result, null, 2), 'utf8');
        savedArtifacts.push(jsonPath);
      }

      // 4b. Save PNG screenshots
      const screenshots = body.screenshots || body.result?.postflight?.screenshots || [];
      for (const shot of screenshots) {
        if (shot.pngBase64) {
          const safeName = 'airdata-screen-' + shot.nodeId.replace(/[^a-zA-Z0-9_-]/g, '_') + '.png';
          const pngPath = path.join(ARTIFACTS_DIR, safeName);
          const buffer = Buffer.from(shot.pngBase64, 'base64');
          fs.writeFileSync(pngPath, buffer);
          savedArtifacts.push(pngPath);
        }
      }

      activeJob.artifacts = savedArtifacts;
      jobHistory.push({ ...activeJob });

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        jobId,
        status: activeJob.status,
        artifactsSaved: savedArtifacts.length
      }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: String(err.message || err) }));
    }
    return;
  }

  // 5. Query Job Status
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
});

function startBridgeServer() {
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`[Airdata Figma Bridge] Listening on http://127.0.0.1:${PORT}`);
    console.log(`[Airdata Figma Bridge] Target Document: ${TARGET_FILE_KEY}`);
    console.log(`[Airdata Figma Bridge] Session Token: ${SESSION_TOKEN}`);
  });
  return server;
}

if (require.main === module) {
  startBridgeServer();
}

module.exports = {
  server,
  startBridgeServer,
  PORT,
  TARGET_FILE_KEY,
  BUILD_BADGE,
  SESSION_TOKEN,
  ALLOWED_ACTIONS,
  ARTIFACTS_DIR
};
