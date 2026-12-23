const test=require('node:test'), assert=require('node:assert/strict'),server=require('./src');
test('EasyShoes HTTP',async t=>{
 server.listen(0,'127.0.0.1');
 await require('node:events').once(server,'listening');t.after(()=>server.close());
 const base='http://127.0.0.1:'+server.address().port;
 const row={id:1,option:'9',quantity:2};
 const headers={'Content-Type':'application/json',Origin:'https://luispazdev.github.io'};
 const post=body=>fetch(base+'/api/quote',{method:'POST',headers,body});
 await t.test('catalog',async()=>assert.equal((await (await fetch(base+'/api/catalog')).json()).catalog.length,6));
 await t.test('preflight',async()=>assert.equal((await fetch(base+'/api/quote',{method:'OPTIONS',headers})).headers.get('access-control-allow-origin'),headers.Origin));
 for(const [name,body,status] of [
  ['size',{items:[{...row,option:'20'}]},400],['unknown',{items:[{...row,id:99}]},400],
  ['duplicate',{items:[row,row]},400],['negative',{items:[{...row,quantity:-1}]},400],
  ['quantity',{items:[{...row,quantity:13}]},400],['empty',{items:[]},400],
  ['price override',{items:[{...row,price:1}]},400],['no personal data',{items:[row],email:'test'},400],
  ['body limit',{items:['x'.repeat(5000)]},413]
 ])await t.test(name,async()=>assert.equal((await post(JSON.stringify(body))).status,status));
 await t.test('malformed',async()=>assert.equal((await post('{')).status,400));
 await t.test('two sizes',async()=>assert.deepEqual(await (await post(JSON.stringify({items:[row,{...row,option:'8',quantity:1}]}))).json(),{total:29400,count:3,currency:'USD',simulation:true}));
});
