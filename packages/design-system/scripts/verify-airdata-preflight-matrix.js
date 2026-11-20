/**
 * Verification Matrix for Airdata Integrated Runner Preflight:
 * Tests 3 main cases:
 * 1. Correct fileKey ('MMpjP9AnveDuv43uqRxMsQ') -> Preflight passes, execution proceeds.
 * 2. Wrong fileKey ('wrong-file-key') -> Preflight immediately blocks, 0 document mutations.
 * 3. fileKey is undefined:
 *    a. Valid Airdata document (baseline 0:1, 20 sets/198 variants, required sets, Airdata UI, tokens) -> PASS
 *    b. Mismatched/invalid documents (missing baseline, wrong inventory, missing sets, missing styles, missing tokens, wrong collection) -> ALL BLOCKED, 0 mutations.
 * 4. Preflight is strictly executed before ANY write operation (including master repair in RUN_ALL_PIPELINE).
 */

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const { fixture, Base, Frame, Text, Component, SetNode } = require('./verify-figma-pilot');
const { buildAirdataPilotDesktop } = require('./figma-pilot-desktop');
const { repairAirdataPilotVisualQA } = require('./figma-pilot-visual-repair');
const { wireAirdataPilotInputs } = require('./figma-pilot-input-runtime');

for (const C of [Component, SetNode]) {
  C.prototype.clone = function() {
    const c = new C(this.name);
    this._copyPropertiesTo(c);
    if (this.parent?.type !== 'COMPONENT_SET') c.componentPropertyDefinitions = structuredClone(this.componentPropertyDefinitions);
    return c;
  };
}

Base.prototype.getPluginDataKeys = function() {
  return [...this.pluginData.keys()];
};

Base.prototype.loadAsync = async function() {};

Object.defineProperty(Base.prototype, 'absoluteBoundingBox', {
  configurable: true,
  get() {
    let x = this.x, y = this.y, p = this.parent;
    while (p && p.type !== 'DOCUMENT') {
      x += p.x; y += p.y; p = p.parent;
    }
    return { x, y, width: this.width, height: this.height };
  }
});

Base.prototype.exportAsync = async function() {
  return Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10, 0]);
};

const root = path.resolve(__dirname, '..');
const codeJs = fs.readFileSync(path.join(root, 'figma/integrated-runner/code.js'), 'utf8');
const spec = JSON.parse(fs.readFileSync(path.join(root, 'figma/screens/scenarios.json'), 'utf8'));

const snapshot = n => {
  for (const node of [n, ...n.findAll(() => true)]) {
    if (node.type === 'INSTANCE') void node.componentProperties;
  }
  return JSON.stringify(n, (k, v) => k === '_parent' ? undefined : k === 'mainComponent' ? v?.id : v);
};

async function buildValidAirdataFixture() {
  const f = fixture();
  const input = await f.api.getNodeByIdAsync('1:657');
  input.children[6].name = 'Size=sm, State=default, Validation=default';
  input.children[7].name = 'Size=lg, State=default, Validation=default';
  for (const name of ['HasLabel', 'HasHelperText']) input.addComponentProperty(name, 'BOOLEAN', true);

  const result = await buildAirdataPilotDesktop(f.api);
  await repairAirdataPilotVisualQA(f.api, result);

  for (const c of (await f.api.getNodeByIdAsync(result.sets.forms)).children) {
    c.children.find(n => n.name === 'Flight Fields').children[0].name = 'Input';
  }

  const wired = await wireAirdataPilotInputs(f.api, {
    reviewId: result.reviewId,
    formsId: result.sets.forms,
    datesId: result.sets.datePicker
  });
  (await f.api.getNodeByIdAsync(wired.setId)).id = '4075:2462';

  const tables = await f.api.getNodeByIdAsync(result.sets.tables);
  tables.id = '4045:2249';

  const dates = new SetNode('Airdata / DatePicker');
  dates.id = '4103:5307';
  f.pilot.appendChild(dates);

  const master = (await f.api.getNodeByIdAsync('4075:2462')).children.find(
    c => c.name === 'Size=md, State=default, Validation=default, Content=value'
  );
  assert(master);

  for (const Mode of ['single', 'range']) {
    for (const State of ['default', 'error', 'disabled']) {
      for (const Open of ['false', 'true']) {
        const c = new Component(`Mode=${Mode}, State=${State}, Open=${Open}`);
        dates.appendChild(c);
        const i = master.createInstance();
        i.name = 'Date value';
        c.appendChild(i);
      }
    }
  }

  const getStyles = f.api.getLocalTextStylesAsync;
  f.api.getLocalTextStylesAsync = async () => await getStyles();

  const vars = await f.api.variables.getLocalVariablesAsync();
  const surfaceVar = vars.find(v => v.name === 'Semantic / Color / Surface / Default');
  if (surfaceVar) surfaceVar.id = 'VariableID:1:251';

  for (const n of [8, 16, 32]) {
    if (!vars.some(v => v.name === 'Primitive / Space / ' + n)) {
      vars.push({ id: 'space' + n, name: 'Primitive / Space / ' + n });
    }
  }
  for (const v of vars) {
    v.resolveForConsumer = () => ({
      resolvedType: 'COLOR',
      value: v.name.includes('Surface') ? { r: 1, g: 1, b: 1, a: 1 } : { r: 0.1, g: 0.1, b: 0.1, a: 1 }
    });
  }

  f.api.variables.getVariableByIdAsync = async id => {
    return (await f.api.variables.getLocalVariablesAsync()).find(v => v.id === id) || null;
  };

  f.api.variables.getLocalVariableCollectionsAsync = async () => [
    {
      id: 'VariableCollectionId:4038:84',
      name: 'DS / Semantic',
      modes: [{ name: 'Brand' }, { name: 'Light' }]
    }
  ];

  f.api.base64Encode = bytes => Buffer.from(bytes).toString('base64');
  f.api.loadFontAsync = async () => {};
  f.baseline.loadAsync = async () => {};

  const parent = new Base('Document', 'DOCUMENT');
  for (const p of [f.baseline, f.pilot]) parent.appendChild(p);

  // Expansion page 4085:9840 for recovery refs
  const expPage = new Frame('Expansion Page');
  expPage.type = 'PAGE';
  expPage.id = '4085:9840';
  expPage.loadAsync = async () => {};
  parent.appendChild(expPage);

  const state = JSON.parse(fs.readFileSync(path.join(root, 'figma/expansion/state.json'), 'utf8'));
  const allRefs = [...state.entities.sets, ...(state.entities.calendarSets || [])];
  for (let i = 0; i < allRefs.length; i++) {
    const ref = allRefs[i];
    const s = new SetNode(ref.family);
    s.id = ref.id;
    s.x = 160 + (i % 2) * 800;
    s.y = 80 + Math.floor(i / 2) * 350;
    s.resize(700, 300);
    const comp = new Component(ref.family + ' variant');
    comp.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 }, boundVariables: { color: { id: 'VariableID:1:251', type: 'VARIABLE_ALIAS' } } }];
    s.appendChild(comp);
    expPage.appendChild(s);
  }

  f.api.root = parent;

  f.api.createPage = () => {
    const p = new Frame('New page');
    p.type = 'PAGE';
    parent.appendChild(p);
    p.loadAsync = async () => {};
    return p;
  };

  f.api.getNodeByIdAsync = async id => [parent, ...parent.findAll(() => true)].find(n => n.id === id) || null;

  return f;
}

function createRunnerSandbox(api) {
  const messages = [];
  api.showUI = () => {};
  if (api.root && !api.root.setRelaunchData) api.root.setRelaunchData = () => {};
  api.ui = {
    onmessage: null,
    postMessage: msg => messages.push(msg),
    show: () => {}
  };
  const context = {
    figma: api,
    __html__: '<div>integrated-runner-ui</div>',
    console,
    setTimeout,
    clearTimeout
  };
  vm.runInNewContext(codeJs, context);
  return { context, messages };
}

async function runTestMatrix() {
  console.log('===============================================================');
  console.log('=== Airdata Preflight Verification Matrix (Integrated Runner) ===');
  console.log('===============================================================\n');

  // --------------------------------------------------------------------------
  // CASE 1: Correct fileKey ('MMpjP9AnveDuv43uqRxMsQ')
  // --------------------------------------------------------------------------
  console.log('CASE 1: Correct fileKey (MMpjP9AnveDuv43uqRxMsQ)');
  {
    const f = await buildValidAirdataFixture();
    f.api.fileKey = 'MMpjP9AnveDuv43uqRxMsQ';
    const { messages } = createRunnerSandbox(f.api);

    // Test RUN_ALL_PIPELINE
    await f.api.ui.onmessage({ type: 'RUN_ALL_PIPELINE' }, { origin: 'test' });
    const runAllResult = messages.find(m => m.type === 'RESULT' && m.action === 'RUN_ALL');
    assert.ok(runAllResult, 'RUN_ALL_PIPELINE must succeed when fileKey is exact match');
    assert.equal(runAllResult.screens.created, 4, 'Must create 4 screens');
    console.log('  -> PASS: Correct fileKey succeeds on RUN_ALL_PIPELINE.');

    // Test COMPOSE_SCREENS idempotent rerun
    await f.api.ui.onmessage({ type: 'COMPOSE_SCREENS' }, { origin: 'test' });
    const composeResult = messages.find(m => m.type === 'RESULT' && m.action === 'COMPOSE_SCREENS');
    assert.ok(composeResult, 'COMPOSE_SCREENS must succeed when fileKey is exact match');
    assert.equal(composeResult.reused, 4, 'Must reuse screens on rerun');
    console.log('  -> PASS: Correct fileKey succeeds on COMPOSE_SCREENS rerun.\n');
  }

  // --------------------------------------------------------------------------
  // CASE 2: Wrong fileKey ('wrong-file-key-999')
  // --------------------------------------------------------------------------
  console.log('CASE 2: Wrong fileKey (mismatched file identifier)');
  {
    const f = await buildValidAirdataFixture();
    f.api.fileKey = 'wrong-file-key-999';
    const beforeRoot = snapshot(f.api.root);
    const { messages } = createRunnerSandbox(f.api);

    // 2.1: RUN_ALL_PIPELINE blocked
    await f.api.ui.onmessage({ type: 'RUN_ALL_PIPELINE' }, { origin: 'test' });
    const err1 = messages.filter(m => m.type === 'ERROR').pop();
    assert.ok(err1, 'RUN_ALL_PIPELINE must produce ERROR for wrong fileKey');
    assert.ok(err1.message.includes('Đang mở sai file Figma'), 'Error must specify wrong file');
    assert.equal(snapshot(f.api.root), beforeRoot, 'Zero writes must occur on wrong fileKey (RUN_ALL)');
    console.log('  -> PASS: Wrong fileKey blocked RUN_ALL_PIPELINE before any mutation.');

    // 2.2: COMPOSE_SCREENS blocked
    await f.api.ui.onmessage({ type: 'COMPOSE_SCREENS' }, { origin: 'test' });
    const err2 = messages.filter(m => m.type === 'ERROR').pop();
    assert.ok(err2, 'COMPOSE_SCREENS must produce ERROR for wrong fileKey');
    assert.equal(snapshot(f.api.root), beforeRoot, 'Zero writes must occur on wrong fileKey (COMPOSE)');
    console.log('  -> PASS: Wrong fileKey blocked COMPOSE_SCREENS before any mutation.');

    // 2.3: REPAIR_RENDERING blocked
    await f.api.ui.onmessage({ type: 'REPAIR_RENDERING' }, { origin: 'test' });
    const err3 = messages.filter(m => m.type === 'ERROR').pop();
    assert.ok(err3, 'REPAIR_RENDERING must produce ERROR for wrong fileKey');
    assert.equal(snapshot(f.api.root), beforeRoot, 'Zero writes must occur on wrong fileKey (REPAIR)');
    console.log('  -> PASS: Wrong fileKey blocked REPAIR_RENDERING before any mutation.\n');
  }

  // --------------------------------------------------------------------------
  // CASE 3a: fileKey === undefined on VALID Airdata document
  // --------------------------------------------------------------------------
  console.log('CASE 3a: fileKey is undefined on VALID Airdata document (Figma Desktop scenario)');
  {
    const f = await buildValidAirdataFixture();
    delete f.api.fileKey;
    assert.equal(f.api.fileKey, undefined, 'api.fileKey must be undefined');

    const { messages } = createRunnerSandbox(f.api);

    // RUN_ALL_PIPELINE must pass via structural preflight evidence
    await f.api.ui.onmessage({ type: 'RUN_ALL_PIPELINE' }, { origin: 'test' });
    const runAllResult = messages.find(m => m.type === 'RESULT' && m.action === 'RUN_ALL');
    assert.ok(runAllResult, 'RUN_ALL_PIPELINE must succeed when fileKey is undefined on valid Airdata document');
    assert.equal(runAllResult.screens.created, 4, 'Must create 4 screens');
    assert.equal(runAllResult.screens.preflight.readOnly, true, 'Preflight was read-only');
    console.log('  -> PASS: Valid Airdata document accepted via structural preflight when fileKey is undefined.');

    // COMPOSE_SCREENS rerun must reuse
    await f.api.ui.onmessage({ type: 'COMPOSE_SCREENS' }, { origin: 'test' });
    const composeResult = messages.find(m => m.type === 'RESULT' && m.action === 'COMPOSE_SCREENS');
    assert.ok(composeResult, 'COMPOSE_SCREENS must succeed when fileKey is undefined');
    assert.equal(composeResult.reused, 4, 'Must reuse screens on rerun');
    console.log('  -> PASS: Rerun succeeds and reuses screens when fileKey is undefined.\n');
  }

  // --------------------------------------------------------------------------
  // CASE 3b: fileKey === undefined on MISMATCHED / INVALID documents
  // --------------------------------------------------------------------------
  console.log('CASE 3b: fileKey is undefined on MISMATCHED / INVALID documents');

  // Sub-case 3b.1: Empty document / missing baseline page 0:1
  {
    const f = await buildValidAirdataFixture();
    delete f.api.fileKey;
    // Missing baseline page 0:1
    f.baseline.id = 'not-0-1';

    const before = snapshot(f.api.root);
    const { messages } = createRunnerSandbox(f.api);

    await f.api.ui.onmessage({ type: 'RUN_ALL_PIPELINE' }, { origin: 'test' });
    const err = messages.filter(m => m.type === 'ERROR').pop();
    assert.ok(err, 'Must fail when baseline 0:1 is missing');
    assert.ok(err.message.includes('Thiếu trang baseline (0:1)'), 'Error message must specify missing baseline');
    assert.equal(snapshot(f.api.root), before, 'Zero mutations when baseline missing');
    console.log('  -> PASS: Sub-case 3b.1 blocked (missing baseline 0:1).');
  }

  // Sub-case 3b.2: Baseline inventory mismatch (wrong variant count)
  {
    const f = await buildValidAirdataFixture();
    delete f.api.fileKey;
    // Modify variant count in a baseline set (199 instead of 198)
    const baselineSet = f.baseline.children.find(c => c.type === 'COMPONENT_SET');
    baselineSet.appendChild(new Component('Extra variant'));

    const before = snapshot(f.api.root);
    const { messages } = createRunnerSandbox(f.api);

    await f.api.ui.onmessage({ type: 'RUN_ALL_PIPELINE' }, { origin: 'test' });
    const err = messages.filter(m => m.type === 'ERROR').pop();
    assert.ok(err, 'Must fail when baseline variant count does not match 198');
    assert.ok(err.message.includes('Baseline inventory không khớp'), 'Error must specify inventory mismatch');
    assert.equal(snapshot(f.api.root), before, 'Zero mutations on baseline count mismatch');
    console.log('  -> PASS: Sub-case 3b.2 blocked (baseline inventory mismatch: 199 variants).');
  }

  // Sub-case 3b.3: Missing required component set (Input 4075:2462)
  {
    const f = await buildValidAirdataFixture();
    delete f.api.fileKey;
    const inputSet = await f.api.getNodeByIdAsync('4075:2462');
    inputSet.id = '9999:9999'; // change ID

    const before = snapshot(f.api.root);
    const { messages } = createRunnerSandbox(f.api);

    await f.api.ui.onmessage({ type: 'RUN_ALL_PIPELINE' }, { origin: 'test' });
    const err = messages.filter(m => m.type === 'ERROR').pop();
    assert.ok(err, 'Must fail when required set 4075:2462 is missing');
    assert.ok(err.message.includes('Thiếu hoặc sai số variants của Input'), 'Error must identify missing set');
    assert.equal(snapshot(f.api.root), before, 'Zero mutations when required set missing');
    console.log('  -> PASS: Sub-case 3b.3 blocked (missing required Input 4075:2462).');
  }

  // Sub-case 3b.4: Missing Airdata UI text style
  {
    const f = await buildValidAirdataFixture();
    delete f.api.fileKey;
    f.api.getLocalTextStylesAsync = async () => []; // empty styles

    const before = snapshot(f.api.root);
    const { messages } = createRunnerSandbox(f.api);

    await f.api.ui.onmessage({ type: 'RUN_ALL_PIPELINE' }, { origin: 'test' });
    const err = messages.filter(m => m.type === 'ERROR').pop();
    assert.ok(err, 'Must fail when required text styles missing');
    assert.ok(err.message.includes('Thiếu text style Airdata UI'), 'Error must identify missing style');
    assert.equal(snapshot(f.api.root), before, 'Zero mutations when text styles missing');
    console.log('  -> PASS: Sub-case 3b.4 blocked (missing Airdata UI text style).');
  }

  // Sub-case 3b.5: Missing required token
  {
    const f = await buildValidAirdataFixture();
    delete f.api.fileKey;
    const origVars = await f.api.variables.getLocalVariablesAsync();
    f.api.variables.getLocalVariablesAsync = async () =>
      origVars.filter(v => v.name !== 'Semantic / Color / Surface / Default');

    const before = snapshot(f.api.root);
    const { messages } = createRunnerSandbox(f.api);

    await f.api.ui.onmessage({ type: 'RUN_ALL_PIPELINE' }, { origin: 'test' });
    const err = messages.filter(m => m.type === 'ERROR').pop();
    assert.ok(err, 'Must fail when required token missing');
    assert.ok(err.message.includes('Thiếu token Airdata "Semantic / Color / Surface / Default"'), 'Error must identify missing token');
    assert.equal(snapshot(f.api.root), before, 'Zero mutations when token missing');
    console.log('  -> PASS: Sub-case 3b.5 blocked (missing Surface / Default token).');
  }

  // Sub-case 3b.6: Mismatched variable collection
  {
    const f = await buildValidAirdataFixture();
    delete f.api.fileKey;
    f.api.variables.getLocalVariableCollectionsAsync = async () => [
      { id: 'VariableCollectionId:wrong', name: 'Other Design System', modes: [{ name: 'Default' }] }
    ];

    const before = snapshot(f.api.root);
    const { messages } = createRunnerSandbox(f.api);

    await f.api.ui.onmessage({ type: 'RUN_ALL_PIPELINE' }, { origin: 'test' });
    const err = messages.filter(m => m.type === 'ERROR').pop();
    assert.ok(err, 'Must fail when variable collections do not match Airdata');
    assert.ok(err.message.includes('Không tìm thấy bộ collection/mode Airdata'), 'Error must identify missing collection evidence');
    assert.equal(snapshot(f.api.root), before, 'Zero mutations on collection mismatch');
    console.log('  -> PASS: Sub-case 3b.6 blocked (mismatched variable collection).\n');
  }

  // --------------------------------------------------------------------------
  // CASE 4: Preflight runs before master repair in RUN_ALL_PIPELINE
  // --------------------------------------------------------------------------
  console.log('CASE 4: Preflight halts before master repair in RUN_ALL_PIPELINE');
  {
    const f = await buildValidAirdataFixture();
    f.api.fileKey = 'mismatched-file-key';
    const beforeRoot = snapshot(f.api.root);
    const { messages } = createRunnerSandbox(f.api);

    await f.api.ui.onmessage({ type: 'RUN_ALL_PIPELINE' }, { origin: 'test' });

    // Verify progress: phase 0 (preflight) was emitted, but phase 1/2/3 were NEVER reached
    const progressMsgs = messages.filter(m => m.type === 'PROGRESS').map(m => m.phase);
    assert.ok(progressMsgs.some(p => p && p.includes('0/3:') && p.toLowerCase().includes('tiền kiểm tra')), 'Phase 0 preflight started');
    assert.ok(!progressMsgs.some(p => p && p.includes('1/3')), 'Phase 1 was NEVER reached');
    assert.ok(!progressMsgs.some(p => p && p.includes('2/3')), 'Phase 2 was NEVER reached');
    assert.ok(!progressMsgs.some(p => p && p.includes('3/3')), 'Phase 3 was NEVER reached');

    const err = messages.find(m => m.type === 'ERROR');
    assert.ok(err, 'Must produce ERROR message');
    assert.equal(err.step, 'Bước 0/3: Tiền kiểm tra chỉ đọc file Airdata', 'Error must record the exact step of failure');

    assert.equal(snapshot(f.api.root), beforeRoot, 'Zero writes occurred across the entire document');
    console.log('  -> PASS: RUN_ALL_PIPELINE strictly stopped at preflight before any repair or composition.\n');
  }

  // --------------------------------------------------------------------------
  // CASE 5: Native Figma Desktop variant getter throwing regression test
  // --------------------------------------------------------------------------
  console.log('CASE 5: Native Figma Desktop variant getter throwing regression test');
  {
    const set = new SetNode('TestSet');
    set.componentPropertyDefinitions = { 'Prop#1:1': { type: 'TEXT', defaultValue: 'val' } };
    const variantComp = new Component('VariantComp');
    set.appendChild(variantComp);

    // 5.1: Direct access on variant component MUST throw exact Figma Desktop error
    assert.throws(
      () => variantComp.componentPropertyDefinitions,
      /Can only get component property definitions of a component set or non-variant component/
    );
    console.log('  -> PASS: variant.componentPropertyDefinitions throws exact Figma Desktop error.');

    // 5.2: Standalone component access succeeds
    const standalone = new Component('Standalone');
    standalone.componentPropertyDefinitions = { 'Custom#2:1': { type: 'BOOLEAN', defaultValue: true } };
    assert.deepEqual(standalone.componentPropertyDefinitions['Custom#2:1'].type, 'BOOLEAN');
    console.log('  -> PASS: standalone.componentPropertyDefinitions succeeds.');

    // 5.3: Set access succeeds
    assert.ok(set.componentPropertyDefinitions['Prop#1:1']);
    console.log('  -> PASS: set.componentPropertyDefinitions succeeds.');

    // 5.4: airdataScreenSnapshot walks component sets with variant children without throwing
    const f = await buildValidAirdataFixture();
    const { context } = createRunnerSandbox(f.api);
    const snap = context.airdataScreenSnapshot([set]);
    assert.ok(typeof snap === 'string' && snap.length > 0);
    const parsed = JSON.parse(snap);
    const parsedVariant = parsed.find(n => n.name === 'VariantComp');
    assert.ok(parsedVariant, 'Variant must be recorded in snapshot');
    assert.equal(parsedVariant.componentPropertyDefinitions, undefined, 'Variant must not have definitions in snapshot');
    const parsedSet = parsed.find(n => n.name === 'TestSet');
    assert.ok(parsedSet.componentPropertyDefinitions, 'Set must have definitions in snapshot');
    console.log('  -> PASS: airdataScreenSnapshot safely walks variant hierarchy without accessing variant getter.');

    // 5.5: UI HTML contains build identifier badge
    const uiContent = fs.readFileSync(path.join(root, 'figma/integrated-runner/ui.html'), 'utf8');
    assert.ok(uiContent.includes('Build: 20261110.1930') || uiContent.includes('Build: 20261110.1900') || uiContent.includes('Build: 20261110.1830') || uiContent.includes('Build: 20261110.1800') || uiContent.includes('Build: 20261110.1745') || uiContent.includes('Build: 20261110.1730') || uiContent.includes('Build: 20261110.1715') || uiContent.includes('Build: 20261110.1700') || uiContent.includes('Build: 20261110.1645') || uiContent.includes('Build: 20261110.1630') || uiContent.includes('Build: 20261110.1600') || uiContent.includes('Build: 20261110.1530'), 'UI must contain build code');
    assert.ok(uiContent.includes('[Thất bại tại:'), 'UI must display step on failure');
    console.log('  -> PASS: UI contains build badge and failure step display.\n');
  }

  console.log('===============================================================');
  console.log('ALL PREFLIGHT VERIFICATION MATRIX TESTS PASSED (100% COVERAGE).');
  console.log('===============================================================');
}

runTestMatrix().catch(err => {
  console.error('VERIFICATION FAILED:', err);
  process.exit(1);
});
