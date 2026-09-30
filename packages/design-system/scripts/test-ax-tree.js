const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const QA_DIR = path.join(ROOT_DIR, 'qa');

async function testAccessibilityTree() {
  console.log('====================================================');
  console.log('TESTING ACCESSIBILITY TREE IN CHROME VIA CDP');
  console.log('====================================================');

  const tempProfile = path.join(ROOT_DIR, '.temp-chrome-profile-ax');
  if (!fs.existsSync(tempProfile)) {
    fs.mkdirSync(tempProfile, { recursive: true });
  }

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9230',
    '--no-sandbox',
    '--disable-gpu',
    `--user-data-dir=${tempProfile}`
  ]);

  await new Promise(r => setTimeout(r, 1200));

  try {
    const listRes = await fetch('http://127.0.0.1:9230/json/list');
    const tabs = await listRes.json();
    const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
    let id = 1;
    const callbacks = new Map();

    ws.onmessage = (evt) => {
      try {
        const text = typeof evt.data === 'string' ? evt.data : evt.data.toString('utf8');
        const msg = JSON.parse(text);
        if (msg.id && callbacks.has(msg.id)) {
          const cb = callbacks.get(msg.id);
          callbacks.delete(msg.id);
          cb(msg);
        }
      } catch (e) {
        console.error('WS parse error:', e);
      }
    };

    await new Promise(r => { ws.onopen = r; });

    function call(method, params = {}) {
      return new Promise((resolve) => {
        const curId = id++;
        callbacks.set(curId, resolve);
        ws.send(JSON.stringify({ id: curId, method, params }));
      });
    }

    await call('Page.enable');
    await call('Runtime.enable');
    await call('Accessibility.enable');

    const treeRes = await call('Page.getFrameTree');
    const frameId = treeRes.result.frameTree.frame.id;

    const axHtml = fs.readFileSync(path.join(QA_DIR, 'test-ax-tree.html'), 'utf8');
    await call('Page.setDocumentContent', { frameId, html: axHtml });
    await new Promise(r => setTimeout(r, 300));

    // Ensure indeterminate property is set on the DOM element
    await call('Runtime.evaluate', {
      expression: `document.getElementById('ax-chk-ind').indeterminate = true;`
    });

    // Request full accessibility tree
    const axRes = await call('Accessibility.getFullAXTree');
    const nodes = axRes.result?.nodes || [];

    console.log(`Total AX nodes returned: ${nodes.length}`);

    // Print all node roles and names
    console.log('\n--- ALL ACCESSIBILITY NODES ---');
    nodes.forEach(node => {
      const role = node.role?.value;
      const name = node.name?.value;
      if (role !== 'none' && role !== 'generic' && role !== 'InlineTextBox') {
        const checkedProp = node.properties?.find(p => p.name === 'checked');
        const checkedVal = checkedProp ? checkedProp.value?.value : undefined;
        console.log(`Node [${role}]: name="${name}" checked=${checkedVal}`);
      }
    });

    ws.close();
  } catch (err) {
    console.error('Error during AX tree test:', err);
  } finally {
    chrome.kill();
  }
}

testAccessibilityTree();
