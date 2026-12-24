// Interactive celestial card. World units are relative to the height of the tree.
function openStarlight(){
 const home=winter.on,details=home?winter.sky:skyState
 const fullscreen=document.body.classList.contains('full')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const D=document, find=q=>c.querySelector(q)
 const palettes=[
  ['松绿金','#55ffd4','#078d83','#ffce66','#ffa36d','#ac1433','#285778'],
  ['冰川蓝','#abf9ff','#427aea','#e4e9ff','#85d7ff','#6866df','#365caa'],
  ['玫瑰金','#ffcfba','#cd5679','#ffe68c','#ffa3bb','#a41e38','#85365e'],
  ['紫藤星','#f3caff','#9067ff','#f9cb79','#bdabff','#73237c','#563f9b']
 ]
 const glyphs={
   sky:'<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-32 12 12)"/><circle cx="12" cy="12" r="7"/><path d="M19 1v5m-2.5-2.5h5"/>',
   fire:'<path d="M12 2v5m0 5v10m-7-5 4-4m6-4 4-4m-4 8 4 4M5 5l4 4m-7 2h4m12 0h4"/>',
   wish:'<path d="M12 1.8l3.1 6.4 7 1-5 5 1.2 7L12 18l-6.3 3.2 1.2-7-5-5 7-1Z"/>',
   mail:'<rect x="2" y="4.5" width="20" height="15" rx="2.3"/><path d="m3 6 9 7 9-7M3 18l6-7m12 7-6-7"/>',
   tone:'<path d="M4 18A10 10 0 1 1 22 10q0 4-5 4h-2a2 2 0 0 0-1 4q2 4-3 4-5-.3-7-4Z"/><circle cx="7" cy="10" r="1.2"/><circle cx="12" cy="6" r="1.2"/><circle cx="17" cy="9" r="1.2"/>'
 }
 if(home)glyphs.mail='<rect x="2" y="8" width="20" height="4" rx="1"/><path d="M4 12v9h16v-9M12 8v13M12 8C2 9 4 0 9 4zm0 0c10 1 8-8 3-4z"/>'
 const controls=[['sky','星云'],['tone','换色'],['fire','烟花'],['wish','许愿'],['mail',home?'拆礼物':'拆信']]
 c.className='card cosmos';c.style.background='#070f23'
 c.removeAttribute('role');c.removeAttribute('tabindex')
 c.innerHTML=`<canvas class="universe" tabindex="0" role="img" aria-label="3D 星空圣诞树。方向键旋转，空格放烟花，回车打开。"></canvas>
 <div class="stellarHead"><div class="starBrand">✦　${home?"冬日邮局　":""}WINTER POST　✦</div><h2>Merry<span> Christmas</span></h2><div class="dedicate"><b></b></div>
 ${home&&!sent?'<button class="makeCard" type="button"><svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" stroke-width="1.55"><path d="M15 5l4 4m-7 7-6 2 2-6L18 2l4 4zM11 4H3v17h17v-8"/></svg>制作贺卡<span>→</span></button>':''}</div>
 ${home?'<div class="giftPlinth"><div class="giftFloor"></div><div class="giftHint"></div></div>':''}
 <div class="starPanel"><div class="starGuide" role="status"></div><div class="starDock">${controls.map(([key,title])=>'<button data-do="'+key+'" type="button"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">'+glyphs[key]+'</svg><span>'+title+'</span></button>').join('')}</div></div>
 <button class="skyWish" hidden type="button" aria-label="展开树上的心愿纸条"><svg viewBox="0 0 72 80" aria-hidden="true">
 <path d="M36 2 Q29 14 35 25" fill="none" stroke="#ffda86" stroke-width="1.8"/><circle cx="36" cy="4" r="3.5" fill="#ffeba4"/>
 <path d="M13 17H59V63L48 75H13Z" fill="#fff1ce" stroke="#f6d69c" stroke-width="1.7"/>
 <path d="M17 21H55V61L46 71H17Z" fill="none" stroke="#c79551" stroke-width=".9" stroke-dasharray="2,2"/>
 <path d="M48 75V63H59Z" fill="#d4a369"/><path d="M13 28H59" stroke="#b73c30" stroke-width="3"/>
 <path d="M35 28C11 26 23 9 35 28C48 8 56 27 35 28Z" stroke="#ac3630" stroke-width="2.5" fill="none"/>
 <circle cx="35" cy="28" r="3" fill="#e3a749"/><path d="M36 36L39.2 44 48 45 41 51 43 60 36 55 29 60 31 51 24 45 33 44Z" fill="#d6a14b"/><path d="M35 39L33 47 27 46Z" fill="#ffee90"/>
 </svg></button>
 <button class="skyView" type="button" aria-label="全屏预览">⛶</button>
 <div class="starModal" hidden><section role="dialog" aria-modal="true" aria-label="星光来信与许愿"><button class="starClose" aria-label="关闭">×</button>
 <div class="starLetter"><div class="starSeal">✦</div><small>WINTER POST　·　星光来信</small>
 <div class="wishPhoto"></div><b id="outwho"></b><p id="outmsg"></p><div class="starSign">—— <span id="outfromName"></span></div></div>
 <div class="wishRead" hidden><div class="starSeal">✦</div><small>WINTER POST　·　星愿笺</small><p></p><button type="button" class="wishEdit">修改心愿</button><button type="button" class="unpin">摘下纸条</button></div>
 <form class="starForm"><div class="starSeal">✦</div><label for="wishText">把心愿挂上树</label><div class="wishOptions"></div>
 <input id="wishText" maxlength="24" autocomplete="off" aria-label="心愿内容" placeholder="也可以写下自己的心愿，最多 24 字" required><small></small><button type="submit">挂上心愿</button></form>
 </section></div>`
 const view=find('canvas'), g=view.getContext('2d',{alpha:false})
 const b=k=>find('[data-do="'+k+'"]'),modal=find('.starModal'),form=find('.starForm'),pin=find('.skyWish'),guide=find('.starGuide')
 const twopi=Math.PI*2, {cos,sin,pow,sqrt,min,max,abs}=Math
 const lerp=(a,b,t)=>a+(b-a)*t,limit=v=>min(1,max(0,v)),smooth=x=>{x=limit(x);return x*x*(3-2*x)}
 const tmp=(w,h=w)=>{let a=D.createElement('canvas');a.width=w;a.height=h;return a}
 let rnd=61531
 const random=()=>((rnd=rnd*16807%2147483647)/2147483647)
 const list=(n,f)=>Array.from({length:n},(_,j)=>f(j))
 const gradient=(ctx,x,y,r,colors)=>{
   const q=ctx.createRadialGradient(x,y,0,x,y,r)
   colors.forEach(([n,v])=>q.addColorStop(n,v));return q
 }
 const disc=(ctx,x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,r,0,twopi);ctx.fillStyle=col;ctx.fill()}
 const nebula=(ctx,x,y,w,h,angle,color)=>{
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(w,h)
  ctx.fillStyle=gradient(ctx,0,0,1,[[0,color],[1,color.slice(0,7)+'00']]);ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 const sprite=(color,kind=0)=>{
   const a=tmp(64),ctx=a.getContext('2d')
   if(kind===1){
    disc(ctx,32,32,30,gradient(ctx,22,15,48,[[0,'#fffcee'],[.12,'#ffffffcc'],[.18,color],[.56,color],[.85,'#361925'],[1,color]]))
    disc(ctx,32,32,30,gradient(ctx,32,32,30,[[0,'#39152500'],[.8,'#28132b44'],[1,'#fff2ba88']]))
    disc(ctx,22,16,5,'#fffdde')
   }else{
    disc(ctx,32,32,32,gradient(ctx,32,32,32,[[0,'#ffffff'],[.095,color],[.18,color+'a8'],[.38,color+'3e'],[1,color+'00']]))
    if(kind===2){
     ctx.fillStyle='#fffeed';ctx.beginPath()
     for(let i=0;i<8;i++){let a=i*twopi/8,r=i%2?2.8:30;ctx.lineTo(32+r*cos(a),32+r*sin(a))}
     ctx.fill()
    }
   }
   return a
 }
 let pal=details.tone,colors,glints,baubles,bg
 let W,H,X,Y,S,wide,scale,now=0,last=0,spin=0,angle=.17,lean=.03,swirl=reduced?0:1,galaxy=false
 let runId=0,closed=false,onScreen=true,down=null,hold=0,noticeUntil=0,lastTap=-10,flight=-12,photoPos=null,fire=[],focusBefore
 const coords=list(4200,i=>{
   // Tiered fir branches and an independent four-arm spiral, both in 3D.
   let a=random()*twopi,k=i%9,u=pow(random(),.64),level=(k+u)/9
   let h=(k+u*2)/(9+1),r=(.034+.384*level)*(.21+.79*sqrt(u))*(.48+.52*sqrt(random()))
   r*=.94+.065*sin(11*a+k)+.045*cos(a*19)
   let rad=.555*pow(random(),.82),turn=i%3*twopi/3+rad*12+.51*(random()+random()-1)
   return {r,h:h+.018*sin(11*a+k)*u,a,rad,turn,z:(random()-.5)*(.115-rad*.15),t:random()*6,size:.001+pow(random(),3)*.0042,kind:i%17===0?2:i%4===0?0:1}
 })
 const beads=list(64,i=>{const h=.145+.83*(i+.5)/64;return{h,r:.016+.376*h,a:i*2.3999,s:.007+random()*.009}})
 const lights=list(510,i=>{let h=.033+.96*i/510;return {h,r:.022+.44*h,a:twopi*(4.75*h+.085)}})
 const dust=list(310,i=>({x:random(),y:random(),r:random(),a:random()*twopi}))
 const stars=list(130,i=>[random(),random(),random(),random()*6])
 const skyWish=()=>{pin.hidden=!details.wish||galaxy}
 const standard=()=>galaxy?'拖动旋转星云 · 点夜空放烟花':details.wish?'轻点小纸条，读一读心愿':'拖动旋转 · 轻点树顶换色 · 长按许愿'
 function notify(text,sec=2.8){guide.textContent=text;noticeUntil=now+sec}
 function sky(){
  let prevSeed=rnd;rnd=193
  bg=tmp(view.width,view.height)
  const ctx=bg.getContext('2d')
  ctx.scale(scale,scale)
  let grad=ctx.createLinearGradient(0,0,0,H)
  grad.addColorStop(0,'#030619');grad.addColorStop(.55,'#0c1631');grad.addColorStop(1,'#060b1c')
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
  nebula(ctx,X,Y+S*.56,S*.85,S*.86,0,colors[6]+'89')
  nebula(ctx,W*.08,H*.58,W*.55,H*.75,-.3,'#491f5d46')
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<40;i++){
   const a=random(),x=a*W,y=H*(.48-.42*a+.12*random()+.055*sin(9*a))
   nebula(ctx,x,y,S*(.22+.39*random()),S*(.025+.21*random()),-.42,(i%3===0?'#984f9e':colors[6])+'1c')
  }
  for(let i=0;i<(wide?4400:1800);i++){
   let x=random(),y=i%2===1?random():.54-.42*x+.055*sin(x*9)+.25*(random()+random()-1)
   ctx.globalAlpha=.13+.85*random()
   disc(ctx,W*x,H*y,(.18+pow(random(),7)*1.12)*max(.8,S/540),i%6===1?'#ffe1aa':'#bddafa')
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  for(let j=0;j<3;j++){
   ctx.fillStyle=['#101931','#0a1026','#060a17'][j];ctx.beginPath()
   for(let i=0;i<=220;i++){
    let d=i/220,y=H*(.79+.063*j+.031*sin(18*d+j*2)+.016*random()-.09*(1-sin(d*Math.PI)))
    ctx.lineTo(d*W,y)
   }
   ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill()
  }
  nebula(ctx,X,Y+S*1.08,S*.84,S*.175,0,colors[6]+'bd')
  nebula(ctx,X,Y+S*1.08,S*.62,S*.08,0,'#ffbf7545')
  rnd=prevSeed
 }
 function setPalette(){
   colors=palettes[pal]
   glints=[colors[1],colors[2],colors[3],colors[4],'#ffdb93','#aecfff'].map(x=>sprite(x))
   baubles=[colors[5],colors[3],colors[4]].map(x=>sprite(x,1))
   if(W)sky()
 }
 const spark=sprite('#ffe6a4',2)
 const draw=(s,x,y,size,alpha=1)=>{g.globalAlpha=limit(alpha);g.drawImage(s,x-size/2,y-size/2,size,size)}
 const stage=c.closest('.stage'), viewport=window.visualViewport
 function resize(){
   if(fullscreen){
    // Some embedded browsers retain the previous CSS viewport when their bars move.
    const visible=viewport&&Math.abs(viewport.scale-1)<.02?viewport.height:0
    const height=Math.round(visible||innerHeight)
    if(height>0)stage.style.setProperty('--sky-height',height+'px')
   }
   const w=view.clientWidth,h=view.clientHeight
   if(!w||!h){W=H=0;return}
   const ratio=min(window.devicePixelRatio||1.15,2,sqrt(2400000/(w*h)))
   if(w===W&&h===H&&ratio===scale)return
   W=w;H=h;scale=ratio
   wide=W>H*1.12
   c.classList.toggle('wideSky',wide)
   view.width=Math.round(W*scale);view.height=Math.round(H*scale)
   X=wide?W*.665:W*.5
   S=wide?min(.676*H,W*.49):min(W*.89,H*(fullscreen ? .481 : .432))
   Y=wide?(H-S*1.05)*.47:H*(fullscreen ? .497 : .509)-S*.5
   if(!wide&&fullscreen){
    // Reserve the real heading and dock heights, including enlarged system fonts.
    const head=find('.stellarHead'),bottom=find('.starPanel').offsetTop
    const top=head.offsetTop+head.offsetHeight+7
    const margin=home&&find('.giftHint').offsetHeight ? H*.018+find('.giftHint').offsetHeight+8:12
    const base=bottom-margin
    S=min(S,max(45,(base-top)/1.19))
    Y=max(top+.08*S,min(Y,base-1.1*S))
   }else if(wide&&fullscreen){
    const sound=stage.querySelector('.soundbar').getBoundingClientRect()
    if(X+.08*S>sound.left){
     const clear=sound.bottom-stage.getBoundingClientRect().top+6
     S=min(S,max(45,(H-clear-12)/1.19))
     Y=max(Y,clear+.08*S)
    }
   }
   if(home){
    const floor=find('.giftPlinth')
    floor.style.left=X+'px';floor.style.top=Y+S*1.10+'px'
    floor.style.setProperty('--unit',max(47,min(S*.168,134,W*.212))+'px')
   }
   pin.style.width=max(51,min(S*.158,108))+'px'
   g.setTransform(scale,0,0,scale,0,0)
   sky()
   // Resizing a canvas clears it. Paint synchronously before exposing the page.
   drawScene()
   postBoot.ready()
 }
 function star(x,y,r){
  draw(glints[2],x,y,r*5,.91)
  g.save();g.translate(x,y);g.rotate(.09*sin(now*1.25));g.globalAlpha=1
  for(let i=0;i<10;i++){
   let a=i*twopi/10-twopi/4,b=a+twopi/10,l=i%2?r*.45:r,m=i%2?r:r*.45
   g.fillStyle=['#fff8ca','#ffc55e','#ffe184','#fffdeb','#ffaf38'][i%5]
   g.beginPath();g.moveTo(0,0);g.lineTo(l*cos(a),l*sin(a));g.lineTo(m*cos(b),m*sin(b));g.fill()
  }
  g.restore();draw(spark,x,y,r*1.55,.68)
 }
 function gifts(){
   for(const [x,z,k,col] of [[.14,-.022,.090,'#324979'],[-.14,-.012,.087,'#b97e3a'],[-.054,0,.12,'#ac2933'],[.053,.027,.076,'#15664f']]){
    g.save();g.translate(X+x*S,Y+S*(1.1+z));g.scale(S*k,S*k);g.globalAlpha=1
    const face=(pts,tint)=>{g.fillStyle=tint;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.fill()}
    face([-.52,-.78,.18,-.69,.18,0,-.52,-.08],col)
    face([.18,0,.5,-.17,.5,-.86,.18,-.69],col)
    face([.18,0,.5,-.17,.5,-.86,.18,-.69],'#06092466')
    face([-.55,-.8,.17,-.7,.52,-.87,-.12,-.95],col)
    face([-.55,-.8,.17,-.7,.52,-.87,-.12,-.95],'#fff2c144')
    face([-.26,-.75,-.14,-.74,-.14,-.035,-.26,-.05],'#f7cb77')
    face([-.27,-.76,.08,-.92,.22,-.9,-.14,-.74],'#ffe4a4')
    face([-.52,-.67,.18,-.59,.18,-.55,-.52,-.63],'#43162288')
    g.strokeStyle='#ffda89';g.lineWidth=.042
    for(let d of [-1,1]){g.beginPath();g.moveTo(-.03,-.82);g.bezierCurveTo(d*.54,-.85,d*.23,-1.3,-.03,-.82);g.stroke()}
    g.restore()
   }
 }
 let starX=0,starY=0
 function drawScene(){
  g.globalAlpha=1;g.globalCompositeOperation='source-over'
  g.drawImage(bg,0,0,W,H)
  g.globalCompositeOperation='lighter'
  for(let [x,y,r,f] of stars)draw(r>.92?spark:glints[5],W*x,H*y,(6+r*r*14)*min(1,S/460),.51+.4*sin(now*1.8+f))
  for(let j=0;j<2;j++){
   let p=((now+j*7.2+1.1)%10)/1.65
   if(p<1&&!reduced){
    g.globalAlpha=.86*sin(p*Math.PI)
    let x=W*(.98-.7*p),y=H*(.03+.4*p+j*.18)
    let streak=g.createLinearGradient(x,y,x+S*.24,y-S*.1);streak.addColorStop(0,'#fff7d9');streak.addColorStop(1,'#8fabff00')
    g.strokeStyle=streak;g.lineWidth=1.35;g.beginPath();g.moveTo(x,y);g.lineTo(x+S*.24,y-S*.1);g.stroke();draw(spark,x,y,16,sin(p*Math.PI))
   }
  }
  let m=smooth(swirl),phase=angle,tilt=lean+.035*sin(now*.6)
  let osc=1+.009*sin(now*1.3),unit=S*osc*(1+m*(wide ? .16 : .012))
  // Perspective projection with separate depth for each needle, ornament and ribbon.
  function project(r,a,h){
    let x=r*cos(a+phase),z=r*sin(a+phase),f=3.5/(3.5-z)
    return [X+x*unit*f,Y+unit*(.48+(h-.48+tilt*z)*f),f,z]
  }
  for(let j=0;j<4;j++){
    let v=.34+.073*j
    g.beginPath();g.ellipse(X,Y+S*1.058,v*S,v*S*.177,0,0,twopi)
    g.strokeStyle=j%2?'#a4d9ff':'#ffcd7d';g.lineWidth=.8;g.globalAlpha=(1-m)*.36;g.stroke()
    for(let k=0;k<88;k++){
     let a=now*.12+j+k*2.4,rad=v+.03*sin(a*70+now)
     draw(glints[j%3],X+cos(a)*rad*S,Y+S*(1.052+.17*rad*sin(a)),S*(k%11 ? .009:.031),(1-m)*(.58+.34*sin(now*2+k)))
    }
  }
  const compact=S<440
  const count=compact?2850:coords.length
  const turn=now*.11,ci=cos(.68+tilt*2),si=sin(.68+tilt*2)
  for(let i=0;i<count;i++){
    let p=coords[i],h=p.h,a=p.a+phase,r=p.r
    let x=cos(a)*r,z=sin(a)*r,y=h-.48+z*tilt
    if(m){
      let q=p.turn+turn+phase,dx=p.rad*cos(q),dz=p.rad*sin(q)
      let puff=sin(m*Math.PI)*.25
      x=lerp(x,dx,m)+puff*cos(p.t+phase)
      y=lerp(y,dz*ci+p.z*si,m)+puff*sin(p.t+phase)
      z=lerp(z,dz*si-p.z*ci,m)
    }
    let f=3.5/(3.5-z),px=X+x*unit*f,py=Y+unit*(.48+y*f)
    let lum=(.77+.29*sin(p.t*9+now*(.8+p.t*.21)))*min(1,.87+z)*(1.25+.3*m)
    if(i%6===0||p.kind===2||m>.01&&i%4===0){
     draw(glints[p.kind],px,py,unit*p.size*f*(i%29===0?11:6.6)*(1+.6*m),lum*.88)
    }else{
     const size=max(.89,unit*p.size*f*1.16)
     g.globalAlpha=limit(lum*(p.kind ? .82:.98))
     g.fillStyle=colors[m>.65&&i%9===0?3:p.kind+1]
     g.fillRect(px,py,size,size)
    }
  }
  if(m<1){
   for(let side of [-1,1]){
    g.beginPath()
    for(let i=0;i<lights.length;i++){
     let q=lights[i],[x,y,f,z]=project(q.r,q.a,q.h)
     if(side*z<0)g.moveTo(x,y);else g.lineTo(x,y)
    }
    g.globalAlpha=(1-m)*(side===1 ? .82:.16);g.strokeStyle='#ffdf88';g.lineWidth=max(1,S*.0024);g.stroke()
   }
   for(let i=0;i<lights.length;i+=3){
    const q=lights[i],[x,y,f,z]=project(q.r,q.a,q.h)
    draw(i%39?sparkLight:spark,x,y,(.024+.014*sin(i*2+now*1.8)**2)*unit*f,(1-m)*(z>=0 ? .96:.26))
   }
   g.globalCompositeOperation='source-over'
   for(let i=0;i<beads.length;i++){
    let q=beads[i],[x,y,f,z]=project(q.r,q.a,q.h)
    if(z<-.018)continue
    const d=q.s*S*f*1.93
    draw(baubles[i%3],x,y,d,1-m)
    if(i%7===0)draw(spark,x-d*.19,y-d*.2,d*1.85,(1-m)*(.53+.47*sin(now*2+i)))
   }
  }
  starX=X;starY=Y+S*(m*.48-.009)
  g.globalCompositeOperation='lighter'
  star(starX,starY,S*(.058+.006*sin(2.5*now)))
  g.globalCompositeOperation='source-over'
  if(!home&&m<.5)gifts()
  if(!pin.hidden){
   const dx=.11*sin(phase+.34),swing=reduced?0:sin(now*1.9)*4
   pin.style.transform='translate3d('+(X+S*dx)+'px,'+(Y+S*(.255+dx*.08))+'px,0) translateX(-50%) rotate('+(-9+swing)+'deg)'
  }
  photoPos=null
  const pic=find('.wishPhoto img')
  if(m<.6&&pic?.naturalWidth){
   let [px,py,f,z]=project(.345,1.1,.608)
   let extent=unit*.185*f,side=min(pic.naturalWidth,pic.naturalHeight)
   if(z>-.13){
    g.save();g.translate(px,py);g.rotate(.12*sin(now*1.46)-.11)
    g.globalAlpha=limit((z+.13)*8)*(1-smooth(m/.6))
    g.strokeStyle='#f2ca76';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-extent);g.lineTo(0,-extent*.44);g.stroke()
    g.fillStyle='#fff8df';g.shadowColor='#09061d';g.shadowBlur=12;g.fillRect(-extent*.57,-extent*.56,extent*1.14,extent*1.23);g.shadowBlur=0
    g.drawImage(pic,(pic.naturalWidth-side)*.5,(pic.naturalHeight-side)*.5,side,side,-extent*.5,-extent*.5,extent,extent)
    disc(g,0,-extent*.56,extent*.069,'#dba149')
    g.restore();photoPos=[px,py,extent*.74]
   }
  }
  if(now-flight<5)drawSleigh((now-flight)/5)
  for(let p of dust){
    let y=((p.y+now*(.018+p.r*.054))%1)*H,x=W*p.x+sin(p.a+now*.42)*S*.032
    if(p.r>.932)draw(glints[5],x,y,min(29,S*.045),.47)
    else{g.globalAlpha=.19+.6*p.r;disc(g,x,y,.42+p.r*p.r*min(S*.003,2.1),'#fffce7')}
  }
  g.globalCompositeOperation='lighter'
  fire=fire.filter(f=>now-f.time<1.7)
  for(let {time,x,y,kind} of fire){
    let dt=now-time
    if(dt<0)continue
    let alpha=pow(max(0,1-dt/1.7),1.4),r=(1-Math.exp(-dt*2.45))*min(S*.33,W*.24)
    for(let i=0;i<82;i++){
     let a=i*2.4,dx=r*cos(a)*(.55+.45*sin(i*7)**2),dy=r*sin(a)*(.55+.45*sin(i*7)**2)
     let px=x+dx,py=y+dy+S*dt*dt*.068
     g.globalAlpha=alpha*.82;g.lineWidth=1.3;g.strokeStyle=i%3?'#ffdda0':colors[1]
     g.beginPath();g.moveTo(px,py);g.lineTo(px-dx*.065,py-dy*.065-dt*S*.009);g.stroke()
     draw(glints[i%3?kind:0],px,py,min(S*.05,20),alpha)
    }
  }
  g.globalCompositeOperation='source-over';g.globalAlpha=1
 }
 // A pair of running reindeer and a parcel sleigh cross the sky.
 function drawSleigh(u){
  let x=-.47*S+u*(W+.94*S),y=H*(.39-.19*u-.073*sin(u*twopi))
  g.save();g.translate(x,y);g.scale(S/730,S/730);g.rotate(-.18)
  g.globalAlpha=1
  for(let j=0;j<60;j++)draw(spark,-78-j*3,18+sin(j*3+u*18)*j*.22,j%4?6:12,(1-j/60)*.85)
  g.globalAlpha=1;g.fillStyle='#bb3542';g.strokeStyle='#ffe4a4';g.lineWidth=2.5
  const sled=new Path2D('M-78 -10Q-70 -17 -66 -4L-20 -4Q-7 -4 -3 -13Q-8 14 -22 16H-63Z')
  g.fill(sled);g.stroke(sled)
  g.stroke(new Path2D('M-70 22H-16Q0 22 0 10M-54 14V22M-28 16V22M-9 3Q28 19 49 1M49 0Q80 10 121 -8'))
  g.fillStyle='#d79f50';g.fillRect(-58,-26,21,21);g.fillStyle='#fff0bb';g.fillRect(-50,-26,4,21)
  for(let j=0;j<2;j++){
   g.save();g.translate(55+j*73,-6-j*9+4*sin(32*u+j*2));g.fillStyle='#c58d59'
   g.beginPath();g.ellipse(0,0,19,9,.05,0,twopi);g.fill()
   g.lineCap='round';g.lineWidth=4
   g.stroke(new Path2D('M10 0L20 -17L27 -15M16 -17L10 -28L12 -33M14 -24L5 -26M18 -18L19 -29M-18 -2L-25 -7'))
   for(let l of [-1,1]){g.beginPath();g.moveTo(l*9,5);g.lineTo(l*(18+9*sin(48*u+j)),16);g.stroke()}
   disc(g,29,-15,3,'#ff532e');g.restore()
  }
  g.restore()
 }
 const sparkLight=sprite('#ffb044')
 function fireworks(x,y,delay=0){
   fire.push({time:now+delay,x,y,kind:fire.length%2?3:2});if(fire.length>9)fire.shift()
 }
 function display(){
  const node=find('.dedicate b')
  node.textContent=home&&!sent?'把想念，藏进树下的礼物里。':'致　'+($('who').value.trim()||'亲爱的你')
 }
 const change=()=>{if(home)return winter.saveSky();if(!sent)clearLink();return true}
 function changeTone(){
  pal=details.tone=(pal+1)%palettes.length
  setPalette();change();notify('星光 · '+colors[0]);soundtrack.cue('sparkle')
 }
 function toggleCloud(){
  galaxy=!galaxy;skyWish();c.classList.toggle('cloudMode',galaxy);b('sky').lastElementChild.textContent=galaxy?'聚树':'星云';b('sky').setAttribute('aria-pressed',String(galaxy))
  soundtrack.cue('finish');notify(galaxy?'星光散开了 · 点「聚树」还原':'星光重新聚成了树')
 }
 function dismiss(){
   modal.hidden=true;wishRead.querySelector('p').textContent='';focusBefore?.focus({preventScroll:true})
 }
 const wishRead=find('.wishRead'),input=form.querySelector('input')
 const presets=['家人健康平安','新的一年，万事胜意','遇见双向奔赴的爱','学业有成，逢考必过','工作顺利，早日升职','和喜欢的人一起看雪']
 function selectWish(){
  for(const btn of find('.wishOptions').children)btn.setAttribute('aria-pressed',btn.textContent===input.value)
 }
 for(const line of presets){
  const button=D.createElement('button')
  button.type='button';button.textContent=line
  button.onclick=()=>{input.value=line;selectWish()}
  find('.wishOptions').append(button)
 }
 input.oninput=selectWish
 function openPanel(wish=false,reading=false){
   if(!wish&&home){b('mail').click();return}
   if(modal.hidden)focusBefore=D.activeElement
   form.hidden=!wish||reading;find('.starLetter').hidden=wish;wishRead.hidden=!reading
   modal.hidden=false
   if(reading){
    wishRead.querySelector('p').textContent=details.wish
    find('.starClose').focus({preventScroll:true})
   }else if(wish){
    input.value=details.wish;selectWish()
    form.querySelector('small').textContent=sent?'只在当前页面有效，刷新后还原':home?'这张纸条只保存在当前浏览器':'这张纸条会随星河贺卡一起送出'
    form.querySelector('button[type=submit]').textContent=details.wish?'更新心愿':'挂上心愿'
    find('.starClose').focus({preventScroll:true})
   }else find('.starClose').focus({preventScroll:true})
   soundtrack.cue('paper')
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const input=form.querySelector('input')
  if(!input.value.trim()){input.focus();return}
  details.wish=input.value.trim();const saved=change();skyWish();dismiss()
  if(galaxy)toggleCloud()
  fireworks(X,Y+S*.36);soundtrack.cue('gift');notify(saved?'心愿已挂上树 · 轻点纸条查看':'心愿只在本页有效，浏览器未允许保存')
 }
 find('.wishEdit').onclick=()=>openPanel(true)
 find('.unpin').onclick=()=>{details.wish='';input.value='';wishRead.querySelector('p').textContent='';change();skyWish();dismiss();notify('已摘下心愿纸条')}
 find('.starClose').onclick=dismiss
 pin.onclick=()=>openPanel(true,true)
 if(!home&&photo){const img=new Image();img.src=photo;img.alt='随信照片';find('.wishPhoto').append(img)}
 modal.onclick=e=>{if(e.target===modal)dismiss()}
 modal.onkeydown=e=>{
  if(e.key==='Escape'){e.stopPropagation();dismiss()}
  if(e.key==='Tab'){
   const tabs=Array.from(modal.querySelectorAll('input,button')).filter(n=>n.getClientRects().length)
   if((!e.shiftKey&&D.activeElement===tabs.at(-1))||(e.shiftKey&&D.activeElement===tabs[0])){e.preventDefault();tabs[e.shiftKey?tabs.length-1:0].focus()}
  }
 }
 find('.skyView').onclick=()=>full(true)
 b('sky').onclick=toggleCloud;b('tone').onclick=changeTone
 b('fire').onclick=()=>{
  fireworks(W*.25,H*.30);fireworks(W*.74,H*.37,.26);fireworks(W*.48,H*.23,.53);soundtrack.cue('sparkle')
 }
 b('wish').onclick=()=>openPanel(true);b('mail').onclick=()=>openPanel(false)
 if(home){
   if(!sent)find('.makeCard').onclick=winter.goEdit
   winter.install(c,b('mail'),notify,()=>{if(galaxy){toggleCloud();swirl=0}})
 }
 function cancel(){clearTimeout(hold);down=null}
 const pos=e=>{let r=view.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 view.onpointerdown=e=>{
   if(down||e.button!==0)return
   view.setPointerCapture(e.pointerId)
   let [x,y]=pos(e)
   down={id:e.pointerId,x,y,px:x,py:y,drag:false};spin=0
   hold=setTimeout(()=>{if(down&&!down.drag){cancel();openPanel(true)}},650)
 }
 view.onpointermove=e=>{
   if(down?.id!==e.pointerId)return
   let [x,y]=pos(e)
   if(!down.drag&&Math.hypot(x-down.x,y-down.y)<6)return
   clearTimeout(hold);down.drag=true
   const dx=(x-down.px)/S*4
   angle+=dx;spin=max(-3,min(3,dx*24))
   lean=min(.23,max(-.16,lean+(y-down.py)/S))
   down.px=x;down.py=y
 }
 view.onpointercancel=view.onlostpointercapture=cancel
 view.onpointerup=e=>{
   if(down?.id!==e.pointerId)return
   const [x,y]=pos(e),drag=down.drag;cancel()
   if(drag)return
   if(photoPos&&Math.hypot(x-photoPos[0],y-photoPos[1])<photoPos[2]){openPanel();return}
   if(Math.hypot(x-starX,y-starY)<max(25,S*.086)){changeTone();return}
   if(!galaxy&&abs(x-X)<S*.26&&abs(y-(Y+S*1.04))<S*.122){if(home)find('.treeBox')?.click();else openPanel();return}
   if(now-lastTap<.32&&!reduced){flight=now;lastTap=-10;soundtrack.cue('gift');notify('雪橇正飞向你的冬夜');return}
   lastTap=now
   fireworks(x,y);soundtrack.cue('star',fire.length%6)
 }
 view.oncontextmenu=e=>e.preventDefault()
 view.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key))e.preventDefault()
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){angle+=e.key==='ArrowLeft'?-.35:.35}
   if(e.key===' ')b('fire').click()
   if(e.key==='Enter')openPanel()
 }
 function tick(stamp){
   runId=0;if(closed||!onScreen||D.hidden||!W||!H)return
   let dt=min(.066,(stamp-last)/1000)
   if(dt>=(S<480 ? .032:.023)||!last){
     last=stamp;now+=dt
     if(!down&&!reduced)angle+=dt*(spin+.235)
     spin*=Math.exp(-dt*3.8)
     swirl=limit(swirl+(galaxy?1:-1)*(reduced?1:dt*.76))
     if(now>=noticeUntil){let hint=!galaxy&&Math.floor(now/7)%2?(home?'轻点放烟花 · 双击迎雪橇 · 点礼盒拆礼物':'点夜空放烟花 · 双击迎雪橇 · 点礼盒读信'):standard();if(guide.textContent!==hint)guide.textContent=hint}
     if(!$('openGift').open)drawScene()
   }
   runId=requestAnimationFrame(tick)
 }
 function start(){if(!runId&&!closed&&onScreen&&!D.hidden)runId=requestAnimationFrame(tick)}
 let fitId=0
 function fit(){
   if(closed||fitId)return
   fitId=requestAnimationFrame(()=>{
    fitId=0
    if(closed)return
    resize()
    start()
   })
 }
 const resizer=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>{
   if(W!==view.clientWidth||H!==view.clientHeight)fit()
 }):null
 const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{
   onScreen=entries[0].isIntersecting
   if(onScreen)fit()
 }):null
 setPalette();display();skyWish();guide.textContent=standard();resize()
 if(!W||!H)fit()
 resizer?.observe(view);observer?.observe(view)
 window.addEventListener('resize',fit);D.addEventListener('visibilitychange',fit)
 window.addEventListener('pageshow',fit);viewport?.addEventListener('resize',fit)
 c.skySync=display
 $('tip').textContent='打开星光来信';action=()=>openPanel()
 start()
 stopScene=()=>{
   c.endGifts?.();closed=true;cancel();cancelAnimationFrame(runId);observer?.disconnect();resizer?.disconnect()
   D.removeEventListener('visibilitychange',fit);window.removeEventListener('resize',fit);delete c.skySync
   cancelAnimationFrame(fitId);stage.style.removeProperty('--sky-height')
   window.removeEventListener('pageshow',fit);viewport?.removeEventListener('resize',fit)
 }
}
