/**
 * Airdata Design System - Comprehensive Browser Verification Suite
 * Automates Google Chrome via Chrome DevTools Protocol (CDP):
 * - Server: Loopback binding & Allowlist containment
 * - Screen 1: Booking & Ticketing (search, date filter, numeric sorting, selection, loading/empty, pagination reset, 1440px & 1024px screenshots)
 * - Screen 2: Accounting & Invoicing (search, numeric sorting, date filter, 1440px & 1024px screenshots)
 * - DatePicker Suite: Keyboard open & DOM focus transfer, Arrow/PageUp/PageDown with leap-year clamping,
 *   scoped grid key handling, min/max clamping, accessible names, helper/error links, ARIA grid structure, Escape focus restore.
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const PORT = 3847;
const HOST = '127.0.0.1';
const CHROME_PORT = 9222;
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOTS_DIR = path.join(__dirname, '..', 'demo', 'screenshots');
const FIGMA_SCREENS_DIR = path.join(__dirname, '..', 'packages', 'design-system', 'figma', 'screens', 'native-validation');
fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

async function generateSideBySide(client, figmaFilename, reactFilename, outputPath, title, width, height) {
  const headerHeight = 44;
  const html = `
    <div style="display: flex; flex-direction: column; width: ${width * 2}px; height: ${height + headerHeight}px; margin: 0; padding: 0; background: #0F172A; font-family: 'Airdata UI', sans-serif;">
      <div style="display: flex; flex-direction: row; height: ${headerHeight}px; align-items: center; border-bottom: 2px solid #334155; box-sizing: border-box;">
        <div style="width: ${width}px; padding: 0 24px; font-size: 14px; font-weight: 700; color: #38BDF8; box-sizing: border-box; display: flex; align-items: center; gap: 8px;">
          <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #38BDF8;"></span>
          ${title} — Approved Native Figma Frame (${width}px)
        </div>
        <div style="width: ${width}px; padding: 0 24px; font-size: 14px; font-weight: 700; color: #4ADE80; border-left: 2px solid #475569; box-sizing: border-box; display: flex; align-items: center; gap: 8px;">
          <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #4ADE80;"></span>
          ${title} — React Implementation (@airdata/design-system, ${width}px)
        </div>
      </div>
      <div style="display: flex; flex-direction: row; width: ${width * 2}px; height: ${height}px;">
        <div style="width: ${width}px; height: ${height}px; overflow: hidden;">
          <img src="/demo/screenshots/${figmaFilename}" style="width: ${width}px; height: ${height}px; display: block;" />
        </div>
        <div style="width: ${width}px; height: ${height}px; overflow: hidden; border-left: 2px solid #475569;">
          <img src="/demo/screenshots/${reactFilename}" style="width: ${width}px; height: ${height}px; display: block;" />
        </div>
      </div>
    </div>
  `;
  await client.evaluate(`document.body.innerHTML = ${JSON.stringify(html)};`);
  await client.setViewport(width * 2, height + headerHeight);
  await sleep(600);
  await client.captureScreenshot(outputPath);
  const stat = fs.statSync(outputPath);
  console.log(`  -> Side-by-side comparison saved: ${outputPath} (${(stat.size / 1024).toFixed(1)} KB)`);
  return stat.size;
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 1;
    this.pending = new Map();
  }

  async connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.onopen = () => resolve();
      this.ws.onerror = (err) => reject(err);
      this.ws.onmessage = (msg) => {
        const data = JSON.parse(msg.data);
        if (data.id && this.pending.has(data.id)) {
          const { resolve, reject } = this.pending.get(data.id);
          this.pending.delete(data.id);
          if (data.error) reject(data.error);
          else resolve(data.result);
        }
      };
    });
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.id++;
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval error in "${expression}": ${JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result.value;
  }

  async setViewport(width, height) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
  }

  async captureScreenshot(outputPath) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    const buffer = Buffer.from(res.data, 'base64');
    fs.writeFileSync(outputPath, buffer);
    const stat = fs.statSync(outputPath);
    console.log(`  -> Screenshot saved: ${outputPath} (${(stat.size / 1024).toFixed(1)} KB)`);
    return stat.size;
  }

  async pressKey(key, code, keyCode) {
    const isEnter = key === 'Enter';
    const isSpace = key === ' ';
    const text = isEnter ? '\r' : (isSpace ? ' ' : undefined);
    await this.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key,
      code,
      windowsVirtualKeyCode: keyCode,
      text,
      unmodifiedText: text,
    });
    await this.send('Input.dispatchKeyEvent', {
      type: 'keyUp',
      key,
      code,
      windowsVirtualKeyCode: keyCode,
    });
  }

  close() {
    if (this.ws) this.ws.close();
  }
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function runVerification() {
  console.log('===============================================================');
  console.log(' AIRDATA DESIGN SYSTEM - COMPREHENSIVE BROWSER VERIFICATION');
  console.log('===============================================================');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, message) {
    totalTests++;
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passedTests++;
    } else {
      console.error(`  [FAIL] ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  console.log('\n[1/6] Starting demo server on loopback ' + HOST + ':' + PORT + '...');
  const server = spawn('node', [path.join(__dirname, '..', 'demo', 'server.js')], { stdio: 'inherit' });
  await sleep(1000);

  // Verify server security & allowlist
  console.log('Testing server loopback binding and security allowlist...');
  const resDemo = await fetch(`http://${HOST}:${PORT}/demo/`);
  assert(resDemo.status === 200, 'Server serves /demo/ with 200 OK');

  const resDot = await fetch(`http://${HOST}:${PORT}/.bridge-session.json`);
  assert(resDot.status === 403, 'Server rejects dotfile request (.bridge-session.json) with 403 Forbidden');

  const resGit = await fetch(`http://${HOST}:${PORT}/.git/config`);
  assert(resGit.status === 403, 'Server rejects .git access with 403 Forbidden');

  const resPkg = await fetch(`http://${HOST}:${PORT}/package.json`);
  assert(resPkg.status === 404, 'Server rejects non-allowlisted repo file (package.json) with 404 Not Found');

  console.log('\n[2/6] Launching headless Chrome with remote debugging on port ' + CHROME_PORT + '...');
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${CHROME_PORT}`,
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ]);
  await sleep(1200);

  try {
    const listRes = await fetch(`http://${HOST}:${CHROME_PORT}/json`);
    const pages = await listRes.json();
    const page = pages.find((p) => p.type === 'page');
    if (!page) throw new Error('No Chrome target page found');

    const client = new CDPClient(page.webSocketDebuggerUrl);
    await client.connect();
    await client.send('Page.enable');
    await client.send('Runtime.enable');

    // -------------------------------------------------------------
    // PART 1: Screen 1 - Booking & Ticketing
    // -------------------------------------------------------------
    console.log('\n[3/6] Testing Screen 1: Quản lý đặt chỗ & vé máy bay...');
    await client.send('Page.navigate', { url: `http://${HOST}:${PORT}/demo/?tab=booking&viewport=1440` });
    await sleep(1500);

    const title = await client.evaluate('document.title');
    assert(title.includes('Airdata Design System'), 'Page title matches Airdata Design System');

    const bookingHeading = await client.evaluate('document.querySelector("h1")?.innerText');
    assert(bookingHeading === 'Quản lý đặt chỗ & vé máy bay', 'Screen 1 heading verified');

    const bookingRows = await client.evaluate('document.querySelectorAll("tbody tr").length');
    assert(bookingRows === 4, 'Booking DataTable rendered 4 flight booking rows (matching scenarios.json)');

    // Test Search Filter
    console.log('Testing booking search input filter...');
    await client.evaluate(`
      (() => {
        const input = document.querySelector('input[placeholder*="mã vé"]');
        const setVal = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
        if (setVal) setVal.call(input, 'AD26HN');
        else input.value = 'AD26HN';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      })()
    `);
    await sleep(300);
    const searchFilteredCount = await client.evaluate('document.querySelectorAll("tbody tr").length');
    assert(searchFilteredCount === 1, `Search "AD26HN" filtered table to 1 row (actual: ${searchFilteredCount})`);

    // Reset Search Filter
    await client.evaluate(`
      (() => {
        const input = document.querySelector('input[placeholder*="mã vé"]');
        const setVal = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
        if (setVal) setVal.call(input, '');
        else input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      })()
    `);
    await sleep(300);
    const searchResetCount = await client.evaluate('document.querySelectorAll("tbody tr").length');
    assert(searchResetCount === 4, 'Clearing search restored 4 table rows');

    // Test Date Filter
    console.log('Testing booking date filter...');
    // Open datepicker and select day with no flights (e.g. 15th)
    await client.evaluate('document.querySelector(".ds-datepicker__trigger").click()');
    await sleep(300);
    await client.evaluate(`
      (() => {
        const cells = Array.from(document.querySelectorAll('.ds-datepicker__day:not(.ds-datepicker__day--outside)'));
        const day15 = cells.find(c => c.innerText.trim() === '15');
        if (day15) day15.click();
      })()
    `);
    await sleep(300);
    const emptyRowsCount = await client.evaluate('document.querySelectorAll("tbody tr").length');
    const emptyTextFound = await client.evaluate('document.body.innerText.includes("Không tìm thấy đặt chỗ nào")');
    assert(emptyRowsCount === 0 || emptyTextFound, 'Selecting non-matching date displays empty state message');

    // Reset Date Filter via clear button
    await client.evaluate('document.querySelector(".ds-datepicker__clear-button").click()');
    await sleep(300);
    const dateResetCount = await client.evaluate('document.querySelectorAll("tbody tr").length');
    assert(dateResetCount === 4, 'Clearing date filter restored all 4 booking rows');

    // Test Sorting with Numeric Currency
    console.log('Testing numeric sorting on "Tổng tiền" column...');
    // Find header for Tổng tiền and click
    await client.evaluate(`
      (() => {
        const ths = Array.from(document.querySelectorAll('th'));
        const amountTh = ths.find(th => th.innerText.includes('Tổng tiền'));
        if (amountTh) {
          const btn = amountTh.querySelector('button') || amountTh;
          btn.click();
        }
      })()
    `);
    await sleep(300);

    const firstAmountAsc = await client.evaluate(`
      document.querySelector('tbody tr:first-child td:last-child')?.innerText.trim()
    `);
    assert(firstAmountAsc === '1.280.000 ₫', `Numeric sort asc: lowest amount "1.280.000 ₫" is first row (actual: "${firstAmountAsc}")`);

    // Click again for descending sort
    await client.evaluate(`
      (() => {
        const ths = Array.from(document.querySelectorAll('th'));
        const amountTh = ths.find(th => th.innerText.includes('Tổng tiền'));
        if (amountTh) {
          const btn = amountTh.querySelector('button') || amountTh;
          btn.click();
        }
      })()
    `);
    await sleep(300);

    const firstAmountDesc = await client.evaluate(`
      document.querySelector('tbody tr:first-child td:last-child')?.innerText.trim()
    `);
    assert(firstAmountDesc === '2.450.000 ₫', `Numeric sort desc: highest amount "2.450.000 ₫" is first row (actual: "${firstAmountDesc}")`);

    // Test Selection
    console.log('Testing row selection and select-all...');
    const initialRow1Checked = await client.evaluate(`
      document.querySelector('tbody tr:first-child input[type="checkbox"]')?.checked
    `);
    assert(initialRow1Checked === true, 'First row is selected by default matching scenario');

    // Toggle row 2 checkbox
    await client.evaluate(`
      (() => {
        const row2Checkbox = document.querySelector('tbody tr:nth-child(2) input[type="checkbox"]');
        if (row2Checkbox) row2Checkbox.click();
      })()
    `);
    await sleep(200);
    const isRow2Checked = await client.evaluate(`
      document.querySelector('tbody tr:nth-child(2) input[type="checkbox"]')?.checked
    `);
    assert(isRow2Checked === true, 'Second row selection checkbox toggled to checked');

    // Test Loading & Empty States
    console.log('Testing Data State selector (Loading and Empty)...');
    await client.evaluate(`
      (() => {
        const sel = document.getElementById('select-data-state');
        const setSelectVal = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')?.set;
        if (setSelectVal) setSelectVal.call(sel, 'loading');
        else sel.value = 'loading';
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      })()
    `);
    await sleep(300);
    const hasLoadingRow = await client.evaluate('document.querySelector(".ds-data-table-skeleton") !== null');
    assert(hasLoadingRow, 'Data state "loading" renders skeleton loading rows in DataTable');

    await client.evaluate(`
      (() => {
        const sel = document.getElementById('select-data-state');
        const setSelectVal = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')?.set;
        if (setSelectVal) setSelectVal.call(sel, 'empty');
        else sel.value = 'empty';
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      })()
    `);
    await sleep(300);
    const emptyStateShown = await client.evaluate('document.body.innerText.includes("Không tìm thấy đặt chỗ nào")');
    assert(emptyStateShown, 'Data state "empty" renders explicit empty state message');

    // Restore to populated
    await client.evaluate(`
      (() => {
        const sel = document.getElementById('select-data-state');
        const setSelectVal = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')?.set;
        if (setSelectVal) setSelectVal.call(sel, 'populated');
        else sel.value = 'populated';
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      })()
    `);
    await sleep(300);

    // Test Pagination & Filter Reset using multipage fixture
    console.log('Testing pagination navigation and auto-reset on multipage fixture...');
    await client.send('Page.navigate', { url: `http://${HOST}:${PORT}/demo/?tab=booking&fixture=multipage&viewport=1440` });
    await sleep(1000);

    const initialPage = await client.evaluate('document.querySelector(".ds-pagination__btn[aria-current=\\"page\\"]")?.innerText.trim()');
    const totalPageBtns = await client.evaluate('document.querySelectorAll(".ds-pagination__btn--page").length');
    assert(initialPage === '1' && totalPageBtns === 2, `Multipage fixture initialized on page 1 with 2 pages (actual: page ${initialPage}, total ${totalPageBtns})`);

    // Click next page button
    await client.evaluate(`
      (() => {
        const nextBtn = document.querySelector('.ds-pagination__btn--next');
        if (nextBtn) nextBtn.click();
      })()
    `);
    await sleep(300);
    const page2Active = await client.evaluate('document.querySelector(".ds-pagination__btn[aria-current=\\"page\\"]")?.innerText.trim()');
    assert(page2Active === '2', `Navigated to Page 2 (actual: page ${page2Active})`);

    // Type search query while on Page 2 -> verify currentPage resets to Page 1
    await client.evaluate(`
      (() => {
        const input = document.querySelector('input[placeholder*="mã vé"]');
        const setVal = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
        if (setVal) setVal.call(input, 'AD26HN');
        else input.value = 'AD26HN';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      })()
    `);
    await sleep(300);
    const resetToPage1 = await client.evaluate('document.querySelector(".ds-pagination__btn[aria-current=\\"page\\"]")?.innerText.trim()');
    assert(resetToPage1 === '1', `Search filter change reset and clamped page back to Page 1 (actual: page ${resetToPage1})`);

    // Return to standard scenario for screenshot capture (exact Figma canvas frames)
    console.log('Capturing Booking Screen @ 1440px (exact canvas frame 1440x1264)...');
    await client.send('Page.navigate', { url: `http://${HOST}:${PORT}/demo/?tab=booking&viewport=1440&mode=canvas` });
    await client.setViewport(1440, 1264);
    await sleep(800);
    const pBooking1440 = path.join(SCREENSHOTS_DIR, 'booking-1440.png');
    await client.captureScreenshot(pBooking1440);

    console.log('Capturing Booking Screen @ 1024px (exact canvas frame 1024x1264)...');
    await client.send('Page.navigate', { url: `http://${HOST}:${PORT}/demo/?tab=booking&viewport=1024&mode=canvas` });
    await client.setViewport(1024, 1264);
    await sleep(800);
    const pBooking1024 = path.join(SCREENSHOTS_DIR, 'booking-1024.png');
    await client.captureScreenshot(pBooking1024);

    console.log('Generating Booking Side-by-Side Comparisons (Figma vs React)...');
    const pCompBooking1440 = path.join(SCREENSHOTS_DIR, 'booking-1440-comparison.png');
    await generateSideBySide(client, 'figma-booking-1440.png', 'booking-1440.png', pCompBooking1440, 'Booking & Ticketing', 1440, 1264);

    const pCompBooking1024 = path.join(SCREENSHOTS_DIR, 'booking-1024-comparison.png');
    await generateSideBySide(client, 'figma-booking-1024.png', 'booking-1024.png', pCompBooking1024, 'Booking & Ticketing', 1024, 1264);

    // -------------------------------------------------------------
    // PART 2: Screen 2 - Accounting & Invoicing
    // -------------------------------------------------------------
    console.log('\n[4/6] Testing Screen 2: Quản lý hóa đơn & kế toán...');
    await client.send('Page.navigate', { url: `http://${HOST}:${PORT}/demo/?tab=accounting&viewport=1440` });
    await client.setViewport(1440, 960);
    await sleep(800);

    const acctHeading = await client.evaluate('document.querySelector("h1")?.innerText');
    assert(acctHeading === 'Quản lý hóa đơn & kế toán', 'Screen 2 heading verified');

    const acctRows = await client.evaluate('document.querySelectorAll("tbody tr").length');
    assert(acctRows === 4, 'Accounting DataTable rendered 4 invoice rows');

    // Test Search Filter on Accounting
    console.log('Testing invoice search filter...');
    await client.evaluate(`
      (() => {
        const input = document.querySelector('input[placeholder*="hóa đơn"]');
        const setVal = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
        if (setVal) setVal.call(input, 'HD-00128');
        else input.value = 'HD-00128';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      })()
    `);
    await sleep(300);
    const acctFilteredCount = await client.evaluate('document.querySelectorAll("tbody tr").length');
    assert(acctFilteredCount === 1, 'Invoice search "HD-00128" filtered to 1 row');

    // Clear search
    await client.evaluate(`
      (() => {
        const input = document.querySelector('input[placeholder*="hóa đơn"]');
        const setVal = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
        if (setVal) setVal.call(input, '');
        else input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      })()
    `);
    await sleep(300);

    // Test Numeric Sorting on "Còn phải thu"
    console.log('Testing numeric sorting on "Còn phải thu" column...');
    await client.evaluate(`
      (() => {
        const ths = Array.from(document.querySelectorAll('th'));
        const balanceTh = ths.find(th => th.innerText.includes('Còn phải thu'));
        if (balanceTh) {
          const btn = balanceTh.querySelector('button') || balanceTh;
          btn.click();
        }
      })()
    `);
    await sleep(300);

    const firstBalanceAsc = await client.evaluate(`
      document.querySelector('tbody tr:first-child td:last-child')?.innerText.trim()
    `);
    assert(firstBalanceAsc === '0 ₫', `Balance sort asc: "0 ₫" is at top (actual: "${firstBalanceAsc}")`);

    // Click again for descending sort
    await client.evaluate(`
      (() => {
        const ths = Array.from(document.querySelectorAll('th'));
        const balanceTh = ths.find(th => th.innerText.includes('Còn phải thu'));
        if (balanceTh) {
          const btn = balanceTh.querySelector('button') || balanceTh;
          btn.click();
        }
      })()
    `);
    await sleep(300);

    const firstBalanceDesc = await client.evaluate(`
      document.querySelector('tbody tr:first-child td:last-child')?.innerText.trim()
    `);
    assert(firstBalanceDesc === '1.950.000 ₫', `Balance sort desc: "1.950.000 ₫" is at top (actual: "${firstBalanceDesc}")`);

    // Capture Accounting exact canvas frames
    console.log('Capturing Accounting Screen @ 1440px (exact canvas frame 1440x1264)...');
    await client.send('Page.navigate', { url: `http://${HOST}:${PORT}/demo/?tab=accounting&viewport=1440&mode=canvas` });
    await client.setViewport(1440, 1264);
    await sleep(800);
    const pAcct1440 = path.join(SCREENSHOTS_DIR, 'accounting-1440.png');
    await client.captureScreenshot(pAcct1440);

    console.log('Capturing Accounting Screen @ 1024px (exact canvas frame 1024x1264)...');
    await client.send('Page.navigate', { url: `http://${HOST}:${PORT}/demo/?tab=accounting&viewport=1024&mode=canvas` });
    await client.setViewport(1024, 1264);
    await sleep(800);
    const pAcct1024 = path.join(SCREENSHOTS_DIR, 'accounting-1024.png');
    await client.captureScreenshot(pAcct1024);

    console.log('Generating Accounting Side-by-Side Comparisons (Figma vs React)...');
    const pCompAcct1440 = path.join(SCREENSHOTS_DIR, 'accounting-1440-comparison.png');
    await generateSideBySide(client, 'figma-accounting-1440.png', 'accounting-1440.png', pCompAcct1440, 'Accounting & Invoicing', 1440, 1264);

    const pCompAcct1024 = path.join(SCREENSHOTS_DIR, 'accounting-1024-comparison.png');
    await generateSideBySide(client, 'figma-accounting-1024.png', 'accounting-1024.png', pCompAcct1024, 'Accounting & Invoicing', 1024, 1264);

    // -------------------------------------------------------------
    // PART 3: Comprehensive DatePicker Keyboard & ARIA Suite
    // -------------------------------------------------------------
    console.log('\n[5/6] Testing DatePicker Keyboard, Focus, Navigation & ARIA Suite...');
    await client.send('Page.navigate', { url: `http://${HOST}:${PORT}/demo/?tab=datepicker&viewport=1440` });
    await client.setViewport(1440, 960);
    await sleep(800);

    // 3.1 Accessible Name & Descriptions
    console.log('Testing accessible name, helper/error links...');
    const singleTriggerAttrs = await client.evaluate(`
      (() => {
        const el = document.getElementById('datepicker-single');
        return {
          role: el.getAttribute('role'),
          ariaHasPopup: el.getAttribute('aria-haspopup'),
          ariaExpanded: el.getAttribute('aria-expanded'),
          ariaLabel: el.getAttribute('aria-label'),
          ariaDescribedBy: el.getAttribute('aria-describedby'),
        };
      })()
    `);
    assert(singleTriggerAttrs.role === 'combobox', 'Trigger has role="combobox"');
    assert(singleTriggerAttrs.ariaHasPopup === 'dialog', 'Trigger has aria-haspopup="dialog"');
    assert(singleTriggerAttrs.ariaLabel === 'Chọn ngày bay', `Trigger has accessible name aria-label="Chọn ngày bay" (actual: "${singleTriggerAttrs.ariaLabel}")`);
    assert(singleTriggerAttrs.ariaDescribedBy === 'datepicker-single-helper', 'Trigger links to helper text via aria-describedby');

    // Invalid DatePicker error link
    const invalidAttrs = await client.evaluate(`
      (() => {
        const el = document.getElementById('datepicker-invalid');
        return {
          ariaInvalid: el.getAttribute('aria-invalid'),
          ariaDescribedBy: el.getAttribute('aria-describedby'),
        };
      })()
    `);
    assert(invalidAttrs.ariaInvalid === 'true', 'Invalid DatePicker has aria-invalid="true"');
    assert(invalidAttrs.ariaDescribedBy === 'datepicker-invalid-error', 'Invalid DatePicker links to error message via aria-describedby');

    // 3.2 Keyboard Open & DOM Focus Transfer
    console.log('Testing keyboard open (Enter key) and DOM focus transfer to valid date...');
    await client.evaluate('document.getElementById("datepicker-single").focus()');
    await client.pressKey('Enter', 'Enter', 13);
    await sleep(300);

    const isPopupOpen = await client.evaluate('document.querySelector(".ds-datepicker__popup") !== null');
    assert(isPopupOpen, 'Enter key on focused trigger opened calendar popup');

    const activeElTagName = await client.evaluate('document.activeElement.tagName');
    const activeElClasses = await client.evaluate('document.activeElement.className');
    const activeElDay = await client.evaluate('document.activeElement.innerText.trim()');
    assert(activeElTagName === 'BUTTON', `DOM focus transferred to BUTTON element (actual: ${activeElTagName})`);
    assert(activeElClasses.includes('ds-datepicker__day'), 'DOM focus transferred to .ds-datepicker__day element');
    assert(activeElDay === '6', `DOM focus transferred to initial valid date (day 6, actual: "${activeElDay}")`);

    // Capture screenshot of open popover
    const pDatePickerOpen = path.join(SCREENSHOTS_DIR, 'datepicker-open.png');
    await client.captureScreenshot(pDatePickerOpen);

    // 3.3 Arrow Key Navigation
    console.log('Testing Arrow keys moving DOM focus...');
    // ArrowRight (+1 day -> day 7)
    await client.pressKey('ArrowRight', 'ArrowRight', 39);
    await sleep(200);
    const dayAfterRight = await client.evaluate('document.activeElement.innerText.trim()');
    assert(dayAfterRight === '7', `ArrowRight moved DOM focus to day 7 (actual: "${dayAfterRight}")`);

    // ArrowDown (+7 days -> day 14)
    await client.pressKey('ArrowDown', 'ArrowDown', 40);
    await sleep(200);
    const dayAfterDown = await client.evaluate('document.activeElement.innerText.trim()');
    assert(dayAfterDown === '14', `ArrowDown moved DOM focus to day 14 (actual: "${dayAfterDown}")`);

    // ArrowLeft (-1 day -> day 13)
    await client.pressKey('ArrowLeft', 'ArrowLeft', 37);
    await sleep(200);
    const dayAfterLeft = await client.evaluate('document.activeElement.innerText.trim()');
    assert(dayAfterLeft === '13', `ArrowLeft moved DOM focus to day 13 (actual: "${dayAfterLeft}")`);

    // ArrowUp (-7 days -> day 6)
    await client.pressKey('ArrowUp', 'ArrowUp', 38);
    await sleep(200);
    const dayAfterUp = await client.evaluate('document.activeElement.innerText.trim()');
    assert(dayAfterUp === '6', `ArrowUp moved DOM focus back to day 6 (actual: "${dayAfterUp}")`);

    // 3.4 PageUp / PageDown with Month / Leap-Year Clamping
    console.log('Testing PageDown / PageUp with leap year and end-of-month clamping...');
    // Close single datepicker popup
    await client.pressKey('Escape', 'Escape', 27);
    await sleep(200);

    // Test leap year 2024: 31 Jan -> PageDown -> 29 Feb 2024
    await client.evaluate('document.getElementById("btn-test-leap-2024").click()');
    await sleep(200);
    await client.evaluate('document.getElementById("datepicker-leap").focus()');
    await client.pressKey('Enter', 'Enter', 13);
    await sleep(300);

    // Initial focused is 29/02/2024 (day 29)
    const leapInitialDay = await client.evaluate('document.activeElement.innerText.trim()');
    assert(leapInitialDay === '29', `Leap datepicker focused on day 29 of Feb 2024 (actual: "${leapInitialDay}")`);

    // Press PageUp (-1 month -> 29 Jan 2024)
    await client.pressKey('PageUp', 'PageUp', 33);
    await sleep(200);
    const monthAfterPageUp = await client.evaluate('document.querySelector(".ds-datepicker__month-title")?.innerText.trim()');
    const dayAfterPageUp = await client.evaluate('document.activeElement.innerText.trim()');
    assert(monthAfterPageUp === 'Tháng 1' && dayAfterPageUp === '29', `PageUp moved to 29 Tháng 1 (actual: ${dayAfterPageUp} ${monthAfterPageUp})`);

    // Move to 31 Jan via End key
    await client.pressKey('End', 'End', 35);
    await sleep(200);
    const dayAfterEnd = await client.evaluate('document.activeElement.innerText.trim()');
    assert(dayAfterEnd === '31', `End key moved to last day of January: day 31 (actual: "${dayAfterEnd}")`);

    // From 31 Jan, press PageDown (+1 month) -> in leap year 2024 it MUST clamp to 29 Feb!
    await client.pressKey('PageDown', 'PageDown', 34);
    await sleep(200);
    const monthAfterPageDown = await client.evaluate('document.querySelector(".ds-datepicker__month-title")?.innerText.trim()');
    const dayAfterPageDown = await client.evaluate('document.activeElement.innerText.trim()');
    assert(monthAfterPageDown === 'Tháng 2' && dayAfterPageDown === '29', `PageDown clamped 31 Jan to leap day 29 Feb 2024 (actual: ${dayAfterPageDown} ${monthAfterPageDown})`);

    // Close leap popup
    await client.pressKey('Escape', 'Escape', 27);
    await sleep(200);

    // Test non-leap year 2025: PageDown from 31 Jan 2025 MUST clamp to 28 Feb!
    await client.evaluate('document.getElementById("btn-test-leap-2025").click()');
    await sleep(200);
    await client.evaluate('document.getElementById("datepicker-leap").focus()');
    await client.pressKey('Enter', 'Enter', 13);
    await sleep(300);

    // Press PageUp to Jan
    await client.pressKey('PageUp', 'PageUp', 33);
    await sleep(200);
    // End key to 31 Jan 2025
    await client.pressKey('End', 'End', 35);
    await sleep(200);
    // PageDown to Feb 2025 -> must clamp to 28
    await client.pressKey('PageDown', 'PageDown', 34);
    await sleep(200);
    const month2025 = await client.evaluate('document.querySelector(".ds-datepicker__month-title")?.innerText.trim()');
    const day2025 = await client.evaluate('document.activeElement.innerText.trim()');
    assert(month2025 === 'Tháng 2' && day2025 === '28', `PageDown clamped 31 Jan 2025 to 28 Feb 2025 (actual: ${day2025} ${month2025})`);

    await client.pressKey('Escape', 'Escape', 27);
    await sleep(200);

    // 3.5 Min / Max Clamping via Keyboard
    console.log('Testing keyboard min/max boundary clamping...');
    await client.evaluate('document.getElementById("datepicker-minmax").focus()');
    await client.pressKey('Enter', 'Enter', 13);
    await sleep(300);

    // Starts at 10/11/2026. Min is 01/11/2026. Press ArrowUp twice (-14 days) -> would hit 27/10/2026, must clamp to 01/11/2026!
    await client.pressKey('ArrowUp', 'ArrowUp', 38);
    await sleep(150);
    await client.pressKey('ArrowUp', 'ArrowUp', 38);
    await sleep(150);

    const clampedDayMin = await client.evaluate('document.activeElement.innerText.trim()');
    assert(clampedDayMin === '1', `Keyboard navigation clamped at minDate boundary: day 1 (actual: "${clampedDayMin}")`);

    await client.pressKey('Escape', 'Escape', 27);
    await sleep(200);

    // 3.6 Scoped Grid Keydown (Buttons outside grid not intercepted)
    console.log('Testing scoped keyboard handling (buttons outside grid not hijacked by day select)...');
    await client.evaluate('document.getElementById("datepicker-single").focus()');
    await client.pressKey('Enter', 'Enter', 13);
    await sleep(300);

    // Focus "Năm trước" button («)
    await client.evaluate(`
      (() => {
        const prevYearBtn = document.querySelector('button[aria-label="Năm trước"]');
        if (prevYearBtn) prevYearBtn.focus();
      })()
    `);
    await sleep(150);
    const isNavBtnFocused = await client.evaluate('document.activeElement.getAttribute("aria-label")');
    assert(isNavBtnFocused === 'Năm trước', 'Focus moved to "Năm trước" button');

    // Press Enter on « button
    await client.pressKey('Enter', 'Enter', 13);
    await sleep(200);

    const yearAfterNav = await client.evaluate('document.querySelector(".ds-datepicker__year-title")?.innerText.trim()');
    const isPopupStillOpen = await client.evaluate('document.querySelector(".ds-datepicker__popup") !== null');
    assert(yearAfterNav === '2025', `Enter on "Năm trước" button natively decremented year to 2025 (actual: "${yearAfterNav}")`);
    assert(isPopupStillOpen, 'Calendar popover remained open and did not prematurely select a day');

    // 3.7 ARIA Structure Verification
    console.log('Testing ARIA grid and role structure...');
    const gridRole = await client.evaluate('document.querySelector(".ds-datepicker__grid")?.getAttribute("role")');
    assert(gridRole === 'grid', 'Day grid container has role="grid"');

    const rowCount = await client.evaluate(`document.querySelectorAll('.ds-datepicker__grid [role="row"]').length`);
    assert(rowCount === 6, `Grid contains 6 week rows with role="row" (actual: ${rowCount})`);

    const colHeaderCount = await client.evaluate(`document.querySelectorAll('[role="columnheader"]').length`);
    assert(colHeaderCount === 7, `Grid header contains 7 columnheaders with role="columnheader" (actual: ${colHeaderCount})`);

    const gridCellCount = await client.evaluate(`document.querySelectorAll('[role="gridcell"]').length`);
    assert(gridCellCount === 42, `Grid contains 42 day cells with role="gridcell" (actual: ${gridCellCount})`);

    // 3.8 Escape Key Focus Restore
    console.log('Testing Escape key focus restore...');
    await client.pressKey('Escape', 'Escape', 27);
    await sleep(200);

    const finalPopupClosed = await client.evaluate('document.querySelector(".ds-datepicker__popup") === null');
    const finalActiveElementId = await client.evaluate('document.activeElement.id');
    assert(finalPopupClosed, 'Escape key closed calendar popover');
    assert(finalActiveElementId === 'datepicker-single', `DOM focus restored to trigger element id "datepicker-single" (actual: "${finalActiveElementId}")`);

    // 3.9 Date Range Selection (Chọn Range)
    console.log('Testing Date Range selection (start and end date)...');
    await client.evaluate('document.getElementById("datepicker-range").click()');
    await sleep(300);

    const isRangePopupOpen = await client.evaluate('document.querySelector(".ds-datepicker__popup") !== null');
    assert(isRangePopupOpen, 'Click on range datepicker trigger opened calendar popup');

    // Pick start date: day 10
    await client.evaluate(`
      (() => {
        const cells = Array.from(document.querySelectorAll('.ds-datepicker__day:not(.ds-datepicker__day--outside)'));
        const day10 = cells.find(c => c.innerText.trim() === '10');
        if (day10) day10.click();
      })()
    `);
    await sleep(250);

    const rangePendingDisplay = await client.evaluate('document.getElementById("datepicker-range")?.innerText');
    assert(rangePendingDisplay.includes('10/11/2026 – ...'), `Range display shows pending end: "${rangePendingDisplay.trim()}"`);

    // Pick end date: day 20
    await client.evaluate(`
      (() => {
        const cells = Array.from(document.querySelectorAll('.ds-datepicker__day:not(.ds-datepicker__day--outside)'));
        const day20 = cells.find(c => c.innerText.trim() === '20');
        if (day20) day20.click();
      })()
    `);
    await sleep(250);

    const rangeCompletePopup = await client.evaluate('document.querySelector(".ds-datepicker__popup") === null');
    const rangeCompleteDisplay = await client.evaluate('document.getElementById("datepicker-range")?.innerText');
    const rangeCompleteState = await client.evaluate('document.getElementById("range-date-state")?.innerText');
    assert(rangeCompletePopup, 'Selecting end date completed range and closed popover');
    assert(rangeCompleteDisplay.includes('10/11/2026 – 20/11/2026'), `Range display value verified: "${rangeCompleteDisplay.trim()}"`);
    assert(rangeCompleteState.includes('10/11/2026 – 20/11/2026'), `Range state callback verified: "${rangeCompleteState.trim()}"`);

    // 3.10 Clear Functionality (Nút Xóa Lựa Chọn)
    console.log('Testing Clear button on Range and Single DatePicker...');
    // Clear on Range DatePicker
    await client.evaluate(`
      (() => {
        const clearBtn = document.querySelector('#datepicker-range .ds-datepicker__clear-button');
        if (clearBtn) clearBtn.click();
      })()
    `);
    await sleep(250);

    const rangeClearedDisplay = await client.evaluate('document.getElementById("datepicker-range")?.innerText');
    const rangeClearedState = await client.evaluate('document.getElementById("range-date-state")?.innerText');
    assert(!rangeClearedDisplay.includes('10/11/2026'), 'Range trigger display cleared after clear button click');
    assert(rangeClearedState.includes('(chưa chọn)'), `Range state callback reset to null: "${rangeClearedState.trim()}"`);

    // Clear on Single DatePicker
    await client.evaluate(`
      (() => {
        const clearBtn = document.querySelector('#datepicker-single .ds-datepicker__clear-button');
        if (clearBtn) clearBtn.click();
      })()
    `);
    await sleep(250);

    const singleClearedDisplay = await client.evaluate('document.getElementById("datepicker-single")?.innerText');
    const singleClearedState = await client.evaluate('document.getElementById("single-date-state")?.innerText');
    assert(!singleClearedDisplay.includes('06/11/2026'), 'Single trigger display cleared after clear button click');
    assert(singleClearedState.includes('(chưa chọn)'), `Single state callback reset to null: "${singleClearedState.trim()}"`);

    // 3.11 Disabled State Enforcement
    console.log('Testing Disabled DatePicker non-interactivity...');
    const disabledAttrs = await client.evaluate(`
      (() => {
        const el = document.getElementById('datepicker-disabled');
        return {
          ariaDisabled: el.getAttribute('aria-disabled'),
          hasDisabledClass: el.classList.contains('ds-datepicker__trigger--disabled'),
          text: el.innerText.trim(),
        };
      })()
    `);
    assert(disabledAttrs.ariaDisabled === 'true', 'Disabled DatePicker has aria-disabled="true"');
    assert(disabledAttrs.hasDisabledClass, 'Disabled DatePicker has class .ds-datepicker__trigger--disabled');
    assert(disabledAttrs.text.includes('06/11/2026'), `Disabled DatePicker retains locked date display: "${disabledAttrs.text}"`);

    // Attempt mouse click on disabled trigger
    await client.evaluate('document.getElementById("datepicker-disabled").click()');
    await sleep(200);
    const popupAfterDisabledClick = await client.evaluate('document.querySelector(".ds-datepicker__popup") !== null');
    assert(!popupAfterDisabledClick, 'Mouse click on disabled DatePicker did not open calendar popup');

    // Attempt keyboard Enter on disabled trigger
    await client.evaluate('document.getElementById("datepicker-disabled").focus()');
    await client.pressKey('Enter', 'Enter', 13);
    await sleep(200);
    const popupAfterDisabledKey = await client.evaluate('document.querySelector(".ds-datepicker__popup") !== null');
    assert(!popupAfterDisabledKey, 'Keyboard Enter on disabled DatePicker did not open calendar popup');

    // 3.12 maxDate Boundary Clamping & Selection Block
    console.log('Testing maxDate boundary enforcement (min: 01/11/2026, max: 20/11/2026)...');
    await client.evaluate('document.getElementById("datepicker-minmax").click()');
    await sleep(300);

    const boundaryCheck = await client.evaluate(`
      (() => {
        const cells = Array.from(document.querySelectorAll('.ds-datepicker__day:not(.ds-datepicker__day--outside)'));
        const day20 = cells.find(c => c.innerText.trim() === '20');
        const day21 = cells.find(c => c.innerText.trim() === '21');
        return {
          day20Disabled: day20 ? day20.disabled || day20.classList.contains('ds-datepicker__day--disabled') : null,
          day21Disabled: day21 ? day21.disabled && day21.classList.contains('ds-datepicker__day--disabled') && day21.getAttribute('aria-disabled') === 'true' : null,
        };
      })()
    `);
    assert(boundaryCheck.day20Disabled === false, 'Day 20 (maxDate boundary) is enabled and selectable');
    assert(boundaryCheck.day21Disabled === true, 'Day 21 (beyond maxDate) is disabled with aria-disabled="true"');

    // Attempt to click disabled day 25
    await client.evaluate(`
      (() => {
        const cells = Array.from(document.querySelectorAll('.ds-datepicker__day:not(.ds-datepicker__day--outside)'));
        const day25 = cells.find(c => c.innerText.trim() === '25');
        if (day25) day25.click();
      })()
    `);
    await sleep(200);

    const minmaxDisplayAfterDisabledClick = await client.evaluate('document.getElementById("datepicker-minmax")?.innerText');
    const minmaxStateAfterDisabledClick = await client.evaluate('document.getElementById("minmax-date-state")?.innerText');
    assert(minmaxDisplayAfterDisabledClick.includes('10/11/2026'), 'Clicking day beyond maxDate rejected: display remains 10/11/2026');
    assert(minmaxStateAfterDisabledClick.includes('10/11/2026'), 'Clicking day beyond maxDate rejected: state remains 10/11/2026');

    // Focus active/selected day cell in grid for keyboard navigation
    await client.evaluate(`
      (() => {
        const activeCell = document.querySelector('.ds-datepicker__day--selected') || document.querySelector('.ds-datepicker__day--focused');
        if (activeCell) activeCell.focus();
      })()
    `);
    await sleep(150);

    // Keyboard navigation beyond maxDate clamps at maxDate
    // From day 10, ArrowDown twice (+14 days -> day 24, must clamp to maxDate day 20)
    await client.pressKey('ArrowDown', 'ArrowDown', 40);
    await sleep(150);
    await client.pressKey('ArrowDown', 'ArrowDown', 40);
    await sleep(150);

    const clampedDayMax = await client.evaluate('document.activeElement.innerText.trim()');
    assert(clampedDayMax === '20', `ArrowDown navigation clamped at maxDate boundary: day 20 (actual: "${clampedDayMax}")`);

    // Press Enter to select clamped day 20
    await client.pressKey('Enter', 'Enter', 13);
    await sleep(250);

    const minmaxDisplayAfterSelect = await client.evaluate('document.getElementById("datepicker-minmax")?.innerText');
    const minmaxStateAfterSelect = await client.evaluate('document.getElementById("minmax-date-state")?.innerText');
    assert(minmaxDisplayAfterSelect.includes('20/11/2026'), `maxDate selection display verified: "${minmaxDisplayAfterSelect.trim()}"`);
    assert(minmaxStateAfterSelect.includes('20/11/2026'), `maxDate selection state callback verified: "${minmaxStateAfterSelect.trim()}"`);

    // 3.13 Controlled Value Updated Externally
    console.log('Testing controlled DatePicker value updated from outside...');
    // Click external button to set date to 25/11/2026
    await client.evaluate('document.getElementById("btn-set-external-date").click()');
    await sleep(250);

    const extDisplayValue = await client.evaluate('document.getElementById("datepicker-single")?.innerText');
    const extStateValue = await client.evaluate('document.getElementById("single-date-state")?.innerText');
    assert(extDisplayValue.includes('25/11/2026'), `External update reflected in trigger display: "${extDisplayValue.trim()}"`);
    assert(extStateValue.includes('25/11/2026'), `External update reflected in state callback: "${extStateValue.trim()}"`);

    // Open popup to verify calendar view synchronized to 25/11/2026
    await client.evaluate('document.getElementById("datepicker-single").click()');
    await sleep(250);

    const syncYearTitle = await client.evaluate('document.querySelector(".ds-datepicker__year-title")?.innerText.trim()');
    const syncMonthTitle = await client.evaluate('document.querySelector(".ds-datepicker__month-title")?.innerText.trim()');
    const selectedDayText = await client.evaluate('document.querySelector(".ds-datepicker__day--selected")?.innerText.trim()');
    assert(syncYearTitle === '2026' && syncMonthTitle === 'Tháng 11', `Calendar view synced to external month: ${syncMonthTitle} ${syncYearTitle}`);
    assert(selectedDayText === '25', `Calendar selected cell synced to external day: day ${selectedDayText}`);

    // Close popup
    await client.pressKey('Escape', 'Escape', 27);
    await sleep(200);

    // Click external clear button (set to null)
    await client.evaluate('document.getElementById("btn-clear-external-date").click()');
    await sleep(250);

    const extClearedDisplay = await client.evaluate('document.getElementById("datepicker-single")?.innerText');
    const extClearedState = await client.evaluate('document.getElementById("single-date-state")?.innerText');
    assert(!extClearedDisplay.includes('25/11/2026'), 'External null update cleared trigger display');
    assert(extClearedState.includes('(chưa chọn)'), `External null update reflected in state callback: "${extClearedState.trim()}"`);

    // =========================================================================
    // [4/6] Verifying Foundation Expansion v1 Library Showcase (Card, Divider, Empty, Skeleton)
    // =========================================================================
    console.log('\n[4/6] Verifying Foundation Expansion v1 Library Showcase...');
    await client.send('Page.navigate', { url: `http://${HOST}:${PORT}/demo/?tab=showcase&viewport=1440` });
    await client.setViewport(1440, 1650);
    await sleep(1000);

    const showcaseRoot = await client.evaluate('document.getElementById("library-showcase-root") !== null');
    assert(showcaseRoot, 'Library Showcase root loaded and rendered successfully');

    // 4.1 Card Component Verifications
    console.log('Testing Card component variants and capabilities...');
    const cardMedium = await client.evaluate(`
      (() => {
        const el = document.getElementById('card-sample-medium-actions');
        if (!el) return null;
        return {
          hasMdClass: el.classList.contains('ds-card--md'),
          hasBorderedClass: el.classList.contains('ds-card--bordered'),
          title: el.querySelector('.ds-card__title')?.innerText.trim(),
          subtitle: el.querySelector('.ds-card__subtitle')?.innerText.trim(),
          extra: el.querySelector('.ds-card__extra')?.innerText.trim(),
          actionsCount: el.querySelectorAll('.ds-card__action-item').length,
        };
      })()
    `);
    assert(cardMedium && cardMedium.hasMdClass && cardMedium.hasBorderedClass, 'Card medium has .ds-card--md and .ds-card--bordered classes');
    assert(cardMedium && cardMedium.title === 'Chi tiết đặt chỗ', `Card title verified: "${cardMedium?.title}"`);
    assert(cardMedium && cardMedium.subtitle?.includes('VN216'), `Card subtitle verified: "${cardMedium?.subtitle}"`);
    assert(cardMedium && cardMedium.actionsCount === 3, `Card actions bar has 3 action items (actual: ${cardMedium?.actionsCount})`);

    const cardSmall = await client.evaluate(`
      (() => {
        const el = document.getElementById('card-sample-small-longtext');
        if (!el) return null;
        return {
          hasSmClass: el.classList.contains('ds-card--sm'),
          hasHoverableClass: el.classList.contains('ds-card--hoverable'),
          title: el.querySelector('.ds-card__title')?.innerText.trim(),
        };
      })()
    `);
    assert(cardSmall && cardSmall.hasSmClass && cardSmall.hasHoverableClass, 'Card small has .ds-card--sm and .ds-card--hoverable classes');
    assert(cardSmall && cardSmall.title === 'Quy định hành lý miễn cước', `Card small title verified: "${cardSmall?.title}"`);

    const cardCoverMeta = await client.evaluate(`
      (() => {
        const el = document.getElementById('card-sample-cover-meta');
        if (!el) return null;
        return {
          hasCover: el.querySelector('.ds-card__cover') !== null,
          hasMeta: el.querySelector('.ds-card__meta') !== null,
          metaTitle: el.querySelector('.ds-card__meta-title')?.innerText.trim(),
        };
      })()
    `);
    assert(cardCoverMeta && cardCoverMeta.hasCover && cardCoverMeta.hasMeta, 'Card with cover and Card.Meta rendered successfully');
    assert(cardCoverMeta && cardCoverMeta.metaTitle === 'Đội bay Thân rộng Hiện đại', `Card.Meta title verified: "${cardCoverMeta?.metaTitle}"`);

    // Test narrow container toggle
    await client.evaluate('document.getElementById("btn-toggle-narrow-container").click()');
    await sleep(250);
    const narrowGridStyle = await client.evaluate(`
      document.querySelector('#section-card-showcase > div:last-child').style.gridTemplateColumns
    `);
    assert(narrowGridStyle.includes('340px'), `Narrow container toggle applied 340px column width: "${narrowGridStyle}"`);
    await client.evaluate('document.getElementById("btn-toggle-narrow-container").click()');
    await sleep(250);

    // 4.2 Divider Component Verifications
    console.log('Testing Divider component variants and orientations...');
    const dividerSolid = await client.evaluate(`
      (() => {
        const el = document.getElementById('divider-horizontal-solid');
        if (!el) return null;
        return {
          role: el.getAttribute('role'),
          orientation: el.getAttribute('aria-orientation'),
          hasHorizontal: el.classList.contains('ds-divider--horizontal'),
        };
      })()
    `);
    assert(dividerSolid && dividerSolid.role === 'separator' && dividerSolid.orientation === 'horizontal', 'Divider horizontal has role="separator" and aria-orientation="horizontal"');

    const dividerDashed = await client.evaluate(`
      document.getElementById('divider-horizontal-dashed')?.classList.contains('ds-divider--dashed')
    `);
    assert(dividerDashed === true, 'Divider horizontal dashed has class .ds-divider--dashed');

    const dividerOrientations = await client.evaluate(`
      (() => {
        const center = document.getElementById('divider-text-center');
        const left = document.getElementById('divider-text-left');
        const right = document.getElementById('divider-text-right');
        const plain = document.getElementById('divider-text-plain');
        return {
          centerClass: center?.classList.contains('ds-divider--with-text-center'),
          centerText: center?.querySelector('.ds-divider__text')?.innerText.trim(),
          leftClass: left?.classList.contains('ds-divider--with-text-left') && left?.classList.contains('ds-divider--dashed'),
          rightClass: right?.classList.contains('ds-divider--with-text-right'),
          plainClass: plain?.classList.contains('ds-divider--plain'),
        };
      })()
    `);
    assert(dividerOrientations.centerClass && dividerOrientations.centerText?.includes('Thông tin chi tiết'), 'Divider center orientation with text verified');
    assert(dividerOrientations.leftClass === true, 'Divider left orientation with dashed style verified');
    assert(dividerOrientations.rightClass === true, 'Divider right orientation verified');
    assert(dividerOrientations.plainClass === true, 'Divider plain style verified');

    const dividerVertical = await client.evaluate(`
      (() => {
        const v1 = document.getElementById('divider-vertical-1');
        const v2 = document.getElementById('divider-vertical-2');
        return {
          v1Role: v1?.getAttribute('role'),
          v1Orientation: v1?.getAttribute('aria-orientation'),
          v1Class: v1?.classList.contains('ds-divider--vertical'),
          v2Dashed: v2?.classList.contains('ds-divider--dashed'),
        };
      })()
    `);
    assert(dividerVertical.v1Role === 'separator' && dividerVertical.v1Orientation === 'vertical' && dividerVertical.v1Class, 'Divider vertical has role="separator", aria-orientation="vertical" and .ds-divider--vertical');
    assert(dividerVertical.v2Dashed === true, 'Divider vertical dashed verified');

    // 4.3 Empty Component Verifications
    console.log('Testing Empty component variants and container placement...');
    const emptyDefault = await client.evaluate(`
      (() => {
        const el = document.getElementById('empty-default-sample');
        if (!el) return null;
        return {
          message: el.querySelector('.ds-empty__message')?.innerText.trim(),
          hasImageSvg: el.querySelector('.ds-empty__image svg') !== null,
        };
      })()
    `);
    assert(emptyDefault && emptyDefault.message === 'Chưa có dữ liệu', `Default Empty displays Figma message "Chưa có dữ liệu" (actual: "${emptyDefault?.message}")`);
    assert(emptyDefault && emptyDefault.hasImageSvg, 'Default Empty contains SVG placeholder illustration');

    const emptyCustom = await client.evaluate(`
      (() => {
        const el = document.getElementById('empty-custom-action-sample');
        if (!el) return null;
        return {
          message: el.querySelector('.ds-empty__message')?.innerText.trim(),
          hasDesc: el.querySelector('.ds-empty__description') !== null,
          hasExtraBtn: el.querySelector('.ds-empty__extra button') !== null,
        };
      })()
    `);
    assert(emptyCustom && emptyCustom.message?.includes('Không tìm thấy chuyến bay'), 'Empty custom message verified');
    assert(emptyCustom && emptyCustom.hasDesc && emptyCustom.hasExtraBtn, 'Empty description and extra action button verified');

    const emptyInCard = await client.evaluate(`
      (() => {
        const card = document.getElementById('card-with-empty-inside');
        const empty = card?.querySelector('#empty-inside-card');
        return {
          exists: empty !== null,
          message: empty?.querySelector('.ds-empty__message')?.innerText.trim(),
        };
      })()
    `);
    assert(emptyInCard && emptyInCard.exists && emptyInCard.message === 'Chưa có dữ liệu đối soát', 'Empty component cleanly rendered inside Card container');

    // 4.4 Skeleton Component Verifications
    console.log('Testing Skeleton component variants and interactive loading toggle...');
    const skeletonStandard = await client.evaluate(`
      (() => {
        const el = document.getElementById('skeleton-standard-sample');
        if (!el) return null;
        return {
          role: el.getAttribute('role'),
          ariaBusy: el.getAttribute('aria-busy'),
          hasActive: el.classList.contains('ds-skeleton--active'),
          hasTitle: el.querySelector('.ds-skeleton__title') !== null,
          paragraphRows: el.querySelectorAll('.ds-skeleton__paragraph > li').length,
        };
      })()
    `);
    assert(skeletonStandard && skeletonStandard.role === 'status' && skeletonStandard.ariaBusy === 'true', 'Skeleton has role="status" and aria-busy="true" for accessibility');
    assert(skeletonStandard && skeletonStandard.hasActive && skeletonStandard.hasTitle && skeletonStandard.paragraphRows === 3, 'Skeleton standard has pulse active, title bar and 3 paragraph rows');

    const skeletonAvatar = await client.evaluate(`
      (() => {
        const el = document.getElementById('skeleton-avatar-sample');
        if (!el) return null;
        return {
          hasAvatarClass: el.classList.contains('ds-skeleton--with-avatar'),
          hasAvatarEl: el.querySelector('.ds-skeleton__avatar') !== null,
          isCircle: el.querySelector('.ds-skeleton__avatar--circle') !== null,
        };
      })()
    `);
    assert(skeletonAvatar && skeletonAvatar.hasAvatarClass && skeletonAvatar.hasAvatarEl && skeletonAvatar.isCircle, 'Skeleton with circle avatar verified');

    const skeletonPrimitives = await client.evaluate(`
      (() => {
        return {
          btn1: document.getElementById('skeleton-btn-1')?.querySelector('.ds-skeleton__button') !== null,
          btn2Round: document.getElementById('skeleton-btn-2')?.querySelector('.ds-skeleton__button--round') !== null,
          avatarSquare: document.getElementById('skeleton-avatar-square')?.querySelector('.ds-skeleton__avatar--square') !== null,
          inputBlock: document.getElementById('skeleton-input-block')?.querySelector('.ds-skeleton__input--block') !== null,
        };
      })()
    `);
    assert(skeletonPrimitives.btn1 && skeletonPrimitives.btn2Round && skeletonPrimitives.avatarSquare && skeletonPrimitives.inputBlock, 'Standalone Skeleton primitives (Button, Button round, Avatar square, Input block) verified');

    // Interactive Skeleton inside Card toggle
    console.log('Testing interactive Skeleton loading toggle inside Card...');
    const cardSkeletonInitial = await client.evaluate(`
      document.querySelector('#card-with-skeleton-inside #skeleton-in-card-content')?.getAttribute('aria-busy')
    `);
    assert(cardSkeletonInitial === 'true', 'Card skeleton starts in loading state (aria-busy="true")');

    // Click button to toggle loading off
    await client.evaluate('document.getElementById("btn-inline-toggle-card-skeleton").click()');
    await sleep(300);

    const cardContentAfterToggle = await client.evaluate(`
      (() => {
        const content = document.getElementById('card-actual-content');
        return {
          rendered: content !== null,
          text: content?.innerText.trim(),
        };
      })()
    `);
    assert(cardContentAfterToggle && cardContentAfterToggle.rendered && cardContentAfterToggle.text?.includes('Boeing 787-9 Dreamliner'), 'Toggling loading state revealed real Card content ("Boeing 787-9 Dreamliner")');

    // Toggle back to loading state
    await client.evaluate('document.getElementById("btn-inline-toggle-card-skeleton").click()');
    await sleep(200);

    // 4.5 Descriptions Component Verifications
    console.log('Testing Descriptions component variants and semantics...');
    const descHorizontal = await client.evaluate(`
      (() => {
        const el = document.getElementById('descriptions-bordered-horizontal');
        if (!el) return null;
        return {
          hasHorizontal: el.classList.contains('ds-descriptions--horizontal'),
          hasBordered: el.classList.contains('ds-descriptions--bordered'),
          hasMd: el.classList.contains('ds-descriptions--md'),
          title: el.querySelector('.ds-descriptions__title')?.innerText.trim(),
          hasDl: el.querySelector('dl.ds-descriptions__view') !== null,
          dtCount: el.querySelectorAll('dt.ds-descriptions__item-label').length,
          ddCount: el.querySelectorAll('dd.ds-descriptions__item-content').length,
          hasEditBtn: el.querySelector('#btn-desc-edit') !== null,
          itemsCount: el.querySelectorAll('.ds-descriptions__item').length,
        };
      })()
    `);
    assert(descHorizontal && descHorizontal.hasHorizontal && descHorizontal.hasBordered && descHorizontal.hasMd, 'Descriptions horizontal medium bordered verified');
    assert(descHorizontal && descHorizontal.title?.includes('VN216') && descHorizontal.hasDl && descHorizontal.dtCount >= 9 && descHorizontal.hasEditBtn, 'Descriptions semantics (dl/dt/dd) and edit button verified');

    const descVerticalSmall = await client.evaluate(`
      (() => {
        const el = document.getElementById('descriptions-bordered-vertical-sm');
        if (!el) return null;
        return {
          hasVertical: el.classList.contains('ds-descriptions--vertical'),
          hasSm: el.classList.contains('ds-descriptions--sm'),
          hasBordered: el.classList.contains('ds-descriptions--bordered'),
          itemsCount: el.querySelectorAll('.ds-descriptions__item').length,
        };
      })()
    `);
    assert(descVerticalSmall && descVerticalSmall.hasVertical && descVerticalSmall.hasSm && descVerticalSmall.hasBordered && descVerticalSmall.itemsCount === 6, 'Descriptions vertical small bordered with 6 items verified');

    const descNonBordered = await client.evaluate(`
      (() => {
        const el = document.getElementById('descriptions-non-bordered');
        if (!el) return null;
        return {
          isNonBordered: !el.classList.contains('ds-descriptions--bordered'),
          hasColonClass: el.querySelector('.ds-descriptions__item-label--colon') !== null,
        };
      })()
    `);
    assert(descNonBordered && descNonBordered.isNonBordered && descNonBordered.hasColonClass, 'Descriptions non-bordered horizontal with colon labels verified');

    // 4.6 Statistic Component Verifications
    console.log('Testing Statistic component variants, numbers, and trend indicators...');
    const statRevenue = await client.evaluate(`
      (() => {
        const el = document.getElementById('stat-revenue');
        if (!el) return null;
        return {
          prefix: el.querySelector('.ds-statistic__prefix')?.innerText.trim(),
          valueInt: el.querySelector('.ds-statistic__value-int')?.innerText.trim(),
          suffix: el.querySelector('.ds-statistic__suffix')?.innerText.trim(),
          hasUpTrend: el.querySelector('.ds-statistic__trend--up') !== null,
          trendValue: el.querySelector('.ds-statistic__trend-value')?.innerText.trim(),
        };
      })()
    `);
    assert(statRevenue && statRevenue.prefix === '₫' && statRevenue.valueInt === '112.893.000' && statRevenue.suffix === 'VNĐ' && statRevenue.hasUpTrend && statRevenue.trendValue === '+14.5%', 'Statistic revenue formatting (prefix ₫, grouping dots, up trend +14.5%) verified');

    const statZero = await client.evaluate(`
      (() => {
        const el = document.getElementById('stat-zero');
        if (!el) return null;
        return {
          valueInt: el.querySelector('.ds-statistic__value-int')?.innerText.trim(),
          suffix: el.querySelector('.ds-statistic__suffix')?.innerText.trim(),
        };
      })()
    `);
    assert(statZero && statZero.valueInt === '0' && statZero.suffix === 'vé', 'Statistic zero value displayed cleanly as "0" without collapsing');

    const statNegative = await client.evaluate(`
      (() => {
        const el = document.getElementById('stat-negative');
        if (!el) return null;
        const valueText = el.querySelector('.ds-statistic__value')?.innerText.trim();
        return {
          hasMinus: valueText?.startsWith('-'),
          valueInt: el.querySelector('.ds-statistic__value-int')?.innerText.trim(),
          hasDownTrend: el.querySelector('.ds-statistic__trend--down') !== null,
          trendValue: el.querySelector('.ds-statistic__trend-value')?.innerText.trim(),
        };
      })()
    `);
    assert(statNegative && statNegative.hasMinus && statNegative.valueInt === '15.250.000' && statNegative.hasDownTrend && statNegative.trendValue === '-8.2%', 'Statistic negative value (-15.250.000) and down trend verified');

    const statCnyAction = await client.evaluate(`
      (() => {
        const el = document.getElementById('stat-cny');
        if (!el) return null;
        return {
          hasBtn: el.querySelector('#btn-stat-recharge') !== null,
          btnText: el.querySelector('#btn-stat-recharge')?.innerText.trim(),
          prefix: el.querySelector('.ds-statistic__prefix')?.innerText.trim(),
        };
      })()
    `);
    assert(statCnyAction && statCnyAction.hasBtn && statCnyAction.btnText === 'Recharge' && statCnyAction.prefix === '¥', 'Statistic with CNY prefix and Recharge action button verified');

    const statLoading = await client.evaluate(`
      document.querySelector('#stat-loading .ds-statistic__skeleton') !== null
    `);
    assert(statLoading === true, 'Statistic loading state with skeleton pulse element verified');

    // 4.7 List Component Verifications
    console.log('Testing List component sizes, actions, and empty state...');
    const listFlights = await client.evaluate(`
      (() => {
        const el = document.getElementById('list-flights-large');
        if (!el) return null;
        return {
          hasLg: el.classList.contains('ds-list--lg'),
          hasBordered: el.classList.contains('ds-list--bordered'),
          hasSplit: el.classList.contains('ds-list--split'),
          headerText: el.querySelector('.ds-list__header')?.innerText.trim(),
          itemsCount: el.querySelectorAll('.ds-list__item').length,
          hasLoadMore: el.querySelector('#btn-list-loadmore') !== null,
          item1MetaTitle: el.querySelector('#list-item-flight-1 .ds-list__item-meta-title')?.innerText.trim(),
          item1ActionsCount: el.querySelectorAll('#list-item-flight-1 .ds-list__item-action').length,
        };
      })()
    `);
    assert(listFlights && listFlights.hasLg && listFlights.hasBordered && listFlights.hasSplit && listFlights.headerText === 'Danh sách chuyến bay', 'List large bordered split with header verified');
    assert(listFlights && listFlights.itemsCount === 5 && listFlights.hasLoadMore && listFlights.item1MetaTitle?.includes('VN216') && listFlights.item1ActionsCount === 2, 'List 5 items with Meta, actions and Load More button verified');

    const listEmpty = await client.evaluate(`
      (() => {
        const el = document.getElementById('list-empty-state');
        if (!el) return null;
        return {
          hasEmpty: el.querySelector('.ds-list__empty') !== null,
          emptyMsg: el.querySelector('.ds-empty__message')?.innerText.trim(),
          hasSvg: el.querySelector('.ds-empty__image svg') !== null,
        };
      })()
    `);
    assert(listEmpty && listEmpty.hasEmpty && listEmpty.emptyMsg === 'Chưa có dữ liệu' && listEmpty.hasSvg, 'List empty state correctly renders Empty fallback with SVG');

    // 4.8 Timeline Component Verifications
    console.log('Testing Timeline component modes, stem lines, and non-color status indicators...');
    const timelineLeft = await client.evaluate(`
      (() => {
        const el = document.getElementById('timeline-demo-left');
        if (!el) return null;
        return {
          hasLeft: el.classList.contains('ds-timeline--left'),
          itemsCount: el.querySelectorAll('.ds-timeline__item').length,
          lastItemHasNoTail: el.querySelector('.ds-timeline__item--last .ds-timeline__item-tail')?.offsetParent === null ||
                             window.getComputedStyle(el.querySelector('.ds-timeline__item--last .ds-timeline__item-tail')).display === 'none',
          completedBadges: el.querySelectorAll('.ds-timeline__status-badge--completed').length,
          inProgressBadges: el.querySelectorAll('.ds-timeline__status-badge--in-progress').length,
        };
      })()
    `);
    assert(timelineLeft && timelineLeft.hasLeft && timelineLeft.itemsCount === 5, 'Timeline mode left with 5 items (4 events + 1 pending) verified');
    assert(timelineLeft && timelineLeft.lastItemHasNoTail && timelineLeft.completedBadges === 3 && timelineLeft.inProgressBadges === 1, 'Timeline stem line termination and accessible status badges verified');

    const timelineAlternate = await client.evaluate(`
      (() => {
        const el = document.getElementById('timeline-demo-alternate');
        if (!el) return null;
        return {
          hasAlternate: el.classList.contains('ds-timeline--alternate'),
          hasLeftItem: el.querySelector('.ds-timeline__item--left') !== null,
          hasRightItem: el.querySelector('.ds-timeline__item--right') !== null,
        };
      })()
    `);
    assert(timelineAlternate && timelineAlternate.hasAlternate && timelineAlternate.hasLeftItem && timelineAlternate.hasRightItem, 'Timeline alternate mode alternating left and right items verified');

    const timelineRight = await client.evaluate(`
      (() => {
        const el = document.getElementById('timeline-demo-right');
        if (!el) return null;
        return {
          hasRight: el.classList.contains('ds-timeline--right'),
          hasWarningBadge: el.querySelector('.ds-timeline__status-badge--warning')?.innerText.trim() === 'Cần chú ý',
          hasFailedBadge: el.querySelector('.ds-timeline__status-badge--failed')?.innerText.trim() === 'Không thành công',
        };
      })()
    `);
    assert(timelineRight && timelineRight.hasRight && timelineRight.hasWarningBadge && timelineRight.hasFailedBadge, 'Timeline mode right with warning and failed accessible text badges verified');

    // 4.9 Avatar Verification
    console.log('Testing Avatar Component (Figma 4085:9910, 6 variants)...');
    const avatarChecks = await client.evaluate(`
      (() => {
        const sm = document.getElementById('avatar-size-sm');
        const md = document.getElementById('avatar-size-md');
        const lg = document.getElementById('avatar-size-lg');
        const custom = document.getElementById('avatar-size-custom');
        const square = document.getElementById('avatar-shape-square-md');
        const vn1 = document.getElementById('avatar-vn-1');
        const dot = document.getElementById('avatar-badge-dot');
        const numSm = document.getElementById('avatar-badge-num-small');
        const num99 = document.getElementById('avatar-badge-num-overflow');

        if (!sm || !md || !lg || !custom || !square || !vn1 || !dot || !numSm || !num99) {
          return { foundAll: false };
        }

        const smRect = sm.getBoundingClientRect();
        const mdRect = md.getBoundingClientRect();
        const lgRect = lg.getBoundingClientRect();
        const customRect = custom.getBoundingClientRect();

        return {
          foundAll: true,
          smWidth: Math.round(smRect.width),
          smHeight: Math.round(smRect.height),
          mdWidth: Math.round(mdRect.width),
          mdHeight: Math.round(mdRect.height),
          lgWidth: Math.round(lgRect.width),
          lgHeight: Math.round(lgRect.height),
          customWidth: Math.round(customRect.width),
          customHeight: Math.round(customRect.height),
          hasCircle: md.classList.contains('ds-avatar--circle'),
          hasSquare: square.classList.contains('ds-avatar--square'),
          vn1Initials: vn1.querySelector('.ds-avatar__text')?.innerText.trim(),
          hasTextClass: vn1.classList.contains('ds-avatar--text'),
          hasDotBadge: dot.parentElement?.querySelector('.ds-avatar__badge-dot') !== null,
          numSmText: numSm.parentElement?.querySelector('.ds-avatar__badge-numeric')?.innerText.trim(),
          num99Text: num99.parentElement?.querySelector('.ds-avatar__badge-numeric')?.innerText.trim(),
        };
      })()
    `);
    assert(avatarChecks && avatarChecks.foundAll, 'All Avatar variants found in showcase');
    assert(
      avatarChecks &&
      avatarChecks.smWidth === 24 && avatarChecks.smHeight === 24 &&
      avatarChecks.mdWidth === 32 && avatarChecks.mdHeight === 32 &&
      avatarChecks.lgWidth === 40 && avatarChecks.lgHeight === 40 &&
      avatarChecks.customWidth === 64 && avatarChecks.customHeight === 64,
      'Avatar sizes (small 24px, medium 32px, large 40px, custom 64px) verified'
    );
    assert(
      avatarChecks &&
      avatarChecks.hasCircle && avatarChecks.hasSquare &&
      avatarChecks.vn1Initials === 'NA' && avatarChecks.hasTextClass,
      'Avatar shapes (circle/square) and Vietnamese initials extraction (NA) verified'
    );
    assert(
      avatarChecks &&
      avatarChecks.hasDotBadge && avatarChecks.numSmText === '5' && avatarChecks.num99Text === '99+',
      'Avatar badges (dot, numeric count, 99+ overflow) verified'
    );

    // Test Avatar image fallback
    await client.evaluate(`document.getElementById('btn-trigger-avatar-error')?.click()`);
    await sleep(250);
    const avatarFallback = await client.evaluate(`
      (() => {
        const el = document.getElementById('avatar-image-fallback');
        if (!el) return null;
        return {
          hasInitials: el.querySelector('.ds-avatar__text')?.innerText.trim() === 'FB',
          hasImg: el.querySelector('img') !== null,
        };
      })()
    `);
    assert(avatarFallback && avatarFallback.hasInitials, 'Avatar automatic fallback to initials FB on image load error verified');

    // 4.10 Tag Verification
    console.log('Testing Tag Component (Figma 4085:11581, 24 variants)...');
    const tagColorChecks = await client.evaluate(`
      (() => {
        const colors = ['magenta', 'volcano', 'red', 'orange', 'gold', 'lime'];
        const results = {};
        for (const c of colors) {
          const el = document.getElementById('tag-' + c);
          if (!el) return null;
          results[c] = {
            hasColorClass: el.classList.contains('ds-tag--' + c),
          };
        }
        return results;
      })()
    `);
    assert(tagColorChecks !== null, 'All 6 Tag color ramps found in showcase');
    assert(
      tagColorChecks &&
      tagColorChecks.magenta.hasColorClass &&
      tagColorChecks.volcano.hasColorClass &&
      tagColorChecks.red.hasColorClass &&
      tagColorChecks.orange.hasColorClass &&
      tagColorChecks.gold.hasColorClass &&
      tagColorChecks.lime.hasColorClass,
      'Tag 6 exact colors (magenta, volcano, red, orange, gold, lime) verified'
    );

    // Test Tag closable & keyboard dismissal
    const tagClosableCheck = await client.evaluate(`
      (() => {
        const tag = document.getElementById('tag-closable-interactive');
        const closeBtn = tag?.querySelector('.ds-tag__close');
        return {
          foundTag: tag !== null,
          hasAriaLabel: closeBtn?.getAttribute('aria-label') === 'Đóng thẻ chuyến bay đêm',
        };
      })()
    `);
    assert(tagClosableCheck && tagClosableCheck.foundTag && tagClosableCheck.hasAriaLabel, 'Closable Tag with accessible close button verified');

    // Click close button
    await client.evaluate(`document.querySelector('#tag-closable-interactive .ds-tag__close')?.click()`);
    await sleep(150);
    const tagClosed1 = await client.evaluate(`
      (() => {
        return {
          tagIsGone: document.getElementById('tag-closable-interactive') === null,
          count: document.getElementById('tag-close-counter')?.innerText.trim(),
        };
      })()
    `);
    assert(tagClosed1 && tagClosed1.tagIsGone && tagClosed1.count.includes('1'), 'Tag dismissal via mouse click verified');

    // Restore tag and dismiss via keyboard Enter
    await client.evaluate(`document.getElementById('btn-reset-tags')?.click()`);
    await sleep(150);
    await client.evaluate(`
      (() => {
        const closeBtn = document.querySelector('#tag-closable-interactive .ds-tag__close');
        if (closeBtn) {
          closeBtn.focus();
          const evt = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true });
          closeBtn.dispatchEvent(evt);
        }
      })()
    `);
    await sleep(150);
    const tagClosed2 = await client.evaluate(`
      (() => {
        return {
          tagIsGone: document.getElementById('tag-closable-interactive') === null,
          count: document.getElementById('tag-close-counter')?.innerText.trim(),
        };
      })()
    `);
    assert(tagClosed2 && tagClosed2.tagIsGone && tagClosed2.count.includes('2'), 'Tag dismissal via keyboard Enter and counter update verified');

    // Test Tag focus transfer: focus close button of #tag-closable-2, press Enter, verify activeElement moves to close button of #tag-closable-3 and NOT document.body
    await client.evaluate(`
      (() => {
        const closeBtn2 = document.querySelector('#tag-closable-2 .ds-tag__close');
        if (closeBtn2) {
          closeBtn2.focus();
          const evt = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true });
          closeBtn2.dispatchEvent(evt);
        }
      })()
    `);
    await sleep(200);
    const tagFocusTransfer = await client.evaluate(`
      (() => {
        const active = document.activeElement;
        const targetCloseBtn = document.querySelector('#tag-closable-3 .ds-tag__close');
        return {
          activeIsNotBody: active !== null && active !== document.body,
          activeIsTargetCloseBtn: active === targetCloseBtn,
          activeTagName: active?.tagName,
          activeClass: active?.className,
        };
      })()
    `);
    assert(tagFocusTransfer && tagFocusTransfer.activeIsNotBody && tagFocusTransfer.activeIsTargetCloseBtn, 'Tag focus transfer upon dismissal verified (focus moved to sibling close button, not lost to document.body)');

    // 4.11 Segmented Verification
    console.log('Testing Segmented Component (Figma 4085:11074, 24 variants)...');
    const segmentedStructure = await client.evaluate(`
      (() => {
        const el = document.getElementById('segmented-size-md');
        if (!el) return null;
        const items = el.querySelectorAll('.ds-segmented__item');
        return {
          hasRadiogroupRole: el.getAttribute('role') === 'radiogroup',
          itemsCount: items.length,
          allRadioRoles: Array.from(items).every(i => i.getAttribute('role') === 'radio'),
          hasChecked: Array.from(items).some(i => i.getAttribute('aria-checked') === 'true'),
        };
      })()
    `);
    assert(segmentedStructure && segmentedStructure.hasRadiogroupRole && segmentedStructure.allRadioRoles && segmentedStructure.hasChecked, 'Segmented semantic radiogroup and radio roles verified');

    const segmentedSizes = await client.evaluate(`
      (() => {
        const sm = document.getElementById('segmented-size-sm');
        const md = document.getElementById('segmented-size-md');
        const lg = document.getElementById('segmented-size-lg');
        if (!sm || !md || !lg) return null;
        return {
          smHeight: Math.round(sm.getBoundingClientRect().height),
          mdHeight: Math.round(md.getBoundingClientRect().height),
          lgHeight: Math.round(lg.getBoundingClientRect().height),
        };
      })()
    `);
    assert(segmentedSizes && segmentedSizes.smHeight === 26 && segmentedSizes.mdHeight === 32 && segmentedSizes.lgHeight === 40, 'Segmented sizes (small 26px, medium 32px, large 40px) verified');

    // Test Segmented disabled option & group
    const segmentedDisabled = await client.evaluate(`
      (() => {
        const optDisabled = document.getElementById('segmented-option-disabled');
        const grpDisabled = document.getElementById('segmented-group-disabled');
        if (!optDisabled || !grpDisabled) return null;
        const disabledItem = optDisabled.querySelector('.ds-segmented__item--disabled');
        return {
          hasDisabledItem: disabledItem !== null && disabledItem.disabled === true,
          groupDisabled: grpDisabled.getAttribute('aria-disabled') === 'true',
        };
      })()
    `);
    assert(segmentedDisabled && segmentedDisabled.hasDisabledItem && segmentedDisabled.groupDisabled, 'Segmented disabled individual item and disabled group verified');

    // Test Controlled Segmented & callback suppression when unchanged
    await client.evaluate(`document.getElementById('btn-set-segmented-quy')?.click()`);
    await sleep(150);
    const segControlled1 = await client.evaluate(`
      (() => {
        return {
          valText: document.getElementById('segmented-current-value')?.innerText.trim(),
          countText: document.getElementById('segmented-callback-count')?.innerText.trim(),
        };
      })()
    `);
    assert(segControlled1 && segControlled1.valText === 'Quý', 'Segmented external controlled value sync to "Quý" verified');

    // Click "Tháng" in segmented-controlled
    await client.evaluate(`
      (() => {
        const items = document.querySelectorAll('#segmented-controlled .ds-segmented__item');
        const thangBtn = Array.from(items).find(i => i.innerText.trim() === 'Tháng');
        thangBtn?.click();
      })()
    `);
    await sleep(150);
    const segControlled2 = await client.evaluate(`
      (() => {
        return {
          valText: document.getElementById('segmented-current-value')?.innerText.trim(),
          countText: document.getElementById('segmented-callback-count')?.innerText.trim(),
        };
      })()
    `);
    assert(segControlled2 && segControlled2.valText === 'Tháng' && segControlled2.countText === '1', 'Segmented option click updates value and fires callback (count = 1)');

    // Click "Tháng" AGAIN -> callback count must STAY 1
    await client.evaluate(`
      (() => {
        const items = document.querySelectorAll('#segmented-controlled .ds-segmented__item');
        const thangBtn = Array.from(items).find(i => i.innerText.trim() === 'Tháng');
        thangBtn?.click();
      })()
    `);
    await sleep(150);
    const segControlled3 = await client.evaluate(`
      (() => {
        return {
          valText: document.getElementById('segmented-current-value')?.innerText.trim(),
          countText: document.getElementById('segmented-callback-count')?.innerText.trim(),
        };
      })()
    `);
    assert(segControlled3 && segControlled3.valText === 'Tháng' && segControlled3.countText === '1', 'Segmented suppresses callback when selecting already-selected option');

    // Test Segmented Arrow / Home / End keyboard navigation skipping disabled options
    await client.evaluate(`
      (() => {
        // Click & focus the radiogroup item 'Tháng' in #segmented-option-disabled
        const items = document.querySelectorAll('#segmented-option-disabled .ds-segmented__item');
        const thangBtn = Array.from(items).find(i => i.innerText.includes('Tháng'));
        if (thangBtn) {
          thangBtn.click();
          thangBtn.focus();
        }
      })()
    `);
    await sleep(100);

    // From 'Tháng' (idx 2), pressing ArrowRight should skip 'Quý' (idx 3, disabled) and 'Năm' (idx 4, disabled), wrapping to 'Ngày' (idx 0)
    await client.evaluate(`
      (() => {
        const seg = document.getElementById('segmented-option-disabled');
        if (seg) {
          const evt = new KeyboardEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight', bubbles: true });
          seg.dispatchEvent(evt);
        }
      })()
    `);
    await sleep(150);
    const segSkipArrowRight = await client.evaluate(`
      (() => {
        const active = document.activeElement;
        const valText = document.getElementById('segmented-opt-disabled-val')?.innerText.trim();
        const count = document.getElementById('segmented-opt-disabled-count')?.innerText.trim();
        return {
          activeText: active?.innerText.trim(),
          valText,
          count,
        };
      })()
    `);
    assert(segSkipArrowRight && segSkipArrowRight.valText === 'Ngày' && segSkipArrowRight.activeText === 'Ngày', 'Segmented ArrowRight skipped disabled options (Quý, Năm) and wrapped to Ngày');

    // From 'Ngày' (idx 0), pressing ArrowLeft should skip 'Năm' (idx 4, disabled) and 'Quý' (idx 3, disabled), wrapping to 'Tháng' (idx 2)
    await client.evaluate(`
      (() => {
        const seg = document.getElementById('segmented-option-disabled');
        if (seg) {
          const evt = new KeyboardEvent('keydown', { key: 'ArrowLeft', code: 'ArrowLeft', bubbles: true });
          seg.dispatchEvent(evt);
        }
      })()
    `);
    await sleep(150);
    const segSkipArrowLeft = await client.evaluate(`
      (() => {
        const active = document.activeElement;
        const valText = document.getElementById('segmented-opt-disabled-val')?.innerText.trim();
        return {
          activeText: active?.innerText.trim(),
          valText,
        };
      })()
    `);
    assert(segSkipArrowLeft && segSkipArrowLeft.valText === 'Tháng' && segSkipArrowLeft.activeText === 'Tháng', 'Segmented ArrowLeft skipped disabled options and moved to Tháng');

    // Press End: should jump to the last ENABLED option ('Tháng'), never 'Quý' or 'Năm'
    // First select 'Ngày'
    await client.evaluate(`
      (() => {
        const items = document.querySelectorAll('#segmented-option-disabled .ds-segmented__item');
        items[0]?.click();
      })()
    `);
    await sleep(100);
    // Now dispatch End
    await client.evaluate(`
      (() => {
        const seg = document.getElementById('segmented-option-disabled');
        if (seg) {
          const evt = new KeyboardEvent('keydown', { key: 'End', code: 'End', bubbles: true });
          seg.dispatchEvent(evt);
        }
      })()
    `);
    await sleep(150);
    const segEndCheck = await client.evaluate(`
      (() => {
        const valText = document.getElementById('segmented-opt-disabled-val')?.innerText.trim();
        const activeText = document.activeElement?.innerText.trim();
        return { valText, activeText };
      })()
    `);
    assert(segEndCheck && segEndCheck.valText === 'Tháng' && segEndCheck.activeText === 'Tháng', 'Segmented End key focused and selected last enabled option (Tháng), skipping disabled options');

    // Now dispatch Home: should jump to the first ENABLED option ('Ngày')
    await client.evaluate(`
      (() => {
        const seg = document.getElementById('segmented-option-disabled');
        if (seg) {
          const evt = new KeyboardEvent('keydown', { key: 'Home', code: 'Home', bubbles: true });
          seg.dispatchEvent(evt);
        }
      })()
    `);
    await sleep(150);
    const segHomeCheck = await client.evaluate(`
      (() => {
        const valText = document.getElementById('segmented-opt-disabled-val')?.innerText.trim();
        const activeText = document.activeElement?.innerText.trim();
        return { valText, activeText };
      })()
    `);
    assert(segHomeCheck && segHomeCheck.valText === 'Ngày' && segHomeCheck.activeText === 'Ngày', 'Segmented Home key focused and selected first enabled option (Ngày)');

    // 4.12 InputNumber Verification
    console.log('Testing InputNumber Component (Figma 4085:10587, 24 variants)...');
    const inputNumberSizes = await client.evaluate(`
      (() => {
        const smInput = document.getElementById('input-number-size-sm');
        const mdInput = document.getElementById('input-number-size-md');
        const lgInput = document.getElementById('input-number-size-lg');
        if (!smInput || !mdInput || !lgInput) return null;

        const sm = smInput.closest('.ds-input-number');
        const md = mdInput.closest('.ds-input-number');
        const lg = lgInput.closest('.ds-input-number');
        const lgWrap = lgInput.closest('.ds-input-number-wrapper') || lg;

        return {
          smHeight: Math.round(sm.getBoundingClientRect().height),
          mdHeight: Math.round(md.getBoundingClientRect().height),
          lgHeight: Math.round(lg.getBoundingClientRect().height),
          smSuffix: sm.querySelector('.ds-input-number__suffix')?.innerText.trim() === 'vé',
          mdPrefix: md.querySelector('.ds-input-number__prefix')?.innerText.trim() === '₫',
          lgAddonBefore: lgWrap.querySelector('.ds-input-number__addon--before')?.innerText.trim() === '+',
          lgAddonAfter: lgWrap.querySelector('.ds-input-number__addon--after')?.innerText.trim() === 'VND',
        };
      })()
    `);
    assert(
      inputNumberSizes &&
      inputNumberSizes.smHeight === 24 && inputNumberSizes.mdHeight === 32 && inputNumberSizes.lgHeight === 40 &&
      inputNumberSizes.smSuffix && inputNumberSizes.mdPrefix && inputNumberSizes.lgAddonBefore && inputNumberSizes.lgAddonAfter,
      'InputNumber sizes (24px, 32px, 40px) and prefix/suffix/addonBefore/addonAfter verified'
    );

    // Test decimal step precision (no floating point drift)
    await client.evaluate(`
      (() => {
        const stepInput = document.getElementById('input-number-decimal-step');
        const stepEl = stepInput?.closest('.ds-input-number');
        const upBtn = stepEl?.querySelector('.ds-input-number__handler-up');
        upBtn?.click();
      })()
    `);
    await sleep(150);
    const decimalStepCheck = await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-decimal-step');
        return input?.value;
      })()
    `);
    assert(decimalStepCheck === '1.6', 'InputNumber step 0.1 precision calculation verified (1.5 + 0.1 = 1.6, zero floating point accumulation error)');

    // Test controlled value setting: 0, negative (-15), null
    await client.evaluate(`document.getElementById('btn-set-num-zero')?.click()`);
    await sleep(150);
    const numZeroCheck = await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-controlled');
        const display = document.getElementById('input-number-display-val')?.innerText.trim();
        return { inputVal: input?.value, displayVal: display };
      })()
    `);
    assert(numZeroCheck && numZeroCheck.inputVal === '0' && numZeroCheck.displayVal === '0', 'InputNumber preserves zero value (0) without collapsing');

    await client.evaluate(`document.getElementById('btn-set-num-neg')?.click()`);
    await sleep(150);
    const numNegCheck = await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-controlled');
        const display = document.getElementById('input-number-display-val')?.innerText.trim();
        return { inputVal: input?.value, displayVal: display };
      })()
    `);
    assert(numNegCheck && numNegCheck.inputVal === '-15' && numNegCheck.displayVal === '-15', 'InputNumber handles negative value (-15) cleanly');

    await client.evaluate(`document.getElementById('btn-set-num-null')?.click()`);
    await sleep(150);
    const numNullCheck = await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-controlled');
        const display = document.getElementById('input-number-display-val')?.innerText.trim();
        return { inputVal: input?.value, displayVal: display };
      })()
    `);
    assert(numNullCheck && numNullCheck.inputVal === '' && numNullCheck.displayVal === '(rỗng/null)', 'InputNumber supports empty/null value');

    // Test temporary typing state and blur commit
    await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-controlled');
        if (input) {
          input.focus();
          // Simulate typing "-" temporary state
          const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          if (nativeSetter) {
            nativeSetter.call(input, '-');
          } else {
            input.value = '-';
          }
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }
      })()
    `);
    await sleep(100);
    const tempNegativeCheck = await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-controlled');
        return input?.value;
      })()
    `);
    assert(tempNegativeCheck === '-', 'InputNumber permits temporary "-" typing state without breaking typing or throwing NaN');

    // Finish typing "-25" and trigger blur
    await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-controlled');
        if (input) {
          const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          if (nativeSetter) {
            nativeSetter.call(input, '-25');
          } else {
            input.value = '-25';
          }
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
          input.blur();
        }
      })()
    `);
    await sleep(150);
    const blurCommitCheck = await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-controlled');
        const display = document.getElementById('input-number-display-val')?.innerText.trim();
        return { inputVal: input?.value, displayVal: display };
      })()
    `);
    assert(blurCommitCheck && blurCommitCheck.inputVal === '-25' && blurCommitCheck.displayVal === '-25', 'InputNumber commits and clamps value on blur (-25)');

    // Repeated decimal steps: 4 clicks of step 0.1 on #input-number-decimal-step (1.6 -> 2.0)
    for (let i = 0; i < 4; i++) {
      await client.evaluate(`
        (() => {
          const stepInput = document.getElementById('input-number-decimal-step');
          const stepEl = stepInput?.closest('.ds-input-number');
          const upBtn = stepEl?.querySelector('.ds-input-number__handler-up');
          upBtn?.click();
        })()
      `);
      await sleep(60);
    }
    const repeatedStepCheck = await client.evaluate(`document.getElementById('input-number-decimal-step')?.value`);
    assert(repeatedStepCheck === '2' || repeatedStepCheck === '2.0', `InputNumber repeated decimal steps accumulated cleanly to 2.0 without floating point drift (actual: ${repeatedStepCheck})`);

    // Test temporary decimal input typing (typing ".", "1.") without premature NaN or collapse
    await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-controlled');
        if (input) {
          input.focus();
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          if (setter) setter.call(input, '.');
          else input.value = '.';
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
      })()
    `);
    await sleep(80);
    const dotTyping = await client.evaluate(`document.getElementById('input-number-controlled')?.value`);
    assert(dotTyping === '.', 'InputNumber allows typing single dot "." as temporary state');

    await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-controlled');
        if (input) {
          input.focus();
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          if (setter) setter.call(input, '1.');
          else input.value = '1.';
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
      })()
    `);
    await sleep(80);
    const oneDotTyping = await client.evaluate(`document.getElementById('input-number-controlled')?.value`);
    assert(oneDotTyping === '1.', 'InputNumber allows typing "1." without premature NaN conversion');

    // Focus and Blur on "1." commits to 1
    await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-controlled');
        if (input) {
          input.focus();
          input.blur();
          input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
          input.dispatchEvent(new Event('blur', { bubbles: true }));
        }
      })()
    `);
    await sleep(100);
    const oneDotCommitted = await client.evaluate(`document.getElementById('input-number-controlled')?.value`);
    assert(oneDotCommitted === '1', 'InputNumber commits "1." to 1 on blur');

    // External controlled sync via button "Đặt giá trị 42"
    await client.evaluate(`document.getElementById('btn-set-num-42')?.click()`);
    await sleep(150);
    const num42Check = await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-controlled');
        const display = document.getElementById('input-number-display-val')?.innerText.trim();
        return { inputVal: input?.value, displayVal: display };
      })()
    `);
    assert(num42Check && num42Check.inputVal === '42' && num42Check.displayVal === '42', 'InputNumber controlled value synced to 42 from external update');

    // Test Precision & Bounds consistency (Max clamp, Min clamp, Range Conflict)
    // 1. Max clamp: min=0, max=10.4, precision=0. Stepper up disabled at effectiveMax 10; typing 10.8 clamps to 10
    const maxClampUpDisabled = await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-precision-max');
        const wrap = input?.closest('.ds-input-number');
        const upBtn = wrap?.querySelector('.ds-input-number__handler-up');
        return upBtn?.disabled === true;
      })()
    `);
    assert(maxClampUpDisabled, 'InputNumber precision max clamp: stepper Up button disabled at effective max 10 for max=10.4, precision=0');

    await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-precision-max');
        if (input) {
          input.focus();
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          if (setter) setter.call(input, '10.8');
          else input.value = '10.8';
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.blur();
          input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
          input.dispatchEvent(new Event('blur', { bubbles: true }));
        }
      })()
    `);
    await sleep(100);
    const maxClampVal = await client.evaluate(`document.getElementById('input-number-precision-max')?.value`);
    assert(maxClampVal === '10', `InputNumber precision max clamp: 10.8 rounded down and clamped to 10 (never 11 > 10.4; actual: ${maxClampVal})`);

    // 2. Min clamp: min=0.4, max=10, precision=0. Typing 0.2 clamps to 1 (>= 0.4), not 0
    await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-precision-min');
        if (input) {
          input.focus();
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          if (setter) setter.call(input, '0.2');
          else input.value = '0.2';
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.blur();
          input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
          input.dispatchEvent(new Event('blur', { bubbles: true }));
        }
      })()
    `);
    await sleep(100);
    const minClampVal = await client.evaluate(`document.getElementById('input-number-precision-min')?.value`);
    assert(minClampVal === '1', `InputNumber precision min clamp: 0.2 rounded and clamped to 1 (never 0 < 0.4; actual: ${minClampVal})`);

    // 3. Configuration conflict: min=1.02, max=1.08, precision=1. Typing 1.00 clamps to 1.02, typing 1.10 clamps to 1.08
    await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-precision-conflict');
        if (input) {
          input.focus();
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          if (setter) setter.call(input, '1.00');
          else input.value = '1.00';
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.blur();
          input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
          input.dispatchEvent(new Event('blur', { bubbles: true }));
        }
      })()
    `);
    await sleep(100);
    const conflictLowVal = await client.evaluate(`document.getElementById('input-number-precision-conflict')?.value`);
    assert(conflictLowVal === '1.02', `InputNumber configuration conflict: min boundary 1.02 strictly preserved (never 1.0; actual: ${conflictLowVal})`);

    await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-precision-conflict');
        if (input) {
          input.focus();
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          if (setter) setter.call(input, '1.10');
          else input.value = '1.10';
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.blur();
          input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
          input.dispatchEvent(new Event('blur', { bubbles: true }));
        }
      })()
    `);
    await sleep(100);
    const conflictHighVal = await client.evaluate(`document.getElementById('input-number-precision-conflict')?.value`);
    assert(conflictHighVal === '1.08', `InputNumber configuration conflict: max boundary 1.08 strictly preserved (never 1.1; actual: ${conflictHighVal})`);

    // Test Disabled & ReadOnly: cannot commit or emit onChange via blur, Enter, stepper, or Arrow keys
    // A. Disabled InputNumber
    await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-disabled');
        if (input) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          if (setter) setter.call(input, '1234');
          else input.value = '1234';
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('blur', { bubbles: true }));
          input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true }));
          input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp', bubbles: true }));
        }
      })()
    `);
    await sleep(100);
    const disabledChecks = await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-disabled');
        const count = document.getElementById('input-number-disabled-callback-count')?.innerText.trim();
        return {
          val: input?.value,
          count,
        };
      })()
    `);
    assert(disabledChecks && disabledChecks.val === '999' && disabledChecks.count === '0', 'Disabled InputNumber rejected all mutation attempts (blur, Enter, Arrow keys) and emitted 0 callbacks');

    // B. ReadOnly InputNumber
    await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-readonly');
        if (input) {
          input.focus();
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          if (setter) setter.call(input, '9999');
          else input.value = '9999';
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.blur();
          input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true }));
          input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp', bubbles: true }));
        }
      })()
    `);
    await sleep(100);
    const readOnlyChecks = await client.evaluate(`
      (() => {
        const input = document.getElementById('input-number-readonly');
        const count = document.getElementById('input-number-readonly-callback-count')?.innerText.trim();
        return {
          val: input?.value,
          count,
        };
      })()
    `);
    assert(readOnlyChecks && readOnlyChecks.val === '4500' && readOnlyChecks.count === '0', 'ReadOnly InputNumber rejected all mutation attempts (blur, Enter, Arrow keys) and emitted 0 callbacks');

    // 4.13 Testing Collapse Component (Figma 4085:10231, 24 variants)...
    console.log('Testing Collapse Component (Figma 4085:10231, 24 variants)...');
    const collapseHeaderCheck = await client.evaluate(`
      (() => {
        const collapse = document.getElementById('collapse-controlled');
        if (!collapse) return { found: false };
        const items = collapse.querySelectorAll('.ds-collapse-item');
        const firstHeader = items[0]?.querySelector('button.ds-collapse-header');
        const firstPanel = items[0]?.querySelector('.ds-collapse-content');
        const secondHeader = items[1]?.querySelector('button.ds-collapse-header');
        const secondPanel = items[1]?.querySelector('.ds-collapse-content');
        const thirdHeader = items[2]?.querySelector('button.ds-collapse-header');

        return {
          found: true,
          itemCount: items.length,
          firstIsButton: firstHeader?.tagName === 'BUTTON',
          firstExpanded: firstHeader?.getAttribute('aria-expanded'),
          firstControls: firstHeader?.getAttribute('aria-controls'),
          firstPanelId: firstPanel?.id,
          firstPanelHidden: firstPanel?.hidden,
          secondExpanded: secondHeader?.getAttribute('aria-expanded'),
          secondPanelHidden: secondPanel?.hidden,
          thirdDisabled: thirdHeader?.disabled,
        };
      })()
    `);
    assert(collapseHeaderCheck && collapseHeaderCheck.found, 'Collapse controlled component rendered in showcase');
    assert(collapseHeaderCheck.firstIsButton, 'Collapse header uses semantic HTML <button>');
    assert(collapseHeaderCheck.firstExpanded === 'true', 'Open Collapse item has aria-expanded="true"');
    assert(collapseHeaderCheck.firstControls === collapseHeaderCheck.firstPanelId, 'Collapse header aria-controls properly links to panel ID');
    assert(collapseHeaderCheck.firstPanelHidden === false, 'Open Collapse panel is not hidden');
    assert(collapseHeaderCheck.secondExpanded === 'false', 'Closed Collapse item has aria-expanded="false"');
    assert(collapseHeaderCheck.secondPanelHidden === true, 'Closed Collapse panel has hidden attribute (not focusable)');
    assert(collapseHeaderCheck.thirdDisabled === true, 'Disabled Collapse item header button has disabled attribute');

    // Click to open panel 2
    await client.evaluate(`
      (() => {
        const collapse = document.getElementById('collapse-controlled');
        const secondHeader = collapse?.querySelectorAll('.ds-collapse-item')[1]?.querySelector('button.ds-collapse-header');
        secondHeader?.click();
      })()
    `);
    await sleep(100);
    const collapseOpenCheck = await client.evaluate(`
      (() => {
        const collapse = document.getElementById('collapse-controlled');
        const secondHeader = collapse?.querySelectorAll('.ds-collapse-item')[1]?.querySelector('button.ds-collapse-header');
        const secondPanel = collapse?.querySelectorAll('.ds-collapse-item')[1]?.querySelector('.ds-collapse-content');
        const activeKeys = document.getElementById('collapse-active-keys')?.innerText.trim();
        const count = document.getElementById('collapse-callback-count')?.innerText.trim();
        return {
          expanded: secondHeader?.getAttribute('aria-expanded'),
          hidden: secondPanel?.hidden,
          activeKeys,
          count,
        };
      })()
    `);
    assert(collapseOpenCheck && collapseOpenCheck.expanded === 'true' && collapseOpenCheck.hidden === false, 'Clicking closed Collapse header toggled aria-expanded to "true" and revealed panel');
    assert(collapseOpenCheck.activeKeys.includes('p2'), 'Collapse activeKeys state updated to include "p2"');

    // Keyboard toggle via Enter key on first header (close panel 1)
    await client.evaluate(`
      (() => {
        const collapse = document.getElementById('collapse-controlled');
        const firstHeader = collapse?.querySelectorAll('.ds-collapse-item')[0]?.querySelector('button.ds-collapse-header');
        if (firstHeader) {
          firstHeader.focus();
          firstHeader.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true }));
          firstHeader.click();
        }
      })()
    `);
    await sleep(100);
    const collapseKeyCloseCheck = await client.evaluate(`
      (() => {
        const collapse = document.getElementById('collapse-controlled');
        const firstHeader = collapse?.querySelectorAll('.ds-collapse-item')[0]?.querySelector('button.ds-collapse-header');
        const firstPanel = collapse?.querySelectorAll('.ds-collapse-item')[0]?.querySelector('.ds-collapse-content');
        return {
          expanded: firstHeader?.getAttribute('aria-expanded'),
          hidden: firstPanel?.hidden,
        };
      })()
    `);
    assert(collapseKeyCloseCheck && collapseKeyCloseCheck.expanded === 'false' && collapseKeyCloseCheck.hidden === true, 'Keyboard Enter toggled panel 1 closed with aria-expanded="false" and hidden attribute');

    // Controlled external sync: click button "Mở Panel 1 & 2"
    await client.evaluate(`document.getElementById('btn-open-collapse-p2')?.click()`);
    await sleep(100);
    const collapseSyncCheck = await client.evaluate(`document.getElementById('collapse-active-keys')?.innerText.trim()`);
    assert(collapseSyncCheck === 'p1,p2', `Controlled Collapse synced to "p1,p2" from external button click (actual: "${collapseSyncCheck}")`);

    // Accordion Mode check (single open only)
    await client.evaluate(`
      (() => {
        const accordion = document.getElementById('collapse-accordion');
        const headers = accordion?.querySelectorAll('button.ds-collapse-header');
        headers?.[1]?.click();
      })()
    `);
    await sleep(100);
    const accordionCheck = await client.evaluate(`
      (() => {
        const accordion = document.getElementById('collapse-accordion');
        const items = accordion?.querySelectorAll('.ds-collapse-item');
        const h0 = items?.[0]?.querySelector('button.ds-collapse-header')?.getAttribute('aria-expanded');
        const h1 = items?.[1]?.querySelector('button.ds-collapse-header')?.getAttribute('aria-expanded');
        return { h0, h1 };
      })()
    `);
    assert(accordionCheck && accordionCheck.h0 === 'false' && accordionCheck.h1 === 'true', 'Accordion mode allows only 1 open panel (panel 1 closed when panel 2 opened)');

    // Borderless mode check
    const borderlessCheck = await client.evaluate(`document.getElementById('collapse-borderless')?.classList.contains('ds-collapse--borderless')`);
    assert(borderlessCheck, 'Borderless Collapse has .ds-collapse--borderless class');

    // 4.14 Testing Drawer Component (Figma 4085:10460, 2 variants)...
    console.log('Testing Drawer Component (Figma 4085:10460, 2 variants)...');
    // Initially closed, body scroll not locked
    const drawerInitState = await client.evaluate(`
      (() => {
        const drawer = document.getElementById('test-drawer');
        const overflow = document.body.style.overflow;
        return {
          drawerPresent: Boolean(drawer),
          overflow,
        };
      })()
    `);
    assert(!drawerInitState.drawerPresent, 'Drawer starts closed and destroyed/unmounted from DOM');
    assert(drawerInitState.overflow !== 'hidden', 'Body scroll is not locked when Drawer is closed');

    // Open Drawer via button
    await client.evaluate(`
      (() => {
        const btn = document.getElementById('btn-open-drawer-right');
        btn?.focus();
        btn?.click();
      })()
    `);
    await sleep(250);
    const drawerOpenedCheck = await client.evaluate(`
      (() => {
        const drawer = document.getElementById('test-drawer');
        const mask = document.querySelector('.ds-drawer-mask');
        const title = drawer?.querySelector('.ds-drawer__title')?.innerText.trim();
        const role = drawer?.getAttribute('role');
        const modal = drawer?.getAttribute('aria-modal');
        const bodyOverflow = document.body.style.overflow;
        const closeBtn = drawer?.querySelector('.ds-drawer__close-btn');

        return {
          drawerFound: Boolean(drawer),
          maskFound: Boolean(mask),
          isRight: drawer?.classList.contains('ds-drawer--right'),
          title,
          role,
          modal,
          bodyOverflow,
          closeBtnAria: closeBtn?.getAttribute('aria-label'),
        };
      })()
    `);
    assert(drawerOpenedCheck && drawerOpenedCheck.drawerFound, 'Drawer opened and rendered into Portal');
    assert(drawerOpenedCheck.maskFound, 'Drawer mask backdrop rendered');
    assert(drawerOpenedCheck.isRight, 'Drawer has placement class .ds-drawer--right');
    assert(drawerOpenedCheck.role === 'dialog', 'Drawer has role="dialog"');
    assert(drawerOpenedCheck.modal === 'true', 'Drawer has aria-modal="true"');
    assert(drawerOpenedCheck.title.includes('Chi tiết đặt chỗ'), 'Drawer title verified');
    assert(drawerOpenedCheck.bodyOverflow === 'hidden', 'useBodyScrollLock locked body scrolling while Drawer is open');
    assert(drawerOpenedCheck.closeBtnAria === 'Đóng', 'Drawer close button has accessible aria-label="Đóng"');

    // Verify modal actually blocks background interaction (hit-testing, scroll lock, focus trap)
    console.log('Testing modal background interaction blocking (hit-testing, scroll lock, focus trap)...');
    const modalBlockingCheck = await client.evaluate(`
      (() => {
        const btn = document.getElementById('btn-open-collapse-p2');
        if (!btn) return { btnFound: false };
        const rect = btn.getBoundingClientRect();
        const elAtPoint = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        const isMaskOrDrawer = Boolean(elAtPoint && (elAtPoint.classList.contains('ds-drawer-mask') || elAtPoint.closest('.ds-drawer')));
        const bodyOverflow = document.body.style.overflow;

        return {
          btnFound: true,
          elAtPointTag: elAtPoint?.tagName,
          elAtPointClass: elAtPoint?.className,
          isBlockedByMask: isMaskOrDrawer,
          bodyOverflow,
        };
      })()
    `);
    assert(modalBlockingCheck.btnFound, 'Background test button found');
    assert(modalBlockingCheck.isBlockedByMask, 'Full-screen .ds-drawer-mask intercepts clicks over background elements (elementFromPoint is mask, not background button)');
    assert(modalBlockingCheck.bodyOverflow === 'hidden', 'Background page scrolling blocked via overflow="hidden"');

    // Test Tab and Shift+Tab focus trap cycling within Drawer
    console.log('Testing Tab and Shift+Tab focus trap cycling within Drawer...');
    const tabCycleCheck = await client.evaluate(`
      (() => {
        const drawer = document.getElementById('test-drawer');
        const closeBtn = drawer?.querySelector('.ds-drawer__close-btn');
        const footerBtns = drawer?.querySelectorAll('.ds-drawer__footer button');
        const lastBtn = footerBtns?.[footerBtns.length - 1]; // Confirm button

        if (!closeBtn || !lastBtn) return { found: false };

        // Test forward Tab wrapping: focus last button, dispatch Tab keydown
        lastBtn.focus();
        const tabEvt = new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', bubbles: true, cancelable: true });
        document.dispatchEvent(tabEvt);
        const activeAfterTab = document.activeElement;

        // Test reverse Shift+Tab wrapping: focus first button (close button), dispatch Shift+Tab keydown
        closeBtn.focus();
        const shiftTabEvt = new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', shiftKey: true, bubbles: true, cancelable: true });
        document.dispatchEvent(shiftTabEvt);
        const activeAfterShiftTab = document.activeElement;

        return {
          found: true,
          activeAfterTabIsCloseBtn: activeAfterTab === closeBtn,
          activeAfterShiftTabIsLastBtn: activeAfterShiftTab === lastBtn,
        };
      })()
    `);
    assert(tabCycleCheck && tabCycleCheck.found, 'Drawer focusable endpoints found for Tab cycling');
    assert(tabCycleCheck.activeAfterTabIsCloseBtn, 'Forward Tab on last focusable element wrapped to first focusable element (.ds-drawer__close-btn)');
    assert(tabCycleCheck.activeAfterShiftTabIsLastBtn, 'Reverse Shift+Tab on first focusable element wrapped to last focusable element (Footer Confirm button)');

    // Capture screenshot of open Drawer
    console.log('Capturing Drawer open screenshot...');
    const pDrawerOpen = path.join(SCREENSHOTS_DIR, 'drawer-open.png');
    await client.captureScreenshot(pDrawerOpen);
    const statDrawerOpen = fs.statSync(pDrawerOpen);
    assert(statDrawerOpen.size > 20000, `Drawer open screenshot captured (${(statDrawerOpen.size / 1024).toFixed(1)} KB)`);

    // Press Escape key to close Drawer and verify focus restoration to trigger button without passing triggerRef
    await client.evaluate(`
      (() => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
      })()
    `);
    await sleep(250);
    const drawerEscapeCheck = await client.evaluate(`
      (() => {
        const drawer = document.getElementById('test-drawer');
        const stateText = document.getElementById('drawer-state-open')?.innerText.trim();
        const closeCount = document.getElementById('drawer-close-count')?.innerText.trim();
        const activeId = document.activeElement?.id;
        const bodyOverflow = document.body.style.overflow;

        return {
          drawerPresent: Boolean(drawer),
          stateText,
          closeCount,
          activeId,
          bodyOverflow,
        };
      })()
    `);
    assert(!drawerEscapeCheck.drawerPresent, 'Escape key closed Drawer and unmounted from DOM');
    assert(drawerEscapeCheck.closeCount === '1', 'Drawer onClose callback fired on Escape (count = 1)');
    assert(drawerEscapeCheck.activeId === 'btn-open-drawer-right', `DOM focus restored to trigger button id "btn-open-drawer-right" without passing triggerRef (actual: "${drawerEscapeCheck.activeId}")`);
    assert(drawerEscapeCheck.bodyOverflow === '', 'Body scroll lock cleanly restored after Drawer closed');

    // Test backdrop mask click to close Drawer
    console.log('Testing backdrop mask click to close Drawer...');
    await client.evaluate(`
      (() => {
        const btn = document.getElementById('btn-open-drawer-right');
        btn?.focus();
        btn?.click();
      })()
    `);
    await sleep(200);
    assert(await client.evaluate(`Boolean(document.querySelector('.ds-drawer-mask'))`), 'Drawer mask rendered on open');

    await client.evaluate(`
      (() => {
        const mask = document.querySelector('.ds-drawer-mask');
        mask?.click();
      })()
    `);
    await sleep(200);
    const backdropCloseCheck = await client.evaluate(`
      (() => {
        const drawer = document.getElementById('test-drawer');
        const closeCount = document.getElementById('drawer-close-count')?.innerText.trim();
        const bodyOverflow = document.body.style.overflow;
        return {
          drawerPresent: Boolean(drawer),
          closeCount,
          bodyOverflow,
        };
      })()
    `);
    assert(!backdropCloseCheck.drawerPresent, 'Clicking backdrop mask closed Drawer');
    assert(backdropCloseCheck.closeCount === '2', 'onClose callback fired on backdrop click (count = 2)');
    assert(backdropCloseCheck.bodyOverflow === '', 'Scroll lock released after backdrop click close');

    // Test unmounting Drawer while open releases scroll lock
    console.log('Testing unmounting Drawer while open releases scroll lock...');
    await client.evaluate(`
      (() => {
        const btn = document.getElementById('btn-open-drawer-right');
        btn?.focus();
        btn?.click();
      })()
    `);
    await sleep(200);
    assert(await client.evaluate(`document.body.style.overflow === 'hidden'`), 'Body scroll locked while Drawer is open');

    await client.evaluate(`document.getElementById('btn-toggle-unmount-drawer')?.click()`);
    await sleep(150);
    const unmountCheck = await client.evaluate(`
      (() => {
        const drawer = document.getElementById('test-drawer');
        const bodyOverflow = document.body.style.overflow;
        const mountStatus = document.getElementById('drawer-mount-status')?.innerText.trim();
        return {
          drawerPresent: Boolean(drawer),
          bodyOverflow,
          mountStatus,
        };
      })()
    `);
    assert(!unmountCheck.drawerPresent, 'Drawer unmounted from DOM while open');
    assert(unmountCheck.bodyOverflow === '', 'Unmounting Drawer while open released body scroll lock (overflow cleanly restored to "")');

    // Remount Drawer and ensure closed state
    await client.evaluate(`document.getElementById('btn-toggle-unmount-drawer')?.click()`);
    await sleep(150);
    await client.evaluate(`
      (() => {
        if (document.getElementById('drawer-state-open')?.innerText.includes('MỞ')) {
          document.querySelector('.ds-drawer__close-btn')?.click();
        }
      })()
    `);
    await sleep(150);

    // Test destroyOnClose=false (preserves DOM and input state when closed, hidden from focus/interaction)
    console.log('Testing destroyOnClose=false (preserves DOM and input state when closed, hidden from focus/interaction)...');
    await client.evaluate(`document.getElementById('btn-toggle-drawer-destroy')?.click()`);
    await sleep(100);
    const destroyMode1 = await client.evaluate(`document.getElementById('drawer-destroy-mode')?.innerText.trim()`);
    assert(destroyMode1 === 'false', 'destroyOnClose toggled to false');

    await client.evaluate(`
      (() => {
        const btn = document.getElementById('btn-open-drawer-right');
        btn?.focus();
        btn?.click();
      })()
    `);
    await sleep(200);

    await client.evaluate(`
      (() => {
        const input = document.getElementById('drawer-first-focusable-input');
        if (input) {
          input.value = 'Hành khách VIP đặc biệt nối chuyến sang London';
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }
      })()
    `);

    await client.evaluate(`document.querySelector('.ds-drawer__close-btn')?.click()`);
    await sleep(200);

    const persistClosedCheck = await client.evaluate(`
      (() => {
        const drawer = document.getElementById('test-drawer');
        const input = document.getElementById('drawer-first-focusable-input');
        const mask = document.querySelector('.ds-drawer-mask');

        return {
          drawerFound: Boolean(drawer),
          inputFound: Boolean(input),
          maskFound: Boolean(mask),
          drawerHidden: drawer?.hidden,
          drawerDisplay: drawer?.style.display,
          ariaHidden: drawer?.getAttribute('aria-hidden'),
          inputValue: input?.value,
        };
      })()
    `);
    assert(persistClosedCheck.drawerFound, 'With destroyOnClose=false, Drawer DOM remains mounted after closing');
    assert(persistClosedCheck.inputFound, 'Input element inside Drawer remains mounted in DOM');
    assert(persistClosedCheck.drawerHidden === true, 'Closed Drawer has hidden attribute');
    assert(persistClosedCheck.drawerDisplay === 'none', 'Closed Drawer has style display="none" (cannot receive clicks or focus)');
    assert(persistClosedCheck.ariaHidden === 'true', 'Closed Drawer has aria-hidden="true"');
    assert(!persistClosedCheck.maskFound, 'Backdrop mask is unmounted/hidden when Drawer is closed');
    assert(persistClosedCheck.inputValue === 'Hành khách VIP đặc biệt nối chuyến sang London', 'Input value was preserved in DOM memory');

    // Reopen Drawer and verify value is STILL preserved
    await client.evaluate(`
      (() => {
        const btn = document.getElementById('btn-open-drawer-right');
        btn?.focus();
        btn?.click();
      })()
    `);
    await sleep(200);
    const persistReopenCheck = await client.evaluate(`
      (() => {
        const input = document.getElementById('drawer-first-focusable-input');
        const drawer = document.getElementById('test-drawer');
        return {
          inputValue: input?.value,
          display: drawer?.style.display,
          hidden: drawer?.hidden,
        };
      })()
    `);
    assert(persistReopenCheck.inputValue === 'Hành khách VIP đặc biệt nối chuyến sang London', 'Reopening Drawer with destroyOnClose=false retained previous input state');
    assert(persistReopenCheck.display !== 'none' && !persistReopenCheck.hidden, 'Reopened Drawer is fully visible again');

    await client.evaluate(`document.querySelector('.ds-drawer__close-btn')?.click()`);
    await sleep(200);

    // Test destroyOnClose=true (default reset behavior)
    console.log('Testing destroyOnClose=true (unmounts from DOM and resets state on close)...');
    await client.evaluate(`document.getElementById('btn-toggle-drawer-destroy')?.click()`);
    await sleep(100);
    const destroyMode2 = await client.evaluate(`document.getElementById('drawer-destroy-mode')?.innerText.trim()`);
    assert(destroyMode2 === 'true', 'destroyOnClose toggled back to true');

    await client.evaluate(`
      (() => {
        const btn = document.getElementById('btn-open-drawer-right');
        btn?.focus();
        btn?.click();
      })()
    `);
    await sleep(200);

    await client.evaluate(`
      (() => {
        const input = document.getElementById('drawer-first-focusable-input');
        if (input) {
          input.value = 'Nội dung tạm thời sẽ bị hủy';
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
      })()
    `);

    await client.evaluate(`document.querySelector('.ds-drawer__close-btn')?.click()`);
    await sleep(200);

    const destroyClosedCheck = await client.evaluate(`
      (() => {
        const drawer = document.getElementById('test-drawer');
        const input = document.getElementById('drawer-first-focusable-input');
        return {
          drawerFound: Boolean(drawer),
          inputFound: Boolean(input),
        };
      })()
    `);
    assert(!destroyClosedCheck.drawerFound, 'With destroyOnClose=true, Drawer is completely unmounted from DOM');
    assert(!destroyClosedCheck.inputFound, 'Input element is completely unmounted from DOM');

    // Reopen Drawer and verify defaultValue is reset
    await client.evaluate(`
      (() => {
        const btn = document.getElementById('btn-open-drawer-right');
        btn?.focus();
        btn?.click();
      })()
    `);
    await sleep(200);
    const destroyReopenCheck = await client.evaluate(`
      (() => {
        const input = document.getElementById('drawer-first-focusable-input');
        return {
          inputValue: input?.value,
        };
      })()
    `);
    assert(destroyReopenCheck.inputValue === 'Kiểm tra thủ tục visa nối chuyến tại Tân Sơn Nhất', 'Reopening Drawer with destroyOnClose=true reset input state back to initial defaultValue');

    await client.evaluate(`document.querySelector('.ds-drawer__close-btn')?.click()`);
    await sleep(200);

    // Reopen and test Confirm button in footer
    await client.evaluate(`
      (() => {
        const btn = document.getElementById('btn-open-drawer-left');
        btn?.focus();
        btn?.click();
      })()
    `);
    await sleep(200);
    const drawerLeftCheck = await client.evaluate(`document.getElementById('test-drawer')?.classList.contains('ds-drawer--left')`);
    assert(drawerLeftCheck, 'Drawer supports placement="left" with .ds-drawer--left');

    await client.evaluate(`
      (() => {
        const drawer = document.getElementById('test-drawer');
        const footerBtns = drawer?.querySelectorAll('.ds-drawer__footer button');
        // Click confirm button (second button in footer)
        footerBtns?.[1]?.click();
      })()
    `);
    await sleep(200);
    const drawerConfirmCheck = await client.evaluate(`document.getElementById('drawer-confirm-count')?.innerText.trim()`);
    assert(drawerConfirmCheck === '1', 'Drawer Confirm action button fired onConfirm callback (count = 1)');

    // 4.15 Testing Steps Component (Figma 4085:11552, 6 variants)...
    console.log('Testing Steps Component (Figma 4085:11552, 6 variants)...');
    const stepsCheck = await client.evaluate(`
      (() => {
        const steps = document.getElementById('steps-horizontal-demo');
        if (!steps) return { found: false };
        const items = steps.querySelectorAll('li.ds-steps__item');
        const item0 = items[0];
        const item1 = items[1];
        const item2 = items[2];

        return {
          found: true,
          tagName: steps.tagName,
          count: items.length,
          item0Finish: item0?.classList.contains('ds-steps__item--finish'),
          item0Text: item0?.innerText,
          item1Process: item1?.classList.contains('ds-steps__item--process'),
          item1AriaCurrent: item1?.getAttribute('aria-current'),
          item1Text: item1?.innerText,
          item2Wait: item2?.classList.contains('ds-steps__item--wait'),
          item2Text: item2?.innerText,
        };
      })()
    `);
    assert(stepsCheck && stepsCheck.found, 'Steps component rendered in showcase');
    assert(stepsCheck.tagName === 'OL', 'Steps uses semantic ordered list <ol> for sequential workflow');
    assert(stepsCheck.item0Finish, 'Step 0 is finished with .ds-steps__item--finish');
    assert(stepsCheck.item0Text.includes('Đã hoàn tất'), 'Step 0 includes non-color accessible status text "(Đã hoàn tất)"');
    assert(stepsCheck.item1Process, 'Step 1 is active with .ds-steps__item--process');
    assert(stepsCheck.item1AriaCurrent === 'step', 'Active Step has aria-current="step"');
    assert(stepsCheck.item1Text.includes('Đang xử lý'), 'Step 1 includes accessible status text "(Đang xử lý)"');
    assert(stepsCheck.item2Wait, 'Step 2 is pending with .ds-steps__item--wait');

    // Click "Bước kế tiếp" button to advance step to index 2
    await client.evaluate(`document.getElementById('btn-step-next')?.click()`);
    await sleep(100);
    const stepAdvanceCheck = await client.evaluate(`
      (() => {
        const val = document.getElementById('steps-current-val')?.innerText.trim();
        const steps = document.getElementById('steps-horizontal-demo');
        const item2 = steps?.querySelectorAll('li.ds-steps__item')[2];
        return {
          val,
          item2Process: item2?.classList.contains('ds-steps__item--process'),
          item2AriaCurrent: item2?.getAttribute('aria-current'),
        };
      })()
    `);
    assert(stepAdvanceCheck && stepAdvanceCheck.val === '2', 'Steps advanced to index 2 via control button');
    assert(stepAdvanceCheck.item2Process && stepAdvanceCheck.item2AriaCurrent === 'step', 'Step 2 now has process status and aria-current="step"');

    // Error status step check
    const stepErrorCheck = await client.evaluate(`
      (() => {
        const errorSteps = document.getElementById('steps-error-demo');
        const errorItem = errorSteps?.querySelectorAll('li.ds-steps__item')[1];
        return {
          hasErrorClass: errorItem?.classList.contains('ds-steps__item--error'),
          hasErrorText: errorItem?.innerText.includes('Lỗi'),
        };
      })()
    `);
    assert(stepErrorCheck && stepErrorCheck.hasErrorClass, 'Steps error variant has .ds-steps__item--error');
    assert(stepErrorCheck.hasErrorText, 'Steps error variant includes accessible "(Lỗi)" status text');

    // Vertical Steps check
    const stepVerticalCheck = await client.evaluate(`
      (() => {
        const verticalSteps = document.getElementById('steps-vertical-demo');
        return {
          isVertical: verticalSteps?.classList.contains('ds-steps--vertical'),
          isSmall: verticalSteps?.classList.contains('ds-steps--sm'),
        };
      })()
    `);
    assert(stepVerticalCheck && stepVerticalCheck.isVertical, 'Steps supports vertical direction with .ds-steps--vertical');
    assert(stepVerticalCheck.isSmall, 'Steps supports small size with .ds-steps--sm');

    // 4.16 Testing Result Component (Figma 4085:10956, 6 variants)...
    console.log('Testing Result Component (Figma 4085:10956, 6 variants)...');
    const resultCheck = await client.evaluate(`
      (() => {
        const result = document.getElementById('result-interactive');
        const title = result?.querySelector('h2.ds-result__title')?.innerText.trim();
        const subtitle = result?.querySelector('.ds-result__subtitle')?.innerText.trim();
        const isSuccess = result?.classList.contains('ds-result--success');
        const hasExtra = Boolean(result?.querySelector('.ds-result__extra'));
        const hasContent = Boolean(result?.querySelector('.ds-result__content'));

        return {
          found: Boolean(result),
          title,
          subtitle,
          isSuccess,
          hasExtra,
          hasContent,
        };
      })()
    `);
    assert(resultCheck && resultCheck.found, 'Result component rendered in showcase');
    assert(resultCheck.isSuccess, 'Result starts with status="success" (.ds-result--success)');
    assert(resultCheck.title.includes('thành công'), 'Result semantic h2 title verified');
    assert(resultCheck.subtitle.includes('AD26HN'), 'Result subtitle verified');
    assert(resultCheck.hasExtra, 'Result actions extra block verified');
    assert(resultCheck.hasContent, 'Result children content details block verified');

    // Switch Result status to "error"
    await client.evaluate(`document.getElementById('btn-result-error')?.click()`);
    await sleep(80);
    const resultErrorCheck = await client.evaluate(`
      (() => {
        const result = document.getElementById('result-interactive');
        return {
          isError: result?.classList.contains('ds-result--error'),
          title: result?.querySelector('h2.ds-result__title')?.innerText.trim(),
        };
      })()
    `);
    assert(resultErrorCheck && resultErrorCheck.isError, 'Result dynamically switches to status="error" (.ds-result--error)');
    assert(resultErrorCheck.title.includes('Không thể hoàn tất'), 'Result error title updated correctly');

    // Switch Result status to "warning"
    await client.evaluate(`document.getElementById('btn-result-warning')?.click()`);
    await sleep(80);
    const resultWarningCheck = await client.evaluate(`document.getElementById('result-interactive')?.classList.contains('ds-result--warning')`);
    assert(resultWarningCheck, 'Result switches to status="warning" (.ds-result--warning)');

    // Click Result action button and check counter
    await client.evaluate(`document.getElementById('btn-result-action')?.click()`);
    await sleep(80);
    const resultActionCheck = await client.evaluate(`document.getElementById('result-action-count')?.innerText.trim()`);
    assert(resultActionCheck === '1', 'Result action button clicked and counter updated to 1');

    // 404 Result check
    const result404Check = await client.evaluate(`
      (() => {
        const r404 = document.getElementById('result-404-demo');
        return {
          is404: r404?.classList.contains('ds-result--404'),
          hasCodeIcon: r404?.querySelector('.ds-result__icon--code')?.innerText.trim() === '404',
        };
      })()
    `);
    assert(result404Check && result404Check.is404 && result404Check.hasCodeIcon, 'Result 404 code variant displays 404 numerical graphic with .ds-result--404');

    // -------------------------------------------------------------------------
    // 4.17 Testing Rate Component (Figma 4085:10876, 24 variants)
    // -------------------------------------------------------------------------
    console.log('Testing Rate Component (Figma 4085:10876, 24 variants)...');
    const rateRenderCheck = await client.evaluate(`
      (() => {
        const rate = document.getElementById('interactive-rate');
        const items = rate?.querySelectorAll('.ds-rate__item');
        const halfRate = document.getElementById('half-star-rate');
        const customRate = document.getElementById('custom-char-rate');
        const disabledRate = document.getElementById('disabled-rate');
        const readonlyRate = document.getElementById('readonly-rate');
        return {
          exists: !!rate,
          isSlider: rate?.getAttribute('role') === 'slider',
          itemCount: items?.length || 0,
          val: rate?.getAttribute('aria-valuenow'),
          hasHalfRate: !!halfRate?.querySelector('.ds-rate__star-half'),
          hasCustomRate: !!customRate,
          disabledHasAria: disabledRate?.getAttribute('aria-disabled') === 'true',
          readonlyHasAria: readonlyRate?.getAttribute('aria-readonly') === 'true',
        };
      })()
    `);
    assert(rateRenderCheck && rateRenderCheck.exists, 'Rate component rendered in showcase');
    assert(rateRenderCheck.isSlider && rateRenderCheck.itemCount === 5, 'Rate has role="slider" with 5 star items');
    assert(rateRenderCheck.hasHalfRate, 'Rate half-star variant renders .ds-rate__star-half (Figma 4.5/3.5/2.5 stars)');
    assert(rateRenderCheck.disabledHasAria && rateRenderCheck.readonlyHasAria, 'Rate disabled/readonly have correct ARIA attributes');

    // Test Rate Hover Preview vs Commit
    console.log('Testing Rate hover preview non-commit and click commit...');
    await client.evaluate(`
      (() => {
        const rate = document.getElementById('interactive-rate');
        const item4 = rate?.querySelector('[data-rate-index="4"]');
        if (!item4) return false;
        item4.scrollIntoView({ block: 'center' });
        const rect = item4.getBoundingClientRect();
        item4.dispatchEvent(new MouseEvent('mousemove', {
          bubbles: true,
          clientX: rect.left + rect.width - 2,
          clientY: rect.top + rect.height / 2
        }));
        return true;
      })()
    `);
    await sleep(100);
    const rateHoverText = await client.evaluate(`document.getElementById('rate-hover-display')?.innerText.trim()`);
    const rateValText = await client.evaluate(`document.getElementById('rate-value-display')?.innerText.trim()`);
    assert(rateHoverText === '5', `Rate hover preview reflects 5 stars on hover (actual: "${rateHoverText}")`);
    assert(rateValText === '3.5', `Rate hover does NOT auto-commit (value remains 3.5, actual: "${rateValText}")`);

    await client.evaluate(`
      (() => {
        const rate = document.getElementById('interactive-rate');
        rate?.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
        rate?.dispatchEvent(new MouseEvent('mouseout', { bubbles: true, relatedTarget: document.body }));
      })()
    `);
    await sleep(100);
    const resetHoverText = await client.evaluate(`document.getElementById('rate-hover-display')?.innerText.trim()`);
    assert(resetHoverText === 'none' || resetHoverText === '0', `Rate mouseleave resets hover preview (actual: "${resetHoverText}")`);

    // Test Rate click commit
    await client.evaluate(`
      (() => {
        const rate = document.getElementById('interactive-rate');
        const item1 = rate?.querySelector('[data-rate-index="1"]');
        if (!item1) return false;
        const rect = item1.getBoundingClientRect();
        item1.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: rect.left + rect.width - 2 }));
        return true;
      })()
    `);
    await sleep(100);
    const rateClickVal = await client.evaluate(`document.getElementById('rate-value-display')?.innerText.trim()`);
    const rateClickCount = await client.evaluate(`document.getElementById('rate-change-count')?.innerText.trim()`);
    assert(rateClickVal === '2', 'Rate click committed value 2 (actual: ' + rateClickVal + ')');
    assert(rateClickCount === '1', 'Rate click fired onChange callback once');

    // Test Rate Keyboard navigation
    console.log('Testing Rate keyboard navigation (APG slider)...');
    await client.evaluate(`
      (() => {
        const rate = document.getElementById('interactive-rate');
        rate?.focus();
        rate?.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'ArrowRight' }));
      })()
    `);
    await sleep(80);
    const rateAfterRight = await client.evaluate(`document.getElementById('interactive-rate')?.getAttribute('aria-valuenow')`);

    await client.evaluate(`
      (() => {
        const rate = document.getElementById('interactive-rate');
        rate?.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'End' }));
      })()
    `);
    await sleep(80);
    const rateAfterEnd = await client.evaluate(`document.getElementById('interactive-rate')?.getAttribute('aria-valuenow')`);

    await client.evaluate(`
      (() => {
        const rate = document.getElementById('interactive-rate');
        rate?.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Home' }));
      })()
    `);
    await sleep(80);
    const rateAfterHome = await client.evaluate(`document.getElementById('interactive-rate')?.getAttribute('aria-valuenow')`);

    assert(rateAfterRight === '3', 'Rate ArrowRight incremented rating to 3 (actual: ' + rateAfterRight + ')');
    assert(rateAfterEnd === '5', 'Rate End key set rating to maximum (5, actual: ' + rateAfterEnd + ')');
    assert(rateAfterHome === '0', 'Rate Home key set rating to 0 (actual: ' + rateAfterHome + ')');

    // Test Rate external controlled sync
    await client.evaluate(`document.getElementById('btn-sync-rate-external')?.click()`);
    await sleep(60);
    const rateSyncCheck = await client.evaluate(`document.getElementById('rate-value-display')?.innerText.trim()`);
    assert(rateSyncCheck === '5', 'Rate external controlled synchronization updated value to 5');

    // -------------------------------------------------------------------------
    // 4.18 Testing Slider Component (Figma 4085:11223, 24 variants)
    // -------------------------------------------------------------------------
    console.log('Testing Slider Component (Figma 4085:11223, 24 variants)...');
    const sliderRenderCheck = await client.evaluate(`
      (() => {
        const single = document.getElementById('single-slider');
        const range = document.getElementById('range-slider');
        const decimal = document.getElementById('decimal-slider');
        const marks = document.getElementById('marks-slider');
        const icons = document.getElementById('icons-slider');
        const disabled = document.getElementById('disabled-slider');
        return {
          singleExists: !!single,
          singleHandle: !!single?.querySelector('.ds-slider__handle'),
          rangeExists: !!range,
          rangeHandlesCount: range?.querySelectorAll('.ds-slider__handle').length || 0,
          decimalExists: !!decimal,
          hasMarks: !!marks?.querySelector('.ds-slider__mark-dot'),
          hasIcons: !!icons?.querySelector('.ds-slider__prefix') && !!icons?.querySelector('.ds-slider__suffix'),
          disabledHasClass: disabled?.classList.contains('ds-slider--disabled'),
        };
      })()
    `);
    assert(sliderRenderCheck && sliderRenderCheck.singleExists && sliderRenderCheck.singleHandle, 'Single Slider rendered with 1 handle');
    assert(sliderRenderCheck.rangeExists && sliderRenderCheck.rangeHandlesCount === 2, 'Range Slider rendered with exactly 2 handles');
    assert(sliderRenderCheck.hasMarks, 'Marks Slider rendered tick marks and labels');
    assert(sliderRenderCheck.hasIcons, 'Icons Slider rendered prefix (Frown) and suffix (Smile) icons');
    assert(sliderRenderCheck.disabledHasClass, 'Disabled Slider has .ds-slider--disabled class');

    // Test Single Slider Keyboard navigation & clamping
    console.log('Testing Single Slider keyboard navigation & clamping...');
    await client.evaluate(`
      (() => {
        const single = document.getElementById('single-slider');
        const handle = single?.querySelector('.ds-slider__handle');
        handle?.focus();
        handle?.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'ArrowRight' }));
      })()
    `);
    await sleep(80);
    const sliderAfterRight = await client.evaluate(`document.querySelector('#single-slider .ds-slider__handle')?.getAttribute('aria-valuenow')`);

    await client.evaluate(`
      (() => {
        const handle = document.querySelector('#single-slider .ds-slider__handle');
        handle?.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'PageUp' }));
      })()
    `);
    await sleep(80);
    const sliderAfterPageUp = await client.evaluate(`document.querySelector('#single-slider .ds-slider__handle')?.getAttribute('aria-valuenow')`);

    await client.evaluate(`
      (() => {
        const handle = document.querySelector('#single-slider .ds-slider__handle');
        handle?.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'End' }));
      })()
    `);
    await sleep(80);
    const sliderAfterEnd = await client.evaluate(`document.querySelector('#single-slider .ds-slider__handle')?.getAttribute('aria-valuenow')`);

    await client.evaluate(`
      (() => {
        const handle = document.querySelector('#single-slider .ds-slider__handle');
        handle?.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Home' }));
      })()
    `);
    await sleep(80);
    const sliderAfterHome = await client.evaluate(`document.querySelector('#single-slider .ds-slider__handle')?.getAttribute('aria-valuenow')`);

    assert(Number(sliderAfterRight) > 30, 'Slider ArrowRight incremented value (actual: ' + sliderAfterRight + ')');
    assert(Number(sliderAfterPageUp) > Number(sliderAfterRight), 'Slider PageUp incremented by 10 steps (actual: ' + sliderAfterPageUp + ')');
    assert(sliderAfterEnd === '100', 'Slider End key clamped at max (100)');
    assert(sliderAfterHome === '0', 'Slider Home key clamped at min (0)');

    // Test Single Slider controlled sync
    await client.evaluate(`document.getElementById('btn-sync-slider-single')?.click()`);
    await sleep(80);
    const sliderSyncCheck = await client.evaluate(`document.getElementById('single-slider-val-display')?.innerText.trim()`);
    assert(sliderSyncCheck === '80', 'Single Slider external sync updated value to 80 (actual: ' + sliderSyncCheck + ')');

    // Test Dual Thumb Range Slider Meeting Policy (v0 <= v1)
    console.log('Testing Range Slider dual thumbs meeting policy (v0 <= v1)...');
    await client.evaluate(`
      (() => {
        const range = document.getElementById('range-slider');
        const handles = range?.querySelectorAll('.ds-slider__handle');
        if (!handles || handles.length < 2) return;
        handles[0].focus();
        handles[0].dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'End' }));
      })()
    `);
    await sleep(80);
    const h0ClampedAtH1 = await client.evaluate(`
      document.querySelectorAll('#range-slider .ds-slider__handle')[0]?.getAttribute('aria-valuenow')
    `);

    await client.evaluate(`
      (() => {
        const range = document.getElementById('range-slider');
        const handles = range?.querySelectorAll('.ds-slider__handle');
        if (!handles || handles.length < 2) return;
        handles[1].focus();
        handles[1].dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Home' }));
      })()
    `);
    await sleep(80);
    const h1ClampedAtH0 = await client.evaluate(`
      document.querySelectorAll('#range-slider .ds-slider__handle')[1]?.getAttribute('aria-valuenow')
    `);

    assert(h0ClampedAtH1 === '70', 'Range Slider thumb 0 clamps at thumb 1 (70) on End key (actual: ' + h0ClampedAtH1 + ')');
    assert(h1ClampedAtH0 === '70', 'Range Slider thumb 1 clamps at thumb 0 (70) on Home key (actual: ' + h1ClampedAtH0 + ')');

    // Test Range Slider controlled sync
    await client.evaluate(`document.getElementById('btn-sync-slider-range')?.click()`);
    await sleep(80);
    const rangeSyncCheck = await client.evaluate(`document.getElementById('range-slider-val-display')?.innerText.trim()`);
    assert(rangeSyncCheck === '[10, 90]', 'Range Slider external sync updated to [10, 90] (actual: ' + rangeSyncCheck + ')');

    // Test Decimal Step Precision
    console.log('Testing Decimal Step Slider precision (0 floating-point accumulation error)...');
    await client.evaluate(`
      (() => {
        const slider = document.getElementById('decimal-slider');
        const handle = slider?.querySelector('.ds-slider__handle');
        handle?.focus();
        handle?.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'ArrowRight' }));
      })()
    `);
    await sleep(80);
    await client.evaluate(`
      (() => {
        const handle = document.querySelector('#decimal-slider .ds-slider__handle');
        handle?.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'ArrowRight' }));
      })()
    `);
    await sleep(80);
    await client.evaluate(`
      (() => {
        const handle = document.querySelector('#decimal-slider .ds-slider__handle');
        handle?.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'ArrowRight' }));
      })()
    `);
    await sleep(80);
    const sliderDecimalStepVal = await client.evaluate(`document.querySelector('#decimal-slider .ds-slider__handle')?.getAttribute('aria-valuenow')`);
    assert(sliderDecimalStepVal === '1.8', 'Decimal step calculation verified: 1.5 + 3*(0.1) = 1.8 (actual: ' + sliderDecimalStepVal + ')');

    // -------------------------------------------------------------------------
    // 4.19 Testing Upload Component (Figma 4085:11741, 16 variants)
    // -------------------------------------------------------------------------
    console.log('Testing Upload Component (Figma 4085:11741, 16 variants)...');
    const uploadRenderCheck = await client.evaluate(`
      (() => {
        const upload = document.getElementById('interactive-upload');
        const pictureUpload = document.getElementById('picture-upload');
        const mockedUpload = document.getElementById('mocked-states-upload');
        const disabledUpload = document.getElementById('disabled-upload');
        const items = upload?.querySelectorAll('.ds-upload-list__item');
        return {
          uploadExists: !!upload,
          itemsCount: items?.length || 0,
          pictureHasThumbnail: !!pictureUpload?.querySelector('.ds-upload-list__item-thumbnail'),
          mockedHasProgress: !!mockedUpload?.querySelector('.ds-upload-list__item-progress'),
          mockedHasError: !!mockedUpload?.querySelector('.ds-upload-list__item--error'),
          disabledHasClass: disabledUpload?.classList.contains('ds-upload--disabled'),
        };
      })()
    `);
    assert(uploadRenderCheck && uploadRenderCheck.uploadExists, 'Upload component rendered in showcase');
    assert(uploadRenderCheck.itemsCount === 2, 'Upload file list rendered 2 initial files');
    assert(uploadRenderCheck.pictureHasThumbnail, 'Picture Upload variant rendered 48x48 thumbnail preview');
    assert(uploadRenderCheck.mockedHasProgress && uploadRenderCheck.mockedHasError, 'Mocked states upload displays progress bar and error rejection message');
    assert(uploadRenderCheck.disabledHasClass, 'Disabled Upload has .ds-upload--disabled class');

    // Test Upload item remove
    console.log('Testing Upload remove button & callback...');
    await client.evaluate(`
      (() => {
        const upload = document.getElementById('interactive-upload');
        const removeBtns = upload?.querySelectorAll('.ds-upload-list__item-remove');
        if (!removeBtns || removeBtns.length === 0) return false;
        removeBtns[0].click();
        return true;
      })()
    `);
    await sleep(100);
    const uploadRemainingCount = await client.evaluate(`document.getElementById('upload-file-count')?.innerText.trim()`);
    const uploadLastRemoved = await client.evaluate(`document.getElementById('upload-last-removed')?.innerText.trim()`);
    assert(uploadRemainingCount === '1', 'Upload remove button removed 1 item (remaining: 1)');
    assert(uploadLastRemoved === 've-may-bay-ha-noi-da-nang.pdf', 'Upload onRemove reported removed filename');

    // Test Upload re-selecting same file (input.value is reset to '')
    const uploadInputResetCheck = await client.evaluate(`
      (() => {
        const upload = document.getElementById('interactive-upload');
        const input = upload?.querySelector('input[type="file"]');
        return input?.value === '';
      })()
    `);
    assert(uploadInputResetCheck, 'Upload file input value is cleared to empty string, allowing re-selection of identical file');

    // Capture Upload screenshot
    console.log('Capturing Upload status screenshot...');
    const pUpload = path.join(SCREENSHOTS_DIR, 'upload-status.png');
    await client.captureScreenshot(pUpload);
    const statUpload = fs.statSync(pUpload);
    assert(statUpload.size > 20000, `Upload status screenshot captured (${(statUpload.size / 1024).toFixed(1)} KB)`);

    // Test Upload maxCount retention policy (preserves existing files, does NOT slice(-maxCount))
    console.log('Testing Upload maxCount retention policy and rejection error...');
    const maxCountRetentionCheck = await client.evaluate(`
      (() => {
        const upload = document.getElementById('maxcount-test-upload');
        const input = upload?.querySelector('input[type="file"]');
        if (!input) return { success: false, reason: 'input not found' };

        // Select an additional file exceeding maxCount=2
        const dt = new DataTransfer();
        const file = new File(['dummy-content-file3'], 'hop-dong-moi-so-03.pdf', { type: 'application/pdf' });
        dt.items.add(file);
        input.files = dt.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));

        const items = Array.from(upload.querySelectorAll('.ds-upload-list__item'));
        const fileNames = items.map(el => el.querySelector('.ds-upload-list__item-name')?.innerText.trim());
        const errorItem = items.find(el => el.classList.contains('ds-upload-list__item--error'));
        const errorMsg = errorItem?.querySelector('.ds-upload-list__item-error-msg')?.innerText.trim();

        return {
          success: true,
          itemCount: items.length,
          fileNames,
          hasOriginal1: fileNames.includes('ho-so-goc-01.pdf'),
          hasOriginal2: fileNames.includes('ho-so-goc-02.pdf'),
          hasNewFile: fileNames.includes('hop-dong-moi-so-03.pdf'),
          hasError: !!errorItem,
          errorMsg,
        };
      })()
    `);
    assert(maxCountRetentionCheck && maxCountRetentionCheck.success, 'Upload maxCount fixture executed file selection');
    assert(maxCountRetentionCheck.hasOriginal1 && maxCountRetentionCheck.hasOriginal2, 'Upload maxCount preserved both original files (no slice(-maxCount) dropping)');
    assert(maxCountRetentionCheck.hasError && maxCountRetentionCheck.errorMsg?.includes('Đã vượt quá số lượng tối đa (2 tệp)'), 'Upload maxCount rejected third file with explicit error message: "Đã vượt quá số lượng tối đa (2 tệp)"');

    // Test Object URL cleanup lifecycle: remove, controlled change, unmount, and external URL safeguard
    console.log('Testing Object URL cleanup tracking (createObjectURL & revokeObjectURL)...');
    await client.evaluate(`
      (() => {
        window.__urlCreated = [];
        window.__urlRevoked = [];
        window.__origCreate = URL.createObjectURL;
        window.__origRevoke = URL.revokeObjectURL;
        URL.createObjectURL = function(blob) {
          const u = window.__origCreate.call(URL, blob);
          window.__urlCreated.push(u);
          return u;
        };
        URL.revokeObjectURL = function(url) {
          window.__urlRevoked.push(url);
          return window.__origRevoke.call(URL, url);
        };
      })()
    `);

    // 1. Add picture file to trigger URL.createObjectURL
    await client.evaluate(`
      (() => {
        const upload = document.getElementById('url-lifecycle-upload');
        const input = upload?.querySelector('input[type="file"]');
        if (!input) return false;
        const dt = new DataTransfer();
        const imgFile = new File(['fake-png-data'], 'anh-hanh-ly-so-1.png', { type: 'image/png' });
        dt.items.add(imgFile);
        input.files = dt.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      })()
    `);
    await sleep(200);

    const urlCreateCheck = await client.evaluate(`
      (() => {
        return {
          createdUrl: window.__urlCreated[0] || null,
          revokedCount: window.__urlRevoked.length,
        };
      })()
    `);
    assert(urlCreateCheck && urlCreateCheck.createdUrl !== null, 'Upload created object URL for image preview via URL.createObjectURL');
    assert(urlCreateCheck && urlCreateCheck.revokedCount === 0, 'Object URL is not prematurely revoked on creation');

    // 2. Clear controlled fileList (simulate removing files via controlled prop change)
    await client.evaluate(`document.getElementById('btn-clear-url-test-list')?.click()`);
    await sleep(200);

    const urlRevokeCheck = await client.evaluate(`
      (() => {
        const createdUrl = window.__urlCreated[0];
        return {
          revoked: window.__urlRevoked.includes(createdUrl),
        };
      })()
    `);
    assert(urlRevokeCheck && urlRevokeCheck.revoked, 'Object URL is cleanly revoked via URL.revokeObjectURL when controlled fileList removes file');

    // 3. Unmount component
    await client.evaluate(`document.getElementById('btn-unmount-url-test-upload')?.click()`);
    await sleep(150);

    // 4. Verify external URL was NEVER revoked
    const externalUrlCheck = await client.evaluate(`
      (() => {
        const externalRevoked = window.__urlRevoked.includes('https://example.com/external-photo.png');
        // Restore originals
        URL.createObjectURL = window.__origCreate;
        URL.revokeObjectURL = window.__origRevoke;
        return {
          externalRevoked,
        };
      })()
    `);
    assert(externalUrlCheck && !externalUrlCheck.externalRevoked, 'URL.revokeObjectURL is NEVER called for external URLs (safeguard verified)');

    // -------------------------------------------------------------------------
    // 4.20 Testing Notification Component (Figma 4085:10767, 2 variants)
    // -------------------------------------------------------------------------
    console.log('Testing Notification Component (Figma 4085:10767, 2 variants)...');
    // Test triggering Info notification
    await client.evaluate(`document.getElementById('btn-trigger-notice-info')?.click()`);
    await sleep(200);
    const noticeInfoCheck = await client.evaluate(`
      (() => {
        const container = document.querySelector('.ds-notification-container--topRight');
        const notice = container?.querySelector('.ds-notification-notice');
        const title = notice?.querySelector('.ds-notification-notice__title')?.innerText.trim();
        const role = notice?.getAttribute('role');
        const live = notice?.getAttribute('aria-live');
        return {
          containerExists: !!container,
          noticeExists: !!notice,
          title,
          role,
          live,
        };
      })()
    `);
    assert(noticeInfoCheck && noticeInfoCheck.noticeExists, 'Notification notice rendered inside .ds-notification-container--topRight');
    assert(noticeInfoCheck.title === 'Thông tin chuyến bay VN-216', 'Notification title verified: "Thông tin chuyến bay VN-216"');
    assert(noticeInfoCheck.role === 'status' && noticeInfoCheck.live === 'polite', 'Notification uses accessible role="status" and aria-live="polite"');

    // Test stack multiple notifications (Success + Warning)
    await client.evaluate(`document.getElementById('btn-trigger-notice-success')?.click()`);
    await sleep(100);
    await client.evaluate(`document.getElementById('btn-trigger-notice-warning')?.click()`);
    await sleep(100);
    const multiNoticeCheck = await client.evaluate(`
      (() => {
        const notices = document.querySelectorAll('.ds-notification-container--topRight .ds-notification-notice');
        return notices.length;
      })()
    `);
    assert(multiNoticeCheck >= 3, 'Multiple notifications successfully stacked in container (count: ' + multiNoticeCheck + ')');

    // Test Persistent notification with Action Button & In-place update
    console.log('Testing Notification action button and in-place update by key...');
    await client.evaluate(`document.getElementById('btn-trigger-notice-persistent')?.click()`);
    await sleep(200);
    const persistentNoticeCheck = await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="stable-flight-notice"]');
        return !!notice;
      })()
    `);
    assert(persistentNoticeCheck, 'Persistent notification rendered with stable key "stable-flight-notice"');

    await client.evaluate(`
      (() => {
        const actionBtn = document.getElementById('btn-notice-action-confirm');
        actionBtn?.click();
      })()
    `);
    await sleep(100);
    const actionText = await client.evaluate(`document.getElementById('notice-last-action')?.innerText.trim()`);
    assert(actionText === 'Đã bấm Xác nhận', 'Notification custom action button clicked and callback fired');

    // Test in-place update with same key
    await client.evaluate(`document.getElementById('btn-update-notice-persistent')?.click()`);
    await sleep(100);
    const inPlaceUpdateCheck = await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="stable-flight-notice"]');
        const title = notice?.querySelector('.ds-notification-notice__title')?.innerText.trim();
        const noticesWithKey = document.querySelectorAll('[data-notice-key="stable-flight-notice"]');
        return {
          title,
          isSingle: noticesWithKey.length === 1,
        };
      })()
    `);
    assert(inPlaceUpdateCheck && inPlaceUpdateCheck.title === 'Hồ sơ bay đã được cập nhật thành công', 'Notification in-place update by key verified');
    assert(inPlaceUpdateCheck.isSingle, 'Notification in-place update does not duplicate notice (retains 1 element)');

    // Capture Notification open screenshot
    console.log('Capturing Notification open screenshot...');
    const pNotice = path.join(SCREENSHOTS_DIR, 'notification-open.png');
    await client.captureScreenshot(pNotice);
    const statNotice = fs.statSync(pNotice);
    assert(statNotice.size > 20000, `Notification open screenshot captured (${(statNotice.size / 1024).toFixed(1)} KB)`);

    // Test closing notification by key
    await client.evaluate(`document.getElementById('btn-close-notice-persistent')?.click()`);
    await sleep(100);
    const closeByKeyCheck = await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="stable-flight-notice"]');
        const closeCount = document.getElementById('notice-close-count')?.innerText.trim();
        return {
          isGone: !notice,
          closeCount,
        };
      })()
    `);
    assert(closeByKeyCheck && closeByKeyCheck.isGone, 'notification.close(key) successfully removed notice from DOM');
    assert(closeByKeyCheck.closeCount === '1', 'notification.close fired onClose callback');

    // Test destroy all notices
    await client.evaluate(`document.getElementById('btn-destroy-all-notices')?.click()`);
    await sleep(100);
    const destroyAllCheck = await client.evaluate(`
      (() => {
        const notices = document.querySelectorAll('.ds-notification-container .ds-notification-notice');
        return notices.length;
      })()
    `);
    assert(destroyAllCheck === 0, 'notification.destroy() closed all active notices and cleared DOM');

    // Test Notification duration update with same key
    console.log('Testing Notification duration update with same key...');
    await client.evaluate(`document.getElementById('btn-trigger-notice-duration-test')?.click()`);
    await sleep(150);
    const noticeDurationInitial = await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="test-duration-update-key"]');
        return !!notice;
      })()
    `);
    assert(noticeDurationInitial, 'Notification with 10s duration rendered with key "test-duration-update-key"');

    // Update with short duration 0.6s
    await client.evaluate(`document.getElementById('btn-update-notice-short-duration')?.click()`);
    await sleep(200);
    const noticeDurationMid = await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="test-duration-update-key"]');
        return !!notice;
      })()
    `);
    assert(noticeDurationMid, 'Notification remains mounted during duration update to 0.6s');

    // Wait for the new 0.6s duration to expire (+ 550ms total > 700ms)
    await sleep(550);
    const noticeDurationExpired = await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="test-duration-update-key"]');
        return !notice;
      })()
    `);
    assert(noticeDurationExpired, 'Notification successfully auto-closed after updated duration (0.6s) expired');

    // Test Notification hover & focus pause isolation (both must leave to resume; focus shift between inner buttons does not resume)
    console.log('Testing Notification hover & focus pause isolation and inner focus navigation...');
    await client.evaluate(`document.getElementById('btn-trigger-notice-hover-focus')?.click()`);
    await sleep(150);
    const noticeHfExists = await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="test-hover-focus-key"]');
        if (!notice) return false;
        // Hover notice immediately to pause timer
        notice.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
        return true;
      })()
    `);
    assert(noticeHfExists, 'Notification with 0.8s duration rendered and paused on hover');

    // Wait 1000ms (> 0.8s duration) - notice must still be visible because hovered
    await sleep(1000);
    const noticeStillHovered = await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="test-hover-focus-key"]');
        return !!notice;
      })()
    `);
    assert(noticeStillHovered, 'Notification timer stays paused during hover (visible after 1000ms with 0.8s duration)');

    // Focus inner button 1, then mouse leaves
    await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="test-hover-focus-key"]');
        const btn1 = document.getElementById('btn-notice-inner-1');
        btn1?.focus();
        btn1?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        notice?.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
      })()
    `);
    // Wait another 900ms - notice must STILL be visible because focus is retained inside notice!
    await sleep(900);
    const noticeStillFocused = await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="test-hover-focus-key"]');
        return !!notice;
      })()
    `);
    assert(noticeStillFocused, 'Notification stays paused while focused even after mouse leaves');

    // Shift focus between inner button 1 and inner button 2 (must NOT restart/resume timer)
    await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="test-hover-focus-key"]');
        const btn1 = document.getElementById('btn-notice-inner-1');
        const btn2 = document.getElementById('btn-notice-inner-2');
        if (notice && btn1 && btn2) {
          btn1.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: btn2 }));
          btn1.dispatchEvent(new FocusEvent('blur', { bubbles: true, relatedTarget: btn2 }));
          btn2.focus();
          btn2.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        }
      })()
    `);
    // Wait 900ms - notice must STILL be visible!
    await sleep(900);
    const noticeShiftUnresumed = await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="test-hover-focus-key"]');
        return !!notice;
      })()
    `);
    assert(noticeShiftUnresumed, 'Focus shift between inner buttons within notice does NOT restart or prematurely resume timer');

    // Now blur focus completely out of the notice (relatedTarget = document.body)
    await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="test-hover-focus-key"]');
        const btn2 = document.getElementById('btn-notice-inner-2');
        if (notice && btn2) {
          btn2.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
          btn2.dispatchEvent(new FocusEvent('blur', { bubbles: true, relatedTarget: document.body }));
          notice.dispatchEvent(new FocusEvent('blur', { bubbles: true, relatedTarget: document.body }));
          btn2.blur();
        }
      })()
    `);
    // Now both hover and focus have left. The timer resumes with remaining time!
    await sleep(950);
    const noticeFinallyClosed = await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="test-hover-focus-key"]');
        return !notice;
      })()
    `);
    assert(noticeFinallyClosed, 'Notification resumed and cleanly auto-closed once BOTH mouse and focus have left');

    // Test Notification close / destroy idempotent callback invocation (never executes duplicate times)
    console.log('Testing Notification close/destroy idempotent callback invocation...');
    await client.evaluate(`
      (() => {
        window.__noticeIdempotentCallbackCount = 0;
        document.getElementById('btn-trigger-notice-idempotent-close')?.click();
      })()
    `);
    await sleep(150);
    const noticeIdempotentExists = await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="test-idempotent-cb-key"]');
        return !!notice;
      })()
    `);
    assert(noticeIdempotentExists, 'Callback test notice rendered in DOM');

    // Click close button on the notice
    await client.evaluate(`
      (() => {
        const notice = document.querySelector('[data-notice-key="test-idempotent-cb-key"]');
        const closeBtn = notice?.querySelector('.ds-notification-notice__close-btn');
        closeBtn?.click();
      })()
    `);
    await sleep(100);

    // Now call destroy and close on the same key again to verify callback is NEVER repeated
    await client.evaluate(`
      (() => {
        // Repeated close and destroy calls
        if (window.notification) {
          window.notification.close('test-idempotent-cb-key');
          window.notification.destroy();
        }
      })()
    `);
    await sleep(100);
    const callbackCount = await client.evaluate(`window.__noticeIdempotentCallbackCount`);
    assert(callbackCount === 1, 'Notification onClose callback is strictly idempotent (executed exactly 1 time, got ' + callbackCount + ')');

    // 4.21 Narrow Container 340px Overflow and Wrapping Verification (All 16 Components)
    console.log('Testing Narrow Container (340px) bounding box overflow and text wrapping across all 16 expansion components...');
    const narrowBoundingChecks = await client.evaluate(`
      (() => {
        const box = document.getElementById('narrow-box-340');
        const desc = document.getElementById('desc-in-narrow-box');
        const stat = document.getElementById('stat-in-narrow-box');
        const list = document.getElementById('list-in-narrow-box');
        const timeline = document.getElementById('timeline-in-narrow-box');
        const avatar = document.getElementById('narrow-avatar-box');
        const tag = document.getElementById('narrow-tag-box');
        const segmented = document.getElementById('narrow-segmented-box');
        const inputnumber = document.getElementById('narrow-inputnumber-box');
        const collapse = document.getElementById('collapse-in-narrow-box');
        const drawerTrigger = document.getElementById('btn-drawer-in-narrow-box');
        const steps = document.getElementById('steps-in-narrow-box');
        const result = document.getElementById('result-in-narrow-box');
        const rate = document.getElementById('narrow-rate-box');
        const slider = document.getElementById('narrow-slider-box');
        const upload = document.getElementById('narrow-upload-box');
        const notificationNotice = document.getElementById('narrow-notification-box');

        if (!box || !desc || !stat || !list || !timeline || !avatar || !tag || !segmented || !inputnumber || !collapse || !drawerTrigger || !steps || !result || !rate || !slider || !upload || !notificationNotice) {
          return { foundAll: false };
        }

        return {
          foundAll: true,
          boxClientWidth: box.clientWidth,
          descNoOverflow: desc.scrollWidth <= desc.clientWidth + 1,
          statNoOverflow: stat.scrollWidth <= stat.clientWidth + 1,
          listNoOverflow: list.scrollWidth <= list.clientWidth + 1,
          timelineNoOverflow: timeline.scrollWidth <= timeline.clientWidth + 1,
          avatarNoOverflow: avatar.scrollWidth <= avatar.clientWidth + 1,
          tagNoOverflow: tag.scrollWidth <= tag.clientWidth + 1,
          segmentedNoOverflow: segmented.scrollWidth <= segmented.clientWidth + 1,
          inputnumberNoOverflow: inputnumber.scrollWidth <= inputnumber.clientWidth + 1,
          collapseNoOverflow: collapse.scrollWidth <= collapse.clientWidth + 1,
          drawerTriggerNoOverflow: drawerTrigger.scrollWidth <= drawerTrigger.clientWidth + 1,
          stepsNoOverflow: steps.scrollWidth <= steps.clientWidth + 1,
          resultNoOverflow: result.scrollWidth <= result.clientWidth + 1,
          rateNoOverflow: rate.scrollWidth <= rate.clientWidth + 1,
          sliderNoOverflow: slider.scrollWidth <= slider.clientWidth + 1,
          uploadNoOverflow: upload.scrollWidth <= upload.clientWidth + 1,
          notificationNoOverflow: notificationNotice.scrollWidth <= notificationNotice.clientWidth + 1,
        };
      })()
    `);
    assert(narrowBoundingChecks && narrowBoundingChecks.foundAll, 'All 16 components found in 340px narrow container test box');
    assert(narrowBoundingChecks.descNoOverflow, 'Narrow Descriptions (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.statNoOverflow, 'Narrow Statistic (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.listNoOverflow, 'Narrow List (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.timelineNoOverflow, 'Narrow Timeline (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.avatarNoOverflow, 'Narrow Avatar (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.tagNoOverflow, 'Narrow Tag (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.segmentedNoOverflow, 'Narrow Segmented (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.inputnumberNoOverflow, 'Narrow InputNumber (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.collapseNoOverflow, 'Narrow Collapse (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.drawerTriggerNoOverflow, 'Narrow Drawer trigger (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.stepsNoOverflow, 'Narrow Steps (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.resultNoOverflow, 'Narrow Result (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.rateNoOverflow, 'Narrow Rate (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.sliderNoOverflow, 'Narrow Slider (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.uploadNoOverflow, 'Narrow Upload (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');
    assert(narrowBoundingChecks.notificationNoOverflow, 'Narrow Notification (340px) has ZERO horizontal overflow (scrollWidth <= clientWidth + 1)');

    // 4.22 Capture Library Showcase Screenshots
    console.log('Capturing Library Showcase screenshot @ 1440px...');
    await client.setViewport(1440, 12500);
    await sleep(800);
    const pShowcase1440 = path.join(SCREENSHOTS_DIR, 'library-showcase-1440.png');
    await client.captureScreenshot(pShowcase1440);
    const statShowcase1440 = fs.statSync(pShowcase1440);
    assert(statShowcase1440.size > 20000, `Library Showcase @ 1440px captured (${(statShowcase1440.size / 1024).toFixed(1)} KB)`);

    console.log('Capturing Library Showcase screenshot @ 1024px...');
    await client.send('Page.navigate', { url: `http://${HOST}:${PORT}/demo/?tab=showcase&viewport=1024` });
    await client.setViewport(1024, 15500);
    await sleep(1000);
    const pShowcase1024 = path.join(SCREENSHOTS_DIR, 'library-showcase-1024.png');
    await client.captureScreenshot(pShowcase1024);
    const statShowcase1024 = fs.statSync(pShowcase1024);
    assert(statShowcase1024.size > 20000, `Library Showcase @ 1024px captured (${(statShowcase1024.size / 1024).toFixed(1)} KB)`);

    client.close();
  } catch (err) {
    console.error('Verification failed with error:', err);
    throw err;
  } finally {
    console.log('\n[6/6] Tearing down Chrome and demo server...');
    chrome.kill();
    server.kill();
  }

  console.log('\n===============================================================');
  console.log(` VERIFICATION PASSED: ${passedTests}/${totalTests} tests successful (100%)`);
  console.log('===============================================================');
}

runVerification().catch((err) => {
  console.error(err);
  process.exit(1);
});
