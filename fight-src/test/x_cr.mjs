// キャンセルラッシュ：当たった時・ガードされた時の どちらでも、全キャラ・両方の操作・3つの入力（パリィだけ／前＋パリィ／前前）で 出るか。空ぶりでは 出ないか
globalThis.localStorage={getItem:()=>null,setItem(){}};const S=await import('../src/sim.js');const{D,R,L,PA,P2,K2,CH}=S;let bad=0,n=0;
const run=(c,md,g,how,at,gap)=>{const G=S.newMatch(c,(c+1)%CH.length,2,1,[md,1]);for(let k=0;k<70;k++)S.step(G,0,0);G.f[0].x=-gap/2;G.f[1].x=gap/2;S.step(G,0,0);let t=-1,out='';for(let k=0;k<60;k++){const p=G.f[0];let a=k<2?D|(md?P2:K2):0;if(p.st==='atk'&&p.conn&&t<0)t=k;const w=at<0?CH[c].mv.dm.su+at:0;if(at<0?p.st==='atk'&&p.t>=w&&p.t<w+3:t>=0&&k>=t+at&&k<t+at+3)a=how==='pa'?PA:how==='fpa'?PA|R:(k-t-at)%2?0:R;const o=S.step(G,a,g?R|D:0);if(G.f[0].st==='rush'){out='rush';break}}return out==='rush'};
for(let c=0;c<CH.length;c++)for(const md of[0,1])for(const g of[0,1])for(const how of['pa','fpa','ff'])for(const at of how==='pa'?[-3,1,4]:[1,4]){n++;if(!run(c,md,g,how,at,900)){bad++;console.log('NG',CH[c].name,md?'モダン':'クラシック',g?'ガード':'命中',how,at)}}
for(let c=0;c<CH.length;c++)if(run(c,1,0,'pa',-3,4000)){bad++;console.log('NG 空ぶりで 出た',CH[c].name)}
console.log(n+'組、だめ '+bad);process.exit(bad?1:0);
