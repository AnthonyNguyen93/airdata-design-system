const assert = require('node:assert');

// Bounding box intersection logic
function computeIntersection(bA, bB) {
  const overlapX = Math.max(0, Math.min(bA.x + bA.width, bB.x + bB.width) - Math.max(bA.x, bB.x));
  const overlapY = Math.max(0, Math.min(bA.y + bA.height, bB.y + bB.height) - Math.max(bA.y, bB.y));
  if (overlapX > 0 && overlapY > 0) {
    return {
      x: Math.max(bA.x, bB.x),
      y: Math.max(bA.y, bB.y),
      width: overlapX,
      height: overlapY,
      area: overlapX * overlapY
    };
  }
  return null;
}

function calculateSafeDocsX(existingNodes) {
  let maxX = 0;
  for (const n of existingNodes) {
    const r = (n.renderBounds ? Math.max(n.x + n.width, n.renderBounds.x + n.renderBounds.width) : n.x + n.width);
    if (r > maxX) maxX = r;
  }
  const SAFE_MARGIN_X = 320;
  return Math.max(2400, Math.ceil((maxX + SAFE_MARGIN_X) / 80) * 80);
}

console.log('=== Test Suite: Layout Audit & Collision Detection ===\n');

// Test 1: Intersection detection
console.log('Test 1: Intersection detection');
const rectA = { x: 5000, y: 100, width: 1280, height: 1000 };
const rectB = { x: 5200, y: 500, width: 1280, height: 800 };
const inter1 = computeIntersection(rectA, rectB);
assert.ok(inter1 !== null, 'Overlapping rects must be detected');
assert.equal(inter1.x, 5200);
assert.equal(inter1.y, 500);
assert.equal(inter1.width, 1080); // min(6280, 6480) - max(5000, 5200) = 6280 - 5200 = 1080
assert.equal(inter1.height, 600); // min(1100, 1300) - max(100, 500) = 1100 - 500 = 600
assert.equal(inter1.area, 1080 * 600);

const rectDisjoint = { x: 7000, y: 100, width: 500, height: 500 };
assert.equal(computeIntersection(rectA, rectDisjoint), null, 'Disjoint rects must return null');

const rectTouching = { x: 6280, y: 100, width: 500, height: 500 };
assert.equal(computeIntersection(rectA, rectTouching), null, 'Edge-to-edge touching rects have 0 area, must return null');
console.log('  -> PASS: Rect intersection calculation is exact.\n');

// Test 2: Safe Docs X calculation
console.log('Test 2: Safe Docs X calculation');
const mockExisting1 = [
  { x: 0, y: 0, width: 1000, height: 800 },
  { x: 1200, y: 0, width: 1400, height: 1000 },
  { x: 2800, y: 0, width: 2600, height: 1200 } // right bound = 5400
];
const safeX1 = calculateSafeDocsX(mockExisting1);
// 5400 + 320 = 5720 -> ceil(5720 / 80) * 80 = 5760
assert.equal(safeX1, 5760, `Safe X must be 5760, got ${safeX1}`);

// Mock existing with render bounds overflowing frame
const mockExistingOverflow = [
  { x: 2800, y: 0, width: 2600, height: 1200, renderBounds: { x: 2800, y: 0, width: 3100, height: 1200 } } // right bound = 5900
];
const safeX2 = calculateSafeDocsX(mockExistingOverflow);
// 5900 + 320 = 6220 -> ceil(6220 / 80) * 80 = 6240
assert.equal(safeX2, 6240, `Safe X with overflow must be 6240, got ${safeX2}`);
console.log('  -> PASS: Safe Docs X dynamically clears existing library and overflowing elements.\n');

// Test 3: Simulated Page 02 layout collision before & after repair
console.log('Test 3: Page 02 layout collision before & after repair');
// Before repair: DocSection at x = 5200 collides with existing library extending to x = 5400
const docButtonBefore = { x: 5200, y: 120, width: 1280, height: 1600, isManaged: true };
const existingPilotTable = { x: 4000, y: 100, width: 1400, height: 1200, isManaged: false }; // x ranges 4000 -> 5400

const collisionBefore = computeIntersection(docButtonBefore, existingPilotTable);
assert.ok(collisionBefore !== null, 'Must detect collision between existing library and DocSection at 5200');
assert.equal(collisionBefore.width, 200); // 5400 - 5200 = 200px overlap width

// After repair: DocSection moved to safeDocsX = 5760
const docButtonAfter = { x: 5760, y: 120, width: 1280, height: 1600, isManaged: true };
const collisionAfter = computeIntersection(docButtonAfter, existingPilotTable);
assert.equal(collisionAfter, null, 'Must have zero collision after moving to safeDocsX');
console.log('  -> PASS: Moving to safeDocsX eliminates collision completely.\n');

console.log('ALL LAYOUT AUDIT & REPAIR UNIT TESTS PASSED.');

