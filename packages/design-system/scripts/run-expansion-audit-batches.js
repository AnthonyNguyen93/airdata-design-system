const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SESSION_FILE = path.join(ROOT_DIR, 'figma/.bridge-session.json');
const ARTIFACTS_DIR = path.join(ROOT_DIR, 'figma/screens/native-validation');
const PROGRESS_FILE = path.join(ARTIFACTS_DIR, 'expansion-audit-progress.json');
const FINAL_AUDIT_FILE = path.join(ARTIFACTS_DIR, 'airdata-expansion-audit.json');
const PREVIEWS_DIR = path.join(ARTIFACTS_DIR, 'expansion-previews');
const PORT = Number(process.env.AIRDATA_BRIDGE_PORT || 3846);

const EXPANSION_TARGETS = [
  { family: 'Avatar', id: '4085:9910', expectedVariants: 6, batch: 1 },
  { family: 'Card', id: '4085:10005', expectedVariants: 6, batch: 1 },
  { family: 'Collapse', id: '4085:10231', expectedVariants: 24, batch: 1 },
  { family: 'Descriptions', id: '4085:10398', expectedVariants: 2, batch: 1 },
  { family: 'Divider', id: '4085:10431', expectedVariants: 6, batch: 1 },

  { family: 'Drawer', id: '4085:10460', expectedVariants: 2, batch: 2 },
  { family: 'Empty', id: '4085:10475', expectedVariants: 1, batch: 2 },
  { family: 'InputNumber', id: '4085:10587', expectedVariants: 24, batch: 2 },
  { family: 'List', id: '4085:10729', expectedVariants: 6, batch: 2 },
  { family: 'Notification', id: '4085:10767', expectedVariants: 2, batch: 2 },

  { family: 'Rate', id: '4085:10876', expectedVariants: 24, batch: 3 },
  { family: 'Result', id: '4085:10956', expectedVariants: 6, batch: 3 },
  { family: 'Segmented', id: '4085:11074', expectedVariants: 24, batch: 3 },
  { family: 'Skeleton', id: '4085:11101', expectedVariants: 1, batch: 3 },
  { family: 'Slider', id: '4085:11223', expectedVariants: 24, batch: 3 },

  { family: 'Statistic', id: '4085:11309', expectedVariants: 6, batch: 4 },
  { family: 'Steps', id: '4085:11552', expectedVariants: 6, batch: 4 },
  { family: 'Tag', id: '4085:11581', expectedVariants: 24, batch: 4 },
  { family: 'Timeline', id: '4085:11680', expectedVariants: 3, batch: 4 },
  { family: 'Upload', id: '4085:11741', expectedVariants: 16, batch: 4 },
];

function getSessionToken() {
  if (fs.existsSync(SESSION_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
      if (data.token) return data.token;
    } catch (_) {}
  }
  return null;
}

function request(method, reqPath, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['x-airdata-token'] = token;

    const req = http.request({
      hostname: 'localhost',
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

async function runBatch(batchNum, token, timeoutMs = 60000) {
  console.log(`\n========================================`);
  console.log(`▶ BẮT ĐẦU BATCH ${batchNum}/4 (Sets ${((batchNum-1)*5)+1}-${batchNum*5})`);
  console.log(`========================================`);

  const targetsInBatch = EXPANSION_TARGETS.filter(t => t.batch === batchNum);
  console.log(`Sets mục tiêu: ${targetsInBatch.map(t => t.family).join(', ')}`);

  // Submit job
  const jobRes = await request('POST', '/api/jobs', {
    action: 'AUDIT_EXPANSION',
    params: { batch: batchNum, batchSize: 5 },
    force: true,
    targetFileKey: 'MMpjP9AnveDuv43uqRxMsQ'
  }, token);

  const jobId = jobRes.jobId;
  console.log(`Job queued: ${jobId}`);

  // Poll job
  const start = Date.now();
  let completed = null;
  while (Date.now() - start < timeoutMs) {
    await new Promise(r => setTimeout(r, 1000));
    try {
      const j = await request('GET', `/api/jobs/${jobId}`, null, token);
      if (j.status === 'COMPLETED') {
        completed = j;
        break;
      }
      if (j.status === 'FAILED') {
        throw new Error(`Job ${jobId} failed in Figma: ${j.error}`);
      }
      process.stdout.write('.');
    } catch (err) {
      if (err.message.includes('failed in Figma')) throw err;
    }
  }

  if (!completed) {
    throw new Error(`Batch ${batchNum} timed out after ${timeoutMs / 1000}s`);
  }

  const durationSec = ((Date.now() - start) / 1000).toFixed(1);
  console.log(`\n✓ Batch ${batchNum} hoàn thành trong ${durationSec}s!`);
  const res = completed.result;
  if (res && res.sets) {
    for (const s of res.sets) {
      console.log(`  [${s.status}] ${s.family}: ${s.actualVariants}/${s.expectedVariants} variants (ID: ${s.id})`);
      if (s.errors && s.errors.length > 0) s.errors.forEach(e => console.log(`      ❌ ${e}`));
      if (s.observations && s.observations.length > 0) s.observations.forEach(o => console.log(`      ℹ ${o}`));
    }
  }

  return completed;
}

async function main() {
  console.log(`=== Airdata Design System · Expansion v1 Native Audit Runner ===`);
  console.log(`Target Page: Airdata / Expansion v1 (4085:9840)`);
  console.log(`Bridge Server: http://localhost:${PORT}`);

  // 1. Check server health
  let status = await request('GET', '/api/status');
  console.log(`Bridge Server Build: ${status.buildBadge}`);

  const token = getSessionToken();
  if (!token) throw new Error('Missing session token at .bridge-session.json');

  // 2. Wait for plugin connection
  if (!status.pluginConnected) {
    console.log(`\n[CHỜ KẾT NỐI] Plugin Figma chưa gửi heartbeat.`);
    console.log(`Vui lòng mở plugin 'Airdata · Integrated Master & Screen Runner' trong Figma Desktop.`);
    console.log(`Chờ tối đa 600s (10 phút)...`);

    const startWait = Date.now();
    while (Date.now() - startWait < 600000) {
      await new Promise(r => setTimeout(r, 1000));
      status = await request('GET', '/api/status');
      if (status.pluginConnected) {
        console.log(`\n[ĐÃ KẾT NỐI] Plugin connected từ Figma Desktop!`);
        console.log(`Plugin Build: ${status.pluginBuild}`);
        console.log(`Document: ${status.pluginInfo?.docName}`);
        break;
      }
      process.stdout.write('.');
    }

    if (!status.pluginConnected) {
      throw new Error('Hết thời gian chờ plugin Figma kết nối (600s).');
    }
  } else {
    console.log(`Plugin Connection: ACTIVE (Build: ${status.pluginBuild})`);
  }

  // 3. Load or init progress
  let progress = { lastUpdated: new Date().toISOString(), sets: {} };
  if (fs.existsSync(PROGRESS_FILE)) {
    try {
      progress = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
    } catch (_) {}
  }
  if (!progress.sets) progress.sets = {};

  const completedSets = Object.keys(progress.sets);
  console.log(`Tiến độ hiện tại: ${completedSets.length}/20 sets đã ghi nhận.`);

  // 4. Run batches 1 to 4
  for (let b = 1; b <= 4; b++) {
    const batchTargets = EXPANSION_TARGETS.filter(t => t.batch === b);
    const allDone = batchTargets.every(t => progress.sets[t.family] && progress.sets[t.family].actualVariants > 0);

    if (allDone && !process.argv.includes('--force-all')) {
      console.log(`\nBatch ${b}/4 (${batchTargets.map(t => t.family).join(', ')}) đã hoàn thành trước đó. Bỏ qua.`);
      continue;
    }

    await runBatch(b, token, 60000);

    // Refresh progress
    if (fs.existsSync(PROGRESS_FILE)) {
      try { progress = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8')); } catch (_) {}
    }
  }

  // 5. Compile consolidated final audit report
  console.log(`\n========================================`);
  console.log(`▶ TỔNG HỢP TOÀN BỘ 20 SETS TRANG EXPANSION V1`);
  console.log(`========================================`);

  const allAuditedSets = [];
  let totalVariants = 0;
  let passedSets = 0;
  let warningSets = 0;
  let failedSets = 0;
  let totalPaints = 0;
  let boundPaints = 0;
  let totalTextNodes = 0;
  let boundTextNodes = 0;
  let totalInstances = 0;
  let validInstances = 0;

  for (const target of EXPANSION_TARGETS) {
    const data = progress.sets[target.family];
    if (data) {
      allAuditedSets.push(data);
      totalVariants += (data.actualVariants || 0);
      if (data.status === 'PASSED') passedSets++;
      else if (data.status === 'WARNING') warningSets++;
      else failedSets++;

      if (data.colorBindings) {
        totalPaints += (data.colorBindings.totalPaints || 0);
        boundPaints += (data.colorBindings.boundToVariable || 0);
      }
      if (data.typography) {
        totalTextNodes += (data.typography.totalTextNodes || 0);
        boundTextNodes += (data.typography.boundToStyle || 0);
      }
      if (data.instanceLinkage) {
        totalInstances += (data.instanceLinkage.totalNestedInstances || 0);
        validInstances += (data.instanceLinkage.validLinkages || 0);
      }
    } else {
      failedSets++;
      allAuditedSets.push({
        family: target.family,
        id: target.id,
        actualVariants: 0,
        expectedVariants: target.expectedVariants,
        status: 'FAILED',
        errors: ['Set chưa được hoàn thành trong các đợt quét']
      });
    }
  }

  // Preview PNG check
  const savedPreviews = fs.existsSync(PREVIEWS_DIR) ? fs.readdirSync(PREVIEWS_DIR).filter(f => f.endsWith('.png')) : [];

  const finalReport = {
    passed: failedSets === 0,
    action: 'AUDIT_EXPANSION',
    timestamp: new Date().toISOString(),
    targetFileKey: 'MMpjP9AnveDuv43uqRxMsQ',
    pageId: '4085:9840',
    pageName: 'Airdata / Expansion v1',
    executionMode: 'batched-progressive-audit',
    totalBatches: 4,
    summary: {
      totalConfirmedSets: allAuditedSets.filter(s => s.actualVariants > 0).length,
      totalExpectedSets: 20,
      totalConfirmedVariants: totalVariants,
      totalExpectedVariants: 213,
      passedSets,
      warningSets,
      failedSets,
      colorBindings: {
        totalPaints,
        boundToVariable: boundPaints,
        rawFallback: totalPaints - boundPaints,
        bindingRatio: totalPaints > 0 ? (boundPaints / totalPaints).toFixed(3) : '1.000'
      },
      typography: {
        totalTextNodes,
        boundToStyle: boundTextNodes,
        inlineTypography: totalTextNodes - boundTextNodes
      },
      nestedInstances: {
        totalInstances,
        validInstances,
        brokenInstances: totalInstances - validInstances
      },
      previewsSaved: savedPreviews.length
    },
    inventoryReconciliation: {
      baselinePage: {
        id: '0:1',
        name: 'Page 1',
        productSetsCount: 20,
        variantsCount: 198,
        nature: 'Canonical Baseline 20 Sets'
      },
      pilotPage: {
        id: '4034:84',
        name: 'Airdata / Pilot Evolution',
        productSetsCount: 3,
        productVariantsCount: 46,
        productSets: [
          { name: 'Pilot / Input (wired)', id: '4075:2462', variants: 16 },
          { name: 'Pilot / DataTable', id: '4045:2249', variants: 18 },
          { name: 'Pilot / Checkbox (wired)', id: '4072:1973', variants: 12 }
        ],
        helpersAndGlyphs: {
          glyphsCount: 12,
          glyphVariantsTotal: 36,
          helpers: ['Pilot / Icon Slot', 'Pilot / Cell', 'Pilot / Row', 'Pilot / Flight Form']
        }
      },
      datepickerPage: {
        id: '4103:3162',
        name: 'Airdata / DatePicker Evolution',
        productSetsCount: 1,
        productVariantsCount: 12,
        productSets: [
          { name: 'DatePicker', id: '4103:5307', variants: 12 }
        ],
        helpers: ['Calendar Day (10 variants)', 'Calendar Panel (6 variants)']
      },
      expansionPage: {
        id: '4085:9840',
        name: 'Airdata / Expansion v1',
        productSetsCount: 20,
        productVariantsCount: totalVariants,
        sets: allAuditedSets.map(s => ({
          family: s.family,
          id: s.id,
          variants: s.actualVariants,
          status: s.status
        }))
      },
      systemWideTotals: {
        totalStandaloneProductComponentSets: 20 + 3 + 1 + 20, // 44 sets
        totalStandaloneProductVariants: 198 + 46 + 12 + totalVariants,
        distinctFromHelpers: 'Đã tách biệt 12 glyphs (36 variants), Cell, Row, Calendar Day, Calendar Panel khỏi danh sách component sản phẩm độc lập.'
      }
    },
    previews: savedPreviews.map(p => `packages/design-system/figma/screens/native-validation/expansion-previews/${p}`),
    sets: allAuditedSets
  };

  fs.writeFileSync(FINAL_AUDIT_FILE, JSON.stringify(finalReport, null, 2), 'utf8');
  console.log(`\n✓ Đã ghi báo cáo tổng hợp tại: ${FINAL_AUDIT_FILE}`);
  console.log(`✓ Đã lưu ${savedPreviews.length} ảnh preview PNG tại: ${PREVIEWS_DIR}`);

  console.log(`\n=== TÓM TẮT KẾT QUẢ AUDIT EXPANSION ===`);
  console.log(`- Component Sets: ${finalReport.summary.totalConfirmedSets}/20`);
  console.log(`- Variants: ${finalReport.summary.totalConfirmedVariants}/${finalReport.summary.totalExpectedVariants}`);
  console.log(`- Passed Sets: ${passedSets}, Warnings: ${warningSets}, Failed: ${failedSets}`);
  console.log(`- Toàn hệ thống Design System: 44 Component Sets (${finalReport.inventoryReconciliation.systemWideTotals.totalStandaloneProductVariants} variants)`);
}

if (require.main === module) {
  main().catch(err => {
    console.error('\n[LỖI]:', err.message);
    process.exit(1);
  });
}

