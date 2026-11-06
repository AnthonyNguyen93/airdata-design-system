/* Read-only localhost bridge. Serves exactly one JSON config; never code/files by URL. */
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const {validatePilotConfig}=require('./figma-pilot-config');
const PORT=43821;
function createConfigHandler(readConfig){
  return (req,res)=>{
    const host=req.headers.host;
    if(![`localhost:${PORT}`,`127.0.0.1:${PORT}`].includes(host)){res.writeHead(403);res.end('Host not allowed');return;}
    const origin=req.headers.origin;
    if(origin&&!['null','https://www.figma.com','https://figma.com'].includes(origin)){res.writeHead(403);res.end('Origin not allowed');return;}
    const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
    if(origin)headers['Access-Control-Allow-Origin']=origin;
    if(req.method==='OPTIONS'){res.writeHead(204,{...headers,'Access-Control-Allow-Methods':'GET, OPTIONS'});res.end();return;}
    if(req.method!=='GET'){res.writeHead(405,headers);res.end(JSON.stringify({error:'Read-only endpoint'}));return;}
    const pathname=new URL(req.url,'http://localhost').pathname;
    if(pathname==='/health'){res.writeHead(200,headers);res.end(JSON.stringify({ready:true}));return;}
    if(pathname!=='/pilot-config.json'){res.writeHead(404,headers);res.end(JSON.stringify({error:'Not found'}));return;}
    try{const value=readConfig();validatePilotConfig(value);res.writeHead(200,headers);res.end(JSON.stringify(value));}
    catch(error){res.writeHead(422,headers);res.end(JSON.stringify({error:error.message}));}
  };
}
function start(configPath){
  const server=http.createServer(createConfigHandler(()=>{
    if(fs.statSync(configPath).size>50000)throw new Error('Config file too large');
    return JSON.parse(fs.readFileSync(configPath,'utf8').replace(/^\uFEFF/,''));
  }));
  server.on('error',error=>{console.error(error.code==='EADDRINUSE'?'Airdata updater đang chạy ở cổng 43821.':error.message);process.exitCode=error.code==='EADDRINUSE'?0:1;});
  server.listen(PORT,'127.0.0.1',()=>console.log('Airdata updater sẵn sàng. Giữ cửa sổ này mở, rồi bấm Cập nhật trong Figma.'));
  return server;
}
if(require.main===module)start(process.argv[2]||path.resolve(__dirname,'../pilot-config.json'));
module.exports={createConfigHandler,start};
