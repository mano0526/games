// 消える 予告と、負けた 時の 一言。 node g.js 出力の頭 1280x720 hint.js "shot=1"
const SH=/shot=1/.test(q||''),ok=(n,c)=>console.log(c?'○':'×',n);
const go=async md=>{await p.evaluate(md=>{const f=__f;localStorage.fb_last=JSON.stringify({md,char:0});},md);await p.reload();await p.waitForFunction('window.__f&&__f.V.ready()');await p.waitForTimeout(300);await p.click('[data-a=quick]');await p.waitForTimeout(400);
  await p.evaluate(()=>{const f=__f,pid=Object.keys(f.S.local)[0];f.S.db.update('r/'+f.S.code+'/m',{target:1,lv:0});f.S.db.update('r/'+f.S.code+'/p/'+pid,{ok:true});});await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('.lk-go').click());await p.waitForFunction(()=>__f.scr==='game'&&__f.elapsed()>.5);};
const lose=async fn=>{await p.evaluate(s=>{const o=Object.values(__f.G.me).find(o=>__f.S.local[o.pid]);new Function('o','f','g','C',s)(o,o.f,o.f.g,Core);Core.H.die(o);},fn);await p.waitForFunction(()=>__f.scr==='end');return p.evaluate(()=>{const e=document.querySelector('.tip');return e?e.textContent:'';});};
// 絵：まる（only=p｜t で 片方だけ）
if(!/only=t/.test(q||'')){await go('p');const r=await p.evaluate(()=>{const o=Object.values(__f.G.me).find(o=>__f.S.local[o.pid]),f=o.f,c=f.cur,W=6,H=13;f.g.fill(0);const a=c.a,b=c.b===a?(a%4)+1:c.b;c.b=b;for(const[x,y,v]of[[1,12,a],[1,11,a],[2,12,a],[3,12,b],[3,11,b],[4,12,b],[0,12,b]])f.g[y*W+x]=v;c.x=2;c.r=1;const h=Core.pHint(f);__f.G.me.c1&&(__f.G.me.c1.ai.t=99);return[h.length,h.filter(q=>q[1]===a).length];});ok('予告 まる '+r,r[0]>=8);if(SH)await shot('p');
let t=await lose("g.fill(0);for(let y=0;y<13;y++)g[y*6+2]=1+y%4;for(let x=0;x<6;x++)if(x!==2)g[12*6+x]=1+x%3;");ok('×の列：'+t,/×の 列/.test(t));if(SH){await p.waitForTimeout(400);await shot('t1');}
await go('p');t=await lose("g.fill(0);for(let i=6*4;i<78;i++)g[i]=C.OJ;");ok('じゃま：'+t,/じゃまが 54こ/.test(t));
await go('p');t=await lose("g.fill(0);for(let i=6;i<78;i++)g[i]=1+(i*7+Math.floor(i/6)*2)%4;");ok('れんさ なし：'+t,/れんさが 出ません/.test(t));await p.waitForTimeout(400);if(SH)await shot('t2');ok('はじめの えらび は もう1戦',await p.evaluate(()=>{const e=document.querySelector('#ui .f');return e&&e.dataset.a==='again';}));await p.click('[data-a=tipod]');await p.waitForTimeout(400);ok('お題へ',await p.evaluate(()=>__f.scr==='odai'&&OD.md==='p'));
}
// ブロック
if(!/only=p/.test(q||'')){await go('t');const n=await p.evaluate(()=>{const o=Object.values(__f.G.me).find(o=>__f.S.local[o.pid]),f=o.f;f.g.fill(0);f.cur.y=2;const k=f.cur.k,cs=Core.ROT[k][f.cur.r],mx=Math.max(...cs.map(c=>c[1])),H=new Set(cs.map(c=>(21-mx+c[1])*10+c[0]+f.cur.x));for(const y of new Set([...H].map(h=>Math.floor(h/10))))for(let x=0;x<10;x++)if(!H.has(y*10+x))f.g[y*10+x]=1+x%7;for(const h of H)for(let y=Math.floor(h/10)-1;y>=20;y--)if(!H.has(y*10+h%10))f.g[y*10+h%10]=0;return[...H];});if(SH){await p.waitForTimeout(120);await shot('b');}
t=await lose("g.fill(0);for(let y=2;y<22;y++)for(let x=0;x<10;x++)g[y*10+x]=(x+y)%4?2:0;");ok('すきま：'+t,/すきまが/.test(t));
await go('t');t=await lose("g.fill(0);for(let y=4;y<22;y++)for(let x=1;x<10;x++)g[y*10+x]=2;Object.assign(__f.G.sum[o.pid]=__f.G.sum[o.pid]||{atk:0,big:0,score:0},{lines:9,combo:1,tetra:0,off:0,chain:0});");ok('4列：'+t,/4列/.test(t));
await go('t');t=await lose("g.fill(0);for(let y=2;y<22;y++)g[y*10+4]=2;Object.assign(__f.G.sum[o.pid]=__f.G.sum[o.pid]||{atk:0,big:0,score:0},{lines:20,combo:5,tetra:2,off:20,chain:0});");ok('言えない時は なし「'+t+'」',t==='');
}
