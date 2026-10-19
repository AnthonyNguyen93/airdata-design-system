/**
 * Airdata Design System — Phase 05B Final Handoff Screenshot Capture
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(ROOT_DIR, '..', '..');
const QA_DIR = path.join(ROOT_DIR, 'qa');
const EXPORTS_DIR = path.join(ROOT_DIR, 'exports');
const ARTIFACTS_DIR = 'C:\\Users\\ADMIN\\.gemini\\antigravity-ide\\brain\\1cd81b4c-c076-4ee3-a1f3-af454e6c0def';

if (!fs.existsSync(EXPORTS_DIR)) {
  fs.mkdirSync(EXPORTS_DIR, { recursive: true });
}

function getInlinedHtml() {
  let html = fs.readFileSync(path.join(QA_DIR, 'handoff-preview.html'), 'utf8');

  // Read production token cascade
  const stylesCss = fs.readFileSync(path.join(ROOT_DIR, 'styles.css'), 'utf8');

  html = html.replace(
    /<link rel="stylesheet" href="\.\.\/styles\.css">/,
    `<style>\n${stylesCss}\n</style>`
  );

  return html;
}

async function captureScreenshot() {
  console.log('Capturing Phase 05B Final Handoff Preview screenshot...');
  const html = getInlinedHtml();

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9264',
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1440,1200',
    'about:blank'
  ]);

  let tabs = null;
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 300));
    try {
      const res = await fetch('http://127.0.0.1:9264/json/list');
      tabs = await res.json();
      if (tabs && tabs.length > 0) break;
    } catch (e) {}
  }

  if (!tabs || tabs.length === 0) {
    chrome.kill();
    throw new Error('Failed to connect to Chrome on port 9264');
  }

  const pageTab = tabs.find((t) => t.type === 'page') || tabs[0];
  const wsUrl = pageTab.webSocketDebuggerUrl;
  console.log('Connecting to page tab WebSocket:', wsUrl);

  const ws = new WebSocket(wsUrl);
  let id = 1;
  const pending = new Map();

  ws.onmessage = (evt) => {
    const msg = JSON.parse(evt.data);
    if (msg.id && pending.has(msg.id)) {
      const handler = pending.get(msg.id);
      pending.delete(msg.id);
      handler(msg);
    }
  };

  await new Promise((r) => {
    ws.onopen = r;
  });

  function call(method, params = {}) {
    return new Promise((resolve, reject) => {
      const curId = id++;
      pending.set(curId, (msg) => {
        if (msg.error) {
          reject(new Error(`${method} failed: ${msg.error.message}`));
        } else {
          resolve(msg.result);
        }
      });
      ws.send(JSON.stringify({ id: curId, method, params }));
    });
  }

  await call('Page.enable');
  await call('DOM.enable');
  await call('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 2400,
    deviceScaleFactor: 1,
    mobile: false,
  });

  const treeRes = await call('Page.getFrameTree');
  const frameId = treeRes.frameTree.frame.id;
  await call('Page.setDocumentContent', { frameId, html });

  // Wait 1200ms for fonts & layout
  await new Promise((r) => setTimeout(r, 1200));

  const shot = await call('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
  });

  const buffer = Buffer.from(shot.data, 'base64');
  const exportPath = path.join(EXPORTS_DIR, 'handoff_preview.png');
  const qaPath = path.join(QA_DIR, 'handoff_preview.png');
  fs.writeFileSync(exportPath, buffer);
  fs.writeFileSync(qaPath, buffer);

  const rootQaPath = path.join(REPO_ROOT, 'qa', 'handoff_preview.png');
  const rootExportPath = path.join(REPO_ROOT, 'exports', 'handoff_preview.png');
  if (fs.existsSync(path.join(REPO_ROOT, 'qa'))) {
    fs.writeFileSync(rootQaPath, buffer);
  }
  if (fs.existsSync(path.join(REPO_ROOT, 'exports'))) {
    fs.writeFileSync(rootExportPath, buffer);
  }

  if (fs.existsSync(ARTIFACTS_DIR)) {
    fs.writeFileSync(path.join(ARTIFACTS_DIR, 'handoff_preview.png'), buffer);
  }

  console.log(`✓ Successfully saved handoff_preview.png (${buffer.length} bytes) to:`);
  console.log(`  - ${exportPath}`);
  console.log(`  - ${qaPath}`);
  console.log(`  - ${rootExportPath}`);
  console.log(`  - ${rootQaPath}`);
  if (fs.existsSync(ARTIFACTS_DIR)) {
    console.log(`  - ${path.join(ARTIFACTS_DIR, 'handoff_preview.png')}`);
  }

  ws.close();
  chrome.kill();
  process.exit(0);
}

captureScreenshot().catch((err) => {
  console.error('Capture error:', err);
  process.exit(1);
});
