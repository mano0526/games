/* 奥義の連続演出：4人とも 当たる・ガード・空ぶり・壁ぎわ・とどめ・相打ち・まき戻し */
import{newMatch,step,CH,SP,P3,D,L,R,SMAX,isFree,WALL,csOf}from'../src/sim.js';import{hashOf}from'../src/rollback.js';
let ng=0,n=0;const ok=(c,m,x='')=>{n++;if(!c){ng++;console.log('NG ',m,x)}};
const near=(c,o,x=0,gap=850,md=[1,1],opt=null)=>{const S=newMatch(c,o,2,0,md,opt);for(let i=0;i<70;i++)step(S,0,0);S.f[0].x=x-gap/2;S.f[1].x=x+gap/2;S.sg[0]=SMAX;return S};
for(let c=0;c<4;c++){const N=CH[c].name,m=CH[c].mv.s3,H=m.cs.hit;
 for(let o=0;o<CH.length;o++)for(const x of[0,WALL,-WALL]){const S=near(c,o,x),hp=S.f[1].hp;S.f[1].x=Math.min(WALL,S.f[1].x);S.f[0].x=Math.max(-WALL,S.f[0].x);let h=0,free=-1,seen=0,lim=1,tm=0;
  for(let i=0;i<460;i++){const t0=S.time,c0=csOf(S.f[0]);step(S,i===0?SP|P3|D:0,0);h+=S.ev.filter(e=>e.k==='hit').length;if(csOf(S.f[0])){seen=1;if(c0&&S.time!==t0)tm=1}if(seen&&free<0&&isFree(S.f[0]))free=i;
   for(const p of S.f)if(!Number.isInteger(p.x)||!Number.isInteger(p.y)||Math.abs(p.x)>WALL+(csOf(S.f[0])?500:0)||p.y<0)lim=0}
  ok(seen&&h===H.length,N+'→'+o+' 全部当たる',x+' '+h);ok(hp-S.f[1].hp===m.dmg,'合計ダメージ '+N,hp-S.f[1].hp);ok(free>0&&S.f.every(isFree)&&S.f.every(p=>p.y===0),'2人とも立てる '+N,S.f.map(p=>p.st));ok(lim,'整数・場外なし '+N,x);ok(!tm,'演出中は時計が止まる')}
 {const S=near(c,0);S.f[1].hp=100;let ko=0,last=0,low=0;for(let i=0;i<460;i++){step(S,i===0?SP|P3|D:0,0);for(const e of S.ev)if(e.k==='hit'){if(e.ko)ko++;last=e.ko?1:0}if(csOf(S.f[0])&&S.f[0].t<H.at(-1)[0]&&S.f[1].hp<1)low=1}ok(ko===1&&last&&!low,'とどめは さいごの1発だけ '+N,[ko,last,low]);ok(S.win[0]===1,'勝ちになる '+N)}
 if(!m.gr){const S=near(c,0);for(let i=0;i<200;i++)step(S,i===0?SP|P3|D:0,R);ok(S.f[1].hp===CH[0].hp&&!csOf(S.f[0]),'ガードできる '+N)}
 {const S=near(c,0,0,3500);let g=0;for(let i=0;i<170;i++){step(S,i===0?SP|P3|D:0,0);if(csOf(S.f[0]))g=1}ok(!g&&isFree(S.f[0]),'空ぶり '+N,S.f[0].st)}
 {const S=near(c,c);S.sg[1]=SMAX;let bad=0;for(let i=0;i<500;i++){step(S,i===0?SP|P3|D:0,i===0?SP|P3|D:0);if(S.f[0].st==='thrown'&&S.f[1].st==='thrown')bad=1}ok(!bad&&S.f.every(p=>isFree(p)||p.st==='up'||p.st==='down'),'同時に出しても 固まらない '+N,S.f.map(p=>p.st))}
 {const S=near(c,1),inp=i=>i===0?SP|P3|D:0;for(let i=0;i<150;i++)step(S,inp(i),0);const T=structuredClone(S);for(let i=0;i<250;i++){step(S,0,i%7?0:R);step(T,0,i%7?0:R)}ok(hashOf(S)===hashOf(T),'まき戻しても同じ '+N)}
 for(let k=1;k<9;k++){const S=near(c,2,0,850,[1,1],{fes:k*37});const w0=S.rule==='power';for(let i=0;i<(w0?260:500);i++)step(S,i===0?SP|P3|D:0,0);ok(S.f[1].hp<CH[2].hp&&(w0||S.rd===1)&&S.f.every(p=>Number.isInteger(p.hp)&&p.st!=='thrown'),'お祭り '+S.rule+' '+N,S.f.map(p=>p.st+p.hp))}}
console.log(`奥義 ${n}項目 失敗${ng}`);process.exit(ng?1:0)
