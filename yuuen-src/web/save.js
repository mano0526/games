// 記録：この端末の localStorage（yuuen1）だけ
const KEY='yuuen1'+(new URLSearchParams(location.search).get('sv')||'');
const F=()=>({v:1,coin:30,st:{},rec:{},seen:{},cnt:{},prize:{},goal:{},find:{},day:0,hat:0});
export class Save{constructor(){let d={};try{d=JSON.parse(localStorage[KEY]||'{}')||{}}catch(e){}const f=F();for(const k in f)if(typeof d[k]===typeof f[k]&&d[k]!==null&&!Array.isArray(d[k]))f[k]=typeof f[k]==='object'?{...d[k]}:Number.isFinite(d[k])?d[k]:f[k];f.coin=Math.max(0,Math.min(99999,Math.floor(f.coin)));this.d=f}
 put(){try{localStorage[KEY]=JSON.stringify(this.d)}catch(e){}}
 pay(n){if(this.d.coin<n)return false;this.d.coin-=n;this.put();return true}
 get(n){this.d.coin+=n;this.put()}
 n(k,v=1){this.d.cnt[k]=(this.d.cnt[k]||0)+v;this.put();return this.d.cnt[k]}
 best(k,v,low){const o=this.d.rec[k];const b=o===undefined||(low?v<o:v>o);if(b){this.d.rec[k]=v;this.put()}return b}
}
const S0={v:.9,vb:.8,vs:1,vv:1,sens:1,inv:0,big:0,rum:1,shake:1,roll:1,fov:1,q:'auto',name:'',ch:'nagi',key:{},mic:0};
export function loadSet(KEY0){let d={};try{d=JSON.parse(localStorage.yuuen_set||'{}')||{}}catch(e){}const s={...S0,...d};s.key={...KEY0,...(d.key||{})};if(!s.name)try{s.name=(localStorage.gm_name||'').slice(0,10)}catch(e){}s.save=()=>{const{save,...o}=s;try{localStorage.yuuen_set=JSON.stringify(o)}catch(e){}};return s}
