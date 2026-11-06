import json
from pathlib import Path
here=Path(__file__).resolve().parent;state=json.loads((here.parent/'expansion/state.json').read_text());refs=[{'family':s['family'],'id':s['id']}for s in state['entities']['sets']+state['entities']['calendarSets']]
code=(here/'base-code.ts').read_text()+'\nconst AIRDATA_RECOVERY_REFS='+json.dumps(refs,separators=(',',':'))+';\n'+(here/'repair-master-rendering.ts').read_text()
ui=(here/'base-ui.html').read_text().replace('<pre id="status">','<fig-button id="renderAudit">Kiểm tra master</fig-button><fig-button id="renderFix" type="submit">Sửa hiển thị master</fig-button><pre id="status">')
ui=ui.replace("let busy=false;","const renderAudit=document.getElementById('renderAudit'),renderFix=document.getElementById('renderFix');let busy=false;")
ui=ui.replace('[check,apply,local,expand,polish,states]','[check,apply,local,expand,polish,states,renderAudit,renderFix]')
ui=ui.replace("check.addEventListener('click'","renderAudit.addEventListener('click',()=>send('AUDIT_RENDERING'));renderFix.addEventListener('click',()=>send('REPAIR_RENDERING'));check.addEventListener('click'")
ui=ui.replace("if(r.action==='STATES')","if(r.action==='RECOVERY'){status.textContent=(r.apply?'Đã sửa':'Đã kiểm tra')+' master.\\nMàu sai: '+r.mismatchesBefore+' → '+r.mismatchesAfter+'.\\nSets chồng lấn: '+r.overlapsBefore+' → '+r.overlapsAfter+'.\\nGiữ token, text, overrides và baseline.';return;}if(r.action==='STATES')")
(here/'code.ts').write_text(code);(here/'ui.html').write_text(ui);print(len(code.encode()),len(ui.encode()))
