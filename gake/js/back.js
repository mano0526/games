// もどり案内：崖の外へ 出た 本人の横に、いま おす物と 向きを 出す（はじめての人だけ）。
// 3回 もどれたら 出なくなり、だれにも さわられずに 落ちたら また 出る。ルールは さわらない（見るだけ）。
export class Back{
 constructor(n,save){this.n=n??3;this.save=save;this.b={};}
 set(n){n=Math.max(0,Math.min(4,n));if(n!==this.n){this.n=n;this.save(n);}}
 step(M,me){
  for(const i of me){const f=M.f[i],b=this.b[i]||(this.b[i]={t:0,far:0,hit:-999,a:0});if(!f)continue;
   for(const e of M.ev){if(e.k==='hit'&&e.o===i)b.hit=M.t;if(e.k==='ko'&&e.f===i){if(M.t-b.hit>150)this.set(this.n+2);b.t=b.far=0;b.on='';}}
   const gone=f.st==='out'||f.st==='respawn'||f.st==='held',s=f.x<0?-1:1,o=Math.abs(f.x)-M.H(s),off=!gone&&f.ground===null&&f.st!=='ledge'&&(o>-.1);
   if(off){b.t++;b.far=Math.max(b.far,o,-f.y);}
   else if(gone||f.ground!==null||f.st==='ledge'){/* 足が 着くか 崖を つかむまで おぼえておく */if(!gone&&b.t>10&&b.far>.8)this.set(this.n-1);b.t=b.far=0;}
   // 出すのは、落ちはじめて 本当に こまる所だけ
   const need=off&&this.n>0&&!M.over&&f.st!=='hit'&&f.vy<2.5&&(f.y<1.6||o>3);
   b.on=need?f.st==='attack'||f.free?'go':f.jumps<f.c.jumps?'j':'up':'';b.s=-s;b.a+=((need?1:0)-b.a)*.3;if(need)b.w=b.on;}}
 // key(名前)＝その人の ボタンの 名前
 draw(H,M,me,{at,key,col,u,hw,GO}){
  for(const i of me){const b=this.b[i],f=M.f[i];if(!b||b.a<.05||!f||f.st==='out')continue;const [x0,y0]=at(f),k=b.w==='j'?[key('j',i)]:b.w==='up'?[key('u',i),key('b',i)]:[],s=b.s,z=21*u,p=1+.07*Math.sin(M.t*.35);
   H.save();H.globalAlpha=Math.min(1,b.a);H.font=`800 ${z}px ${GO}`;const W=k.map(t=>Math.max(34*u,H.measureText(t).width+16*u)),w=W.reduce((a,v)=>a+v,0)+(k.length>1?22*u:0)+58*u;
   // 本人の 舞台がわに 置く（外がわは 画面の外の 印と 重なる）
   const x=Math.max(w/2+6*u,Math.min(hw-w/2-6*u,x0+s*(w/2+42*u))),y=y0;H.translate(x,y);
   H.fillStyle='rgba(12,15,18,.92)';H.strokeStyle=col(i);H.lineWidth=3*u;H.beginPath();H.roundRect(-w/2,-24*u,w,48*u,9*u);H.fill();H.stroke();
   // 矢印：もどる 向き
   const ax=s>0?w/2-26*u:-w/2+26*u;H.save();H.translate(ax+s*3*u*Math.sin(M.t*.35),0);H.scale(s,1);H.fillStyle='#ffd46a';H.beginPath();H.moveTo(-15*u,-6*u);H.lineTo(0,-6*u);H.lineTo(0,-14*u);H.lineTo(15*u,0);H.lineTo(0,14*u);H.lineTo(0,6*u);H.lineTo(-15*u,6*u);H.fill();H.restore();
   let X=s>0?-w/2+9*u:-w/2+50*u;H.textAlign='center';H.textBaseline='middle';
   k.forEach((t,j)=>{H.save();H.translate(X+W[j]/2,0);H.scale(p,p);H.fillStyle='#f3ead8';H.beginPath();H.roundRect(-W[j]/2+2*u,-16*u,W[j]-4*u,32*u,6*u);H.fill();H.fillStyle='#14191d';H.fillText(t,0,1.5*u);H.restore();X+=W[j];if(j<k.length-1){H.fillStyle='#f3ead8';H.fillText('＋',X+11*u,1*u);X+=22*u;}});
   H.restore();}
 }
}
