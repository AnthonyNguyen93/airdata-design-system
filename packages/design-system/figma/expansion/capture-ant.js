const page=await figma.getNodeByIdAsync(PICK.pageId); await page.loadAsync();
const owner=await figma.getNodeByIdAsync(PICK.id);
let variants=owner.type==='COMPONENT_SET'?owner.children:[owner];
if(PICK.family==='Avatar') variants=variants.filter(n=>!n.name.includes('Type=image'));
if(PICK.family==='Card') variants=variants.filter(n=>n.name.includes('Cover=false'));
if(PICK.family==='Result') variants=variants.filter(n=>!(/Status=40[34]|Status=500/.test(n.name)));
if(PICK.family==='Statistic') variants=variants.filter(n=>n.name.includes('Value=true'));
const selected=[],seen=new Set();
for(let k=0;k<Math.min(6,variants.length);k++){
 let best=null,score=-1;for(const v of variants){if(selected.includes(v))continue;const tokens=v.name.split(',').map(s=>s.trim());const sc=tokens.filter(t=>!seen.has(t)).length;if(sc>score){best=v;score=sc;}}
 if(best){selected.push(best);best.name.split(',').forEach(t=>seen.add(t.trim()));}
}
const nodes=[],lookup=new Map();
function capture(n){
 if(n.visible===false)return null;
 const p={};
 for(const k of ['layoutMode','primaryAxisSizingMode','counterAxisSizingMode','primaryAxisAlignItems','counterAxisAlignItems','itemSpacing','paddingTop','paddingRight','paddingBottom','paddingLeft','cornerRadius','clipsContent','opacity','strokeWeight','strokeAlign','textAlignHorizontal','textAlignVertical','fontSize','lineHeight','letterSpacing','textAutoResize','layoutAlign','layoutGrow','layoutPositioning','rotation']){
  if(k in n){const v=n[k];if(typeof v!=='symbol'&&v!==undefined&&v!==null&&v!==0&&v!==false&&v!=='NONE'&&v!=='INHERIT')p[k]=v;}
 }
 for(const k of ['fills','strokes'])if(k in n&&Array.isArray(n[k])&&n[k].length)p[k]=n[k].filter(f=>f.visible!==false).map(f=>f.type==='SOLID'?{type:f.type,color:f.color,opacity:f.opacity}:f.type.startsWith('GRADIENT')?{type:f.type,gradientTransform:f.gradientTransform,gradientStops:f.gradientStops}:({type:'SOLID',color:{r:.94,g:.96,b:.94},sourceImage:true}));
 if(n.type==='TEXT'){p.characters=n.characters;p.fontWeight=typeof n.fontWeight==='number'?n.fontWeight:400;}
 if(n.type==='VECTOR'&&'vectorPaths' in n)p.vectorPaths=n.vectorPaths;
 const children='children'in n?n.children.map(c=>capture(c)).filter(i=>i!==null):[];
 const row=[n.type,n.name,Math.round(n.x*100)/100,Math.round(n.y*100)/100,Math.round(n.width*100)/100,Math.round(n.height*100)/100,p,children];
 const hash=JSON.stringify(row);if(lookup.has(hash))return lookup.get(hash);const i=nodes.length;nodes.push(row);lookup.set(hash,i);return i;
}
const roots=selected.map(n=>({id:n.id,name:n.name,node:capture(n)}));
const data={family:PICK.family,pageId:PICK.pageId,sourceId:PICK.id,sourceFile:'dbvNE5aLRcNGpijITbzgEo',roots,nodes};
const bytes=JSON.stringify(data).length;if(bytes>47000)return {family:PICK.family,overBudget:true,bytes,variants:roots.length,nodes:nodes.length};
return data;
