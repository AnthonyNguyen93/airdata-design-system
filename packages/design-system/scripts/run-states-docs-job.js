const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SESSION_FILE = path.join(ROOT_DIR, 'figma/.bridge-session.json');

const session = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
const token = session.token;
const batchArg = process.argv[2] || '1';
const autoNext = process.argv.includes('--auto-next') || batchArg === 'all';
const preserveExistingButton = process.argv.includes('--preserve-button');
const familyIdx = process.argv.indexOf('--family');
const targetFamily = familyIdx !== -1 ? process.argv[familyIdx + 1] : undefined;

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

async function executeSingleBatch(batchNum) {
  const famTag = targetFamily ? ` (Target Family: ${targetFamily})` : '';
  console.log(`\n=== Starting BUILD_STATES_DOCS Job (Batch: ${batchNum}${famTag}, preserveButton: ${preserveExistingButton}) ===`);

  // 1. Post job
  const postRes = await request('POST', '/api/jobs', {
    action: 'BUILD_STATES_DOCS',
    params: { batch: batchNum, targetFamily, preserveExistingButton }
  });
  if (postRes.status !== 201 && postRes.status !== 200) {
    console.error('Failed to post job:', postRes);
    return { success: false, status: 'FAILED', error: postRes };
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

      if (targetFamily) {
        const famSlug = targetFamily.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const famJsonPath = path.join(outDir, `airdata-states-docs-family-${famSlug}-result.json`);
        fs.writeFileSync(famJsonPath, JSON.stringify(job.result, null, 2), 'utf8');
        console.log(`Saved family result JSON to: ${famJsonPath}`);
      }

      const outJsonPath = path.join(outDir, `airdata-states-docs-batch-${batchNum}-result.json`);
      let combinedResult = job.result;
      if (fs.existsSync(outJsonPath) && targetFamily) {
        try {
          const prev = JSON.parse(fs.readFileSync(outJsonPath, 'utf8'));
          if (Array.isArray(prev.sectionsCreated)) {
            const currentFam = (targetFamily || '').toLowerCase();
            const filteredSections = prev.sectionsCreated.filter(s => (s.family || '').toLowerCase() !== currentFam);
            const newSections = job.result?.sectionsCreated || [];
            const mergedSections = [...filteredSections, ...newSections];

            const completed = new Set([...(prev.completedFamilies || []), ...(job.result?.completedFamilies || [])]);
            const partial = new Set([...(prev.partialFamilies || []), ...(job.result?.partialFamilies || [])]);
            // Remove from partial if completed
            for (const c of completed) partial.delete(c);

            combinedResult = {
              ...prev,
              timestamp: new Date().toISOString(),
              completedFamiliesCount: completed.size,
              completedFamilies: Array.from(completed),
              partialFamilies: Array.from(partial),
              sectionsCreated: mergedSections
            };
          }
        } catch (_) {}
      }
      fs.writeFileSync(outJsonPath, JSON.stringify(combinedResult, null, 2), 'utf8');
      console.log(`Saved result JSON to: ${outJsonPath}`);

      if (job.result?.sectionsCreated) {
        console.log('\n--- Sections Created Details ---');
        job.result.sectionsCreated.forEach((s, idx) => {
          const dims = s.dimensions ? ` | Dims: ${s.dimensions.width}x${s.dimensions.height} (${s.nodeCount} nodes)` : '';
          console.log(`${idx + 1}. [${s.family}] ID: ${s.sectionId} | Page: ${s.targetPageId} | Variants: ${s.matrixInstancesCount}/${s.expectedVariantsCount} | Linked: ${s.verifiedLinkage} | Screenshot: ${s.hasValidScreenshot}${dims} | Status: ${s.status}`);
        });
      }

      return {
        success: job.status === 'COMPLETED',
        status: job.status,
        result: job.result,
        jobId
      };
    } else if (job.status === 'FAILED') {
      console.error('\n=== JOB FAILED! ===');
      console.error('Error message:', job.result?.message || job.error);
      return {
        success: false,
        status: 'FAILED',
        error: job.result?.message || job.error,
        jobId
      };
    }

    if (elapsed > 300) {
      console.error('Timeout after 300s waiting for job completion');
      return {
        success: false,
        status: 'FAILED',
        error: 'Timeout after 300s waiting for job completion',
        jobId
      };
    }
  }
}

async function run() {
  const batchesToRun = batchArg === 'all' ? [1, 2, 3] : (autoNext ? [Number(batchArg) || 1, 2, 3].filter(n => n >= (Number(batchArg) || 1)) : [Number(batchArg) || 1]);

  for (const b of batchesToRun) {
    const outcome = await executeSingleBatch(b);
    if (!outcome.success) {
      console.warn(`\n[Orchestrator] Batch ${b} returned ${outcome.status}. Dừng pipeline theo chỉ đạo để kiểm tra.`);
      process.exit(outcome.status === 'PARTIAL' ? 0 : 1);
    }
    console.log(`\n[Orchestrator] Batch ${b} COMPLETED successfully!`);
  }
  console.log('\n=== ALL REQUESTED BATCHES COMPLETED SUCCESSFULLY ===');
}

run().catch(err => {
  console.error('Execution error:', err);
  process.exit(1);
});
