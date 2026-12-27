// ふるえ：手元で 鳴った音に 合わせて コントローラー（と 指の画面）を ふるわせる
// [強いモーター, 細かいモーター, ミリ秒]。大きい 出来事ほど 強く 長く。何度も 鳴る音は 弱く
export const FU={drop:[.12,.35,70],shake:[.55,.45,110],lift:[.10,.25,60],top:[0,.16,35],bowl:[.10,.22,45],dish:[.12,.20,45],lay:[0,.14,35],put:[.10,.18,40],serve:[.30,.35,90],perfect:[.70,.75,260],ok:[.12,.30,80],no:[.25,0,70],big:[.65,.55,240],bell:[0,.22,70],coin:[0,.18,45],kaching:[.25,.40,140],
 chop:[.22,.40,45],momi:[.30,.22,80],wipe:[.06,.16,60],scrub:[.06,.18,60],wash:[.16,.24,60],thud:[.80,.30,170],fwoom:[.90,.60,340],swd:[.30,.50,110],pon:[.30,.30,70],dice:[.12,.30,60],sad:[.35,0,200],heat:[.10,.20,60],don:[.55,.20,220],scoop:[.08,.18,50],sizz:[.10,.30,120],tlit:[.25,.40,90]};
export class Furu{
 constructor(set,P){this.set=set;this.P=P;this.i=-1;this.to=0;this.lv=0}
 use(i){this.i=i}
 // 音の 出た所が 手元（1.7m）より 遠ければ ふるえない＝友だちや 店員の 音では ふるえない
 on(k,p,now=performance.now()){const f=FU[k];if(!f||this.set.rum===0)return 0;if(p&&Math.hypot(p.x-this.P.x,p.z-this.P.z)>1.7)return 0;const v=f[0]+f[1];if(now<this.to&&v<this.lv)return 0;this.to=now+f[2];this.lv=v;
  if(this.i>=0){const g=navigator.getGamepads?.()[this.i],a=g&&g.vibrationActuator;if(!a?.playEffect)return 0;try{a.playEffect('dual-rumble',{startDelay:0,duration:f[2],strongMagnitude:f[0],weakMagnitude:f[1]})?.catch?.(()=>{})}catch(e){}return 1}
  if(v>=.45&&document.body.classList.contains('touch')&&navigator.vibrate){try{navigator.vibrate(Math.round(f[2]*.22))}catch(e){}return 1}return 0}
}
