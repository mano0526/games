// 自分の しぐさ：自分の 体（頭だけ 消す）を カメラに 重ねて、手だけ 見せる
import {T} from './gfx.js';import {CAST} from './folk.js';import {SG} from './shigu.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ss=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
// しぐさごとの 手首の 場所（カメラから見て [右, 上, 奥, 上向き]）
const AT={wave:[.05,-.17,-.62],clap:[0,-.15,-.56],good:[.03,-.02,-.50],point:[.05,-.09,-.50,.62],fist:[.04,-.12,-.56],knock:[.03,-.09,-.52,.25],shrug:[0,-.12,-.80],give:[0,-.20,-.80],peace:[.04,-.15,-.58],finger:[.03,-.15,-.58],dance:[0,-.17,-.70]};
// ひじから 先の 三角だけに する（体で 画面を ふさがない）
const arm=x=>{const g=x.geometry,B=x.skeleton.bones,ok=B.map(b=>/^(fore|hand|f\d)/.test(b.name)),I=g.index,a=g.attributes.skinIndex,w=g.attributes.skinWeight,n=a.count,v=new Uint8Array(n);for(let i=0;i<n;i++){let s=0;for(let k=0;k<4;k++)if(ok[a.getComponent(i,k)])s+=w.getComponent(i,k);v[i]=s>.62?1:0}const o=[];for(let i=0;i<I.count;i+=3){const p=I.getX(i),q=I.getX(i+1),r=I.getX(i+2);if(v[p]&&v[q]&&v[r])o.push(p,q,r)}const h=new T.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.morphAttributes=g.morphAttributes;h.morphTargetsRelative=g.morphTargetsRelative;h.setIndex(o);h.userData={arm:1};return h};
export class MeHand{
 constructor(A){this.A=A;this.n=0;this.gs={}}
 end(){this.n++;if(this.m){this.G.dy.remove(this.m.o);this.m.free();this.m=null}}
 async play(i){const A=this.A,S=A.S,g=SG[i];if(!g||!AT[g.k])return 0;this.end();const id=this.n;const ch=CAST.some(c=>c.id===A.set.ch)?A.set.ch:'jin';try{await S.fk.load(ch)}catch(e){return 0}if(id!==this.n||A.mode!=='play'||A.hall.on)return 0;const m=this.m=S.fk.make(S,ch);this.G=S.G;m.o.traverse(x=>{if(x.isMesh){x.castShadow=false;const k=x.material.name;if(k==='skin'||k==='cloth'||k==='juban')x.geometry=(this.gs[ch+x.name]??=arm(x));else x.visible=false}});m.ms.filter(x=>!x.geometry.userData.arm).forEach(x=>x.parent?.remove(x));m.ms=[];m.aim=[0,0];m.ln=0;S.G.dy.add(m.o);m.act(i);m.ac.t=0;this.t=0;this.s=g.s;this.at=AT[g.k];this.i=i;m.o.visible=false;return 1}
 tick(dt){const m=this.m;if(!m)return;this.t+=dt;if(this.t>this.s+.3||this.A.mode!=='play'||this.A.hall.on){this.end();return}const c=this.G.cam;m.up(dt);if(this.t<.06)return;m.o.visible=true;const k=Math.min(ss(this.t/.22),ss((this.s+.3-this.t)/.25)),a=this.at,f=Math.tan(c.fov*Math.PI/360)/.40,q=c.quaternion,h=SG[this.i].f(.4),two=!!h.L&&(c.aspect>.9||this.at===AT.clap),w=h.R.p,nx=Math.min(1,c.aspect*.75);
  // 体の 中の 手首 → カメラから 見た 決まった 場所
  const z=two?a[2]:Math.max(a[2],-.60),t=new T.Quaternion().setFromAxisAngle(V(1,0,0),a[3]||0),p=V((two?0:-w.x),w.y,-w.z).applyQuaternion(t).negate().add(V(two?0:(a[0]||.05)*nx,a[1]*f-.34*(1-k),z));p.applyQuaternion(q).add(c.position);m.o.position.copy(p);m.o.quaternion.copy(q).multiply(t).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI))}
}
