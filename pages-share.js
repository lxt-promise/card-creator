// Injected only into the static Pages build. Image bytes are already Base64.
const hashPrefix='#card1.',maxFragment=480000

const fromUrl=s=>s.replaceAll('-','+').replaceAll('_','/')
function unpackCard(hash){
 if(hash.length>maxFragment||!hash.endsWith('.end'))throw Error()
 const [meta,...images]=hash.slice(hashPrefix.length,-4).split('.')
 const bytes=Uint8Array.from(atob(fromUrl(meta)),c=>c.charCodeAt(0))
 const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
 const restore=v=>{
  if(!v)return v
  if(!/^data:image\/(png|webp|jpeg);base64$/.test(v))throw Error()
  const body=fromUrl(images.shift())
  if(!/^[A-Za-z0-9+/]+$/.test(body)||body.length%4===1)throw Error()
  return v+','+body+'='.repeat((4-body.length%4)%4)
 }
 d.photo=restore(d.photo)
 if(d.photos)d.photos=d.photos.map(restore)
 if(images.length||!validate(d))throw Error()
 return d
}
function readSharedCard(){
 const embedded=JSON.parse(document.getElementById('data').textContent)
 if(embedded||!location.hash.startsWith('#card'))return embedded
 try{
  if(!location.hash.startsWith(hashPrefix))throw Error()
  return unpackCard(location.hash)
 }catch{
  const notice=document.createElement('p')
  notice.setAttribute('role','alert')
  notice.style.cssText='padding:16px;background:#fff0de;text-align:center;color:#98382a'
  notice.textContent='贺卡链接不完整或已损坏，请复制完整链接，或请对方发送下载的 HTML 文件。'
  document.body.prepend(notice)
  return null
 }
}
window.addEventListener('hashchange',()=>location.reload())

// Load only a validated card record. Downloaded cards and earlier links work offline.
async function startPages(launch){
 const raw=document.getElementById('data')
 const code=new URLSearchParams(location.search).get('c')
 if(raw.textContent.trim()!=='null'||code===null){launch();return}
 const service='https://xmaspost.atomicburl3.chatgpt.site'
 const valid=/^[a-zA-Z0-9_-]{10}$/.test(code)
 postBoot.waiting()
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),20000)
 let missing=false
 try{
  if(!valid)throw Error()
  const res=await fetch(service+'/api/cards/'+code,{credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal})
  missing=res.status===404
  if(!res.ok)throw Error()
  const card=await res.json()
  if(!validate(card))throw Error()
  raw.textContent=JSON.stringify(card).replaceAll('<','\\u003c')
 }catch{
  const message=!valid?'链接不完整，请向寄件人确认。':missing?'没有找到这张贺卡，请确认链接。':'暂时无法连接冬日邮局，请检查网络后重试。'
  postBoot.fail(message,valid&&!missing?service+'/'+code:null,true)
  return
 }finally{clearTimeout(timer)}
 launch()
}
