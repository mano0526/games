import{build}from'esbuild';import{readFileSync,writeFileSync}from'fs';
const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',target:'es2020',write:false,legalComments:'none',loader:{'.bin':'binary','.hdr':'binary','.jpg':'binary','.webp':'binary','.woff2':'binary'}});
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script'),h=readFileSync('index.template.html','utf8').replace('/*JS*/',()=>js);
writeFileSync('../fight.html',h);console.log('fight.html',(h.length/1024|0)+'KB');

// 書体に 無い字を 知らせる（model/fonts.py を走らせなおす）
{const have=new Set(JSON.parse(readFileSync('assets/f_chars.json','utf8'))),t=(await import('fs')).readdirSync('src').map(f=>readFileSync('src/'+f,'utf8')).join('')+readFileSync('index.template.html','utf8');const no=new Set([...t.replace(/\/\*[^]*?\*\//g,'').replace(/(^|\s)\/\/.*/g,'')].filter(c=>c.charCodeAt(0)>126&&!have.has(c)));if(no.size)console.log('書体に無い字（fonts.py を）:',[...no].join(''))}
