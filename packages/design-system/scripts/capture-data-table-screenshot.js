/**
 * Airdata Design System — Phase 02J Data Display / Table Composite Screenshot Capture
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const QA_DIR = path.join(ROOT_DIR, 'qa');
const EXPORTS_DIR = path.join(ROOT_DIR, 'exports');
const CURRENT_ARTIFACTS_DIR = 'C:\\Users\\ADMIN\\.gemini\\antigravity-ide\\brain\\4ad98bef-1553-4119-95e4-ecabc06f1e2c';

if (!fs.existsSync(EXPORTS_DIR)) {
  fs.mkdirSync(EXPORTS_DIR, { recursive: true });
}

function getInlinedHtml() {
  let html = fs.readFileSync(path.join(QA_DIR, 'data-table-preview.html'), 'utf8');

  // Read production token cascade
  const primitivesCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'primitives.css'), 'utf8');
  const themesCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'themes.css'), 'utf8');
  const semanticCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'semantic.css'), 'utf8');
  const componentsCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'components.css'), 'utf8');

  // Read component CSS files
  const tableCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Table', 'Table.css'), 'utf8');
  const dataTableCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'DataTable', 'DataTable.css'), 'utf8');
  const checkboxCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Checkbox', 'Checkbox.css'), 'utf8');
  const paginationCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Pagination', 'Pagination.css'), 'utf8');
  const badgeCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Badge', 'Badge.css'), 'utf8');
  const btnCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Button', 'Button.css'), 'utf8');

  const combinedCss = `
    /* Tier 1: Primitives */
    ${primitivesCss}
    /* Tier 2: Theme Roles */
    ${themesCss}
    /* Tier 3: Semantic Tokens */
    ${semanticCss}
    /* Tier 4: Component Tokens */
    ${componentsCss}
    /* Component CSS */
    ${tableCss}
    ${dataTableCss}
    ${checkboxCss}
    ${paginationCss}
    ${badgeCss}
    ${btnCss}
  `;

  html = html.replace(
    /<link rel="stylesheet" href="\.\.\/dist\/css\/tokens\.css">[\s\S]*?<link rel="stylesheet" href="\.\.\/dist\/components\/Button\/Button\.css">/,
    `<style>\n${combinedCss}\n</style>`
  );

  return html;
}

async function captureScreenshot() {
  console.log('Capturing Phase 02J composite gallery screenshot with complete token bundle...');
  const html = getInlinedHtml();

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9254',
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1440,1200',
    'about:blank'
  ]);

  let tabs = null;
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 300));
    try {
      const res = await fetch('http://127.0.0.1:9254/json/list');
      tabs = await res.json();
      if (tabs && tabs.length > 0) break;
    } catch (e) {}
  }

  if (!tabs || tabs.length === 0) {
    chrome.kill();
    throw new Error('Failed to connect to Chrome on port 9254');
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
    height: 2500,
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
  fs.writeFileSync(path.join(EXPORTS_DIR, 'data_table_preview.png'), buffer);
  fs.writeFileSync(path.join(QA_DIR, 'data_table_preview.png'), buffer);
  if (fs.existsSync(CURRENT_ARTIFACTS_DIR)) {
    fs.writeFileSync(path.join(CURRENT_ARTIFACTS_DIR, 'data_table_preview.png'), buffer);
  }

  console.log(`✓ Successfully saved data_table_preview.png (${buffer.length} bytes) to exports/, qa/, artifacts/`);

  ws.close();
  chrome.kill();
  process.exit(0);
}

captureScreenshot().catch((err) => {
  console.error('Capture error:', err);
  process.exit(1);
});
