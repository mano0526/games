// 本物の マウスと キーだけで：題名→えらぶ→地図→1戦→ごほうび→地図
export default async({p})=>{const E=async(sel,i=0)=>p.evaluate(([s,i])=>{const L=[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length);const e=L[i];if(!e)return null;const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,e.textContent.trim().slice(0,30)]},[sel,i]);
 const click=async(sel,i=0)=>{const q=await E(sel,i);if(!q){console.log('ない',sel,i);return false}await p.mouse.move(q[0],q[1]);await p.run(3);await p.mouse.down();await p.run(1);await p.mouse.up();await p.run(14);return q[2]};
 const st=()=>p.evaluate(()=>{const S=__k.run.G&&__k.run.G.S;return S?{ph:S.ph,cur:__k.Sc.cur,e:S.F&&S.F.pl[0].e,h:S.F&&S.F.pl[0].hand.length,es:S.F&&S.F.es.map(e=>e.hp),t:S.F&&S.F.t,emb:S.ps[0].emb,kub:S.F&&S.F.pl[0].kub}:{cur:__k.Sc.cur}});
 await p.run(20);console.log(await E('.sc .bt'),await click('.sc .bt',0),JSON.stringify(await st()));
 console.log('えらぶ',await p.evaluate(()=>[...document.querySelectorAll('.sc .bt')].map(b=>b.textContent.trim())));const n=await p.evaluate(()=>[...document.querySelectorAll('.sc .bt')].findIndex(b=>b.textContent.includes('登る')));await click('.sc .bt',n);await p.run(30);console.log(JSON.stringify(await st()));
 await p.waitForTimeout(2600);await click('.nd.go',0);await p.run(60);await p.idle(600);console.log('戦い',JSON.stringify(await st()));await p.shot('r1');
 // 1枚目を ドラッグで
 const card=async i=>p.evaluate(i=>{const e=__k.F.els?null:0;const L=[...document.querySelectorAll('#hand .cd')];const r=L[i]&&L[i].getBoundingClientRect();return r?[r.x+r.width/2,r.y+Math.min(80,r.height/2),__k.run.G.S.F.pl[0].hand.map(c=>c.id)]:L.length},i);
 const c0=await card(0);console.log('手札',JSON.stringify(c0));const foe=await p.evaluate(()=>{const L=__k.run.G.foes();if(!L.length)return null;const[x,y]=__k.Z.scr(...__k.Z.mid('e'+L[0].i));const k=innerWidth/1920;return[x*.75*k,y*.75*k]});console.log('敵',foe);
 const H=c0[2]||[];const a=H.findIndex(x=>/tobi|uchi/.test(x));
 const ai=Math.max(0,a);const q=await card(ai);await p.mouse.move(q[0],q[1]);await p.run(6);await p.shot('r2');await p.mouse.down();await p.run(1);await p.mouse.move(900,500,{steps:4});await p.run(3);await p.shot('r3');const f=await p.evaluate(()=>{const e=__k.F.fpos?__k.F.fpos(0):null;return e});const T=foe||[1290*p.W/1920,560*p.H/1080];await p.mouse.move(T[0],T[1],{steps:4});await p.run(3);await p.shot('r4');await p.mouse.up();await p.run(4);await p.shot('r5');await p.idle(300);console.log('ドラッグ後',JSON.stringify(await st()));
 // くべる：1枚を 篝へ
 const q2=await card(0);await p.mouse.move(q2[0],q2[1]);await p.run(3);await p.mouse.down();await p.mouse.move(340*p.W/1920,930*p.H/1080,{steps:5});await p.run(3);await p.shot('r6');await p.mouse.up();await p.run(6);await p.shot('r7');await p.idle(300);console.log('くべた後',JSON.stringify(await st()));
 // キー：1→Enter、E＝番を終える
 await p.keyboard.press('1');await p.run(4);await p.shot('r8');await p.keyboard.press('Enter');await p.run(4);await p.idle(300);console.log('キー後',JSON.stringify(await st()));await p.keyboard.press('e');await p.run(12);await p.shot('r9');await p.idle(600);console.log('次の番',JSON.stringify(await st()));await p.shot('r10');console.log('エラー',p.er)}
