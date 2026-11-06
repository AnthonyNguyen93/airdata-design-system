import json,gzip,base64
from pathlib import Path
root=Path(__file__).resolve().parents[1]
exp=root/'figma/expansion'; data=[]
for p in sorted(exp.glob('ant-*.json')):
 d=json.loads(p.read_text())
 if isinstance(d,dict) and 'roots'in d:data.append(d)
assert len(data)==20 and sum(len(d['roots'])for d in data)==93
base=(root/'figma/pilot/hosted/code.ts').read_text()
# Stable existing entrypoint remains the source of the pilot workflow.
if 'const AIRDATA_EXPANSION_SOURCES' in base:base=base.split('const AIRDATA_EXPANSION_SOURCES')[0]
code=base+'\n'+(exp/'polish-library.ts').read_text()+'\nconst AIRDATA_GEOMETRY_PATCHES='+json.dumps(json.loads((exp/'geometry-patches.json').read_text()),separators=(',',':'))+' as AirdataGeometryPatch[];\n'+(exp/'build-expansion.ts').read_text()+'''
const airdataPriorHandler=figma.ui.onmessage;
figma.ui.onmessage=async (message:{type?:string;sources?:ExpansionSource[]},props:OnMessageProperties)=>{
 if(!['EXPAND','POLISH'].includes(message.type||'')){if(airdataPriorHandler)await airdataPriorHandler(message,props);return;}
 if(pilotBusy)return;pilotBusy=true;
 try{if(figma.fileKey&&figma.fileKey!=='MMpjP9AnveDuv43uqRxMsQ')throw Error('Mở đúng file Airdata DS.');if(!message.sources||message.sources.length!==20||message.sources.some(s=>s.sourceFile!=='dbvNE5aLRcNGpijITbzgEo'||!Array.isArray(s.nodes)||s.nodes.length>500)||JSON.stringify(message.sources).length>700000)throw Error('Bộ nguồn không hợp lệ.');const expansion=await buildAirdataExpansion(message.sources,message.type==='POLISH');figma.ui.postMessage({type:'RESULT',action:'EXPAND',...expansion});}
 catch(error){figma.ui.postMessage({type:'ERROR',message:String(error)});}
 finally{pilotBusy=false;}
};
'''
(exp/'code.ts').write_text(code)
ui=(root/'scripts/figma-pilot-hosted-ui.html').read_text()
ui=ui.replace('Airdata · Pilot Repair — bản 3','Airdata · Library Builder — bản 4')
ui=ui.replace('Hoàn thiện Input, Checkbox và chữ trong một lượt. Plugin tự kiểm tra; giữ nội dung sửa tay và baseline.','Dựng 20 nhóm component từ nguồn Ant đã lưu, dùng font và màu Airdata. Catalog tổng hợp 40 nhóm; baseline và pilot được giữ nguyên.')
ui=ui.replace('<pre id="status">','<fig-button id="expand" type="submit">Dựng 20 nhóm + catalog</fig-button><fig-button id="polish">Hoàn thiện batch</fig-button><pre id="status">')
ui=ui.replace("let busy=false;","const expand=document.getElementById('expand'),polish=document.getElementById('polish');let busy=false;")
ui=ui.replace('[check,apply,local]','[check,apply,local,expand,polish]')
payload=base64.b64encode(gzip.compress(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode())).decode()
ui=ui.replace('function send(type,config)', 'function send(type,config,sources)').replace('{type,config}', '{type,config,sources}')
loader="let expansionSourceCache=null;async function getExpansionSources(){if(expansionSourceCache)return expansionSourceCache;const bytes=Uint8Array.from(atob('"+payload+"'),c=>c.charCodeAt(0));const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));expansionSourceCache=JSON.parse(await new Response(stream).text());return expansionSourceCache;}polish.addEventListener('click',async()=>{if(busy)return;try{send('POLISH',null,await getExpansionSources());}catch(error){status.textContent='Chưa hoàn thiện: '+error.message;}});expand.addEventListener('click',async()=>{if(busy)return;try{send('EXPAND',null,await getExpansionSources());}catch(error){status.textContent='Chưa dựng: '+error.message;}});"
ui=ui.replace("check.addEventListener('click'",loader+"check.addEventListener('click'")
ui=ui.replace("if(r.action==='CONFIG'&&r.fastUpdate)","if(r.action==='EXPAND'){status.textContent='Đã dựng '+r.counts.newFamilies+' nhóm mới / '+r.counts.newVariants+' variants.\\nCatalog: '+r.counts.families+' nhóm / '+r.counts.totalCatalogVariants+' variants.\\nNguồn Ant đã lưu; font và màu Airdata. Baseline được giữ nguyên.\\nChưa nghiệm thu và chưa publish.';return;}if(r.action==='CONFIG'&&r.fastUpdate)")
(exp/'ui.html').write_text(ui)
print('Prepared',len(data),'families / 93 variants;',len(code.encode()),'bytes')
