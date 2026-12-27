// きょうの 三番勝負：日づけだけで 場所・遊び方・きまり・目標が きまる（通信しない）。負けても さいごまで やれば ★1つ
import {total as tenTotal} from './ten.js';import {FLD,FL,fname} from './fields.js';import {PRES,lawTx} from './rules.js';
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
export const DAYS=7;                                   // 何日前まで えらべるか
export const ymd=(o=0,d=new Date)=>{const q=new Date(d.getFullYear(),d.getMonth(),d.getDate()-o);return q.getFullYear()*1e4+(q.getMonth()+1)*100+q.getDate()};
// 目標：名前・できたか（G＝試合、c＝自分の 数）・いま どこまで
export const AIM={
 k6:['6人 倒す',(m)=>m.k>=6,m=>`${m.k}/6`],
 k3:['3人 倒す',(m)=>m.k>=3,m=>`${m.k}/3`],
 d5:['やられるのは 5回まで',(m)=>m.d<=5,m=>`${m.d}回`],
 d3:['やられるのは 3回まで',(m)=>m.d<=3,m=>`${m.d}回`],
 st:['やられずに 続けて 3人 倒す',(m,c)=>c.st>=3,(m,c)=>`${c.st}/3`],
 hs:['頭を 撃って 2人 倒す',(m)=>m.hs>=2,m=>`${m.hs}/2`],
 ex:['手榴弾か なぐって 1人 倒す',(m,c)=>c.ex>=1,(m,c)=>`${c.ex}/1`],
 fr:['20mより 遠くの 敵を 倒す',(m,c)=>c.far>=20,(m,c)=>c.far?`${Math.floor(c.far)}m`:'まだ'],
 ac:['20発より多く 撃って、命中率 25%',(m,c)=>c.sh>20&&c.ht/c.sh>=.25,(m,c)=>c.sh?`${Math.round(c.ht/c.sh*100)}%`:'まだ'],
 cp:['旗を 1つ 持ち帰る',(m)=>m.cap>=1,m=>`${m.cap}/1`],
 zn:['陣地を 2回 おさえる',(m)=>m.cap>=2,m=>`${m.cap}/2`]};
const pk=(r,a)=>a[Math.floor(r()*a.length)];
// 3番ぶん：1番＝いつもの きまりで 短く／2番＝場所を とり合う／3番＝変わった きまり
export function plan(day){const r=rng(day*7919);for(let i=0;i<5;i++)r();const ms=[0,1,3,4,5,6,7].filter(m=>(m!==6||day>=20261228)&&(m!==7||day>=20261230))/* 前の日の 中身が かわらないように、ならびは ここで 決める */;for(let i=ms.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[ms[i],ms[j]]=[ms[j],ms[i]]}const L=[];
 for(let i=0;i<3;i++){const map=ms[i],F=FLD[map],mode=[()=>pk(r,['kill','kill','tag','ffa']),()=>pk(r,['zone','hill','flag','bomb']),()=>pk(r,['kill','kill','duel','arms','ffa'])][i](),mx=Math.min(F.max,4);
  const p=i<2||mode==='duel'||mode==='arms'?(i===1&&r()<.35?pk(r,[1,7]):0):pk(r,[2,3,4,5,6,7,8,9]),law=p?PRES[p][1]:{};
  const n=mode==='ffa'?4:mode==='duel'?pk(r,[1,2]):mode==='flag'?2:mode==='bomb'?3:mode==='arms'?2:Math.min(mx,1+Math.floor(r()*3)+(i===0&&r()<.5?0:0));
  const A=['d5','st','k6'];if(!law.hd&&law.gn!=='rnd')A.push('hs');if(law.nd!==0)A.push('ex');if(!law.gn&&law.ad!==0)A.push('fr','ac');if(mode==='zone'||mode==='hill')A.push('zn','zn');
  const aim=mode==='flag'?pk(r,['cp','cp','k6','d5']):mode==='bomb'?pk(r,['k3','st','d5']):mode==='duel'?pk(r,['k3','d3','st']):mode==='arms'?pk(r,['d5','st']):pk(r,A);
  const tod=r()<.3&&F.sky.length>1?1:0;L.push({i,map,mode,n,tod,law:{...law},p,aim,time:180,lim:{kill:mode==='kill'?15:0,tag:12,ffa:10,zone:0,hill:0,flag:2}[mode]||0})}return L}
export const nTx=b=>b.mode==='ffa'?b.n+'人':`${b.n}対${b.n}`;
export const stars=(b,w,G,c)=>[1,w===0?1:0,AIM[b.aim][1](G.me,c)?1:0];
export const cnt=a=>(a||[]).reduce((x,y)=>x+y,0);
export const total=S=>tenTotal(S)+Object.values(S.dy||{}).reduce((t,d)=>t+(Array.isArray(d)?d:[]).reduce((x,a)=>x+cnt(a),0),0);
export const put=(S,day,i,s)=>{S.dy=S.dy||{};const d=S.dy[day]=S.dy[day]||[0,0,0].map(()=>[0,0,0]);const o=d[i]||[0,0,0];d[i]=s.map((v,k)=>v||o[k]);return cnt(d[i])-cnt(o)};
export const of=(S,day,i)=>(S.dy&&S.dy[day]&&S.dy[day][i])||[0,0,0];
export const line=b=>`${fname(b.map)}・${nTx(b)}${b.p?'・'+lawTx(b.law):''}`;
