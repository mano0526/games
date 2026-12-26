/* 骨組み。Tripo・Mixamo・そのほかの骨の名前を 自動で見つけ、姿勢（pose.js）を あてはめる。
   骨の軸の向きや T字・A字の ちがいは「もとの向きからの回転」で計算するので 気にしなくてよい。 */
import*as T from'three';
const V=T.Vector3,Q=T.Quaternion;
const side=(n)=>{const m=n.match(/(^|[^a-z])(l|r)([^a-z]|$)/i);if(/left/i.test(n))return'L';if(/right/i.test(n))return'R';return m?m[2].toUpperCase():''};
const KIND=[['toe',/toe|ball/],['foot',/foot|ankle/],['calf',/calf|shin|lower_?leg|lowleg|leg_?lower|knee/],['thigh',/thigh|upleg|upper_?leg|leg_?upper/],
 ['fore',/forearm|lower_?arm|lowarm|arm_?lower|elbow/],['clav',/clavicle|shoulder|collar/],['upper',/upper_?arm|uparm|arm_?upper/],['hand',/hand$|wrist|hand_?\d*$/],
 ['head',/^head$|head_?\d*$/],['neck',/neck/],['spine',/spine|chest|waist|torso|abdomen/],['hips',/^hips?$|pelvis|hips?_?\d*$/]];
const isFinger=/thumb|index|middle|ring|pinky|little|finger/i,skip=/twist|_end$|end$|nub|pole|roll|breast|tail|jaw|hair|(^|_)(ik|ears?|eyes?)(_|$|\d)/i;
export function findBones(root){const by={spine:[],fingers:{L:[],R:[]}},all=[];root.traverse(o=>{if(o.isBone)all.push(o)});if(!all.length)root.traverse(o=>{if(!o.isMesh&&o.name)all.push(o)});
  for(const b of all){const raw=b.name.replace(/^.*?mixamorig\d*[:_]?/i,'').replace(/^.*[:|]/,'').replace(/^(bip\d*|def|org|mch)[-_ .]?/i,''),n=raw.toLowerCase().replace(/[ .\-]/g,'_'),s=side(raw.replace(/[ .\-]/g,'_'));
    if(isFinger.test(n)&&s){by.fingers[s].push(b);continue}
    let bare=n.replace(/left|right/g,'').replace(/(^|_)(l|r)(?=_|$)/g,'').replace(/^_+|_+$/g,'');
    if(skip.test(n)&&!/^neck/.test(bare))continue;
    let k='';for(const[kk,re]of KIND)if(re.test(bare)){k=kk;break}
    if(!k&&s){if(/^arm/.test(bare))k='upper';else if(/^leg/.test(bare))k='calf'}
    if(!k)continue;
    if(k==='spine')by.spine.push(b);else if(k==='hips'||k==='neck'||k==='head'){if(!by[k])by[k]=b}
    else if(s&&!by[k+s])by[k+s]=b}
  if(!by.hips&&by.thighL)by.hips=by.thighL.parent;
  // 「Hip」の上に もう1つ親がいるときも、脚と背中の両方の先祖になる物をえらぶ
  if(by.hips&&by.thighL){const anc=(a,b)=>{for(let x=b;x;x=x.parent)if(x===a)return true};while(by.hips.parent&&!(anc(by.hips,by.thighL)&&(!by.upperL||anc(by.hips,by.upperL))))by.hips=by.hips.parent}
  const miss=[];const JP={hips:'腰',head:'頭',upperL:'左の二の腕',upperR:'右の二の腕',foreL:'左の前腕',foreR:'右の前腕',handL:'左手',handR:'右手',thighL:'左もも',thighR:'右もも',calfL:'左すね',calfR:'右すね',footL:'左足',footR:'右足'};
  for(const k in JP)if(!by[k])miss.push(JP[k]);return{by,miss,names:all.map(b=>b.name)}}

const EU=(a)=>a.length===4?new Q(a[0],a[1],a[2],a[3]).normalize():new Q().setFromEuler(new T.Euler(a[0],a[1],a[2]||0,'YXZ'));
export class Rig{
  /* obj：モデル。height：そろえる身長(m)。group に入れて返す（足もとが原点、前が +Z） */
  constructor(obj,height){this.group=new T.Group();this.fix=new T.Group();this.group.add(this.fix);this.fix.add(obj);
    const{by,miss,names}=findBones(obj);this.by=by;this.miss=miss;this.names=names;this.obj=obj;if(miss.length)return;
    obj.updateMatrixWorld(true);const wp=o=>o.getWorldPosition(new V());
    // 前の向き：左右の もも と 上の向き から
    const up=wp(by.head).sub(wp(by.hips)).normalize(),lx=wp(by.upperL).sub(wp(by.upperR)).normalize(),fw=new V().crossVectors(lx,up).normalize();lx.crossVectors(up,fw).normalize();
    // ほとんどのモデルは まっすぐ立っている。軸は 90度きざみに そろえる
    const snap=v=>{const a=v.toArray(),i=a.map(Math.abs).indexOf(Math.max(...a.map(Math.abs)));return new V().setComponent(i,Math.sign(a[i]))};
    const U=snap(up),F=fw.clone().addScaledVector(U,-fw.dot(U)).normalize(),X=new V().crossVectors(U,F);
    this.fix.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,U,F)).invert();
    this.group.updateMatrixWorld(true);
    const box=new T.Box3();obj.traverse(o=>{if(o.isMesh){if(o.isSkinnedMesh){if(!o.boundingBox){o.skeleton.update();o.computeBoundingBox()}const b=o.boundingBox.clone().applyMatrix4(o.matrixWorld);box.union(b)}else box.expandByObject(o)}});
    const s=height/(box.max.y-box.min.y);this.fix.scale.setScalar(s);const c=wp(by.hips);this.fix.position.set(-c.x*s,-box.min.y*s,-c.z*s);this.group.updateMatrixWorld(true);
    // もとの位置と向きを おぼえる
    this.R=new Map();const keep=b=>{if(b&&!this.R.has(b))this.R.set(b,{p:wp(b),q:b.getWorldQuaternion(new Q())})};
    by.spine=by.spine.filter(b=>{for(let x=by.upperL;x;x=x.parent)if(x===b)return true});
    by.spine.sort((a,b)=>{for(let x=b.parent;x;x=x.parent)if(x===a)return-1;return 1});
    for(const k in by)if(by[k]?.isObject3D)keep(by[k]);by.spine.forEach(keep);
    for(const s of['L','R'])by.fingers[s]=by.fingers[s].filter(b=>{for(let x=b.parent;x;x=x.parent)if(x===by['hand'+s])return true});by.fingers.L.concat(by.fingers.R).forEach(keep);
    // 間にはさまっている骨（ねじり用など）は 親といっしょに動くだけ
    const d=(a,b)=>this.R.get(by[a]).p.distanceTo(this.R.get(by[b]).p);
    this.arm=d('upperL','foreL')+d('foreL','handL');this.leg=d('thighL','calfL')+d('calfL','footL');
    this.order=[];this.group.traverse(o=>{if(this.R.has(o))this.order.push(o)});
    this.inv=null}
  chainPar(b){for(let x=b.parent;x;x=x.parent)if(this.D.has(x))return x;return null}
  pos(b){const p=this.chainPar(b),r=this.R.get(b).p;if(!p)return r.clone();return r.clone().sub(this.R.get(p).p).applyQuaternion(this.D.get(p)).add(this.W.get(p))}
  put(b,D){this.W.set(b,this.pos(b));this.D.set(b,D)}
  aim(b,child,dir){const par=this.chainPar(b),Dp=par?this.D.get(par):new Q(),d0=this.R.get(child).p.clone().sub(this.R.get(b).p).normalize().applyQuaternion(Dp);this.put(b,new Q().setFromUnitVectors(d0,dir).multiply(Dp))}
  limb(a,b,c,target,pole){const A=this.pos(a),l1=this.R.get(a).p.distanceTo(this.R.get(b).p),l2=this.R.get(b).p.distanceTo(this.R.get(c).p),v=target.clone().sub(A);let d=v.length();d=Math.min(Math.max(d,Math.abs(l1-l2)+.01),(l1+l2)*.995);v.normalize();
    const ca=(l1*l1+d*d-l2*l2)/(2*l1*d),sa=Math.sqrt(Math.max(0,1-ca*ca)),h=pole.clone().addScaledVector(v,-pole.dot(v)).normalize();
    const mid=A.clone().addScaledVector(v,l1*ca).addScaledVector(h,l1*sa),end=A.clone().addScaledVector(v,d);
    this.aim(a,b,mid.clone().sub(A).normalize());this.aim(b,c,end.sub(mid).normalize())}
  apply(q){const by=this.by,R=this.R,Lg=this.leg,Ar=this.arm;this.D=new Map();this.W=new Map();
    const Dh=EU(q.hr),Dt=EU(q.t),hp=R.get(by.hips).p.clone().add(new V(q.h[2]*Lg,q.h[1]*Lg,q.h[0]*Lg));this.W.set(by.hips,hp);this.D.set(by.hips,Dh);
    const n=by.spine.length;by.spine.forEach((b,i)=>this.put(b,Dh.clone().slerp(Dt,(i+1)/n)));
    const Dd=EU(q.hd);if(by.neck)this.put(by.neck,Dt.clone().slerp(Dd,.5));this.put(by.head,Dd);
    for(const s of['L','R']){const sg=s==='L'?1:-1,U=by['upper'+s],F=by['fore'+s],H=by['hand'+s],h=s==='L'?q.l:q.r;const cv=s==='L'?q.cL:q.cR,ep=s==='L'?q.el:q.er,kp=s==='L'?q.ka:q.kb;if(by['clav'+s])this.put(by['clav'+s],cv?Dt.clone().slerp(EU(cv),.8):Dt.clone());
      const A=this.pos(U),t=A.clone().add(new V(h[2]*Ar,h[1]*Ar,h[0]*Ar));this.limb(U,F,H,t,ep?new V(ep[2],ep[1],ep[0]):new V(sg*.75,-1,-.35));this.put(H,this.D.get(F).clone());
      // 指をにぎる
      const ad=R.get(H).p.clone().sub(R.get(F).p).normalize(),fz=new V(0,0,1),nrm=s==='L'?new V().crossVectors(ad,fz):new V().crossVectors(fz,ad),ax=new V().crossVectors(ad,nrm).normalize();
      for(const b of by.fingers[s])this.W.set(b,this.pos(b)),this.D.set(b,this.D.get(this.chainPar(b)).clone().multiply(new Q().setFromAxisAngle(ax,(/thumb/i.test(b.name)?.45:1.35)*q.cl)));
      const Th=by['thigh'+s],Ca=by['calf'+s],Fo=by['foot'+s],f=s==='L'?q.a:q.b,fr=s==='L'?q.fa:q.fb,hx=R.get(Th).p.x;
      const ft=new V(hx+f[2]*Lg*.6,R.get(Fo).p.y+f[1]*Lg,f[0]*Lg);
      this.limb(Th,Ca,Fo,ft,kp?new V(kp[2],kp[1],kp[0]):new V(Math.sin(fr[1])*.8+sg*.12,.25,1));const Fq=EU(fr.length===4?fr:[fr[0],fr[1],0]);this.put(Fo,Fq);if(by['toe'+s]){if(fr.length===4){const d=new V(0,0,1).applyQuaternion(Fq),k=d.y<0?.65*Math.max(0,1-Math.max(0,f[1]-.12)*4):0;this.put(by['toe'+s],Fq.clone().slerp(EU([0,Math.atan2(d.x,d.z),0]),k))}else this.put(by['toe'+s],EU([fr[0]>0?fr[0]*.35:fr[0],fr[1],0]))}}
    // 親から順に 書きこむ（group の回転・位置は あとで つける）
    const g=this.group,sp=g.position.clone(),sq=g.quaternion.clone(),ss=g.scale.clone();g.position.set(0,0,0);g.quaternion.identity();g.scale.set(1,1,1);g.updateMatrixWorld(true);
    const pq=new Q();for(const b of this.order){const D=this.D.get(b);if(!D)continue;b.parent.updateWorldMatrix(true,false);b.parent.getWorldQuaternion(pq).invert();b.quaternion.copy(pq.multiply(D.clone().multiply(R.get(b).q)));
      if(b===by.hips)b.position.copy(b.parent.worldToLocal(hp.clone()));b.updateMatrixWorld(false)}
    g.position.copy(sp);g.quaternion.copy(sq);g.scale.copy(ss)}
}
