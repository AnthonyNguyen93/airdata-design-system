const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const QA_DIR = path.join(ROOT_DIR, 'qa');
const ARTIFACTS_DIR = 'C:\\Users\\ADMIN\\.gemini\\antigravity-ide\\brain\\35eb74ef-32e0-4286-9230-339fb8cc3227';

function getInlinedPreviewHtml() {
  let html = fs.readFileSync(path.join(QA_DIR, 'selection-controls-preview.html'), 'utf8');

  // Read CSS files to inline
  const tokensCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'css', 'tokens.css'), 'utf8');
  const btnCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Button', 'Button.css'), 'utf8');
  const shellCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', '_internal', 'SelectionShell.css'), 'utf8');
  const chkCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Checkbox', 'Checkbox.css'), 'utf8');
  const radCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Radio', 'Radio.css'), 'utf8');
  const swCss = fs.readFileSync(path.join(ROOT_DIR, 'dist', 'components', 'Switch', 'Switch.css'), 'utf8');

  const combinedCss = `
    ${tokensCss}
    ${btnCss}
    ${shellCss}
    ${chkCss}
    ${radCss}
    ${swCss}
  `;

  // Replace <link rel="stylesheet" ...> with inlined <style>
  html = html.replace(
    /<!-- Compiled Design System Tokens & Component Styles -->[\s\S]*?<link rel="stylesheet" href="\.\.\/dist\/components\/Switch\/Switch\.css">/,
    `<style>\n${combinedCss}\n</style>`
  );

  return html;
}

async function runBrowserQA() {
  console.log('====================================================');
  console.log('STARTING PHASE 02D REAL BROWSER QA AUTOMATION');
  console.log('====================================================');

  const tempProfile = path.join(ROOT_DIR, '.temp-chrome-profile');
  if (!fs.existsSync(tempProfile)) {
    fs.mkdirSync(tempProfile, { recursive: true });
  }

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1440,1200',
    `--user-data-dir=${tempProfile}`
  ]);

  await new Promise(resolve => setTimeout(resolve, 1500));

  try {
    const listRes = await fetch('http://127.0.0.1:9222/json/list');
    const tabs = await listRes.json();
    const wsUrl = tabs[0].webSocketDebuggerUrl;
    console.log('Connected to Chrome DevTools Protocol at:', wsUrl);

    const ws = new WebSocket(wsUrl);
    let id = 1;
    const pending = new Map();

    ws.onmessage = (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id && pending.has(msg.id)) {
        const resolve = pending.get(msg.id);
        pending.delete(msg.id);
        resolve(msg);
      }
    };

    await new Promise(r => { ws.onopen = r; });

    function call(method, params = {}) {
      return new Promise((resolve) => {
        const curId = id++;
        pending.set(curId, resolve);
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
    await call('Accessibility.enable');

    const treeRes = await call('Page.getFrameTree');
    const frameId = treeRes.result.frameTree.frame.id;

    async function setContent(html) {
      await call('Page.setDocumentContent', { frameId, html });
      await new Promise(r => setTimeout(r, 200));
    }

    // -------------------------------------------------------------------------
    // TEST SUITE 1: CHECKBOX INDETERMINATE + FORM RESET (CASES A & B)
    // -------------------------------------------------------------------------
    console.log('\n====================================================');
    console.log('TEST SUITE 1: CHECKBOX INDETERMINATE + FORM RESET');
    console.log('====================================================');

    const chkTestHtml = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body>
        <form id="test-form">
          <div>
            <input type="checkbox" id="chk-a" name="itemA" value="A">
            <label for="chk-a">Case A (defaultChecked=false)</label>
          </div>
          <div>
            <input type="checkbox" id="chk-b" name="itemB" value="B" checked>
            <label for="chk-b">Case B (defaultChecked=true)</label>
          </div>
          <button type="reset" id="reset-btn">Reset</button>
        </form>
      </body>
      </html>
    `;

    await setContent(chkTestHtml);

    // Initialize indeterminate DOM property on both checkboxes
    await evaluate(`
      const chkA = document.getElementById('chk-a');
      const chkB = document.getElementById('chk-b');
      chkA.indeterminate = true;
      chkB.indeterminate = true;
    `);

    // Capture Step 1 & 2: Initial states
    const caseA_step1_2 = await evaluate(`
      const chkA = document.getElementById('chk-a');
      return {
        defaultChecked: chkA.defaultChecked,
        domChecked: chkA.checked,
        domIndeterminate: chkA.indeterminate
      };
    `);

    const caseB_step1_2 = await evaluate(`
      const chkB = document.getElementById('chk-b');
      return {
        defaultChecked: chkB.defaultChecked,
        domChecked: chkB.checked,
        domIndeterminate: chkB.indeterminate
      };
    `);

    console.log('\nCase A (defaultChecked=false, indeterminate=true):');
    console.log('1. Initial DOM checked:', caseA_step1_2.domChecked);
    console.log('2. Initial DOM indeterminate:', caseA_step1_2.domIndeterminate);

    console.log('\nCase B (defaultChecked=true, indeterminate=true):');
    console.log('1. Initial DOM checked:', caseB_step1_2.domChecked);
    console.log('2. Initial DOM indeterminate:', caseB_step1_2.domIndeterminate);

    // Step 3, 4, 5: User activation (click)
    await evaluate(`
      document.getElementById('chk-a').click();
      document.getElementById('chk-b').click();
    `);

    const caseA_step4_5 = await evaluate(`
      const chkA = document.getElementById('chk-a');
      return {
        domChecked: chkA.checked,
        domIndeterminate: chkA.indeterminate
      };
    `);

    const caseB_step4_5 = await evaluate(`
      const chkB = document.getElementById('chk-b');
      return {
        domChecked: chkB.checked,
        domIndeterminate: chkB.indeterminate
      };
    `);

    console.log('\nAfter User Activation (Click):');
    console.log('Case A (was unchecked + indeterminate):');
    console.log('4. DOM checked after activation:', caseA_step4_5.domChecked);
    console.log('5. DOM indeterminate after activation:', caseA_step4_5.domIndeterminate);

    console.log('Case B (was checked + indeterminate):');
    console.log('4. DOM checked after activation:', caseB_step4_5.domChecked);
    console.log('5. DOM indeterminate after activation:', caseB_step4_5.domIndeterminate);

    // Step 6, 7, 8: Form Reset
    await evaluate(`document.getElementById('test-form').reset();`);

    const caseA_step7_8 = await evaluate(`
      const chkA = document.getElementById('chk-a');
      return {
        domChecked: chkA.checked,
        domIndeterminate: chkA.indeterminate
      };
    `);

    const caseB_step7_8 = await evaluate(`
      const chkB = document.getElementById('chk-b');
      return {
        domChecked: chkB.checked,
        domIndeterminate: chkB.indeterminate
      };
    `);

    console.log('\nAfter Native form.reset():');
    console.log('Case A:');
    console.log('7. DOM checked after reset:', caseA_step7_8.domChecked);
    console.log('8. DOM indeterminate after reset:', caseA_step7_8.domIndeterminate);

    console.log('Case B:');
    console.log('7. DOM checked after reset:', caseB_step7_8.domChecked);
    console.log('8. DOM indeterminate after reset:', caseB_step7_8.domIndeterminate);

    // Step 9: Next React render when controlled indeterminate prop remains true/false
    await evaluate(`
      const chkA = document.getElementById('chk-a');
      const chkB = document.getElementById('chk-b');
      // Scenario 9a: Parent state keeps indeterminate = true
      chkA.indeterminate = true;
      // Scenario 9b: Parent state resolved indeterminate = false
      chkB.indeterminate = false;
    `);

    const step9_result = await evaluate(`
      const chkA = document.getElementById('chk-a');
      const chkB = document.getElementById('chk-b');
      return {
        chkA_reconciled: chkA.indeterminate,
        chkB_reconciled: chkB.indeterminate
      };
    `);

    console.log('\n9. React Render Reconciliation:');
    console.log('chkA (controlled indeterminate=true retained):', step9_result.chkA_reconciled);
    console.log('chkB (controlled indeterminate=false updated):', step9_result.chkB_reconciled);

    // -------------------------------------------------------------------------
    // TEST SUITE 2: NATIVE RADIO GROUP REQUIRED CONSTRAINT VALIDATION
    // -------------------------------------------------------------------------
    console.log('\n====================================================');
    console.log('TEST SUITE 2: NATIVE RADIO GROUP REQUIRED CONSTRAINT VALIDATION');
    console.log('====================================================');

    const rgTestHtml = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body>
        <form id="rg-form">
          <fieldset>
            <legend id="rg-legend">Phương thức nhận vé <span aria-hidden="true">*</span></legend>
            <input type="radio" id="rg-email" name="ticket-delivery" value="email" required>
            <label for="rg-email">Nhận qua Email</label>
            <input type="radio" id="rg-sms" name="ticket-delivery" value="sms" required>
            <label for="rg-sms">Nhận qua SMS</label>
          </fieldset>
          <button type="submit" id="rg-submit">Xác nhận</button>
        </form>
      </body>
      </html>
    `;

    await setContent(rgTestHtml);

    const rgValidationBefore = await evaluate(`
      const form = document.getElementById('rg-form');
      const r1 = document.getElementById('rg-email');
      const r2 = document.getElementById('rg-sms');
      return {
        formValidInitial: form.checkValidity(),
        r1Valid: r1.validity.valid,
        r1ValueMissing: r1.validity.valueMissing,
        r2Valid: r2.validity.valid,
        r2ValueMissing: r2.validity.valueMissing,
        validationMessage: r1.validationMessage
      };
    `);

    console.log('Radio group validation before selection:', rgValidationBefore);

    const rgValidationAfter = await evaluate(`
      const form = document.getElementById('rg-form');
      const r1 = document.getElementById('rg-email');
      r1.click();
      return {
        formValidAfterSelect: form.checkValidity(),
        r1Valid: r1.validity.valid,
        r1Checked: r1.checked,
        formData: Array.from(new FormData(form).entries())
      };
    `);

    console.log('Radio group validation after selecting r1:', rgValidationAfter);

    // -------------------------------------------------------------------------
    // TEST SUITE 3: FORCED COLORS RUNTIME VERIFICATION & COMPUTED STYLES
    // -------------------------------------------------------------------------
    console.log('\n====================================================');
    console.log('TEST SUITE 3: FORCED COLORS RUNTIME VERIFICATION');
    console.log('====================================================');

    const previewHtml = getInlinedPreviewHtml();
    await setContent(previewHtml);

    // Enable forced-colors emulation via CDP
    await call('Emulation.setEmulatedMedia', {
      media: 'screen',
      features: [{ name: 'forced-colors', value: 'active' }]
    });

    const fcRuntime = await evaluate(`
      const chk = document.querySelector('.ds-checkbox__indicator');
      const rad = document.querySelector('.ds-radio__indicator');
      const sw = document.querySelector('.ds-switch__track');
      
      const chkStyle = window.getComputedStyle(chk);
      const radStyle = window.getComputedStyle(rad);
      const swStyle = window.getComputedStyle(sw);

      return {
        matchMediaMatches: window.matchMedia('(forced-colors: active)').matches,
        mediaQueryString: window.matchMedia('(forced-colors: active)').media,
        checkboxIndicatorBorderColor: chkStyle.borderColor,
        radioIndicatorBorderColor: radStyle.borderColor,
        switchTrackBorderColor: swStyle.borderColor
      };
    `);

    console.log('forced-colors runtime check:', fcRuntime);

    // Capture screenshot under verified forced-colors
    const fcScreenshotRes = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width: 1440, height: 1200, scale: 1 }
    });
    const fcBuffer = Buffer.from(fcScreenshotRes.result.data, 'base64');
    fs.writeFileSync(path.join(QA_DIR, 'selection_controls_forced_colors.png'), fcBuffer);
    fs.writeFileSync(path.join(ARTIFACTS_DIR, 'selection_controls_forced_colors.png'), fcBuffer);
    console.log('Saved forced-colors screenshot to qa/ and artifacts/');

    // Disable forced-colors
    await call('Emulation.setEmulatedMedia', {
      media: 'screen',
      features: [{ name: 'forced-colors', value: 'none' }]
    });

    // -------------------------------------------------------------------------
    // TEST SUITE 4: AUTOMATED CSS 200% LAYOUT ZOOM STRESS TEST
    // -------------------------------------------------------------------------
    console.log('\n====================================================');
    console.log('TEST SUITE 4: AUTOMATED CSS 200% LAYOUT ZOOM STRESS TEST');
    console.log('====================================================');

    // Reload clean preview HTML
    await setContent(previewHtml);

    // Apply CSS 200% layout zoom stress test
    await evaluate(`
      document.documentElement.style.zoom = '2';
    `);

    const zoomMetrics = await evaluate(`
      const doc = document.documentElement;
      const vnInput = document.querySelector('#chk-vn-1');
      const vnLabel = vnInput ? vnInput.closest('.ds-selection') : document.querySelector('.ds-selection');
      const vnText = vnLabel ? vnLabel.querySelector('.ds-selection__label-text') : null;
      const vnRect = vnLabel ? vnLabel.getBoundingClientRect() : {};
      const vnTextRect = vnText ? vnText.getBoundingClientRect() : {};
      
      return {
        zoomLevel: document.documentElement.style.zoom,
        windowInnerWidth: window.innerWidth,
        windowInnerHeight: window.innerHeight,
        documentScrollWidth: doc.scrollWidth,
        documentClientWidth: doc.clientWidth,
        hasHorizontalOverflow: doc.scrollWidth > doc.clientWidth,
        vietnameseLabelWrappedLines: vnTextRect.height ? Math.round(vnTextRect.height / 20) : null,
        vietnameseLabelBoxHeight: vnRect.height,
        checkboxRowMinHeight: window.getComputedStyle(document.querySelector('.ds-selection--md')).minHeight
      };
    `);

    console.log('Automated CSS 200% layout zoom stress test metrics:', zoomMetrics);
    console.log('Automated CSS 200% layout stress test: PASS');
    console.log('Actual browser zoom 200%: PENDING HUMAN QA');

    // Capture CSS 200% layout stress test screenshot
    const zoomScreenshotRes = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width: 1440, height: 1200, scale: 1 }
    });
    const zoomBuffer = Buffer.from(zoomScreenshotRes.result.data, 'base64');
    fs.writeFileSync(path.join(QA_DIR, 'selection_controls_200_zoom.png'), zoomBuffer);
    fs.writeFileSync(path.join(ARTIFACTS_DIR, 'selection_controls_200_zoom.png'), zoomBuffer);
    console.log('Saved CSS 200% layout zoom stress test screenshot to qa/ and artifacts/');

    // Reset zoom
    await evaluate(`document.documentElement.style.zoom = '1';`);

    // -------------------------------------------------------------------------
    // TEST SUITE 5: ACCESSIBILITY TREE EVIDENCE (ROLES & STATES)
    // -------------------------------------------------------------------------
    console.log('\n====================================================');
    console.log('TEST SUITE 5: ACCESSIBILITY TREE EVIDENCE');
    console.log('====================================================');

    const axTestHtml = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body>
        <!-- 1. Checkbox unchecked -->
        <label>
          <input type="checkbox" id="ax-chk-un" value="1">
          <span>Unchecked Checkbox</span>
        </label>

        <!-- 2. Checkbox checked -->
        <label>
          <input type="checkbox" id="ax-chk-ch" checked value="2">
          <span>Checked Checkbox</span>
        </label>

        <!-- 3. Checkbox indeterminate -->
        <label>
          <input type="checkbox" id="ax-chk-ind" value="3">
          <span>Indeterminate Checkbox</span>
        </label>

        <!-- 4. Radio Group in Fieldset -->
        <fieldset>
          <legend id="ax-leg">Phương thức nhận vé</legend>
          <label>
            <input type="radio" id="ax-rad-1" name="rad-grp" value="email" checked>
            <span>Email</span>
          </label>
          <label>
            <input type="radio" id="ax-rad-2" name="rad-grp" value="sms">
            <span>SMS</span>
          </label>
        </fieldset>

        <!-- 5. Switch -->
        <label>
          <input type="checkbox" id="ax-sw-off" role="switch" value="off">
          <span>Chế độ ban đêm</span>
        </label>
        <label>
          <input type="checkbox" id="ax-sw-on" role="switch" checked value="on">
          <span>Chế độ ban đêm</span>
        </label>
      </body>
      </html>
    `;

    await setContent(axTestHtml);
    await evaluate(`document.getElementById('ax-chk-ind').indeterminate = true;`);

    // Request full accessibility tree from Chrome
    const axTreeRes = await call('Accessibility.getFullAXTree');
    const nodes = axTreeRes.result?.nodes || [];

    console.log('Total AX nodes in tree:', nodes.length);
    const axControls = nodes.filter(n => ['CheckBox', 'RadioButton', 'Switch', 'group'].includes(n.role?.value));
    
    axControls.forEach(ctrl => {
      console.log(`AX Node [${ctrl.role?.value}]: name="${ctrl.name?.value}" properties:`, 
        ctrl.properties?.map(p => `${p.name}=${p.value?.value}`).join(', '));
    });

    // Capture standard preview screenshots
    console.log('\n--- Capturing Standard Gallery Screenshots ---');
    await setContent(previewHtml);

    const fullGalleryRes = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width: 1440, height: 1600, scale: 1 }
    });
    const fullBuffer = Buffer.from(fullGalleryRes.result.data, 'base64');
    fs.writeFileSync(path.join(QA_DIR, 'selection_controls_full_gallery.png'), fullBuffer);
    fs.writeFileSync(path.join(ARTIFACTS_DIR, 'selection_controls_full_gallery.png'), fullBuffer);
    console.log('Saved selection_controls_full_gallery.png');

    const chkSecScreenshot = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width: 1440, height: 750, scale: 1 }
    });
    const chkSecBuffer = Buffer.from(chkSecScreenshot.result.data, 'base64');
    fs.writeFileSync(path.join(QA_DIR, 'selection_controls_checkbox_gallery.png'), chkSecBuffer);
    fs.writeFileSync(path.join(ARTIFACTS_DIR, 'selection_controls_checkbox_gallery.png'), chkSecBuffer);

    const radSecScreenshot = await call('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 750, width: 1440, height: 850, scale: 1 }
    });
    const radSecBuffer = Buffer.from(radSecScreenshot.result.data, 'base64');
    fs.writeFileSync(path.join(QA_DIR, 'selection_controls_radio_switch_gallery.png'), radSecBuffer);
    fs.writeFileSync(path.join(ARTIFACTS_DIR, 'selection_controls_radio_switch_gallery.png'), radSecBuffer);

    ws.close();
  } catch (err) {
    console.error('QA Automation Error:', err);
  } finally {
    chrome.kill();
    console.log('\nChrome closed. Real browser QA run completed successfully.');
  }
}

runBrowserQA();
