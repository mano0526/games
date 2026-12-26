// 絵なしで 作戦を通す ロボット: node bot.mjs 作戦番号 むずかしさ 回数 腕前(0-1) [区切り]
import {Sim,DIF} from '../web/sim.js';import {STAGES,rank} from '../web/stages.js';import {V3,clamp} from '../web/core.js';import fs from 'fs';import zlib from 'zlib';
const A=process.env.AK||'/home/user/games/akane/',GEO={bay:'hako',peaks:'teton',basin:'desert',canyon:'canyon',sora:'hako'};
export function env(n){const m=JSON.parse(fs.readFileSync(A+`geo/${n}.json`));let b=fs.readFileSync(A+`geo/${n}_h.bin`);if(b[0]===31)b=zlib.gunzipSync(b);const N=m.N,k=N*N,H=new Float32Array(k);for(let y=0;y<N;y++){let r=0;for(let x=0;x<N;x++){const i=y*N+x,z=b[i]|b[i+k]<<8;r+=(z>>>1)^-(z&1);H[i]=r+(y?H[i-N]:0)}}for(let i=0;i<k;i++)H[i]/=4;const M=2*N-2,f=i=>{i=Math.abs(i)%M;return i>=N?M-i:i};
 return{g(x,z){let u=(x/m.L+.5)*N-.5,v=(z/m.L+.5)*N-.5;const a=Math.floor(u),b=Math.floor(v);u-=a;v-=b;const p=f(a),q=f(a+1),r=f(b)*N,s=f(b+1)*N;const h=(H[r+p]*(1-u)+H[r+q]*u)*(1-v)+(H[s+p]*(1-u)+H[s+q]*u)*v;return m.sea&&h<0?0:h}}}
import {mkThink} from './think.js';
const [,,si=1,dif=1,n=1,sk=.6,ph=0]=process.argv;const st=STAGES[si-1],E=env(GEO[st.env]);const bossJ=fs.existsSync(A+'mdl/daidara.json')?JSON.parse(fs.readFileSync(A+'mdl/daidara.json')):null;
for(let r=0;r<+n;r++){const log=[];let S;S=new Sim({dif:+dif,easy:!!process.env.EASY,env:E,stage:st,bossJ,ev(k,o){if(process.env.V&&['say','kill','ckpt','lose','win','down','dodge','spOn','salvo'].includes(k))console.log(S.t.toFixed(1),k,o?.id||o?.c?.name||o?.c?.type||o?.why||'',o?.me??'',o?.near?.toFixed?.(2)||'');cnt[k]=(cnt[k]||0)+1;if(k==='hit'&&o.c===S.me)hs[(o.how||'')+(o.src?.type||'')]=(hs[(o.how||'')+(o.src?.type||'')]||0)+o.dmg|0}});const cnt={},hs={};let res=null,ret=0;S.begin(+ph);const think=mkThink(+sk);
 for(let i=0;i<60*900;i++){const dt=1/60,m=S.me;const c={p:0,r:0,y:0,t:0};
  if(m.alive&&!S.over){Object.assign(c,think(S,dt));S.control(c,dt)}
  S.step(dt);if(S.over===1){res='クリア';break}if(S.over===-1){if(ret<+(process.env.RET||0)){ret++;const p=S.ph,q=S.st;S.begin(p);continue}res='失敗 '+S.why;break}}
 const s=S.st;console.log(res,'区切り',S.ph,'秒',s.t|0,'やり直し',ret,'被害',s.dmg|0,'撃墜',s.kill,s.gk,'ミサイル',s.hitm+'/'+s.shot,'機銃',s.gunh+'/'+s.gun,'見切り',s.dodge,'敵弾',cnt.incoming||0,'仲間の撃墜',(cnt.kill||0)-s.kill-s.gk,'得点',s.score,JSON.stringify(hs),JSON.stringify(rank(S,st)))}
