/* Build an isolated development runner; does not execute or publish Figma code. */
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '../figma/screens');
const source = fs.readFileSync(path.join(root, 'compose-screens.ts'), 'utf8');
const spec = JSON.parse(fs.readFileSync(path.join(root, 'scenarios.json'), 'utf8'));
const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2020, strict: true }, reportDiagnostics: true });
if (compiled.diagnostics?.length) throw Error(ts.formatDiagnosticsWithColorAndContext(compiled.diagnostics, {
  getCanonicalFileName: n => n, getCurrentDirectory: () => root, getNewLine: () => '\n'
}));
const handler = `
const AIRDATA_SCREEN_SPEC = ${JSON.stringify(spec)};
figma.showUI(__html__, { width: 460, height: 420 });
let airdataScreenBusy = false;
figma.ui.onmessage = async message => {
  if (message.type !== 'COMPOSE_SCREENS' || airdataScreenBusy) return;
  airdataScreenBusy = true;
  try { const result = await composeAirdataScreens(figma, AIRDATA_SCREEN_SPEC);
    figma.ui.postMessage({type:'RESULT', ...result});
  } catch (error) { figma.ui.postMessage({type:'ERROR', message:String(error)}); }
  finally { airdataScreenBusy = false; }
};
`;
new vm.Script(compiled.outputText + handler);
const out = path.join(root, 'plugin'); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'code.js'), compiled.outputText + handler);
fs.copyFileSync(path.join(root, 'ui.html'), path.join(out, 'ui.html'));
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({ name: 'Airdata / Product Screen Composer (development)',
  api: '1.0.0', main: 'code.js', ui: 'ui.html', editorType: ['figma'], documentAccess: 'dynamic-page',
  networkAccess: { allowedDomains: ['none'] } }, null, 2) + '\n');
console.log('Built isolated screen composer. No native Figma execution or publication.');
