// チンチロの 強さ（出目は 物理を はぶく）： node aichin.mjs 試合数
import {Chin} from '../web/chin.js';import {chinAI} from '../web/ai.js';import {rng} from '../web/rng.js';
const N=+process.argv[2]||4000,R=rng(3),ch=['towa','jin','koharu','gou','mio','luka','shino','leo'],w=[0,0,0],sq=[0,0,0];const toss=s=>{const r=rng(s);return {d:[1+r.int(6),1+r.int(6),1+r.int(6)],out:r()<.01}};
for(let g=0;g<N;g++){const c=R.mix(ch.slice()),lv=R.mix([0,1,2,0,1,2]);const G=new Chin(lv.map((l,i)=>({id:i,ch:c[i],cpu:1,lv:l,chips:1000})),{seed:g+1},toss);let k=0;while(!G.over&&k++<9000){const q=G.waiting();if(q.length)G.act(q[0],chinAI(G,q[0],R));else G.step()}for(const p of G.P){w[p.lv]+=p.chips-1000;sq[p.lv]+=(p.chips-1000)**2}}
console.log('チンチロ',N,'平均の もうけ 弱・普・強',w.map(v=>(v/N/2).toFixed(0)).join(' / '),'ぶれ ±',Math.sqrt(sq[2]/(2*N)/(2*N)).toFixed(0));
