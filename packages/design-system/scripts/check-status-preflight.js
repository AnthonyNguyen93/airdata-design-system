const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SESSION_FILE = path.join(ROOT_DIR, 'figma/.bridge-session.json');
const OUT_FILE = path.join(ROOT_DIR, 'figma/screens/native-validation/airdata-check-status-r27.json');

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
  console.log('=== Step 1: Preflight CHECK_STATUS (Bridge -> Figma Plugin r27) ===');
  
  // Post job
  const postRes = await request('POST', '/api/jobs', { action: 'CHECK_STATUS' });
  if (postRes.status !== 201 && postRes.status !== 200) {
    console.error('Failed to post CHECK_STATUS job:', postRes);
    process.exit(1);
  }
  const jobId = postRes.data.jobId || postRes.data.job?.id;
  console.log(`Job queued with ID: ${jobId}`);

  // Poll
  const startTime = Date.now();
  while (true) {
    await new Promise(r => setTimeout(r, 1000));
    const statusRes = await request('GET', `/api/jobs/${jobId}`);
    if (statusRes.status !== 200) continue;
    const job = statusRes.data.job || statusRes.data;
    if (job.status === 'COMPLETED' || job.status === 'PARTIAL' || job.status === 'FAILED') {
      const result = job.result;
      console.log('Raw CHECK_STATUS result received from Figma native canvas:');
      console.log(JSON.stringify(result, null, 2));

      // Save to disk
      fs.writeFileSync(OUT_FILE, JSON.stringify(result, null, 2), 'utf8');
      console.log(`Saved preflight result to: ${OUT_FILE}`);

      // Verification checks
      const EXPECTED_BUILD = '20261110.1930-r28-export-decoupled-v1';
      const isBuildValid = result.codeBuild === EXPECTED_BUILD;
      
      const page02 = result.pages?.find(p => p.id === '4034:84');
      const isPage02Active = result.currentPage === page02?.name || result.currentPage?.includes('02');

      console.log('\n--- Preflight Verification ---');
      console.log(`Document Name: ${result.docName}`);
      console.log(`Current Page: ${result.currentPage} (Page 02 ID: 4034:84) -> ${isPage02Active ? 'MATCH (4034:84)' : 'MISMATCH'}`);
      console.log(`Plugin Build: ${result.codeBuild} (Expected: ${EXPECTED_BUILD}) -> ${isBuildValid ? 'MATCH' : 'MISMATCH'}`);
      console.log(`Existing Doc Sections count: ${result.existingDocSections?.length || 0}`);
      if (result.existingDocSections?.length) {
        for (const sec of result.existingDocSections) {
          console.log(`  - [${sec.managedFamily || sec.nodeName}] Node ID: ${sec.nodeId}, Page: ${sec.pageName}, Size: ${sec.width}x${sec.height}, Instances: ${sec.instancesCount}`);
        }
      }

      if (!isBuildValid) {
        console.error(`\n[PREFLIGHT BLOCKED] Plugin build mismatch: expected ${EXPECTED_BUILD}, got ${result.codeBuild}. Plugin needs reload in Figma Desktop.`);
        process.exit(2);
      }

      if (!isPage02Active) {
        console.error(`\n[PREFLIGHT BLOCKED] Active page mismatch: expected Page 02 · Components Core (4034:84), got '${result.currentPage}'.`);
        process.exit(3);
      }

      console.log('\n[PREFLIGHT PASSED] Ready to continue execution on Page 02.');
      process.exit(0);
    }
    if (Date.now() - startTime > 30000) {
      console.error('Timeout waiting for CHECK_STATUS result (30s)');
      process.exit(1);
    }
  }
}

main().catch(err => {
  console.error('Fatal preflight error:', err);
  process.exit(1);
});

