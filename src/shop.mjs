export const catalog = [
 ['Motion 01','Sport','sporthome',9800,'Chalk / Tangerine'],
 ['Court 02','Sport','sportshoes',11200,'Scarlet / Black'],
 ['Derby 03','Casual','casualhome',12500,'Cognac / Sand'],
 ['Street 04','Casual','casualshoes',8900,'Forest / White'],
 ['Rush 05','Fashion','fashionhome',10500,'Signal / White'],
 ['Studio 06','Fashion','dressshoes',15800,'Ink / Onyx']
].map(([name,category,img,price,detail],i)=>({id:i+1,name,category,img,price,detail,options:['6','7','8','9','10','11','12']}));

export function quote(body) {
  if (!Array.isArray(body?.items) || Object.keys(body).length!==1 ||
      body.items.length<1 || body.items.length>42) return null;
  const seen=new Set();
  let total=0, count=0;
  for(const row of body.items){
    if(!row || Object.keys(row).length!==3) return null;
    const {id,option,quantity}=row;
    const product=catalog.find(item=>item.id===id);
    if(!product?.options.includes(option) || !Number.isInteger(quantity) ||
        quantity<1 || quantity>12 || seen.has(id+':'+option)) return null;
    seen.add(id+':'+option);
    total+=product.price*quantity;
    count+=quantity;
  }
  return {total,count,currency:'USD',simulation:true};
}

export async function handle(req){
  const headers={'Content-Type':'application/json','Cache-Control':'no-store',
    'Access-Control-Allow-Origin':'https://luispazdev.github.io',
    'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers':'Content-Type'};
  const respond=(status,value)=>new Response(JSON.stringify(value),{status,headers});
  const path=new URL(req.url).pathname;
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(req.method==='GET' && path==='/') return respond(200,{service:'EasyShoes demo',version:3});
  if(req.method==='GET' && path==='/api/catalog')return respond(200,{catalog});
  if(req.method==='POST' && path==='/api/quote'){
    if(req.headers.get('content-type')?.split(';')[0]!=='application/json')return respond(415,{error:'Use JSON'});
    try{
      const input=await req.text();
      if(input.length>4096)return respond(413,{error:'Too large'});
      const result=quote(JSON.parse(input));
      if(result)return respond(200,result);
    }catch{}
    return respond(400,{error:'Invalid cart'});
  }
  return respond(404,{error:'Unknown route'});
}
export default {fetch:handle};
