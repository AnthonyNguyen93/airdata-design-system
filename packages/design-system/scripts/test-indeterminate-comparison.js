const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const reactJs = fs.readFileSync(path.join(ROOT_DIR, 'node_modules', 'react', 'umd', 'react.production.min.js'), 'utf8');
const reactDomJs = fs.readFileSync(path.join(ROOT_DIR, 'node_modules', 'react-dom', 'umd', 'react-dom.production.min.js'), 'utf8');

async function runComparisonTest() {
  console.log('====================================================');
  console.log('COMPARING BEFORE VS AFTER INDETERMINATE SYNCHRONIZATION');
  console.log('====================================================');

  const tempProfile = path.join(ROOT_DIR, '.temp-chrome-profile-cmp');
  if (!fs.existsSync(tempProfile)) {
    fs.mkdirSync(tempProfile, { recursive: true });
  }

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9229',
    '--no-sandbox',
    '--disable-gpu',
    `--user-data-dir=${tempProfile}`
  ]);

  await new Promise(r => setTimeout(r, 1200));

  try {
    const listRes = await fetch('http://127.0.0.1:9229/json/list');
    const tabs = await listRes.json();
    const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
    let id = 1;
    const callbacks = new Map();

    ws.onmessage = (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id && callbacks.has(msg.id)) {
        const cb = callbacks.get(msg.id);
        callbacks.delete(msg.id);
        cb(msg);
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

    async function evaluate(code) {
      const res = await call('Runtime.evaluate', {
        expression: `(() => { ${code} })()`,
        returnByValue: true
      });
      if (res.result?.exceptionDetails) {
        console.error('Eval error:', res.result.exceptionDetails);
      }
      return res.result?.result?.value;
    }

    await call('Page.enable');
    await call('Runtime.enable');

    const treeRes = await call('Page.getFrameTree');
    const frameId = treeRes.result.frameTree.frame.id;
    await call('Page.setDocumentContent', { frameId, html: '<!DOCTYPE html><html><body><div id="root"></div><div id="root2"></div></body></html>' });
    await new Promise(r => setTimeout(r, 200));

    await call('Runtime.evaluate', { expression: reactJs });
    await call('Runtime.evaluate', { expression: reactDomJs });

    // TEST 1: The OLD BUGGY implementation with [indeterminate]
    console.log('\n--- TEST A: OLD IMPLEMENTATION WITH [indeterminate] DEPS ---');
    const oldResult = await evaluate(`
      const { useState, useRef, useLayoutEffect, createElement } = React;
      const { flushSync } = ReactDOM;

      function CheckboxOld(props) {
        const { id, indeterminate = false, checked = false, onChange } = props;
        const inputRef = useRef(null);

        // OLD BUGGY STRATEGY: depends on [indeterminate]
        useLayoutEffect(() => {
          if (inputRef.current) {
            inputRef.current.indeterminate = Boolean(indeterminate);
          }
        }, [indeterminate]);

        return createElement('input', {
          id: id,
          ref: inputRef,
          type: 'checkbox',
          checked: checked,
          onChange: onChange
        });
      }

      let rerenderParent;
      function AppOld() {
        const [c, setC] = useState(0);
        rerenderParent = () => flushSync(() => setC(n => n + 1));
        return createElement(CheckboxOld, {
          id: 'old-chk',
          checked: false,
          indeterminate: true, // Parent keeps true
          onChange: () => {}
        });
      }

      const root = ReactDOM.createRoot(document.getElementById('root'));
      flushSync(() => {
        root.render(createElement(AppOld));
      });
      
      // Step 1: initial
      const el = document.getElementById('old-chk');
      const initialInd = el.indeterminate;

      // Step 2 & 3: native click
      el.click();
      const afterClickInd = el.indeterminate;

      // Step 4 & 5: parent rerenders keeping indeterminate={true}
      rerenderParent();

      // Step 6: after React commit
      const afterRerenderInd = el.indeterminate;

      return {
        initialInd,
        afterClickInd,
        afterRerenderInd
      };
    `);

    console.log('Old implementation result:');
    console.log('  1. Initial DOM indeterminate:', oldResult.initialInd);
    console.log('  3. After native click (browser cleared):', oldResult.afterClickInd);
    console.log('  6. After parent rerender keeping indeterminate={true}:', oldResult.afterRerenderInd);

    // TEST 2: The NEW FIXED implementation (no dependency array)
    console.log('\n--- TEST B: NEW FIXED IMPLEMENTATION (AUTHORITATIVE SYNCHRONIZATION) ---');
    const newResult = await evaluate(`
      const { useState, useRef, useLayoutEffect, createElement } = React;
      const { flushSync } = ReactDOM;

      function CheckboxNew(props) {
        const { id, indeterminate = false, checked = false, onChange } = props;
        const inputRef = useRef(null);

        // NEW FIXED STRATEGY: runs after every commit
        useLayoutEffect(() => {
          if (inputRef.current) {
            inputRef.current.indeterminate = Boolean(indeterminate);
          }
        });

        return createElement('input', {
          id: id,
          ref: inputRef,
          type: 'checkbox',
          checked: checked,
          onChange: onChange
        });
      }

      let rerenderParentNew;
      let setIndeterminateProp;
      function AppNew() {
        const [c, setC] = useState(0);
        const [ind, setInd] = useState(true);
        rerenderParentNew = () => flushSync(() => setC(n => n + 1));
        setIndeterminateProp = (val) => flushSync(() => setInd(val));

        return createElement(CheckboxNew, {
          id: 'new-chk',
          checked: false,
          indeterminate: ind,
          onChange: () => {}
        });
      }

      const root2 = ReactDOM.createRoot(document.getElementById('root2'));
      flushSync(() => {
        root2.render(createElement(AppNew));
      });

      const el = document.getElementById('new-chk');
      const initialInd = el.indeterminate;

      // Native click
      el.click();
      const afterClickInd = el.indeterminate;

      // Parent rerenders keeping indeterminate={true}
      rerenderParentNew();

      const afterRerenderInd = el.indeterminate;

      // Parent updates indeterminate={false}
      setIndeterminateProp(false);

      const afterUpdateFalseInd = el.indeterminate;

      return {
        initialInd,
        afterClickInd,
        afterRerenderInd,
        afterUpdateFalseInd
      };
    `);

    console.log('New implementation result:');
    console.log('  1. Initial DOM indeterminate:', newResult.initialInd);
    console.log('  3. After native click (browser cleared):', newResult.afterClickInd);
    console.log('  6. After parent rerender keeping indeterminate={true}:', newResult.afterRerenderInd);
    console.log('  8. After parent updates indeterminate={false}:', newResult.afterUpdateFalseInd);

    ws.close();
  } catch (err) {
    console.error('Error:', err);
  } finally {
    chrome.kill();
  }
}

runComparisonTest();
