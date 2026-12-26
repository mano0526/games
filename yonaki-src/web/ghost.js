// 開業の 日：まだ 置いていない 道具が、置く 場所に うすく 見える（どこに 何が 入るか、言葉なしで わかる）
import {T} from './gfx.js';import * as G from './glsl.js';import {GEAR} from './sim.js';
const FS=`layout(location=0) out vec4 o0;in vec3 vP,vN,vL;in vec2 vUv;`+G.COMMON+G.DTEST+`uniform vec4 uGh;
void main(){if(fragZ()>sceneZ()+.004)discard;vec3 V=normalize(cameraPosition-vP);float nv=abs(dot(normalize(vN),V));float r=pow(1.-nv,2.2),p=.5+.5*sin(uT*3.2);float l=smoothstep(.75,1.,sin(vP.y*70.-uT*2.4));vec3 c=vec3(1.,.62,.22);float k=uGh.x*(.72+.28*p);o0=vec4(c*k*(r*1.1+.055+l*.05),k*(.05+r*.18));}`;
const NM={pot0:['up_pot0'],jar:['up_jar'],bw:['up_bw0','up_bw1']};
export class Ghost{
 constructor(g,kit,hole){this.L={};for(const q of GEAR){const m=g.shader({},{...g.D,uGh:{value:new T.Vector4(.6)}},{fs:FS,m:{transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}}),o=new T.Group();o.visible=false;
  const add=(s,M)=>{const e=new T.Mesh(s.geometry,m);e.matrixAutoUpdate=false;e.matrix.copy(M);e.userData.cast=false;o.add(e)};
  if(q.k==='zaru')for(const i of[0,1]){const t=kit.tb[i],p=t.position.clone(),r=t.quaternion.clone();t.position.copy(hole(i));if(t.b)t.quaternion.copy(t.b);t.updateMatrixWorld(true);t.traverse(s=>{let n=s;while(n&&n!==t.nd)n=n.parent;if(s.isMesh&&!n)add(s,s.matrixWorld)});t.position.copy(p);t.quaternion.copy(r)}
  else for(const n of NM[q.k]||[])for(const s of g.part[n]||[]){s.updateWorldMatrix(true,false);add(s,s.matrixWorld)}
  g.tr.add(o);this.L[q.k]={o,m,a:0}}}
 // on＝開業の 支度中か、kit＝もう 置いた物、aim＝いま ねらっている 道具
 tick(dt,on,kit,aim){for(const k in this.L){const q=this.L[k],w=on&&kit[k]==null?(aim===k?1.25:.5):0;q.a+=(w-q.a)*(1-Math.exp(-dt*9));q.o.visible=w>0;q.m.uniforms.uGh.value.x=q.a}}
}
