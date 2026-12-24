import worker from './dist/server/index.js'
import assert from 'node:assert/strict'
const db=new Map(),env={BUCKET:{async put(k,v){if(db.has(k))return null;db.set(k,v);return true},async get(k){return db.has(k)?new Response(db.get(k)):null}}}
const api=(p,body)=>worker.fetch(new Request('https://example.org'+p,body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{}),env)
for(let t=0;t<13;t++){
 let d={t,photo:'',cut:false,msg:'</script>雪$&',who:'你',fromName:'我'}
 if(t===3||t===12)d.wrapped=true
 if(t===12)Object.assign(d,{tone:2,wish:'一起看雪'})
 if(t===4)d.age=28
 if(t===11)Object.assign(d,{age:28,date:"2026.12.19"});if(t===2)Object.assign(d,{photos:["","",""],backs:["a","b","c"]});if(t===8)d.ink=[[1,2,0],[300,450,1]];const res=await api('/api/cards',d);assert.equal(res.status,201)
 const {code}=await res.json();assert.equal(code.length,10)
 const s=await (await api('/'+code)).text();assert.deepEqual(JSON.parse(s.match(/application\/json">([^<]+)/)[1]),d)
 assert.ok(s.includes('function createWinterHome()')&&s.includes('function openStarlight()'))
 for(const script of s.matchAll(/<script type="text\/javascript">([\s\S]*?)<\/script>/g))new Function(script[1])
 new Function(s.split('<script>')[1].split('</script>')[0])
}
assert.equal(db.size,13);assert.equal((await api('/api/cards',{t:13})).status,400);assert.equal((await api('/xxxxxxxxxx')).status,404)
for(const invalid of [{wrapped:'yes'},{tone:-1},{tone:4},{wish:'a'.repeat(25)},{wish:{}},{t:4,tone:1}]){
 const response=await api('/api/cards',{t:12,who:'你',fromName:'我',msg:'平安',cut:false,photo:'',...invalid})
 assert.equal(response.status,400)
}
console.log('13 cards passed')

import vm from 'node:vm'
import fs from 'node:fs'
const page=fs.readFileSync('docs/index.html','utf8')
const script=page.split('<script>')[1].split('</script>')[0]
new Function(script)
const ctx=vm.createContext({TextEncoder,TextDecoder,atob,btoa,window:{addEventListener(){}}})
vm.runInContext(script.slice(0,script.indexOf('function launchCard(){')),ctx)
assert.ok(!script.includes('function packCard')&&!script.includes('localShare'))
function legacyCard(d){
 const bytes=Buffer.from(JSON.stringify({...d,photo:'data:image/webp;base64'}))
 return '#card1.'+bytes.toString('base64url')+'.'+Buffer.alloc(75,255).toString('base64url')+'.end'
}
for(const stored of db.values()){
 const d=JSON.parse(stored)
 d.photo='data:image/webp;base64,'+Buffer.alloc(75,255).toString('base64')
 const fragment=legacyCard(d)
 assert.deepEqual(JSON.parse(JSON.stringify(ctx.unpackCard(fragment))),d)
 assert.throws(()=>ctx.unpackCard(fragment.slice(0,-3)))
 assert.throws(()=>ctx.unpackCard(legacyCard({...d,t:99})))
}
console.log('13 legacy links passed')

const pages='https://lxt-promise.github.io'
const fromPages=(path,opts={})=>worker.fetch(new Request('https://example.org/api/cards'+path,{...opts,headers:{Origin:pages,...opts.headers}}),env)
const pre=await fromPages('',{method:'OPTIONS',headers:{'Access-Control-Request-Method':'POST'}})
assert.equal(pre.status,204)
assert.equal(pre.headers.get('Access-Control-Allow-Origin'),pages)
assert.equal(pre.headers.get('Access-Control-Allow-Methods'),'POST')
for(const [key,value] of db){
 const id=key.split('/').pop().split('.')[0]
 const result=await fromPages('/'+id)
 assert.equal(result.headers.get('Access-Control-Allow-Origin'),pages)
 assert.match(result.headers.get('Cache-Control'),/no-store/)
 assert.deepEqual(await result.json(),JSON.parse(value))
}
const rejected=await fromPages('/zzzzzzzzzz',{headers:{Origin:'https://elsewhere.example'}})
assert.equal(rejected.status,403)
assert.equal(rejected.headers.has('Access-Control-Allow-Origin'),false)
assert.equal((await fromPages('/zzzzzzzzzz')).status,404)
assert.equal((await fromPages('/bad')).status,404)
const sample={t:3,photo:'',msg:'平安',who:'你',fromName:'我',wrapped:true,cut:false}
const created=await fromPages('',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(sample)})
assert.equal(created.status,201)
assert.equal(created.headers.get('Access-Control-Allow-Origin'),pages)
assert.deepEqual(await(await fromPages('/'+(await created.json()).code)).json(),sample)
console.log('Pages API and 13 round trips passed')

const raw={textContent:'null'}
let loads=0,launches=0
const launch=()=>launches++
const messages=[]
Object.assign(ctx,{AbortController,URLSearchParams,setTimeout,clearTimeout,
 location:{search:'?c=abcdef1234',hash:''},
 document:{getElementById:()=>raw},postBoot:{waiting(){},fail(m){messages.push(m)}},
 fetch:async u=>{
  loads++
  assert.equal(u,'https://xmaspost.atomicburl3.chatgpt.site/api/cards/abcdef1234')
  return Response.json({...sample,msg:'</script>祝福'})
 }
})
await ctx.startPages(launch)
assert.equal(loads,1)
assert.equal(launches,1)
assert.ok(!raw.textContent.includes('<'))
assert.equal(ctx.readSharedCard().msg,'</script>祝福')
await ctx.startPages(launch)
assert.equal(launches,2)
assert.equal(loads,1)
raw.textContent='null'
ctx.location.search='?c=bad'
await ctx.startPages(launch)
assert.equal(loads,1)
assert.equal(launches,2)
ctx.location.search='?c=abcdef1234'
ctx.fetch=async()=>Response.json({t:99})
await ctx.startPages(launch)
assert.equal(launches,2)
assert.equal(raw.textContent,'null')
assert.equal(messages.length,2)
console.log('Pages loading and offline fallback passed')

// The editor must remain hidden until either a complete card or a painted sky is ready.
function checkFirstPaint(html){
 assert.match(html,/^<!doctype html><html [^>]*data-boot="loading"/)
 assert.ok(html.indexOf('id="winterBoot"')<html.indexOf('<header>'))
 assert.doesNotMatch(html,/data:image\/(?:webp|jpeg);base64,[a-zA-Z0-9+/]{1000}/)
 const source=html.split('<script id="bootLogic">')[1].split('</script>')[0]
 function init(){
  const events={},nodes={bootText:{},bootRetry:{hidden:true}}
  const root={hidden:true,removeAttribute(k){assert.equal(k,'data-boot');this.hidden=false}}
  const win={addEventListener(k,fn){events[k]=fn},removeEventListener(k){delete events[k]}}
  const doc={...win,documentElement:root,getElementById:id=>nodes[id]}
  const gate=new Function('window','document','setTimeout','clearTimeout',source+'\nreturn postBoot')(win,doc,fn=>{events.slow=fn},()=>{})
  return {gate,root,events,nodes}
 }
 const a=init()
 a.events.DOMContentLoaded()
 assert.ok(a.root.hidden&&!a.nodes.bootRetry.hidden)
 const b=init()
 b.gate.waiting()
 b.events.DOMContentLoaded()
 b.events.slow()
 assert.ok(b.root.hidden&&!b.nodes.bootRetry.hidden)
 b.gate.start()
 assert.ok(b.root.hidden&&b.nodes.bootRetry.hidden)
 b.gate.ready()
 assert.equal(b.root.hidden,false)
 b.events.slow()
 assert.equal(b.nodes.bootRetry.hidden,true)
}
checkFirstPaint(await (await api('/')).text())
console.log('First paint and interrupted loads passed')
checkFirstPaint(page)
