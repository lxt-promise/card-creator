import fs from 'node:fs'
for(const d of ['dist/server','dist/client'])fs.mkdirSync(d,{recursive:true})
fs.cpSync('docs/assets','dist/client/assets',{recursive:true})

// Validate locally imported files and shared cards with the same schema as the API.
const schema=fs.readFileSync('worker.mjs','utf8').split('async function handle')[0].split('function validate')[1]
if(!schema)throw Error('Missing validator')
const validator='function validate'+schema+'\n'
const template=fs.readFileSync('index.html','utf8').replaceAll('docs/assets/','assets/').replace('<script src="assets/home.js"></script>',()=>'<script type="text/javascript">'+fs.readFileSync('docs/assets/home.js','utf8')+'</script>').replace('<script src="assets/sky.js"></script>',()=>'<script type="text/javascript">'+fs.readFileSync('docs/assets/sky.js','utf8')+'</script>').replace('assets/bear.webp','data:image/webp;base64,'+fs.readFileSync('docs/assets/bear.webp','base64')).replace("Array.from({length:4},(_,i)=>'assets/gift'+i+'.jpg')",JSON.stringify([0,1,2,3].map(i=>'data:image/jpeg;base64,'+fs.readFileSync('docs/assets/gift'+i+'.jpg','base64'))))
const page=template.replace('<script>',()=>'<script>\n'+validator)
fs.writeFileSync('dist/server/index.js',fs.readFileSync('worker.mjs','utf8').replace('__PAGE__',()=>JSON.stringify(page)))

// Start after the optional asynchronous lookup, including both scene helpers in the same scope.
const parts=template.match(/^([\s\S]*?)<script type="text\/javascript">([\s\S]*?)<\/script><script type="text\/javascript">([\s\S]*?)<\/script><script>([\s\S]*)<\/script>([\s\S]*)$/)
if(!parts)throw Error('Check Pages template')
const [,prefix,home,sky,main,suffix]=parts
const app=main.replace("sent=JSON.parse($('data').textContent)","sent=readSharedCard()")
const sharing=fs.readFileSync('pages-share.js','utf8')
const staticPage=prefix.replace('↓　下载动态贺卡','↓　下载动态贺卡（HTML）')+'<script>\n'+
 validator+sharing+'\nfunction launchCard(){\n'+home+'\n'+sky+'\n'+
 app+'\n}\nstartPages(launchCard)\n</script>'+suffix
if(!staticPage.includes('sent=readSharedCard()')||staticPage.includes('docs/assets/'))throw Error('Check Pages template')
fs.writeFileSync('docs/index.html',staticPage)
