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
fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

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

    // Return to standard scenario for screenshot capture
    await client.send('Page.navigate', { url: `http://${HOST}:${PORT}/demo/?tab=booking&viewport=1440` });
    await sleep(1200);

    // Capture 1440px Screenshot
    console.log('Capturing Booking Screen @ 1440px...');
    await client.setViewport(1440, 960);
    await sleep(400);
    const pBooking1440 = path.join(SCREENSHOTS_DIR, 'booking-1440.png');
    await client.captureScreenshot(pBooking1440);

    // Capture 1024px Screenshot
    console.log('Capturing Booking Screen @ 1024px...');
    await client.evaluate('document.getElementById("btn-viewport-1024").click()');
    await client.setViewport(1024, 800);
    await sleep(400);
    const pBooking1024 = path.join(SCREENSHOTS_DIR, 'booking-1024.png');
    await client.captureScreenshot(pBooking1024);

    // -------------------------------------------------------------
    // PART 2: Screen 2 - Accounting & Invoicing
    // -------------------------------------------------------------
    console.log('\n[4/6] Testing Screen 2: Quản lý hóa đơn & kế toán...');
    await client.evaluate('document.getElementById("tab-accounting").click()');
    await client.evaluate('document.getElementById("btn-viewport-1440").click()');
    await client.setViewport(1440, 960);
    await sleep(600);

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

    // Capture 1440px Screenshot
    console.log('Capturing Accounting Screen @ 1440px...');
    const pAcct1440 = path.join(SCREENSHOTS_DIR, 'accounting-1440.png');
    await client.captureScreenshot(pAcct1440);

    // Capture 1024px Screenshot
    console.log('Capturing Accounting Screen @ 1024px...');
    await client.evaluate('document.getElementById("btn-viewport-1024").click()');
    await client.setViewport(1024, 800);
    await sleep(400);
    const pAcct1024 = path.join(SCREENSHOTS_DIR, 'accounting-1024.png');
    await client.captureScreenshot(pAcct1024);

    // -------------------------------------------------------------
    // PART 3: Comprehensive DatePicker Keyboard & ARIA Suite
    // -------------------------------------------------------------
    console.log('\n[5/6] Testing DatePicker Keyboard, Focus, Navigation & ARIA Suite...');
    await client.evaluate('document.getElementById("tab-datepicker").click()');
    await client.evaluate('document.getElementById("btn-viewport-1440").click()');
    await client.setViewport(1440, 960);
    await sleep(600);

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
