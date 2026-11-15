const fs = require('fs');

const catalogResult = JSON.parse(fs.readFileSync('packages/design-system/figma/screens/native-validation/airdata-catalog-result.json', 'utf8'));

console.log('=== Airdata Catalog Native Validation Summary ===');
console.log('Action:', catalogResult.action);
console.log('Passed (Dynamic Verification):', catalogResult.passed);
console.log('Document:', catalogResult.docName);
console.log('Catalog Page ID:', catalogResult.catalogPageId);
console.log('Catalog Board ID:', catalogResult.catalogBoardId);
console.log('Total Families:', catalogResult.totalFamilies);
console.log('Groups Count:', catalogResult.groupsCount);
console.log('Instances Created Count:', catalogResult.instancesCreatedCount, '/ 42');
console.log('Hyperlinks Created Count:', catalogResult.hyperlinksCreatedCount, '/ 42');
console.log('Baseline Preserved:', catalogResult.baselinePreserved);
console.log('Timestamp:', catalogResult.timestamp);
console.log('Screenshots Count:', catalogResult.screenshots ? catalogResult.screenshots.length : 0);

if (catalogResult.familyDetails) {
  console.log('\n=== Chi tiết 42 Families Verification Breakdown ===');
  const verifiedCount = catalogResult.familyDetails.filter(f => f.status === 'VERIFIED').length;
  console.log(`Verified Status: ${verifiedCount} / ${catalogResult.familyDetails.length} VERIFIED\n`);
  catalogResult.familyDetails.forEach((f, idx) => {
    console.log(`${String(idx + 1).padStart(2, '0')}. [${f.groupName.slice(0, 7)}] ${f.family.padEnd(18)} | Card: ${f.cardId.padEnd(9)} | Inst: ${(f.instanceId || 'NONE').padEnd(9)} | MainComp: ${(f.mainComponentId || 'NONE').padEnd(10)} | Link: ${f.hyperlinkTarget} | Status: ${f.status}`);
  });
}

if (catalogResult.compositeSubInstances) {
  console.log('\n=== Chi tiết Linkage của tất cả Instance con (Composite Sub-instances) ===');
  const validCount = catalogResult.compositeSubInstances.filter(s => s.verified).length;
  console.log(`Sub-instance Verification: ${validCount} / ${catalogResult.compositeSubInstances.length} VALID`);
  catalogResult.compositeSubInstances.forEach((s, idx) => {
    console.log(`${String(idx + 1).padStart(2, '0')}. [${s.family}] ${s.instanceName.padEnd(30)} | ID: ${s.instanceId} | MainComp: ${s.mainComponentId} | MasterSet: ${s.masterSetId} | Linkage: ${s.verified ? 'VALID' : 'INVALID'}`);
  });
}

if (catalogResult.summary) {
  console.log('\nSummary Details:');
  console.log('- Group 1 (Actions & Navigation):', catalogResult.summary.group1Count, 'families');
  console.log('- Group 2 (Forms & Input):', catalogResult.summary.group2Count, 'families');
  console.log('- Group 3 (Data Display & Content):', catalogResult.summary.group3Count, 'families');
  console.log('- Group 4 (Feedback & Overlays):', catalogResult.summary.group4Count, 'families');
  console.log('- Input Recommendation:', catalogResult.summary.inputRecommendation);
  console.log('- Checkbox Recommendation:', catalogResult.summary.checkboxRecommendation);
  console.log('- Pilot Scope Clarification:', catalogResult.summary.pilotScopeClarification);
  console.log('- All 42 Verified:', catalogResult.summary.all42Verified);
  console.log('- All Sub-instances Verified:', catalogResult.summary.allSubInstancesVerified);
}
