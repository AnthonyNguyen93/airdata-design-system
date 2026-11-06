import json,re
from pathlib import Path
root=Path(__file__).resolve().parents[1];exp=root/'figma/expansion'
state=json.loads((exp/'state.json').read_text());refs=[{'family':s['family'],'id':s['id']}for s in state['entities']['sets']]
base=(exp/'v4-base.ts').read_text().split('const AIRDATA_COPY')[0]
code=base+'\nconst AIRDATA_V5_REFS='+json.dumps(refs,separators=(',',':'))+';\n'+(exp/'finish-v5.ts').read_text()
ui=(exp/'v4-base.html').read_text()
ui=ui.replace('Dựng 20 nhóm + catalog','Dựng / tiếp tục thư viện')
ui=ui.replace('Airdata · Library Builder — bản 4','Airdata · Library Builder — bản 5')
ui=ui.replace('<pre id="status">','<fig-button id="states" type="submit">Hoàn thiện states + lịch</fig-button><pre id="status">')
ui=ui.replace("const expand=document.getElementById('expand'),polish=", "const states=document.getElementById('states');const expand=document.getElementById('expand'),polish=")
ui=ui.replace('[check,apply,local,expand,polish]','[check,apply,local,expand,polish,states]')
ui=ui.replace("check.addEventListener('click'", "states.addEventListener('click',()=>send('STATES'));check.addEventListener('click'")
ui=ui.replace("if(r.action==='EXPAND')", "if(r.action==='STATES'){status.textContent='Đã hoàn thiện states và lịch.\\n'+r.counts.families+' nhóm / '+r.counts.variants+' variants.\\nKiểm tra native: '+r.qa.reduce((n,q)=>n+q.passed,0)+'/'+r.qa.reduce((n,q)=>n+q.total,0)+'.\\nBaseline được giữ nguyên. Chưa nghiệm thu.';return;}if(r.action==='EXPAND')")
(exp/'v5-code.ts').write_text(code);(exp/'v5-ui.html').write_text(ui)
print('Built v5:',len(code.encode()),'code bytes;',len(ui.encode()),'UI bytes; cached source reused.')
