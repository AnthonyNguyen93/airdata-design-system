const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SESSION_FILE = path.join(ROOT_DIR, 'figma/.bridge-session.json');
const OUT_FILE = path.join(ROOT_DIR, 'figma/screens/native-validation/airdata-probe-linkage.json');

const session = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
const token = session.token;

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request({
      hostname: 'localhost',
      port: 3846,
      path,
      method,
      headers: {
        'x-airdata-token': token,
        'Content-Type': 'application/json',
        ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {})
      }
    }, res => {
      let buf = '';
      res.on('data', c => buf += c);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(buf) });
        } catch (_) {
          resolve({ status: res.statusCode, text: buf });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function main() {
  console.log('=== Minimal Linkage Diagnostic Probe (PROBE_LINKAGE) ===');
  const postRes = await request('POST', '/api/jobs', {
    action: 'PROBE_LINKAGE',
    params: { family: 'Button', masterSetId: '1:548', instanceId: '4180:11180' }
  });

  if (postRes.status !== 201 && postRes.status !== 200) {
    console.error('Failed to post PROBE_LINKAGE job:', postRes);
    process.exit(1);
  }
  const jobId = postRes.data.jobId || postRes.data.job?.id;
  console.log(`Probe job queued with ID: ${jobId}`);

  const startTime = Date.now();
  while (true) {
    await new Promise(r => setTimeout(r, 1000));
    const statusRes = await request('GET', `/api/jobs/${jobId}`);
    if (statusRes.status !== 200) continue;
    const job = statusRes.data.job || statusRes.data;
    if (job.status === 'COMPLETED' || job.status === 'PARTIAL' || job.status === 'FAILED') {
      const result = job.result;
      console.log('\n--- Probe Result from Native Canvas ---');
      console.log(JSON.stringify(result, null, 2));

      fs.writeFileSync(OUT_FILE, JSON.stringify(result, null, 2), 'utf8');
      console.log(`Saved probe result to: ${OUT_FILE}`);
      process.exit(0);
    }
    if (Date.now() - startTime > 30000) {
      console.error('Timeout waiting for PROBE_LINKAGE result (30s)');
      process.exit(1);
    }
  }
}

main().catch(err => {
  console.error('Fatal probe error:', err);
  process.exit(1);
});

