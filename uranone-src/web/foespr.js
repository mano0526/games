// 敵の GPTの 絵（r/foe2.png）。無い 敵は 前からの 描き方。左向き。原点＝足の まん中
import{IMG,JS}from'./core.js';
export const has=k=>!!JS['r/foe2.json']?.[k+'_n'];
export const state=s=>s.hurt>.25?'hurt':s.mood>=1?'nice':s.atk>.2?'atk':'n';
export function foeSpr(c,k,st,t,z=3,small){const f=JS['r/foe2.json'][k+'_'+st+(small?'_s':'')]||JS['r/foe2.json'][k+'_'+st],im=IMG['r/foe2.png'];if(!f||!im)return;const[x,y,w,h,ax]=f,b=st!=='hurt'&&Math.sin(t*(st==='nice'?6:3.4)+k.length)>.1?1:0,cut=Math.round(h*(k==='kurofuta'?.6:.8));c.imageSmoothingEnabled=false;c.drawImage(im,x,y+cut,w,h-cut,-ax*z,(cut-h)*z,w*z,(h-cut)*z);c.drawImage(im,x,y,w,cut,-ax*z,(b-h)*z,w*z,cut*z)}
// 会話の 顔：[左,上,はば]（はば＝正方形）
const FC={hazure:{n:[-4,16,60],atk:[-4,24,60],hurt:[8,18,60],nice:[-4,20,60]},kurofuta:{n:[2,34,96],atk:[-2,36,116],hurt:[52,0,96],nice:[42,0,96]}};
export function foeFace(c,k,st,x,y,s){const f=JS['r/foe2.json'][k+'_'+st],q=FC[k]?.[st]||[0,0,Math.min(f[2],f[3])];c.save();c.beginPath();c.rect(x,y,s,s);c.clip();c.imageSmoothingEnabled=false;const z=s/q[2];const l=Math.max(0,q[0]),u=Math.max(0,q[1]),w=Math.min(f[2]-l,q[2]),h=Math.min(f[3]-u,q[2]);c.drawImage(IMG['r/foe2.png'],f[0]+l,f[1]+u,w,h,x+(l-q[0])*z,y+(u-q[1])*z,w*z,h*z);c.restore()}
