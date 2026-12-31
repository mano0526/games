// 1台ぶんの 見た目： 車体・タイヤ・グライダー・乗っている人（骨と 手足の計算）
import{T,U,patch,ATM,Q}from'./gfx.js';
import{loadM,lightU,charMat,kartMatC,lineMat,faceTex}from'./model.js';
import{CHARS,KARTS,TIRES,GLIDERS,unP,hex}from'./sim.js';
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),q=()=>new T.Quaternion(),E=new T.Euler(),cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t;
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1),A=v(),B=v(),C=v(),D=v(),F_=v(),q1=q(),q2=q();
export const PAINT={hayate:['#d3201c','#f4efe4'],momo:['#ff86b4','#fff2d8'],gantetsu:['#8f6a2c','#3a2417'],luna:['#4a2a9c','#ffcf4a'],bolt:['#f3bd12','#22242c'],mint:['#17a987','#f4fbf4'],zack:['#1c47b8','#e23c28'],koko:['#f07a18','#6a3d1c'],suzu:['#c93028','#fbf3e2'],popo:['#45aee8','#ffffff'],rize:['#e4e2ee','#2f56b8'],gou:['#2f8a3e','#f2c14a']};
export async function loadRig(c,parts){const[b,t,g]=unP(parts);return Promise.all([loadM(CHARS[c].id),loadM('k_'+KARTS[b].id),loadM('t_'+TIRES[t].id),loadM('g_'+GLIDERS[g].id)]);}
let BLOB;
const blobM=()=>BLOB||(BLOB=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,blending:T.MultiplyBlending,premultipliedAlpha:true,vertexShader:'attribute float aK;varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){vec2 p=abs(v);float d=length(max(p-vec2(.38,.52),0.)/vec2(.62,.48));float a=.72*pow(1.-smoothstep(0.,1.,d),1.5);gl_FragColor=vec4(vec3(1.-a),1.);}'}));
export class Rig{
  constructor(ch,parts,M,env){this.ch=ch;this.parts=parts;const id=CHARS[ch].id;[this.mc,this.mk,this.mt,this.mg]=M;const u=this.u=lightU();const pc=PAINT[id]||[CHARS[ch].col,CHARS[ch].acc2];u.kC1.value.set(pc[0]);u.kC2.value.set(pc[1]);
    this.root=new T.Group();this.body=new T.Group();this.root.add(this.body);this.K=kartMatC(u,env);const mesh=(h,k)=>{const g=h.g[k],m=new T.Mesh(g[0],this.K);m.userData.g=g;m.castShadow=m.receiveShadow=true;this.lod.push(m);return m;};this.lod=[];
    this.bd=mesh(this.mk,'body');this.body.add(this.bd);const x=this.mk;this.st=new T.Group();this.st.position.set(...x.st);this.st.rotation.x=.62;this.sw=mesh(this.mk,'steer');this.st.add(this.sw);this.body.add(this.st);
    this.w=[];const w=x.w;for(let i=0;i<4;i++){const f=i<2,s=i%2?1:-1,r=f?w[4]:w[5];const g=new T.Group();g.position.set(s*(f?w[0]:w[2]),r,f?w[1]:w[3]);const m=mesh(this.mt,'tire');const wd=(f?.19:.235)/.36;m.scale.set(s*wd*.62,r,r);if(s<0)m.scale.set(wd*.62,r,r),m.rotation.y=Math.PI;const sp=new T.Group();sp.add(m);g.add(sp);this.root.add(g);this.w.push({g,sp,r,f,y0:r,a:0});}
    this.gl=mesh(this.mg,'gl');this.gl.visible=false;this.body.add(this.gl);this.glK=0;
    this.face=faceTex(id);this.C=charMat(u,this.face[0],env);const h=this.mc;const bs=this.bs=h.b.map(b=>{const o=new T.Bone();o.name=b[0];return o;});this.bi={};h.b.forEach((b,i)=>{this.bi[b[0]]=i;const p=b[1]>=0?h.b[b[1]][2]:[0,0,0];bs[i].position.set(b[2][0]-p[0],b[2][1]-p[1],b[2][2]-p[2]);if(b[1]>=0)bs[b[1]].add(bs[i]);});
    this.R=h.b.map(b=>v(...b[2]));this.off=bs.map(b=>b.position.clone());this.par=h.b.map(b=>b[1]);this.qm=bs.map(()=>q());this.pm=bs.map(()=>v());
    this.rd=new T.Group();this.body.add(this.rd);const sk=this.sk=new T.SkinnedMesh(h.g.c[0],this.C);sk.userData.g=h.g.c;sk.frustumCulled=false;sk.castShadow=sk.receiveShadow=true;sk.add(bs[0]);sk.updateMatrixWorld(true);this.skel=new T.Skeleton(bs);sk.bind(this.skel,new T.Matrix4());this.rd.add(sk);this.lod.push(sk);
    this.L=lineMat(u);const ol=this.ol=new T.SkinnedMesh(h.g.c[0],this.L);ol.frustumCulled=false;ol.bind(this.skel,new T.Matrix4());this.rd.add(ol);
    this.rd.scale.setScalar(h.s);const seat=this.mk.seat;this.seat=v(...seat);this.hip=this.R[0].clone();this.sc=h.s;
    const g=new T.PlaneGeometry(2.5,3.5);g.rotateX(-Math.PI/2);this.blob=new T.Mesh(g,blobM());this.blob.renderOrder=40;this.blob.position.y=.02;this.root.add(this.blob);
    this.s={st:0,le:0,by:0,byv:0,pi:0,ro:0,t:Math.random()*9,bl:2+Math.random()*3,ex:0,exT:0,hd:0,thr:0,look:0,joy:0,dy:(h.dy||[]).map(()=>[0,0,0,0]),px:0,pv:0,wy:0};this.dyi=(h.dy||[]).map(n=>this.bi[n]);}
  setEx(e,t){this.s.ex=e;this.s.exT=t;}
  // 骨の 向きを 決めて 位置を 出す（モデルの 座標）
  put(i,qq){const p=this.par[i];this.qm[i].copy(qq);if(p>=0)this.pm[i].copy(this.off[i]).applyQuaternion(this.qm[p]).add(this.pm[p]);else this.pm[i].copy(this.hp);}
  rel(i,qq){const p=this.par[i];q2.copy(p>=0?this.qm[p]:q1.identity()).multiply(qq);this.put(i,q2);}
  // 2本の骨を 目標へ（pole＝ひじ・ひざの 向く方）
  ik(a,b,c,tg,pole){const pa=this.pm[a].copy(this.off[a]).applyQuaternion(this.qm[this.par[a]]).add(this.pm[this.par[a]]);let l1=this.off[b].length(),l2=this.off[c].length();const d=A.copy(tg).sub(pa);let L=d.length();const sx=cl(L/(l1+l2)*1.03,1,this.mc.fit?1.1:1.42);l1*=sx;l2*=sx;const m=l1+l2-.002;if(L>m){d.multiplyScalar(m/L);L=m;}if(L<.06)L=.06;d.normalize();const co=cl((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),h=l1*Math.sqrt(1-co*co);const pl=B.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();const el=C.copy(pa).addScaledVector(d,l1*co).addScaledVector(pl,h);
    q2.setFromUnitVectors(D.copy(this.off[b]).normalize(),B.copy(el).sub(pa).normalize());this.qm[a].copy(q2);this.pm[b].copy(el);const e2=F_.copy(pa).addScaledVector(d,L).sub(el).normalize();q2.setFromUnitVectors(D.copy(this.off[c]).normalize(),e2);this.qm[b].copy(q2);this.pm[c].copy(this.off[c]).multiplyScalar(sx).applyQuaternion(q2).add(el);this.qm[c].copy(q2);}
  flush(){for(let i=0;i<this.bs.length;i++){const p=this.par[i];if(p>=0){q1.copy(this.qm[p]).invert();this.bs[i].quaternion.copy(q1).multiply(this.qm[i]);this.bs[i].position.copy(this.pm[i]).sub(this.pm[p]).applyQuaternion(q1);}else{this.bs[i].quaternion.copy(this.qm[i]);this.bs[i].position.copy(this.pm[i]);}}}
  // o: {st ハンドル, sp 速さ, dr ドリフト向き, bo 加速中, tr 宙返り（種類,0〜1）, hit 回転, air, win 1|2, thr 投げ 0〜1, look 後ろ, hold, yr 回る速さ, ac 前後の加速, brake}
  pose(o,dt){const s=this.s,k=1-Math.exp(-dt*11),bi=this.bi;s.t+=dt;s.st=mix(s.st,o.st||0,k);s.hd=mix(s.hd,(o.st||0)*.5-(o.dr||0)*.28,1-Math.exp(-dt*7));s.le=mix(s.le,o.lean||0,k);s.look=mix(s.look,o.look?1:0,k);s.joy=mix(s.joy,o.win||0,1-Math.exp(-dt*6));
    s.bl-=dt;if(s.bl<0)s.bl=1.6+Math.random()*3.5;s.exT-=dt;let ex=s.exT>0?s.ex:0;if(o.hit)ex=2;else if(o.win===1)ex=1;else if(o.win===2)ex=5;else if(ex===0&&(o.bo||o.dr))ex=4;if((ex===0||ex===4)&&s.bl<.11)ex=3;this.C.userData.sh?this.C.userData.sh.uniforms.tF.value=this.face[ex]:0;this.curEx=ex;
    const wob=Math.sin(s.t*2.1)*.012;// 座る所
    const S=this.sc;let up=0;const tr=o.tr?o.tr[1]:0,tk=o.tr?o.tr[0]:0,tw=tr>0?Math.sin(Math.min(1,tr*1.6)*Math.PI):0;up=tw*.16+(s.joy>.5?.02:0);const ft=this.mc.fit||[0,0,0,0];/* 体つき： 腰を 上げる・手を 外へ・手前へ・上へ */this.hp=v(0,this.seat.y/S+up+ft[0],this.seat.z/S);
    const lean=s.le,pit=.10+(o.bo?-.16:0)+cl((o.ac||0)*-.004,-.10,.12)+(o.brake?.12:0)-tw*.2;E.set(pit*.35,0,-lean*.10);this.put(0,q2.setFromEuler(E));E.set(pit*.65+wob,s.st*-.10-s.look*.35,-lean*.22);this.rel(bi.chest,q1.setFromEuler(E).clone());
    E.set(-pit*.9+(o.air?-.12:0)+(o.hit?Math.sin(s.t*17)*.12:0),-s.hd*.75-s.look*1.05,lean*.20+(o.hit?Math.sin(s.t*21)*.16:0)+wob+(s.joy>.5&&o.win===1?Math.sin(s.t*7)*.09:0));this.rel(bi.head,q1.setFromEuler(E).clone());
    // 手： ハンドルの わ
    const wa=-s.st*(this.mc.fit?.5:.95),cs=this.st.position;for(const[n,sg]of[['L',1],['R',-1]]){const a=(sg>0?-.12:Math.PI+.12)+wa,r=.135+ft[1];const p=v(Math.cos(a)*r,Math.sin(a)*r,0).applyAxisAngle(X,.62).add(cs);p.y+=.02+ft[3];p.z-=.055+ft[2];p.divideScalar(S);let pole=v(sg*.9,-.75,-.2);
      const thr=o.thr||0;if(sg<0&&thr>0){const e=thr<.35?thr/.35:1-(thr-.35)/.65;const c=v(-.30,1.02/S,-.42).lerp(v(-.16,.98/S,.32),cl((thr-.3)*3.2,0,1));p.lerp(c,cl(e*1.6,0,1));}
      if(tw>0){const c=[v(sg*.42,1.25,-.15),v(sg*.46,.98,-.45),sg<0?v(-.36,1.32,.02):p.clone(),v(sg*.30,1.42,-.1)][tk%4];c.z+=this.hp.z;c.y+=up;p.lerp(c,cl(tw*1.6,0,1));}
      if(o.win===1){const b=Math.sin(s.t*7+(sg>0?0:1))*.05;const c=sg<0||o.win2?v(sg*(.32+ft[1]*3.2),1.34+b-ft[1]*1.2,this.hp.z+.02+ft[1]):v(.20,.70,this.hp.z+.16);p.lerp(c,cl(s.joy,0,1));}else if(o.win===2){p.lerp(v(sg*.12,.70,this.hp.z+.30),cl(s.joy-1,0,1));}
      this.ik(bi['ua'+n],bi['fa'+n],bi['ha'+n],p,pole);if(tw<.2&&!(thr>0&&sg<0)&&!(o.win)){q1.setFromAxisAngle(X,-.25);this.qm[bi['ha'+n]].premultiply(q1);}}
    for(const[n,sg]of[['L',1],['R',-1]]){const kick=tw*(tk%4===1?.35:.1);const p=v(sg*.12,(.30-kick*-.8)/S,(this.seat.z+.56+kick*.2)/S);if(this.mc.fit)p.set(sg*.095,this.hp.y-.32+kick*.5,this.hp.z+.20+kick*.4);this.ik(bi['th'+n],bi['sh'+n],bi['ft'+n],p,v(sg*.25,1,.15));q1.setFromAxisAngle(X,-.35);this.qm[bi['ft'+n]].copy(q1);}
    // ゆれ物（耳・えりまき・帽子）
    const wind=cl((o.sp||0)/34,0,1.3);for(let i=0;i<this.dyi.length;i++){const b=this.dyi[i],y=s.dy[i],nm=this.mc.dy[i],e=nm.startsWith('er'),sc=nm.startsWith('sc');const tx=(e?-.42:sc?.52:-.16)*wind+Math.sin(s.t*(9+wind*7)-i*1.1)*(.05+.10*wind)*(sc?1.4:.6)-(o.vy||0)*.02+(s.joy>.4?Math.sin(s.t*8)*.12:0),tz=cl((o.yr||0)*.18,-.5,.5)*(sc?-1:1)+Math.sin(s.t*6.3+i*1.7)*.05*wind;
      const K=70,DM=9;y[2]+=((tx-y[0])*K-y[2]*DM)*dt;y[3]+=((tz-y[1])*K-y[3]*DM)*dt;y[0]+=y[2]*dt;y[1]+=y[3]*dt;y[0]=cl(y[0],-1.1,1.1);y[1]=cl(y[1],-.8,.8);E.set(sc?-y[0]*.62:y[0],0,y[1]);this.rel(b,q1.setFromEuler(E).clone());}
    for(let i=0;i<this.bs.length;i++)if(!this._set)this._set=1;
    this.rd.position.set(0,0,0);this.flush();}
  // 車体の ゆれ・タイヤ
  car(o,dt){const s=this.s;s.wy=o.steer||0;const sp=o.sp||0;for(const w of this.w){w.a+=sp/w.r*dt*(o.burn?3:1);w.sp.rotation.x=w.a;w.g.rotation.y=w.f?-s.st*.42*(o.dr?-1:1):0;w.g.position.y=w.y0+(o.air?-.07:cl((Math.random()-.5)*.02*Math.min(1,sp/20)*(o.rough?3:1),-.05,.05));}
    this.st.rotation.z=0;this.sw.rotation.z=-s.st*.95;const k=120,d=13;const ty=o.air?.07:0;s.byv+=((ty-s.by)*k-s.byv*d)*dt;s.by+=s.byv*dt;s.by=cl(s.by,-.14,.16);this.body.position.y=s.by+(sp>1?Math.sin(s.t*38)*.0025:Math.sin(s.t*52)*.0018)+(o.rough&&sp>4?Math.sin(s.t*47)*.012:0);
    const kk=1-Math.exp(-dt*9);s.pi=mix(s.pi,cl(-(o.ac||0)*.0035,-.07,.06)+(o.bo?-.05:0),kk);s.ro=mix(s.ro,cl(-(o.yr||0)*.045*Math.min(1,sp/20),-.10,.10),kk);this.body.rotation.set(s.pi,0,s.ro);
    this.glK=mix(this.glK,o.gl?1:0,1-Math.exp(-dt*12));this.gl.visible=this.glK>.03;if(this.gl.visible){const e=this.glK;this.gl.scale.set(e,mix(.6,1,e),e);this.gl.rotation.z=s.ro*1.5+Math.sin(s.t*2.3)*.03;}}
  lodTo(l,line){if(this._l!==l){this._l=l;for(const m of this.lod)m.geometry=m.userData.g[Math.min(l,m.userData.g.length-1)];}this.ol.visible=line&&!l;}
  dispose(){this.root.removeFromParent();this.K.dispose();this.C.dispose();this.L.dispose();this.skel.dispose();}
}
