/* 仕上げ：明るい所の にじみ・色の調整・画面のふちを少し暗く。重い端末では 使わない（on=false） */
import*as T from'three';import{EffectComposer}from'three/examples/jsm/postprocessing/EffectComposer.js';import{RenderPass}from'three/examples/jsm/postprocessing/RenderPass.js';import{UnrealBloomPass}from'three/examples/jsm/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/examples/jsm/postprocessing/OutputPass.js';import{ShaderPass}from'three/examples/jsm/postprocessing/ShaderPass.js';
export class Post{constructor(gl,sc,cam,on){this.gl=gl;this.sc=sc;this.cam=cam;this.on=on;if(!on)return;
  const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});this.c=new EffectComposer(gl,rt);this.c.addPass(new RenderPass(sc,cam));this.b=new UnrealBloomPass(new T.Vector2(4,4),.16,.55,1.15);this.c.addPass(this.b);this.c.addPass(new OutputPass());
  // 影を すこし青く、明るい所を あたたかく、くっきり
  this.g=new ShaderPass({uniforms:{tDiffuse:{value:null},px:{value:new T.Vector2()},sk:{value:new T.Vector4(.5,.5,0,0)},as:{value:1.78},mb:{value:[new T.Vector4(),new T.Vector4()]}},vertexShader:'varying vec2 v0;void main(){v0=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 px;uniform vec4 sk;uniform float as;uniform vec4 mb[2];varying vec2 v0;void main(){vec2 v=v0;vec3 c;if(sk.w>0.){vec2 d=(v-sk.xy)*vec2(as,1.);float r=length(d),k=exp(-pow((r-sk.z)/.055,2.))*sk.w;vec2 o=d/(r+.001)*k/vec2(as,1.);v-=o;c=vec3(texture2D(tDiffuse,v-o*.35).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v+o*.35).b);}else c=texture2D(tDiffuse,v).rgb;
    /* 打つ手足の まわりだけ 動く向きに 流す（mb＝画面の位置と 1コマに動いた量） */
    for(int i=0;i<2;i++){vec2 e=mb[i].zw;float L=length(e*vec2(as,1.));if(L<.012)continue;vec2 A=vec2(as,1.),pa=(v-mb[i].xy)*A,ba=-e*A;float w=smoothstep(.11,.02,length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)));if(w<=.01)continue;vec2 o=e*min(1.,.05/L)*w;vec3 s=vec3(0.);for(int k=0;k<8;k++)s+=texture2D(tDiffuse,v+o*(float(k)/7.-.5)).rgb;c=mix(c,s/8.,w*.8);}
    vec3 n=texture2D(tDiffuse,v+vec2(px.x,0.)).rgb+texture2D(tDiffuse,v-vec2(px.x,0.)).rgb+texture2D(tDiffuse,v+vec2(0.,px.y)).rgb+texture2D(tDiffuse,v-vec2(0.,px.y)).rgb;c=max(vec3(0.),c+clamp(c-n*.25,-.06,.06)*.35);
    float l=dot(c,vec3(.3,.59,.11));c=mix(c,c*c*(3.-2.*c),.42);l=dot(c,vec3(.3,.59,.11));c=max(vec3(0.),mix(vec3(l),c,1.22));c+=mix(vec3(-.006,.0,.016),vec3(.012,.004,-.008),smoothstep(.1,.8,l));vec2 q=v-.5;c*=1.-dot(q,q)*.42;gl_FragColor=vec4(c,1.);}`});this.c.addPass(this.g)}
  /* 衝撃波：当たった所から 空気の ゆがみが 広がる（x,y は画面の 0〜1） */
  shock(x,y,p){this.s={x,y,p,t:0}}
  blur(i,x,y,dx,dy){if(this.g)this.g.uniforms.mb.value[i].set(x,y,dx,dy)}
  tick(dt){if(!this.g||!this.s)return;const s=this.s;s.t+=dt;const k=s.t/.26,u=this.g.uniforms.sk.value;if(k>=1){this.s=null;u.set(0,0,0,0);return}u.set(s.x,s.y,.03+(1-(1-k)**2)*(.18+.3*s.p),s.p*.034*(1-k))}
  size(w,h,pr){if(!this.on)return;this.g.uniforms.as.value=w/h;this.c.setPixelRatio(pr);this.c.setSize(w,h);this.g.uniforms.px.value.set(1/(w*pr),1/(h*pr))}
  render(){this.on?this.c.render():this.gl.render(this.sc,this.cam)}}
