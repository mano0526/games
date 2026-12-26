// 試合を くり返しても 形・絵が ふえ続けないか（KD=遊び,…）。人を 先に 全部 読む。run は 絵を 描かないので draw も よぶ
const K=process.env.KD.split(',');await T.ev(async()=>{for(const c of['towa','jin','koharu','gou','mio','luka','shino','leo'])await __y.S.fk.load(c)});let i=0;
for(const k of K){await T.ev(([k,r])=>{__y.force={room:r%3,desk:r%4,back:r%4};__y.solo(k,{n:3,lv:1,rate:0,len:0})},[k,i++]);await T.p.waitForFunction(()=>__y.mode==='play',null,{timeout:60000});await T.ev(()=>{T.run(2);return T.draw(2)});console.log(i,k,await T.ev(()=>JSON.stringify(__y.G.r.info.memory)))}
