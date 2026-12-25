// 灯守の 強さ：node mori.js 武器 防具 体力 [へた=1]（火台を ともしなおし、突進を さそう 人のまね）
const L=require('./lib.js');(async()=>{const [w='sword_iron',ar='iron',hp='160',bad='0']=process.argv.slice(2);const t=await L.open({vp:{width:960,height:540}});await t.start(12345);await t.run(30);
console.log(await t.p.evaluate(([w,ar,hp,bad])=>{const h=__h,S=h.S,P=h.P,R=h.R,IN=h.IN,G=h.G,out=[],[tx,ty]=S.flags.tw;for(const g of [1,2,3])h.openGate(g);
for(let rep=0;rep<3;rep++){h.EN.length=0;h.PRJ.length=0;G.boss=null;S.flags.l_mori=0;for(const o of h.twB(5))o.off=1;P.inv.fill(null);P.inv[0]={k:w,n:1};P.inv[1]={k:'arrow',n:900};P.inv[2]={k:'torch',n:99};P.sel=0;['head','body','legs'].forEach(q=>P.eq[q]=ar==='0'?null:q+'_'+ar);P.dead=0;P.buffs={};P.mhp=P.hp=hp;P.x=(tx-11)*16;P.y=(ty+56)*16-42;P.fallY=P.y;P.vx=P.vy=0;P.last=0;let n=0,st=0,brn=0,pb=0,eat=0,e=null;
while(n<240*60&&!P.dead){if(n%6===0){R.cam.x=P.x-R.vw/2;R.cam.y=P.y-R.vh*.6}
if(!e)e=h.G.boss;if(e){if(e.dead)break;if(!bad||n%22===1){IN.k={};const ex=e.x+24,dx=ex-P.x-10,g=Math.abs(dx),bow=h.I[w].kind==='bow',want=e.stun>0&&!bow?h.I[w].len*.7+20:bow?170:h.I[w].len+34;IN.mx=(ex-R.cam.x)/R.vw*innerWidth;IN.my=(e.y+40-R.cam.y)/R.vh*innerHeight;IN.mb=bad&&Math.random()<.3?0:1;if(g<want*.75)IN.k[dx>0?'KeyA':'KeyD']=1;else if(g>want*1.1)IN.k[dx>0?'KeyD':'KeyA']=1;
if(e.md==='rush'&&e.ph>40&&g<120&&!e.stun)IN.k.Space=1;if(h.PRJ.some(p=>p.k==='quakeE'&&Math.abs(p.x-P.x)<56&&Math.sign(P.x-p.x)===Math.sign(p.vx)))IN.k.Space=1}
for(const o of h.twB(5))if(o.off&&Math.abs(o.x*16+16-P.x-10)<40&&n%(bad?120:50)===0)h.interact(o);if(e.brn&&!pb)brn++;pb=e.brn}
if(P.hp<hp*.4&&eat<2&&n%1200<2){eat++;P.hp=Math.min(hp,P.hp+50)}
h.step();h.DROP.length=0;G.paused=false;n++}
out.push([bad?'へた':'上手',w,ar,(n/60).toFixed(0)+'秒',P.dead?'まけ 残り'+Math.round(e.hp/e.mhp*100)+'%':e&&e.dead?'勝ち 体力'+Math.round(P.hp):'時間切れ '+(e?Math.round(e.hp/e.mhp*100):'出ない'),'もやした'+brn,'食べた'+eat].join(' '));S.flags.b_mori=0;if(P.dead)h.respawn()}return out.join('\n')},[w,ar,+hp,+bad]));console.log('エラー',t.err.length);await t.b.close()})()
