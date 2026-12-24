/* 仕上げ：明るい所の にじみ・色の調整・画面のふちを少し暗く。重い端末では 使わない（on=false） */
import*as T from'three';import{EffectComposer}from'three/examples/jsm/postprocessing/EffectComposer.js';import{RenderPass}from'three/examples/jsm/postprocessing/RenderPass.js';import{UnrealBloomPass}from'three/examples/jsm/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/examples/jsm/postprocessing/OutputPass.js';import{ShaderPass}from'three/examples/jsm/postprocessing/ShaderPass.js';
export class Post{constructor(gl,sc,cam,on){this.gl=gl;this.sc=sc;this.cam=cam;this.on=on;if(!on)return;
  const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});this.c=new EffectComposer(gl,rt);this.c.addPass(new RenderPass(sc,cam));this.b=new UnrealBloomPass(new T.Vector2(4,4),.16,.55,1.15);this.c.addPass(this.b);this.c.addPass(new OutputPass());
  // 影を すこし青く、明るい所を あたたかく、くっきり
  this.g=new ShaderPass({uniforms:{tDiffuse:{value:null},px:{value:new T.Vector2()}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 px;varying vec2 v;void main(){vec3 c=texture2D(tDiffuse,v).rgb;
    vec3 n=texture2D(tDiffuse,v+vec2(px.x,0.)).rgb+texture2D(tDiffuse,v-vec2(px.x,0.)).rgb+texture2D(tDiffuse,v+vec2(0.,px.y)).rgb+texture2D(tDiffuse,v-vec2(0.,px.y)).rgb;c=max(vec3(0.),c+clamp(c-n*.25,-.06,.06)*.35);
    float l=dot(c,vec3(.3,.59,.11));c=mix(c,c*c*(3.-2.*c),.22);c+=mix(vec3(-.006,.0,.016),vec3(.012,.004,-.008),smoothstep(.1,.8,l));vec2 q=v-.5;c*=1.-dot(q,q)*.42;gl_FragColor=vec4(c,1.);}`});this.c.addPass(this.g)}
  size(w,h,pr){if(!this.on)return;this.c.setPixelRatio(pr);this.c.setSize(w,h);this.g.uniforms.px.value.set(1/(w*pr),1/(h*pr))}
  render(){this.on?this.c.render():this.gl.render(this.sc,this.cam)}}
