// 描画の土台：光・空・環境光をまとめる
import * as T from 'three';
import {U,Q,Post,tex,loadPack,setAniso,setRes} from './gfx.js';
import {World,sky} from './world.js';
export class Stage{
  constructor(cv,ql){this.ql=ql;this.q={...Q[ql]};setRes({low:1,mid:1,high:2,ultra:4}[ql]);const R=this.R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false});R.toneMapping=T.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.info.autoReset=false;setAniso(Math.min(8,R.capabilities.getMaxAnisotropy()));
    this.sc=new T.Scene();this.cam=new T.PerspectiveCamera(37.8,16/9,.08,320);this.post=new Post(R);U.uNoise.value=tex('noise.png');U.uMossD.value=tex('moss_d.webp',1);
    const s=this.sun=new T.DirectionalLight(0xffffff,3);s.castShadow=true;s.shadow.mapSize.set(this.q.shadow,this.q.shadow);const c=s.shadow.camera;c.left=c.bottom=-25;c.right=c.top=25;c.near=1;c.far=120;s.shadow.bias=-.0006;s.shadow.normalBias=.035;s.shadow.radius=2.2;this.sc.add(s,s.target);
    this.sky=sky();this.sc.add(this.sky);this.dir=new T.Vector3(-.72,.44,.52).normalize();const fl=this.fill=new T.DirectionalLight(0xa9bfe0,2.3);fl.position.set(.5,.8,-1);this.sc.add(fl,fl.target);this.mood(0);this.scale=1}
  async load(){const [e,c,w]=await Promise.all([loadPack('env'),loadPack('char'),loadPack('weapon')]);this.env=e;this.chars=c;this.weps=w;this.world=new World(this.sc,e,this.q,this.cam)}
  // k:0 雨の夕暮れ → 1 晴れ
  mood(k,n=this.nt||0){this.mk=k;this.nt=n;this.post.fin.uniforms.ex.value=1.38+.30*k;const s=this.sun;const col=new T.Color().setRGB(1.0,.83-.09*k,.62-.20*k),I=5.2+4.2*k;s.color.copy(col);s.intensity=I;U.uSun.value.copy(this.dir);U.uSunC.value.copy(col).multiplyScalar(I/Math.PI*1.0);this.sky.material.uniforms.clr.value=k;this.sky.material.uniforms.k.value=1+.55*k;const v=this.post.vol.uniforms;v.fogC.value.setRGB(.130+.07*k,.186-.02*k,.200-.07*k);v.den.value=.0135-.0105*k;this.post.comp.uniforms.den.value=.62-.3*k;U.uRain.value=Math.max(0,1-k*1.4);U.uWet.value=1-.12*k;const f=this.fill;f.color.set(n?0x7f9fe0:0xa9bfe0);f.intensity=n?1.5:2.3;if(n&&k<1){// 月夜。k が進むと、夜が明ける
    const w=1-k*k*(3-2*k),C=(r,g,b)=>new T.Color().setRGB(r,g,b),mx=(a,b)=>a+(b-a)*w,sk=this.sky.material.uniforms.k,ex=this.post.fin.uniforms.ex;s.color.lerp(C(.62,.76,1),w);s.intensity=mx(s.intensity,3.4);U.uSunC.value.lerp(C(.62,.76,1).multiplyScalar(.95),w);sk.value=mx(sk.value,.34);v.fogC.value.lerp(C(.045,.070,.105),w);v.den.value=mx(v.den.value,.009);U.uRain.value=mx(U.uRain.value,.55);ex.value=mx(ex.value,1.62)}
    if(n&&k>0){// 夜明け：夕日の金とちがう、うす紅の光と 藍の影、朝もや
      const w=k*k*(3-2*k),C=(r,g,b)=>new T.Color().setRGB(r,g,b);s.color.lerp(C(1,.60,.47),w);U.uSunC.value.lerp(C(1,.60,.47).multiplyScalar(I*.8/Math.PI),w);s.intensity*=1-.2*w;f.color.lerp(C(.42,.52,1),w);f.intensity+=1.1*w;v.fogC.value.lerp(C(.185,.165,.235),w);v.den.value+=.0045*w}}
  envMap(){const pm=new T.PMREMGenerator(this.R);const sc=new T.Scene();const s=this.sky.clone();s.material=this.sky.material.clone();s.material.uniforms={...this.sky.material.uniforms,k:{value:this.sky.material.uniforms.k.value}};sc.add(s);
    // 森と地面の暗さも環境光に入れる
    const g=new T.Mesh(new T.CylinderGeometry(60,60,34,32,1,true),new T.MeshBasicMaterial({color:new T.Color(.035,.045,.035),side:T.BackSide,transparent:true,opacity:.62}));g.position.y=3;sc.add(g);const t=pm.fromScene(sc,.02,.1,200);pm.dispose();g.geometry.dispose();g.material.dispose();s.material.dispose();if(this.envT)this.envT.dispose();this.envT=t;this.sc.environment=t.texture;this.sc.environmentIntensity=1.2}
  size(w,h,dpr){const k=this.q.px*this.scale*Math.min(dpr,this.ql==='ultra'?2:1.25);const W=Math.max(2,Math.round(w*k)),H=Math.max(2,Math.round(h*k));this.R.setPixelRatio(1);this.R.setSize(W,H,false);this.post.size(W,H,this.q);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.vw=w;this.vh=h;this.dpr=dpr}
  render(dt,focus){const s=this.sun,f=focus,tx=50/this.q.shadow;const t=new T.Vector3();this.cam.getWorldDirection(t);t.y=0;t.normalize();const c=new T.Vector3(f.x+t.x*11,f.y,f.z+t.z*11);
    // 影の揺れ止め：1目もりずつ動かす
    const z=this.dir,x=new T.Vector3(0,1,0).cross(z).normalize(),y=new T.Vector3().crossVectors(z,x);const a=Math.round(c.dot(x)/tx)*tx,b=Math.round(c.dot(y)/tx)*tx,d=c.dot(z);c.set(0,0,0).addScaledVector(x,a).addScaledVector(y,b).addScaledVector(z,d);s.target.position.copy(c);s.position.copy(c).addScaledVector(z,60);
    this.world.update(dt,focus,this.post.vol.uniforms.lp.value);this.R.info.reset();this.fc=(this.fc||0)+1;this.R.shadowMap.autoUpdate=false;this.R.shadowMap.needsUpdate=this.ql==='high'||this.ql==='ultra'||this.fc%2===1||this.scale<.75&&this.fc%2===1;this.post.render(this.sc,this.cam,s,dt)}
}
