// The personal tree lives on this device. A wrapped delivery carries only one snapshot.
function createWinterHome(){
 const state={on:false,sky:{tone:0,wish:''},rows:[],busy:false,link:null}
 const sample={t:3,who:'亲爱的你',msg:'愿你打开每一份礼物时，都能想起一个惦记你的人。圣诞快乐！',fromName:'冬日邮局',photo:'',cut:false}
 const wishKey='winter-post.home.v1',fallbackKey='winter-post.boxes.v1'
 let draft=12,db,storage='memory',loaded,placing=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(!sent){
  try{
   const home=JSON.parse(localStorage.getItem(wishKey))
   if([0,1,2,3].includes(home?.tone))state.sky.tone=home.tone
   if(typeof home?.wish==='string')state.sky.wish=home.wish.slice(0,24)
  }catch{}
 }else if(sent.wrapped){
  state.sky.tone=sent.tone??0
  state.rows=[{id:'delivery',data:sent}]
 }
 state.saveSky=()=>{
  if(sent)return true
  try{localStorage.setItem(wishKey,JSON.stringify(state.sky));return true}catch{return false}
 }
 const transact=(mode,work)=>new Promise((resolve,reject)=>{
  const tx=db.transaction('parcels',mode),req=work(tx.objectStore('parcels'))
  tx.oncomplete=()=>resolve(req.result)
  tx.onabort=()=>reject(tx.error)
 })
 async function restore(){
  try{
   db=await new Promise((resolve,reject)=>{
    const request=indexedDB.open('winter-post.tree.v1',1)
    request.onupgradeneeded=()=>request.result.createObjectStore('parcels',{keyPath:'id'})
    request.onsuccess=()=>resolve(request.result)
    request.onerror=request.onblocked=()=>reject(request.error)
   })
   db.onversionchange=()=>db.close()
   state.rows=(await transact('readonly',s=>s.getAll())).sort((a,b)=>b.time-a.time)
   storage='db'
  }catch{
   try{
    const rows=JSON.parse(localStorage.getItem(fallbackKey)||'[]')
    if(Array.isArray(rows))state.rows=rows
    storage='local'
   }catch{}
  }
  state.rows=state.rows.filter(r=>r?.data&&Number.isInteger(r.data.t)&&names[r.data.t])
  if(state.on)c.refreshGifts?.()
 }
 async function storeRows(next,row,remove=false){
  if(storage==='db')await transact('readwrite',s=>remove?s.delete(row.id):s.put(row))
  if(storage==='local')localStorage.setItem(fallbackKey,JSON.stringify(next))
  state.rows=next
 }
 function tree(message){
  if(!state.on&&!sent)draft=t
  state.on=true;t=12
  document.body.classList.add('atTree')
  full(true)
  if(message)c.treeNotice?.(message,5)
 }
 function edit(){
  if(sent||state.busy)return
  state.on=false;t=draft
  document.body.classList.remove('atTree')
  full(false)
  if(innerWidth<761)$('filters').scrollIntoView({block:'start'})
 }
 state.goEdit=edit
 state.boot=()=>{
  if(!sent){
   loaded=restore()
   $('goTree').onclick=()=>tree()
   $('wrap').onchange=clearLink
  }
  tree()
 }
 state.place=async data=>{
  if(placing||!validAlbum()||$('save').disabled)return
  placing=true
  $('place').disabled=true
  try{
   if(!data.who.trim()||!data.msg.trim()){
    $('feedback').textContent='请填上收件人和祝福语，再把贺卡放到树下'
    return
   }
   const row={id:Date.now()+'-'+Math.random().toString(36).slice(2),time:Date.now(),data:JSON.parse(JSON.stringify(data))}
   delete row.data.wrapped
   await loaded
   try{await storeRows([row,...state.rows],row)}
   catch{
    if(storage==='local'&&!state.rows.length){storage='memory';state.rows=[row]}
    else throw Error('save')
   }
   $('wrap').checked=true;clearLink()
   tree(storage==='memory'?'浏览器未允许存储，礼盒仅在本页有效，记得下载':'礼盒已放在树下 · 点亮起的蝴蝶结拆礼物')
   soundtrack.start();soundtrack.cue('finish')
  }catch{$('feedback').textContent='当前浏览器无法保存礼盒，请检查可用空间或下载礼盒。'}
  finally{placing=false;cutUI()}
 }
 state.isPlacing=()=>placing
 function serialize(data,template=initial){
  const body=JSON.stringify(data).replaceAll('<','\\u003c')
  return template.replace(/(<script id="data" type="application\/json">)[^<]*/,(_,start)=>start+body)
 }
 // The homepage never needs the stock photos. Only bundle the ones used by this file.
 function dependencies(d){
  if(d.t===3)return [bearUrl]
  if(d.t===2)return artwork.slice(0,3).filter((_,i)=>!d.photos?.[i])
  if(d.t===4&&d.age!=null&&!d.photo)return [artwork[3]]
  return []
 }
 async function embedImage(src,signal){
  const res=await fetch(src,{signal})
  if(!res.ok)throw Error('image')
  const blob=await res.blob()
  if(!blob.size||!/^image\/(webp|jpeg|jpg)$/i.test(blob.type))throw Error('image')
  return new Promise((resolve,reject)=>{
   const reader=new FileReader()
   reader.onload=()=>resolve([src,reader.result])
   reader.onerror=reject
   reader.readAsDataURL(blob)
  })
 }
 state.download=async(data,button=$('save'))=>{
  if(button.dataset.busy)return
  const original=button.textContent
  button.dataset.busy='1'
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),30000)
  try{
   let template=initial
   const needed=dependencies(data).filter(url=>!url.startsWith('data:'))
   if(needed.length){
    button.textContent='正在打包图片…'
    const images=await Promise.all(needed.map(url=>embedImage(url,controller.signal)))
    for(const [url,encoded] of images)template=template.replaceAll(url,()=>encoded)
   }
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([serialize(data,template)],{type:'text/html;charset=utf-8'}))
   a.download=names[data.t]+(data.wrapped?'·树下礼盒':'')+'.html'
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  }catch{
   const msg='图片未加载完整，请检查网络后重试下载。'
   if(button===$('save'))$('feedback').textContent=msg
   else{$('giftResult').hidden=false;$('giftResult').value=msg}
  }finally{
   clearTimeout(timer);button.textContent=original;delete button.dataset.busy
  }
 }
 const icon='<svg viewBox="0 0 24 24" width="21" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="8" width="20" height="4" rx="1"/><path d="M4 12v9h16v-9M12 8v13M12 8C2 9 4 0 9 4zm0 0c10 1 8-8 3-4z"/></svg>'
 const boxArt=`<svg viewBox="0 0 104 108" aria-hidden="true">
  <ellipse cx="52" cy="99" rx="49" ry="7" fill="#070d20" opacity=".42"/>
  <path d="M11 44H93V94L64 102 11 95Z" fill="var(--box)"/>
  <path d="M64 52 93 43V94L64 102Z" fill="#190827" opacity=".32"/>
  <path d="M11 50 64 56 93 48V54L64 62 11 56Z" fill="#32071a" opacity=".29"/>
  <path d="M31 53 43 54V99L31 97ZM76 52 83 49V97L76 99Z" fill="#ffcf77"/>
  <path d="M31 54 34 55V98L31 97Z" fill="#fff2ad"/>
  <g class="giftLid">
   <path d="M6 33 37 25 98 31 65 42Z" fill="var(--box)"/><path d="M6 33 37 25 98 31 65 42Z" fill="#fff8d0" opacity=".38"/>
   <path d="M6 33 65 40 98 31V49L65 59 6 51Z" fill="var(--box)"/>
   <path d="M65 40 98 31V49L65 59Z" fill="#321833" opacity=".21"/>
   <path d="M28 36 62 27 75 29 41 37V56L28 54ZM76 37 20 29 31 26 86 34V52L76 55Z" fill="#ffdc8e"/>
   <path d="M6 33 65 40 98 31" stroke="#fff0d1" fill="none" stroke-width="1.8"/>
   <g fill="none" stroke="#ffc76b" stroke-width="5"><path d="M51 33C-1 27 22-11 51 33C89-17 93 28 51 33Z"/></g>
   <path d="M51 31C-1 25 22-13 51 31C89-19 93 26 51 31Z" stroke="#fff7c8" stroke-width="2" fill="none"/>
   <path d="M52 31Q22 30 15 59L26 55Q28 41 52 31Q74 42 72 56L81 53Q74 32 52 31Z" fill="#ffdc88"/>
   <circle cx="51" cy="31" r="6" fill="#fff4bc"/>
  </g></svg>`
 state.install=(root,btn,notify,treeAgain)=>{
  const rack=root.querySelector('.giftFloor')
  let pending
  root.treeNotice=notify
  root.refreshGifts=()=>{
   rack.replaceChildren()
   const cards=state.rows.length?state.rows:[{id:'welcome',data:sample}]
   const shown=cards.slice(0,4)
   const positions=[[0],[-.54,.54],[0,-1,1],[-.48,.53,-1.49,1.54]][shown.length-1]
   shown.forEach((row,i)=>{
    const box=document.createElement('button')
    box.type='button';box.className='treeBox'
    box.style.setProperty('--x',positions[i])
    box.style.setProperty('--size',[1,.86,.74,.68][i])
    box.style.setProperty('--box',['#c73540','#318881','#ce8734','#4165ac'][i])
    box.style.zIndex=String(5-i)
    box.setAttribute('aria-label',row.id==='welcome'?'拆开冬日邮局的见面礼':'拆开给'+row.data.who+'的礼物')
    box.innerHTML=boxArt
    box.onclick=()=>open(row,i)
    rack.append(box)
   })
   btn.lastElementChild.textContent=state.rows.length>1?'礼物 '+state.rows.length:(!sent&&state.rows.length?'我的礼物':'拆礼物')
   root.querySelector('.giftHint').textContent=sent?'轻点礼盒，拆开这份心意':state.rows.length?'树下有 '+state.rows.length+' 份礼物':'拆开见面礼'
  }
  function open(row,i){
   if(state.busy)return
   state.busy=true;treeAgain()
   const box=rack.children[i]||rack.firstElementChild
   box.classList.add('untying')
   soundtrack.start();soundtrack.cue('gift')
   pending=setTimeout(()=>{
    if(!box.isConnected){state.busy=false;return}
    showParcel(row,box)
   },reduced?0:780)
  }
  function shelf(){
   const dlg=$('giftList'),list=dlg.querySelector('.parcels')
   list.replaceChildren()
   dlg.querySelector('.storageHint').textContent=storage==='memory'?'仅本次打开页面时可用':'仅保存在此浏览器，清除网站数据会移除礼盒。'
   state.rows.forEach((row,i)=>{
    const line=document.createElement('div'),read=document.createElement('button'),del=document.createElement('button')
    read.innerHTML=icon+'<b></b><small></small>'
    read.querySelector('b').textContent='给 '+row.data.who
    read.querySelector('small').textContent=names[row.data.t]+' · 拆开'
    read.onclick=()=>{dlg.close();open(row,i)}
    del.textContent='移除'
    del.onclick=async()=>{
     if(del.textContent==='移除'){del.textContent='确认移除';return}
     del.disabled=true
     try{
      await storeRows(state.rows.filter(r=>r.id!==row.id),row,true)
      root.refreshGifts()
      if(!state.rows.length)dlg.close()
      else shelf()
     }catch{del.disabled=false;del.textContent='重试'}
    }
    line.append(read,del);list.append(line)
   })
   if(!dlg.open)dlg.showModal()
  }
  btn.onclick=()=>{if(state.busy)return;if(sent||!state.rows.length)rack.firstElementChild.click();else shelf()}
  root.refreshGifts()
  root.endGifts=()=>{clearTimeout(pending);state.busy=false;delete root.refreshGifts;delete root.treeNotice;delete root.endGifts}
 }
 function showParcel(row,box){
  const dlg=$('openGift'),frame=document.createElement('iframe')
  const gift={...row.data};delete gift.wrapped
  const own=!sent&&row.id!=='welcome'
  const dl=$('giftDownload'),share=$('giftShare'),result=$('giftResult')
  result.value='';result.hidden=true;dl.hidden=!own;share.hidden=!own||!state.link
  dl.onclick=()=>state.download({...gift,wrapped:true},dl)
  share.disabled=false
  share.onclick=async()=>{
   share.disabled=true;result.hidden=false;result.value='正在生成礼盒链接…'
   try{
    const link=await state.link({...gift,wrapped:true})
    if(!frame.isConnected)return
    result.value=link;result.select()
    try{await navigator.clipboard.writeText(link);share.textContent='已复制'}catch{share.textContent='选中链接'}
   }catch{result.value='分享失败，请重试';share.disabled=false}
  }
  share.textContent='分享礼盒'
  result.onclick=()=>result.select()
  $('giftTitle').textContent=row.id==='welcome'?'冬日邮局的见面礼':names[gift.t]
  frame.title=names[gift.t]+'贺卡'
  frame.allow='microphone'
  frame.srcdoc=serialize(gift)
  dlg.append(frame)
  soundtrack.reset()
  dlg.onclose=()=>{
   result.value='';result.hidden=true;frame.remove();box.classList.remove('untying');state.busy=false
   box.focus({preventScroll:true})
  }
  dlg.showModal()
  frame.onload=()=>{
   if(!frame.isConnected)return
   frame.contentDocument.addEventListener('keydown',e=>{if(e.key==='Escape')dlg.close()})
  }
 }
 return state
}
