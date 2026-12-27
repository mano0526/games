// 味方 3人の 戦いの 姿（GPTの 絵 r/hero.png）。k 名、to 姿、t 時、z 1ドットの 大きさ。原点＝足の まん中
import{IMG,JS}from'./core.js';
const MAP={ready:'idle',follow:'hit',act:'idle',item:'idle',down:'guard'},OWN={cast:{naru:'wind',hibiki:'wind',shizu:'guard'},win:{naru:'idle',hibiki:'wind',shizu:'guard'}};
export const frame=(k,to)=>JS['r/hero.json'][k+'_'+(OWN[to]?.[k]||MAP[to]||to)];
export function hero(c,k,to,t,z=3){const f=frame(k,to),im=IMG['r/hero.png'];if(!f||!im)return;const[x,y,w,h,ax]=f;c.save();c.imageSmoothingEnabled=false;
  if(to==='down'){const u=Math.round(h*.8);c.filter='brightness(.42) saturate(.6)';c.drawImage(im,x,y,w,u,-ax*z,-u*z,w*z,u*z);c.restore();return} // ひざを ついて 動けない（たおれた 絵が 来るまで）
  const br=['idle','ready','act','item','win','guard'].includes(to)&&Math.sin(t*3.1+k.length*1.7)>.1?1:0,cut=Math.round(h*.62),jump=to==='win'?Math.max(0,Math.round(Math.sin(t*7+k.length)*4)):0,X=-ax*z,Y=-(h-2+jump)*z; // 息：上半身だけ 1ドット 下げる
  c.drawImage(im,x,y+cut,w,h-cut,X,Y+cut*z,w*z,(h-cut)*z);c.drawImage(im,x,y,w,cut,X,Y+br*z,w*z,cut*z);c.restore()}
// 顔の まわりだけ（下の 札）。[左,上]から w×h ドット
const HD={naru:[17,20],hibiki:[24,24],shizu:[10,22],naru_h:[6,22],hibiki_h:[27,20],shizu_h:[11,24]};
export function heroHead(c,k,hurt,x,y,z,w,h){const f=frame(k,hurt?'hurt':'idle'),d=HD[k+(hurt?'_h':'')];if(!f)return;c.imageSmoothingEnabled=false;c.drawImage(IMG['r/hero.png'],f[0]+d[0],f[1]+d[1],w,h,x,y,w*z,h*z)}
