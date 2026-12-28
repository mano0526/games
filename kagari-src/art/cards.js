// カード絵。job＝{id,out}。1まいごとに 背景・人物（骨組みの姿）・効果 を 組みあわせる
import {rig} from './rig.js';import {INK,LW,al,mixh,line,shape,ell,path,rad} from './paint.js';import * as X from './fxp.js';import {pt} from './pt.js';import {HC} from './things.js';
export const W=560,H=420;const M={};
export const REC={};export const reg=o=>Object.assign(REC,o);
async function mods(){for(const f of['cards_igusa','cards_shikimi','cards_tobari','cards_iwane','cards_mu','cards_x'])if(!M[f]){M[f]=await import('./'+f+'.js').catch(e=>{if(!/fetch/.test(e.message))throw e;return{}});if(M[f].REC)Object.assign(REC,M[f].REC)}}
export async function jobs(){await mods();return Object.keys(REC).map(id=>({id,out:'c/'+id+'.webp',q:.9}))}
export async function draw(j){await mods();const c=new OffscreenCanvas(W,H),g=c.getContext('2d');const r=REC[j.id];Object.assign(HC,{ig:{c:'#7a4a34',s:'#2a1420'},sk:{c:'#5c7550',s:'#18281e'},tb:{c:'#55457a',s:'#150f24'},iw:{c:'#6d7480',s:'#1a1b26'}}[j.id.slice(0,2)]||{c:'#7a4a34',s:'#2a1420'});INK.v=1;try{await r(g)}finally{INK.v=0}X.vig(g,W,H,.42);return c}
const hs={};export async function hero(g,ch,x,y,s,pose,ex='fight',flip=0,rot=0){const m=hs[ch]||(hs[ch]=await import('./'+ch+'.js'));const Z=INK.v?1.42:1;if(INK.v&&x>90&&x<=290)x-=56;g.save();g.translate(x,y+s*150*(Z-1)*1.1);g.rotate(rad(rot));s*=Z;g.scale(flip?-s:s,s);const o=LW.v;LW.v=Math.max(2.4,1.7/s);rig(g,m.P,{...m.REST,...pose},ex);LW.v=o;g.restore()}
// 部品だけを 大きく描く
export async function part(g,ch,n,x,y,s,rot=0,arg){const m=hs[ch]||(hs[ch]=await import('./'+ch+'.js'));g.save();g.translate(x,y);g.rotate(rad(rot));g.scale(s,s);m.P[n](g,arg);g.restore()}
export async function sheet(L,n=6){await mods();const ids=L&&L.length?L:Object.keys(REC);const k=.5;const c=new OffscreenCanvas(n*W*k,Math.ceil(ids.length/n)*H*k),g=c.getContext('2d');for(let i=0;i<ids.length;i++){const q=await draw({id:ids[i]});g.drawImage(q,(i%n)*W*k,Math.floor(i/n)*H*k,W*k,H*k)}return c}
export async function show(c,Q){const s=await sheet((Q.get('l')||'').split(',').filter(Boolean),+Q.get('n')||6);c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0)}
