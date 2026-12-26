// 本物のキーで 操作の切りかえ・キー設定・記録と再生・コンボ課題・アーケードを 確かめる
const{chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),g=await b.newPage({viewport:{width:480,height:270}});let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'OK ':'NG ',n,v?'':x)};g.on('pageerror',e=>ok('エラーなし',0,String(e)));
await g.goto('file://'+path.resolve(process.env.FG||__dirname+'/../../fight.html'));await g.waitForSelector('nav button',{timeout:40000});await g.evaluate('window.__manual=1');
const E=s=>g.evaluate(s),act=a=>g.evaluate(a=>__fg.act(a),a),run=n=>g.evaluate(n=>{const h=[];for(let i=0;i<n;i++){__fg.tick();const p=__fg.G?.f[0];if(p&&p.st==='atk'&&p.t<=1&&h.at(-1)!==p.mv)h.push(p.mv)}return h},n),press=async(ks,n=3)=>{for(const k of ks)await g.keyboard.down(k);const h=await run(n);for(const k of ks)await g.keyboard.up(k);return h.concat(await run(2))};
await act('mode:2');await act('md0:0');await act('start');await run(30);
for(const[k,m]of[['u','l'],['i','m'],['o','hp'],['j','lk'],['k','mk'],['l','h']]){const h=await press([k]);ok('クラシック '+k+'→'+m,h.includes(m),h.join());await run(60)}
await run(60);await E("__fg.trKey?.(1)");{await g.keyboard.down('s');await run(3);await g.keyboard.down('d');await run(3);await g.keyboard.up('s');await run(2);const h=await press(['d','i']);await g.keyboard.up('d');ok('クラシック ↓↘→＋中P＝気合い弾',h.some(x=>/^n/.test(x)),h.join());await run(90)}
await g.keyboard.press('Escape');ok('Escで設定',await E("!!document.querySelector('[data-a=resume]')"));await act('md0:1');await act('resume');await run(10);
{const h=await press(['j']);ok('モダン J＝必殺',h.some(x=>/^n/.test(x)),h.join());await run(90)}
{const h=await press(['p']);ok('モダン P＝超必殺',h.some(x=>/^s1/.test(x)),h.join());await run(200)}
// キー設定
await act('sel');await act('menu');await act('set');await act('keys:1');await act('bind:0:2');await g.keyboard.press('y');ok('キーを Y に変えた',await E("document.querySelector('[data-a=\"bind:0:2\"] em').textContent")==='Y');await act('kback');await act('menu');await act('mode:2');await act('start');await run(30);{const h=await press(['y']);ok('変えたキーが きく',h.includes('l'),h.join())}await run(60);
// 相手の動きの 記録と再生
await g.keyboard.press('2');await press(['i'],4);await run(40);await g.keyboard.press('2');await g.keyboard.press('3');ok('再生で 相手が同じ技を出す',await E("(()=>{let r=0;for(let i=0;i<120;i++){__fg.tick();if(__fg.G.f[1].mv==='m'&&__fg.G.f[1].st==='atk')r=1}return r})()"));await g.keyboard.press('3');
// 反撃とガード
await E("__fg.TR.tr.guard=1;0");await g.keyboard.press('1');await run(5);await E("__fg.G.f[0].x=-450;__fg.G.f[1].x=450;0");await press(['i'],3);ok('相手が ガードする',await E("(()=>{let r=0;for(let i=0;i<30;i++){__fg.tick();if(__fg.G.f[1].st==='block')r=1}return r})()"));ok('有利フレームが出る',await E("(()=>{for(let i=0;i<60;i++)__fg.tick();return __fg.TR.meter.adv!==null})()"));await E("__fg.TR.resetTr();0");
// 課題のお手本
await act('sel');await act('mode:4');await act('tri');await act('tk:2');await run(20);await g.keyboard.press('2');ok('お手本が 成功する',await E("(()=>{let r=0;for(let i=0;i<300;i++){__fg.tick();if(__fg.TR.trial.clear)r=1}return r})()"));
// アーケード：勝つ→次の相手
await act('sel');await act('mode:3');await act('start');await act('edx');for(let k=0;k<5;k++){await E("(()=>{for(let n=0;n<4000&&__fg.scene==='game';n++){if(__fg.G.ph==='fight')__fg.G.f[1].hp=Math.min(__fg.G.f[1].hp,0);__fg.tick();if(__fg.G.ph==='fight'&&__fg.G.f[1].hp<=0){__fg.G.f[1].hp=1;__fg.G.f[0].x=-400;__fg.G.f[1].x=400;__fg.G.time=2;__fg.G.f[0].hp=10000}}})()");if(k===4){ok('結末の場面',await E("!!document.querySelector('.edp')"),'');await g.keyboard.press('Escape')}ok('アーケード '+(k+1)+'人目に勝った',k<4?await E("!!document.querySelector('[data-a=next]')"):await E("/5人ぬき/.test(document.querySelector('#ui').textContent)"),await E("document.querySelector('#ui').textContent.slice(0,80)"));if(k<4){await act('next');await act('edx')}if(k===2){ok('3人目のあと 花火あげ',await E('!!__fg.bon'),'');await act('next');await act('edx')}}
await b.close();process.exit(bad?1:0)})();
