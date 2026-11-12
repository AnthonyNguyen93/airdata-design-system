const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require(path.resolve(__dirname, '../node_modules/typescript'));

const root = path.resolve(__dirname, '..');
const figmaDir = path.join(root, 'figma');
const expDir = path.join(figmaDir, 'expansion');
const screensDir = path.join(figmaDir, 'screens');
const recoveryDir = path.join(figmaDir, 'native-recovery');
const outDir = path.join(figmaDir, 'integrated-runner');

fs.mkdirSync(outDir, { recursive: true });

// 1. Base v5 runtime
const v5Code = fs.readFileSync(path.join(expDir, 'v5-code.ts'), 'utf8');

// 2. Recovery refs and logic
const state = JSON.parse(fs.readFileSync(path.join(expDir, 'state.json'), 'utf8'));
const refs = state.entities.sets.map(s => ({ family: s.family, id: s.id }));
if (state.entities.calendarSets) {
  state.entities.calendarSets.forEach(s => refs.push({ family: s.family, id: s.id }));
}
const recoveryTs = fs.readFileSync(path.join(recoveryDir, 'repair-master-rendering.ts'), 'utf8');

// 3. Screen composer spec and logic
const scenarios = JSON.parse(fs.readFileSync(path.join(screensDir, 'scenarios.json'), 'utf8'));
const composeTs = fs.readFileSync(path.join(screensDir, 'compose-screens.ts'), 'utf8');
const postflightTs = fs.readFileSync(path.join(screensDir, 'native-postflight.ts'), 'utf8');

// 4. Unified orchestration handler
const unifiedHandler = `
const AIRDATA_RECOVERY_REFS = ${JSON.stringify(refs)};
const AIRDATA_SCREEN_SPEC = ${JSON.stringify(scenarios)};

async function assertAirdataDocumentPreflight(api: PluginAPI, targetFileKey = 'MMpjP9AnveDuv43uqRxMsQ') {
  if (api.fileKey && api.fileKey !== targetFileKey) {
    throw Error('Đang mở sai file Figma (' + api.fileKey + '). Cần mở đúng file Airdata ' + targetFileKey + '.');
  }

  // Baseline page 0:1 check
  const baseline = await api.getNodeByIdAsync('0:1');
  if (!baseline || baseline.type !== 'PAGE') {
    throw Error('Preflight chỉ đọc thất bại: Thiếu trang baseline (0:1). Đây không phải file Airdata DS.');
  }
  if (typeof baseline.loadAsync === 'function') {
    await baseline.loadAsync();
  }
  const baselineSets = baseline.findAllWithCriteria({ types: ['COMPONENT_SET'] });
  if (baselineSets.length !== 20 || baselineSets.reduce((n, s) => n + s.children.length, 0) !== 198) {
    throw Error('Preflight chỉ đọc thất bại: Baseline inventory không khớp (tìm thấy ' + baselineSets.length + ' sets / ' + baselineSets.reduce((n, s) => n + s.children.length, 0) + ' variants, yêu cầu 20 sets / 198 variants).');
  }

  // Required component sets & variant counts
  const required = [
    { id: '4075:2462', count: 16, name: 'Input' },
    { id: '4045:2249', count: 18, name: 'Table' },
    { id: '4103:5307', count: 12, name: 'DatePicker' },
    { id: '1:548', count: 15, name: 'Button' },
  ];
  for (const req of required) {
    const set = await api.getNodeByIdAsync(req.id);
    if (!set || set.type !== 'COMPONENT_SET' || set.children.length !== req.count) {
      throw Error('Preflight chỉ đọc thất bại: Thiếu hoặc sai số variants của ' + req.name + ' (' + req.id + ', yêu cầu ' + req.count + ' variants).');
    }
  }

  // Required Segoe UI styles
  const styles = await api.getLocalTextStylesAsync();
  for (const name of ['Typography / Heading / Lg', 'Typography / Body / Sm']) {
    const found = styles.find(s => s.name === name && s.fontName?.family === 'Segoe UI');
    if (!found) {
      throw Error('Preflight chỉ đọc thất bại: Thiếu text style Segoe UI "' + name + '".');
    }
  }

  // Required Airdata tokens & spaces
  const variables = await api.variables.getLocalVariablesAsync();
  const requiredTokens = [
    'Semantic / Color / Surface / Default',
    'Semantic / Color / Surface / Subtle',
    'Semantic / Color / Text / Primary',
    'Semantic / Color / Text / Secondary',
    'Primitive / Space / 8',
    'Primitive / Space / 16',
    'Primitive / Space / 32'
  ];
  for (const name of requiredTokens) {
    const found = variables.find(v => v.name === name);
    if (!found) {
      throw Error('Preflight chỉ đọc thất bại: Thiếu token Airdata "' + name + '".');
    }
  }

  // Airdata variable collection / mode markers
  const collections = typeof api.variables?.getLocalVariableCollectionsAsync === 'function'
    ? await api.variables.getLocalVariableCollectionsAsync()
    : [];
  if (collections && collections.length > 0) {
    const hasCollection = collections.some(c =>
      c.id === 'VariableCollectionId:4038:84' ||
      c.name.includes('DS') ||
      c.name.includes('Airdata') ||
      c.modes?.some(m => m.name === 'Brand' || m.name === 'Light')
    );
    if (!hasCollection && !api.fileKey) {
      throw Error('Preflight chỉ đọc thất bại: Không tìm thấy bộ collection/mode Airdata nhận diện.');
    }
  }

  return { passed: true, verifiedBy: api.fileKey ? 'fileKey' : 'structural-preflight' };
}

figma.showUI(__html__, { width: 500, height: 660 });
try {
  figma.ui.postMessage({ type: 'INIT', fileKey: figma.fileKey, docName: figma.root ? figma.root.name : '' });
} catch (_) {}

const integratedPriorHandler = figma.ui.onmessage;
figma.ui.onmessage = async (message: { type?: string; jobId?: string }, props: OnMessageProperties) => {
  let currentStep = 'Khởi tạo quy trình';
  const jobId = message.jobId;
  if (message.type === 'RUN_ALL_PIPELINE') {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      currentStep = 'Bước 0/3: Tiền kiểm tra chỉ đọc file Airdata';
      figma.ui.postMessage({ type: 'PROGRESS', phase: currentStep + '...', jobId });
      await assertAirdataDocumentPreflight(figma, 'MMpjP9AnveDuv43uqRxMsQ');

      currentStep = 'Bước 1/3: Kiểm tra màu master và vị trí component sets';
      figma.ui.postMessage({ type: 'PROGRESS', phase: currentStep + '...', jobId });
      const audit = await recoverAirdataMasterRendering(false, AIRDATA_RECOVERY_REFS);
      let repair = null;
      if (audit.mismatchesBefore > 0 || audit.overlapsBefore > 0) {
        currentStep = 'Bước 2/3: Sửa màu fallback master và xếp lại 20 sets';
        figma.ui.postMessage({ type: 'PROGRESS', phase: currentStep + '...', jobId });
        repair = await recoverAirdataMasterRendering(true, AIRDATA_RECOVERY_REFS);
      } else {
        figma.ui.postMessage({ type: 'PROGRESS', phase: 'Bước 2/3: Master đã chuẩn (0 màu sai, 0 chồng lấn). Giữ nguyên.', jobId });
      }
      currentStep = 'Bước 3/3: Ráp 2 màn hình (1440 & 1024), kiểm tra postflight và xuất PNG';
      figma.ui.postMessage({ type: 'PROGRESS', phase: currentStep + '...', jobId });
      const screens = await composeAirdataScreens(figma, AIRDATA_SCREEN_SPEC);
      figma.ui.postMessage({
        type: 'RESULT',
        action: 'RUN_ALL',
        recovery: repair || audit,
        wasRepaired: Boolean(repair),
        screens,
        jobId,
      });
    } catch (error) {
      figma.ui.postMessage({ type: 'ERROR', step: currentStep, message: String(error), jobId });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  if (message.type === 'COMPOSE_SCREENS') {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      currentStep = 'Tiền kiểm tra chỉ đọc trước khi dựng màn hình';
      figma.ui.postMessage({ type: 'PROGRESS', action: 'COMPOSE_SCREENS', phase: currentStep + '...', jobId });
      await assertAirdataDocumentPreflight(figma, 'MMpjP9AnveDuv43uqRxMsQ');
      currentStep = 'Dựng 2 màn hình và kiểm tra postflight';
      const result = await composeAirdataScreens(figma, AIRDATA_SCREEN_SPEC);
      figma.ui.postMessage({ type: 'RESULT', action: 'COMPOSE_SCREENS', ...result, jobId });
    } catch (error) {
      figma.ui.postMessage({ type: 'ERROR', step: currentStep, action: 'COMPOSE_SCREENS', message: String(error), jobId });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  if (['AUDIT_RENDERING', 'REPAIR_RENDERING'].includes(message.type || '')) {
    if (pilotBusy) return;
    pilotBusy = true;
    try {
      currentStep = 'Tiền kiểm tra chỉ đọc file Airdata';
      postPilotProgress(currentStep + '...');
      await assertAirdataDocumentPreflight(figma, 'MMpjP9AnveDuv43uqRxMsQ');
      currentStep = message.type === 'REPAIR_RENDERING' ? 'Sửa hiển thị master và xếp lại 20 sets' : 'Kiểm tra màu master và độ chồng lấn';
      postPilotProgress(message.type === 'REPAIR_RENDERING' ? 'Đang sửa hiển thị master...' : 'Đang kiểm tra màu master...');
      const recovery = await recoverAirdataMasterRendering(message.type === 'REPAIR_RENDERING', AIRDATA_RECOVERY_REFS);
      figma.ui.postMessage({ type: 'RESULT', action: 'RECOVERY', ...recovery, jobId });
    } catch (e) {
      figma.ui.postMessage({ type: 'ERROR', step: currentStep, message: String(e), jobId });
    } finally {
      pilotBusy = false;
    }
    return;
  }

  if (integratedPriorHandler) await integratedPriorHandler(message, props);
};
`;

const fullTs = v5Code + '\n' + recoveryTs + '\n' + composeTs + '\n' + postflightTs + '\n' + unifiedHandler;

console.log('Transpiling integrated runner with TypeScript 5.6.2...');
const compiled = ts.transpileModule(fullTs, {
  compilerOptions: { target: ts.ScriptTarget.ES2020, strict: false },
  reportDiagnostics: true,
});

if (compiled.diagnostics && compiled.diagnostics.length > 0) {
  const errs = ts.formatDiagnosticsWithColorAndContext(compiled.diagnostics, {
    getCanonicalFileName: n => n,
    getCurrentDirectory: () => root,
    getNewLine: () => '\n',
  });
  throw new Error('Transpile errors:\n' + errs);
}

// Verify script syntax in VM
new vm.Script(compiled.outputText);
console.log('Script syntax verified in VM.');

fs.writeFileSync(path.join(outDir, 'code.js'), compiled.outputText, 'utf8');

// UI with Segoe UI and clear workflow
const BUILD_CODE = '20261110.1530-r4-preserve-value-bridge';
const uiHtml = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <title>Airdata · Integrated Master & Screen Runner</title>
  <style>
    body {
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
      margin: 0;
      padding: 16px;
      line-height: 1.5;
      color: #0f172a;
      background: #f8fafc;
      font-size: 13px;
    }
    h2 {
      font-size: 16px;
      font-weight: 600;
      margin: 0 0 4px 0;
      color: #0f172a;
    }
    p.desc {
      margin: 0 0 12px 0;
      color: #475569;
      font-size: 12px;
    }
    .actions-grid {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 14px;
    }
    button {
      font: inherit;
      padding: 9px 14px;
      color: white;
      background: #0284c7;
      border: 0;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
      text-align: center;
      transition: background 0.15s;
    }
    button:hover:not(:disabled) {
      background: #0369a1;
    }
    button.primary-run {
      background: #16a34a;
      font-size: 14px;
      padding: 11px 16px;
    }
    button.primary-run:hover:not(:disabled) {
      background: #15803d;
    }
    button.secondary-btn {
      background: #334155;
      font-size: 12px;
      padding: 7px 12px;
    }
    button.secondary-btn:hover:not(:disabled) {
      background: #1e293b;
    }
    button:disabled {
      opacity: 0.5;
      cursor: wait;
    }
    .secondary-row {
      display: flex;
      gap: 6px;
    }
    .secondary-row button {
      flex: 1;
    }
    pre#status {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      font-family: Consolas, monospace;
      font-size: 11px;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 10px;
      max-height: 180px;
      overflow-y: auto;
      margin: 0 0 12px 0;
    }
    #artifacts {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .artifact-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 10px;
    }
    .artifact-card a {
      color: #0284c7;
      text-decoration: none;
      font-weight: 600;
      display: inline-block;
      margin-bottom: 6px;
    }
    .artifact-card a:hover {
      text-decoration: underline;
    }
    .artifact-card img {
      max-width: 100%;
      height: auto;
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      display: block;
    }
    .download-all-link {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      padding: 8px 12px;
      border-radius: 6px;
      color: #0f172a;
      text-decoration: none;
      font-weight: 600;
      display: inline-block;
      margin-bottom: 8px;
    }
    .badge-success {
      color: #16a34a;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; padding:6px 10px; background:#f1f5f9; border-radius:6px; border:1px solid #cbd5e1;">
    <span id="bridgeBadge" style="font-weight:600; color:#64748b; font-size:11px;">○ Bridge: Đang kết nối 127.0.0.1:3846...</span>
    <span style="font-family:Consolas,monospace; font-size:11px; color:#334155; background:#e2e8f0; padding:2px 8px; border-radius:12px; font-weight:600;">Build: ${BUILD_CODE}</span>
  </div>
  <p class="desc">Kiểm tra màu master, xếp phẳng 20 expansion sets, ráp 2 màn hình nghiệp vụ (1440 & 1024px) và xuất PNG native.</p>

  <div class="actions-grid">
    <button id="runAll" class="primary-run">▶ Chạy toàn bộ (1-Click): Master + 2 Màn hình</button>
    <div class="secondary-row">
      <button id="compose" class="secondary-btn">Dựng 2 màn hình</button>
      <button id="renderAudit" class="secondary-btn">Kiểm tra master</button>
      <button id="renderFix" class="secondary-btn">Sửa hiển thị master</button>
    </div>
  </div>

  <pre id="status" role="status" aria-live="polite">Sẵn sàng. Nhấn nút bên trên hoặc gửi lệnh từ bridge.</pre>
  <div id="artifacts"></div>

  <script>
    let bridgeToken = window.localStorage.getItem('airdata_bridge_token') || '';
    let currentJobId = null;
    let figmaFileKey = '';
    let figmaDocName = '';

    const bridgeBadge = document.getElementById('bridgeBadge');
    const runAllBtn = document.getElementById('runAll');
    const composeBtn = document.getElementById('compose');
    const auditBtn = document.getElementById('renderAudit');
    const fixBtn = document.getElementById('renderFix');
    const status = document.getElementById('status');
    const artifacts = document.getElementById('artifacts');

    const allButtons = [runAllBtn, composeBtn, auditBtn, fixBtn];
    function setBusy(busy, msg) {
      allButtons.forEach(b => b.disabled = busy);
      if (msg) status.textContent = msg;
    }

    runAllBtn.onclick = () => {
      setBusy(true, 'Khởi động quy trình tích hợp toàn bộ...');
      artifacts.replaceChildren();
      parent.postMessage({ pluginMessage: { type: 'RUN_ALL_PIPELINE' } }, '*');
    };

    composeBtn.onclick = () => {
      setBusy(true, 'Đang tiền kiểm tra và ráp 2 màn hình...');
      artifacts.replaceChildren();
      parent.postMessage({ pluginMessage: { type: 'COMPOSE_SCREENS' } }, '*');
    };

    auditBtn.onclick = () => {
      setBusy(true, 'Đang kiểm tra màu master và độ chồng lấn...');
      parent.postMessage({ pluginMessage: { type: 'AUDIT_RENDERING' } }, '*');
    };

    fixBtn.onclick = () => {
      setBusy(true, 'Đang sửa hiển thị master và xếp lại component sets...');
      parent.postMessage({ pluginMessage: { type: 'REPAIR_RENDERING' } }, '*');
    };

    // Ensure paired with local bridge
    async function ensurePaired() {
      if (bridgeToken) return true;
      try {
        const pairRes = await fetch('http://127.0.0.1:3846/api/bridge/pair', { method: 'POST' });
        if (pairRes.ok) {
          const pairData = await pairRes.json();
          if (pairData.token) {
            bridgeToken = pairData.token;
            window.localStorage.setItem('airdata_bridge_token', bridgeToken);
            return true;
          }
        }
      } catch (_) {}
      return false;
    }

    // Bridge polling loop with local pairing
    async function pollBridge() {
      try {
        const paired = await ensurePaired();
        if (!paired) {
          bridgeBadge.textContent = '○ Bridge: Chờ máy chủ (127.0.0.1:3846)';
          bridgeBadge.style.color = '#64748b';
          return;
        }

        const url = 'http://127.0.0.1:3846/api/bridge/poll?token=' + encodeURIComponent(bridgeToken) +
          '&fileKey=' + encodeURIComponent(figmaFileKey) +
          '&docName=' + encodeURIComponent(figmaDocName);
        const res = await fetch(url);
        if (res.status === 401) {
          bridgeToken = '';
          window.localStorage.removeItem('airdata_bridge_token');
          throw new Error('Unauthorized');
        }
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        bridgeBadge.textContent = '● Bridge: Đã kết nối (127.0.0.1:3846)';
        bridgeBadge.style.color = '#16a34a';

        if (data.job && (!currentJobId || currentJobId !== data.job.id)) {
          currentJobId = data.job.id;
          setBusy(true, '[Bridge Job ' + currentJobId + ']: Đang thực thi ' + data.job.action + '...');
          artifacts.replaceChildren();
          parent.postMessage({ pluginMessage: { type: data.job.action, jobId: currentJobId, isBridge: true } }, '*');
        }
      } catch (err) {
        bridgeBadge.textContent = '○ Bridge: Chờ máy chủ (127.0.0.1:3846)';
        bridgeBadge.style.color = '#64748b';
      }
    }
    setInterval(pollBridge, 1200);
    pollBridge();

    window.onmessage = ({ data }) => {
      const r = data.pluginMessage;
      if (!r) return;

      if (r.type === 'INIT') {
        figmaFileKey = r.fileKey || '';
        figmaDocName = r.docName || '';
        return;
      }

      if (r.type === 'PROGRESS') {
        status.textContent = r.phase || r.action || 'Đang xử lý...';
        return;
      }

      setBusy(false);

      if (r.type === 'ERROR') {
        const stepHeader = r.step ? ('[Thất bại tại: ' + r.step + ']\\n') : '';
        status.textContent = '❌ LỖI:\\n' + stepHeader + r.message;
        reportBridgeResult(r, true);
        return;
      }

      if (r.action === 'RECOVERY') {
        status.textContent = (r.apply ? 'ĐÃ SỬA HIỂN THỊ MASTER:' : 'KIỂM TRA MASTER:') +
          '\\n- Nodes quét: ' + r.scannedNodes + ' (23 sets, ' + r.variants + ' variants)' +
          '\\n- Màu sai fallback: ' + r.mismatchesBefore + ' → ' + r.mismatchesAfter +
          '\\n- Sets chồng lấn: ' + r.overlapsBefore + ' → ' + r.overlapsAfter +
          '\\n- Giữ token aliases: ' + r.bindingsPreserved + ', text: ' + r.textPreserved +
          '\\n- Baseline giữ nguyên: ' + r.baselinePreserved;
        reportBridgeResult(r, false);
        return;
      }

      if (r.action === 'COMPOSE_SCREENS') {
        renderScreensResult(r);
        reportBridgeResult(r, false);
        return;
      }

      if (r.action === 'RUN_ALL') {
        let msg = '=== KẾT QUẢ QUY TRÌNH TOÀN BỘ ===\\n';
        if (r.recovery) {
          msg += '1. MASTER: Màu sai = ' + r.recovery.mismatchesAfter +
                 ', Chồng lấn = ' + r.recovery.overlapsAfter +
                 (r.wasRepaired ? ' (đã sửa)' : ' (đã chuẩn)') + '\\n';
        }
        msg += '2. MÀN HÌNH: Đã tạo 4 frames tại trang \"Airdata / Product Screens\".\\n';
        status.textContent = msg;
        if (r.screens) renderScreensResult(r.screens);
        reportBridgeResult(r, false);
        return;
      }
    };

    function reportBridgeResult(r, isError) {
      const activeId = r.jobId || currentJobId;
      if (!activeId) return;

      const screenshots = r.postflight?.screenshots || r.screens?.postflight?.screenshots || [];
      fetch('http://127.0.0.1:3846/api/bridge/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-airdata-token': bridgeToken
        },
        body: JSON.stringify({
          jobId: activeId,
          status: isError ? 'FAILED' : 'COMPLETED',
          result: isError ? null : r,
          error: isError ? r.message : null,
          screenshots
        })
      }).then(resp => resp.json()).then(respData => {
        status.textContent += '\\n\\n[Bridge] Đã gửi kết quả và ' + (respData.artifactsSaved || 0) + ' artifacts về repo!';
      }).catch(sendErr => {
        console.error('Failed to report completion to bridge:', sendErr);
      });

      currentJobId = null;
    }

    function renderScreensResult(r) {
      const { screenshots = [], ...audit } = r.postflight || {};
      let txt = status.textContent + '\\n' +
        (audit.passed ? '✓ Postflight tự động: ĐẠT toàn bộ kiểm tra.' : '⚠ Cần rà soát postflight:') +
        '\\n- Issues: ' + (audit.issues ? audit.issues.length : 0) +
        '\\n- Resize probes: ' + (audit.resizeProbes ? audit.resizeProbes.length : 0) +
        '\\n- Screenshots xuất được: ' + screenshots.length + ' PNGs';
      status.textContent = txt;

      // Report JSON download
      const reportLink = document.createElement('a');
      reportLink.className = 'download-all-link';
      reportLink.textContent = '📥 Tải file báo cáo kết quả (JSON)';
      reportLink.download = 'airdata-integrated-result.json';
      reportLink.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(r, null, 2));
      artifacts.appendChild(reportLink);

      // Render screenshot cards
      for (const shot of screenshots) {
        const card = document.createElement('div');
        card.className = 'artifact-card';

        const link = document.createElement('a');
        link.textContent = '📥 Tải ảnh: ' + shot.name + ' (1x PNG)';
        link.download = 'airdata-screen-' + shot.nodeId.replace(/[^\\w-]/g, '-') + '.png';
        link.href = 'data:image/png;base64,' + shot.pngBase64;

        const img = document.createElement('img');
        img.src = link.href;
        img.alt = shot.name;

        card.appendChild(link);
        card.appendChild(img);
        artifacts.appendChild(card);
      }
    }
  </script>
</body>
</html>
`;

fs.writeFileSync(path.join(outDir, 'ui.html'), uiHtml, 'utf8');

// Manifest
const manifest = {
  name: 'Airdata · Integrated Master & Screen Runner',
  id: 'airdata-integrated-master-and-screens',
  api: '1.0.0',
  main: 'code.js',
  ui: 'ui.html',
  editorType: ['figma'],
  documentAccess: 'dynamic-page',
  networkAccess: {
    allowedDomains: ['none'],
    devAllowedDomains: [
      'http://localhost:3846',
      'http://127.0.0.1:3846'
    ],
    reasoning: 'Airdata local bridge runner communication with localhost on dedicated port 3846.'
  },
};
fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

const { execSync } = require('node:child_process');
const zipPath = path.join(figmaDir, 'airdata-integrated-runner.zip');
try {
  execSync(`powershell -NoProfile -Command "Compress-Archive -Path '${outDir}\\*' -DestinationPath '${zipPath}' -Force"`, { stdio: 'pipe' });
  console.log('Pre-built ZIP packaged at:', zipPath);
} catch (e) {
  console.warn('Warning: Failed to create ZIP via PowerShell:', e.message);
}

console.log('Successfully built integrated runner in', outDir);
console.log('Artifacts: code.js (' + Buffer.byteLength(compiled.outputText) + ' bytes), ui.html, manifest.json');
