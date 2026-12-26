// 関所やぶり：7つの関所と 炉の主。札には 相手・場所・決まり・もらえる力が 見えていて、きつい札ほど よい力。残り人数と ひびは 持ちこし
// 画面は 知らない（node で 試せる）
import {BOSS_ST,KEYS,FIGHTERS,STAGES,MODS,Rng} from './sim.js';
export const GATES=7;
// 力：up は 重ねるたびに 上がる。mx は 重ねられる 数
export const POW={
 atk:{c:'剛',n:'剛力',d:'攻撃が 10% 強い',mx:5,k:'#e8743a'},
 wt:{c:'岩',n:'岩のねばり',d:'ふっとびにくい',mx:4,k:'#9aa3a8'},
 spd:{c:'風',n:'風の足',d:'走りと とびが 速い',mx:4,k:'#5fc7c0'},
 gain:{c:'悟',n:'早い覚悟',d:'覚悟が 40% 早く たまる',mx:3,k:'#ffd46a'},
 leech:{c:'吸',n:'ひび吸い',d:'当てると 自分の ひびが へる',mx:3,k:'#c77be0'},
 edge:{c:'崖',n:'崖の血',d:'崖ぎわの力が 内がわでも 出る',mx:3,k:'#ff5a4a'},
 jmp:{c:'翼',n:'もう一とび',d:'空中で もう1回 とべる',mx:1,k:'#8fb4ff'},
 cut:{c:'刻',n:'先の一太刀',d:'相手が ひび25から 始まる',mx:3,k:'#e06a9a'},
 yu:{c:'湯',n:'薬湯',d:'いまの ひびが 0に もどる',mx:99,k:'#7fd08a',now:1},
 life:{c:'命',n:'命綱',d:'残り人数が 1人 ふえる',mx:99,k:'#fff1d0',now:1}};
export const TIER=['ゆるい','ふつう','きつい'];
const LV=[1,2,2,3,3,4,4];
export class Trek{
 // d：続きから（save() の形）
 constructor(me,seed,d){Object.assign(this,{me,seed:seed>>>0||1,n:0,stocks:3,hibi:0,px:{},t:0,help:0,over:0,won:0},d||{});this.me={...(d&&d.me),...me};/* 続きから：使っている 操作の種類（dev）を 控えで 消さない */this.deal();}
 save(){return{me:{key:this.me.key,col:this.me.col||0},seed:this.seed,n:this.n,stocks:this.stocks,hibi:this.hibi,px:this.px,t:this.t,help:this.help,handi:this.handi|0};}
 // いまの 関所の 札（たねと 関所の番号だけで 決まる。読みこみ直しても 同じ）
 deal(){const r=new Rng(this.seed*31+this.n*7919+17),R=n=>r.n()*n|0,pick=a=>a.splice(R(a.length),1)[0],n=this.n;this.cards=[];if(n>=GATES)return;
  const foes=KEYS.filter(k=>k!==this.me.key),st=[...STAGES.keys()],mods=[1,2,3,4,5,6],P=Object.keys(POW).filter(k=>!POW[k].now&&(this.px[k]||0)<POW[k].mx);
  for(let i=0;i<3;i++){const c={tier:i,st:pick(st),foes:[pick(foes)],lv:LV[n]+(i>1?1:0),est:1,mod:0,gift:[]};
   if(i===1){if(r.n()<.5)c.mod=pick(mods);else c.est=2;}
   if(i===2){const v=R(n?3:2);if(v===2){c.foes.push(pick(foes));c.lv=Math.max(1,LV[n]);}else if(v===1){c.est=2;c.mod=n?pick(mods):0;}else{c.est=2;c.head=1;}}
   // もらえる力：ゆるい＝1つ、ふつう＝力 2つ（ひびが 多い時は 1つ＋薬湯）、きつい＝力 2つ＋命綱
   const g=pick(P)||'yu';const g2=P.length?pick(P):'yu';c.gift=i===0?[g]:i===1?[g,this.hibi>40?'yu':g2]:[g,g!=='yu'&&(this.px[g]||0)+2<=POW[g].mx&&r.n()<.5?g:g2,'life'];
   if(i===0&&this.hibi>70&&r.n()<.5)c.gift=['yu'];this.cards.push(c);}
 }
 // 札 i の 試合の 中身（sim.js の Match に わたす 形）
 match(i){const c=this.cards[i],p=this.px,boss=this.n>=GATES;const me={key:this.me.key,col:this.me.col||0,dev:this.me.dev,team:0,start:Math.round(this.hibi),stocks:Math.max(1,this.stocks),px:{...p}},cut=(p.cut||0)*25;
  if(boss)return{want:BOSS_ST,pl:[me,{key:'kurogane',cpu:4,boss:1,col:3,team:1,start:cut,stocks:2}],opt:{stocks:2,items:0,mod:0,ff:0}};
  return{want:c.st,pl:[me,...c.foes.map(k=>({key:k,cpu:Math.min(5,c.lv),team:1,start:cut,stocks:c.est,px:c.head?{atk:1,wt:1}:null}))],opt:{stocks:c.est,items:c.mod===4?2:1,mod:c.mod,ff:0}};}
 // おわった 試合を 書きこむ。勝ちなら もらった力の 一覧
 done(i,win,f,t){this.t+=t;this.stocks=Math.max(0,f.stocks);if(!win){this.over=1;return[];}this.hibi=Math.max(0,Math.min(150,f.hibi*.6));if(this.n>=GATES){this.over=this.won=1;this.n++;return[];}
  const g=this.cards[i].gift;for(const k of g){if(k==='yu')this.hibi=0;else if(k==='life')this.stocks++;else this.px[k]=(this.px[k]||0)+1;}this.n++;this.deal();return g;}
 // 助け：同じ関所から 残り2人で（記録には のこらない）
 again(){this.over=0;this.help++;this.stocks=2;this.hibi=0;}
}
// 強さの 記録：主に 勝てば n=8。同じなら 速い方
export const better=(a,b)=>!b||a.n>b.n||a.n===b.n&&a.n>GATES&&a.t<b.t;
