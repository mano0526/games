import{build}from'esbuild';import{readFileSync,writeFileSync}from'fs';import{deflateRawSync}from'zlib';
// 素材は 文字にして うめこむ。体のデータ（キャラ.bin）は 使う時に はじめて ほどく＝早く始まる
const DEC=`import{inflateSync}from'three/examples/jsm/libs/fflate.module.js';export const dec=s=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const b=atob(s),n=b.length,o=new Uint8Array(n);for(let i=0;i<n;i++)o[i]=b.charCodeAt(i);return o};export const inf=s=>inflateSync(dec(s))`;
const asset={name:'asset',setup(b){b.onResolve({filter:/^dec64$/},()=>({path:'dec64',namespace:'dec'}));b.onLoad({filter:/.*/,namespace:'dec'},()=>({contents:DEC,loader:'js',resolveDir:process.cwd()}));
  b.onLoad({filter:/\.(bin|hdr|jpg|webp|woff2|mp3)$/},a=>{const raw=readFileSync(a.path),z=/\.(bin|hdr)$/.test(a.path),s=(z?deflateRawSync(raw,{level:9}):raw).toString('base64'),lazy=/\.mp3$/.test(a.path)||/\.bin$/.test(a.path)&&!/clips\.bin$/.test(a.path);return{contents:`import{${z?'inf':'dec'}}from'dec64';export default ${lazy?'()=>':''}${z?'inf':'dec'}('${s}')`,loader:'js'}})}};
const r=await build({plugins:[asset],entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',target:'es2020',write:false,legalComments:'none'});
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script'),h=readFileSync('index.template.html','utf8').replace('/*JS*/',()=>js);
writeFileSync(process.env.OUT||'../fight.html',h);console.log('fight.html',(h.length/1024|0)+'KB');

// 書体に 無い字を 知らせる（model/fonts.py を走らせなおす）
{const have=new Set(JSON.parse(readFileSync('assets/f_chars.json','utf8'))),t=(await import('fs')).readdirSync('src').map(f=>readFileSync('src/'+f,'utf8')).join('')+readFileSync('index.template.html','utf8');const no=new Set([...t.replace(/\/\*[^]*?\*\//g,'').replace(/(^|\s)\/\/.*/g,'')].filter(c=>c.charCodeAt(0)>126&&!have.has(c)));if(no.size)console.log('書体に無い字（fonts.py を）:',[...no].join(''))}
