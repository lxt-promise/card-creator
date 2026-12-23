const page=__PAGE__
const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}
const html=(s,status=200)=>new Response(s,{status,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
const json=(s,status)=>Response.json(s,{status,headers})
const key=code=>'cards/v1/'+code+'.json'
function validate(d){
 if(!d||!Number.isInteger(d.t)||d.t<0||d.t>12||typeof d.cut!=='boolean')return false
 for(let [k,n] of [['who',12],['msg',64],['fromName',12]])if(typeof d[k]!=='string'||d[k].length>n)return false
 if(d.wrapped!==undefined&&typeof d.wrapped!=='boolean')return false
 if(d.tone!==undefined&&(d.t!==12||!Number.isInteger(d.tone)||d.tone<0||d.tone>3))return false
 if(d.wish!==undefined&&(d.t!==12||typeof d.wish!=='string'||d.wish.length>24))return false
 if(d.age!==undefined&&(![4,11].includes(d.t)||!Number.isInteger(d.age)||d.age<1||d.age>120))return false
 if(d.date!==undefined&&(d.t!==11||typeof d.date!=='string'||!/^\d{4}\.\d{2}\.\d{2}$/.test(d.date)))return false
 if(d.photos!==undefined||d.backs!==undefined){
  if(d.t!==2||!Array.isArray(d.photos)||d.photos.length!==3||!d.photos.every(x=>typeof x==='string'&&(!x||/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(x))))return false
  if(!Array.isArray(d.backs)||d.backs.length!==3||!d.backs.every(x=>typeof x==='string'&&x.trim()&&x.length<=28)||new Set(d.backs.map(x=>x.trim())).size!==3)return false
 }
 if(d.ink!==undefined&&(![8,9].includes(d.t)||!Array.isArray(d.ink)||d.ink.length>750||!d.ink.every(p=>Array.isArray(p)&&p.length===3&&p.every((x,i)=>Number.isInteger(x)&&x>=0&&x<=[600,750,1][i]))))return false
 return typeof d.photo==='string'&&(!d.photo||/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(d.photo))
}
async function handle(req,env){
 const url=new URL(req.url),path=url.pathname
 if(path.startsWith('/assets/')&&env.ASSETS)return env.ASSETS.fetch(req)
 if(req.method==='POST'&&path==='/api/cards'){
  if(req.headers.get('Origin')&&req.headers.get('Origin')!==url.origin)return json({error:'请在本站创建贺卡'},403)
  if(!req.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'格式错误'},415)
  const limit=8000000
  if(+req.headers.get('Content-Length')>limit)return json({error:'照片过大，请换一张较小的照片'},413)
  let d
  try{
   const buf=await req.arrayBuffer()
   if(buf.byteLength>limit)return json({error:'照片过大'},413)
   d=JSON.parse(new TextDecoder().decode(buf))
  }catch{return json({error:'贺卡数据有误'},400)}
  if(!validate(d))return json({error:'请检查照片和祝福内容'},400)
  const {t,who,fromName,msg,photo,cut,photos,backs,ink,age,date,tone,wish,wrapped}=d
  const body=JSON.stringify({t,who,fromName,msg,photo,cut,photos,backs,ink,age,date,tone,wish,wrapped})
  for(let i=0;i<4;i++){
   const code=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(8)))).replaceAll('+','-').replaceAll('/','_').slice(0,10)
   const saved=await env.BUCKET.put(key(code),body,{onlyIf:{etagDoesNotMatch:'*'}})
   if(saved)return json({code,url:url.origin+'/'+code},201)
  }
  return json({error:'请稍后重试'},503)
 }
 if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405})
 if(path==='/')return html(page)
 if(path==='/robots.txt')return new Response('User-agent: *\nDisallow: /')
 if(/^\/[a-zA-Z0-9_-]{10}$/.test(path)){
  const card=await env.BUCKET.get(key(path.slice(1)))
  if(card){
   const data=(await card.text()).replaceAll('<','\\u003c')
   return html(page.replace('application/json">null',()=>'application/json">'+data))
  }
 }
 return html('<meta charset=utf-8><meta name="viewport" content="width=device-width"><body style="background:#faf8f2;text-align:center;padding:20vh 12px;color:#263e34"><h2>没有找到这张贺卡</h2>请确认链接是否完整。<p><a href="/">去冬日邮局制作贺卡</a>',404)
}
export default {async fetch(req,env){
 try{return await handle(req,env)}catch{return req.method==='POST'?json({error:'暂时无法保存，请稍后重试'},503):html('<meta charset=utf-8>暂时无法打开贺卡，请稍后刷新。',503)}
}}
