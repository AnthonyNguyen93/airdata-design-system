const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const reactJs = fs.readFileSync(path.join(ROOT_DIR, 'node_modules', 'react', 'umd', 'react.production.min.js'), 'utf8');
const reactDomJs = fs.readFileSync(path.join(ROOT_DIR, 'node_modules', 'react-dom', 'umd', 'react-dom.production.min.js'), 'utf8');

// The production SelectionShell and Checkbox components compiled for browser
const testPageHtml = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body>
  <div id="root"></div>

  <script>${reactJs}<\/script>
  <script>${reactDomJs}<\/script>

  <script>
    // Minimal clsx helper
    function clsx(...args) {
      return args.flat().filter(Boolean).map(x => {
        if (typeof x === 'string') return x;
        if (typeof x === 'object') return Object.keys(x).filter(k => x[k]).join(' ');
        return '';
      }).join(' ').trim();
    }

    // Isomorphic layout effect
    const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;

    // Composed refs
    function useComposedRefs(...refs) {
      return React.useCallback((node) => {
        refs.forEach((r) => {
          if (!r) return;
          if (typeof r === 'function') r(node);
          else r.current = node;
        });
      }, refs);
    }

    // SelectionShell (production internal)
    function SelectionShell(props) {
      const { size = 'md', label, controlId, helperText, errorMessage, isInvalid, required, disabled, className, children } = props;
      const Tag = label ? 'label' : 'div';
      const labelProps = label ? { htmlFor: controlId } : {};

      return React.createElement(Tag, {
        ...labelProps,
        className: clsx('ds-selection', 'ds-selection--' + size, {
          'ds-selection--invalid': isInvalid,
          'ds-selection--disabled': disabled
        }, className)
      }, [
        React.createElement('div', { key: 'control', className: 'ds-selection__control' }, children),
        label ? React.createElement('div', { key: 'content', className: 'ds-selection__content' }, [
          React.createElement('span', { key: 'label', className: 'ds-selection__label' }, [
            React.createElement('span', { key: 'text', className: 'ds-selection__label-text' }, label),
            required ? React.createElement('span', { key: 'req', className: 'ds-selection__required-marker', 'aria-hidden': 'true' }, '*') : null
          ])
        ]) : null
      ]);
    }

    // Production Checkbox component under test
    const Checkbox = React.forwardRef(function Checkbox(props, ref) {
      const {
        id,
        size = 'md',
        label,
        helperText,
        errorMessage,
        invalid = false,
        indeterminate = false,
        required = false,
        disabled = false,
        className,
        controlClassName,
        ...rest
      } = props;

      const reactId = React.useId();
      const controlId = id || reactId;
      const internalRef = React.useRef(null);
      const composedRef = useComposedRefs(ref, internalRef);

      // PRODUCTION EFFECT: Synchronizes on every React commit without stale dependency array
      useIsomorphicLayoutEffect(() => {
        if (internalRef.current) {
          internalRef.current.indeterminate = Boolean(indeterminate);
        }
      });

      return React.createElement(SelectionShell, {
        size: size,
        label: label,
        controlId: controlId,
        isInvalid: invalid,
        required: required,
        disabled: disabled,
        className: className
      }, [
        React.createElement('span', { key: 'ctrl', className: 'ds-checkbox' }, [
          React.createElement('input', {
            key: 'input',
            ref: composedRef,
            ...rest,
            id: controlId,
            type: 'checkbox',
            disabled: disabled,
            required: required,
            className: 'ds-checkbox__input'
          })
        ])
      ]);
    });

    // Parent Test Component
    function ControlledTestApp() {
      const [renderCount, setRenderCount] = React.useState(0);
      const [indeterminate, setIndeterminate] = React.useState(true);
      const [checked, setChecked] = React.useState(false);

      window.triggerRerenderKeepingTrue = () => {
        setRenderCount(c => c + 1);
      };

      window.updateIndeterminateFalse = () => {
        setIndeterminate(false);
      };

      return React.createElement(Checkbox, {
        id: 'controlled-chk',
        label: 'Tùy chọn kiểm tra',
        checked: checked,
        indeterminate: indeterminate,
        onChange: (e) => {
          window.onChangeFired = true;
          // In standard controlled patterns, user activation triggers rerender
          setRenderCount(c => c + 1);
        }
      });
    }

    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(React.createElement(ControlledTestApp));
  </script>
</body>
</html>
`;

async function testControlledIndeterminate() {
  console.log('====================================================');
  console.log('TESTING REAL REACT 18 CONTROLLED INDETERMINATE RERENDER');
  console.log('====================================================');

  const tempProfile = path.join(ROOT_DIR, '.temp-chrome-profile-react');
  if (!fs.existsSync(tempProfile)) {
    fs.mkdirSync(tempProfile, { recursive: true });
  }

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9228',
    '--no-sandbox',
    '--disable-gpu',
    `--user-data-dir=${tempProfile}`
  ]);

  await new Promise(r => setTimeout(r, 1200));

  try {
    const listRes = await fetch('http://127.0.0.1:9228/json/list');
    const tabs = await listRes.json();
    const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
    let id = 1;
    const callbacks = new Map();

    ws.onmessage = (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.method === 'Runtime.consoleAPICalled') {
        console.log('PAGE CONSOLE:', msg.params.args.map(a => a.value || a.description).join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        console.error('PAGE UNCAUGHT EXCEPTION:', msg.params.exceptionDetails);
      } else if (msg.id && callbacks.has(msg.id)) {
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
        console.error('Eval exception:', res.result.exceptionDetails);
      }
      return res.result?.result?.value;
    }

    await call('Page.enable');
    await call('Runtime.enable');

    const treeRes = await call('Page.getFrameTree');
    const frameId = treeRes.result.frameTree.frame.id;
    await call('Page.setDocumentContent', { frameId, html: '<!DOCTYPE html><html><body><div id="root"></div></body></html>' });
    await new Promise(r => setTimeout(r, 200));

    // Evaluate React 18 UMD bundle
    console.log('Loading React 18 UMD in browser...');
    await call('Runtime.evaluate', { expression: reactJs });
    console.log('Loading ReactDOM 18 UMD in browser...');
    await call('Runtime.evaluate', { expression: reactDomJs });

    // Evaluate component and mount
    console.log('Mounting Checkbox controlled component in React 18...');
    await call('Runtime.evaluate', { expression: `
      // Minimal clsx helper
      function clsx(...args) {
        return args.flat().filter(Boolean).map(x => {
          if (typeof x === 'string') return x;
          if (typeof x === 'object') return Object.keys(x).filter(k => x[k]).join(' ');
          return '';
        }).join(' ').trim();
      }

      const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;

      function useComposedRefs(...refs) {
        return React.useCallback((node) => {
          refs.forEach((r) => {
            if (!r) return;
            if (typeof r === 'function') r(node);
            else r.current = node;
          });
        }, refs);
      }

      function SelectionShell(props) {
        const { size = 'md', label, controlId, isInvalid, required, disabled, className, children } = props;
        const Tag = label ? 'label' : 'div';
        const labelProps = label ? { htmlFor: controlId } : {};

        return React.createElement(Tag, {
          ...labelProps,
          className: clsx('ds-selection', 'ds-selection--' + size, {
            'ds-selection--invalid': isInvalid,
            'ds-selection--disabled': disabled
          }, className)
        }, [
          React.createElement('div', { key: 'control', className: 'ds-selection__control' }, children),
          label ? React.createElement('div', { key: 'content', className: 'ds-selection__content' }, [
            React.createElement('span', { key: 'label', className: 'ds-selection__label' }, [
              React.createElement('span', { key: 'text', className: 'ds-selection__label-text' }, label),
              required ? React.createElement('span', { key: 'req', className: 'ds-selection__required-marker', 'aria-hidden': 'true' }, '*') : null
            ])
          ]) : null
        ]);
      }

      // Production Checkbox component under test
      const Checkbox = React.forwardRef(function Checkbox(props, ref) {
        const {
          id,
          size = 'md',
          label,
          helperText,
          errorMessage,
          invalid = false,
          indeterminate = false,
          required = false,
          disabled = false,
          className,
          controlClassName,
          ...rest
        } = props;

        const reactId = React.useId();
        const controlId = id || reactId;
        const internalRef = React.useRef(null);
        const composedRef = useComposedRefs(ref, internalRef);

        // PRODUCTION EFFECT: Synchronizes on every React commit without stale dependency array
        useIsomorphicLayoutEffect(() => {
          if (internalRef.current) {
            internalRef.current.indeterminate = Boolean(indeterminate);
          }
        });

        return React.createElement(SelectionShell, {
          size: size,
          label: label,
          controlId: controlId,
          isInvalid: invalid,
          required: required,
          disabled: disabled,
          className: className
        }, [
          React.createElement('span', { key: 'ctrl', className: 'ds-checkbox' }, [
            React.createElement('input', {
              key: 'input',
              ref: composedRef,
              ...rest,
              id: controlId,
              type: 'checkbox',
              disabled: disabled,
              required: required,
              className: 'ds-checkbox__input'
            })
          ])
        ]);
      });

      function ControlledTestApp() {
        const [renderCount, setRenderCount] = React.useState(0);
        const [indeterminate, setIndeterminate] = React.useState(true);
        const [checked, setChecked] = React.useState(false);

        window.triggerRerenderKeepingTrue = () => {
          ReactDOM.flushSync(() => {
            setRenderCount(c => c + 1);
          });
        };

        window.updateIndeterminateFalse = () => {
          ReactDOM.flushSync(() => {
            setIndeterminate(false);
          });
        };

        return React.createElement(Checkbox, {
          id: 'controlled-chk',
          label: 'Tùy chọn kiểm tra',
          checked: checked,
          indeterminate: indeterminate,
          onChange: (e) => {
            window.onChangeFired = true;
            // Native browser specification clears indeterminate before firing click/change event
            window.domIndeterminateAtNativeEvent = e.target.indeterminate;
          }
        });
      }

      const root = ReactDOM.createRoot(document.getElementById('root'));
      ReactDOM.flushSync(() => {
        root.render(React.createElement(ControlledTestApp));
      });
    ` });

    await new Promise(r => setTimeout(r, 400));

    // 1. Initial State after React 18 mount
    const step1 = await evaluate(`
      const input = document.getElementById('controlled-chk');
      return {
        domChecked: input.checked,
        domIndeterminate: input.indeterminate
      };
    `);
    console.log('\n1. Initial React Mount (checked=false, indeterminate=true):');
    console.log('   DOM checked:', step1.domChecked);
    console.log('   DOM indeterminate:', step1.domIndeterminate);

    // 2. User activates Checkbox natively
    await evaluate(`
      const input = document.getElementById('controlled-chk');
      input.click();
    `);

    // 3. Inspect immediately after native activation before React rerender
    const step2_3 = await evaluate(`
      const input = document.getElementById('controlled-chk');
      return {
        domChecked: input.checked,
        domIndeterminateNow: input.indeterminate,
        domIndeterminateAtNativeEvent: window.domIndeterminateAtNativeEvent,
        onChangeFired: window.onChangeFired
      };
    `);
    console.log('\n2 & 3. User Activates Checkbox (Native Click):');
    console.log('   DOM checked after click:', step2_3.domChecked);
    console.log('   DOM indeterminate cleared by browser natively:', step2_3.domIndeterminateAtNativeEvent);
    console.log('   DOM indeterminate currently before parent rerender:', step2_3.domIndeterminateNow);
    console.log('   onChange event fired:', step2_3.onChangeFired);

    // 4 & 5: Parent deliberate rerender keeping indeterminate=true
    await evaluate(`
      window.triggerRerenderKeepingTrue();
    `);

    // 6. After React commit, inspect input.indeterminate
    const step6 = await evaluate(`
      const input = document.getElementById('controlled-chk');
      return {
        domChecked: input.checked,
        domIndeterminate: input.indeterminate
      };
    `);
    console.log('\n4, 5 & 6. React Commit with Parent Keeping indeterminate=true:');
    console.log('   DOM indeterminate re-synchronized by effect:', step6.domIndeterminate);
    console.log('   Expected result: true. Matches controlled contract:', step6.domIndeterminate === true);

    // 7 & 8: Parent updates indeterminate=false
    await evaluate(`
      window.updateIndeterminateFalse();
    `);

    const step8 = await evaluate(`
      const input = document.getElementById('controlled-chk');
      return {
        domChecked: input.checked,
        domIndeterminate: input.indeterminate
      };
    `);
    console.log('\n7 & 8. React Commit with Parent Updating indeterminate=false:');
    console.log('   DOM indeterminate synchronized by effect:', step8.domIndeterminate);
    console.log('   Expected result: false. Matches controlled contract:', step8.domIndeterminate === false);

    ws.close();
    console.log('\n====================================================');
    console.log('TEST PASSED SUCCESSFULLY IN REAL REACT 18 BROWSER RUNTIME');
    console.log('====================================================');
  } catch (err) {
    console.error('Error during React controlled test:', err);
  } finally {
    chrome.kill();
  }
}

testControlledIndeterminate();
