// ワダツ（ワニ）の しくみの試験：上下の水弾・しっぽの長さ・つかみの奥義
import{newMatch,step,CH,L,R,U,D,P1,P2,P3,SP,SMAX}from'../src/sim.js';import{TRIAL}from'../src/training.js';import{tailPose}from'../src/pose.js';
const ok=(c,m,x='')=>{console.log(c?'OK ':'NG ',m,x);if(!c)process.exitCode=1};
const near=(c0,c1,gap=800,x=0)=>{const S=newMatch(c0,c1);for(let i=0;i<70;i++)step(S,0,0);S.f[0].x=x-gap/2;S.f[1].x=x+gap/2;return S};
const go=(S,n,a,b)=>{const e=[];for(let i=0;i<n;i++){step(S,typeof a==='function'?a(i):a,typeof b==='function'?b(i):b);e.push(...S.ev)}return e};
const has=(e,k,f=()=>1)=>e.some(z=>z.k===k&&f(z)),at=(k,b)=>i=>i===k?b:0,W=4;let S,e;
for(let o=0;o<CH.length;o++){const N=CH[o].name;
 for(const[mv,i]of[['l',P1],['m',P2],['h',P3],['dl',P1|D],['dm',P2|D],['dh',P3|D],['fm',P2|R],['n',SP],['f',SP|R],['d',SP|D],['b',SP|L]]){S=near(W,o);e=go(S,130,at(0,i),0);ok(has(e,'hit',z=>z.i===1),N+'に 当たる '+CH[W].mv[mv].n,S.f[1].hp-CH[o].hp)}
 for(const[lv,d]of[[1,0],[2,L],[3,D]]){S=near(W,o);S.sg[0]=SMAX;e=go(S,220,at(0,SP|P3|d),0);ok(has(e,'super',z=>z.lv===lv)&&CH[o].hp-S.f[1].hp>=1500,N+'に 超必殺'+lv,CH[o].hp-S.f[1].hp)}
 // 遠くから：上は しゃがむと よけられる・下は 立ちガードを くずす
 S=near(W,o,4000);e=go(S,160,at(0,SP),D);ok(!has(e,'hit')&&!has(e,'block'),N+'：上の水弾は しゃがむと 当たらない');
 S=near(W,o,4000);e=go(S,160,at(0,SP),0);ok(has(e,'hit'),N+'：上の水弾は 立っていると 当たる');
 S=near(W,o,4000);e=go(S,160,at(0,SP|R),R);ok(has(e,'hit'),N+'：下の水弾は 立ちガードを くずす');
 S=near(W,o,4000);e=go(S,160,at(0,SP|R),R|D);ok(has(e,'block')&&!has(e,'hit'),N+'：下の水弾は しゃがみガードできる');
 let safe=0;for(let j=20;j<90;j+=2){S=near(W,o,4000);e=go(S,160,at(0,SP|R),at(j,U));if(!has(e,'hit'))safe++}ok(safe>=3,N+'：下の水弾は とべば よけられる',safe)}
// 上と下の 水弾は ぶつからない
S=near(W,W,5000);e=go(S,60,at(0,SP),at(0,SP|L));ok(S.pr.length===2||has(e,'hit'),'上と下は すれちがう',S.pr.length);
S=near(W,W,3000);let min=9;go(S,60,at(0,SP),i=>{if(i>25)min=Math.min(min,S.pr.length);return i===0?SP:0});ok(min===0,'上どうしは 消しあう',min);
for(const x of[-9000,9000]){S=near(W,0,800,x);S.sg[0]=SMAX;e=go(S,260,at(0,SP|P3|D),0);ok(has(e,'hit',z=>z.thr)&&S.f[1].y===0&&Number.isInteger(S.f[1].x),'壁ぎわの 死の大回転 '+x)}
for(const k in CH[W].mv)for(let t=0;t<70;t++){const m=CH[W].mv[k];if(t>=m.su+m.ac+(m.re||0))break;const r=tailPose({c:W,st:'atk',mv:k,t});if(r&&!r.every(Number.isFinite)){ok(false,'しっぽの角度が 数でない '+k+' '+t);break}}
ok(TRIAL[W]?.length>=9,'コンボ課題 9つ以上');
