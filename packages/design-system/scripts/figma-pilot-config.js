/* Declarative, bounded configuration. No expressions, arbitrary node IDs or JS. */
function validatePilotConfig(config) {
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  const keys = (value, expected, path) => {
    if (!object(value) || Object.keys(value).some(k => !expected.includes(k)) || expected.some(k => !Object.prototype.hasOwnProperty.call(value,k))) throw new Error(`Cấu hình không hợp lệ: ${path}`);
  };
  const string = (value, max, path) => { if(typeof value!=='string'||!value.trim()||value.length>max)throw new Error(`Nội dung không hợp lệ: ${path}`); };
  keys(config,['schemaVersion','revision','targetFileKey','reviewTitle','table','form'],'root');
  if(config.schemaVersion!==1)throw new Error('Phiên bản cấu hình chưa được runner hỗ trợ.');
  if(config.targetFileKey!=='MMpjP9AnveDuv43uqRxMsQ')throw new Error('Cấu hình dành cho file Figma khác.');
  string(config.revision,80,'revision');string(config.reviewTitle,100,'reviewTitle');
  keys(config.table,['headers','rows'],'table');
  if(!Array.isArray(config.table.headers)||config.table.headers.length!==5)throw new Error('Cần đúng 5 tiêu đề cột.');
  config.table.headers.forEach((v,i)=>string(v,40,`header ${i}`));
  if(!Array.isArray(config.table.rows)||config.table.rows.length!==4)throw new Error('Cần đúng 4 dòng dữ liệu mẫu.');
  config.table.rows.forEach((row,i)=>{if(!Array.isArray(row)||row.length!==5)throw new Error(`Dòng ${i+1} cần 5 ô.`);row.forEach((v,j)=>string(v,80,`row ${i} col ${j}`));});
  keys(config.form,['reference','departureDate','origin','destination','requiredMessage'],'form');
  for(const key of Object.keys(config.form))string(config.form[key],key==='requiredMessage'?140:70,`form.${key}`);
  if(JSON.stringify(config).length>12000)throw new Error('Cấu hình quá lớn.');
  return config;
}

async function applyAirdataPilotConfig(figma, config, buildResult) {
  validatePilotConfig(config);
  if(figma.fileKey&&figma.fileKey!==config.targetFileKey)throw new Error('Đang mở sai file Figma.');
  const page=figma.root.children.find(p=>p.name==='Pilot / Airdata Evolution');
  if(!page)throw new Error('Thiếu page Pilot.');
  await figma.setCurrentPageAsync(page);
  const review=await figma.getNodeByIdAsync(buildResult.reviewId);
  if(!review||review.parent!==page||review.name!=='Pilot / Table & Form Review')throw new Error('Không tìm thấy board Pilot đúng.');
  const ids=buildResult.sets||{tables:'4045:2249',forms:'4045:2338',datePicker:'4045:2265'};
  const tables=await figma.getNodeByIdAsync(ids.tables),forms=await figma.getNodeByIdAsync(ids.forms),dates=await figma.getNodeByIdAsync(ids.datePicker);
  for(const set of [tables,forms,dates])if(!set||set.type!=='COMPONENT_SET'||set.parent!==page)throw new Error('Master Pilot không đúng; chưa cập nhật.');
  const defaults={headers:['Chuyến bay','Hành trình','Khởi hành','Trạng thái','Tổng tiền'],rows:[
    ['VN 216','HAN → SGN','08:30 · 06/11','Đã xác nhận','2.450.000 ₫'],
    ['VJ 503','HAN → DAD','09:15 · 06/11','Đã xuất vé','1.280.000 ₫'],
    ['QH 203','HAN → PQC','10:45 · 06/11','Chờ xuất vé','1.950.000 ₫'],
    ['VN 725','SGN → CXR','12:10 · 06/11','Không khả dụng','1.650.000 ₫']]};
  const operations=[];
  function property(node,name,value,original){
    if(!node||node.type!=='INSTANCE')throw new Error(`Thiếu instance ${name}`);
    const keys=Object.keys(node.componentProperties).filter(k=>k.split('#')[0]===name);
    if(keys.length!==1)throw new Error(`Property ${name} thiếu hoặc không rõ.`);
    operations.push({node,key:keys[0],value,original});
  }
  function text(node,value,original){if(!node||node.type!=='TEXT')throw new Error('Thiếu text Pilot');operations.push({node,key:'characters',value,original});}
  text(review.children.find(n=>n.type==='TEXT'),config.reviewTitle,'Airdata · Pilot Review');
  for(const table of tables.children){
    const header=table.children.find(n=>n.name==='Header');if(!header)throw new Error('Thiếu Header');
    for(let i=1;i<6;i++)property(header.children[i],'Text',config.table.headers[i-1],defaults.headers[i-1]);
    if(table.variantProperties.State==='populated')for(let row=0;row<4;row++){
      const booking=table.children.find(n=>n.name===`Booking ${row+1}`);if(!booking)throw new Error('Thiếu dòng dữ liệu mẫu');
      for(let col=1;col<6;col++)property(booking.children[col],'Text',config.table.rows[row][col-1],defaults.rows[row][col-1]);
    }
  }
  async function inputValue(node,value,original){
    const main=await node.getMainComponentAsync();
    const wired=main&&main.parent&&main.parent.name==='Pilot / Input (wired)';
    property(node,wired?'Value':'Placeholder',value,original);
  }
  for(const date of dates.children)await inputValue(date.children.find(n=>n.type==='INSTANCE'),config.form.departureDate,'06/11/2026');
  for(const form of forms.children){
    const flight=form.children.find(n=>n.name==='Flight Fields'),route=form.children.find(n=>n.name==='Route Fields');
    if(!flight||!route)throw new Error('Thiếu nhóm trường Form');
    if(form.variantProperties.Validation==='default')await inputValue(flight.children[0],config.form.reference,'AD26HN');
    property(flight.children[1],'ValueText',config.form.origin,'HAN · Nội Bài');
    property(route.children[0],'ValueText',config.form.destination,'SGN · Tân Sơn Nhất');
    if(form.variantProperties.Validation==='error')text(form.children.find(n=>n.name==='Pilot Error Message'),config.form.requiredMessage,'Vui lòng nhập mã đặt chỗ.');
  }
  // Resolve every target and load all unique fonts before applying any operation.
  const fonts=new Map();
  for(const op of operations){const texts=op.node.type==='TEXT'?[op.node]:op.node.findAllWithCriteria({types:['TEXT']});
    for(const n of texts)for(const s of n.getStyledTextSegments(['fontName']))fonts.set(JSON.stringify(s.fontName),s.fontName);
  }
  for(const font of fonts.values())await figma.loadFontAsync(font);
  const changed=[],preserved=[];
  for(const op of operations){
    const current=op.node.type==='TEXT'?op.node.characters:op.node.componentProperties[op.key].value;
    const metadataKey=`airdataPilotConfig:${op.key}`;
    const previous=op.node.getPluginData(metadataKey);
    const managed=previous?JSON.parse(previous):op.original;
    if(current!==managed&&current!==op.value){preserved.push({id:op.node.id,property:op.key});continue;}
    if(current!==op.value){
      if(op.node.type==='TEXT')op.node.characters=op.value;else op.node.setProperties({[op.key]:op.value});
      changed.push({id:op.node.id,property:op.key});
    }
    op.node.setPluginData(metadataKey,JSON.stringify(op.value));
  }
  review.setPluginData('airdataPilotConfigRevision',config.revision);
  return {revision:config.revision,updated:changed.length,preservedDesignerEdits:preserved.length,
    changed,preserved,mutatedNodeIds:[review.id,...operations.map(op=>op.node.id)],nativeVisualQAPending:true};
}
if(typeof module!=='undefined')module.exports={validatePilotConfig,applyAirdataPilotConfig};
