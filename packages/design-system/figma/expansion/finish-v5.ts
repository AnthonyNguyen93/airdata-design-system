type AirdataSetRef={family:string;id:string};
const AIRDATA_STATE_FAMILIES=['InputNumber','Slider','Rate','Upload','Segmented','Tag','Collapse'];
const AIRDATA_STATES=['default','hover','focus','disabled']as const;
function airdataNameFields(name:string):Record<string,string>{const out:Record<string,string>={};for(const part of name.split(',')){const at=part.indexOf('=');if(at>0)out[part.slice(0,at).trim()]=part.slice(at+1).trim();}return out;}
function airdataFieldsName(fields:Record<string,string>){return Object.entries(fields).map(([k,v])=>k+'='+v).join(', ');}
async function finishAirdataV5(refs:AirdataSetRef[]){
 const before=await baselinePilotSnapshot();
 const createdNodeIds:string[]=[],mutatedNodeIds:string[]=[],aliases:{family:string;from:string;to:string}[]=[];
 const styles=await figma.getLocalTextStylesAsync();for(const s of styles)await figma.loadFontAsync(s.fontName);
 const vars=await figma.variables.getLocalVariablesAsync();
 const token=(name:string)=>{const v=vars.find(v=>v.name===name);if(!v)throw Error('Thiếu token '+name);return v;};
 function resolveColorForConsumer(v:Variable,consumer?:SceneNode|PageNode):RGB{
  const round8=(c:number)=>Math.round(c*255)/255;
  try{
   const target=consumer||('currentPage'in figma?figma.currentPage:undefined);
   if(target&&typeof v.resolveForConsumer==='function'){
    const resolved=v.resolveForConsumer(target);
    const val=resolved?.value;
    if(typeof val==='object'&&val!==null&&'r'in val&&'g'in val&&'b'in val){
     return {r:round8(val.r),g:round8(val.g),b:round8(val.b)};
    }
   }
  }catch{}
  if(v.valuesByMode){
   for(const modeId of Object.keys(v.valuesByMode)){
    const val=v.valuesByMode[modeId];
    if(typeof val==='object'&&val!==null&&'r'in val&&'g'in val&&'b'in val){
     return {r:round8(val.r),g:round8(val.g),b:round8(val.b)};
    }
   }
  }
  return {r:1,g:1,b:1};
 }
 function boundColorPaint(v:Variable,consumer?:SceneNode|PageNode,opacity=1):SolidPaint{
  const color=resolveColorForConsumer(v,consumer);
  const bound=figma.variables.setBoundVariableForPaint({type:'SOLID',color,opacity},'color',v);
  return {...bound,opacity};
 }
 const color=(role:string,consumer?:SceneNode|PageNode)=>boundColorPaint(token('Semantic / Color / '+role),consumer);
 const brand=color('Text / Brand'),border=color('Border / Default');
 const textStyle=(bold=false,size=14)=>{const s=styles.find(s=>s.fontName.family==='Airdata UI'&&s.fontSize===size&&s.fontName.style===(bold?'SemiBold':'Regular'));if(!s)throw Error('Thiếu style Airdata UI '+size);return s;};
 const made=<T extends BaseNode>(n:T):T=>{createdNodeIds.push(n.id);return n;};
 async function label(value:string,bold=false,size=14){const t=made(figma.createText()),s=textStyle(bold,size);t.fontName=s.fontName;await t.setTextStyleIdAsync(s.id);t.characters=value;t.fills=[color('Text / Primary')];return t;}
 function frame(name:string,width:number,direction:'HORIZONTAL'|'VERTICAL'='VERTICAL'){const n=made(figma.createFrame());n.name=name;n.fills=[];n.layoutMode=direction;n.resize(width,40);n.primaryAxisSizingMode=direction==='VERTICAL'?'AUTO':'FIXED';n.counterAxisSizingMode=direction==='VERTICAL'?'FIXED':'AUTO';n.itemSpacing=16;n.clipsContent=false;return n;}
 function bindGap(n:FrameNode|ComponentNode,field:'paddingTop'|'paddingBottom'|'paddingLeft'|'paddingRight'|'itemSpacing',value:number){n[field]=value;const v=vars.find(v=>v.name==='Primitive / Space / '+value);if(v)n.setBoundVariable(field,v);}
 function restoreRefs(a:SceneNode,b:SceneNode){if('componentPropertyReferences'in a&&'componentPropertyReferences'in b&&a.componentPropertyReferences&&Object.keys(a.componentPropertyReferences).length)b.componentPropertyReferences={...a.componentPropertyReferences};if('children'in a&&'children'in b)for(let i=0;i<a.children.length;i++)restoreRefs(a.children[i],b.children[i]);}
 function setInstance(n:InstanceNode,values:Record<string,string|boolean>){const p=n.componentProperties,out:Record<string,string|boolean>={};for(const [name,value]of Object.entries(values)){const key=Object.keys(p).find(k=>k===name||k.split('#')[0]===name);if(!key)throw Error('Thiếu property '+name);out[key]=value;}n.setProperties(out);}
 function publicName(family:string,value:string){
  if(family==='Avatar')return value==='U'?'Initials':value==='99'?'Count':'Label';
  if(family==='Empty')return 'Message';
  if(family==='Card')return /chi tiết/i.test(value)?'Title':/Chuyến bay/.test(value)?'Subtitle':/More/.test(value)?'Action label':'Description';
  if(family==='Drawer')return /Chi tiết/.test(value)?'Title':/Nội dung/.test(value)?'Content':/Hủy/.test(value)?'Cancel label':'Confirm label';
  if(family==='Collapse')return /Nội dung/.test(value)?'Content':'Panel title';
  if(family==='Notification')return value.length>45?'Description':/Xác nhận|Confirm/.test(value)?'Action label':'Title';
  if(family==='InputNumber')return /^[-+\d.,]+$/.test(value)?'Value':'Addon label';
  if(family==='List')return /VN|VJ|QH/.test(value)?'Item label':/Xem thêm|loading/.test(value)?'Action label':'Title';
  if(family==='Steps')return /Hoàn tất/.test(value)?'Completed label':/Đang xử lý/.test(value)?'Current label':/Chờ xử lý/.test(value)?'Pending label':/^\d+$/.test(value)?'Step number':'Description';
  if(family==='Statistic')return /^[\d.,]+$/.test(value)?'Value':/₫|¥/.test(value)?'Currency':value.includes('%')?'Trend value':/title|Doanh thu/i.test(value)?'Title':'Trend label';
  if(family==='Segmented')return 'Option / '+value;
  if(family==='Tag')return 'Label / '+value;
  if(family==='Slider')return 'Mark / '+value;
  if(family==='Divider')return 'Label / '+value;
  if(family==='Descriptions')return 'Field / '+value;
  if(family==='Timeline')return 'Event label';
  if(family==='Upload')return /png|jpg|pdf/i.test(value)?'File name':/tải|upload/i.test(value)?'Upload label':'Description';
  return value.length>50?'Description':'Label / '+value;
 }
 const expansion=await figma.getNodeByIdAsync('4085:9840');if(!expansion||expansion.type!=='PAGE')throw Error('Thiếu Expansion');await expansion.loadAsync();
 const sets:Record<string,ComponentSetNode>={};
 for(const ref of refs){const set=await figma.getNodeByIdAsync(ref.id);if(!set||set.type!=='COMPONENT_SET')throw Error('Thiếu '+ref.family);sets[ref.family]=set;
  const definitions=set.componentPropertyDefinitions,used=new Set(Object.keys(definitions).filter(k=>!/^Text \d+/.test(k)).map(k=>k.split('#')[0]));
  for(const [key,d]of Object.entries(definitions))if(d.type==='TEXT'&&/^Text \d+(#|$)/.test(key)){
   const base=publicName(ref.family,String(d.defaultValue)).replace(/\s+/g,' ').slice(0,46);let name=base,i=2;while(used.has(name))name=base+' '+i++;used.add(name);const renamed=set.editComponentProperty(key,{name});aliases.push({family:ref.family,from:key,to:renamed});
  }
 }
 postPilotProgress('Đang hoàn thiện states cho 7 nhóm control...');
 const stateCoverage:{family:string;variants:number;states:string[]}[]=[];
 function styleState(c:ComponentNode,state:string){
  if(state==='disabled'){c.opacity=.45;c.strokes=[border];c.strokeWeight=1;}
  if(state==='hover'){c.strokes=[brand];c.strokeWeight=1;c.strokeAlign='OUTSIDE';}
  if(state==='focus'){c.strokes=[brand];c.strokeWeight=2;c.strokeAlign='OUTSIDE';}
  if(state==='default'){c.strokes=[];}
  if(state==='default'||state==='disabled')for(const n of c.findAll(n=>'strokes'in n&&Array.isArray(n.strokes)&&n.strokes.some(p=>p.type==='SOLID'&&p.boundVariables?.color?.id===token('Semantic / Color / Text / Brand').id))){if('strokes'in n)n.strokes=[border];}
  if(state!=='focus')for(const n of c.findAll(n=>/cursor|caret/i.test(n.name)))n.visible=false;
 }
 for(const family of AIRDATA_STATE_FAMILIES){const set=sets[family];let originals=set.children.filter((n):n is ComponentNode=>n.type==='COMPONENT');
  if(!originals.some(c=>'State'in airdataNameFields(c.name))){for(const c of originals){const fields=airdataNameFields(c.name);fields.State=family==='InputNumber'?(fields.Disabled==='true'?'disabled':fields.Active==='true'?'focus':'default'):'default';c.name=airdataFieldsName(fields);if(family==='InputNumber')styleState(c,fields.State);mutatedNodeIds.push(c.id);}}
  originals=set.children.filter((n):n is ComponentNode=>n.type==='COMPONENT');
  const bases=family==='InputNumber'?Array.from(new Set(originals.map(c=>airdataNameFields(c.name).Size))).map(size=>originals.find(c=>airdataNameFields(c.name).Size===size&&airdataNameFields(c.name).Disabled!=='true')).filter((c):c is ComponentNode=>Boolean(c)):originals.filter(c=>airdataNameFields(c.name).State==='default');
  for(const base of bases)for(const state of AIRDATA_STATES){const fields=airdataNameFields(base.name);fields.State=state;if(family==='InputNumber'){fields.Disabled=String(state==='disabled');fields.Active=String(state==='focus');if(set.children.some(c=>{const f=airdataNameFields(c.name);return f.Size===fields.Size&&f.State===state;}))continue;}
   const name=airdataFieldsName(fields);if(set.children.some(c=>c.name===name))continue;const clone=base.clone();set.appendChild(clone);made(clone);for(const n of clone.findAll(()=>true))createdNodeIds.push(n.id);restoreRefs(base,clone);clone.name=name;styleState(clone,state);
  }
  if(family==='InputNumber'){
   const current=set.children.filter((n):n is ComponentNode=>n.type==='COMPONENT');
   if(!current.every(c=>'Preset'in airdataNameFields(c.name))){
    const bases=new Map<string,ComponentNode>();
    for(const c of current){const f=airdataNameFields(c.name);const addon=f['<Addon']==='true'?(f['Addon>']==='true'?'both':'prefix'):(f['Addon>']==='true'?'suffix':'plain');const preset=f.Size+' / '+addon+' / '+(f.Filled==='true'?'value':'empty');if(!bases.has(preset)||f.State==='default')bases.set(preset,c);c.name=airdataFieldsName({Preset:preset,State:f.State});}
    for(const [preset,base]of bases)for(const state of AIRDATA_STATES){const name=airdataFieldsName({Preset:preset,State:state});if(set.children.some(c=>c.name===name))continue;const clone=base.clone();set.appendChild(clone);made(clone);for(const n of clone.findAll(()=>true))createdNodeIds.push(n.id);restoreRefs(base,clone);clone.name=name;clone.opacity=1;styleState(clone,state);}
   }
  }
  const components=set.children.filter((n):n is ComponentNode=>n.type==='COMPONENT');if(components.length>30)throw Error('Variant matrix quá lớn: '+family);
  const width=Math.max(...components.map(c=>c.width))+40,height=Math.max(...components.map(c=>c.height))+56;
  components.forEach((c,i)=>{c.x=24+(i%4)*width;c.y=24+Math.floor(i/4)*height;});set.resize(width*4+48,height*Math.ceil(components.length/4)+48);
  stateCoverage.push({family,variants:components.length,states:Array.from(new Set(components.map(c=>airdataNameFields(c.name).State)))});
 }
 function countOverlaps(list:ComponentSetNode[]){
  let count=0;
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
   const a=list[i],b=list[j];
   if(a.parent!==b.parent)continue;
   if(Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)>1&&Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y)>1)count++;
  }
  return count;
 }
 const expansionList=refs.map(r=>sets[r.family]).filter((n):n is ComponentSetNode=>Boolean(n)&&n.parent?.id==='4085:9840');
 const overlapBefore=countOverlaps(expansionList);
 if(overlapBefore>0){
  const owned=new Set(expansionList.map(n=>n.id));
  const other=expansion.children.filter(n=>!owned.has(n.id));
  const x=other.length?Math.max(...other.map(n=>n.x+n.width))+160:160;
  const colWidth=Math.max(...expansionList.map(n=>n.width))+160;let y=80;
  for(let i=0;i<expansionList.length;i+=2){
   const row=expansionList.slice(i,i+2);
   row.forEach((n,j)=>{n.x=x+j*colWidth;n.y=y;mutatedNodeIds.push(n.id);});
   y+=Math.max(...row.map(n=>n.height))+160;
  }
 }
 let page=figma.root.children.find(p=>p.name==='Airdata / States & DatePicker');if(!page){page=made(figma.createPage());page.name='Airdata / States & DatePicker';}await figma.setCurrentPageAsync(page);const workPage=page;
 const resolveSet=(name:string,count:number)=>{const n=workPage.children.find(n=>n.name===name);if(n&&(n.type!=='COMPONENT_SET'||n.children.length!==count))throw Error('Bộ đang dở hoặc đã sửa: '+name);return n?.type==='COMPONENT_SET'?n:null;};
 function gridSet(components:ComponentNode[],name:string,x:number,y:number,cols=4){const set=made(figma.combineAsVariants(components,workPage));set.name=name;set.description='Airdata v1 / native editable '+name+'. Airdata UI and Airdata semantic tokens. Calendar dates are review specimens, not a production date-parsing engine.';const w=Math.max(...components.map(c=>c.width))+32,h=Math.max(...components.map(c=>c.height))+48;components.forEach((c,i)=>{c.x=24+(i%cols)*w;c.y=24+Math.floor(i/cols)*h;});set.resize(w*cols+48,h*Math.ceil(components.length/cols)+48);set.x=x;set.y=y;return set;}
 const dayStates=['default','today','selected','in-range','range-start','range-end','disabled','outside','hover','focus'];
 let day=resolveSet('Airdata / Calendar Day',dayStates.length);
 if(!day){const cs:ComponentNode[]=[];for(const state of dayStates){const c=made(figma.createComponent());c.name='State='+state;c.layoutMode='HORIZONTAL';c.primaryAxisAlignItems='CENTER';c.counterAxisAlignItems='CENTER';c.resize(36,36);c.primaryAxisSizingMode='FIXED';c.counterAxisSizingMode='FIXED';c.cornerRadius=4;c.fills=[];const t=await label('6',state==='selected');c.appendChild(t);
   if(['selected','range-start','range-end'].includes(state)){c.fills=[brand];t.fills=[color('Text / On Brand')];}
   if(['in-range','hover'].includes(state))c.fills=[color('Surface / Brand Subtle')];
   if(['today','focus'].includes(state)){c.strokes=[brand];c.strokeWeight=state==='focus'?2:1;}
   if(['disabled','outside'].includes(state))t.fills=[color('Text / Disabled')];cs.push(c);
  }day=gridSet(cs,'Airdata / Calendar Day',2400,80,5);const key=day.addComponentProperty('Day label','TEXT','6');for(const c of cs)for(const t of c.findAllWithCriteria({types:['TEXT']}))t.componentPropertyReferences={characters:key};
 }
 const daySet:ComponentSetNode=day;
 const button=await figma.getNodeByIdAsync('1:548'),input=await figma.getNodeByIdAsync('4075:2462');if(!button||button.type!=='COMPONENT_SET'||!input||input.type!=='COMPONENT_SET')throw Error('Thiếu Button/Input Airdata');
 const buttonSet:ComponentSetNode=button;
 async function buttonInstance(value:string,kind='secondary'){const c=buttonSet.children.find(n=>n.type==='COMPONENT'&&n.name==='Variant='+kind+', Size=sm');if(!c||c.type!=='COMPONENT')throw Error('Thiếu Button variant');const i=made(c.createInstance());setInstance(i,{Label:value});return i;}
 function dayInstance(state:string,value:string){const c=daySet.children.find(c=>c.type==='COMPONENT'&&c.name==='State='+state);if(!c||c.type!=='COMPONENT')throw Error('Thiếu Day '+state);const i=made(c.createInstance());setInstance(i,{'Day label':value});return i;}
 async function monthView(month:number,mode:string,disabled:boolean){const f=frame('Month / '+month,296);f.itemSpacing=8;const head=frame('Month heading',296,'HORIZONTAL');head.primaryAxisAlignItems='SPACE_BETWEEN';head.appendChild(await label('‹',true,16));head.appendChild(await label('Tháng '+month+' / 2026',true,14));head.appendChild(await label('›',true,16));f.appendChild(head);
  const weekdays=frame('Weekdays',296,'HORIZONTAL');weekdays.itemSpacing=6;for(const value of ['T2','T3','T4','T5','T6','T7','CN']){const cell=frame('Weekday',36,'HORIZONTAL');cell.resize(36,24);cell.primaryAxisSizingMode='FIXED';cell.primaryAxisAlignItems='CENTER';cell.appendChild(await label(value,false,12));weekdays.appendChild(cell);}f.appendChild(weekdays);
  const first=new Date(Date.UTC(2026,month-1,1));const offset=(first.getUTCDay()+6)%7;
  for(let week=0;week<6;week++){const row=frame('Week '+(week+1),296,'HORIZONTAL');row.itemSpacing=6;for(let col=0;col<7;col++){const d=new Date(Date.UTC(2026,month-1,1-offset+week*7+col)),value=d.getUTCDate(),outside=d.getUTCMonth()!==month-1;let state=outside?'outside':disabled||d.getTime()<Date.UTC(2026,10,6)?'disabled':'default';if(!outside&&!disabled&&month===11){if(mode==='single'&&value===6)state='selected';if(mode==='range'&&value===6)state='range-start';if(mode==='range'&&value===11)state='range-end';if(mode==='range'&&value>6&&value<11)state='in-range';}row.appendChild(dayInstance(state,String(value)));}f.appendChild(row);}return f;
 }
 let panel=resolveSet('Airdata / Calendar Panel',6);
 if(!panel){const cs:ComponentNode[]=[];for(const mode of ['single','range'])for(const state of ['default','error','disabled']){const c=made(figma.createComponent());c.name='Mode='+mode+', State='+state;c.layoutMode='VERTICAL';c.itemSpacing=12;c.fills=[color('Surface / Default')];c.strokes=[state==='error'?color('Border / Error'):border];c.strokeWeight=1;c.cornerRadius=8;for(const field of ['paddingTop','paddingBottom','paddingLeft','paddingRight']as const)bindGap(c,field,16);
   const months=frame('Calendar months',mode==='range'?616:296,'HORIZONTAL');months.itemSpacing=24;months.appendChild(await monthView(11,mode,state==='disabled'));if(mode==='range')months.appendChild(await monthView(12,mode,state==='disabled'));c.appendChild(months);c.resize(mode==='range'?648:328,360);c.counterAxisSizingMode='FIXED';c.primaryAxisSizingMode='AUTO';if(state==='disabled')c.opacity=.5;cs.push(c);
  }panel=gridSet(cs,'Airdata / Calendar Panel',2400,360,2);
 }
 const panelSet:ComponentSetNode=panel;
 let picker=resolveSet('Airdata / DatePicker',12);
 if(!picker){const cs:ComponentNode[]=[];for(const mode of ['single','range'])for(const state of ['default','error','disabled'])for(const open of [false,true]){const c=made(figma.createComponent());c.name='Mode='+mode+', State='+state+', Open='+open;c.layoutMode='VERTICAL';c.itemSpacing=8;c.fills=[];c.resize(mode==='range'?648:328,44);c.counterAxisSizingMode='FIXED';c.primaryAxisSizingMode='AUTO';c.clipsContent=false;
   const inputName='Size=md, State='+(state==='disabled'?'disabled':'default')+', Validation='+(state==='error'?'error':'default')+', Content=value';const base=input.children.find(n=>n.type==='COMPONENT'&&n.name===inputName);if(!base||base.type!=='COMPONENT')throw Error('Thiếu Input '+inputName);const field=made(base.createInstance());field.name='Date value';c.appendChild(field);field.resize(328,field.height);field.isExposedInstance=true;setInstance(field,{LabelText:mode==='range'?'Khoảng ngày':'Ngày khởi hành',Value:mode==='range'?'06/11/2026 — 11/11/2026':'06/11/2026',HasLabel:true,HasHelperText:false,HasErrorMessage:false});
   if(state==='error'){const error=await label('Vui lòng chọn ngày hợp lệ.',false,12);error.fills=[color('Text / Error')];c.appendChild(error);}
   if(open){const pc=panelSet.children.find(n=>n.type==='COMPONENT'&&n.name==='Mode='+mode+', State='+state);if(!pc||pc.type!=='COMPONENT')throw Error('Thiếu Calendar panel');const calendar=made(pc.createInstance());calendar.name='Calendar';c.appendChild(calendar);const footer=frame('Picker actions',mode==='range'?648:328,'HORIZONTAL');footer.primaryAxisAlignItems='MAX';footer.itemSpacing=8;footer.appendChild(await buttonInstance('Hủy'));footer.appendChild(await buttonInstance('Áp dụng','primary'));if(state==='disabled'){footer.opacity=.45;}c.appendChild(footer);}cs.push(c);
  }picker=gridSet(cs,'Airdata / DatePicker',4000,80,2);
 }
 const pickerSet:ComponentSetNode=picker;
 const toVariant=(destinationId:string):Reaction=>({trigger:{type:'ON_CLICK'},actions:[{type:'NODE',destinationId,navigation:'CHANGE_TO',transition:{type:'DISSOLVE',easing:{type:'EASE_OUT'},duration:.12},preserveScrollPosition:false}]} as unknown as Reaction);
 for(const c of pickerSet.children){if(c.type!=='COMPONENT')continue;const f=airdataNameFields(c.name);if(f.State==='disabled')continue;const counterpart=pickerSet.children.find(n=>{const other=airdataNameFields(n.name);return other.Mode===f.Mode&&other.State===f.State&&other.Open===(f.Open==='true'?'false':'true');});if(!counterpart)throw Error('Thiếu prototype counterpart');
  if(f.Open==='false'&&!c.reactions.length){await c.setReactionsAsync([toVariant(counterpart.id)]);mutatedNodeIds.push(c.id);}
  else{const footer=c.children.find(n=>n.type==='FRAME'&&n.name==='Picker actions');if(footer&&footer.type==='FRAME'&&!footer.reactions.length){await footer.setReactionsAsync([toVariant(counterpart.id)]);mutatedNodeIds.push(footer.id);}}
 }
 postPilotProgress('Đang tự kiểm tra property, state và DatePicker...');
 const qa:{family:string;passed:number;total:number}[]=[];
 async function smoke(_set:ComponentSetNode,components:ComponentNode[],family:string){let passed=0;for(const c of components){const i=made(c.createInstance());try{const own=c.findAllWithCriteria({types:['TEXT']}).find(t=>t.componentPropertyReferences?.characters),key=own?.componentPropertyReferences?.characters;if(key){if(!(key in i.componentProperties))throw Error('Property reference thiếu trong '+family+': '+key);i.setProperties({[key]:'QA'});if(!i.findAllWithCriteria({types:['TEXT']}).some(t=>t.characters==='QA'))throw Error('Binding không cập nhật '+family);}if(i.width<=0||i.height<=0)throw Error('Instance rỗng');passed++;}finally{i.remove();}}qa.push({family,passed,total:components.length});}
 for(const [family,set]of Object.entries(sets)){const cs=set.children.filter((n):n is ComponentNode=>n.type==='COMPONENT');const samples=AIRDATA_STATE_FAMILIES.includes(family)?AIRDATA_STATES.map(state=>cs.find(c=>airdataNameFields(c.name).State===state)).filter((c):c is ComponentNode=>Boolean(c)):[cs[0]];await smoke(set,samples,family);}
 for(const c of panelSet.children){if(c.type!=='COMPONENT')continue;const expected=airdataNameFields(c.name).Mode==='range'?84:42;const cells=c.findAllWithCriteria({types:['INSTANCE']});if(cells.length!==expected)throw Error('Calendar grid sai: '+c.name+' / '+cells.length);}qa.push({family:'Calendar grids',passed:6,total:6});
 await smoke(daySet,daySet.children.filter((n):n is ComponentNode=>n.type==='COMPONENT'),'Calendar Day');
 for(const c of pickerSet.children){if(c.type!=='COMPONENT')continue;const i=made(c.createInstance());try{const field=i.children.find(n=>n.type==='INSTANCE'&&n.name==='Date value');if(!field||field.type!=='INSTANCE')throw Error('Thiếu Date Input');setInstance(field,{Value:'07/11/2026'});if(!field.findAllWithCriteria({types:['TEXT']}).some(t=>t.characters==='07/11/2026'))throw Error('Date value không cập nhật');}finally{i.remove();}}
 for(const c of pickerSet.children){if(c.type!=='COMPONENT')continue;const f=airdataNameFields(c.name);if(f.State==='disabled'&&c.reactions.length)throw Error('Disabled DatePicker có reaction');if(f.State!=='disabled'&&f.Open==='false'&&!c.reactions.length)throw Error('Thiếu open reaction');if(f.State!=='disabled'&&f.Open==='true'){const footer=c.children.find(n=>n.type==='FRAME'&&n.name==='Picker actions');if(!footer||footer.type!=='FRAME'||!footer.reactions.length)throw Error('Thiếu close reaction');}}qa.push({family:'DatePicker Value',passed:12,total:12},{family:'DatePicker prototype',passed:12,total:12});
 let review=workPage.children.find(n=>n.name==='Airdata / States & DatePicker review');
 if(!review){const board=frame('Airdata / States & DatePicker review',1600);workPage.appendChild(board);board.x=80;board.y=80;board.paddingTop=32;board.paddingBottom=32;board.paddingLeft=32;board.paddingRight=32;board.itemSpacing=28;board.fills=[color('Surface / Subtle')];board.appendChild(await label('AIRDATA / STATES & DATEPICKER',true,24));board.appendChild(await label('7 control families · default / hover / focus / disabled · native single / range calendars',false,16));
  for(const family of AIRDATA_STATE_FAMILIES){const section=frame(family,1536);section.appendChild(await label(family,true,20));const row=frame('States / '+family,1536,'HORIZONTAL');row.itemSpacing=24;for(const state of AIRDATA_STATES){const tile=frame(state,360);tile.fills=[color('Surface / Default')];tile.paddingTop=16;tile.paddingBottom=16;tile.paddingLeft=16;tile.paddingRight=16;tile.appendChild(await label(state,true,14));const component=sets[family].children.find(n=>n.type==='COMPONENT'&&airdataNameFields(n.name).State===state);if(component&&component.type==='COMPONENT'){const i=made(component.createInstance());tile.appendChild(i);const factor=Math.min(1,328/i.width,250/i.height);if(factor<1)i.rescale(factor);}row.appendChild(tile);}section.appendChild(row);board.appendChild(section);}
  const days=frame('Day states',1536,'HORIZONTAL');days.itemSpacing=20;for(const state of dayStates){const col=frame(state,128);col.appendChild(await label(state,false,12));col.appendChild(dayInstance(state,'6'));days.appendChild(col);}board.appendChild(days);
  for(const mode of ['single','range']){const section=frame('DatePicker / '+mode,1536);section.appendChild(await label('DatePicker / '+mode,true,20));const row=frame(mode+' examples',1536,'HORIZONTAL');row.itemSpacing=24;for(const state of ['default','error','disabled']){const name='Mode='+mode+', State='+state+', Open=true';const c=pickerSet.children.find(n=>n.type==='COMPONENT'&&n.name===name);if(!c||c.type!=='COMPONENT')throw Error('Thiếu mẫu DatePicker');const col=frame(state,mode==='range'?488:360);col.appendChild(await label(state,true,14));const i=made(c.createInstance());col.appendChild(i);if(i.width>col.width)i.rescale(col.width/i.width);row.appendChild(col);}section.appendChild(row);board.appendChild(section);}
  board.appendChild(await label('Prototype: click date field to open; Hủy / Áp dụng closes. Calendar selection and formatting are visual specimens; runtime date validation and React parity remain separate checks.',false,14));review=board;
 }
 const numberReview=review&&review.type==='FRAME'?review.findOne(n=>n.type==='FRAME'&&n.name==='States / InputNumber'):null;
 if(numberReview&&numberReview.type==='FRAME'){const variants=sets.InputNumber.children.filter((n):n is ComponentNode=>n.type==='COMPONENT');const preset=airdataNameFields(variants[0].name).Preset;for(const tile of numberReview.children){if(tile.type!=='FRAME')continue;const c=variants.find(c=>{const f=airdataNameFields(c.name);return f.Preset===preset&&f.State===tile.name;});const instance=tile.children.find((n):n is InstanceNode=>n.type==='INSTANCE');if(c&&instance)instance.swapComponent(c);}}
 const catalogPage=await figma.getNodeByIdAsync('4085:11742');if(!catalogPage||catalogPage.type!=='PAGE')throw Error('Thiếu catalog');await catalogPage.loadAsync();const catalog=await figma.getNodeByIdAsync('4085:11743');if(!catalog||catalog.type!=='FRAME')throw Error('Thiếu catalog board');
 const baseline=await figma.getNodeByIdAsync('0:1');if(!baseline||baseline.type!=='PAGE')throw Error('Thiếu baseline');await baseline.loadAsync();const oldSets=baseline.findAllWithCriteria({types:['COMPONENT_SET']});
 const total=oldSets.reduce((n,s)=>n+s.children.length,0)+8+Object.values(sets).reduce((n,s)=>n+s.children.length,0)+daySet.children.length+panelSet.children.length+pickerSet.children.length;
 for(const t of catalog.findAllWithCriteria({types:['TEXT']}))if(/^20 existing families \+ 20 Ant-derived families/.test(t.characters)){t.characters='20 existing Airdata families + 20 Ant-derived families + 3 Calendar/DatePicker families. Native editable variants and properties.';mutatedNodeIds.push(t.id);}
 for(const t of catalog.findAllWithCriteria({types:['TEXT']}))if(/^40 component families · 299 variants/.test(t.characters)||/^43 component families · \d+ variants/.test(t.characters)){t.characters='43 component families · '+total+' variants · Airdata UI · Airdata semantic tokens';mutatedNodeIds.push(t.id);}
 for(const [family,set]of Object.entries(sets)){const tile=catalog.findOne(n=>n.type==='FRAME'&&n.name===family+' / Showcase');if(!tile||tile.type!=='FRAME')continue;for(const t of tile.children)if(t.type==='TEXT'&&/^\d+ variants · Ant/.test(t.characters)){t.characters=set.children.length+' variants · Ant → Airdata / refined';mutatedNodeIds.push(t.id);}}
 if(!catalog.children.some(n=>n.name==='05 / Calendar & DatePicker')){const section=frame('05 / Calendar & DatePicker',1872);section.appendChild(await label('05 / Calendar & DatePicker',true,28));const row=frame('Calendar families',1872,'HORIZONTAL');row.itemSpacing=24;for(const [name,set]of [['Calendar Day',daySet],['Calendar Panel',panelSet],['DatePicker',pickerSet]]as const){const tile=frame(name+' / Showcase',608);tile.fills=[color('Surface / Default')];tile.paddingTop=24;tile.paddingLeft=24;tile.paddingRight=24;tile.paddingBottom=24;tile.appendChild(await label(name,true,24));tile.appendChild(await label(set.children.length+' native variants',false,14));const c=set.children.find(n=>n.type==='COMPONENT'&&(name!=='DatePicker'||n.name==='Mode=single, State=default, Open=true'));if(c&&c.type==='COMPONENT'){const i=made(c.createInstance());tile.appendChild(i);if(i.width>560)i.rescale(560/i.width);}row.appendChild(tile);}section.appendChild(row);const footer=catalog.children.findIndex(n=>n.name==='Scope & next checks');catalog.insertChild(footer>=0?footer:catalog.children.length,section);}
 if(await baselinePilotSnapshot()!==before)throw Error('Baseline đã thay đổi');
 workPage.selection=review?[review]:[];if(review)figma.viewport.scrollAndZoomIntoView([review]);
 return {counts:{families:43,variants:total,calendarDay:10,calendarPanel:6,datePicker:12},stateCoverage,aliases,qa,pageId:workPage.id,reviewId:review?.id,sets:[...refs.map(r=>({family:r.family,id:r.id,variants:sets[r.family].children.length})),{family:'Calendar Day',id:daySet.id,variants:10},{family:'Calendar Panel',id:panelSet.id,variants:6},{family:'DatePicker',id:pickerSet.id,variants:12}],createdNodeIds,mutatedNodeIds,baselinePreserved:true,sourceReread:false,acceptancePending:true};
}
const airdataV4Handler=figma.ui.onmessage;
figma.ui.onmessage=async(message:{type?:string},props:OnMessageProperties)=>{
 if(!['STATES','EXPAND','POLISH'].includes(message.type||'')){if(airdataV4Handler)await airdataV4Handler(message,props);return;}
 if(pilotBusy)return;pilotBusy=true;
 try{if(figma.fileKey&&figma.fileKey!=='MMpjP9AnveDuv43uqRxMsQ')throw Error('Mở đúng file Airdata DS');const r=await finishAirdataV5(AIRDATA_V5_REFS);figma.ui.postMessage({type:'RESULT',action:'STATES',...r});}catch(error){figma.ui.postMessage({type:'ERROR',message:String(error)});}finally{pilotBusy=false;}
};
