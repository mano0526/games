/* Tripo のモデルが来るまでの 仮の体。骨の名前は Mixamo と同じ。T字の形で組む。 */
import*as T from'three';
const V=T.Vector3;
const grad=(()=>{const t=new T.DataTexture(new Uint8Array([110,190,255]),3,1,T.RedFormat);t.needsUpdate=true;return t})();
const OUT=new T.MeshBasicMaterial({color:0x17131c,side:T.BackSide});
OUT.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*.011;')};
export function makeBody(kind,alt){const tiger=kind==='tora',root=new T.Group(),B={},M={};
  const bone=(n,par,x,y,z)=>{const b=new T.Bone();b.name='mixamorig'+n;const p=par?B[par]:root;const w=new V(x,y,z);b.userData.w=w;b.position.copy(par?w.clone().sub(B[par].userData.w):w);p.add(b);B[n]=b};
  const k=tiger?1.12:1,sw=tiger?.24:.2;
  bone('Hips',0,0,.98,0);bone('Spine','Hips',0,1.08,0);bone('Spine1','Spine',0,1.2,0);bone('Spine2','Spine1',0,1.33,0);bone('Neck','Spine2',0,1.5,tiger?.05:0);bone('Head','Neck',0,1.58,tiger?.08:.02);
  for(const[s,g]of[['Left',1],['Right',-1]]){bone(s+'Shoulder','Spine2',g*.06,1.45,0);bone(s+'Arm',s+'Shoulder',g*sw,1.44,0);bone(s+'ForeArm',s+'Arm',g*(sw+.29*k),1.44,0);bone(s+'Hand',s+'ForeArm',g*(sw+.56*k),1.44,0);
    bone(s+'UpLeg','Hips',g*.1,.93,0);bone(s+'Leg',s+'UpLeg',g*.105,.5,.01);bone(s+'Foot',s+'Leg',g*.11,.09,-.02);bone(s+'ToeBase',s+'Foot',g*.11,.03,.11)}
  const mat=c=>M[c]??=new T.MeshToonMaterial({color:c,gradientMap:grad});
  const add=(b,geo,c,x,y,z,rx=0,ry=0,rz=0,line=1,sc)=>{const m=new T.Mesh(geo,mat(c)),w=B[b].userData.w;m.position.set(x-w.x,y-w.y,z-w.z);m.rotation.set(rx,ry,rz);if(sc)m.scale.set(...sc);m.castShadow=true;B[b].add(m);if(line){const o=new T.Mesh(geo,OUT);o.userData.line=1;m.add(o)}return m};
  const cone=(b,a,z,r0,r1,c)=>{ // 太さの変わる手足
    const A=new V(...a),Z=new V(...z),L=A.distanceTo(Z),pts=[];for(let i=0;i<=5;i++){const t=i/5*Math.PI/2;pts.push(new T.Vector2(Math.sin(t)*r0,-Math.cos(t)*r0))}for(let i=0;i<=5;i++){const t=i/5*Math.PI/2;pts.push(new T.Vector2(Math.cos(t)*r1,L+Math.sin(t)*r1))}
    const m=add(b,new T.LatheGeometry(pts,14),c,...a);m.quaternion.setFromUnitVectors(new V(0,1,0),Z.sub(A).normalize());return m};
  const S=(r)=>new T.SphereGeometry(r,18,14);
  if(!tiger){const gi=alt?0x33507c:0xf3efe4,sk=0xd99a6c,bl=0x1f1b20,hair=alt?0x6b3b20:0x201a1c,red=alt?0xe8b23a:0xc9302c;
    add('Hips',S(.17),gi,0,.98,0,0,0,0,1,[1.02,.85,.8]);add('Spine1',S(.17),gi,0,1.17,0,0,0,0,1,[1,1,.78]);add('Spine2',S(.2),gi,0,1.35,0,0,0,0,1,[1.12,.95,.78]);
    add('Spine2',new T.ConeGeometry(.085,.26,3),sk,0,1.37,.115,Math.PI-.18,0,0,0,[1,1,.5]);
    add('Spine',new T.CylinderGeometry(.172,.176,.06,20),bl,0,1.065,0,0,0,0,1,[1,1,.82]);add('Spine',new T.BoxGeometry(.04,.24,.02),bl,.03,.95,.16,.1,0,.15);add('Spine',new T.BoxGeometry(.04,.2,.02),bl,-.03,.96,.165,.1,0,-.2);
    cone('Neck',[0,1.46,0],[0,1.58,.01],.06,.055,sk);
    add('Head',S(.108),sk,0,1.68,.02,0,0,0,1,[.92,1.12,1]);add('Head',S(.114),hair,0,1.725,-.005,-.25,0,0,1,[.98,.9,1.02]);
    for(let i=0;i<7;i++){const a=-1.2+i*.4;add('Head',new T.ConeGeometry(.045,.15,6),hair,Math.sin(a)*.075,1.8-Math.abs(a)*.02,-.02+Math.cos(a)*.05,.5,0,-a*.8)}
    add('Head',new T.CylinderGeometry(.112,.112,.03,20),red,0,1.725,.018,-.08,0,0,0);cone('Head',[0,1.72,-.1],[.05,1.6,-.24],.018,.012,red);cone('Head',[0,1.72,-.1],[-.04,1.56,-.22],.018,.012,red);
    for(const g of[1,-1]){add('Head',S(.017),0xffffff,g*.038,1.685,.117,0,0,0,0,[1.2,.8,.5]);add('Head',S(.01),0x17131c,g*.035,1.684,.126,0,0,0,0);add('Head',new T.BoxGeometry(.05,.013,.014),hair,g*.04,1.708,.12,0,0,g*.28,0)}
    add('Head',S(.016),sk,0,1.66,.13,0,0,0,0);
    for(const[s,g]of[['Left',1],['Right',-1]]){const x=v=>g*v;cone(s+'Arm',[x(.19),1.44,0],[x(.45),1.44,0],.088,.075,gi);cone(s+'ForeArm',[x(.48),1.44,0],[x(.72),1.44,0],.052,.04,sk);add(s+'ForeArm',new T.CylinderGeometry(.052,.052,.06,14),red,x(.7),1.44,0,0,0,Math.PI/2,0);
      add(s+'Hand',S(.062),sk,x(.82),1.44,.01,0,0,0,1,[1.05,.9,.95]);cone(s+'UpLeg',[x(.1),.9,0],[x(.105),.52,.01],.115,.085,gi);cone(s+'Leg',[x(.105),.5,.01],[x(.108),.2,0],.084,.09,gi);cone(s+'Leg',[x(.108),.2,0],[x(.11),.09,-.01],.045,.04,sk);
      cone(s+'Foot',[x(.11),.045,-.04],[x(.115),.04,.13],.044,.04,sk)}
  }else{const or=alt?0xe9e6e0:0xe8872b,wh=0xf6ead2,st=0x2a1c18,pt=alt?0x7a2a55:0x2d5a66,gold=0xe7b84a;
    add('Hips',S(.19),pt,0,.98,0,0,0,0,1,[1.05,.85,.9]);add('Spine1',S(.2),or,0,1.19,.01,0,0,0,1,[1.05,1,.86]);add('Spine2',S(.25),or,0,1.36,0,0,0,0,1,[1.18,.92,.86]);add('Spine2',S(.19),wh,0,1.31,.09,0,0,0,0,[.95,1.05,.75]);
    add('Spine',new T.CylinderGeometry(.196,.2,.07,20),gold,0,1.05,0,0,0,0,1,[1,1,.9]);
    for(let i=0;i<3;i++)for(const g of[1,-1])add('Spine2',new T.ConeGeometry(.022,.2,5),st,g*.2,1.44-i*.09,-.13,1.4,g*.6,g*1.2,0);
    cone('Neck',[0,1.46,.02],[0,1.6,.07],.11,.1,or);const hy=1.71,hz=.09;
    add('Head',S(.155),or,0,hy,hz,0,0,0,1,[1.08,.98,.98]);add('Head',S(.075),wh,0,hy-.045,hz+.135,0,0,0,1,[1.25,.85,1]);add('Head',S(.026),st,0,hy-.005,hz+.21,0,0,0,0,[1.4,.8,.8]);add('Head',new T.BoxGeometry(.09,.012,.02),st,0,hy-.075,hz+.196,0,0,0,0);
    for(const g of[1,-1]){add('Head',S(.055),or,g*.115,hy+.125,hz-.02,0,0,0,1,[1,1,.5]);add('Head',S(.034),st,g*.115,hy+.125,hz+.012,0,0,0,0,[1,1,.4]);add('Head',S(.05),wh,g*.13,hy-.055,hz+.06,0,0,0,0,[.9,.9,1]);
      add('Head',S(.03),0xfff3b0,g*.062,hy+.03,hz+.137,0,0,0,0,[1.2,.75,.5]);add('Head',S(.013),st,g*.056,hy+.03,hz+.152,0,0,0,0,[.8,1.3,.6]);add('Head',new T.BoxGeometry(.07,.017,.02),st,g*.066,hy+.062,hz+.142,0,0,g*.35,0);
      add('Head',new T.ConeGeometry(.014,.045,6),0xffffff,g*.04,hy-.095,hz+.19,Math.PI,0,0,0);
      for(let i=0;i<2;i++)add('Head',new T.ConeGeometry(.013,.09,4),st,g*.155,hy+.02-i*.045,hz+.03,0,0,g*1.5,0)}
    for(let i=-1;i<2;i++)add('Head',new T.ConeGeometry(.015,.09,4),st,i*.035,hy+.125,hz+.09,.9,0,-i*.2,0);
    for(const[s,g]of[['Left',1],['Right',-1]]){const x=v=>g*v,e=.24+.325,h=.24+.627;cone(s+'Arm',[x(.22),1.44,0],[x(e),1.44,0],.11,.078,or);cone(s+'ForeArm',[x(e),1.44,0],[x(h-.02),1.44,0],.08,.075,or);
      for(let i=0;i<3;i++)add(s+(i<2?'ForeArm':'Arm'),new T.TorusGeometry(i<2?.08:.098,.012,5,14,4),st,x(i<2?e+.09+i*.1:.36),1.44,0,.6,Math.PI/2,0,0);
      add(s+'Hand',S(.095),wh,x(h+.05),1.44,.0,0,0,0,1,[1.1,.8,1]);for(let i=-1;i<2;i++)add(s+'Hand',new T.ConeGeometry(.017,.085,6),0xfffbe8,x(h+.15),1.43,i*.05,0,0,-g*Math.PI/2);
      cone(s+'UpLeg',[x(.11),.9,0],[x(.11),.52,.01],.14,.105,pt);cone(s+'Leg',[x(.11),.5,.01],[x(.11),.3,0],.105,.1,pt);cone(s+'Leg',[x(.11),.28,0],[x(.11),.1,-.01],.075,.062,or);
      cone(s+'Foot',[x(.11),.06,-.04],[x(.12),.055,.16],.06,.066,or);for(let i=-1;i<2;i++)add(s+'Foot',new T.ConeGeometry(.013,.05,5),0xfffbe8,x(.12)+i*.035,.035,.24,Math.PI/2,0,0,0)}
    let par='Hips',p=[0,.98,-.16];for(let i=0;i<6;i++){const n=[0,.98-.06*i+i*i*.018,-.25-i*.09];bone('Tail'+i,par,...p);cone('Tail'+i,p,n,.04-i*.002,.038-i*.002,i%2?st:or);par='Tail'+i;p=n}
    root.userData.tail=[0,1,2,3,4,5].map(i=>B['Tail'+i])}
  return root}
