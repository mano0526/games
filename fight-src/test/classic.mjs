// クラシック操作：6ボタンの通常技・コマンド・同時おし・超必殺・練習の設定
import{newMatch,step,CH,L,R,U,D,P1,P2,P3,K1,K2,K3,PA,SMAX}from'../src/sim.js';
const ok=(c,m,x='')=>{console.log(c?'OK ':'NG ',m,x);if(!c)process.exitCode=1};
const near=(c=0,md=[0,1],tr=0,gap=800)=>{const S=newMatch(c,c?0:1,2,tr,md);for(let i=0;i<70;i++)step(S,0,0);S.f[0].x=-gap/2;S.f[1].x=gap/2;return S},run=(S,q,n=60,b=0)=>{const mv=[],ev=[];for(let i=0;i<n;i++){step(S,q[i]||0,b);ev.push(...S.ev);const p=S.f[0];if(p.st==='atk'&&mv[mv.length-1]!==p.mv)mv.push(p.mv)}return{mv,ev}};
for(const c of[0,1,2,3,4,5,6]){const N=CH[c].name+' ';
 for(const[b,s,cr,a]of[[P1,'l','clp','jp'],[P2,'m','cmp','jmp'],[P3,'hp','chp','jhp'],[K1,'lk','dl','jl'],[K2,'mk','dm','jmk'],[K3,'h','dh','jh']]){let r=run(near(c),[b]);ok(r.mv[0]===s&&r.ev.some(e=>e.k==='hit'),N+s);r=run(near(c),[D,D|b]);ok(r.mv[0]===cr&&r.ev.some(e=>e.k==='hit'),N+cr);r=run(near(c,[0,1],0,1100),[U|R,U,0,0,0,...Array(18).fill(0),b],70);ok(r.mv[0]===a,N+a,r.ev.some(e=>e.k==='hit')?'当たり':'とどかない')}
 const Q=[D,D|R,R],B=[D,D|L,L],Z=[R,D,D|R];
 for(const[q,b,m]of[[Q,P1,'n_l'],[Q,P2,'n'],[Q,P3,'n_h'],[Q,P1|P2,'n_o'],[B,P2,'f'],[B,P1|P3,'f_o'],[Z,P1,'d_l'],[Z,P2|P3,'d_o'],[Q,K2,'k'],[Q,K1|K2,'k_o'],[B,K3,'b_h'],[B,K1,'b_l']]){const k=q.slice();k.push(q[2]|b);const r=run(near(c),k);ok(r.mv[0]===m,N+m,r.mv.join())}
 for(const[q,b,m]of[[[...Q,...Q],P2,'s1'],[[...B,...B],P2,'s2'],[[...Q,...Q],K2,'s3']]){const S=near(c);S.sg[0]=SMAX;const r=run(S,[...q,q[5]|b],120);ok(r.mv[0]===m,N+m,r.mv.join())}
 for(const w of[0,3,8]){const S=near(c);S.f[0].x=-2500;S.sg[0]=SMAX;const q=[...Q,R|P1,...Array(26+w).fill(0),...Q,R|P1],r=run(S,q,150);ok(!r.mv.some(m=>m[0]==='s')&&S.sg[0]===SMAX,`必殺を 2回 つづけても 超必殺に ならない（間${26+w}）`,r.mv.join())}
 for(const[w,m]of[[0,'d'],[1,'d'],[4,'d'],[8,'n'],[12,'n'],[15,'n']]){const r=run(near(c),[R,...Array(w).fill(0),D,D|R,R|P2]);ok(r.mv[0]===m,`前・はなす${w}コマ・下 前下 前 → ${m}`,r.mv.join())}
 for(const[pre,q,b,m]of[[R,[D,D|R],P2,'d'],[R,[D,D|R,R],P2,'n'],[D,[D|R,R],P2,'n'],[D,[D|L,L],P2,'f']])for(const w of[18,40]){const S=near(c);S.f[0].x=-2400;const r=run(S,[...Array(w).fill(pre),...q,q.at(-1)|b],90);ok(r.mv[0]===m,`${pre===R?'前歩き':'しゃがみ'}${w}コマ おしたまま → ${m}`,r.mv.join())}
 {const r=run(near(c),[...Q,...Q,R|P2]);ok(r.mv[0][0]==='n','ゲージなしなら 必殺になる',r.mv.join())}
 {const S=near(c);run(S,[P1,P1|K1],8);ok(S.f[0].st==='throw','1コマずれても投げ',S.f[0].st)}
 {const S=near(c);run(S,[P2,P2|K2,P2|K2],5);ok(S.f[0].st==='parry','1コマずれてもパリィ',S.f[0].st)}
 {const S=near(c);run(S,[K3,P3|K3],5);ok(S.f[0].mv==='im','1コマずれてもインパクト')}
 {const S=near(c),r=run(S,[P2,0,D,D|R,R,R|K1],60);if(c<2)ok(r.mv.join()==='m,k_l'&&S.f[1].cmb===0||r.ev.filter(e=>e.k==='hit').some(e=>e.cmb>1),'中→足刀 つながる',r.mv.join())}
 {const S=near(c),r=run(S,[P1,0,0,0,0,0,0,P1,0,0,0,0,0,0,0,P1],50);ok(r.ev.filter(e=>e.k==='hit').some(e=>e.cmb>=2),'弱の連打')}}
{const S=near(0,[0,1],1);S.tc.ct=2;const r=run(S,[P2]);ok(r.ev.some(e=>e.pc),'練習：スキに命中あつかい')}
{const S=near(0,[0,1],1);S.tc.dg=0;run(S,[D,D|R,R,R|P1|P2],10);ok(S.f[0].dg<4500,'練習：気力がへる設定',S.f[0].dg)}
// 自分の弾が まだ ある時も、押したら 必ず 何か 返る
for(let c=0;c<7;c++)for(const md of[0,1])for(const dn of[0,1]){if(!CH[c].mv.n.proj)continue;const S=near(c,[md,1]);S.f[0].x=-2600;S.f[1].x=2700;const F=S.f[0];run(S,[D,D|R,R,R|(md?P2:P1)],62);if(!S.pr.some(q=>q.o===0)){S.pr.push({o:0,mv:'n',x:0,y:900,vx:0,t:1,n:0,cd:0,f:1})}const q=[D,D|R,R,(dn?D|R:R)|P2],r=run(S,q,12);ok(r.mv.length&&!/^n/.test(r.mv[0]),CH[c].name+(md?'モダン':'クラシック')+' 弾が ある間の コマンド＝ふつうの 攻撃',r.mv.join());if(md){const G=near(c,[1,1]);G.pr.push({o:0,mv:'n',x:0,y:900,vx:0,t:1,n:0,cd:0,f:1});G.f[0].x=-2600;G.f[1].x=2700;const z=run(G,[128],6);ok(z.ev.some(e=>e.k==='no'),CH[c].name+' ワンボタン＝合図')}}
{const S=near(0,[0,1]);S.f[0].bo=1;S.f[0].dg=100;const r=run(S,[P3|K3],6);ok(r.ev.some(e=>e.k==='no'&&e.w),'息切れの 衝撃＝合図')}
