import fs from 'node:fs'
for(const d of ['dist/server','dist/client'])fs.mkdirSync(d,{recursive:true})
fs.cpSync('docs/assets','dist/client/assets',{recursive:true})

const page=fs.readFileSync('index.html','utf8').replaceAll('docs/assets/','assets/').replace('assets/bear.webp','data:image/webp;base64,'+fs.readFileSync('docs/assets/bear.webp','base64')).replace("Array.from({length:4},(_,i)=>'assets/gift'+i+'.jpg')",JSON.stringify([0,1,2,3].map(i=>'data:image/jpeg;base64,'+fs.readFileSync('docs/assets/gift'+i+'.jpg','base64'))))
fs.writeFileSync('dist/server/index.js',fs.readFileSync('worker.mjs','utf8').replace('__PAGE__',()=>JSON.stringify(page)))

const staticPage=page.replace('</style>',`
#share,#privacy{display:none!important}
#save{background:#ae3328;color:white;padding:14px}
.pagesInfo{font-size:12px;line-height:1.7;color:#506359;margin:12px 0}
.pagesInfo a{color:#993326}
</style>`).replace('<button class="primary" id="save">',`<div class="pagesInfo">可下载 HTML 文件发给朋友。需要短链接？请先到<a href="https://xmaspost.atomicburl3.chatgpt.site/" target="_blank" rel="noopener noreferrer">原站制作 ↗</a>，当前内容不会同步。</div><button class="primary" id="save">`)
if(!staticPage.includes('class="pagesInfo"')||staticPage.includes('docs/assets/')) throw Error('Check Pages template')
fs.writeFileSync('docs/index.html',staticPage)
