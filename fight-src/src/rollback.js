/* ロールバック方式の通信対戦（中身だけ。画面も通信も知らない）。
   相手のボタンが 届く前に「さっきと同じ」と予想して 先に進め、ちがっていたら その場で まきもどして 計算しなおす。
   sim.js は 整数だけ・乱数なし なので、同じ入力なら どの端末でも 同じ試合になる。
   使い方：r=new RB(G,自分0|1,遅らせるコマ) → 毎コマ r.input(ボタン)・r.step()、届いた物は r.recv(p)、送る物は r.packet() */
import{step}from'./sim.js';
const cl=o=>{if(o===null||typeof o!=='object')return o;if(Array.isArray(o)){const n=o.length,r=new Array(n);for(let i=0;i<n;i++)r[i]=cl(o[i]);return r}const r={};for(const k in o)r[k]=cl(o[k]);return r};
// rg は 絵を描く時に 書きこむ「見た目用の間合い」。計算には使わないので 照らし合わせから外す
export const hashOf=G=>{const s=JSON.stringify([G.fr,G.ph,G.pt,G.time,G.win,G.sg,G.f,G.pr,G.bm||0],(k,v)=>k==="rg"||k==="ck"?undefined:v);let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
const LATE=/^(ko|over|ready|go|round)$/;   // やりなおしが きかない合図は、相手の入力が 本当に届いてから 出す
export class RB{constructor(G,me,delay=2,max=9){Object.assign(this,{G,me,delay,max,f:0,my:new Array(delay).fill(0),th:[],pr:[],ack:0,rf:0,radv:0,bad:1e9,sv:[],ev:[],seen:[],late:[],hs:{},rh:[],desync:-1,back:0,backN:0,wait:0,skipT:0,ga:0})}
  get safe(){return Math.min(this.f,this.th.length)}   // ここより前は 両方の入力が そろっている
  input(v){const n=this.f+this.delay;if(this.my.length<=n)while(this.my.length<=n)this.my.push(v)}
  packet(){const s=this.ack;return{a:this.th.length,s,i:this.my.slice(s,s+60),f:this.f,g:this.f-this.rf,h:this.lh||0}}
  recv(p){if(p.a>this.ack)this.ack=Math.min(p.a,this.my.length);if(p.f>this.rf){this.rf=p.f;this.radv=p.g}
    for(let k=0;k<p.i.length;k++){const n=p.s+k;if(n!==this.th.length)continue;const v=p.i[k];this.th.push(v);if(n<this.f&&this.pr[n]!==v)this.bad=Math.min(this.bad,n)}
    if(p.h&&!this.rh.some(q=>q[0]===p.h[0]))this.rh.push(p.h);this.check()}
  guess(n){return n<this.th.length?this.th[n]:this.th.length?this.th[this.th.length-1]:0}
  one(n,re){const a=this.my[n]||0,b=this.guess(n);this.pr[n]=b;this.sv[n%64]=cl(this.G);step(this.G,this.me?b:a,this.me?a:b);
    const c={};for(const e of this.G.ev){const k0=e.k+':'+(e.i??'')+':'+(e.mv||e.base||''),k=k0+':'+(c[k0]=(c[k0]||0)+1);if(LATE.test(e.k)){continue}
      if(re){let dup=0;for(let q=Math.max(0,n-3);q<=n+3;q++)if(this.seen[q]?.has(k)){dup=1;break}if(dup)continue}(this.seen[n]||(this.seen[n]=new Set())).add(k);this.ev.push(e)}
    this.late[n]=this.G.ev.filter(e=>LATE.test(e.k))}
  roll(){if(this.bad>=this.f){this.bad=1e9;return}const b=this.bad;this.bad=1e9;this.back=this.f-b;this.backN++;this.G=cl(this.sv[b%64]);for(let n=b;n<this.f;n++)this.one(n,1)}
  // 1コマ進める。だめな時（相手を待つ・歩調を合わせる）は false
  step(){this.ev=[];this.roll();const adv=this.f-this.rf;this.ga+=((adv-this.radv)/2-this.ga)*.1;let go=true;
    if(this.f-this.th.length>=this.max){this.wait++;go=false}else{this.wait=0;if(this.skipT>0)this.skipT--;else if(this.ga>=1){this.skipT=12;go=false}}
    if(go){this.one(this.f,0);this.f++}this.flush();return go}
  flush(){const s=this.safe;for(let n=this.done||0;n<s;n++){for(const e of this.late[n]||[])this.ev.push(e);this.late[n]=null;if(n>8)this.seen[n-8]=null;
      if(n&&n%60===0){const g=this.sv[n%64];if(g&&this.f-n<64){this.hs[n]=hashOf(g);this.lh=[n,this.hs[n]]}}}this.done=s;this.check()}
  check(){for(const[n,h]of this.rh)if(this.hs[n]!=null&&this.hs[n]!==h&&this.desync<0)this.desync=n;if(this.rh.length>8)this.rh.shift()}}
