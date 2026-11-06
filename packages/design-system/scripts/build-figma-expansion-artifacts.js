const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const root = path.resolve(__dirname, '..');
const exp = path.join(root, 'figma/expansion');

// 1. Rebuild expansion/code.ts and expansion/ui.html (v4 expansion)
const data = [];
const files = fs.readdirSync(exp).filter(f => f.startsWith('ant-') && f !== 'ant-inventory.json').sort();
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(path.join(exp, f), 'utf8'));
  if (d && typeof d === 'object' && Array.isArray(d.roots)) data.push(d);
}
if (data.length !== 20 || data.reduce((sum, d) => sum + d.roots.length, 0) !== 93) {
  throw new Error(`Data mismatch: families=${data.length}, roots=${data.reduce((sum, d) => sum + d.roots.length, 0)}`);
}

let base = fs.readFileSync(path.join(root, 'figma/pilot/hosted/code.ts'), 'utf8');
if (base.includes('const AIRDATA_EXPANSION_SOURCES')) {
  base = base.split('const AIRDATA_EXPANSION_SOURCES')[0];
}

const polish = fs.readFileSync(path.join(exp, 'polish-library.ts'), 'utf8');
const patches = JSON.stringify(JSON.parse(fs.readFileSync(path.join(exp, 'geometry-patches.json'), 'utf8')));
const buildExp = fs.readFileSync(path.join(exp, 'build-expansion.ts'), 'utf8');

const expansionHandler = `
const airdataPriorHandler=figma.ui.onmessage;
figma.ui.onmessage=async (message:{type?:string;sources?:ExpansionSource[]},props:OnMessageProperties)=>{
 if(!['EXPAND','POLISH'].includes(message.type||'')){if(airdataPriorHandler)await airdataPriorHandler(message,props);return;}
 if(pilotBusy)return;pilotBusy=true;
 try{if(figma.fileKey&&figma.fileKey!=='MMpjP9AnveDuv43uqRxMsQ')throw Error('Mở đúng file Airdata DS.');if(!message.sources||message.sources.length!==20||message.sources.some(s=>s.sourceFile!=='dbvNE5aLRcNGpijITbzgEo'||!Array.isArray(s.nodes)||s.nodes.length>500)||JSON.stringify(message.sources).length>700000)throw Error('Bộ nguồn không hợp lệ.');const expansion=await buildAirdataExpansion(message.sources,message.type==='POLISH');figma.ui.postMessage({type:'RESULT',action:'EXPAND',...expansion});}
 catch(error){figma.ui.postMessage({type:'ERROR',message:String(error)});}
 finally{pilotBusy=false;}
};
`;

const codeExp = base + '\n' + polish + '\nconst AIRDATA_GEOMETRY_PATCHES=' + patches + ' as AirdataGeometryPatch[];\n' + buildExp + expansionHandler;
fs.writeFileSync(path.join(exp, 'code.ts'), codeExp, 'utf8');

let uiExp = fs.readFileSync(path.join(root, 'scripts/figma-pilot-hosted-ui.html'), 'utf8');
uiExp = uiExp.replace('Airdata · Pilot Repair — bản 3', 'Airdata · Library Builder — bản 4');
uiExp = uiExp.replace(
  'Hoàn thiện Input, Checkbox và chữ trong một lượt. Plugin tự kiểm tra; giữ nội dung sửa tay và baseline.',
  'Dựng 20 nhóm component từ nguồn Ant đã lưu, dùng font và màu Airdata. Catalog tổng hợp 40 nhóm; baseline và pilot được giữ nguyên.'
);
uiExp = uiExp.replace(
  '<pre id="status">',
  '<fig-button id="expand" type="submit">Dựng 20 nhóm + catalog</fig-button><fig-button id="polish">Hoàn thiện batch</fig-button><pre id="status">'
);
uiExp = uiExp.replace(
  'let busy=false;',
  "const expand=document.getElementById('expand'),polish=document.getElementById('polish');let busy=false;"
);
uiExp = uiExp.replace('[check,apply,local]', '[check,apply,local,expand,polish]');

const rawPayload = JSON.stringify(data);
const payloadGzip = zlib.gzipSync(Buffer.from(rawPayload, 'utf8'));
const payloadBase64 = payloadGzip.toString('base64');

uiExp = uiExp.replace('function send(type,config)', 'function send(type,config,sources)').replace('{type,config}', '{type,config,sources}');
const loader = `let expansionSourceCache=null;async function getExpansionSources(){if(expansionSourceCache)return expansionSourceCache;const bytes=Uint8Array.from(atob('${payloadBase64}'),c=>c.charCodeAt(0));const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));expansionSourceCache=JSON.parse(await new Response(stream).text());return expansionSourceCache;}polish.addEventListener('click',async()=>{if(busy)return;try{send('POLISH',null,await getExpansionSources());}catch(error){status.textContent='Chưa hoàn thiện: '+error.message;}});expand.addEventListener('click',async()=>{if(busy)return;try{send('EXPAND',null,await getExpansionSources());}catch(error){status.textContent='Chưa dựng: '+error.message;}});`;
uiExp = uiExp.replace("check.addEventListener('click'", loader + "check.addEventListener('click'");
uiExp = uiExp.replace(
  "if(r.action==='CONFIG'&&r.fastUpdate)",
  "if(r.action==='EXPAND'){status.textContent='Đã dựng '+r.counts.newFamilies+' nhóm mới / '+r.counts.newVariants+' variants.\\nCatalog: '+r.counts.families+' nhóm / '+r.counts.totalCatalogVariants+' variants.\\nNguồn Ant đã lưu; font và màu Airdata. Baseline được giữ nguyên.\\nChưa nghiệm thu và chưa publish.';return;}if(r.action==='CONFIG'&&r.fastUpdate)"
);
fs.writeFileSync(path.join(exp, 'ui.html'), uiExp, 'utf8');

console.log('Rebuilt expansion: code.ts (' + Buffer.byteLength(codeExp) + ' bytes), ui.html (' + Buffer.byteLength(uiExp) + ' bytes)');

// 2. Rebuild expansion/v5-code.ts and expansion/v5-ui.html (v5 state expansion)
const state = JSON.parse(fs.readFileSync(path.join(exp, 'state.json'), 'utf8'));
const refs = state.entities.sets.map(s => ({ family: s.family, id: s.id }));

let v4Base = fs.readFileSync(path.join(exp, 'v4-base.ts'), 'utf8').split('const AIRDATA_COPY')[0];
const finishV5 = fs.readFileSync(path.join(exp, 'finish-v5.ts'), 'utf8');
const codeV5 = v4Base + '\nconst AIRDATA_V5_REFS=' + JSON.stringify(refs) + ';\n' + finishV5;

let uiV5 = fs.readFileSync(path.join(exp, 'v4-base.html'), 'utf8');
uiV5 = uiV5.replace('Dựng 20 nhóm + catalog', 'Dựng / tiếp tục thư viện');
uiV5 = uiV5.replace('Airdata · Library Builder — bản 4', 'Airdata · Library Builder — bản 5');
uiV5 = uiV5.replace(
  '<pre id="status">',
  '<fig-button id="states" type="submit">Hoàn thiện states + lịch</fig-button><pre id="status">'
);
uiV5 = uiV5.replace(
  "const expand=document.getElementById('expand'),polish=",
  "const states=document.getElementById('states');const expand=document.getElementById('expand'),polish="
);
uiV5 = uiV5.replace('[check,apply,local,expand,polish]', '[check,apply,local,expand,polish,states]');
uiV5 = uiV5.replace(
  "check.addEventListener('click'",
  "states.addEventListener('click',()=>send('STATES'));check.addEventListener('click'"
);
uiV5 = uiV5.replace(
  "if(r.action==='EXPAND')",
  "if(r.action==='STATES'){status.textContent='Đã hoàn thiện states và lịch.\\n'+r.counts.families+' nhóm / '+r.counts.variants+' variants.\\nKiểm tra native: '+r.qa.reduce((n,q)=>n+q.passed,0)+'/'+r.qa.reduce((n,q)=>n+q.total,0)+'.\\nBaseline được giữ nguyên. Chưa nghiệm thu.';return;}if(r.action==='EXPAND')"
);

fs.writeFileSync(path.join(exp, 'v5-code.ts'), codeV5, 'utf8');
fs.writeFileSync(path.join(exp, 'v5-ui.html'), uiV5, 'utf8');

console.log('Rebuilt v5: v5-code.ts (' + Buffer.byteLength(codeV5) + ' bytes), v5-ui.html (' + Buffer.byteLength(uiV5) + ' bytes)');
