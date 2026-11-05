/** Full HTML/DOM regression. Requires Playwright and an installed Chromium. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function main() {
  const uiPath = path.resolve(__dirname, '../figma/plugin/ui.html');
  const html = fs.readFileSync(uiPath, 'utf8');
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];
  assert(scripts.length > 0);
  scripts.forEach((m, i) => new vm.Script(m[1], { filename: `ui-inline-${i}.js` }));
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {})
  });
  try {
    const page = await browser.newPage({ viewport: { width: 580, height: 750 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', d => d.dismiss());
    await page.addInitScript(() => {
      window.sentMessages = [];
      window.postMessage = msg => window.sentMessages.push(msg.pluginMessage);
    });
    await page.goto(pathToFileURL(uiPath).href);
    const buttons = page.locator('.tab-btn');
    assert.equal(await buttons.count(), 8);
    for (let i = 0; i < 8; i++) {
      const button = buttons.nth(i);
      await button.click();
      const target = await button.getAttribute('data-tab');
      assert(await page.locator(`#${target}`).isVisible(), `Tab ${i + 1}`);
      assert.equal(await page.locator('.tab-pane.active').count(), 1);
      const bounds = await button.boundingBox();
      assert(bounds.x >= 0 && bounds.x + bounds.width <= 580, `Tab ${i + 1} fits`);
    }
    const receive = msg => page.evaluate(data => window.dispatchEvent(
      new MessageEvent('message', { data: { pluginMessage: data } })
    ), msg);
    const sent = type => page.evaluate(t => window.sentMessages.filter(m => m.type === t).length, type);
    await page.locator('#btnDataDryRun').click();
    assert(await sent('RUN_DATA_COMPONENTS_PREFLIGHT') >= 1);
    await receive({ type: 'DATA_COMPONENTS_PREFLIGHT_RESULT', payload: {
      readyToImport: false, blockingIssues: ['Missing required font'], plan: { totalVariants: 94 }
    } });
    assert(await page.locator('#btnDataImport').isDisabled());
    assert.match(await page.locator('#dataPreflightCallout').innerText(), /Missing required font/);
    await page.locator('#btnDataDryRun').click();
    await receive({ type: 'DATA_COMPONENTS_PREFLIGHT_RESULT', payload: {
      readyToImport: true, blockingIssues: [],
      plan: { totalVariants: 94, families: [{ name: 'DataTable', variants: 24 }] }
    } });
    assert(await page.locator('#btnDataImport').isEnabled());
    assert.match(await page.locator('#dataPreflightCallout').innerText(), /DataTable \(24\)/);
    await page.locator('#btnDataImport').click();
    assert.equal(await sent('RUN_DATA_COMPONENTS_IMPORT'), 1);
    await receive({ type: 'DATA_COMPONENTS_IMPORT_RESULT', payload: {
      stats: { componentSets: 4, variants: 94 }
    } });
    assert.equal(await sent('RUN_DATA_COMPONENTS_AUDIT'), 1);
    await receive({ type: 'DATA_COMPONENTS_AUDIT_RESULT', payload: {
      passed: true, passedCount: 1, totalChecks: 1,
      checks: [{ name: 'Example runtime audit', passed: true, detail: 'DOM response fixture' }]
    } });
    assert.match(await page.locator('#dataAuditChecklist').innerText(), /Example runtime audit/);
    await page.locator('#btnDataAudit').click();
    assert.equal(await sent('RUN_DATA_COMPONENTS_AUDIT'), 2);
    await receive({ type: 'ERROR', message: 'Expected test error' });
    for (const id of ['btnDryRun', 'btnAudit', 'btnCompDryRun', 'btnAdvDryRun',
      'btnNavDryRun', 'btnDataDryRun', 'btnDataImport', 'btnDataAudit']) {
      assert(await page.locator(`#${id}`).isEnabled(), `${id} recovers after ERROR`);
    }
    for (const width of [420, 580]) {
      await page.setViewportSize({ width, height: 750 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `No overflow at ${width}px`);
    }
    assert.deepEqual(errors, []);
    console.log('PASS: full inline scripts; tabs 1–8; layout at 420/580px; blocked/passed Dry Run; Import; auto/manual Audit; ERROR recovery; zero page errors.');
    console.log('UI responses are fixtures; actual Figma Desktop import/audit remains separate.');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
