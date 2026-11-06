/* Offline provenance/contract checks. Does not access or certify live Figma. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..'),exp=path.join(root,'packages/design-system/figma/expansion');
const provenance=JSON.parse(fs.readFileSync(path.join(exp,'recovery-provenance.json')));
for(const f of provenance.files){const actual=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f.path))).digest('hex');assert.equal(actual,f.workingSha256,f.path);}
const state=JSON.parse(fs.readFileSync(path.join(exp,'v5-state.json'))),input=JSON.parse(fs.readFileSync(path.join(exp,'v5-inputnumber-contract.json')));
assert.equal(state.counts.families,43);assert.equal(state.counts.variants,447);
// The catalog uses the 16-variant wired Input in place of the 8-variant baseline Input.
// The original protected baseline remains 198; effective catalog baseline is 206.
assert.equal(198+(16-8)+state.sets.reduce((n,s)=>n+s.variants,0),447);
assert.equal(state.sets.length+20,43);
assert.equal(state.qa.reduce((n,q)=>n+q.passed,0),81);assert.equal(state.qa.reduce((n,q)=>n+q.total,0),81);
assert.equal(input.variants,24);assert.equal(Object.keys(input.presets).length,6);
for(const states of Object.values(input.presets))assert.deepEqual([...states].sort(),['default','disabled','focus','hover']);
const cache=fs.readdirSync(exp).filter(n=>/^ant-/.test(n)&&n!=='ant-inventory.json').map(n=>JSON.parse(fs.readFileSync(path.join(exp,n))));
assert.equal(cache.length,20);assert.equal(cache.reduce((n,c)=>n+c.roots.length,0),93);
console.log('PASS: 78 source-entry hashes; 20 cached Ant families / 93 source variants; checkpoint catalog 198 + 8 wired-Input delta + 241 = 447; 43 families; InputNumber 6×4 contract; historical QA records total 81/81.');
console.log('Offline integrity/consistency only; native Figma QA was not rerun.');
