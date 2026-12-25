// アーケードを つづけずに勝ちぬく → 影が出る → たおすと 色「影」。つづけた時は 出ない。 node test/x_kage.cjs 出力フォルダ
const{chromium}=require('playwright'),path=require('path'),O=process.argv[2]||'/tmp';let bad=0;const ok=(v,t,x='')=>{console.log(v?'OK':'NG',t,x);if(!v)bad++};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),g=await b.newPage({viewport:{width:960,height:540}});g.on('pageerror',e=>ok(0,'エラー',e.message));await g.goto('file://'+path.resolve(process.env.FG||__dirname+'/../../fight.html'));await g.waitForSelector('nav button',{timeout:60000});await g.evaluate('window.__manual=1');
// 相手の体力を 1にして、こちらは COM の考えで たたかう
const win=()=>g.evaluate(()=>{const f=__fg,ai=f.newCpu(2),{S}=f,K={KeyA:S.L,KeyD:S.R,KeyS:S.D,KeyU:S.P1,KeyI:S.P2,KeyO:S.P3,KeyJ:S.SP,KeyK:S.IM,KeyL:S.PA,KeyH:S.TH};let n=0;while(f.scene==='game'&&n++<20000){const a=f.G.f[0],o=f.G.f[1];o.hp=Math.min(o.hp,1);if(a.hp<5000)a.hp=9000;const v=f.cpu(f.G,0,ai);for(const k in K)dispatchEvent(new KeyboardEvent(v&K[k]?'keydown':'keyup',{code:k}));f.tick()}for(const k in K)dispatchEvent(new KeyboardEvent('keyup',{code:k}));return f.G.champ});
const act=a=>g.evaluate(a=>__fg.act(a),a),txt=()=>g.evaluate("document.querySelector('#ui').innerText"),shot=async n=>{await g.waitForFunction('__fg.look[1].rig');await g.evaluate('for(let i=0;i<8;i++)__fg.draw(1/60)');await g.screenshot({path:`${O}/kage_${n}.jpg`,type:'jpeg'})};
await act('mode:3');await act('md0:0');await act('start');let w=[];for(let i=0;i<5;i++){w.push(await win());if(i<4)await act('next')}
ok(w.every(x=>x===0)&&/5人ぬき/.test(await txt())&&/影に いどむ/.test(await txt()),'つづけずに 勝ちぬくと 影が 出る',w.join());await shot('clear');
await act('next');await g.waitForTimeout(1500);await g.evaluate('for(let i=0;i<215;i++)__fg.tick()');ok(await g.evaluate('__fg.cfg.alv===3&&__fg.cfg.c[0]===__fg.cfg.c[1]&&__fg.look[1].key.split(":")[2]==="4"'),'影＝同じ技・達人・影の色',await g.evaluate('__fg.look[1].key'));await shot('kage');
await win();ok(/影を こえた/.test(await txt())&&await g.evaluate("JSON.parse(localStorage.fg_rec)[__fg.cfg.c[0]].kg===1"),'たおすと 色がもらえる');await shot('win');
await act('menu');await act('mode:3');await act('start');for(let i=0;i<5;i++){if(i===2)await act('retry');await win();if(i<4)await act('next')}ok(!/影に いどむ/.test(await txt()),'つづけた時は 出ない');
await b.close();process.exit(bad?1:0)})();
