// 最初の 案内：1つずつ 出し、やったら ✓ が ついて 次へ。できた操作は 二度と 出さない（保存 S.lrn）。撃ち合っている間は だまる
// ok＝できたか（s は その案内の間だけの メモ）・need＝いま 出す 意味が あるか
export const LS_={
 move:{ok:(m,s)=>{s.d=(s.d||0)+(s.x===undefined?0:Math.min(.5,Math.hypot(m.x-s.x,m.z-s.z)));s.x=m.x;s.z=m.z;return s.d>5}},
 shoot:{ok:(m,s)=>{if(m.adsK>.7&&m.fireL)s.a=1;const a=m.am[m.w];if(s.w===m.w&&a.m<s.m&&m.adsK>.6)s.a=1;s.w=m.w;s.m=a.m;return s.a}},
 climb:{need:(m,G)=>!m.air&&!m.ldr&&G.tryVault(m,0,1,1),ok:m=>!!m.vault},
 duck:{ok:(m,s,dt)=>{s.t=(s.t||0)+(m.crouch?dt:0);return s.t>.4}},
 swap:{ok:(m,s)=>{if(s.w===undefined)s.w=m.w;return m.w!==s.w}},
 nade:{need:m=>m.gn.f>0,ok:(m,s)=>{const n=m.gn.f;const r=s.n!==undefined&&n<s.n;s.n=n;return r}},
 mark:{need:(m,G)=>G.o.n>1&&!G.ffa,ok:(m,s,dt,G)=>[...G.pg.values()].some(q=>q.m===m)}};
export class Teach{
 constructor(S,save){this.S=S;this.save=save;this.on=0;this.cur=null}
 begin(){if(!this.S.lrn){this.S.lrn={};if(this.S.seen>2)for(const k in LS_)this.S.lrn[k]=1}/* 前から 遊んでいる人には 出さない */this.on=Object.keys(LS_).some(k=>!this.S.lrn[k])&&(this.S.seen||0)<8;this.cur=null;this.gap=2.2;this.sk={};this.S.seen=(this.S.seen||0)+1;this.save()}
 // 返り値：[名前,できたか] か null
 step(dt,m,G){if(!this.on||!this.S.lrn)return null;if(this.dn>0){this.dn-=dt;if(this.dn<=0){this.cur=null;this.gap=1.1}return this.cur&&[this.cur,1]}
  if(!m.alive)return null;this.memo=this.memo||{};
  // 案内の前に 自分で できた物も 数える
  for(const k in LS_)if(!this.S.lrn[k]){const s=this.memo[k]=this.memo[k]||{};if(LS_[k].ok(m,s,dt,G)){this.S.lrn[k]=1;this.save();if(this.cur===k){this.dn=.9;this.new=1;return [k,1]}}}
  const hot=G.t-m.lastHit<2.5;if(this.gap>0){this.gap-=dt;return null}
  if(!this.cur){const c=Object.keys(LS_).filter(k=>!this.S.lrn[k]&&(this.sk[k]||0)<2&&(!LS_[k].need||LS_[k].need(m,G)));if(!c.length)return null;c.sort((a,b)=>(this.sk[a]||0)-(this.sk[b]||0)||(b==='climb')-(a==='climb'));this.cur=c[0];this.T=0}
  this.T+=dt;if(this.cur==='climb'&&!LS_.climb.need(m,G)&&!m.vault){this.cur=null;this.gap=.4;return null}if(this.T>(this.cur==='climb'?5:10)){this.sk[this.cur]=(this.sk[this.cur]||0)+1;this.cur=null;this.gap=2.5;return null}return hot?null:[this.cur,0]}
}
