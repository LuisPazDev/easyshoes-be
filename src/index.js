const http=require('node:http');
const server=http.createServer(async(req,res)=>{
  try {
    const {handle}=await import('./shop.mjs');
    let size=0;
    const parts=[];
    for await(const part of req) {
      size+=part.length;
      if(size>4096){res.writeHead(413);res.end();return;}
      parts.push(part);
    }
    const reply=await handle(new Request('http://localhost'+req.url,{
      method:req.method,headers:req.headers,body:size?Buffer.concat(parts):undefined
    }));
    res.writeHead(reply.status,Object.fromEntries(reply.headers));
    res.end(Buffer.from(await reply.arrayBuffer()));
  }catch{res.writeHead(400);res.end();}
});
module.exports=server;
if(require.main===module)server.listen(Number(process.env.PORT||3000),process.env.PORT?'0.0.0.0':'127.0.0.1');
