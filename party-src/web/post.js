// 仕上げ：にじむ光・色づくり・動きの ぶれ・ふちの暗さ
import * as T from 'three';
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Post {
  constructor(r) { this.r = r; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc = new T.Scene(); this.sc.add(this.q); const M = (fs, u) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    this.br = M('uniform sampler2D t;uniform vec2 p;varying vec2 u;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i%2==0?-1.:1.,i<2?-1.:1.)*p;vec3 a=min(texture2D(t,u+o).rgb,vec3(4.));float l=max(a.r,max(a.g,a.b));c+=a*smoothstep(.95,1.6,l);}gl_FragColor=vec4(c*.25,1.);}', { t: { value: null }, p: { value: new T.Vector2() } });
    this.dn = M('uniform sampler2D t;uniform vec2 p;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+p*vec2(1.3,1.3)).rgb+texture2D(t,u+p*vec2(-1.3,1.3)).rgb+texture2D(t,u+p*vec2(1.3,-1.3)).rgb+texture2D(t,u+p*vec2(-1.3,-1.3)).rgb;gl_FragColor=vec4(c/8.,1.);}', { t: { value: null }, p: { value: new T.Vector2() } });
    this.up = M('uniform sampler2D t,b;uniform vec2 p;varying vec2 u;void main(){vec3 c=vec3(0.);c+=texture2D(t,u+p*vec2(1.,0.)).rgb+texture2D(t,u-p*vec2(1.,0.)).rgb+texture2D(t,u+p*vec2(0.,1.)).rgb+texture2D(t,u-p*vec2(0.,1.)).rgb;gl_FragColor=vec4(c*.25+texture2D(b,u).rgb,1.);}', { t: { value: null }, b: { value: null }, p: { value: new T.Vector2() } });
    this.fin = M(`uniform sampler2D t,b;uniform vec2 v;uniform float dim,fl,uT,as;varying vec2 u;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=vec3(0.);float j=h2(gl_FragCoord.xy+fract(uT)*61.)-.5;if(dot(v,v)>1e-7){for(int i=0;i<7;i++)c+=texture2D(t,u+v*((float(i)+j)/6.-.5)).rgb;c/=7.;}else c=texture2D(t,u).rgb;
 c+=texture2D(b,u).rgb*.30; c=max(c,0.);
 c=1.-exp(-c*1.0-c*c*1.35); // やわらかい 肩（中間は ほぼ そのまま）
 float l=dot(c,vec3(.25,.65,.10)); c=mix(vec3(l),c,1.10); vec3 sh=vec3(.94,.98,1.12),hi=vec3(1.035,1.0,.955); c*=mix(sh,hi,smoothstep(.02,.55,l));
 vec2 q=(u-.5)*vec2(as,1.);c*=1.-.30*smoothstep(.45,1.15,length(q));
 c=mix(c,c*vec3(.34,.24,.52),dim);c=mix(c,vec3(1.,.98,.9),fl);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(h2(gl_FragCoord.xy+fract(uT)*17.)-.5)/255.*1.4;}`, { t: { value: null }, b: { value: null }, v: { value: new T.Vector2() }, dim: { value: 0 }, fl: { value: 0 }, uT: { value: 0 }, as: { value: 16 / 9 } }); }
  size(w, h) { if (this.a) [this.a, ...this.d, ...this.uu].forEach(x => x.dispose()); this.w = w; this.h = h; const o = { type: T.HalfFloatType, depthBuffer: false }; this.a = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: this.ms ?? 4, stencilBuffer: true }); this.d = []; this.uu = []; for (let k = 1; k <= 5; k++) { const a = Math.max(2, w >> k), b = Math.max(2, h >> k); this.d.push(new T.WebGLRenderTarget(a, b, o)); this.uu.push(new T.WebGLRenderTarget(a, b, o)); } }
  pass(m, to) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  render(sc, cam, o) { const r = this.r; r.setRenderTarget(this.a); r.setClearColor('#1d86b8', 1); r.clear(true, true, true); r.render(sc, cam);
    let s = this.a; this.br.uniforms.t.value = s.texture; this.br.uniforms.p.value.set(.75 / this.w, .75 / this.h); this.pass(this.br, this.d[0]); for (let k = 1; k < 5; k++) { this.dn.uniforms.t.value = this.d[k - 1].texture; this.dn.uniforms.p.value.set(1 / this.d[k - 1].width, 1 / this.d[k - 1].height); this.pass(this.dn, this.d[k]); }
    let c = this.d[4]; for (let k = 3; k >= 0; k--) { this.up.uniforms.t.value = c.texture; this.up.uniforms.b.value = this.d[k].texture; this.up.uniforms.p.value.set(1 / c.width, 1 / c.height); this.pass(this.up, this.uu[k]); c = this.uu[k]; }
    const u = this.fin.uniforms; u.t.value = this.a.texture; u.b.value = c.texture; u.v.value.set(o.vx * .32, o.vy * -.32); if (Math.hypot(o.vx, o.vy) < .0012) u.v.value.set(0, 0); u.dim.value = o.dim; u.fl.value = o.fl; u.uT.value = o.t; this.pass(this.fin, null); }
}
