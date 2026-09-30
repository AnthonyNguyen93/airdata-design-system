const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const QA_DIR = path.join(ROOT_DIR, 'qa');
const EXPORTS_DIR = path.join(ROOT_DIR, 'exports');
const ARTIFACTS_DIR = 'C:\\Users\\ADMIN\\.gemini\\antigravity-ide\\brain\\35eb74ef-32e0-4286-9230-339fb8cc3227';

if (!fs.existsSync(EXPORTS_DIR)) {
  fs.mkdirSync(EXPORTS_DIR, { recursive: true });
}

function getInlinedPreviewHtml() {
  let html = fs.readFileSync(path.join(QA_DIR, 'selection-controls-preview.html'), 'utf8');

  // Verify no stale radio invalid text exists in preview HTML
  if (html.includes('Invalid Radio') || html.includes('ds-radio--invalid')) {
    throw new Error('FATAL: selection-controls-preview.html contains stale "Invalid Radio" or "ds-radio--invalid"');
  }

  // Read real production token cascade files
  const primitivesCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'primitives.css'), 'utf8');
  const semanticCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'semantic.css'), 'utf8');
  const themesCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'themes.css'), 'utf8');
  const componentsCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'components.css'), 'utf8');
  const tokensCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'tokens.css'), 'utf8');

  // Read production component CSS files
  const btnCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Button', 'Button.css'), 'utf8');
  const shellCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', '_internal', 'SelectionShell.css'), 'utf8');
  const chkCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Checkbox', 'Checkbox.css'), 'utf8');
  const radCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Radio', 'Radio.css'), 'utf8');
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
    ${btnCss}
    ${shellCss}
    ${chkCss}
    ${radCss}
    ${swCss}
  `;

  html = html.replace(
    /<!-- Compiled Design System Tokens & Component Styles -->[\s\S]*?<link rel="stylesheet" href="\.\.\/dist\/components\/Switch\/Switch\.css">/,
    `<style>\n${combinedCss}\n</style>`
  );

  return html;
}

function saveScreenshot(filename, buffer) {
  const qaPath = path.join(QA_DIR, filename);
  const exportsPath = path.join(EXPORTS_DIR, filename);
  const artifactsPath = path.join(ARTIFACTS_DIR, filename);

  fs.writeFileSync(qaPath, buffer);
  fs.writeFileSync(exportsPath, buffer);
  fs.writeFileSync(artifactsPath, buffer);

  console.log(`✓ Saved ${filename} (${buffer.length} bytes) to qa/, exports/, artifacts/`);
}

async function captureFreshScreenshots() {
  console.log('====================================================');
  console.log('REGENERATING ALL PHASE 02D SCREENSHOTS FROM FRESH SOURCE');
  console.log('====================================================\n');

  const html = getInlinedPreviewHtml();

  const tempProfile = path.join(ROOT_DIR, '.temp-chrome-profile-fresh');
  if (!fs.existsSync(tempProfile)) {
    fs.mkdirSync(tempProfile, { recursive: true });
  }

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9228',
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1440,4000',
    `--user-data-dir=${tempProfile}`
  ]);

  let tabs = null;
  for (let i = 0; i < 15; i++) {
    await new Promise(resolve => setTimeout(resolve, 500));
    try {
      const listRes = await fetch('http://127.0.0.1:9228/json/list');
      tabs = await listRes.json();
      if (tabs && tabs.length > 0) break;
    } catch (e) {
      // Retry
    }
  }

  if (!tabs || tabs.length === 0) {
    throw new Error('Could not connect to Chrome DevTools on port 9228');
  }

  const wsUrl = tabs[0].webSocketDebuggerUrl;
  console.log('Connected to Chrome DevTools Protocol at:', wsUrl);

  try {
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
      const res = await call('Runtime.evaluate', {
        expression: `(() => { ${expression} })()`,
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
      await new Promise(r => setTimeout(r, 400));
      // Initialize indeterminate state
      await evaluate(`
        const indInputs = document.querySelectorAll('.js-indeterminate');
        indInputs.forEach(function(input) {
          input.indeterminate = true;
        });
      `);
      await new Promise(r => setTimeout(r, 300));
    }

    await loadPage(html);

    console.log('\n----------------------------------------------------');
    console.log('RUNNING PRE-FLIGHT COMPONENT TOKEN & GEOMETRY ASSERTIONS');
    console.log('----------------------------------------------------');

    const preflight = await evaluate(`
      const rootStyle = getComputedStyle(document.documentElement);

      // 1. Required Tier 4 component tokens
      const requiredTokens = [
        '--ds-component-checkbox-indicator-size-sm',
        '--ds-component-checkbox-indicator-size-md',
        '--ds-component-checkbox-indicator-size-lg',
        '--ds-component-radio-indicator-size-md',
        '--ds-component-switch-track-width-md',
        '--ds-component-switch-track-height-md',
        '--ds-component-switch-thumb-size-md',
        '--ds-component-selection-shell-row-min-height-md'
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

      // 2. Computed geometry on actual DOM elements
      const chkSmEl = document.querySelector('.ds-checkbox--sm .ds-checkbox__indicator');
      const chkMdEl = document.querySelector('.ds-checkbox--md .ds-checkbox__indicator');
      const chkLgEl = document.querySelector('.ds-checkbox--lg .ds-checkbox__indicator');
      const radMdEl = document.querySelector('.ds-radio--md .ds-radio__indicator');
      const swMdTrack = document.querySelector('.ds-switch--md .ds-switch__track');
      const swMdThumb = document.querySelector('.ds-switch--md .ds-switch__thumb');

      function getDims(el) {
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return { width: Math.round(rect.width), height: Math.round(rect.height) };
      }

      // 3. Checked / On state brand color
      const checkedChkEl = document.querySelector('.ds-checkbox__input:checked + .ds-checkbox__indicator');
      const onSwTrackEl = document.querySelector('.ds-switch__input:checked + .ds-switch__track');

      return {
        tokenValues,
        missingTokens,
        geometry: {
          chkSm: getDims(chkSmEl),
          chkMd: getDims(chkMdEl),
          chkLg: getDims(chkLgEl),
          radMd: getDims(radMdEl),
          swTrackMd: getDims(swMdTrack),
          swThumbMd: getDims(swMdThumb)
        },
        colors: {
          checkedCheckboxBg: checkedChkEl ? getComputedStyle(checkedChkEl).backgroundColor : null,
          onSwitchTrackBg: onSwTrackEl ? getComputedStyle(onSwTrackEl).backgroundColor : null
        }
      };
    `);

    console.log('Resolved component tokens:');
    for (const [t, v] of Object.entries(preflight.tokenValues)) {
      console.log(`  ✓ ${t}: ${v}`);
    }

    if (preflight.missingTokens.length > 0) {
      throw new Error(`FATAL: Required component tokens unresolved during QA: ${preflight.missingTokens.join(', ')}`);
    }

    console.log('\nComputed geometry results:');
    console.log(`  Checkbox sm:     ${preflight.geometry.chkSm?.width}x${preflight.geometry.chkSm?.height} (expected 16x16)`);
    console.log(`  Checkbox md:     ${preflight.geometry.chkMd?.width}x${preflight.geometry.chkMd?.height} (expected 20x20)`);
    console.log(`  Checkbox lg:     ${preflight.geometry.chkLg?.width}x${preflight.geometry.chkLg?.height} (expected 24x24)`);
    console.log(`  Radio md:        ${preflight.geometry.radMd?.width}x${preflight.geometry.radMd?.height} (expected 20x20)`);
    console.log(`  Switch md track: ${preflight.geometry.swTrackMd?.width}x${preflight.geometry.swTrackMd?.height} (expected 40x20)`);
    console.log(`  Switch md thumb: ${preflight.geometry.swThumbMd?.width}x${preflight.geometry.swThumbMd?.height} (expected 16x16)`);

    const g = preflight.geometry;
    if (!g.chkSm || g.chkSm.width !== 16 || g.chkSm.height !== 16) {
      throw new Error(`FATAL: Checkbox sm computed size must be 16x16, got ${JSON.stringify(g.chkSm)}`);
    }
    if (!g.chkMd || g.chkMd.width !== 20 || g.chkMd.height !== 20) {
      throw new Error(`FATAL: Checkbox md computed size must be 20x20, got ${JSON.stringify(g.chkMd)}`);
    }
    if (!g.chkLg || g.chkLg.width !== 24 || g.chkLg.height !== 24) {
      throw new Error(`FATAL: Checkbox lg computed size must be 24x24, got ${JSON.stringify(g.chkLg)}`);
    }
    if (!g.radMd || g.radMd.width !== 20 || g.radMd.height !== 20) {
      throw new Error(`FATAL: Radio md computed size must be 20x20, got ${JSON.stringify(g.radMd)}`);
    }
    if (!g.swTrackMd || g.swTrackMd.width !== 40 || g.swTrackMd.height !== 20) {
      throw new Error(`FATAL: Switch md track computed size must be 40x20, got ${JSON.stringify(g.swTrackMd)}`);
    }
    if (!g.swThumbMd || g.swThumbMd.width !== 16 || g.swThumbMd.height !== 16) {
      throw new Error(`FATAL: Switch md thumb computed size must be 16x16, got ${JSON.stringify(g.swThumbMd)}`);
    }

    console.log('\nBrand checked / on computed colors:');
    console.log(`  Checked Checkbox background: ${preflight.colors.checkedCheckboxBg} (expected rgb(22, 97, 14) / Airdata Green #16610E)`);
    console.log(`  On Switch track background:  ${preflight.colors.onSwitchTrackBg} (expected rgb(22, 97, 14) / Airdata Green #16610E)`);

    const expectedGreen = 'rgb(22, 97, 14)';
    if (preflight.colors.checkedCheckboxBg !== expectedGreen) {
      throw new Error(`FATAL: Checked Checkbox background is ${preflight.colors.checkedCheckboxBg}, expected Airdata Green ${expectedGreen}`);
    }
    if (preflight.colors.onSwitchTrackBg !== expectedGreen) {
      throw new Error(`FATAL: On Switch track background is ${preflight.colors.onSwitchTrackBg}, expected Airdata Green ${expectedGreen}`);
    }

    console.log('\n1. Capturing selection_controls_full_gallery.png (True Document Full Height — Sections 1–6)...');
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
    saveScreenshot('selection_controls_full_gallery.png', Buffer.from(fullRes.result.data, 'base64'));

    // 2. selection_controls_sizes_and_states.png (Section 1: Checkbox sizes, checked, indeterminate, invalid matrix, disabled, VN text)
    console.log('\n2. Capturing selection_controls_sizes_and_states.png...');
    const sec1Rect = await evaluate(`
      const el = document.getElementById('section-checkbox');
      const r = el.getBoundingClientRect();
      return { x: 0, y: Math.max(0, Math.floor(r.top + window.scrollY - 16)), width: 1440, height: Math.ceil(r.height + 32) };
    `);
    const sec1Res = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: sec1Rect.x, y: sec1Rect.y, width: sec1Rect.width, height: sec1Rect.height, scale: 1 }
    });
    saveScreenshot('selection_controls_sizes_and_states.png', Buffer.from(sec1Res.result.data, 'base64'));

    // 3. selection_controls_radio_group_and_switch.png (Section 2 & 3: Radio & Switch)
    console.log('\n3. Capturing selection_controls_radio_group_and_switch.png...');
    const sec23Rect = await evaluate(`
      const s2 = document.getElementById('section-radio');
      const s3 = document.getElementById('section-switch');
      const r2 = s2.getBoundingClientRect();
      const r3 = s3.getBoundingClientRect();
      const top = Math.max(0, Math.floor(r2.top + window.scrollY - 16));
      const bottom = Math.ceil(r3.bottom + window.scrollY + 16);
      return { x: 0, y: top, width: 1440, height: bottom - top };
    `);
    const sec23Res = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: sec23Rect.x, y: sec23Rect.y, width: sec23Rect.width, height: sec23Rect.height, scale: 1 }
    });
    saveScreenshot('selection_controls_radio_group_and_switch.png', Buffer.from(sec23Res.result.data, 'base64'));

    // 4. selection_controls_dense_specimen_and_touch.png (Section 4 & 6: Target Geometry & Dense Enterprise)
    console.log('\n4. Capturing selection_controls_dense_specimen_and_touch.png...');
    const sec46Rect = await evaluate(`
      const s4 = document.getElementById('section-target');
      const s6 = document.getElementById('section-dense');
      const r4 = s4.getBoundingClientRect();
      const r6 = s6.getBoundingClientRect();
      const top = Math.max(0, Math.floor(r4.top + window.scrollY - 16));
      const bottom = Math.ceil(r6.bottom + window.scrollY + 16);
      return { x: 0, y: top, width: 1440, height: bottom - top };
    `);
    const sec46Res = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: sec46Rect.x, y: sec46Rect.y, width: sec46Rect.width, height: sec46Rect.height, scale: 1 }
    });
    saveScreenshot('selection_controls_dense_specimen_and_touch.png', Buffer.from(sec46Res.result.data, 'base64'));

    // 5. selection_controls_forced_colors.png (High Contrast / Forced Colors Active)
    console.log('\n5. Capturing selection_controls_forced_colors.png...');
    await call('Emulation.setEmulatedMedia', {
      media: 'screen',
      features: [{ name: 'forced-colors', value: 'active' }]
    });
    await new Promise(r => setTimeout(r, 400));
    const fcRes = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width: 1440, height: 1800, scale: 1 }
    });
    saveScreenshot('selection_controls_forced_colors.png', Buffer.from(fcRes.result.data, 'base64'));

    // Reset forced-colors
    await call('Emulation.setEmulatedMedia', {
      media: 'screen',
      features: [{ name: 'forced-colors', value: 'none' }]
    });

    // 6. selection_controls_responsive_375.png (Mobile 375px Viewport)
    console.log('\n6. Capturing selection_controls_responsive_375.png (Mobile 375px Viewport)...');
    await call('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 2000,
      deviceScaleFactor: 1,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 500));

    const responsiveAudit = await evaluate(`
      const html = document.documentElement;
      const body = document.body;
      const scrollWidth = html.scrollWidth;
      const clientWidth = html.clientWidth;
      const hasPageOverflow = scrollWidth > clientWidth;

      const cards = Array.from(document.querySelectorAll('.qa-card, .qa-dense-card'));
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

      const mHeight = Math.max(
        body.scrollHeight, body.offsetHeight,
        html.clientHeight, html.scrollHeight, html.offsetHeight
      );

      return {
        scrollWidth,
        clientWidth,
        hasPageOverflow,
        cardProtrusions,
        totalCards: cards.length,
        scrollHeight: Math.ceil(mHeight)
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

    if (responsiveAudit.cardProtrusions.length > 0) {
      throw new Error(`FATAL: ${responsiveAudit.cardProtrusions.length} card(s) protrude outside qa-section at 375px: ${JSON.stringify(responsiveAudit.cardProtrusions)}`);
    }

    console.log(`✓ 375px Audit passed: Zero horizontal overflow (${responsiveAudit.scrollWidth} <= ${responsiveAudit.clientWidth}), all ${responsiveAudit.totalCards} cards safely fit within qa-section.\n`);

    const captureHeight375 = Math.min(responsiveAudit.scrollHeight, 2600);
    await call('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: captureHeight375,
      deviceScaleFactor: 1,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 400));

    const mRes = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width: 375, height: captureHeight375, scale: 1 }
    });
    saveScreenshot('selection_controls_responsive_375.png', Buffer.from(mRes.result.data, 'base64'));

    // Reset device metrics
    await call('Emulation.clearDeviceMetricsOverride');

    ws.close();
    console.log('\n====================================================');
    console.log('ALL 6 FRESH PHASE 02D SCREENSHOTS SUCCESSFULLY REGENERATED');
    console.log('====================================================\n');
  } catch (err) {
    console.error('Screenshot Generation Error:', err);
    process.exit(1);
  } finally {
    chrome.kill();
  }
}

captureFreshScreenshots();
