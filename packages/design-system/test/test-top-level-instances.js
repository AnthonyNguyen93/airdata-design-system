const assert = require('assert');

// Mock Figma node structure
function createMockNode(type, name, children = []) {
  const node = { type, name, children };
  for (const child of children) {
    child.parent = node;
  }
  return node;
}

// Function under test (same implementation as in build-states-docs.ts)
function findTopLevelInstances(parent) {
  const results = [];
  function walk(node) {
    if (node.type === 'INSTANCE') {
      results.push(node);
      return; // Dừng, không đệ quy vào các sub-instances lồng nhau của component phức hợp
    }
    if ('children' in node && Array.isArray(node.children)) {
      for (const child of node.children) {
        walk(child);
      }
    }
  }
  walk(parent);
  return results;
}

console.log('=== TEST SUITE: findTopLevelInstances helper verification ===');

// Test 1: Direct instance inside a frame
{
  const subCell1 = createMockNode('INSTANCE', 'Cell Instance 1');
  const subCell2 = createMockNode('INSTANCE', 'Cell Instance 2');
  const subRow = createMockNode('INSTANCE', 'Row Instance 1', [subCell1, subCell2]);
  const tableInst = createMockNode('INSTANCE', 'DataTable Variant 1', [subRow]);
  const matrixBlock = createMockNode('FRAME', 'Variants Matrix Container', [tableInst]);

  const result = findTopLevelInstances(matrixBlock);
  assert.strictEqual(result.length, 1, 'Should find exactly 1 top-level instance');
  assert.strictEqual(result[0].name, 'DataTable Variant 1', 'Should be the DataTable instance, not Row or Cell');
  console.log('✓ Test 1 Passed: Direct instance with nested rows/cells returns only top-level instance');
}

// Test 2: Instances wrapped in Card / Row / Wrap hierarchy with Text labels
{
  // Build a realistic Matrix hierarchy
  // matrixBlock -> gridRowWrap -> gridRow -> cellCard -> [cellLabel (TEXT), tableInst (INSTANCE)]
  const rows = [];
  for (let i = 1; i <= 18; i++) {
    // Nested sub-instances inside each DataTable
    const checkInst = createMockNode('INSTANCE', `Checkbox nested in Table ${i}`);
    const cell1 = createMockNode('INSTANCE', `Cell 1 in Table ${i}`);
    const cell2 = createMockNode('INSTANCE', `Cell 2 in Table ${i}`, [checkInst]);
    const row1 = createMockNode('INSTANCE', `Row 1 in Table ${i}`, [cell1]);
    const row2 = createMockNode('INSTANCE', `Row 2 in Table ${i}`, [cell2]);
    const tableInst = createMockNode('INSTANCE', `Pilot / DataTable [${i}]`, [row1, row2]);

    const cellLabel = createMockNode('TEXT', `State=populated, Density=compact, Row=${i}`);
    const cellCard = createMockNode('FRAME', `Cell ${i}`, [cellLabel, tableInst]);
    const gridRow = createMockNode('FRAME', `Grid Row ${i}`, [cellCard]);
    rows.push(gridRow);
  }

  const gridRowWrap = createMockNode('FRAME', 'Grid Rows', rows);
  const matrixHeader = createMockNode('TEXT', 'Header text');
  const matrixBlock = createMockNode('FRAME', 'Variants Matrix Container', [matrixHeader, gridRowWrap]);

  const result = findTopLevelInstances(matrixBlock);
  assert.strictEqual(result.length, 18, 'Must find exactly 18 top-level DataTable instances');
  for (let i = 0; i < 18; i++) {
    assert.strictEqual(result[i].name, `Pilot / DataTable [${i + 1}]`);
  }
  console.log('✓ Test 2 Passed: 18 wrapped cards with nested text labels, rows, cells and checkboxes return exactly 18 DataTable instances');
}

// Test 3: Mixed content (Buttons without nested instances, plus non-instances)
{
  const btn1 = createMockNode('INSTANCE', 'Button primary sm');
  const btn2 = createMockNode('INSTANCE', 'Button secondary md');
  const card1 = createMockNode('FRAME', 'Card 1', [createMockNode('TEXT', 'Label 1'), btn1]);
  const card2 = createMockNode('FRAME', 'Card 2', [createMockNode('TEXT', 'Label 2'), btn2]);
  const row = createMockNode('FRAME', 'Grid Row', [card1, card2]);
  const root = createMockNode('FRAME', 'Container', [createMockNode('RECTANGLE', 'Bg'), row]);

  const result = findTopLevelInstances(root);
  assert.strictEqual(result.length, 2, 'Must find 2 button instances');
  assert.strictEqual(result[0].name, 'Button primary sm');
  assert.strictEqual(result[1].name, 'Button secondary md');
  console.log('✓ Test 3 Passed: Simple instances without nested instances found correctly with labels and shapes');
}

// Test 4: When parent itself is an instance
{
  const childInst = createMockNode('INSTANCE', 'Child instance');
  const parentInst = createMockNode('INSTANCE', 'Parent instance', [childInst]);

  const result = findTopLevelInstances(parentInst);
  assert.strictEqual(result.length, 1, 'Must find 1 instance (the parent)');
  assert.strictEqual(result[0].name, 'Parent instance');
  console.log('✓ Test 4 Passed: Top-level instance passed directly returns itself and does not recurse');
}

// Test 5: Empty frame or frame without instances
{
  const emptyFrame = createMockNode('FRAME', 'Empty Frame', [
    createMockNode('TEXT', 'Some text'),
    createMockNode('RECTANGLE', 'Some rect')
  ]);
  const result = findTopLevelInstances(emptyFrame);
  assert.strictEqual(result.length, 0, 'Must return empty array when no instances present');
  console.log('✓ Test 5 Passed: Returns empty array when no instances present');
}

console.log('\nALL 5 UNIT TESTS PASSED SUCCESSFULLY.');

