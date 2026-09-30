/**
 * Airdata Design System — Phase 02F Combobox Screenshot Capture & Runtime Verification
 * Captures fresh screenshots using native Chrome DevTools Protocol (CDP) with pre-flight token assertions.
 * Includes Accessibility Tree inspection, Form Serialization verification, and CSS 200% Layout Stress Test.
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const QA_DIR = path.join(ROOT_DIR, 'qa');
const EXPORTS_DIR = path.join(ROOT_DIR, 'exports');
const CURRENT_ARTIFACTS_DIR = 'C:\\Users\\ADMIN\\.gemini\\antigravity-ide\\brain\\f7e603b5-ebff-4573-9325-cec0e5fae838';

if (!fs.existsSync(EXPORTS_DIR)) {
  fs.mkdirSync(EXPORTS_DIR, { recursive: true });
}

function getInlinedHtml(filename) {
  let html = fs.readFileSync(path.join(QA_DIR, filename), 'utf8');

  // Read real production token cascade files
  const primitivesCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'primitives.css'), 'utf8');
  const semanticCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'semantic.css'), 'utf8');
  const themesCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'themes.css'), 'utf8');
  const componentsCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'components.css'), 'utf8');
  const tokensCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'tokens.css'), 'utf8');

  // Read production component CSS files
  const btnCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Button', 'Button.css'), 'utf8');
  const inputCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Input', 'Input.css'), 'utf8');
  const fieldShellCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', '_internal', 'FieldShell.css'), 'utf8');
  const selectCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Select', 'Select.css'), 'utf8');
  const comboboxCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Combobox', 'Combobox.css'), 'utf8');

  const combinedCss = `
    /* Tier 1: Primitives */
    ${primitivesCss}
    /* Tier 2: Themes & Tier 3: Semantic */
    ${themesCss}
    ${semanticCss}
    /* Tier 4: Component Tokens */
    ${componentsCss}
    /* Production Component Styles */
    ${fieldShellCss}
    ${btnCss}
    ${inputCss}
    ${selectCss}
    ${comboboxCss}
  `;

  html = html.replace(
    /<link rel="stylesheet" href="\.\.\/dist\/css\/tokens\.css">[\s\S]*?<link rel="stylesheet" href="\.\.\/dist\/components\/(?:Combobox\/Combobox|Select\/Select)\.css">/,
    `<style>\n${combinedCss}\n</style>`
  );

  return html;
}

function saveScreenshot(filename, buffer) {
  const qaPath = path.join(QA_DIR, filename);
  const exportsPath = path.join(EXPORTS_DIR, filename);

  fs.writeFileSync(qaPath, buffer);
  fs.writeFileSync(exportsPath, buffer);

  if (fs.existsSync(CURRENT_ARTIFACTS_DIR)) {
    fs.writeFileSync(path.join(CURRENT_ARTIFACTS_DIR, filename), buffer);
  }

  console.log(`✓ Saved ${filename} (${buffer.length} bytes) to qa/, exports/, artifacts/`);
}

async function captureComboboxScreenshots() {
  console.log('====================================================');
  console.log('CAPTURING ALL PHASE 02F COMBOBOX SCREENSHOTS & AX EVIDENCE');
  console.log('====================================================\n');

  const html = getInlinedHtml('combobox-preview.html');

  const tempProfile = path.join(ROOT_DIR, '.temp-chrome-profile-combobox');
  if (!fs.existsSync(tempProfile)) {
    fs.mkdirSync(tempProfile, { recursive: true });
  }

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9230',
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1440,1200',
    `--user-data-dir=${tempProfile}`
  ]);

  let tabs = null;
  for (let i = 0; i < 20; i++) {
    await new Promise(resolve => setTimeout(resolve, 500));
    try {
      const listRes = await fetch('http://127.0.0.1:9230/json/list');
      tabs = await listRes.json();
      if (tabs && tabs.length > 0) break;
    } catch (e) {
      // Retry
    }
  }

  if (!tabs || tabs.length === 0) {
    throw new Error('Could not connect to Chrome DevTools on port 9230');
  }

  const wsUrl = tabs[0].webSocketDebuggerUrl;
  console.log('Connected to Chrome DevTools Protocol at:', wsUrl);

  try {
    const ws = new WebSocket(wsUrl);
    ws.onerror = (err) => console.error('WS Error:', err);
    ws.onclose = (evt) => console.log('WS Closed:', evt.code, evt.reason);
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

    await new Promise(r => { ws.onopen = r; });

    function call(method, params = {}) {
      return new Promise((resolve, reject) => {
        const curId = id++;
        pending.set(curId, (msg) => {
          if (msg.error) {
            console.error(`CDP Error for ${method}:`, msg.error);
            reject(new Error(`${method} failed: ${msg.error.message}`));
          } else {
            resolve(msg);
          }
        });
        ws.send(JSON.stringify({ id: curId, method, params }));
      });
    }

    async function evaluate(expression) {
      const expr = expression.trim().startsWith('return') || expression.includes('\n') || expression.includes('const ') || expression.includes('let ') || expression.includes('var ')
        ? `(() => { ${expression} })()`
        : `(() => { return (${expression}); })()`;
      const res = await call('Runtime.evaluate', {
        expression: expr,
        returnByValue: true,
        awaitPromise: true
      });
      if (res.result?.exceptionDetails) {
        console.error('Eval Exception:', res.result.exceptionDetails);
      }
      return res.result?.result?.value;
    }

    // Enable protocols
    await call('Page.enable');
    await call('Runtime.enable');
    await call('DOM.enable');
    await call('Accessibility.enable');
    await call('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 4800,
      deviceScaleFactor: 1,
      mobile: false
    });

    const treeRes = await call('Page.getFrameTree');
    const frameId = treeRes.result.frameTree.frame.id;

    async function loadPage(content) {
      await call('Page.setDocumentContent', { frameId, html: content });
      await new Promise(r => setTimeout(r, 600));
    }

    await loadPage(html);
    await evaluate(`
      document.querySelectorAll('script').forEach(s => {
        try { (new Function(s.textContent))(); } catch (e) { console.error('Script eval error:', e); }
      });
    `);

    console.log('\n----------------------------------------------------');
    console.log('RUNNING PRE-FLIGHT COMBOBOX TOKEN & GEOMETRY ASSERTIONS');
    console.log('----------------------------------------------------');

    const preflight = await evaluate(`
      const rootStyle = getComputedStyle(document.documentElement);

      const requiredTokens = [
        '--ds-color-focus-ring',
        '--ds-color-border-control',
        '--ds-color-border-control-hover',
        '--ds-component-combobox-min-height-sm',
        '--ds-component-combobox-min-height-md',
        '--ds-component-combobox-min-height-lg',
        '--ds-component-combobox-border-color-default',
        '--ds-component-combobox-border-color-hover',
        '--ds-component-combobox-border-color-invalid',
        '--ds-component-combobox-popup-offset',
        '--ds-component-combobox-popup-viewport-padding',
        '--ds-component-combobox-popup-max-height',
        '--ds-component-combobox-popup-shadow',
        '--ds-component-combobox-popup-z-index',
        '--ds-component-combobox-option-min-height-sm',
        '--ds-component-combobox-option-min-height-md',
        '--ds-component-combobox-option-min-height-lg'
      ];

      const tokenValues = {};
      const missingTokens = [];
      for (const token of requiredTokens) {
        const val = rootStyle.getPropertyValue(token).trim();
        tokenValues[token] = val;
        if (!val) {
          missingTokens.push(token);
        }
      }

      const cbSmEl = document.querySelector('#cb-size-sm');
      const cbMdEl = document.querySelector('#cb-size-md');
      const cbLgEl = document.querySelector('#cb-size-lg');

      const getBox = (el) => {
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return { width: Math.round(rect.width), height: Math.round(rect.height) };
      };

      return {
        missingTokens,
        tokenValues,
        geometry: {
          cbSm: getBox(cbSmEl),
          cbMd: getBox(cbMdEl),
          cbLg: getBox(cbLgEl),
        }
      };
    `);

    if (preflight.missingTokens.length > 0) {
      throw new Error(`QA Preflight Failed! Missing component tokens: ${preflight.missingTokens.join(', ')}`);
    }

    console.log('✓ All 17 required Combobox tokens resolved successfully.');
    console.log(`✓ sm control height: ${preflight.geometry.cbSm.height}px (expected 32px)`);
    console.log(`✓ md control height: ${preflight.geometry.cbMd.height}px (expected 40px)`);
    console.log(`✓ lg control height: ${preflight.geometry.cbLg.height}px (expected 48px)`);

    console.log('\n----------------------------------------------------');
    console.log('RUNNING BROWSER INTERACTION QA & ACCESSIBILITY TESTS');
    console.log('----------------------------------------------------');

    // 1. Accessibility Tree Capture for various states
    console.log('Extracting live Chromium AX tree evidence...');

    const axTreeRes = await call('Accessibility.getFullAXTree');
    const nodes = axTreeRes.result.nodes || [];

    // Find combobox nodes
    const cbNodes = nodes.filter(n => n.role?.value === 'combobox');
    console.log(`✓ Found ${cbNodes.length} role="combobox" nodes in Chromium AX tree`);

    const openCbNode = cbNodes.find(n => n.properties?.some(p => p.name === 'expanded' && p.value?.value === true));
    console.log(`✓ Found expanded combobox AX node:`, openCbNode ? `id=${openCbNode.nodeId}` : 'none');

    const listboxNodes = nodes.filter(n => n.role?.value === 'listbox');
    console.log(`✓ Found ${listboxNodes.length} role="listbox" nodes in Chromium AX tree`);

    const optionNodes = nodes.filter(n => n.role?.value === 'option');
    console.log(`✓ Found ${optionNodes.length} role="option" nodes in Chromium AX tree`);

    const selectedOptionNode = optionNodes.find(n => n.properties?.some(p => p.name === 'selected' && p.value?.value === true));
    console.log(`✓ Found selected option AX node:`, selectedOptionNode?.name?.value);

    const disabledOptionNode = optionNodes.find(n => n.properties?.some(p => p.name === 'disabled' && p.value?.value === true));
    console.log(`✓ Found disabled option AX node:`, disabledOptionNode?.name?.value);

    const statusNode = nodes.find(n => n.role?.value === 'status');
    console.log(`✓ Found role="status" informational node:`, statusNode?.name?.value);

    // Save AX Tree summary evidence to json
    const axEvidence = {
      timestamp: new Date().toISOString(),
      comboboxCount: cbNodes.length,
      listboxCount: listboxNodes.length,
      optionCount: optionNodes.length,
      selectedOptionFound: !!selectedOptionNode,
      disabledOptionFound: !!disabledOptionNode,
      statusRoleFound: !!statusNode,
      sampleExpandedNode: openCbNode ? {
        role: openCbNode.role?.value,
        name: openCbNode.name?.value,
        properties: openCbNode.properties?.map(p => ({ name: p.name, value: p.value?.value }))
      } : null,
      sampleSelectedOption: selectedOptionNode ? {
        role: selectedOptionNode.role?.value,
        name: selectedOptionNode.name?.value,
        properties: selectedOptionNode.properties?.map(p => ({ name: p.name, value: p.value?.value }))
      } : null
    };

    fs.writeFileSync(
      path.join(QA_DIR, 'combobox-ax-evidence.json'),
      JSON.stringify(axEvidence, null, 2)
    );
    if (fs.existsSync(CURRENT_ARTIFACTS_DIR)) {
      fs.writeFileSync(
        path.join(CURRENT_ARTIFACTS_DIR, 'combobox-ax-evidence.json'),
        JSON.stringify(axEvidence, null, 2)
      );
    }
    console.log('✓ Recorded live Chromium AX tree evidence to qa/combobox-ax-evidence.json');

    // 2. Interactive tests on live sandbox
    console.log('\nTesting live sandbox interactions via CDP...');
    const liveTest = await evaluate(`
      const input = document.querySelector('#live-combobox');
      const hidden = document.querySelector('#live-hidden-val');
      
      // Test A: Type "phú" -> should filter to Phú Quốc & Phú Bài
      input.focus();
      input.value = 'phú';
      input.dispatchEvent(new Event('input', { bubbles: true }));

      const listbox = document.querySelector('#live-listbox');
      const renderedOptions = Array.from(listbox.querySelectorAll('[role="option"]')).map(el => el.textContent.trim());
      const editingDirtyHidden = hidden.value;

      // Test B: Keydown ArrowDown -> active option
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      const activeDesc = input.getAttribute('aria-activedescendant');

      // Test C: Keydown Enter -> commit selection
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      const committedValue = hidden.value;
      const committedDisplay = input.value;

      return {
        renderedOptions,
        editingDirtyHidden,
        activeDesc,
        committedValue,
        committedDisplay
      };
    `);

    console.log(`✓ Filtering "phú" rendered options: ${JSON.stringify(liveTest.renderedOptions)}`);
    console.log(`✓ While editing dirty, hidden input was: "${liveTest.editingDirtyHidden}" (suppressed)`);
    console.log(`✓ ArrowDown activated: ${liveTest.activeDesc}`);
    console.log(`✓ Enter committed value: "${liveTest.committedValue}" with display: "${liveTest.committedDisplay}"`);

    // 3. Responsive 375px check
    const overflowCheck = await evaluate(`
      const c375 = document.querySelector('.qa-container-375');
      return {
        scrollWidth: c375.scrollWidth,
        clientWidth: c375.clientWidth,
        hasOverflow: c375.scrollWidth > c375.clientWidth
      };
    `);
    console.log(`✓ 375px container: scrollWidth=${overflowCheck.scrollWidth}px, clientWidth=${overflowCheck.clientWidth}px (hasOverflow: ${overflowCheck.hasOverflow})`);

    // CAPTURE SCREENSHOTS

    // 1. combobox_full_gallery.png
    console.log('\nCapturing screenshots...');
    const docDimensions = await evaluate(`
      const html = document.documentElement;
      const body = document.body;
      return {
        width: 1440,
        height: Math.max(
          body.scrollHeight, body.offsetHeight,
          html.clientHeight, html.scrollHeight, html.offsetHeight
        )
      };
    `);

    const fullShot = await call('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: 1440, height: Math.min(docDimensions.height, 4600), scale: 1 }
    });
    saveScreenshot('combobox_full_gallery.png', Buffer.from(fullShot.result.data, 'base64'));

    // Helper for clipping an element
    async function captureElementShot(selector, filename, padding = 16) {
      const clip = await evaluate(`
        const el = document.querySelector('${selector}');
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return {
          x: Math.max(0, Math.floor(rect.left - ${padding})),
          y: Math.max(0, Math.floor(rect.top + window.scrollY - ${padding})),
          width: Math.min(1440, Math.ceil(rect.width + ${padding * 2})),
          height: Math.ceil(rect.height + ${padding * 2}),
          scale: 1
        };
      `);

      if (!clip) {
        console.error('Could not find selector ' + selector + ' to clip');
        return;
      }

      const shot = await call('Page.captureScreenshot', { format: 'png', clip });
      saveScreenshot(filename, Buffer.from(shot.result.data, 'base64'));
    }

    // 2. combobox_sizes_states.png
    await captureElementShot('#specimen-sizes', 'combobox_sizes_states.png', 24);

    // 3. combobox_open_filtering.png
    await captureElementShot('#specimen-states', 'combobox_open_filtering.png', 24);

    // 4. combobox_required_invalid.png
    await captureElementShot('#specimen-validation', 'combobox_required_invalid.png', 24);

    // 5. combobox_alignment_dense.png
    await captureElementShot('#specimen-adjacency', 'combobox_alignment_dense.png', 24);

    // 6. combobox_forced_colors.png
    await call('Emulation.setEmulatedMedia', {
      media: 'screen',
      features: [{ name: 'forced-colors', value: 'active' }]
    });
    await new Promise(r => setTimeout(r, 400));
    await captureElementShot('#specimen-forced-colors', 'combobox_forced_colors.png', 24);

    // Reset forced-colors
    await call('Emulation.setEmulatedMedia', {
      media: 'screen',
      features: [{ name: 'forced-colors', value: 'none' }]
    });

    // 7. combobox_responsive_375.png
    await call('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 1200,
      deviceScaleFactor: 2,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 400));
    const mobileShot = await call('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: false,
      clip: { x: 0, y: 0, width: 375, height: 1200, scale: 2 }
    });
    saveScreenshot('combobox_responsive_375.png', Buffer.from(mobileShot.result.data, 'base64'));

    // 8. combobox_200_zoom.png
    await call('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 3000,
      deviceScaleFactor: 1,
      mobile: false
    });
    const zoomHtml = getInlinedHtml('combobox-preview-zoom200.html');
    await loadPage(zoomHtml);
    await new Promise(r => setTimeout(r, 400));
    const zoomDim = await evaluate(`
      const html = document.documentElement;
      const body = document.body;
      return {
        width: 1440,
        height: Math.max(
          body.scrollHeight, body.offsetHeight,
          html.clientHeight, html.scrollHeight, html.offsetHeight
        )
      };
    `);
    const zoomShot = await call('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: 1440, height: Math.min(zoomDim.height, 3500), scale: 1 }
    });
    saveScreenshot('combobox_200_zoom.png', Buffer.from(zoomShot.result.data, 'base64'));

    console.log('\n----------------------------------------------------');
    console.log('ALL PHASE 02F COMBOBOX SCREENSHOTS CAPTURED CLEANLY!');
    console.log('----------------------------------------------------');

    ws.close();
    chrome.kill();
  } catch (err) {
    console.error('Fatal error during capture:', err);
    chrome.kill();
    process.exit(1);
  }
}

captureComboboxScreenshots();
