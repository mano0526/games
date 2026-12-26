/* コントローラーの ふるえ（スマホは 本体の ふるえ）。[強い方, 弱い方, 長さms]。強い物が 出ている間は 弱い物で 上書きしない */
import{pads}from'./input.js';
export const RT={hurt1:[.12,.35,70],hurt2:[.55,.5,130],hurt3:[1,.8,260],hit2:[.1,.4,60],hit3:[.6,.6,160],block:[.05,.28,50],parry:[0,.6,45],just:[.7,1,170],im:[.5,.2,110],armor:[.6,.4,120],sa:[.35,.6,300],fall:[.3,.1,80],ko:[1,1,520],ct:[.8,.8,180]};
const busy=new Map;export const rlog=[];
export function rumble(who,k,o){   // who＝0/1 席・-1 両方。o={on 設定, two 2人用か, touch 指で遊んでいるか, me 自分の席}
  const v=RT[k];if(!v||!o.on)return;const now=performance.now(),pw=v[0]*2+v[1],P=pads(),go=(key,f)=>{const b=busy.get(key);if(b&&now<b[0]&&pw<b[1])return;busy.set(key,[now+v[2],pw]);rlog.push([key,k]);if(rlog.length>40)rlog.shift();try{f()}catch(e){}};
  P.forEach((p,i)=>{const s=o.two?(P.length>1?i:1):o.me;if(who>=0&&s!==who)return;const a=p.vibrationActuator;if(a?.playEffect)go('p'+p.index,()=>a.playEffect('dual-rumble',{duration:v[2],strongMagnitude:v[0],weakMagnitude:v[1]})?.catch?.(()=>{}))});
  if(o.touch&&!P.length&&(who<0||who===o.me)&&pw>.9&&navigator.vibrate)go('body',()=>navigator.vibrate(Math.min(90,v[2]*.45|0)))}
