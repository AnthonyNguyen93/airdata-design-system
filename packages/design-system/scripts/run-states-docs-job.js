const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SESSION_FILE = path.join(ROOT_DIR, 'figma/.bridge-session.json');

const session = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
const token = session.token;
const batch = process.argv[2] || '1';
const preserveExistingButton = process.argv.includes('--preserve-button');

console.log(`=== Starting BUILD_STATES_DOCS Job (Batch: ${batch}, preserveButton: ${preserveExistingButton}) ===`);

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

async function run() {
  // 1. Post job
  const postRes = await request('POST', '/api/jobs', {
    action: 'BUILD_STATES_DOCS',
    params: { batch, preserveExistingButton }
  });
  if (postRes.status !== 201 && postRes.status !== 200) {
    console.error('Failed to post job:', postRes);
    process.exit(1);
  }

  const jobId = postRes.data.jobId || postRes.data.job?.id;
  console.log(`Job queued with ID: ${jobId}`);

  // 2. Poll until completed or failed
  const startTime = Date.now();
  while (true) {
    await new Promise(r => setTimeout(r, 1500));
    const statusRes = await request('GET', `/api/jobs/${jobId}`);
    if (statusRes.status !== 200) {
      console.warn(`[${Math.round((Date.now() - startTime) / 1000)}s] Poll returned ${statusRes.status}`);
      continue;
    }
    const job = statusRes.data.job || statusRes.data;
    const elapsed = Math.round((Date.now() - startTime) / 1000);
    console.log(`[${elapsed}s] Job ${jobId} status: ${job.status}`);

    if (job.status === 'COMPLETED' || job.status === 'PARTIAL') {
      const isPartial = job.status === 'PARTIAL';
      console.log(`\n=== JOB FINISHED (${isPartial ? 'PARTIAL' : 'COMPLETED'}) ===`);
      console.log('Result passed:', job.result?.passed);
      console.log('Status:', job.result?.status || job.status);
      if (job.result?.stuckStep) {
        console.warn('Stuck step / Reason:', job.result.stuckStep);
      }
      console.log('Completed families:', job.result?.completedFamilies);
      console.log('Partial families:', job.result?.partialFamilies);
      console.log('Pending families:', job.result?.pendingFamilies);
      console.log('Pagination highlighted:', job.result?.catalogPaginationHighlighted);
      console.log('Sections created count:', job.result?.sectionsCreated?.length);
      console.log('Screenshots count:', job.result?.screenshots?.length);

      // Save result JSON
      const outDir = path.join(ROOT_DIR, 'figma/screens/native-validation');
      fs.mkdirSync(outDir, { recursive: true });
      const outJsonPath = path.join(outDir, `airdata-states-docs-batch-${batch}-result.json`);
      fs.writeFileSync(outJsonPath, JSON.stringify(job.result, null, 2), 'utf8');
      console.log(`Saved result JSON to: ${outJsonPath}`);

      if (job.result?.sectionsCreated) {
        console.log('\n--- Sections Created Details ---');
        job.result.sectionsCreated.forEach((s, idx) => {
          console.log(`${idx + 1}. [${s.family}] ID: ${s.sectionId} | Page: ${s.targetPageId} | Variants: ${s.matrixInstancesCount}/${s.expectedVariantsCount} | Linked: ${s.verifiedLinkage} | Screenshot: ${s.hasValidScreenshot} | Status: ${s.status}`);
        });
      }
      break;
    } else if (job.status === 'FAILED') {
      console.error('\n=== JOB FAILED! ===');
      console.error('Error message:', job.result?.message || job.error);
      process.exit(1);
    }

    if (elapsed > 180) {
      console.error('Timeout after 180s waiting for job completion');
      process.exit(1);
    }
  }
}

run().catch(err => {
  console.error('Execution error:', err);
  process.exit(1);
});
