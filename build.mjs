// Node.js 18+. All gameplay assets are embedded for direct file:// use.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read=path=>readFileSync(path,'utf8'),encode=path=>readFileSync(path).toString('base64');
const names="base blades dock zones aero squad punch duel beasts p90".split(' ');
const css=read("style.css").replace('/*FONT*/','data:font/woff2;base64,'+encode('art/SmileySans.woff2'));
const data=Object.fromEntries(names.map(k=>[k,'data:image/webp;base64,'+encode('art/'+k+'.webp')]));
const code=read('progress.js')+'\n'+read('game.js');
const html=read('main.html').replace('/*STYLE*/',()=>css).replace('{}/*ASSETS*/',()=>JSON.stringify(data)).replace('/*CODE*/',()=>code)
 +'\n<!-- Smiley Sans Oblique\n'+read('art/OFL.txt').replaceAll('--','–')+'\n-->\n';
writeFileSync('index.html',html);
if(process.argv.includes('--desktop'))writeFileSync('../机甲大战.html',html);
const assets=['index.html','manifest.webmanifest','art/icon-192.png','art/icon-512.png','art/icon-180.png'];
const hash=createHash('sha256');
for(const path of assets)hash.update(readFileSync(path));
writeFileSync('sw.js',read('worker.js').replace('/*VERSION*/',hash.digest('hex').slice(0,16)).replace('[]/*FILES*/',JSON.stringify(assets)));
