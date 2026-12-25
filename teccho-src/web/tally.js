// 自分の 戦い方の 記録：1試合ぶんを 数えて、結果画面の「くわしく」に 出す
export class Tally{
 constructor(){this.reset()}
 reset(){this.W={};this.sh=0;this.ht=0;this.hd=0;this.ad=0;this.dm=0;this.tk=0;this.far=0;this.st=0;this.by=new Map();this.dd=[];this.tl=[];this.sn=0;this.rl=0}
 ev(k,e,G){const me=G.me;if(!me||G.range)return;
  if(k==='fire'&&e.m===me){const w=this.W[e.w]=this.W[e.w]||{s:0,h:0,k:0};w.s++;this.sh++;if(me.adsK>.6)this.ad++;const h=e.hits.some(q=>q.man&&q.man.team!==me.team);if(h){w.h++;this.ht++;if(e.hits.some(q=>q.head))this.hd++}}
  else if(k==='hurt'){const d=Math.min(e.d||0,G.cl?Math.max(0,e.e.hp):999);if(e.by===me&&e.e.team!==me.team)this.dm+=d;else if(e.e===me)this.tk+=e.d||0}
  else if(k==='kill'){if(e.e===me){this.tl.push([G.t,0]);if(e.by&&e.by!==me){this.by.set(e.by,(this.by.get(e.by)||0)+1);if(!e.boom)this.dd.push(e.d||0)}if(me.rel>0)this.rl++}else if(e.by===me&&e.e.team!==me.team){this.tl.push([G.t,1]);this.st=Math.max(this.st,me.streak||0);if(!e.boom&&!e.melee){const w=this.W[e.w]=this.W[e.w]||{s:0,h:0,k:0};w.k++;this.far=Math.max(this.far,e.d||0)}}}}
 // ひとこと：数字から 言えることだけ
 tip(G){const r=this.sh?this.ht/this.sh:0,d=this.dd.length?this.dd.reduce((a,b)=>a+b,0)/this.dd.length:0;
  if(this.rl>=2)return `リロード中に ${this.rl}回 やられた。物かげに 入ってから 替えると いい。`;
  if(this.sh>=40&&this.ad/this.sh<.35&&r<.22)return `のぞいて撃ったのは ${Math.round(this.ad/this.sh*100)}%。遠い相手は のぞくと 弾が まとまる。`;
  if(this.dd.length>=3&&d>24)return `平均 ${Math.round(d)}m から やられている。広い道を さけて 近づこう。`;
  if(this.dd.length>=3&&d<8)return `平均 ${Math.round(d)}m の 近くで やられている。角の 手前で 足音を 聞こう。`;
  if(this.ht>=12&&this.hd/this.ht<.08)return '頭への 命中が 少ない。照準を 頭の 高さに 置いて 歩くと 変わる。';
  if(r>.4&&this.sh>=25)return `命中率 ${Math.round(r*100)}%。よく ねらえている。`;return ''}
 html(G,o){const p=(a,b)=>b?Math.round(a/b*100)+'%':'—',c=(l,v)=>`<div><span>${l}</span><b class="n">${v}</b></div>`;const top=[...this.by].sort((a,b)=>b[1]-a[1])[0];const T=Math.max(G.t,1);
  const ws=Object.keys(this.W).sort((a,b)=>this.W[b].k-this.W[a].k||this.W[b].s-this.W[a].s).slice(0,3);
  return `<div class="ty">${c('命中率',p(this.ht,this.sh))}${c('頭の割合',p(this.hd,this.ht))}${c('与えた傷',Math.round(this.dm))}${c('受けた傷',Math.round(this.tk))}${c('一番 遠い撃破',this.far?this.far.toFixed(0)+'m':'—')}${c('連続撃破',this.st)}</div>`
  +`<div class="tl"><span>流れ</span><u>${this.tl.map(([t,k])=>`<i class="${k?'a':'b'}" style="left:${(t/T*100).toFixed(1)}%"></i>`).join('')}</u></div>`
  +(ws.length?`<table><tr><th></th><th>撃破</th><th>撃った数</th><th>命中率</th></tr>${ws.map(w=>`<tr><td>${o.jp(w)}</td><td class="n">${this.W[w].k}</td><td class="n">${this.W[w].s}</td><td class="n">${p(this.W[w].h,this.W[w].s)}</td></tr>`).join('')}</table>`:'')
  +(top?`<div class="ld" style="margin:0 0 .4em">一番 やられた相手：<b class="cb">${o.esc(top[0].name)}</b>（${top[1]}回）</div>`:'')+((t=>t?`<div class="ld tp">${t}</div>`:'')(this.tip(G)))}
}
