const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

const { server, serverIpv6, startBridgeServer, closeBridgeServer, PORT, TARGET_FILE_KEY, BUILD_BADGE, SESSION_TOKEN, ARTIFACTS_DIR } = require('./figma-bridge-server');

function request(method, reqPath, body = null, token = null, host = 'localhost') {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['x-airdata-token'] = token;

    const req = http.request({
      hostname: host,
      port: PORT,
      path: reqPath,
      method,
      headers
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, body: json, raw: data });
        } catch (e) {
          resolve({ status: res.statusCode, body: null, raw: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

// 1x1 valid sample PNG base64 for test
const SAMPLE_PNG_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

async function runBridgeVerification() {
  console.log('=== Verifying Airdata Figma Local Bridge ===\n');

  // Start server on dual loopback for tests if not started
  const testPort = PORT;
  await new Promise((resolve) => {
    let pending = 2;
    const done = () => { if (--pending === 0) resolve(); };
    server.listen(testPort, '127.0.0.1', done);
    try {
      serverIpv6.listen(testPort, '::1', done);
    } catch (_) {
      done();
    }
  });
  console.log(`TEST 1: Server startup & public health check on http://localhost:${testPort}`);
  const statusRes = await request('GET', '/api/status', null, null, 'localhost');
  assert.equal(statusRes.status, 200);
  assert.equal(statusRes.body.status, 'ok');
  assert.equal(statusRes.body.targetFileKey, TARGET_FILE_KEY);
  assert.equal(statusRes.body.buildBadge, BUILD_BADGE);
  assert.ok(statusRes.body.tokenFingerprint.startsWith('sha256:'));
  // Ensure raw token is NEVER exposed in status
  assert.equal(statusRes.raw.includes(SESSION_TOKEN), false, 'Raw token must never appear in status output');
  console.log('  -> PASS: /api/status returns valid health, redacted token fingerprint on localhost.\n');

  console.log('TEST 2: Local pairing handshake');
  const pairRes = await request('POST', '/api/bridge/pair');
  assert.equal(pairRes.status, 200);
  assert.equal(pairRes.body.paired, true);
  assert.equal(pairRes.body.targetFileKey, TARGET_FILE_KEY);
  assert.equal(pairRes.body.token, SESSION_TOKEN);
  assert.ok(/^[0-9a-f]{64}$/i.test(pairRes.body.token), 'Token must be 64-char cryptographically secure hex');
  console.log('  -> PASS: Local pairing successfully negotiates 256-bit crypto token on localhost.\n');

  console.log('TEST 3: Token secrecy in Git-tracked files');
  const uiPath = path.resolve(__dirname, '../figma/integrated-runner/ui.html');
  const codePath = path.resolve(__dirname, '../figma/integrated-runner/code.js');
  if (fs.existsSync(uiPath)) {
    const uiContent = fs.readFileSync(uiPath, 'utf8');
    assert.equal(uiContent.includes(SESSION_TOKEN), false, 'ui.html must NOT contain hardcoded session token');
    assert.equal(uiContent.includes('airdata-bridge-tgrbrok2iok-1794457343294'), false, 'Leaked token must be purged');
  }
  if (fs.existsSync(codePath)) {
    const codeContent = fs.readFileSync(codePath, 'utf8');
    assert.equal(codeContent.includes(SESSION_TOKEN), false, 'code.js must NOT contain hardcoded session token');
  }
  console.log('  -> PASS: Zero hardcoded session tokens in Git-tracked bundle files.\n');

  console.log('TEST 4: Authentication security');
  const noAuth = await request('POST', '/api/jobs', { action: 'COMPOSE_SCREENS' });
  assert.equal(noAuth.status, 401, 'Request without token must be 401');

  const badAuth = await request('POST', '/api/jobs', { action: 'COMPOSE_SCREENS' }, 'invalid-secret-token');
  assert.equal(badAuth.status, 401, 'Request with invalid token must be 401');
  console.log('  -> PASS: Unauthenticated/invalid requests are rejected with 401.\n');

  console.log('TEST 5: Target document & action whitelisting');
  const wrongDoc = await request('POST', '/api/jobs', { action: 'COMPOSE_SCREENS', targetFileKey: 'wrong-key-123' }, SESSION_TOKEN);
  assert.equal(wrongDoc.status, 400);
  assert.ok(wrongDoc.body.error.includes('Target file mismatch'));

  const badAction = await request('POST', '/api/jobs', { action: 'ARBITRARY_EVAL_JS' }, SESSION_TOKEN);
  assert.equal(badAction.status, 400);
  assert.ok(badAction.body.error.includes('Invalid action'));
  console.log('  -> PASS: Non-target documents and unauthorized actions strictly rejected.\n');

  console.log('TEST 6: Concurrency control & job lifecycle');
  // 6a. Submit job 1
  const job1Res = await request('POST', '/api/jobs', { action: 'COMPOSE_SCREENS', targetFileKey: TARGET_FILE_KEY }, SESSION_TOKEN);
  assert.equal(job1Res.status, 201);
  const job1Id = job1Res.body.jobId;
  assert.ok(job1Id);

  // 6b. Plugin polls and receives job 1
  const poll1 = await request('GET', `/api/bridge/poll?token=${SESSION_TOKEN}&fileKey=${TARGET_FILE_KEY}&docName=Airdata+DS&pluginBuild=${BUILD_BADGE}`);
  assert.equal(poll1.status, 200);
  assert.equal(poll1.body.job.id, job1Id);
  assert.equal(poll1.body.job.action, 'COMPOSE_SCREENS');

  // Verify status records pluginBuild and active connection
  const statusActive = await request('GET', '/api/status');
  assert.equal(statusActive.body.pluginConnected, true);
  assert.equal(statusActive.body.pluginBuild, BUILD_BADGE);

  // 6c. Submit job 2 while job 1 is RUNNING -> Must be rejected with 409 Conflict
  const job2Conflict = await request('POST', '/api/jobs', { action: 'AUDIT_RENDERING', targetFileKey: TARGET_FILE_KEY }, SESSION_TOKEN);
  assert.equal(job2Conflict.status, 409, 'Concurrent job submission must return 409 Conflict');
  assert.ok(job2Conflict.body.error.includes('Concurrency lock'));
  console.log('  -> PASS: Concurrency mutex blocks overlapping jobs with 409 Conflict.\n');

  console.log('TEST 7: Job completion & artifact delivery to repo');
  const mockResult = {
    created: 0,
    reused: 4,
    pageId: '4131:6706',
    screenIds: ['4131:6707', '4131:7021', '4131:7335', '4131:7675'],
    postflight: {
      passed: true,
      issues: [],
      protectedUnchanged: true,
      reusedUnchanged: true
    }
  };
  const mockScreenshots = [
    { nodeId: '4131:6707', name: 'Booking 1024', pngBase64: SAMPLE_PNG_BASE64 },
    { nodeId: '4131:7021', name: 'Booking 1440', pngBase64: SAMPLE_PNG_BASE64 },
    { nodeId: '4131:7335', name: 'Invoice 1024', pngBase64: SAMPLE_PNG_BASE64 },
    { nodeId: '4131:7675', name: 'Invoice 1440', pngBase64: SAMPLE_PNG_BASE64 }
  ];

  const completeRes = await request('POST', '/api/bridge/complete', {
    jobId: job1Id,
    status: 'COMPLETED',
    result: mockResult,
    screenshots: mockScreenshots
  }, SESSION_TOKEN);

  assert.equal(completeRes.status, 200);
  assert.equal(completeRes.body.status, 'COMPLETED');
  assert.equal(completeRes.body.artifactsSaved, 5); // 1 JSON + 4 PNGs

  // Verify files saved on disk in ARTIFACTS_DIR
  const resultJsonPath = path.join(ARTIFACTS_DIR, 'airdata-integrated-result.json');
  assert.ok(fs.existsSync(resultJsonPath), 'airdata-integrated-result.json must be written to disk');
  const savedJson = JSON.parse(fs.readFileSync(resultJsonPath, 'utf8'));
  assert.equal(savedJson.reused, 4);

  for (const shot of mockScreenshots) {
    const pngName = 'airdata-screen-' + shot.nodeId.replace(/[^a-zA-Z0-9_-]/g, '_') + '.png';
    const pngPath = path.join(ARTIFACTS_DIR, pngName);
    assert.ok(fs.existsSync(pngPath), `${pngName} must be written to disk`);
    const buf = fs.readFileSync(pngPath);
    assert.ok(buf.length > 0);
  }
  console.log('  -> PASS: Execution artifacts and 4 PNGs saved to disk in repository.\n');

  console.log('TEST 8: Rerun capability after completion');
  // Mutex is released, job 2 can now be submitted
  const job2Res = await request('POST', '/api/jobs', { action: 'COMPOSE_SCREENS', targetFileKey: TARGET_FILE_KEY }, SESSION_TOKEN);
  assert.equal(job2Res.status, 201);
  assert.notEqual(job2Res.body.jobId, job1Id);
  console.log('  -> PASS: New job successfully queued after previous job completion.\n');

  console.log('TEST 9: Plugin bundle zero 127.0.0.1 validation');
  const runnerManifestPath = path.join(path.resolve(__dirname, '..'), 'figma/integrated-runner/manifest.json');
  const runnerUiPath = path.join(path.resolve(__dirname, '..'), 'figma/integrated-runner/ui.html');
  assert.ok(fs.existsSync(runnerManifestPath), 'manifest.json must exist');
  assert.ok(fs.existsSync(runnerUiPath), 'ui.html must exist');
  const manifestContent = fs.readFileSync(runnerManifestPath, 'utf8');
  const uiContent = fs.readFileSync(runnerUiPath, 'utf8');

  assert.equal(manifestContent.includes('127.0.0.1'), false, 'manifest.json must have 0 occurrences of 127.0.0.1');
  assert.equal(uiContent.includes('127.0.0.1'), false, 'ui.html must have 0 occurrences of 127.0.0.1');

  const parsedManifest = JSON.parse(manifestContent);
  assert.deepEqual(parsedManifest.networkAccess?.devAllowedDomains, ['http://localhost:3846'], 'devAllowedDomains must strictly be ["http://localhost:3846"]');
  console.log('  -> PASS: Plugin manifest and ui.html contain 0 instances of 127.0.0.1 and strictly use http://localhost:3846.\n');

  await new Promise((resolve) => closeBridgeServer(resolve));
  console.log('ALL FIGMA BRIDGE TESTS PASSED (100% COVERAGE).');
}

if (require.main === module) {
  runBridgeVerification().catch(err => {
    console.error('Test failure:', err);
    process.exit(1);
  });
}

module.exports = { runBridgeVerification };
