const fs = require('fs');

const catalogResult = JSON.parse(fs.readFileSync('packages/design-system/figma/screens/native-validation/airdata-catalog-result.json', 'utf8'));

console.log('=== Airdata Catalog Native Validation Summary ===');
console.log('Action:', catalogResult.action);
console.log('Passed:', catalogResult.passed);
console.log('Document:', catalogResult.docName);
console.log('Catalog Page ID:', catalogResult.catalogPageId);
console.log('Catalog Board ID:', catalogResult.catalogBoardId);
console.log('Total Families:', catalogResult.totalFamilies);
console.log('Groups Count:', catalogResult.groupsCount);
console.log('Instances Created Count:', catalogResult.instancesCreatedCount);
console.log('Hyperlinks Created Count:', catalogResult.hyperlinksCreatedCount);
console.log('Baseline Preserved:', catalogResult.baselinePreserved);
console.log('Timestamp:', catalogResult.timestamp);
console.log('Screenshots Count:', catalogResult.screenshots ? catalogResult.screenshots.length : 0);

if (catalogResult.summary) {
  console.log('\nSummary Details:');
  console.log('- Group 1 (Actions & Navigation):', catalogResult.summary.group1Count, 'families');
  console.log('- Group 2 (Forms & Input):', catalogResult.summary.group2Count, 'families');
  console.log('- Group 3 (Data Display & Content):', catalogResult.summary.group3Count, 'families');
  console.log('- Group 4 (Feedback & Overlays):', catalogResult.summary.group4Count, 'families');
  console.log('- Input Recommendation:', catalogResult.summary.inputRecommendation);
  console.log('- Checkbox Recommendation:', catalogResult.summary.checkboxRecommendation);
  console.log('- Pilot Scope Clarification:', catalogResult.summary.pilotScopeClarification);
}
