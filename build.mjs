import fs from 'node:fs'
for(const d of ['dist/server','dist/client'])fs.mkdirSync(d,{recursive:true})
fs.cpSync('docs/assets','dist/client/assets',{recursive:true})

const page=fs.readFileSync('index.html','utf8').replaceAll('docs/assets/','assets/').replace('assets/bear.webp','data:image/webp;base64,'+fs.readFileSync('docs/assets/bear.webp','base64')).replace("Array.from({length:4},(_,i)=>'assets/gift'+i+'.jpg')",JSON.stringify([0,1,2,3].map(i=>'data:image/jpeg;base64,'+fs.readFileSync('docs/assets/gift'+i+'.jpg','base64'))))
fs.writeFileSync('dist/server/index.js',fs.readFileSync('worker.mjs','utf8').replace('__PAGE__',()=>JSON.stringify(page)))

// Reuse the server's schema before rendering untrusted URL data.
const schema=fs.readFileSync('worker.mjs','utf8').split('async function handle')[0].split('function validate')[1]
if(!schema)throw Error('Missing validator')
const sharing='function validate'+schema.replaceAll('(jpeg|png)','(jpeg|png|webp)')+fs.readFileSync('pages-share.js','utf8')
const staticPage=page.replace('<script>',()=>'<script>\n'+sharing+'\n')
 .replace('持链接可查看照片和祝福。每次生成都会保存独立副本。','长链接包含祝福和压缩后的照片，仅在本机生成。持链接即可查看，请勿公开私密内容。')
 .replaceAll('生成分享链接','生成分享长链接')
 .replace('打开已保存的贺卡','打开分享贺卡')
if(!staticPage.includes('function unpackCard')||staticPage.includes('docs/assets/'))throw Error('Check Pages template')
fs.writeFileSync('docs/index.html',staticPage)
