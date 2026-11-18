/**
 * Airdata Design System — Native Layout Audit & Repair Job Runner
 *
 * Runs layout audit and repair on Page 02 (4034:84) and active pages.
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SESSION_FILE = path.join(ROOT_DIR, 'figma/.bridge-session.json');

const session = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
const token = session.token;
const auditOnly = process.argv.includes('--audit-only');
const pageArgIdx = process.argv.indexOf('--page');
const targetPageArg = pageArgIdx !== -1 ? process.argv[pageArgIdx + 1] : undefined;

function request(method, reqPath, body = null) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request({
      hostname: 'localhost',
      port: 3846,
      path: reqPath,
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

async function runJob(action, params = {}, timeoutMs = 300000) {
  console.log(`\n--- Posting job: ${action} ---`);
  const postRes = await request('POST', '/api/jobs', { action, params });
  if (postRes.status !== 201 && postRes.status !== 200) {
    throw new Error(`Failed to post job ${action}: ${JSON.stringify(postRes.data || postRes.text)}`);
  }

  const jobId = postRes.data.jobId || postRes.data.job?.id;
  console.log(`Job queued with ID: ${jobId}`);

  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    await new Promise(r => setTimeout(r, 1000));
    const poll = await request('GET', `/api/jobs/${jobId}`);
    if (poll.status !== 200) continue;

    const job = poll.data;
    if (job.status === 'COMPLETED' || job.status === 'PARTIAL') {
      console.log(`Job ${jobId} finished with status: ${job.status}`);
      return job.result || job;
    }
    if (job.status === 'FAILED') {
      throw new Error(`Job ${jobId} failed: ${JSON.stringify(job.error)}`);
    }
  }
  throw new Error(`Job ${jobId} timed out after ${Math.round(timeoutMs / 1000)}s`);
}

async function main() {
  console.log('=== Step 0: Checking Bridge Status ===');
  const statusRes = await request('GET', '/api/status');
  console.log('Bridge Status:', JSON.stringify(statusRes.data));

  if (!statusRes.data.pluginConnected) {
    console.error('\n[ERROR] Figma Plugin is NOT connected to the bridge.');
    console.error('Please open the plugin in Figma Desktop: Plugins -> Development -> Airdata · Integrated Master & Screen Runner');
    process.exit(1);
  }

  // Step 1: Preflight CHECK_STATUS
  console.log('\n=== Step 1: Preflight CHECK_STATUS ===');
  const checkStatusResult = await runJob('CHECK_STATUS');
  console.log(`Plugin Build: ${checkStatusResult.codeBuild}`);
  console.log(`Current Page: ${checkStatusResult.currentPage} (ID: ${checkStatusResult.currentPageId || 'unknown'})`);

  // Step 2: Audit Page Layout
  const pageIdToAudit = targetPageArg || (checkStatusResult.currentPage?.includes('03') ? '4103:3162' : '4034:84');
  console.log(`\n=== Step 2: AUDIT_PAGE_LAYOUT (Page: ${pageIdToAudit}) ===`);
  const auditReport = await runJob('AUDIT_PAGE_LAYOUT', { targetPageId: pageIdToAudit });
  console.log(`Total page nodes: ${auditReport.totalPageNodes}`);
  console.log(`Existing library envelope: X[${auditReport.existingLibraryEnvelope?.minX} -> ${auditReport.existingLibraryEnvelope?.maxX}], Y[${auditReport.existingLibraryEnvelope?.minY} -> ${auditReport.existingLibraryEnvelope?.maxY}]`);
  console.log(`Computed Safe Docs X: ${auditReport.safeDocsX}`);
  console.log(`Collisions detected: ${auditReport.collisionsCount?.total || 0}`);
  console.log(`  - Managed vs Existing: ${auditReport.collisionsCount?.managedVsExisting || 0}`);
  console.log(`  - Managed vs Managed: ${auditReport.collisionsCount?.managedVsManaged || 0}`);
  console.log(`  - Existing vs Existing (Pre-existing notes): ${auditReport.collisionsCount?.existingVsExisting || 0}`);

  if (auditReport.collisions && auditReport.collisions.length > 0) {
    console.log('\nCollision Details:');
    for (const c of auditReport.collisions) {
      console.log(`  [${c.severity}] ${c.collisionType}: "${c.nodeA.name}" (${c.nodeA.id}) <-> "${c.nodeB.name}" (${c.nodeB.id}) | Overlap: ${Math.round(c.intersection.width)}x${Math.round(c.intersection.height)} px (Area: ${c.intersection.area})`);
    }
  }

  if (auditOnly) {
    console.log('\n--audit-only specified. Skipping repair.');
    return;
  }

  // Step 3: Repair Page 02 Layout
  console.log('\n=== Step 3: REPAIR_PAGE_LAYOUT (Page 02: 4034:84) ===');
  const repairResult = await runJob('REPAIR_PAGE_LAYOUT', { targetPageId: '4034:84' });
  console.log(`Repair Status: ${repairResult.status}`);
  console.log(`Safe Docs X applied: ${repairResult.safeDocsX}`);
  console.log(`Nodes moved: ${repairResult.movedNodes?.length || 0}`);
  if (repairResult.movedNodes) {
    for (const m of repairResult.movedNodes) {
      console.log(`  - Moved "${m.name}" (${m.id}): (${m.from.x}, ${m.from.y}) -> (${m.to.x}, ${m.to.y}) [${m.width}x${m.height}]`);
    }
  }
  console.log(`Post-Repair Collisions (Managed vs Existing): ${repairResult.auditAfter?.collisionsCount?.managedVsExisting || 0}`);
  console.log(`Post-Repair Collisions (Managed vs Managed): ${repairResult.auditAfter?.collisionsCount?.managedVsManaged || 0}`);

  // Step 4: Multi-page Audit
  console.log('\n=== Step 4: AUDIT_ALL_ACTIVE_PAGES_LAYOUT ===');
  const multiAudit = await runJob('AUDIT_ALL_ACTIVE_PAGES_LAYOUT');
  console.log(`Multi-page status: ${multiAudit.overallStatus}`);
  for (const p of multiAudit.pages) {
    console.log(`  - Page "${p.pageName}" (${p.pageId}): ${p.status} ${p.reason ? '(' + p.reason + ')' : ''}`);
  }

  console.log('\n=== ALL LAYOUT AUDIT & REPAIR OPERATIONS COMPLETE ===');
}

main().catch(err => {
  console.error('\n[FATAL ERROR]', err.message || err);
  process.exit(1);
});

