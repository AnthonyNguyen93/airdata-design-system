/** Full UI script with DOM mocks. Does not establish browser layout or Figma QA. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.resolve(__dirname, '../figma/plugin/ui.html'), 'utf8');
class Element {
  constructor(attrs = {}) {
    this.attrs = attrs;
    this.className = attrs.class || '';
    this.disabled = Object.hasOwn(attrs, 'disabled');
    this.textContent = ''; this.innerHTML = ''; this.style = {}; this.children = [];
    this.listeners = {};
    this.classList = {
      contains: c => this.className.split(/\s+/).includes(c),
      add: c => { if (!this.classList.contains(c)) this.className += ` ${c}`; },
      remove: c => { this.className = this.className.split(/\s+/).filter(x => x !== c).join(' '); }
    };
  }
  getAttribute(name) { return this.attrs[name] ?? null; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  click() { if (!this.disabled) (this.listeners.click || []).forEach(fn => fn()); }
  appendChild(child) { this.children.push(child); }
}
const elements = [...html.matchAll(/<[a-z][\w-]*\b([^>]*)>/gi)].map(m => {
  const attrs = {};
  for (const a of m[1].matchAll(/([\w-]+)(?:="([^"]*)")?/g)) attrs[a[1]] = a[2] ?? '';
  return new Element(attrs);
});
const match = (el, selector) => selector.startsWith('.')
  ? selector.slice(1).split('.').every(c => el.classList.contains(c))
  : el.getAttribute('data-tab') === selector.match(/^\[data-tab="([^"]+)"\]$/)?.[1];
const document = {
  getElementById: id => elements.find(e => e.getAttribute('id') === id) || null,
  querySelectorAll: s => elements.filter(e => match(e, s)),
  querySelector: s => elements.find(e => match(e, s)) || null,
  createElement: () => new Element()
};
const sent = [];
const window = {};
const context = vm.createContext({ document, window, parent: { postMessage: m => sent.push(m.pluginMessage) },
  alert: () => {}, Date, console });
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];
assert(scripts.length > 0);
for (const [i, m] of scripts.entries()) new vm.Script(m[1], { filename: `ui-inline-${i}.js` }).runInContext(context);
const tabs = document.querySelectorAll('.tab-btn');
assert.equal(tabs.length, 8);
for (const tab of tabs) {
  tab.click();
  assert.equal(document.querySelectorAll('.tab-pane.active').length, 1);
  assert(document.getElementById(tab.getAttribute('data-tab')).classList.contains('active'));
}
const get = id => { const el = document.getElementById(id); assert(el, id); return el; };
const receive = msg => window.onmessage({ data: { pluginMessage: msg } });
const count = type => sent.filter(m => m.type === type).length;
get('btnDataDryRun').click();
assert(count('RUN_DATA_COMPONENTS_PREFLIGHT') >= 1);
receive({ type: 'DATA_COMPONENTS_PREFLIGHT_RESULT', payload: {
  readyToImport: false, blockingIssues: ['Missing required font'], plan: { totalVariants: 94 }
} });
assert(get('btnDataImport').disabled);
assert.match(get('dataPreflightCallout').innerHTML, /Missing required font/);
get('btnDataDryRun').click();
receive({ type: 'DATA_COMPONENTS_PREFLIGHT_RESULT', payload: {
  readyToImport: true, blockingIssues: [], plan: { totalVariants: 94, families: [{ name: 'DataTable', variants: 24 }] }
} });
assert.equal(get('btnDataImport').disabled, false);
assert.match(get('dataPreflightCallout').innerHTML, /DataTable \(24\)/);
get('btnDataImport').click();
assert.equal(count('RUN_DATA_COMPONENTS_IMPORT'), 1);
receive({ type: 'DATA_COMPONENTS_IMPORT_RESULT', payload: { stats: { componentSets: 4, variants: 94 } } });
assert.equal(count('RUN_DATA_COMPONENTS_AUDIT'), 1);
receive({ type: 'DATA_COMPONENTS_AUDIT_RESULT', payload: {
  passed: true, passedCount: 1, totalChecks: 1,
  checks: [{ name: 'Fixture audit', passed: true, detail: 'DOM mock only' }]
} });
assert.match(get('dataAuditChecklist').children[0].innerHTML, /Fixture audit/);
get('btnDataAudit').click();
assert.equal(count('RUN_DATA_COMPONENTS_AUDIT'), 2);
receive({ type: 'ERROR', message: 'Expected test error' });
for (const id of ['btnDryRun', 'btnAudit', 'btnCompDryRun', 'btnAdvDryRun', 'btnNavDryRun',
  'btnDataDryRun', 'btnDataImport', 'btnDataAudit']) assert.equal(get(id).disabled, false, id);
console.log('PASS: all inline scripts executed; tabs 1–8; blocked/passed preflight; import; auto/manual audit; ERROR recovery (DOM mocks).');
console.log('Browser layout and actual Figma Desktop import/audit remain unverified.');
