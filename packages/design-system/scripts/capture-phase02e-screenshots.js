/**
 * Airdata Design System — Phase 02E Select Screenshot Capture & Runtime Verification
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
const PREV_ARTIFACTS_DIR = 'C:\\Users\\ADMIN\\.gemini\\antigravity-ide\\brain\\35eb74ef-32e0-4286-9230-339fb8cc3227';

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
  const selectionShellCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', '_internal', 'SelectionShell.css'), 'utf8');
  const selectCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Select', 'Select.css'), 'utf8');
  const chkCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Checkbox', 'Checkbox.css'), 'utf8');
  const swCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Switch', 'Switch.css'), 'utf8');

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
    ${selectionShellCss}
    ${btnCss}
    ${inputCss}
    ${selectCss}
    ${chkCss}
    ${swCss}
  `;

  html = html.replace(
    /<link rel="stylesheet" href="\.\.\/dist\/css\/tokens\.css">[\s\S]*?<link rel="stylesheet" href="\.\.\/dist\/components\/(?:Switch\/Switch|Input\/Input)\.css">/,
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
  if (fs.existsSync(PREV_ARTIFACTS_DIR)) {
    fs.writeFileSync(path.join(PREV_ARTIFACTS_DIR, filename), buffer);
  }

  console.log(`✓ Saved ${filename} (${buffer.length} bytes) to qa/, exports/, artifacts/`);
}

async function captureFreshScreenshots() {
  console.log('====================================================');
  console.log('CAPTURING ALL PHASE 02E SELECT SCREENSHOTS (AMENDMENT A1)');
  console.log('====================================================\n');

  const html = getInlinedHtml('select-preview.html');

  const tempProfile = path.join(ROOT_DIR, '.temp-chrome-profile-fresh');
  if (!fs.existsSync(tempProfile)) {
    fs.mkdirSync(tempProfile, { recursive: true });
  }

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9229',
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1440,1200',
    `--user-data-dir=${tempProfile}`
  ]);

  let tabs = null;
  for (let i = 0; i < 15; i++) {
    await new Promise(resolve => setTimeout(resolve, 500));
    try {
      const listRes = await fetch('http://127.0.0.1:9229/json/list');
      tabs = await listRes.json();
      if (tabs && tabs.length > 0) break;
    } catch (e) {
      // Retry
    }
  }

  if (!tabs || tabs.length === 0) {
    throw new Error('Could not connect to Chrome DevTools on port 9229');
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
      height: 4000,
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

    console.log('\n----------------------------------------------------');
    console.log('RUNNING PRE-FLIGHT SELECT TOKEN & GEOMETRY ASSERTIONS');
    console.log('----------------------------------------------------');

    const preflight = await evaluate(`
      const rootStyle = getComputedStyle(document.documentElement);

      // 1. Required Tier 3 & 4 component tokens
      const requiredTokens = [
        '--ds-color-focus-ring',
        '--ds-color-border-control',
        '--ds-color-border-control-hover',
        '--ds-component-select-min-height-sm',
        '--ds-component-select-min-height-md',
        '--ds-component-select-min-height-lg',
        '--ds-component-select-border-color-default',
        '--ds-component-select-border-color-hover',
        '--ds-component-select-chevron-size-md',
        '--ds-component-select-duration',
        '--ds-component-select-easing'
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

      // 2. Computed geometry and styles on actual DOM elements
      const selSmEl = document.querySelector('#select-sm');
      const selMdEl = document.querySelector('#select-md');
      const selLgEl = document.querySelector('#select-lg');
      const chevMdEl = document.querySelector('#specimen-size-md .ds-select__chevron');

      const getBox = (el) => {
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return { width: Math.round(rect.width), height: Math.round(rect.height) };
      };

      const geometry = {
        selSm: getBox(selSmEl),
        selMd: getBox(selMdEl),
        selLg: getBox(selLgEl),
        chevMd: getBox(chevMdEl)
      };

      // 3. Computed styles on Select
      const selMdComputed = getComputedStyle(selMdEl);
      const computedFontFamily = selMdComputed.fontFamily;
      const computedBorderColor = selMdComputed.borderColor;
      const computedDuration = selMdComputed.transitionDuration;
      const paddingEndMd = parseInt(selMdComputed.paddingInlineEnd || selMdComputed.paddingRight, 10);
      const chevRight = parseInt(getComputedStyle(chevMdEl).insetInlineEnd || getComputedStyle(chevMdEl).right, 10);

      // 4. Color checks
      const focusRingVal = tokenValues['--ds-color-focus-ring'];
      const borderControlVal = tokenValues['--ds-color-border-control'];

      return {
        tokenValues,
        missingTokens,
        geometry,
        computedFontFamily,
        computedBorderColor,
        computedDuration,
        paddingEndMd,
        chevRight,
        focusRingVal,
        borderControlVal
      };
    `);

    console.log('Resolved component & semantic tokens:');
    for (const [t, v] of Object.entries(preflight.tokenValues)) {
      console.log(`  ✓ ${t}: ${v}`);
    }

    if (preflight.missingTokens.length > 0) {
      throw new Error(`FATAL: Required tokens unresolved during QA: ${preflight.missingTokens.join(', ')}`);
    }

    console.log('\nComputed geometry results:');
    console.log(`  Select sm height: ${preflight.geometry.selSm?.height}px (expected 32px)`);
    console.log(`  Select md height: ${preflight.geometry.selMd?.height}px (expected 40px)`);
    console.log(`  Select lg height: ${preflight.geometry.selLg?.height}px (expected 48px)`);
    console.log(`  Chevron md box:   ${preflight.geometry.chevMd?.width}x${preflight.geometry.chevMd?.height}px (expected 16x16px)`);
    console.log(`  Select md padding-inline-end: ${preflight.paddingEndMd}px (reserves clearance for chevron offset ${preflight.chevRight}px)`);

    console.log('\nComputed style assertions:');
    console.log(`  Focus ring token: ${preflight.focusRingVal} (expected #16610E)`);
    console.log(`  Control border token: ${preflight.borderControlVal} (expected #64748B)`);
    console.log(`  Select md computed border-color: ${preflight.computedBorderColor} (expected rgb(100, 116, 139))`);
    console.log(`  Select md computed font-family: ${preflight.computedFontFamily}`);
    console.log(`  Select md computed transition-duration: ${preflight.computedDuration} (expected 0.1s / 100ms)`);

    const g = preflight.geometry;
    if (!g.selSm || g.selSm.height !== 32) {
      throw new Error(`FATAL: Select sm computed height must be 32px, got ${g.selSm?.height}`);
    }
    if (!g.selMd || g.selMd.height !== 40) {
      throw new Error(`FATAL: Select md computed height must be 40px, got ${g.selMd?.height}`);
    }
    if (!g.selLg || g.selLg.height !== 48) {
      throw new Error(`FATAL: Select lg computed height must be 48px, got ${g.selLg?.height}`);
    }
    if (!g.chevMd || g.chevMd.width !== 16 || g.chevMd.height !== 16) {
      throw new Error(`FATAL: Chevron md computed size must be 16x16, got ${JSON.stringify(g.chevMd)}`);
    }

    if (preflight.focusRingVal !== '#16610E') {
      throw new Error(`FATAL: Focus ring token must be #16610E, got ${preflight.focusRingVal}`);
    }
    if (preflight.borderControlVal !== '#64748B') {
      throw new Error(`FATAL: Control border token must be #64748B, got ${preflight.borderControlVal}`);
    }
    if (preflight.computedBorderColor !== 'rgb(100, 116, 139)') {
      throw new Error(`FATAL: Select computed border-color must be rgb(100, 116, 139), got ${preflight.computedBorderColor}`);
    }
    if (!preflight.computedFontFamily.includes('Airdata UI')) {
      throw new Error(`FATAL: Select computed font-family must contain Airdata UI, got ${preflight.computedFontFamily}`);
    }
    if (preflight.computedDuration !== '0.1s') {
      throw new Error(`FATAL: Select computed transition-duration must be 0.1s (100ms), got ${preflight.computedDuration}`);
    }

    // 1. select_full_gallery.png
    console.log('\n1. Capturing select_full_gallery.png (True Document Full Height — Sections 1–4)...');
    const docDimensions = await evaluate(`
      const body = document.body;
      const html = document.documentElement;
      const height = Math.max(
        body.scrollHeight, body.offsetHeight,
        html.clientHeight, html.scrollHeight, html.offsetHeight
      );
      return { width: 1440, height: Math.ceil(height) };
    `);
    console.log(`Document full height measured: ${docDimensions.height}px (Width: ${docDimensions.width}px)`);

    await call('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: docDimensions.height,
      deviceScaleFactor: 1,
      mobile: false
    });
    await new Promise(r => setTimeout(r, 400));

    const fullRes = await call('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: 1440, height: docDimensions.height, scale: 1 }
    });
    saveScreenshot('select_full_gallery.png', Buffer.from(fullRes.result.data, 'base64'));

    // 2. select_sizes_and_states.png (Section 1)
    console.log('\n2. Capturing select_sizes_and_states.png...');
    const sec1Rect = await evaluate(`
      const el = document.getElementById('qa-sizes-and-states');
      const r = el.getBoundingClientRect();
      return { x: 0, y: Math.max(0, Math.floor(r.top + window.scrollY - 16)), width: 1440, height: Math.ceil(r.height + 32) };
    `);
    const sec1Res = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: sec1Rect.x, y: sec1Rect.y, width: sec1Rect.width, height: sec1Rect.height, scale: 1 }
    });
    saveScreenshot('select_sizes_and_states.png', Buffer.from(sec1Res.result.data, 'base64'));

    // 3. select_required_invalid.png (Section 2)
    console.log('\n3. Capturing select_required_invalid.png...');
    const sec2Rect = await evaluate(`
      const el = document.getElementById('qa-required-invalid');
      const r = el.getBoundingClientRect();
      return { x: 0, y: Math.max(0, Math.floor(r.top + window.scrollY - 16)), width: 1440, height: Math.ceil(r.height + 32) };
    `);
    const sec2Res = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: sec2Rect.x, y: sec2Rect.y, width: sec2Rect.width, height: sec2Rect.height, scale: 1 }
    });
    saveScreenshot('select_required_invalid.png', Buffer.from(sec2Res.result.data, 'base64'));

    // 4. select_alignment_and_dense_form.png (Section 3)
    console.log('\n4. Capturing select_alignment_and_dense_form.png...');
    const sec3Rect = await evaluate(`
      const el = document.getElementById('qa-alignment-and-dense-form');
      const r = el.getBoundingClientRect();
      return { x: 0, y: Math.max(0, Math.floor(r.top + window.scrollY - 16)), width: 1440, height: Math.ceil(r.height + 32) };
    `);
    const sec3Res = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: sec3Rect.x, y: sec3Rect.y, width: sec3Rect.width, height: sec3Rect.height, scale: 1 }
    });
    saveScreenshot('select_alignment_and_dense_form.png', Buffer.from(sec3Res.result.data, 'base64'));

    // 5. select_forced_colors.png (High Contrast / Forced Colors Active)
    console.log('\n5. Capturing select_forced_colors.png with real CDP forced-colors emulation...');
    await call('Emulation.setEmulatedMedia', {
      media: 'screen',
      features: [{ name: 'forced-colors', value: 'active' }]
    });
    await new Promise(r => setTimeout(r, 400));
    const fcMatches = await evaluate(`matchMedia('(forced-colors: active)').matches`);
    console.log(`  matchMedia('(forced-colors: active)').matches = ${fcMatches}`);
    if (!fcMatches) {
      throw new Error('FATAL: forced-colors emulation failed');
    }

    const fcRes = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: sec1Rect.x, y: sec1Rect.y, width: sec1Rect.width, height: sec1Rect.height, scale: 1 }
    });
    saveScreenshot('select_forced_colors.png', Buffer.from(fcRes.result.data, 'base64'));

    // Reset forced-colors
    await call('Emulation.setEmulatedMedia', {
      media: 'screen',
      features: [{ name: 'forced-colors', value: 'none' }]
    });

    // 6. select_responsive_375.png (Mobile 375px Viewport)
    console.log('\n6. Capturing select_responsive_375.png at 375px mobile viewport...');
    await call('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 2000,
      deviceScaleFactor: 1,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 500));

    // Responsive horizontal overflow assertion at 375px
    const responsiveAudit = await evaluate(`
      const html = document.documentElement;
      const body = document.body;
      const scrollWidth = html.scrollWidth;
      const clientWidth = html.clientWidth;
      const hasPageOverflow = scrollWidth > clientWidth;

      const cards = Array.from(document.querySelectorAll('.qa-card, .qa-dense-form'));
      const cardProtrusions = [];

      cards.forEach((card, idx) => {
        const parentSection = card.closest('.qa-section');
        if (!parentSection) return;
        const cardRect = card.getBoundingClientRect();
        const sectionRect = parentSection.getBoundingClientRect();
        if (cardRect.right > sectionRect.right + 1.5) {
          cardProtrusions.push({
            index: idx,
            cardRight: Math.round(cardRect.right),
            sectionRight: Math.round(sectionRect.right),
            diff: Math.round(cardRect.right - sectionRect.right)
          });
        }
      });

      return {
        scrollWidth,
        clientWidth,
        hasPageOverflow,
        cardProtrusions,
        totalCards: cards.length
      };
    `);

    console.log('375px Responsive Audit results:');
    console.log(`  Scroll width: ${responsiveAudit.scrollWidth}px, Client width: ${responsiveAudit.clientWidth}px`);
    console.log(`  Page horizontal overflow: ${responsiveAudit.hasPageOverflow ? 'YES (FAIL)' : 'NO (PASS)'}`);
    console.log(`  Total cards inspected: ${responsiveAudit.totalCards}`);
    console.log(`  Protruding cards: ${responsiveAudit.cardProtrusions.length}`);

    if (responsiveAudit.hasPageOverflow) {
      throw new Error(`FATAL: 375px viewport has horizontal page-level overflow: scrollWidth (${responsiveAudit.scrollWidth}) > clientWidth (${responsiveAudit.clientWidth})`);
    }

    const mobRes = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width: 375, height: 1600, scale: 1 }
    });
    saveScreenshot('select_responsive_375.png', Buffer.from(mobRes.result.data, 'base64'));

    // Reset device metrics to desktop
    await call('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 2000,
      deviceScaleFactor: 1,
      mobile: false
    });
    await new Promise(r => setTimeout(r, 400));

    // 7. REAL CHROMIUM ACCESSIBILITY TREE QA (Requirement 8)
    console.log('\n----------------------------------------------------');
    console.log('8. REAL CHROMIUM ACCESSIBILITY TREE QA (CDP getFullAXTree & getPartialAXTree)');
    console.log('----------------------------------------------------');

    const doc = await call('DOM.getDocument');
    const rootNodeId = doc.result.root.nodeId;

    async function getAXInfo(selector) {
      // 1. Fetch DOM attributes and properties directly
      const domDetails = await evaluate(`
        const el = document.querySelector('${selector}');
        if (!el) return null;
        return {
          hasRequiredAttr: el.hasAttribute('required'),
          requiredAttrValue: el.getAttribute('required'),
          domRequiredProp: el.required,
          validityValueMissing: el.validity ? el.validity.valueMissing : undefined,
          validityValid: el.validity ? el.validity.valid : undefined,
          domDisabledProp: el.disabled,
          ariaInvalidAttr: el.getAttribute('aria-invalid'),
          ariaDescribedbyAttr: el.getAttribute('aria-describedby')
        };
      `);

      // 2. Fetch CDP AX Tree Node
      const qRes = await call('DOM.querySelector', { nodeId: rootNodeId, selector });
      const nodeId = qRes.result.nodeId;
      if (!nodeId) throw new Error(`Node not found for selector ${selector}`);

      const axPartial = await call('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false });
      const axNode = axPartial.result.nodes?.[0];
      if (!axNode) throw new Error(`AX node missing for ${selector}`);

      const props = {};
      if (axNode.properties) {
        for (const p of axNode.properties) {
          props[p.name] = p.value?.value;
        }
      }

      return {
        selector,
        dom: domDetails,
        rawAX: {
          role: axNode.role?.value,
          name: axNode.name?.value,
          value: axNode.value?.value,
          hasRequiredProperty: 'required' in props,
          requiredValue: 'required' in props ? props.required : 'OMITTED_BY_CHROMIUM',
          invalidValue: 'invalid' in props ? props.invalid : null,
          disabledValue: 'disabled' in props ? props.disabled : null,
          description: axNode.description?.value ?? null,
          allPropertyKeys: Object.keys(props),
          rawProperties: props
        }
      };
    }

    const axNormal = await getAXInfo('#select-md');
    const axReqEmpty = await getAXInfo('#select-req-empty');
    const axInvalid = await getAXInfo('#select-invalid');
    const axDisabled = await getAXInfo('#select-disabled');

    console.log('\n1. Normal Selected Select (#select-md):');
    console.log(JSON.stringify(axNormal, null, 2));

    console.log('\n2. Required Empty Select (#select-req-empty):');
    console.log(JSON.stringify(axReqEmpty, null, 2));

    console.log('\n3. Invalid Select (#select-invalid):');
    console.log(JSON.stringify(axInvalid, null, 2));

    console.log('\n4. Disabled Select (#select-disabled):');
    console.log(JSON.stringify(axDisabled, null, 2));

    // Save AX evidence object for report
    const axEvidence = {
      normal: axNormal,
      requiredEmpty: axReqEmpty,
      invalid: axInvalid,
      disabled: axDisabled
    };

    // 8. FORM SERIALIZATION COMPLETION (Requirement 9)
    console.log('\n----------------------------------------------------');
    console.log('9. FORM SERIALIZATION & NATIVE OPTION VALUE VERIFICATION');
    console.log('----------------------------------------------------');

    const formSerialResult = await evaluate(`
      const testForm = document.createElement('form');
      testForm.id = 'cdp-serialization-form';

      // 1. Option without value attribute
      const selNoVal = document.createElement('select');
      selNoVal.name = 'noValueAttr';
      selNoVal.id = 'cdp-sel-no-val';
      const optNoVal1 = document.createElement('option');
      optNoVal1.textContent = 'Không có value attribute';
      const optNoVal2 = document.createElement('option');
      optNoVal2.value = 'co-val';
      optNoVal2.textContent = 'Có value attribute';
      selNoVal.appendChild(optNoVal1);
      selNoVal.appendChild(optNoVal2);
      testForm.appendChild(selNoVal);

      // 2. Controlled / single select
      const selFlight = document.createElement('select');
      selFlight.name = 'flightType';
      selFlight.id = 'cdp-sel-flight';
      const optFlight1 = document.createElement('option');
      optFlight1.value = 'commercial';
      optFlight1.textContent = 'Thương mại thường lệ';
      optFlight1.defaultSelected = true;
      optFlight1.selected = true;
      const optFlight2 = document.createElement('option');
      optFlight2.value = 'cargo';
      optFlight2.textContent = 'Vận chuyển hàng hóa';
      selFlight.appendChild(optFlight1);
      selFlight.appendChild(optFlight2);
      testForm.appendChild(selFlight);

      // 3. Uncontrolled defaultValue select
      const selCabin = document.createElement('select');
      selCabin.name = 'cabinClass';
      selCabin.id = 'cdp-sel-cabin';
      const optCabin1 = document.createElement('option');
      optCabin1.value = 'eco';
      optCabin1.textContent = 'Phổ thông';
      const optCabin2 = document.createElement('option');
      optCabin2.value = 'bus';
      optCabin2.textContent = 'Thương gia';
      optCabin2.defaultSelected = true;
      optCabin2.selected = true;
      selCabin.appendChild(optCabin1);
      selCabin.appendChild(optCabin2);
      testForm.appendChild(selCabin);

      // 4. Required empty select
      const selReq = document.createElement('select');
      selReq.name = 'airline';
      selReq.id = 'cdp-sel-req';
      selReq.required = true;
      const optReq1 = document.createElement('option');
      optReq1.value = '';
      optReq1.textContent = '-- Chọn hãng --';
      optReq1.defaultSelected = true;
      optReq1.selected = true;
      const optReq2 = document.createElement('option');
      optReq2.value = 'vna';
      optReq2.textContent = 'Vietnam Airlines';
      selReq.appendChild(optReq1);
      selReq.appendChild(optReq2);
      testForm.appendChild(selReq);

      // 5. Disabled select
      const selDis = document.createElement('select');
      selDis.name = 'disabledSelect';
      selDis.id = 'cdp-sel-dis';
      selDis.disabled = true;
      const optDis1 = document.createElement('option');
      optDis1.value = 'locked-val';
      optDis1.textContent = 'Khóa';
      selDis.appendChild(optDis1);
      testForm.appendChild(selDis);

      document.body.appendChild(testForm);

      const firstOpt = document.getElementById('cdp-sel-no-val').options[0];
      const optAttrAnalysis = {
        hasValueAttribute: firstOpt.hasAttribute('value'),
        optionValue: firstOpt.value,
        optionText: firstOpt.text,
        selectValue: document.getElementById('cdp-sel-no-val').value
      };

      const initialData = Object.fromEntries(new FormData(testForm).entries());

      // Mutate
      document.getElementById('cdp-sel-no-val').selectedIndex = 1;
      document.getElementById('cdp-sel-flight').value = 'cargo';
      document.getElementById('cdp-sel-cabin').value = 'eco';
      document.getElementById('cdp-sel-req').value = 'vna';

      const mutatedData = Object.fromEntries(new FormData(testForm).entries());

      // Reset
      testForm.reset();
      const resetData = Object.fromEntries(new FormData(testForm).entries());

      document.body.removeChild(testForm);

      return {
        optAttrAnalysis,
        initialData,
        mutatedData,
        resetData
      };
    `);

    console.log('Form serialization result:');
    console.log(JSON.stringify(formSerialResult, null, 2));

    if (formSerialResult.optAttrAnalysis.hasValueAttribute !== false) {
      throw new Error('FATAL: First option has unexpected value attribute');
    }
    if (formSerialResult.optAttrAnalysis.selectValue !== 'Không có value attribute') {
      throw new Error(`FATAL: Option without value attribute must serialize to option text, got ${formSerialResult.optAttrAnalysis.selectValue}`);
    }
    if (formSerialResult.initialData.noValueAttr !== 'Không có value attribute') {
      throw new Error(`FATAL: Initial FormData missing correct option text for noValueAttr`);
    }
    if (formSerialResult.initialData.airline !== '') {
      throw new Error(`FATAL: Required empty select must serialize to empty string`);
    }
    if ('disabledSelect' in formSerialResult.initialData) {
      throw new Error('FATAL: Disabled select must not be serialized by FormData');
    }

    // 9. AUTOMATED CSS 200% LAYOUT STRESS FIXTURE (Requirement 10)
    console.log('\n----------------------------------------------------');
    console.log('10. SELECT AUTOMATED CSS 200% LAYOUT STRESS TEST');
    console.log('----------------------------------------------------');

    const zoom200Html = getInlinedHtml('select-preview-zoom200.html');
    await loadPage(zoom200Html);

    const zoom200Audit = await evaluate(`
      const html = document.documentElement;
      const body = document.body;
      const scrollWidth = html.scrollWidth;
      const clientWidth = html.clientWidth;
      const hasHorizontalOverflow = scrollWidth > clientWidth;

      // Check cards bounds inside sections
      const cards = Array.from(document.querySelectorAll('.qa-card'));
      const cardProtrusions = [];
      cards.forEach((c, idx) => {
        const sec = c.closest('.qa-section');
        if (!sec) return;
        const cr = c.getBoundingClientRect();
        const sr = sec.getBoundingClientRect();
        if (cr.right > sr.right + 1.5) {
          cardProtrusions.push({ index: idx, id: c.id, overflow: cr.right - sr.right });
        }
      });

      // Check chevron bounds inside select control container
      const chevrons = Array.from(document.querySelectorAll('.ds-select__chevron'));
      const chevronProtrusions = [];
      chevrons.forEach((chev, idx) => {
        const parentSelect = chev.closest('.ds-select');
        if (!parentSelect) return;
        const cr = chev.getBoundingClientRect();
        const pr = parentSelect.getBoundingClientRect();
        if (cr.right > pr.right || cr.left < pr.left) {
          chevronProtrusions.push({ index: idx, parentId: parentSelect.querySelector('select')?.id });
        }
      });

      return {
        scrollWidth,
        clientWidth,
        hasHorizontalOverflow,
        cardProtrusions,
        chevronProtrusions,
        totalCards: cards.length,
        totalChevrons: chevrons.length
      };
    `);

    console.log(`  Scroll width: ${zoom200Audit.scrollWidth}px, Client width: ${zoom200Audit.clientWidth}px`);
    console.log(`  Page-level horizontal overflow: ${zoom200Audit.hasHorizontalOverflow ? 'FAIL' : 'NONE (PASS)'}`);
    console.log(`  Card protrusions: ${zoom200Audit.cardProtrusions.length}`);
    console.log(`  Chevron protrusions / overlap: ${zoom200Audit.chevronProtrusions.length}`);

    if (zoom200Audit.hasHorizontalOverflow) {
      throw new Error(`FATAL: 200% Zoom stress test produced horizontal page overflow: ${zoom200Audit.scrollWidth} > ${zoom200Audit.clientWidth}`);
    }
    if (zoom200Audit.cardProtrusions.length > 0) {
      throw new Error(`FATAL: 200% Zoom stress test card protrusions: ${JSON.stringify(zoom200Audit.cardProtrusions)}`);
    }
    if (zoom200Audit.chevronProtrusions.length > 0) {
      throw new Error(`FATAL: 200% Zoom stress test chevron protrusions: ${JSON.stringify(zoom200Audit.chevronProtrusions)}`);
    }

    console.log('Automated CSS 200% layout stress test: PASS');
    console.log('Actual browser zoom 200% remains: PENDING HUMAN QA');

    // Measure document height and capture select_200_zoom.png
    const zDocDimensions = await evaluate(`
      const body = document.body;
      const html = document.documentElement;
      const height = Math.max(
        body.scrollHeight, body.offsetHeight,
        html.clientHeight, html.scrollHeight, html.offsetHeight
      );
      return { width: 1440, height: Math.ceil(height) };
    `);

    await call('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: zDocDimensions.height,
      deviceScaleFactor: 1,
      mobile: false
    });
    await new Promise(r => setTimeout(r, 400));

    const zoom200Res = await call('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: 1440, height: zDocDimensions.height, scale: 1 }
    });
    saveScreenshot('select_200_zoom.png', Buffer.from(zoom200Res.result.data, 'base64'));

    console.log('\n====================================================');
    console.log('ALL PHASE 02E SELECT SCREENSHOTS & AUDITS COMPLETED SUCCESSFULLY');
    console.log('====================================================\n');
  } finally {
    chrome.kill();
  }
}

captureFreshScreenshots().catch(err => {
  console.error('\nCapture failed with error:', err);
  process.exit(1);
});
