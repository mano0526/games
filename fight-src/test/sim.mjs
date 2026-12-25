import{newMatch,step,CH,L,R,U,D,P1,P2,P3,SP,TH,IM,PA,AS,WALL,SMAX}from'../src/sim.js';
import{cpu,newCpu}from'../src/cpu.js';
let s=1;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};const ok=(c,m,x='')=>{console.log(c?'OK ':'NG ',m,x);if(!c)process.exitCode=1};const J=JSON.stringify;
{const a=newMatch(0,1),log=[],m=[newCpu(2),newCpu(2)];let snap;for(let k=0;k<4000;k++){const i0=cpu(a,0,m[0],rnd),i1=cpu(a,1,m[1],rnd);log.push([i0,i1]);step(a,i0,i1);if(k===1500)snap=J(a)}
 const b=newMatch(0,1);log.forEach(l=>step(b,...l));const c=JSON.parse(snap);log.slice(1501).forEach(l=>step(c,...l));ok(J(a)===J(b),'同じ入力で同じ結果');ok(J(a)===J(c),'巻きもどしても同じ結果')}
const run=(c0,c1,l0,l1,N)=>{const w=[0,0,0];let fr=0,stuck=0;const used={};for(let n=0;n<N;n++){const S=newMatch(c0,c1),m=[newCpu(l0),newCpu(l1)];let k=0;while(S.ph!=='over'&&k++<40000){step(S,cpu(S,0,m[0],rnd),cpu(S,1,m[1],rnd));for(const e of S.ev){const q=e.k==='super'?e.i+'s'+e.lv:e.mv?e.i+e.mv:e.k;used[q]=(used[q]||0)+1}for(const p of S.f)if(![p.x,p.y,p.hp,p.dg,p.vx,p.vy,p.jug].every(Number.isInteger))throw Error('整数でない '+J(p))}if(S.ph!=='over')stuck++;else w[S.champ<0?2:S.champ]++;fr+=k}return{w,sec:Math.round(fr/N/60),stuck,used}};
for(const lv of[0,1,2]){const r=run(0,1,lv,lv,150);console.log('ハヤト対ガオウ 強さ',lv,r.w,r.sec+'秒',lv===2?J(r.used):'');ok(!r.stuck,'最後まで終わる')}
for(const c of[0,1]){ok(run(c,c,2,1,80).w[0]>50,'つよい>ふつう');ok(run(c,c,1,0,80).w[0]>50,'ふつう>よわい')}
const near=(c0=0,c1=1,gap=800,x=0)=>{const S=newMatch(c0,c1);for(let i=0;i<70;i++)step(S,0,0);S.f[0].x=x-gap/2;S.f[1].x=x+gap/2;return S};
const go=(S,n,a,b)=>{const e=[];for(let i=0;i<n;i++){step(S,typeof a==='function'?a(i):a,typeof b==='function'?b(i):b);e.push(...S.ev)}return e};
const has=(e,k,f=()=>1)=>e.some(z=>z.k===k&&f(z));
for(const c of[0,1]){const N=CH[c].name;let S,e;
 for(const[mv,i]of[['l',P1],['m',P2],['h',P3],['dl',P1|D],['dm',P2|D],['dh',P3|D],['n',SP],['f',SP|R],['d',SP|D]]){S=near(c,1-c);e=go(S,90,k=>k===0?i:0,0);ok(has(e,'hit',z=>z.i===1),N+' '+CH[c].mv[mv].n)}
 for(const[lv,d]of[[1,0],[2,L],[3,D]]){S=near(c,1-c);S.sg[0]=SMAX;e=go(S,200,k=>k===0?SP|P3|d:0,0);ok(has(e,'super',z=>z.lv===lv)&&S.f[1].dealt>=1500,N+' 超必殺'+lv,S.f[1].dealt)}
 S=near(c,1-c);e=go(S,60,k=>k===1?P1|D:0,R);ok(has(e,'hit'),'下段は立ちガード不能');
 S=near(c,1-c);e=go(S,60,k=>k===1?P1|D:0,R|D);ok(!has(e,'hit')&&has(e,'block'),'しゃがみガード');
 for(const g of[R,R|D]){S=near(c,1-c,800,3900);S.f[0].y=700;S.f[0].st='jump';S.f[0].vy=0;e=go(S,30,k=>k===1?P1:0,g);ok(has(e,g&D?'hit':'block'),'とび技 '+(g&D?'しゃがみガード不能':'立ちガード'))}
 S=near(c,1-c);e=go(S,70,k=>k===2?TH:0,R|D);ok(has(e,'hit',z=>z.thr),'投げはガードにきく');
 S=near(c,1-c);e=go(S,70,k=>k===2?P1|P2:0,k=>k===10?TH:0);ok(has(e,'tech')&&!has(e,'hit'),'弱+中で投げ・投げぬけ');
 // コマンド
 const mo=(q)=>k=>k<q.length?q[k]:0;
 S=near(c,1-c);e=go(S,60,mo([D,D,D|R,D|R,R,R|P2]),0);ok(has(e,'sp',z=>z.mv==='n'),'236');
 S=near(c,1-c);e=go(S,60,mo([R,R,0,D,D,D|R,D|R|P3]),0);ok(has(e,'sp',z=>z.mv==='d'),'623');
 S=near(c,1-c);e=go(S,60,mo([D,D,D|L,D|L,L,L|P2]),0);ok(has(e,'sp',z=>z.mv==='f'),'214');
 S=near(c,1-c);e=go(S,50,mo([R,0,0,R]),0);ok(S.f[0].x>-400+500||S.f[1].x>700,'ダッシュ');
 // 中→必殺 キャンセル
 S=near(c,1-c);e=go(S,90,k=>k===0?P2:k===8?SP|R:0,0);ok(has(e,'hit',z=>z.cmb>=2),'中→必殺がつながる');
 S=near(c,1-c);S.sg[0]=SMAX;e=go(S,150,k=>k%6===0?AS|P2:AS,0);ok(Math.max(...e.filter(z=>z.k==='hit').map(z=>z.cmb))>=3,'アシスト連打',Math.max(...e.filter(z=>z.k==='hit').map(z=>z.cmb)));
 // ゲージ
 S=near(c,1-c);e=go(S,90,k=>k===0?IM:0,k=>k===20?P1:0);ok(has(e,'armor')&&S.f[1].st==='crumple','インパクトが弱をがまんして くずれる');
 S=near(c,1-c,800,3700);e=go(S,60,k=>k===0?IM:0,R);ok(has(e,'splat'),'壁ぎわインパクトはガードしても壁に');
 S=near(c,1-c);e=go(S,40,k=>k===0?P2:0,PA);ok(has(e,'parry')&&!has(e,'hit'),'パリィ');
 S=near(c,1-c);const su=CH[c].mv.m.su;e=go(S,40,k=>k===0?P2:0,k=>k>=su-1?PA:0);ok(has(e,'parry',z=>z.just),'ジャストパリィ');
 S=near(c,1-c,2500);e=go(S,40,k=>k<3?PA:PA|R,0);ok(has(e,'rush'),'パリィからラッシュ');
 S=near(c,1-c);e=go(S,60,k=>k===0?P2:k>8&&k<14?PA|R:0,0);ok(has(e,'rush'),'キャンセルラッシュ');
 S=near(c,1-c);e=go(S,70,k=>k===0?P3:0,k=>k>14&&k<18?IM|L:R);ok(has(e,'sp',z=>z.mv==='rv')&&has(e,'hit',z=>z.i===0),'ガード反撃');
 S=near(c,1-c);S.f[0].dg=900;e=go(S,30,k=>k===0?IM:0,0);ok(!has(e,'sp'),'足りなければインパクト不可');
 S=near(c,1-c);S.f[1].dg=200;S.f[1].hp=9000;go(S,60,k=>k===0?P3:0,R);ok(S.f[1].bo===1,'息切れ');const h=S.f[1].hp;S.f[1].x=S.f[0].x+800;go(S,60,k=>k===0?SP|R:0,R);ok(S.f[1].hp<h,'息切れ中は必殺でけずれる')}
