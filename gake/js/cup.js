// 大会：8人の 勝ちあがり。画面は 知らない（node で 試せる）
// 試合 0〜3＝準々決勝、4・5＝準決勝、6＝決勝。COM同士は 本当に 1試合 計算して 勝った方を 決める（くじ引きではない）
import {KEYS,STAGES,Match,cpuInput,Rng} from './sim.js';
export const CUPLV=[2,3,4];// あいた席の COMの 強さ（進むほど 強い）
export const RND=j=>j<4?0:j<6?1:2;
export const RNAME=['準々決勝','準決勝','決勝'];
export class Cup{
 // me：えらぶ画面から 来た人（cpu 0＝人）。のこりは まだ 出ていない闘士の COM で うめる
 constructor(me,opt,seed,want=-1){this.r=new Rng(seed>>>0||1);const R=n=>this.r.n()*n|0,mix=a=>{for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
  this.opt=opt;this.want=want;const hu=me.filter(p=>!p.cpu),co=me.filter(p=>p.cpu),left=mix(KEYS.filter(k=>!me.some(p=>p.key===k)));
  while(hu.length+co.length<8)co.push({key:left.pop()||KEYS[R(KEYS.length)],col:0,cpu:9});
  // 人どうしは できるだけ おそく 当たる 山に
  const at=[0,4,2,6].map(b=>b+R(2));if(R(2))at.reverse();this.e=Array(8).fill(null);mix(hu).forEach((p,i)=>this.e[at[i]]=p);mix(co);for(let i=0;i<8;i++)this.e[i]=this.e[i]||co.pop();
  this.m=[...Array(7)].map((_,j)=>({a:j<4?j*2:-1,b:j<4?j*2+1:-1,w:-1,lose:'',st:0,seed:0}));for(const q of this.m){q.st=want<0?R(STAGES.length):want;q.seed=this.r.n()*4294967295>>>0||1;}this.sm=null;}
 get j(){return this.m.findIndex(q=>q.w<0);}
 get done(){return this.j<0;}
 get champ(){return this.m[6].w;}
 com(j){const q=this.m[j];return!!(this.e[q.a].cpu&&this.e[q.b].cpu);}
 // 人が まだ 残っているか
 get alive(){return this.e.some((p,i)=>!p.cpu&&!this.out(i));}
 out(i){return this.m.some(q=>q.w>=0&&(q.a===i||q.b===i)&&q.w!==i);}
 pl(j){const q=this.m[j];return[q.a,q.b].map(i=>{const p=this.e[i];return{...p,cpu:p.cpu===9?CUPLV[RND(j)]:p.cpu||0};});}
 set(j,s,M){const q=this.m[j];if(q.w>=0)return;q.w=s?q.b:q.a;q.sc=M.f.map(f=>M.opt.time?f.kos-f.falls:Math.max(0,f.stocks));if(j<6){const n=this.m[j<4?4+(j>>1):6];n[j%2?'b':'a']=q.w;}}
 // COM同士を 少しずつ 計算する（1回に n コマ）。おわったら true
 calc(n){const j=this.j;if(j<0||!this.com(j))return true;const q=this.m[j],S=this.sm||(this.sm=new Match(this.pl(j),{...this.opt,stage:q.st,seed:q.seed}));
  for(let i=0;i<n&&!S.over;i++)S.step(S.f.map(f=>cpuInput(S,f)));if(!S.over&&S.t<36000)return false;
  const w=S.f.find(f=>f.rank===1)||[...S.f].sort((a,b)=>b.stocks-a.stocks||a.hibi-b.hibi)[0];this.sm=null;this.set(j,w.i,S);return true;}
}
