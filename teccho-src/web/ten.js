// 十人抜き：性格の ちがう 10人と 1人ずつ。5回 倒せば 勝ち。3つ目の ★は その人の 弱みを 突くと つく。2周目は 強い
import {CH} from './chara.js';
export const GOAL=5,TIME=240;
// a＝目標：文・できたか・いま どこまで（m＝自分、c＝tally）
const A={
 near:['7mより 近くで 2回 倒す',(m,c)=>c.nr>=2,(m,c)=>`${c.nr}/2`],
 mid:['12mより 遠くで 2回 倒す',(m,c)=>c.fk>=2,(m,c)=>`${c.fk}/2`],
 ex:['手榴弾か なぐって 1回 倒す',(m,c)=>c.ex>=1,(m,c)=>`${c.ex}/1`],
 st:['やられずに 続けて 3回 倒す',(m,c)=>c.st>=3,(m,c)=>`${c.st}/3`],
 st2:['やられずに 続けて 2回 倒す',(m,c)=>c.st>=2,(m,c)=>`${c.st}/2`],
 hs:['頭を 撃って 2回 倒す',m=>m.hs>=2,m=>`${m.hs}/2`],
 ac:['20発より多く 撃って、命中率 25%',(m,c)=>c.sh>20&&c.ht/c.sh>=.25,(m,c)=>c.sh?`${Math.round(c.ht/c.sh*100)}%`:'まだ']};
// 名前・戦場・空・目標（ならび順は 保存と つながっているので かえない）
export const TEN=[['ハヤセ',6,0,'ac'],['オキノ',3,0,'st2'],['ミナト',1,0,'near'],['タチバナ',4,0,'mid'],['クロダ',0,0,'ex'],
 ['ドルン',5,0,'st'],['シュタール',3,1,'ex'],['ヴォルク',1,1,'mid'],['ガイスト',6,1,'hs'],['ラーベ',5,1,'near']].map(([n,map,tod,a],i)=>({i,n,map,tod,aim:A[a],c:CH[n]}));
export const lvOf=(lap,i,easy)=>Math.max(0,Math.min(3,(lap?1.9+i*.12:.15+i*.2)-(easy?.8:0)));
const box=S=>S.tn=S.tn||{s:[{},{}],f:[{},{}]};
export const of=(S,lap,i)=>S.tn&&S.tn.s[lap][i]||[0,0,0];
export const won=(S,lap,i)=>!!of(S,lap,i)[0];
export const open=(S,lap,i)=>lap&&!TEN.every(t=>won(S,0,t.i))?false:i===0||won(S,lap,i-1);
export const lap2=S=>TEN.every(t=>won(S,0,t.i));
export const losses=(S,lap,i)=>S.tn&&S.tn.f[lap][i]||0;
export const total=S=>S.tn?S.tn.s.reduce((t,l)=>t+Object.values(l).reduce((x,a)=>x+a[0]+a[1]+a[2],0),0):0;
export const next=(S,lap)=>{const q=TEN.find(t=>!won(S,lap,t.i));return q?q.i:0};
// 勝った時だけ ★。負けは 回数を おぼえる（2回で「ゆるめ」が えらべる）
export const put=(S,lap,i,w,m,c)=>{const b=box(S);if(w!==0){b.f[lap][i]=(b.f[lap][i]||0)+1;return [0,0,0]}const a=[1,m.d<=2?1:0,TEN[i].aim[1](m,c)?1:0],o=b.s[lap][i]||[0,0,0];b.s[lap][i]=a.map((v,k)=>v||o[k]);return a};
