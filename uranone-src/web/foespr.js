// 敵の GPTの 絵（r/foe2.png）。無い 敵は 前からの 描き方。左向き。原点＝足の まん中
import{IMG,JS}from'./core.js';
export const has=k=>!!JS['r/foe2.json']?.[k+'_n'];
// 画面での 高さ（吹き出しと カーソルの 場所）
export const foeH=(D,sc)=>has(D.k)?JS['r/foe2.json'][D.k+'_n'][3]*3-10:(D.hh||250)*sc;
export const state=s=>s.hurt>.25?'hurt':s.mood>=1?'nice':s.atk>.2?'atk':'n';
const TC=['255,72,92','70,150,255','255,214,50'],TP={n:[101,28],atk:[122,18],hurt:[103,51]};
export function foeSpr(c,k,st,t,z=3,small,o){if(k==='kyufu'&&st==='n'&&o?.wake)st='atk';const f=JS['r/foe2.json'][k+'_'+st+(small?'_s':'')]||JS['r/foe2.json'][k+'_'+st],im=IMG['r/foe2.png'];if(!f||!im)return;const[x,y,w,h,ax]=f,b=st!=='hurt'&&Math.sin(t*(st==='nice'?6:3.4)+k.length)>.1?1:0,cut=Math.round(h*(k==='kurofuta'?.6:.8));c.imageSmoothingEnabled=false;c.drawImage(im,x,y+cut,w,h-cut,-ax*z,(cut-h)*z,w*z,(h-cut)*z);c.drawImage(im,x,y,w,cut,-ax*z,(b-h)*z,w*z,cut*z);
 // ゴセンヘビ：しっぽの 先が ほどく 色に 光る
 const g=o?.col!=null&&o.u!==3&&JS['r/foe2.json'][k+'_'+st+'_t'+o.col];if(g){const p=TP[st],a=.62+.38*Math.sin(t*5),X=(p[0]-ax)*z,Y=(p[1]-h+b)*z;c.fillStyle=`rgba(${TC[o.col]},${.13+.1*a})`;for(const r of[8,12,16])c.fillRect(X-r*z,Y-Math.round(r*.7)*z,r*2*z,Math.round(r*.7)*2*z),c.fillRect(X-Math.round(r*.7)*z,Y-r*z,Math.round(r*.7)*2*z,r*2*z);c.drawImage(im,g[0],g[1],w,h,-ax*z,(b-h)*z,w*z,h*z)}}
// 会話の 顔：[左,上,はば]（はば＝正方形）
const FC={hokori:{n:[-2,14,66],atk:[4,22,74],hurt:[-2,0,64],nice:[-2,12,62]},kyufu:{n:[-2,8,62],atk:[-2,40,70],hurt:[-2,30,62],nice:[-2,14,60]},gabyo:{n:[-4,0,64],atk:[32,0,64],hurt:[20,4,62],nice:[2,0,64]},hebi:{n:[-6,-4,56],atk:[-4,-4,50],hurt:[-6,-4,52],nice:[-6,-4,54]},harigane:{n:[26,0,72],atk:[24,0,76],hurt:[56,0,76],nice:[2,-2,74]},ban:{n:[40,0,78],atk:[30,0,84],hurt:[68,0,86],nice:[32,0,80]},hazure:{n:[-4,16,60],atk:[-4,24,60],hurt:[8,18,60],nice:[-4,20,60]},kurofuta:{n:[2,34,96],atk:[-2,36,116],hurt:[52,0,96],nice:[42,0,96]}};
export function foeFace(c,k,st,x,y,s){const f=JS['r/foe2.json'][k+'_'+st],q=FC[k]?.[st]||[0,0,Math.min(f[2],f[3])];c.save();c.beginPath();c.rect(x,y,s,s);c.clip();c.imageSmoothingEnabled=false;const z=s/q[2];const l=Math.max(0,q[0]),u=Math.max(0,q[1]),w=Math.min(f[2]-l,q[2]),h=Math.min(f[3]-u,q[2]);c.drawImage(IMG['r/foe2.png'],f[0]+l,f[1]+u,w,h,x+(l-q[0])*z,y+(u-q[1])*z,w*z,h*z);c.restore()}
