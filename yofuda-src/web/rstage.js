// ルーレットの 卓の 上：盤・布・賭けた チップ・当たりの 印。決まりは 知らない（show.js と main.js が よぶ）
import {T} from './gfx.js';import {TY,DESK} from './table.js';import {Wheel,cloth,BOX} from './rwheel.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);const tv=V();
// 人ごとの チップの 色（席の 番号。どの端末でも 同じ）
export const PC=['#f0b43c','#4a96ea','#e4584a','#53b567','#b777e0','#f4f1ea'];const PCL=PC.map(c=>new T.Color(c));
export class RS{
 constructor(S,box=BOX){this.S=S;this.BOX=box;const G=S.G,d=this.d=new T.Group();S.d.add(d);this.build(G,d);this.P=new Map();this.T=[];
  // 店の チップ（盤の 左右）と 当たりの 置き物・光る わく
  this.hs=S.chips.pile(V(-.47,TY,.02));this.hs.sd=3;const br=new T.MeshPhysicalMaterial({color:0xd0a052,metalness:1,roughness:.2});this.mk=new T.Mesh(new T.LatheGeometry([[.0001,0],[.0125,0],[.0130,.002],[.0110,.004],[.0060,.007],[.0042,.013],[.0050,.019],[.0080,.022],[.0085,.027],[.0060,.032],[.0001,.034]].map(p=>new T.Vector2(...p)),36),br);this.mk.castShadow=true;this.mk.visible=false;d.add(this.mk);
  const q=new T.PlaneGeometry(1,1);q.rotateX(-Math.PI/2);this.gl=[0,1].map(i=>{const m=new T.Mesh(q,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(i?.9:.95,i?.58:.62,i?.18:.24)},a:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform vec3 c;uniform float a;void main(){vec2 q=abs(u);float e=max(q.x,q.y);float k=.20+.8*smoothstep(.62,.93,e);gl_FragColor=vec4(c*k*a*(1.-smoothstep(.97,1.,e)),1.);}'}));m.renderOrder=6;m.visible=false;d.add(m);return m});d.visible=false}
 build(G,d){this.w=new Wheel(G,this.S.au);d.add(this.w.o)}
 off_(){this.w.moon(-1)}
 on(v){this.d.visible=v;this.clear();if(!v){this.hs.n=0;this.w.b.visible=false;return}const S=this.S;if(this.dk!==S.dkn){this.dk=S.dkn;if(this.cl){this.d.remove(this.cl);this.cl.material.map.dispose();this.cl.material.dispose();this.cl.geometry.dispose()}this.cl=cloth(DESK[S.dkn].line);this.d.add(this.cl)}this.hs.n=9000;const s=S.seat[S.me];if(s&&!s.k){s.sp.set(.52,TY,.34);s.st.p.copy(s.sp);if(s.gp)s.gp.position.set(-.60,TY,.36)}}
 // 必ず わくの 中（線の 上に のると、どちらに 賭けたか 分からない）
 at(i,k){const b=this.BOX[k],S=this.S,n=S.seat.length,j=S.seat[i]?.k||0,a=n<2?0:(j?(j-1)/Math.max(1,n-2)-.5:0),mx=Math.max(0,b.w/2-.0215),mz=Math.max(0,b.h/2-.0215);const wide=b.w>.1;return V(b.x+(j?(wide?(a<0?-1:1)*mx*(.35+.6*Math.abs(a)):a*.6*mx):wide?0:mx*.5),TY+.0009,b.z+(j?-mz*.7:mz*.7))}
 // 同じ わくの チップは 上に つむ
 stack(){const L={};for(const p of[...this.P.values()].sort((a,b)=>a.i-b.i)){const c=(p.L||[]).reduce((s,q)=>s+q[1],0),o=L[p.k]??=[];let y=0;for(const q of o)if(Math.hypot(q.x-p.p.x,q.z-p.p.z)<.037)y=Math.max(y,q.y);p.p.y=TY+.0009+y;o.push({x:p.p.x,z:p.p.z,y:y+(p.n>0?c:0)*.0036})}}
 tot(i){let s=0;const t=this.T[i];for(const k in t)s+=t[k];return s}
 // 席 i が k へ n枚 置く
 async put(i,k,n,o={}){const S=this.S,id=i+k,s=S.seat[i],t=this.T[i]??={};t[k]=(t[k]||0)+n;if(t[k]<=0)delete t[k];let p=this.P.get(id);if(!p){p=S.chips.pile(this.at(i,k));p.wc=PCL[i%6];p.un=this.un||10;p.a=s.yaw;p.i=i;p.k=k;this.P.set(id,p)}await S.chip(s.st,p,n,{h:.07,t:.22,...o})}
 // ほかの人の 置いた物を いまの 形に 合わせる（B＝{場所:枚数}）
 set(i,B){const t=this.T[i]??={};for(const k of Object.keys(t))if((B[k]||0)<t[k])this.take(i,k,t[k]-(B[k]||0));return Promise.all(Object.keys(B).map((k,j)=>B[k]>(t[k]||0)&&this.put(i,k,B[k]-(t[k]||0),{d:Math.min(.3,j*.06)})))}
 // その場で もどす（すぐ 手もとへ）
 take(i,k,n){const p=this.P.get(i+k),t=this.T[i],s=this.S.seat[i];if(!t?.[k])return;t[k]-=n;if(t[k]<=0)delete t[k];if(p){p.n=Math.max(0,p.n-n);if(!t[k]){this.S.chips.del(p);this.P.delete(i+k)}}s.st.n+=n}
 clear(i){for(const [id,p]of this.P)if(i===undefined||p.i===i){this.S.chips.del(p);this.P.delete(id)}if(i===undefined){this.T=[];this.mk.visible=false;this.glow(0,null);this.glow(1,null);this.off_()}else this.T[i]={}}
 // わくを 光らせる：0 当たり／1 月の目
 glow(j,k,a=1){const m=this.gl[j];m.visible=!!k;if(k){const b=this.BOX[k];m.position.set(b.x,TY+.0016+j*.0003,b.z);m.scale.set(b.w,1,b.h);m.userData.a=a}}
 async mark(k){const m=this.mk,b=this.BOX[k];m.visible=true;const p1=V(b.x-(k==='n0'?0:.014),TY+.001,b.z-.012);await this.S.anim(.20,t=>m.position.set(p1.x,p1.y+(1-t)*.12,p1.z));this.S.au?.play('land',{v:1.5})}
 async pay(R){const S=this.S,J=[],L=[...this.P.values()].filter(p=>p.n>0),W=L.filter(p=>R.hit[p.i].includes(p.k)),X=L.filter(p=>!W.includes(p));if(X.length){S.au?.play('sweep');await Promise.all(X.map((p,j)=>S.chip(p,this.hs,p.n,{h:.012,t:.40,d:Math.min(.25,j*.02)})))}this.hs.n=9000;
  for(const i of new Set(W.map(p=>p.i))){const Q=W.filter(p=>p.i===i),own=Q.reduce((s,p)=>s+p.n,0),win=R.W[i]-own;J.push((async()=>{if(win>0){const p=Q[0];await S.chip(this.hs,p,win,{h:.10,t:.42,keep:1})}await S.wait(.10);await Promise.all(Q.map(p=>S.chip(p,S.seat[i].st,p.n,{h:.07,t:.42})))})())}await Promise.all(J);this.hs.n=9000;this.T=[]}
 update(dt){if(!this.d.visible)return;this.w.update(dt);this.stack();this.t=(this.t||0)+dt;for(const m of this.gl)m.material.uniforms.a.value=(m.userData.a||1)*(.75+.35*Math.sin(this.t*6))}
 // 場所 k の 画面での わく [左,上,はば,高さ]（0〜1）
 rect(k){const b=this.BOX[k],c=this.S.G.cam;let x0=9,x1=-9,y0=9,y1=-9;for(const [i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]]){tv.set(b.x+i*b.w/2,TY,b.z+j*b.h/2).project(c);const x=(tv.x+1)/2,y=(1-tv.y)/2;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return [x0,y0,x1-x0,y1-y0]}
}
