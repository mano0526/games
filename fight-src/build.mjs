import{build}from'esbuild';import{readFileSync,writeFileSync}from'fs';
const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',target:'es2020',write:false,legalComments:'none',loader:{'.bin':'binary','.hdr':'binary','.jpg':'binary','.webp':'binary'}});
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script'),h=readFileSync('index.template.html','utf8').replace('/*JS*/',()=>js);
writeFileSync('../fight.html',h);console.log('fight.html',(h.length/1024|0)+'KB');
