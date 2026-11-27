type ExpansionProps = {
 layoutMode?:'NONE'|'HORIZONTAL'|'VERTICAL'; primaryAxisSizingMode?:'AUTO'|'FIXED';counterAxisSizingMode?:'AUTO'|'FIXED';
 primaryAxisAlignItems?:'MIN'|'MAX'|'CENTER'|'SPACE_BETWEEN';counterAxisAlignItems?:'MIN'|'MAX'|'CENTER'|'BASELINE';
 itemSpacing?:number;paddingTop?:number;paddingRight?:number;paddingBottom?:number;paddingLeft?:number;
 cornerRadius?:number;clipsContent?:boolean;opacity?:number;strokeWeight?:number;strokeAlign?:'INSIDE'|'CENTER'|'OUTSIDE';
 textAlignHorizontal?:'LEFT'|'CENTER'|'RIGHT'|'JUSTIFIED';textAlignVertical?:'TOP'|'CENTER'|'BOTTOM';fontSize?:number;
 lineHeight?:LineHeight;letterSpacing?:LetterSpacing;textAutoResize?:TextNode['textAutoResize'];layoutAlign?:'INHERIT'|'STRETCH';layoutGrow?:number;
 layoutPositioning?:'AUTO'|'ABSOLUTE';rotation?:number;fills?:ExpansionPaint[];strokes?:ExpansionPaint[];characters?:string;fontWeight?:number;vectorPaths?:VectorPaths;
};
type ExpansionPaint=Paint & {sourceImage?:boolean};
type ExpansionRow=[string,string,number,number,number,number,ExpansionProps,number[]];
type ExpansionSource={family:string;pageId:string;sourceId:string;sourceFile:string;roots:{id:string;name:string;node:number}[];nodes:ExpansionRow[]};
type ExpansionResult={family:string;id:string;variants:number;sourceId:string;sourceVariants:string[]};
async function buildAirdataExpansion(sources:ExpansionSource[],polishExisting=false){
 if(sources.length!==20||sources.some(s=>!Array.isArray(s.nodes)||!s.roots.length))throw Error('Thiếu bộ nguồn Ant đã lưu.');
 const before=await baselinePilotSnapshot();
 const vars=await figma.variables.getLocalVariablesAsync();
 const variable=(name:string)=>{const v=vars.find(x=>x.name===name);if(!v)throw Error('Thiếu token '+name);return v;};
 const semantic=(role:string)=>variable('Semantic / Color / '+role);
 const brand=semantic('Text / Brand');
 const findRole=(pattern:RegExp,fallback:Variable)=>vars.find(v=>v.resolvedType==='COLOR'&&v.name.startsWith('Semantic / Color /')&&pattern.test(v.name))||fallback;
 const danger=findRole(/Text.*(Danger|Error)/i,brand),warning=findRole(/Text.*Warning/i,brand),success=findRole(/Text.*Success/i,brand);
 const styles=await figma.getLocalTextStylesAsync();
 for(const style of styles)await figma.loadFontAsync(style.fontName);
 const fonts=await figma.listAvailableFontsAsync();
 for(const style of ['Regular','SemiBold']){if(!fonts.some(f=>f.fontName.family==='Airdata UI'&&f.fontName.style===style))throw Error('Thiếu Airdata UI '+style);await figma.loadFontAsync({family:'Airdata UI',style});}
 const made:string[]=[],results:ExpansionResult[]=[],newStyles:string[]=[],newSetIds=new Set<string>();
 const customStyles=new Map<string,TextStyle>();
 const textStyle=async(size:number,weight:number)=>{
  const face=weight>=550?'SemiBold':'Regular',key=size+'/'+face;
  let style=customStyles.get(key)||styles.find(s=>s.fontName.family==='Airdata UI'&&s.fontName.style===face&&s.fontSize===size);
  if(!style){const name='Typography / Expansion / '+size+' / '+face;style=styles.find(s=>s.name===name)||figma.createTextStyle();if(!style.name){style.name=name;}style.name=name;style.fontName={family:'Airdata UI',style:face};style.fontSize=size;style.lineHeight={unit:'PERCENT',value:150};newStyles.push(style.id);styles.push(style);}
  customStyles.set(key,style);return style;
 };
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
 function paint(p:ExpansionPaint,kind:'fill'|'stroke'|'text',consumer?:SceneNode|PageNode):Paint{
  if(p.type!=='SOLID')return p;
  const {r,g,b}=p.color;let token:Variable;
  if(Math.max(r,g,b)-Math.min(r,g,b)<.1){
   if(r>.97)token=semantic('Surface / Default');
   else if(kind==='fill'&&(p.opacity??1)<.15)token=semantic('Surface / Subtle');
   else if(kind==='stroke')token=semantic('Border / Default');
   else if(r>.75)token=semantic('Surface / Subtle');
   else if(kind==='text')token=semantic((p.opacity??1)<.4?'Text / Disabled':(p.opacity??1)<.7?'Text / Secondary':'Text / Primary');
   else token=semantic(r>.45?'Text / Tertiary':'Text / Primary');
  }else if(r>g*1.35&&r>b*1.35)token=danger;
  else if(r>.7&&g>.35&&b<.45)token=warning;
  else if(g>r*1.3&&g>b*1.1)token=success;
  else token=brand;
  let opacity=p.opacity??1;
  if(kind!=='text'&&Math.max(r,g,b)>.9&&Math.min(r,g,b)>.65&&Math.max(r,g,b)-Math.min(r,g,b)>.1){token=semantic('Surface / Brand Subtle');opacity=1;}
  return boundColorPaint(token,consumer||targetPage,opacity);
 }
 const bindNumber=(node:FrameNode|ComponentNode,field:'paddingTop'|'paddingRight'|'paddingBottom'|'paddingLeft'|'itemSpacing'|'cornerRadius',value:number)=>{
  const v=field==='cornerRadius'?vars.find(v=>v.name===(value<=4?'Radius / Sm':'Radius / Md')):vars.find(v=>v.name==='Primitive / Space / '+value);
  if(v&&value>0)node.setBoundVariable(field,v);
 };
 let page=figma.root.children.find(p=>p.name==='Airdata / Expansion v1');
 if(!page){page=figma.createPage();page.name='Airdata / Expansion v1';made.push(page.id);}
 await figma.setCurrentPageAsync(page);const targetPage=page;
 let familyY=80;
 for(const source of sources){
  postPilotProgress('Đang dựng '+source.family+' ('+(results.length+1)+'/20)...');
  const setName='Airdata / '+source.family;
  const existing=targetPage.children.find(n=>n.name===setName);
  if(existing){if(existing.type!=='COMPONENT_SET'||existing.children.length!==source.roots.length)throw Error('Bộ '+source.family+' đang dở; cần kiểm tra trước khi chạy lại.');results.push({family:source.family,id:existing.id,variants:existing.children.length,sourceId:source.sourceId,sourceVariants:source.roots.map(r=>r.id)});familyY=Math.max(familyY,existing.y+existing.height+120);continue;}
  const familyMade:SceneNode[]=[];
  async function nodeAt(index:number,root=false):Promise<SceneNode>{
   const [type,name,x,y,w,h,p,children]=source.nodes[index];
   let n:SceneNode;
   if(root)n=figma.createComponent();
   else if(type==='TEXT')n=figma.createText();
   else if(type==='VECTOR'&&p.vectorPaths?.length)n=figma.createVector();
   else if(type==='ELLIPSE')n=figma.createEllipse();
   else if(type==='RECTANGLE')n=figma.createRectangle();
   else n=figma.createFrame();
   familyMade.push(n);made.push(n.id);n.name=name;
   if('fills'in n)n.fills=[];
   if('strokes'in n)n.strokes=[];
   if(n.type==='TEXT'){
    const size=p.fontSize||14;const style=await textStyle(size,p.fontWeight||400);
    n.fontName=style.fontName;await n.setTextStyleIdAsync(style.id);n.characters=p.characters||'';
    n.textAlignHorizontal=p.textAlignHorizontal||'LEFT';n.textAlignVertical=p.textAlignVertical||'TOP';
    n.textAutoResize='HEIGHT';n.resize(Math.max(w,1),Math.max(h,size*1.5));if(p.textAutoResize==='WIDTH_AND_HEIGHT'||h<=size*1.8)n.textAutoResize='WIDTH_AND_HEIGHT';
   }else{
    if(n.type==='VECTOR'&&p.vectorPaths)n.vectorPaths=p.vectorPaths;
    if('resize'in n)n.resize(Math.max(w,.01),Math.max(h,.01));
   }
   if('fills'in n)n.fills=(p.fills||[]).map(f=>paint(f,n.type==='TEXT'?'text':'fill',n));
   if('fills'in n&&(type==='BOOLEAN_OPERATION'||(type==='INSTANCE'&&children.length===1&&source.nodes[children[0]][0]==='VECTOR')))n.fills=[];
   if('strokes'in n)n.strokes=(p.strokes||[]).map(f=>paint(f,'stroke',n));
   if('strokeWeight'in n)n.strokeWeight=p.strokeWeight??1;
   if('strokeAlign'in n)n.strokeAlign=p.strokeAlign||'INSIDE';
   if('cornerRadius'in n&&typeof p.cornerRadius==='number')n.cornerRadius=p.cornerRadius;
   n.opacity=p.opacity??1;
   if(n.type==='FRAME'||n.type==='COMPONENT'){
    n.clipsContent=p.clipsContent||false;
    for(const childIndex of children){const child=await nodeAt(childIndex);n.appendChild(child);const row=source.nodes[childIndex];child.x=row[2];child.y=row[3];}
    if(p.layoutMode&&p.layoutMode!=='NONE'){
     n.layoutMode=p.layoutMode;n.primaryAxisAlignItems=p.primaryAxisAlignItems||'MIN';n.counterAxisAlignItems=p.counterAxisAlignItems||'MIN';
     for(const key of ['paddingTop','paddingRight','paddingBottom','paddingLeft','itemSpacing']as const){const value=key==='itemSpacing'?(p[key]||0):Math.max(0,p[key]||0);n[key]=value;bindNumber(n,key,value);}
     n.resize(Math.max(w,.01),Math.max(h,.01));
     for(let ci=0;ci<n.children.length;ci++){const child=n.children[ci],cp=source.nodes[children[ci]][6];if('layoutPositioning'in child&&cp.layoutPositioning==='ABSOLUTE')child.layoutPositioning='ABSOLUTE';else{if('layoutAlign'in child)child.layoutAlign=cp.layoutAlign||'INHERIT';if('layoutGrow'in child)child.layoutGrow=cp.layoutGrow||0;}}
     n.primaryAxisSizingMode=p.primaryAxisSizingMode||'FIXED';n.counterAxisSizingMode=p.counterAxisSizingMode||'FIXED';
    }
    if(typeof p.cornerRadius==='number')bindNumber(n,'cornerRadius',p.cornerRadius);
   }
   n.x=x;n.y=y;return n;
  }
  const components:ComponentNode[]=[];
  try{
   for(let i=0;i<source.roots.length;i++){
    const root=source.roots[i];const n=await nodeAt(root.node,true);if(n.type!=='COMPONENT')throw Error('Sai loại component');
    n.name=root.name.includes('=')?root.name.replace(/,\s*/g,', '):'Variant=default';
    n.description='Airdata '+source.family+'. Adapted from Ant Design native component '+root.id+'; Airdata UI and Airdata semantic variables. Source: https://www.figma.com/design/'+source.sourceFile+'/?node-id='+root.id.replace(':','-');
    components.push(n);
   }
   const set=figma.combineAsVariants(components,targetPage);made.push(set.id);newSetIds.add(set.id);set.name=setName;set.description='Airdata v1 / '+source.family+'. '+components.length+' representative variants rebuilt as editable layers from Ant Design. Original variant structure is retained. '+source.sourceFile+' / '+source.sourceId+'. Library draft; code parity and complete state coverage pending.';
   const textKeys=new Map<string,string>();for(const c of components){const occurrence=new Map<string,number>();for(const t of c.findAllWithCriteria({types:['TEXT']})){if(!t.characters.trim())continue;const signature=t.name+' / '+t.characters;const count=(occurrence.get(signature)||0)+1;occurrence.set(signature,count);const identity=signature+' / '+count;let key=textKeys.get(identity);if(!key){key=set.addComponentProperty('Text '+(textKeys.size+1),'TEXT',t.characters);textKeys.set(identity,key);}t.componentPropertyReferences={...t.componentPropertyReferences,characters:key};}}
   const colW=Math.max(...components.map(n=>n.width))+48;const rowH=Math.max(...components.map(n=>n.height))+48;
   components.forEach((n,i)=>{n.x=24+(i%2)*colW;n.y=24+Math.floor(i/2)*rowH;});
   set.resize(colW*Math.min(2,components.length)+48,rowH*Math.ceil(components.length/2)+48);set.x=160;set.y=familyY;familyY+=set.height+140;
   results.push({family:source.family,id:set.id,variants:components.length,sourceId:source.sourceId,sourceVariants:source.roots.map(r=>r.id)});
  }catch(error){for(const node of familyMade.reverse())if(!node.removed)node.remove();throw Error(source.family+': '+String(error));}
 }

 const propertyQA:{family:string;passed:boolean}[]=[];const polishedIds:string[]=[];
 for(const source of sources){
  const result=results.find(r=>r.family===source.family);if(!result)throw Error('Thiếu bộ mới');
  const owner=await figma.getNodeByIdAsync(result.id);if(!owner||owner.type!=='COMPONENT_SET')throw Error('Sai bộ component');
  if(!polishExisting&&!newSetIds.has(owner.id))continue;
  const componentOwner:ComponentSetNode=owner;const definitions=owner.componentPropertyDefinitions;
  for(const root of source.roots){
   const name=root.name.includes('=')?root.name.replace(/,\s*/g,', '):'Variant=default';
   const variant=owner.children.find(n=>n.name===name);if(!variant||variant.type!=='COMPONENT')throw Error('Không tìm thấy variant '+name);
   const patch=AIRDATA_GEOMETRY_PATCHES.find(p=>p.family===source.family&&p.rootId===root.id);
   function walk(n:SceneNode,index:number,path:number[]){
    const row=source.nodes[index],p=row[6];
    const extra=patch?.changes.find(c=>c.path.join('/')===path.join('/'))?.patch;
    if(extra){if('isMask'in n&&extra.isMask)n.isMask=true;if('maskType'in n&&extra.maskType)n.maskType=extra.maskType;if('opacity'in n&&extra.opacity===0)n.opacity=0;if('topLeftRadius'in n&&extra.radii){n.topLeftRadius=extra.radii[0];n.topRightRadius=extra.radii[1];n.bottomRightRadius=extra.radii[2];n.bottomLeftRadius=extra.radii[3];}}
    if('fills'in n)n.fills=(p.fills||[]).map(f=>paint(f,n.type==='TEXT'?'text':'fill'));
    if('fills'in n&&(row[0]==='BOOLEAN_OPERATION'||(row[0]==='INSTANCE'&&row[7].length===1&&source.nodes[row[7][0]][0]==='VECTOR')))n.fills=[];
    if('strokes'in n)n.strokes=(p.strokes||[]).map(f=>paint(f,'stroke'));
    if(n.type==='TEXT'){
     const original=p.characters||'',desired=AIRDATA_COPY[original]||original;
     if(n.characters===original||n.characters===desired){
      const key=n.componentPropertyReferences?.characters;
      if(key&&definitions[key]?.defaultValue===original&&original!==desired)componentOwner.editComponentProperty(key,{defaultValue:desired});
      n.characters=desired;
      if(p.textAutoResize==='WIDTH_AND_HEIGHT'||row[5]<=(p.fontSize||14)*1.8)n.textAutoResize='WIDTH_AND_HEIGHT';
      else{n.textAutoResize='HEIGHT';n.resize(Math.max(row[4],1),Math.max(row[5],(p.fontSize||14)*1.5));}
      if(original.includes('Swap')&&n.parent?.type==='FRAME'){n.parent.strokes=[];n.parent.fills=[paint({type:'SOLID',color:{r:.97,g:.97,b:.97}},'fill')];}
     }
    }
    if(n.type==='FRAME'||n.type==='COMPONENT'){
     n.clipsContent=Boolean(p.clipsContent);
     const children=n.children;if(children.length!==row[7].length)throw Error('Cấu trúc nguồn khác tại '+source.family+'/'+path.join('/'));
     for(let i=0;i<children.length;i++){
      const child=children[i],cr=source.nodes[row[7][i]],cp=cr[6];walk(child,row[7][i],[...path,i]);
      if('layoutPositioning'in child&&n.layoutMode!=='NONE'&&cp.layoutPositioning==='ABSOLUTE'){child.layoutPositioning='ABSOLUTE';child.x=cr[2];child.y=cr[3];}
      else if(n.layoutMode==='NONE'){child.x=cr[2];child.y=cr[3];}
     }
    }
   }
   walk(variant,root.node,[]);polishedIds.push(variant.id);
  }
  const components=owner.children.filter((n):n is ComponentNode=>n.type==='COMPONENT');
  const colW=Math.max(...components.map(n=>n.width))+48,rowH=Math.max(...components.map(n=>n.height))+48;
  components.forEach((n,i)=>{n.x=24+(i%2)*colW;n.y=24+Math.floor(i/2)*rowH;});owner.resize(colW*Math.min(2,components.length)+48,rowH*Math.ceil(components.length/2)+48);
  const qaComponent=components.find(c=>c.findAllWithCriteria({types:['TEXT']}).length>0)||components[0];const instance=qaComponent.createInstance();made.push(instance.id);
  try{const visibleText=qaComponent.findAllWithCriteria({types:['TEXT']}).find(t=>t.componentPropertyReferences?.characters);const textKey=visibleText?.componentPropertyReferences?.characters;let passed=true;if(textKey){instance.setProperties({[textKey]:'QA Airdata'});passed=instance.findAllWithCriteria({types:['TEXT']}).some(t=>t.characters==='QA Airdata');}if(!passed)throw Error(source.family+': Text property không cập nhật');propertyQA.push({family:source.family,passed});}finally{instance.remove();}
 }

 const avatarSource=sources.find(s=>s.family==='Avatar');const avatarResult=results.find(s=>s.family==='Avatar');
 if(avatarSource&&avatarResult){const avatar=await figma.getNodeByIdAsync(avatarResult.id);if(avatar&&avatar.type==='COMPONENT_SET'){for(const root of avatarSource.roots){const name=root.name.replace(/,\s*/g,', '),variant=avatar.children.find(n=>n.name===name);if(variant&&variant.type==='COMPONENT'){const row=avatarSource.nodes[root.node];variant.resize(row[4],row[5]);variant.primaryAxisSizingMode='FIXED';variant.counterAxisSizingMode='FIXED';variant.setBoundVariable('cornerRadius',null);variant.cornerRadius=root.name.includes('Shape=circle')?100:2;}}}}
 let packedY=80;for(const result of results){const set=await figma.getNodeByIdAsync(result.id);if(set&&set.type==='COMPONENT_SET'){set.x=160;set.y=packedY;packedY+=set.height+140;}}
 postPilotProgress('Đang ghép catalog 40 nhóm component...');
 const baseline=await figma.getNodeByIdAsync('0:1');if(!baseline||baseline.type!=='PAGE')throw Error('Thiếu baseline');await baseline.loadAsync();
 const original=baseline.findAllWithCriteria({types:['COMPONENT_SET']});
 const all:{family:string;node:ComponentSetNode;source:string}[]=[];
 for(const set of original){
  const family=set.name.split('/').pop()?.trim()||set.name;
  let node=set;
  if(family==='Input'){const n=await figma.getNodeByIdAsync('4075:2462');if(n?.type==='COMPONENT_SET')node=n;}
  if(family==='Checkbox'){const n=await figma.getNodeByIdAsync('4072:1973');if(n?.type==='COMPONENT_SET')node=n;}
  all.push({family,node,source:'Airdata existing'});
 }
 for(const r of results){const n=await figma.getNodeByIdAsync(r.id);if(n?.type==='COMPONENT_SET')all.push({family:r.family,node:n,source:'Ant → Airdata / new'});}
 if(all.length!==40)throw Error('Catalog không đủ 40 nhóm.');
 let catalogPage=figma.root.children.find(p=>p.name==='Airdata / Catalog v1');if(!catalogPage){catalogPage=figma.createPage();catalogPage.name='Airdata / Catalog v1';made.push(catalogPage.id);}
 await figma.setCurrentPageAsync(catalogPage);
 let board=catalogPage.children.find(n=>n.name==='Airdata / Component catalog v1');
 if(board&&board.type!=='FRAME')throw Error('Catalog có xung đột.');
 if(!board){
  const layout=(name:string,width:number,direction:'VERTICAL'|'HORIZONTAL'='VERTICAL')=>{const f=figma.createFrame();made.push(f.id);f.name=name;f.layoutMode=direction;f.fills=[];f.itemSpacing=24;f.resize(width,100);f.primaryAxisSizingMode='AUTO';f.counterAxisSizingMode='FIXED';return f;};
  const fill=(n:GeometryMixin,role:string)=>{n.fills=[boundColorPaint(semantic(role),n as SceneNode)];};
  const text=async(value:string,size=16,bold=false)=>{const t=figma.createText();made.push(t.id);const s=await textStyle(size,bold?600:400);t.fontName=s.fontName;await t.setTextStyleIdAsync(s.id);t.characters=value;fill(t,'Text / Primary');return t;};
  const root=layout('Airdata / Component catalog v1',2000);catalogPage.appendChild(root);root.x=160;root.y=160;root.paddingTop=64;root.paddingBottom=64;root.paddingLeft=64;root.paddingRight=64;root.itemSpacing=32;fill(root,'Surface / Subtle');root.clipsContent=false;
  const header=layout('Airdata / Library overview',1872);fill(header,'Surface / Default');header.paddingTop=32;header.paddingBottom=32;header.paddingLeft=32;header.paddingRight=32;
  header.appendChild(await text('AIRDATA / DESIGN SYSTEM',14,true));header.appendChild(await text('Built for travel. Ready to compose.',40,true));
  header.appendChild(await text('40 component families · '+all.reduce((sum,x)=>sum+x.node.children.length,0)+' variants · Airdata UI · Airdata semantic tokens',24,true));
  header.appendChild(await text('20 existing families + 20 Ant-derived families. Editable components, native variant properties and exposed text.',16));
  header.appendChild(await text('Library draft v1 · Baseline preserved · Design acceptance and code parity pending',14));root.appendChild(header);
  const cats=[{name:'01 / Actions & navigation',names:['Button','IconButton','Breadcrumb','Tabs','Pagination','Menu','Steps','Segmented']},{name:'02 / Forms & input',names:['Input','Textarea','Checkbox','Radio','Switch','Select','Combobox','InputNumber','Slider','Rate','Upload']},{name:'03 / Data & content',names:['Avatar','Badge','Card','Collapse','Descriptions','Divider','List','Statistic','Tag','Timeline']},{name:'04 / Feedback & overlays',names:['Alert','Spinner','Progress','Tooltip','Popover','Dialog','Drawer','Notification','Result','Empty','Skeleton']}];
  for(const cat of cats){
   const section=layout(cat.name,1872);section.appendChild(await text(cat.name,28,true));root.appendChild(section);
   const members=cat.names.map(name=>all.find(a=>a.family===name)).filter((a):a is typeof all[number]=>Boolean(a));
   if(members.length!==cat.names.length)throw Error('Không tìm thấy '+cat.names.filter(n=>!all.some(a=>a.family===n)).join(', '));
   for(let row=0;row<members.length;row+=3){const rowFrame=layout(cat.name+' / Row '+row,1872,'HORIZONTAL');rowFrame.counterAxisSizingMode='AUTO';rowFrame.primaryAxisAlignItems='MIN';section.appendChild(rowFrame);
    for(const item of members.slice(row,row+3)){
     const card=layout(item.family+' / Showcase',608);fill(card,'Surface / Default');card.cornerRadius=12;card.paddingTop=24;card.paddingBottom=24;card.paddingLeft=24;card.paddingRight=24;card.itemSpacing=16;
     rowFrame.appendChild(card);card.appendChild(await text(item.family,24,true));card.appendChild(await text(item.node.children.length+' variants · '+item.source,14));
     const preview=layout('Instances / '+item.family,560);preview.resize(560,330);preview.primaryAxisSizingMode='FIXED';preview.counterAxisSizingMode='FIXED';preview.primaryAxisAlignItems='CENTER';preview.counterAxisAlignItems='CENTER';preview.itemSpacing=20;card.appendChild(preview);
     const count=item.node.children[0].height<110?Math.min(3,item.node.children.length):1;
     for(let j=0;j<count;j++){const index=count===1?0:Math.min(item.node.children.length-1,Math.round(j*(item.node.children.length-1)/Math.max(count-1,1)));const c=item.node.children[index];if(c.type!=='COMPONENT')continue;const instance=c.createInstance();made.push(instance.id);preview.appendChild(instance);const factor=Math.min(1,520/instance.width,((300-(count-1)*20)/count)/instance.height);if(factor<1)instance.rescale(factor);}
     card.appendChild(await text('Native component instances · edit properties in Figma',12));
    }
   }
  }
  const footer=layout('Scope & next checks',1872);footer.appendChild(await text('Next: complete states, document usage, verify code parity.',24,true));footer.appendChild(await text('Table / Form / DatePicker and the 36-glyph Airdata icon pilot remain on Pilot / Airdata Evolution.',16));footer.appendChild(await text('Ant source: dbvNE5aLRcNGpijITbzgEo · Source node IDs retained in component descriptions. No library publishing performed.',14));root.appendChild(footer);
  board=root;made.push(...root.findAllWithCriteria({types:['INSTANCE']}).map(n=>n.id));
 }
 if(!board||board.type!=='FRAME')throw Error('Catalog không hợp lệ.');
 for(const preview of board.findAll(n=>n.type==='FRAME'&&n.name.startsWith('Instances / '))){if(preview.type!=='FRAME')continue;const instances=preview.children.filter((n):n is InstanceNode=>n.type==='INSTANCE');if(preview.name==='Instances / Drawer'){for(const n of instances){const main=await n.getMainComponentAsync();const masterText=main?.findAllWithCriteria({types:['TEXT']})[0],instanceText=n.findAllWithCriteria({types:['TEXT']})[0];if(masterText&&instanceText&&typeof masterText.fontSize==='number'&&typeof instanceText.fontSize==='number'){const factor=masterText.fontSize/instanceText.fontSize;if(factor>1.01)n.rescale(factor);}n.resize(520,300);}}else{const h=(300-Math.max(0,instances.length-1)*20)/Math.max(1,instances.length);for(const n of instances){const factor=Math.min(1,520/n.width,h/n.height);if(factor<.999)n.rescale(factor);}}}

 if(await baselinePilotSnapshot()!==before)throw Error('Baseline inventory thay đổi.');
 figma.currentPage.selection=[board];figma.viewport.scrollAndZoomIntoView([board]);
 const counts={families:40,newFamilies:results.length,newVariants:results.reduce((n,r)=>n+r.variants,0),totalCatalogVariants:all.reduce((n,r)=>n+r.node.children.length,0)};
 return {counts,pageId:targetPage.id,catalogPageId:catalogPage.id,catalogId:board.id,sets:results,textStylesCreated:newStyles,createdNodeIds:made,baselinePreserved:true,sourceCached:true,propertyQA,polishedIds,acceptancePending:true};
}
