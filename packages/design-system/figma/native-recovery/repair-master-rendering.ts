type RecoveryRef={family:string;id:string};
async function recoverAirdataMasterRendering(apply:boolean,refs:RecoveryRef[]){
 const baselineBefore=await baselinePilotSnapshot();const changes:{id:string;kind:string;variableId:string}[]=[],unresolved:string[]=[],moves:string[]=[];
 const roots:ComponentSetNode[]=[],nodes:SceneNode[]=[];const pages=new Map<string,PageNode>();
 for(const ref of refs){const n=await figma.getNodeByIdAsync(ref.id);if(!n||n.type!=='COMPONENT_SET'||n.parent?.type!=='PAGE')throw Error('Scope identity mismatch: '+ref.id);const page=n.parent;if(!pages.has(page.id)){await page.loadAsync();pages.set(page.id,page);}roots.push(n);}
 function visit(n:SceneNode){if(n.type==='INSTANCE')return;nodes.push(n);if('children'in n)for(const child of n.children)visit(child);}
 for(const root of roots)for(const c of root.children)visit(c);
 const textBefore=new Map<string,string>();for(const n of nodes)if(n.type==='TEXT')textBefore.set(n.id,n.characters);
 const topology=roots.map(r=>r.id+':'+r.children.map(c=>c.id).join(',')).join('|');
 if(apply){const fonts=new Map<string,FontName>();for(const n of nodes)if(n.type==='TEXT'){for(const segment of n.getStyledTextSegments(['fontName']))fonts.set(JSON.stringify(segment.fontName),segment.fontName);}for(const font of fonts.values())await figma.loadFontAsync(font);}
 const variables=new Map<string,Variable>();
 async function variable(id:string){const cached=variables.get(id);if(cached)return cached;const v=await figma.variables.getVariableByIdAsync(id);if(v)variables.set(id,v);return v;}
 const near=(a:RGB,b:RGB)=>Math.abs(a.r-b.r)<=1/510&&Math.abs(a.g-b.g)<=1/510&&Math.abs(a.b-b.b)<=1/510;
 const bindingsBefore=new Map<string,string>();let mismatches=0;
 for(const n of nodes)for(const kind of ['fills','strokes']as const){if(!(kind in n))continue;const paints=kind==='fills'?('fills'in n?n.fills:undefined):('strokes'in n?n.strokes:undefined);if(!Array.isArray(paints))continue;bindingsBefore.set(n.id+'/'+kind,JSON.stringify(paints.map((p:Paint)=>p.type==='SOLID'?(p.boundVariables||{}):{})));let modified=false;const output:Paint[]=[];
  for(const paint of paints){const p=paint as Paint;if(p.type!=='SOLID'){output.push(p);continue;}const alias=p.boundVariables?.color;if(!alias){output.push(p);continue;}const v=await variable(alias.id);if(!v){unresolved.push(n.id+'/'+alias.id);output.push(p);continue;}const resolved=v.resolveForConsumer(n);const color=resolved.value;if(resolved.resolvedType!=='COLOR'||typeof color!=='object'||color===null||!('r'in color)||!('g'in color)||!('b'in color)){unresolved.push(n.id+'/'+alias.id);output.push(p);continue;}const rgb={r:color.r,g:color.g,b:color.b};
   if(!near(p.color,rgb)){mismatches++;modified=true;changes.push({id:n.id,kind,variableId:alias.id});output.push({...p,color:rgb});}else output.push(p);
  }
  if(apply&&modified){if(kind==='fills'&&'fills'in n)n.fills=output;if(kind==='strokes'&&'strokes'in n)n.strokes=output;}
 }
 function overlaps(list:ComponentSetNode[]){let count=0;for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=list[i],b=list[j];if(a.parent!==b.parent)continue;if(Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)>1&&Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y)>1)count++;}return count;}
 const expansion=roots.filter(n=>n.parent?.id==='4085:9840');const overlapBefore=overlaps(expansion);
 if(apply&&overlapBefore){const page=pages.get('4085:9840');if(!page)throw Error('Expansion page missing');const owned=new Set(expansion.map(n=>n.id));const other=page.children.filter(n=>!owned.has(n.id));const x=other.length?Math.max(...other.map(n=>n.x+n.width))+160:160;const colWidth=Math.max(...expansion.map(n=>n.width))+160;let y=80;
  for(let i=0;i<expansion.length;i+=2){const row=expansion.slice(i,i+2);row.forEach((n,j)=>{n.x=x+j*colWidth;n.y=y;moves.push(n.id);});y+=Math.max(...row.map(n=>n.height))+160;}
 }
 let remaining=0,bindingChanges=0,textChanges=0;for(const n of nodes){if(n.type==='TEXT'&&n.characters!==textBefore.get(n.id))textChanges++;for(const kind of ['fills','strokes']as const){if(!(kind in n))continue;const paints=kind==='fills'?('fills'in n?n.fills:undefined):('strokes'in n?n.strokes:undefined);if(!Array.isArray(paints))continue;if(JSON.stringify(paints.map((p:Paint)=>p.type==='SOLID'?(p.boundVariables||{}):{}))!==bindingsBefore.get(n.id+'/'+kind))bindingChanges++;for(const paint of paints){const p=paint as Paint;if(p.type!=='SOLID'||!p.boundVariables?.color)continue;const v=await variable(p.boundVariables.color.id);if(!v)continue;const value=v.resolveForConsumer(n).value;if(typeof value==='object'&&value!==null&&'r'in value&&'g'in value&&'b'in value&&!near(p.color,{r:value.r,g:value.g,b:value.b}))remaining++;}}}
 const overlapAfter=overlaps(expansion);if(bindingChanges||textChanges||topology!==roots.map(r=>r.id+':'+r.children.map(c=>c.id).join(',')).join('|')||baselineBefore!==await baselinePilotSnapshot())throw Error('Preservation check failed');
 if(apply&&(remaining||overlapAfter||unresolved.length))throw Error('Repair incomplete: colors='+remaining+', overlap='+overlapAfter+', unresolved='+unresolved.length);
 return {apply,scannedNodes:nodes.length,masterSets:roots.length,variants:roots.reduce((n,r)=>n+r.children.length,0),mismatchesBefore:mismatches,mismatchesAfter:remaining,overlapsBefore:overlapBefore,overlapsAfter:overlapAfter,unresolved,bindingsPreserved:bindingChanges===0,textPreserved:textChanges===0,baselinePreserved:true,mutatedNodeIds:[...new Set([...changes.filter(()=>apply).map(c=>c.id),...moves])],movedSetIds:moves};
}
const recoveryPriorHandler=figma.ui.onmessage;
figma.ui.onmessage=async(message:{type?:string},props:OnMessageProperties)=>{
 if(!['AUDIT_RENDERING','REPAIR_RENDERING'].includes(message.type||'')){if(recoveryPriorHandler)await recoveryPriorHandler(message,props);return;}if(pilotBusy)return;pilotBusy=true;
 try{if(figma.fileKey&&figma.fileKey!=='MMpjP9AnveDuv43uqRxMsQ')throw Error('Wrong target file');postPilotProgress('Đang kiểm tra màu master và vị trí component sets...');const recovery=await recoverAirdataMasterRendering(message.type==='REPAIR_RENDERING',AIRDATA_RECOVERY_REFS);figma.ui.postMessage({type:'RESULT',action:'RECOVERY',...recovery});}catch(e){figma.ui.postMessage({type:'ERROR',message:String(e)});}finally{pilotBusy=false;}
};
