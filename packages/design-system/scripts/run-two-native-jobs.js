const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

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

async function waitForPlugin(timeoutMs = 300000) {
  console.log(`[WAITING] Chờ plugin kết nối từ Figma Desktop (tối đa ${timeoutMs / 1000}s)...`);
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const s = await request('GET', '/api/status');
      if (s.pluginConnected) {
        console.log(`\n>>> [HEARTBEAT DETECTED] Plugin Figma đã kết nối! <<<`);
        console.log(`Plugin Build: ${s.pluginBuild}`);
        console.log(`Server Build: ${s.serverBuild || s.buildBadge}`);
        console.log(`Target Document: ${s.targetFileKey}`);
        if (s.pluginInfo) {
          console.log(`Plugin Doc: ${s.pluginInfo.docName} (${s.pluginInfo.fileKey})`);
        }
        return s;
      }
    } catch (_) {}
    await new Promise(r => setTimeout(r, 1500));
  }
  throw new Error('Hết thời gian chờ plugin kết nối từ Figma Desktop.');
}

async function executeJob(action, runIndex, targetFileKey, token) {
  console.log(`\n========================================`);
  console.log(`=== BẮT ĐẦU CHẠY JOB ${runIndex}: ${action} ===`);
  console.log(`========================================`);

  const submitRes = await request('POST', '/api/jobs', { action, targetFileKey }, token);
  const jobId = submitRes.jobId || submitRes.job?.id;
  console.log(`Job đã gửi lên hàng đợi: ${jobId}`);

  const startJob = Date.now();
  const maxJobDuration = 180000;
  let jobCompleted = false;
  while (Date.now() - startJob < maxJobDuration) {
    await new Promise(r => setTimeout(r, 2000));
    try {
      const j = await request('GET', `/api/jobs/${jobId}`, null, token);
      if (j.status === 'COMPLETED') {
        console.log(`Job ${jobId} đã hoàn tất với trạng thái: ${j.status}.`);
        jobCompleted = true;
        break;
      }
      if (j.status === 'FAILED') {
        throw new Error(`Job ${jobId} thất bại: ${j.error}`);
      }
      console.log(`  [${Math.round((Date.now() - startJob) / 1000)}s] Job ${jobId} trạng thái: ${j.status}`);
    } catch (e) {
      if (e.message.includes('thất bại')) throw e;
    }
  }

  if (!jobCompleted) {
    throw new Error(`Quá thời gian chờ Job ${jobId} hoàn tất.`);
  }

  // Backup artifacts for this run
  const jsonPath = path.join(ARTIFACTS_DIR, 'airdata-integrated-result.json');
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Không tìm thấy file kết quả tại ${jsonPath}`);
  }
  const resultJson = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  const runBackupDir = path.join(ARTIFACTS_DIR, `run-${runIndex}-${jobId}`);
  fs.mkdirSync(runBackupDir, { recursive: true });
  fs.copyFileSync(jsonPath, path.join(runBackupDir, 'airdata-integrated-result.json'));

  const expectedFrames = ['4131_6707', '4131_7021', '4131_7335', '4131_7675'];
  const pngsFound = [];
  for (const fId of expectedFrames) {
    const pngName = `airdata-screen-${fId}.png`;
    const srcPng = path.join(ARTIFACTS_DIR, pngName);
    if (fs.existsSync(srcPng)) {
      fs.copyFileSync(srcPng, path.join(runBackupDir, pngName));
      pngsFound.push(pngName);
    }
  }

  console.log(`Đã sao lưu kết quả Run ${runIndex} vào ${runBackupDir}`);
  console.log(`Ảnh đã thu: ${pngsFound.join(', ')}`);

  return {
    jobId,
    resultJson,
    pngsFound,
    backupDir: runBackupDir
  };
}

async function main() {
  const token = getSessionToken();
  if (!token) {
    console.error('[ERROR] Không tìm thấy session token.');
    process.exit(1);
  }

  // Chờ plugin kết nối
  const status = await waitForPlugin(300000);

  // LƯỢT 1
  const run1 = await executeJob('COMPOSE_SCREENS', 1, status.targetFileKey, token);

  // Nghỉ 3 giây trước lượt 2
  console.log('\nNghỉ 3 giây để Figma ổn định trước Lượt 2...');
  await new Promise(r => setTimeout(r, 3000));

  // LƯỢT 2 (Kiểm tra Idempotence: created=0, reused=4, giữ nguyên frame IDs và Value/overrides)
  const run2 = await executeJob('COMPOSE_SCREENS', 2, status.targetFileKey, token);

  console.log(`\n========================================`);
  console.log(`=== BÁO CÁO TỔNG HỢP HAI LƯỢT CHẠY NATIVE ===`);
  console.log(`========================================`);
  console.log(`Lượt 1 Job ID: ${run1.jobId}`);
  console.log(`Lượt 2 Job ID: ${run2.jobId}`);

  // Phân tích idempotence
  const r1Created = run1.resultJson.screenSummary?.created || run1.resultJson.composer?.created || 0;
  const r1Reused = run1.resultJson.screenSummary?.reused || run1.resultJson.composer?.reused || 0;
  const r2Created = run2.resultJson.screenSummary?.created || run2.resultJson.composer?.created || 0;
  const r2Reused = run2.resultJson.screenSummary?.reused || run2.resultJson.composer?.reused || 0;

  console.log(`\n[IDEMPOTENCE]`);
  console.log(`  Lượt 1: created=${r1Created}, reused=${r1Reused}`);
  console.log(`  Lượt 2: created=${r2Created}, reused=${r2Reused}`);

  if (r2Created === 0 && r2Reused === 4) {
    console.log(`  -> IDEMPOTENCE PASSED: created=0, reused=4 chính xác tuyệt đối.`);
  } else {
    console.log(`  -> CẢNH BÁO: Lượt 2 có created=${r2Created}, reused=${r2Reused}`);
  }

  // Write summary log
  const summaryLog = {
    timestamp: new Date().toISOString(),
    pluginBuild: status.pluginBuild,
    serverBuild: status.serverBuild || status.buildBadge,
    targetFileKey: status.targetFileKey,
    run1: {
      jobId: run1.jobId,
      created: r1Created,
      reused: r1Reused,
      pngs: run1.pngsFound,
      postflight: run1.resultJson.postflight || run1.resultJson.summary
    },
    run2: {
      jobId: run2.jobId,
      created: r2Created,
      reused: r2Reused,
      pngs: run2.pngsFound,
      postflight: run2.resultJson.postflight || run2.resultJson.summary
    }
  };

  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'native-run-summary.json'), JSON.stringify(summaryLog, null, 2), 'utf8');
  console.log(`\nĐã ghi file tổng kết: ${path.join(ARTIFACTS_DIR, 'native-run-summary.json')}`);
}

main().catch(err => {
  console.error('\n[LỖI THỰC THI]', err);
  process.exit(1);
});

