// 遊び方ごとの きまり：渡り銃（arms）・十波の守り（wave）・練習場（range）。画面なしでも動く
import {rnd} from './phys.js';
export const LAD=[['sm',2],['ar',2],['mg',2],['sg',1],['sn',1],['pi',1],['x',1]];export const LADN=LAD.reduce((a,b)=>a+b[1],0);
export const ladAt=n=>{let i=0;for(const [,k] of LAD){if(n<k)return i;n-=k;i++}return LAD.length-1};
export const WAVES=10;
export const PERK={
 hp:['ぶあつい胸当て','体力の上限 +35'],dmg:['徹甲弾','与えるダメージ +20%'],rel:['早込め','リロードが 30% 速い'],vamp:['奪う','倒すと 体力が 30 もどる'],mag:['大きな弾倉','1度に撃てる弾 +50%'],run:['軽い靴','足の速さ +12%'],nade:['投げ物袋','手榴弾を 毎波 4つ持つ'],head:['鷹の目','頭への ダメージ +60%'],rain:['雨男','時雨の間 ダメージ 1.7倍'],edge:['背水','体力40以下の間 ダメージ 1.8倍'],mate:['号令','味方の ダメージと 体力 +50%'],mel:['銃床','なぐると 必ず1撃。体力が 全部もどる']};
const MIX=[['sm','ar'],['ar','sm','sg'],['sg','sg','sm'],['ar','sn','ar'],['mg','ar','sg'],['sm','sg','sm','sn']];
export class Wave{ // 波：敵は 人数の決まった席を 使い回して 出てくる
 constructor(G){this.G=G;this.n=G.o.wv||0;this.up=1;this.from=[];this.left=0;this.ph='rest';this.t=5;this.offer=null;this.took=[]}
 init(){for(const k of this.G.o.took||[]){this.offer=[k];this.pick(0)}this.from=[...this.took]}
 get alive(){return this.G.men.filter(m=>m.team===1&&m.alive).length}get rem(){return this.left+this.alive}
 next(){const G=this.G;this.offer&&this.pick(Math.random()*3|0);this.n++;this.left=3+Math.round(this.n*1.3)+(G.o.n-1)*2;this.big=this.n%5===0?this.n/5:0;this.ph='fight';this.t=0;this.from=[...this.took];this.cap=Math.min(5,1+Math.ceil(this.n/3)+(G.o.n-1));let i=0;for(const m of G.men)if(m.team===1){m.resT=.2+i*1.1;i++}if(this.n%3===0){G.sqOn=1;G.sqT=90;G.ev('squall',{on:1})}G.ev('wave',{n:this.n,big:this.big})}
 step(dt){const G=this.G;if(this.ph==='rest'){const o=Math.ceil(this.t);this.t-=dt;if(Math.ceil(this.t)!==o&&this.t<3&&this.t>0)G.ev('count',{c:Math.ceil(this.t)});if(this.t<=0)this.next();return}this.t+=dt;
  this.kn=(this.kn||0)-dt;if(this.kn<=0){this.kn=3.5;const c=G.men.filter(m=>m.team===0&&m.alive);if(c.length)G.know(1,c[Math.random()*c.length|0],.45,this.rem<=2?1.5:7)}
  if(this.rem<=2)for(const m of G.men)if(m.team===1&&m.alive&&G.me)seenAll(G,m);
  if(this.rem<=0){if(G.sqOn){G.sqOn=0;G.ev('squall',{on:0})}if(G.tdP){G.tdP=0;G.ev('tide',{p:0})}G.sqT=1e9;if(this.n>=WAVES){G.end(0);return}this.ph='rest';this.t=14;this.up=1;G.ev('clear',{n:this.n});for(const m of G.men)if(m.team===0){if(!m.alive)G.spawn(m);else{m.hp=m.hpM;for(const w of m.kit){m.am[w].r=G.wp(m,w).res}m.gn.f=m.pk.nade?4:2;m.gn[m.spk]=m.cpu?1:2}}this.offer=this.deal()}}
 deal(){const m=this.G.me||{};const K=Object.keys(PERK).filter(k=>!(m.pk&&m.pk[k])&&(k!=='mate'||this.G.o.n>1));const o=[];while(o.length<3&&K.length)o.push(K.splice(Math.random()*K.length|0,1)[0]);return o}
 pick(i){const G=this.G,k=this.offer&&this.offer[i];if(!k)return;this.offer=null;this.took.push(k);const L=k==='mate'?G.men.filter(m=>m.team===0&&m!==G.me):G.me?[G.me]:[];for(const m of L){m.pk[k]=1;if(k==='mate'){m.hpM=150;m.hp=150}if(k==='hp'){m.hpM+=35;m.hp=m.hpM}if(k==='nade')m.gn.f=4;if(k==='mag')for(const w of m.kit)m.am[w].m=G.wp(m,w).mag}G.ev('perk',{k})}
 can(m){return this.ph==='fight'&&(m.team===1?this.left>0&&this.alive<this.cap:false)}
 make(m){ // つぎの敵を 決める
  this.left--;const M=MIX[(this.n-1)%MIX.length];const b=this.big>0;if(b)this.big--;m.big=b?1:0;const w=b?'mg':M[Math.random()*M.length|0];m.kit=[w,'pi'];m.w=w;m.hpM=b?360:100;m.name=b?'重装兵':m.nm}
}
const seenAll=(G,m)=>{const k=G.team[0].mem.get(m.id);if(!k||G.t-k.t>.8)G.team[0].mem.set(m.id,{x:m.x,y:m.y,z:m.z,t:G.t,s:1,m})};
// 練習場：的になる兵士。撃ってこない。倒すと すぐ立ち直る
export const DRILL=[['move','歩いてみる'],['sprint','走る'],['ads','のぞいて 当てる'],['head','頭に 当てる'],['rel','弾を こめ直す'],['gr','手榴弾を 投げる'],['slide','走りながら しゃがんで 滑りこむ'],['vault','低い物に よじのぼる'],['ml','なぐって 倒す'],['sw','ちがう銃に 持ちかえる']];
export class Range{
 constructor(G){this.G=G;this.done={};this.mv=0}
 did(k){if(this.done[k])return;this.done[k]=1;this.G.ev('drill',{k,all:DRILL.every(([q])=>this.done[q])})}
 place(me){const G=this.G,f=me.dir();let L=[];const Q=G.all.filter(n=>{const d=Math.hypot(n.x-me.x,n.z-me.z);return d>4&&d<42&&(n.x-me.x)*f[0]+(n.z-me.z)*f[2]>d*.72&&G.ph.los([me.x,me.y+1.6,me.z],[n.x,n.y+1.0,n.z])});for(const d of[7,12,18,26,38]){let b=null,bs=9;for(const n of Q){const l=Math.hypot(n.x-me.x,n.z-me.z);if(L.some(o=>Math.hypot(o.x-n.x,o.z-n.z)<2.2))continue;const s=Math.abs(l-d)+rnd(.8);if(s<bs){bs=s;b=n}}if(b)L.push(b)}return L}
 step(dt){const G=this.G,m=G.me;G.left=0;if(!m||!m.alive)return;const v=Math.hypot(m.vx,m.vz);if(v>1&&(this.mv+=dt)>.8)this.did('move');if(m.sprint&&v>4)this.did('sprint');if(m.sl>0)this.did('slide');if(m.vault)this.did('vault');for(const w of m.kit)m.am[w].r=Math.max(m.am[w].r,WPR(G,w));if(m.gn.f<2&&m.gT<=0)m.gn.f=2;if(m.gn[m.spk]<2&&m.gT<=0)m.gn[m.spk]=2}
}
const WPR=(G,w)=>G.WP[w].res;
