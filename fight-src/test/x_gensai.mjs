/* ゲンサイの 当て身：何を 取れて 何を 取れないか・痛さ・空ぶりのスキ・壁ぎわ・とどめ・まき戻し。 node test/x_gensai.mjs */
import{newMatch,step,CH,D,SP,L,R,TH,WALL,isFree}from'../src/sim.js';import{hashOf}from'../src/rollback.js';import{cpu,newCpu}from'../src/cpu.js';
let ng=0,n=0;const ok=(c,m,x='')=>{n++;if(!c){ng++;console.log('NG ',m,x)}};const G5=5;
const put=(o,gap=850,x=0)=>{const S=newMatch(G5,o,2,0,[1,1]);for(let i=0;i<70;i++)step(S,0,0);S.f[0].x=x-gap/2;S.f[1].x=x+gap/2;return S};
const atk=(p,mv,t=0,S)=>{Object.assign(p,{st:'atk',mv,t,n:0,hitn:0,conn:0,arm:0,pw:100,aid:S.id++})};
// o の mv を g（取る技）に ぶつける。取れた→'ct'、当たった→'hit'
const clash=(o,mv,g='b',gap=850,x=0)=>{const S=put(o,gap,x),m=CH[o].mv[mv],c=CH[G5].mv[g].ct,mid=Math.min(c[1]-2,c[0]+6),su=m.su;const d=su-mid;atk(S.f[1],mv,0,S);if(m.air){S.f[1].y=500;S.f[1].vy=-20}S.f[0].st='idle';let r='',ev=[],hp=S.f[1].hp;for(let i=0;i<260;i++){if(i===Math.max(0,d))atk(S.f[0],g,d<0?-d:0,S);step(S,0,0);for(const e of S.ev){ev.push(e);if(!r&&e.k==='ct')r='ct';if(!r&&e.k==='hit'&&e.i===0)r='hit'}}return{r,S,ev,dmg:hp-S.f[1].hp}};
for(let o=0;o<CH.length;o++)for(const k in CH[o].mv){const m=CH[o].mv[k];if(!m.box||m.beam||m.lift||m.dive||m.box[0]<-200&&m.multi)continue;for(const g of['b','b_o']){const c=clash(o,k,g,m.air?700:Math.min(850,m.box[1]));if(!c.r)continue;   // とどかない技
  const want=!m.sa&&(m.lv!=='l'||g==='b_o');ok((c.r==='ct')===want,`${CH[o].name} ${k} を ${g} で`,c.r);if(c.r==='ct'){ok(c.dmg>0&&c.dmg<4200,'取った時の 痛さ '+k,c.dmg);ok(c.S.f.every(p=>Number.isInteger(p.x)&&Math.abs(p.x)<=WALL&&p.y===0&&isFree(p)),`${CH[o].name} ${k} のあと 2人とも 動ける`,c.S.f.map(p=>p.st+p.y).join())}}}
{const a=clash(3,'l').dmg,b=clash(3,'h').dmg;ok(b>a+200,'強い攻撃を 取るほど 痛い',a+' '+b)}
{const S=put(0);atk(S.f[0],'b',4,S);let r='';for(let i=0;i<60;i++){step(S,0,i===0?TH:0);for(const e of S.ev)if(e.k==='hit'&&e.i===0)r=e.thr?'thr':'x'}ok(r==='thr','投げには まける',r)}
{const S=put(0,2400);let r='';for(let i=0;i<120;i++){if(S.pr[0]&&Math.abs(S.pr[0].x-S.f[0].x)<900&&S.f[0].st==='idle')atk(S.f[0],'b',4,S);step(S,0,i===0?SP:0);for(const e of S.ev)if(e.i===0&&(e.k==='hit'||e.k==='ct'))r=e.k}ok(r==='hit','飛び道具は 取れない',r)}
{const S=put(0,2400);let r='';for(let i=0;i<120;i++){const q=S.pr[0];if(q&&Math.abs(q.x-S.f[0].x)<1100&&S.f[0].st==='idle')atk(S.f[0],'n',1,S);step(S,0,i===0?SP:0);for(const e of S.ev)if(e.i===0&&e.k==='hit')r='hit'}ok(!r,'寸勁の ふみこみは 弾を くぐる',r)}
for(const v of['b','b_l','b_h','b_o']){const m=CH[G5].mv[v],T=m.su+m.ac+m.re;ok(T-m.ct[1]>=16,'空ぶりは スキだらけ '+v,T-m.ct[1])}
for(const x of[-WALL+500,WALL-500])for(const o of[0,3,5]){const c=clash(o,'m','b',850,x);ok(c.r==='ct'&&c.S.f.every(p=>Math.abs(p.x)<=WALL),'壁ぎわ',c.r)}
{const S=put(0);S.f[1].hp=300;atk(S.f[1],'m',2,S);atk(S.f[0],'b',4,S);let ko=0;for(let i=0;i<120;i++){step(S,0,0);for(const e of S.ev)if(e.k==='ko')ko=e.w===0?1:2}ok(ko===1,'とどめに できる',ko)}
{const S=put(5);atk(S.f[0],'b',0,S);atk(S.f[1],'b',0,S);for(let i=0;i<90;i++)step(S,0,0);ok(S.f.every(p=>isFree(p)),'当て身どうしは 何も 起きない')}
{const c=clash(0,'h','s2');ok(c.r==='ct'&&c.dmg>2400,'水鏡：取れば 投げる',c.r+c.dmg);const S=put(0);atk(S.f[0],'s2',0,S);let r='';for(let i=0;i<60;i++){step(S,0,0);for(const e of S.ev)if(e.k==='hit'&&e.i===1)r='hit'}ok(r==='hit','水鏡：取れなくても 打ちこむ',r)}
// まき戻し：とちゅうの 写しから やり直しても 同じ
{let s=3;const rnd=()=>{s=s*1103515245+12345&0x7fffffff;return s/0x7fffffff};let ct=0;for(let z=0;z<8;z++){const S=newMatch(5,z%6,2,0,[1,1]),A=newCpu(3),B=newCpu(2),I=[],K={};for(let i=0;i<2400;i++){const q=[cpu(S,0,A,rnd),cpu(S,1,B,rnd)];I.push(q);if(i%240===100)K[i]=structuredClone(S);step(S,...q);ct+=S.ev.some(e=>e.k==='ct')?1:0}const h=hashOf(S);for(const k in K){const T=K[k];for(let i=+k;i<2400;i++)step(T,...I[i]);ok(hashOf(T)===h,'まき戻し '+z+' '+k)}}ok(ct>4,'COM も 取る',ct);console.log('COMが 取った 回数（8試合分）',ct)}
console.log('ゲンサイ',n,'項目 失敗'+ng);process.exit(ng?1:0);
