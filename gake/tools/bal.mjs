// 強さの確かめ（COM同士の 総当たり）：node bal.mjs 強さ 試合数 [sim.jsの場所]（SEED=番号 で 別の くじ）。勝率と 1試合の秒を 出す
const [,,lv='3',n='6',src]=process.argv;const {Match,KEYS,cpuInput}=await import(src||'../js/sim.js');const W={},G={};let T=0,c=0,to=0;for(const k of KEYS)W[k]=G[k]=0;
for(let i=0;i<KEYS.length;i++)for(let j=i+1;j<KEYS.length;j++)for(let s=0;s<+n;s++){const p=[KEYS[i],KEYS[j]];if(s&1)p.reverse();const M=new Match(p.map(key=>({key,cpu:+lv})),{stocks:3,seed:(+process.env.SEED||0)*9973+s*131+i*17+j*7+1,stage:s%4});let t=0;while(!M.over&&t++<60*400)M.step([cpuInput(M,M.f[0]),cpuInput(M,M.f[1])]);T+=t/60;c++;if(!M.over)to++;for(const f of M.f){G[f.key]++;if(f.rank===1)W[f.key]++;}}
console.log('強さ'+lv,KEYS.map(k=>k+' '+Math.round(W[k]/G[k]*100)+'%').join('  '),' 平均',(T/c).toFixed(0)+'秒',to?'終わらない '+to:'');
