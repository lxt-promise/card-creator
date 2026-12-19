// Injected only into the static Pages build. Image bytes are already Base64.
const hashPrefix='#card1.',maxFragment=480000
const toUrl=s=>s.replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
const fromUrl=s=>s.replaceAll('-','+').replaceAll('_','/')
function packCard(card){
 const images=[]
 const meta=JSON.stringify(card,(_,v)=>{
  if(typeof v==='string'&&/^data:image\/(png|webp|jpeg);base64,/.test(v)&&v.length>64){
   const [header,body]=v.split(',')
   images.push(toUrl(body))
   return header
  }
  return v
 })
 const bytes=new TextEncoder().encode(meta)
 return hashPrefix+[toUrl(btoa(String.fromCharCode(...bytes))),...images].join('.')+'.end'
}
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
async function shareImage(src,side,alpha){
 if(!src||src.length<3000)return src
 const img=new Image()
 await new Promise((ok,fail)=>{img.onload=ok;img.onerror=()=>fail(Error('照片读取失败'));img.src=src})
 const scale=Math.min(1,side/Math.max(img.width,img.height))
 const canvas=document.createElement('canvas')
 canvas.width=Math.max(1,Math.round(img.width*scale))
 canvas.height=Math.max(1,Math.round(img.height*scale))
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
 let out=canvas.toDataURL('image/webp',.65)
 if(!alpha&&!out.startsWith('data:image/webp'))out=canvas.toDataURL('image/jpeg',.67)
 return out.length<src.length?out:src
}
async function localShare(data){
 const base=location.origin+location.pathname
 for(const side of [480,320,200]){
  const card={...data,photo:await shareImage(data.photo,side,data.cut)}
  if(data.photos)card.photos=await Promise.all(data.photos.map(src=>shareImage(src,Math.round(side*.7),false)))
  const fragment=packCard(card)
  if(fragment.length<60000||side===200){
   if(fragment.length>maxFragment)throw Error('照片过大，请下载 HTML 文件分享')
   return base+fragment
  }
 }
}
