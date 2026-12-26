// 全部の舞台で キャラが ちゃんと 照らされているか（0÷0 で 灯りの強さが 壊れると 真っ黒になる）。 node test/x_stage.cjs [絵の出力先]
const{chromium}=require('playwright');const S=process.argv[2];let ng=0;const ok=(c,m,x='')=>{console.log(c?'OK':'NG',m,x);if(!c)ng++};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),g=await b.newPage({viewport:{width:640,height:360}});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('file://'+require('path').resolve(__dirname,'../../fight.html'));await g.waitForSelector('nav button',{timeout:60000});await g.evaluate('window.__manual=1');
for(let st=0;st<7;st++){await g.evaluate(st=>{const f=__fg;f.cfg.mode=0;f.cfg.c=[0,1];f.cfg.col=[0,0];f.cfg.st=st;f.looks();return f.startGame()},st);await g.waitForTimeout(1500);
const r=await g.evaluate(()=>{const f=__fg;for(let i=0;i<215;i++)f.tick();f.G.f[0].x=-750;f.G.f[1].x=750;f.G.f.forEach(p=>{p.st='idle';p.mv=''});for(let i=0;i<4;i++)f.draw(1/60);const bad=[];f.sc.traverse(m=>{if(m.isLight&&!Number.isFinite(m.intensity))bad.push(m.type)});
 const c=document.createElement('canvas');c.width=64;c.height=36;const x=c.getContext('2d');f.draw(1/60);x.drawImage(f.gl.domElement,0,0,64,36);const d=x.getImageData(18,14,9,9).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return{bad,l:Math.round(s/(d.length/4)/3)}});
if(S)await g.screenshot({path:`${S}/xs_${st}.jpg`,type:'jpeg'});ok(!r.bad.length&&r.l>22,'舞台 '+st+' キャラが 見える',JSON.stringify(r))}
ok(!er.length,'エラーなし',er.join());await b.close();process.exit(ng?1:0)})();
