// 初期デッキだけの強さ。本家の2人（アイアンクラッド・サイレント。数字は 攻略サイトで 確かめた物）を 試験の中だけで 再現して 同じ敵で くらべる
// node start.mjs 回数 種 [kube=1] [T='{"tb_tobi":…}'＝札の fx の 差しかえ]   出る数：へった体力（遺物の回復こみ）／番の数。小さいほど 強い
import {Game} from '../web/core.js';import {C,CH} from '../web/cards.js';import {R} from '../web/relics.js';import {ENC} from '../web/foes.js';import {fightTurn,moves,rate} from './think.mjs';
const [n='12',s0='1',...r]=process.argv.slice(2),O=Object.fromEntries(r.map(x=>[x.slice(0,x.indexOf('=')),x.slice(x.indexOf('=')+1)]));
const rf=(id,t,c,tg,fx,o)=>C[id]={id,ch:'ref',n:id,r:0,t,c,tg,fx,...o};const rep=(x,k)=>Array(k).fill(x);
rf('r_hit','a',1,'e',[['a',[6,9]]]);rf('r_grd','s',1,'n',[['b',[5,8]]]);rf('r_bash','a',2,'e',[['a',[8,10]],['s','vuln',[2,3]]]);
rf('r_neu','a',0,'e',[['a',[3,4]],['s','weak',[1,2]]]);rf('r_sur','s',1,'n',[['b',[8,11]],['dis',1]]);
R.r_bb={n:'',r:0,on:{fe:(G,p,q)=>G.heal(q,6)}};R.r_snake={n:'',r:0,on:{fs:(G,p)=>G.st(p,'dNext',2)}};
CH.IC={...CH.igusa,n:'IC',deck:[...rep('r_hit',5),...rep('r_grd',4),'r_bash'],relic:'r_bb'};CH.SI={...CH.igusa,n:'SI',deck:[...rep('r_hit',5),...rep('r_grd',5),'r_neu','r_sur'],relic:'r_snake'};
if(O.T)for(const [k,v] of Object.entries(JSON.parse(O.T)))C[k].fx=v;
const G0=[['序盤',ENC[0].e,'m'],['中盤',ENC[0].h,'m'],['強敵',ENC[0].k,'e'],['主',ENC[0].b,'b']];
for(const ch of (O.ch||'IC,SI,igusa,shikimi,tobari,iwane').split(',')){const out=[];for(const [nm,L,kind] of G0.slice(0,+(O.g||4))){let d=0,t=0,m=0;for(const e of L)for(let i=0;i<+n;i++){const G=Game.make({seed:+s0+i*37,asc:0,ps:[{ch}]}),S=G.S,q=S.ps[0];q.hp=q.mhp=300;q.emb=+O.kube?1:0;G.fight(e,kind);const F=S.F,p=F.pl[0];let k=0;
 while(S.ph==='fight'&&!F.fin&&F.t<40&&k++<200){for(let a=0;a<4;a++){const seq=fightTurn(G,0,2);if(!seq.length)break;let b=0;for(const x of seq){if(S.ph!=='fight'||F.fin)break;if(G.act(0,x)===false){b=1;break}}if(!b)break}
  if(+O.kube&&S.ph==='fight'&&!F.fin&&q.emb>0&&!p.kub&&!p.ask&&p.hand.length){const c=p.hand.slice().sort((a,b)=>rate(a.id,q)-rate(b.id,q))[0];if(p.hand.some(x=>x!==c&&C[x.id].c===p.e+1)){G.act(0,['kube',c.u]);for(const x of fightTurn(G,0,2))if(G.act(0,x)===false)break}}
  let z=0;while(S.ph==='fight'&&p.ask&&z++<9)G.act(0,moves(G,0)[0]);if(S.ph==='fight'&&!F.fin)G.act(0,['end']);G.ev.length=0}
 d+=300-q.hp;t+=F.t;m++}out.push(`${nm} ${(d/m).toFixed(1).padStart(5)}/${(t/m).toFixed(1)}`)}
 console.log(ch.padEnd(8),out.join('  '))}
