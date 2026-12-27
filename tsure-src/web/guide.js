// はじめての人の 案内：その場面に なった時だけ、1つずつ。できたら もう 出さない（REC.seen）
const G=[
 ['move',(p,s,m)=>1,(p,s,m)=>m.sp>2&&p.gt>2,()=>'まわりの 岩を たどって、上へ','key'],
 ['jump',(p,s,m)=>m.y>-.5&&s.go,(p,s,m)=>m.y>1.6,()=>'[jump] で とぶ　長く おすと 高く'],
 ['grab',(p,s,m)=>m.st==='hang'||(!m.gr&&m.vy<-3&&m.y>3),(p,s,m)=>m.st==='mant',()=>'[grab] を おしたまま ふちへ → つかまる　上へ たおすと よじのぼる'],
 ['pull',(p,s,m)=>s.C.length&&s.P.some(q=>q!==m&&Math.abs(q.i-m.i)===1&&q.dgl>20)&&m.gr,(p,s,m)=>m.pull&&s.P.some(q=>q.st==='mant'),()=>'仲間が ぶらさがっている！　[grab] で 踏んばり、[pull] を おし続けて 引き上げる'],
 ['dang',(p,s,m)=>s.C.length&&m.dgl>20,(p,s,m)=>m.gr&&p.gd,()=>'ぶらさがった！　[pull] で 鎖を たぐって 上へ'],
 ['plate',(p,s,m)=>s.C.length&&s.pl?.some(Boolean)&&!s.ms.some(x=>x.on2),(p,s,m)=>s.ms.some(x=>x.on2),()=>'踏み板は 2つ。みんなで 分かれて のる'],
 ['climb',(p,s,m)=>m.st==='climb',(p,s,m)=>m.st==='climb'&&m.hold>70,()=>'あみは [grab] を おしたまま 登る'],
 ['hook',(p,s,m)=>s.W.hook.some(h=>Math.hypot(h.p[0]-m.x,h.p[1]-m.y-1,h.p[2]-m.z)<4),(p,s,m)=>m.st==='hook'&&m.hold>30,()=>'輪へ とんで [grab] で つかまり、ふって [jump]'],
 ['home',(p,s,m)=>p.low>26,(p,s,m)=>m.hm>10,()=>'もどれない 時は [home] を おし続けると、風が 棚へ はこぶ']];
export class Guide{
 constructor(p,ui,rec){this.p=p;this.ui=ui;this.S=rec.seen;this.cur=null;this.t=0;this.r=0;p.gt=0;p.low=0;p.gd=0}
 tick(dt,on){const p=this.p,s=p.s,m=s.P[p.me];p.gt+=dt;if(m.dgl>20)p.gd=1;/* 進めない 時間 */if(m.y>(this.hy??-9)+.6){this.hy=m.y;p.low=0}else if(s.go)p.low+=dt;if(this.hy-m.y>5)this.hy=m.y;
  if(!on){this.ui.tipS('');return}this.r-=dt;const c=this.cur;
  if(c){this.t+=dt;if(c[2](p,s,m)){this.S[c[0]]=(this.S[c[0]]|0)+1;this.cur=null;this.r=.7;this.ui.tipS('')}else if(this.t>9&&!c[1](p,s,m)||this.t>16){this.cur=null;this.r=2.5;this.ui.tipS('')}else this.ui.tipS(c[3]());return}
  if(this.r>0)return;for(const c of G){if((this.S[c[0]]|0)>=(c[0]==='home'?3:1))continue;if(c[1](p,s,m)){this.cur=c;this.t=0;this.ui.tipS(c[3]());break}}}
}
