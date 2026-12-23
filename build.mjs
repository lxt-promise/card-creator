import fs from 'node:fs'
for(const d of ['dist/server','dist/client'])fs.mkdirSync(d,{recursive:true})
fs.cpSync('docs/assets','dist/client/assets',{recursive:true})

const page=fs.readFileSync('index.html','utf8').replaceAll('docs/assets/','assets/').replace('<script src="assets/home.js"></script>',()=>'<script type="text/javascript">'+fs.readFileSync('docs/assets/home.js','utf8')+'</script>').replace('<script src="assets/sky.js"></script>',()=>'<script type="text/javascript">'+fs.readFileSync('docs/assets/sky.js','utf8')+'</script>').replace('assets/bear.webp','data:image/webp;base64,'+fs.readFileSync('docs/assets/bear.webp','base64')).replace("Array.from({length:4},(_,i)=>'assets/gift'+i+'.jpg')",JSON.stringify([0,1,2,3].map(i=>'data:image/jpeg;base64,'+fs.readFileSync('docs/assets/gift'+i+'.jpg','base64'))))
fs.writeFileSync('dist/server/index.js',fs.readFileSync('worker.mjs','utf8').replace('__PAGE__',()=>JSON.stringify(page)))

// Reuse the server's schema before rendering untrusted URL data.
const schema=fs.readFileSync('worker.mjs','utf8').split('async function handle')[0].split('function validate')[1]
if(!schema)throw Error('Missing validator')
const sharing='function validate'+schema.replaceAll('(jpeg|png)','(jpeg|png|webp)')+fs.readFileSync('pages-share.js','utf8')
const staticPage=page.replace('<script>',()=>'<script>\n'+sharing+'\n')
 .replace("sent=JSON.parse($('data').textContent)","sent=readSharedCard()")
 .replace('</style>','#share,#privacy,#linkBox{display:none!important}#save{background:#ae3328;color:white;padding:14px}</style>')
 .replace(/\$\('share'\)\.onclick=async[\s\S]*?(?=\$\('save'\)\.onclick)/,'')
 .replace('↓　下载动态贺卡','↓　下载动态贺卡（HTML）')
if(!staticPage.includes('sent=readSharedCard()')||staticPage.includes('docs/assets/')||staticPage.includes("fetch('/api/cards'"))throw Error('Check Pages template')
fs.writeFileSync('docs/index.html',staticPage)
