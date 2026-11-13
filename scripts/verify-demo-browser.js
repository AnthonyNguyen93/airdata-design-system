/**
 * Airdata Design System - Comprehensive Browser Verification Suite
 * Automates Google Chrome via Chrome DevTools Protocol (CDP):
 * - Screen 1: Booking & Ticketing (1440px and 1024px screenshots)
 * - Screen 2: Accounting & Invoicing (1440px and 1024px screenshots)
 * - Interactive DatePicker tests: popup mounting, single date selection, clear,
 *   leap year (2024 vs 2025), range selection, keyboard navigation & Escape focus restore.
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const PORT = 3847;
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

  close() {
    if (this.ws) this.ws.close();
  }
}

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function runVerification() {
  console.log('===============================================================');
  console.log(' AIRDATA DESIGN SYSTEM - BROWSER VERIFICATION SUITE');
  console.log('===============================================================');

  console.log('[1/6] Launching demo server on port ' + PORT + '...');
  const server = spawn('node', [path.join(__dirname, '..', 'demo', 'server.js')], { stdio: 'inherit' });
  await sleep(1000);

  console.log('[2/6] Launching headless Chrome with remote debugging on port ' + CHROME_PORT + '...');
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${CHROME_PORT}`,
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ]);
  await sleep(1200);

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

  try {
    const listRes = await fetch(`http://localhost:${CHROME_PORT}/json`);
    const pages = await listRes.json();
    const page = pages.find(p => p.type === 'page');
    if (!page) throw new Error('No Chrome target page found');

    const client = new CDPClient(page.webSocketDebuggerUrl);
    await client.connect();
    await client.send('Page.enable');
    await client.send('Runtime.enable');

    // -------------------------------------------------------------
    // PART 1: Screen 1 - Booking & Ticketing
    // -------------------------------------------------------------
    console.log('\n[3/6] Testing Screen 1: Quản lý đặt chỗ & vé máy bay...');
    await client.send('Page.navigate', { url: `http://localhost:${PORT}/demo/?tab=booking&viewport=1440` });
    await sleep(1500);

    // Verify title and header
    const title = await client.evaluate('document.title');
    assert(title.includes('Airdata Design System'), 'Page title matches Airdata Design System');

    const bookingHeading = await client.evaluate('document.querySelector("h1")?.innerText');
    assert(bookingHeading === 'Quản lý đặt chỗ & vé máy bay', 'Screen 1 heading verified');

    const bookingSubtitle = await client.evaluate('document.querySelector(".airdata-screen-canvas p")?.innerText');
    assert(bookingSubtitle.includes('Điều hành vé'), 'Screen 1 subtitle verified');

    // Verify filter row controls
    const searchInput = await client.evaluate('document.querySelector("input[placeholder*=\'mã vé\']") !== null');
    assert(searchInput, 'Search input rendered in Booking filter bar');

    const datePickerVal = await client.evaluate('document.querySelector(".ds-datepicker__value-text")?.innerText.trim()');
    assert(datePickerVal === '06/11/2026', 'Booking screen DatePicker initialized to scenario date 06/11/2026');

    // Verify action buttons
    const primaryBtn = await client.evaluate('Array.from(document.querySelectorAll("button")).some(b => b.innerText.includes("Tạo đặt chỗ"))');
    assert(primaryBtn, 'Primary action "Tạo đặt chỗ mới" rendered');

    // Verify summary line
    const summaryText = await client.evaluate('document.querySelector(".airdata-screen-summary")?.innerText');
    assert(summaryText.includes('đặt chỗ') && summaryText.includes('đã xuất vé'), 'Summary line rendered with booking metrics');

    // Verify DataTable rendered with 4 rows matching scenarios.json
    const bookingRows = await client.evaluate('document.querySelectorAll("tbody tr").length');
    assert(bookingRows === 4, 'Booking DataTable rendered 4 flight booking rows (matching scenarios.json)');

    // Verify Badges
    const badgeCount = await client.evaluate('document.querySelectorAll(".ds-badge").length');
    assert(badgeCount === 4, 'Status badges rendered in DataTable rows');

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

    const acctSubtitle = await client.evaluate('document.querySelector(".airdata-screen-canvas p")?.innerText');
    assert(acctSubtitle.includes('Công nợ khách hàng'), 'Screen 2 subtitle verified');

    const acctDatePickerVal = await client.evaluate('document.querySelector(".ds-datepicker__value-text")?.innerText.trim()');
    assert(acctDatePickerVal === '06/11/2026', 'Accounting screen DatePicker initialized to 06/11/2026');

    const acctPrimaryBtn = await client.evaluate('Array.from(document.querySelectorAll("button")).some(b => b.innerText.includes("Lập hóa đơn"))');
    assert(acctPrimaryBtn, 'Accounting primary action "Lập hóa đơn mới" rendered');

    const acctSummaryText = await client.evaluate('document.querySelector(".airdata-screen-summary")?.innerText');
    assert(acctSummaryText.includes('hóa đơn') && acctSummaryText.includes('đã thanh toán'), 'Accounting summary line verified');

    const acctRows = await client.evaluate('document.querySelectorAll("tbody tr").length');
    assert(acctRows === 4, 'Accounting DataTable rendered 4 invoice rows (matching scenarios.json)');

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
    // PART 3: DatePicker Interactive Showcase & Edge Cases
    // -------------------------------------------------------------
    console.log('\n[5/6] Testing DatePicker Interactive Showcase & Edge Cases...');
    await client.evaluate('document.getElementById("tab-datepicker").click()');
    await client.evaluate('document.getElementById("btn-viewport-1440").click()');
    await client.setViewport(1440, 960);
    await sleep(600);

    // Test 3.1: Open popover via trigger click
    console.log('Testing popover opening on single DatePicker...');
    const singleTriggerExists = await client.evaluate('document.getElementById("datepicker-single") !== null');
    assert(singleTriggerExists, 'Single DatePicker trigger element mounted with ID "datepicker-single"');

    // Click trigger to open popup
    await client.evaluate('document.getElementById("datepicker-single").click()');
    await sleep(300);

    const isExpanded = await client.evaluate('document.getElementById("datepicker-single")?.getAttribute("aria-expanded")');
    assert(isExpanded === 'true', 'DatePicker trigger aria-expanded is "true" when open');

    const popupExists = await client.evaluate('document.querySelector(".ds-datepicker__popup") !== null');
    assert(popupExists, 'Calendar popup element mounted and visible in DOM');

    const cellCount = await client.evaluate('document.querySelectorAll(".ds-datepicker__day").length');
    assert(cellCount === 42, 'Calendar popup renders full 42-day standard grid (6 rows x 7 days)');

    // Capture screenshot of open popover
    const pDatePickerOpen = path.join(SCREENSHOTS_DIR, 'datepicker-open.png');
    await client.captureScreenshot(pDatePickerOpen);

    // Test 3.2: Date selection (click day 15)
    console.log('Testing date selection...');
    const day15Clicked = await client.evaluate(`
      (() => {
        const cells = Array.from(document.querySelectorAll('.ds-datepicker__day'));
        const day15 = cells.find(c => c.innerText.trim() === '15' && !c.classList.contains('ds-datepicker__day--outside'));
        if (day15) {
          day15.click();
          return true;
        }
        return false;
      })()
    `);
    assert(day15Clicked, 'Clicked day 15 cell');
    await sleep(300);

    const updatedSingleVal = await client.evaluate('document.getElementById("datepicker-single").querySelector(".ds-datepicker__value-text").innerText.trim()');
    assert(updatedSingleVal === '15/11/2026', `Single date value updated to "15/11/2026" (actual: "${updatedSingleVal}")`);

    // Test 3.3: Clear action
    console.log('Testing clear value button...');
    const clearBtnExists = await client.evaluate('document.querySelector(".ds-datepicker__clear-button") !== null');
    assert(clearBtnExists, 'Clear button rendered when DatePicker has value');

    await client.evaluate('document.querySelector(".ds-datepicker__clear-button").click()');
    await sleep(200);

    const clearedVal = await client.evaluate('document.getElementById("datepicker-single").querySelector(".ds-datepicker__placeholder") !== null');
    assert(clearedVal, 'DatePicker value successfully cleared and placeholder restored');

    // Test 3.4: Leap Year Math (2024 vs 2025)
    console.log('Testing leap year calendar math (2024 leap year vs 2025 non-leap year)...');
    // Set to 29/02/2024
    await client.evaluate('document.getElementById("btn-test-leap-2024").click()');
    await sleep(300);

    // Open leap datepicker popup
    await client.evaluate('document.getElementById("datepicker-leap").click()');
    await sleep(300);

    const feb2024Days = await client.evaluate(`
      (() => {
        const cells = Array.from(document.querySelectorAll('.ds-datepicker__day'));
        const currentMonthCells = cells.filter(c => !c.classList.contains('ds-datepicker__day--outside'));
        return currentMonthCells.map(c => c.innerText.trim());
      })()
    `);
    assert(feb2024Days.length === 29, `February 2024 has exactly 29 days (found: ${feb2024Days.length})`);
    assert(feb2024Days.includes('29'), 'Day 29 exists in February 2024 leap year');

    // Close leap popup
    await client.evaluate('document.getElementById("datepicker-leap").click()');
    await sleep(200);

    // Set to 28/02/2025
    await client.evaluate('document.getElementById("btn-test-leap-2025").click()');
    await sleep(300);
    await client.evaluate('document.getElementById("datepicker-leap").click()');
    await sleep(300);

    const feb2025Days = await client.evaluate(`
      (() => {
        const cells = Array.from(document.querySelectorAll('.ds-datepicker__day'));
        const currentMonthCells = cells.filter(c => !c.classList.contains('ds-datepicker__day--outside'));
        return currentMonthCells.map(c => c.innerText.trim());
      })()
    `);
    assert(feb2025Days.length === 28, `February 2025 has exactly 28 days (found: ${feb2025Days.length})`);
    assert(!feb2025Days.includes('29'), 'Day 29 does NOT exist in February 2025');

    // Close leap popup
    await client.evaluate('document.getElementById("datepicker-leap").click()');
    await sleep(200);

    // Test 3.5: Date Range Selection
    console.log('Testing Date Range picker...');
    await client.evaluate('document.getElementById("datepicker-range").click()');
    await sleep(300);

    // Click day 5 start and day 18 end in current month
    const day5Clicked = await client.evaluate(`
      (() => {
        const cells = Array.from(document.querySelectorAll('.ds-datepicker__day:not(.ds-datepicker__day--outside)'));
        const day5 = cells.find(c => c.innerText.trim() === '5');
        if (day5) { day5.click(); return true; }
        return false;
      })()
    `);
    assert(day5Clicked, 'Clicked day 5 start in Date Range picker');
    await sleep(300);

    const day18Clicked = await client.evaluate(`
      (() => {
        const cells = Array.from(document.querySelectorAll('.ds-datepicker__day:not(.ds-datepicker__day--outside)'));
        const day18 = cells.find(c => c.innerText.trim() === '18');
        if (day18) { day18.click(); return true; }
        return false;
      })()
    `);
    assert(day18Clicked, 'Clicked day 18 end in Date Range picker');
    await sleep(300);

    const rangeVal = await client.evaluate('document.getElementById("datepicker-range").querySelector(".ds-datepicker__value-text").innerText.trim()');
    assert(rangeVal.includes('05/') && rangeVal.includes('18/'), `Date Range formatted string verified: "${rangeVal}"`);

    // Test 3.6: Keyboard navigation & Escape focus restore
    console.log('Testing keyboard navigation & Escape focus restore...');
    // Reopen popover on single datepicker via Enter key
    await client.evaluate('document.getElementById("datepicker-single").focus()');
    await client.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', windowsVirtualKeyCode: 13 });
    await client.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', windowsVirtualKeyCode: 13 });
    await sleep(300);

    const popupOpenAgain = await client.evaluate('document.querySelector(".ds-datepicker__popup") !== null');
    assert(popupOpenAgain, 'Enter key on focused trigger opened calendar popup');

    // Press Escape
    await client.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', windowsVirtualKeyCode: 27 });
    await client.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(300);

    const popupClosed = await client.evaluate('document.querySelector(".ds-datepicker__popup") === null');
    assert(popupClosed, 'Escape key closed calendar popup');

    const activeElementId = await client.evaluate('document.activeElement?.id');
    assert(activeElementId === 'datepicker-single', `Focus successfully restored to trigger element (activeElement id: "${activeElementId}")`);

    // Test 3.7: Disabled DatePicker
    console.log('Testing disabled DatePicker...');
    const disabledClasses = await client.evaluate('document.getElementById("datepicker-disabled").className');
    assert(disabledClasses.includes('disabled'), 'Disabled DatePicker has disabled trigger class');

    await client.evaluate('document.getElementById("datepicker-disabled").click()');
    await sleep(200);
    const popupStayedClosed = await client.evaluate('document.querySelector(".ds-datepicker__popup") === null');
    assert(popupStayedClosed, 'Clicking disabled DatePicker does NOT open popup');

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

runVerification().catch(err => {
  console.error(err);
  process.exit(1);
});
