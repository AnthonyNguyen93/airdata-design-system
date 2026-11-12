const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');

const { server, serverIpv6, PORT, TARGET_FILE_KEY, BUILD_BADGE, SESSION_TOKEN } = require('./figma-bridge-server');

const HARNESS_PORT = 3848;
const CDP_PORT = 9222;
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

// Host harness and ui.html
function startHarnessServer() {
  const uiHtml = fs.readFileSync(path.join(__dirname, '../figma/integrated-runner/ui.html'), 'utf8');

  const harnessHtml = `<!doctype html>
<html>
<head><title>Figma UI Chromium Test Harness</title></head>
<body>
  <iframe id="pluginIframe" src="/ui.html" style="width: 400px; height: 600px; border: 1px solid #ccc;"></iframe>
  <script>
    window.addEventListener('message', (event) => {
      console.log('[Harness received message from plugin]', JSON.stringify(event.data));
    });

    const iframe = document.getElementById('pluginIframe');
    iframe.onload = () => {
      console.log('[Harness] Iframe loaded, sending INIT event...');
      setTimeout(() => {
        iframe.contentWindow.postMessage({
          pluginMessage: {
            type: 'INIT',
            fileKey: '${TARGET_FILE_KEY}',
            docName: 'Airdata Design System'
          }
        }, '*');
      }, 500);
    };
  </script>
</body>
</html>`;

  const app = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.url === '/ui.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(uiHtml);
    } else {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(harnessHtml);
    }
  });

  return new Promise((resolve) => {
    app.listen(HARNESS_PORT, '127.0.0.1', () => {
      console.log(`[Test Harness] Serving on http://localhost:${HARNESS_PORT}`);
      resolve(app);
    });
  });
}

// Connect to Chrome via CDP WebSocket
async function connectCDP() {
  const listUrl = `http://127.0.0.1:${CDP_PORT}/json`;
  for (let i = 0; i < 20; i++) {
    try {
      const res = await fetch(listUrl);
      if (res.ok) {
        const pages = await res.json();
        const page = pages.find(p => p.type === 'page');
        if (page && page.webSocketDebuggerUrl) {
          console.log(`[CDP] Connected to Chrome page target: ${page.id}`);
          const ws = new WebSocket(page.webSocketDebuggerUrl);
          await new Promise((resolve, reject) => {
            ws.onopen = resolve;
            ws.onerror = reject;
          });
          return ws;
        }
      }
    } catch (_) {}
    await new Promise(r => setTimeout(r, 500));
  }
  throw new Error('Failed to connect to Chrome DevTools Protocol');
}

function sendCDPCommand(ws, method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = Math.floor(Math.random() * 1000000);
    const handler = (evt) => {
      const data = JSON.parse(evt.data);
      if (data.id === id) {
        ws.removeEventListener('message', handler);
        if (data.error) reject(new Error(JSON.stringify(data.error)));
        else resolve(data.result);
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function runChromiumTest() {
  console.log('=== Testing Integrated Runner UI in Headless Chromium ===\n');

  // 1. Start Bridge Server on 3846
  await new Promise((resolve) => {
    let pending = 2;
    const done = () => { if (--pending === 0) resolve(); };
    server.listen(PORT, '127.0.0.1', done);
    try { serverIpv6.listen(PORT, '::1', done); } catch (_) { done(); }
  });
  console.log(`[Bridge Server] Listening on http://localhost:${PORT}`);

  // 2. Start Harness Server on 3848
  const harnessApp = await startHarnessServer();

  // 3. Launch Chrome Headless
  console.log(`[Chrome] Launching ${CHROME_PATH}...`);
  const chromeProc = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    `http://127.0.0.1:${HARNESS_PORT}/`
  ]);

  chromeProc.on('error', (err) => {
    console.error('[Chrome Process Error]', err);
  });

  let ws = null;
  try {
    ws = await connectCDP();

    // Enable Runtime and listen for console logs & exceptions
    await sendCDPCommand(ws, 'Runtime.enable');
    const logs = [];
    const errors = [];
    ws.addEventListener('message', (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.method === 'Runtime.consoleAPICalled') {
        const text = msg.params.args.map(a => a.value || JSON.stringify(a)).join(' ');
        logs.push(text);
        console.log('  [Browser Console]', text);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        const desc = msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description || '');
        errors.push(desc);
        console.error('  [Browser Uncaught Error]', desc);
      }
    });

    console.log('[Test] Waiting for UI bootstrap, safeStorage, INIT and pairing...');
    let passed = false;
    let evalResult = null;

    for (let attempt = 1; attempt <= 15; attempt++) {
      await new Promise(r => setTimeout(r, 1000));

      // Evaluate iframe status via CDP
      const res = await sendCDPCommand(ws, 'Runtime.evaluate', {
        expression: `(() => {
          const iframe = document.getElementById('pluginIframe');
          if (!iframe || !iframe.contentDocument) return { ready: false, reason: 'no-iframe' };
          const doc = iframe.contentDocument;
          const diagStep = doc.getElementById('diagStep')?.textContent || '';
          const diagStorage = doc.getElementById('diagStorage')?.textContent || '';
          const diagDoc = doc.getElementById('diagDoc')?.textContent || '';
          const bridgeBadge = doc.getElementById('bridgeBadge')?.textContent || '';
          const statusText = doc.getElementById('status')?.textContent || '';
          return {
            ready: true,
            diagStep,
            diagStorage,
            diagDoc,
            bridgeBadge,
            statusText
          };
        })()`,
        returnByValue: true
      });

      evalResult = res.result?.value;
      console.log(`[Attempt ${attempt}/15]`, evalResult);

      if (evalResult?.ready && evalResult.diagStep.includes('Kết nối thành công')) {
        passed = true;
        break;
      }
    }

    // Assertions
    assert.ok(evalResult?.ready, 'Iframe must be ready and loaded');
    assert.equal(errors.length, 0, `Browser must have 0 unhandled exceptions. Found: ${JSON.stringify(errors)}`);
    assert.ok(evalResult.diagStorage.includes('localStorage (Native Window)'), `safeStorage must initialize. Got: ${evalResult.diagStorage}`);
    assert.ok(evalResult.diagDoc.includes(TARGET_FILE_KEY), `diagDoc must display target fileKey. Got: ${evalResult.diagDoc}`);
    assert.ok(evalResult.diagStep.includes('Kết nối thành công'), `diagStep must reach step 4/4 connected. Got: ${evalResult.diagStep}`);
    assert.ok(evalResult.bridgeBadge.includes('Đã kết nối'), `bridgeBadge must indicate connected. Got: ${evalResult.bridgeBadge}`);

    // Verify server received plugin heartbeat and build badge
    const statusRes = await fetch(`http://127.0.0.1:${PORT}/api/status`);
    const statusData = await statusRes.json();
    console.log('[Bridge Server /api/status]', statusData);
    assert.equal(statusData.pluginBuild, BUILD_BADGE, 'Bridge server must register plugin build badge');
    assert.equal(statusData.pluginInfo?.clientType, 'figma-desktop-plugin', 'Bridge server must register client type');

    console.log('\n=== ALL CHROMIUM UI VERIFICATION CHECKS PASSED ===\n');
  } finally {
    if (ws) {
      try { ws.close(); } catch (_) {}
    }
    try { chromeProc.kill('SIGKILL'); } catch (_) {}
    await new Promise((res) => harnessApp.close(res));
    await new Promise((res) => server.close(res));
    try { await new Promise((res) => serverIpv6.close(res)); } catch (_) {}
  }
}

runChromiumTest().catch(err => {
  console.error('\n❌ Chromium UI Test Failed:', err);
  process.exit(1);
});
