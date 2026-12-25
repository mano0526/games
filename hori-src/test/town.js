// 足した物の 試験：住人・鍛冶・釣り・料理・手帳・保存
const L=require('./lib.js');const O=process.argv[2];(async()=>{const t=await L.open({vp:{width:1366,height:768}});await t.start(777);await t.run(30);const show=r=>{for(const[a,b]of r)console.log(b===true?'○':'× だめ',a,b===true?'':JSON.stringify(b))};
show(await t.p.evaluate(async()=>{const h=__h,S=h.S,P=h.P,G=h.G,T=h.T,o=[];const ok=(n,v)=>o.push([n,v]);const run=n=>{for(let i=0;i<n;i++){P.hp=P.mhp;h.step()}};const X=S.spawn[0]+40,Y=60;window.__X=X;
for(let y=Y-14;y<Y+6;y++)for(let x=X-6;x<X+64;x++){h.setTile(x,y,y>=Y?T.stone:0);S.w[h.idx(x,y)]=0;S.liq[h.idx(x,y)]=0}
// 4軒ならび
for(let k=0;k<4;k++){const A=X+k*9;for(let x=A;x<A+9;x++){h.setTile(x,Y-6,T.wood);for(let y=Y-6;y<Y;y++)S.w[h.idx(x,y)]=h.W.wood}for(let y=Y-6;y<Y;y++){if(y<Y-3)h.setTile(A,y,T.wood);if(k===3)h.setTile(A+8,y,T.wood)}h.addObj({k:'door',x:A,y:Y-3});h.addObj({k:'torch',x:A+4,y:Y-4});h.addObj({k:'chair',x:A+5,y:Y-2})}
P.x=(X+4)*16;P.y=Y*16-42;P.fallY=P.y;P.vx=P.vy=0;ok('空き家が 4つ',h.freeRooms().length===4||h.freeRooms().length);S.flags.p_anvil=S.flags.fish=S.flags.b_king=1;P.mhp=120;run(1500);ok('4人 住む',Object.keys(h.town()).length===4||Object.keys(h.town()));ok('4人 いる',G.npc.filter(n=>n.who).length===4||G.npc.length);run(1200);ok('家の 中に いる',G.npc.filter(n=>n.who).every(n=>n.x>X*16&&n.x<(X+36)*16)||G.npc.map(n=>n.x/16-X));
// 鍛冶
P.coins=99999;h.addItem('star',99);h.addItem('sword_iron',1);h.interact(G.npc.find(n=>n.who==='kaji'));h.UI.guard=0;h.UI.hud();h.FG.k='sword_iron';for(let i=0;i<3;i++){h.forgeGo(1);await new Promise(r=>setTimeout(r,2400));}ok('ていねいに 3回＝＋3',h.fl('sword_iron')===3||h.fl('sword_iron'));h.UI.dirty=true;h.UI.hud();return o}));
if(O)await t.p.screenshot({path:O+'/t1.png'});
show(await t.p.evaluate(async()=>{const h=__h,S=h.S,P=h.P,G=h.G,T=h.T,o=[],X=window.__X,Y=60;const ok=(n,v)=>o.push([n,v]);const run=n=>{for(let i=0;i<n;i++){P.hp=P.mhp;h.step()}};h.UI.close();
const od=h.order();h.addItem(od.k,od.n);h.interact(G.npc.find(n=>n.who==='tsuri'));h.UI.guard=0;h.UI.dirty=true;h.UI.hud();document.querySelector('#od').click();ok('注文を わたせる',!!S.flags.ord.done);h.UI.close();
// 池
for(let y=Y;y<Y+5;y++)for(let x=X+42;x<X+56;x++){h.setTile(x,y,0);S.liq[h.idx(x,y)]=255}P.x=(X+39)*16;P.y=Y*16-42;P.fallY=P.y;P.inv[0]={k:'rod_wood',n:1};P.sel=0;run(60);const aim=()=>{h.IN.mx=(P.x+130-h.R.cam.x)/h.R.vw*innerWidth;h.IN.my=(P.y-10-h.R.cam.y)/h.R.vh*innerHeight};const press=()=>{aim();h.IN.mb=1;h.step();h.IN.mb=0;h.step()};window.__press=press;h.render(1,.3);let got=0,tries=0;const n0=P.stat.fish||0;
for(let q=0;q<25;q++){press();tries++;if(!P.fish)continue;for(let i=0;i<1500&&P.fish&&P.fish.st!==2;i++)h.step();if(P.fish&&P.fish.st===2){for(let i=0;i<6;i++)h.step();press();got++}for(let i=0;i<30;i++)h.step()}
ok('つれる',got>=20||[got,tries]);ok('記録が のこる',Object.keys(P.fishes||{}).length>0);
// 料理
P.inv.fill(null);h.addItem('funa',3);h.addObj({k:'campfire',x:(P.x>>4)-2,y:Y-1});ok('たき火が 設備',h.UI.stations().has('fire'));const q=h.RECIPES.find(r=>r.k==='yaki');ok('どの魚でも 焼ける',!!h.UI.can(q,h.UI.stations()));h.UI.craft(q);ok('焼き魚',h.count('yaki')===1&&h.count('funa')===2);
// もう1度 つって 絵を とる
P.inv[0]={k:'rod_iron',n:1};P.sel=0;run(40);press();run(90);return o}));
if(O){await t.shot(O+'/t2.png');for(let i=0;i<4;i++){await t.p.evaluate(i=>{__h.openBook(i)},i);await t.p.screenshot({path:O+`/bk${i}.png`})}}
show(await t.p.evaluate(async()=>{const h=__h,o=[];h.UI.close();const a=JSON.stringify([h.P.forge,h.P.fishes,Object.keys(h.town())]);h.P.fish=null;await h.save();await h.loadGame('w1');for(let i=0;i<5;i++)h.step();const P=h.P;o.push(['保存→再開で 同じ',JSON.stringify([P.forge,P.fishes,Object.keys(h.town())])===a||a]);o.push(['住人も もどる',h.G.npc.filter(n=>n.who).length===4||h.G.npc.length]);return o}));
await t.b.close();if(t.err.length)process.exit(1)})()
