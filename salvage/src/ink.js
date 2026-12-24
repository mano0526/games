// インク：ステージの面を 平らに広げた1枚の絵に しぶきを描く。R=味方 G=敵 B=塗った時刻
import * as T from 'three'; import { NOISE, rnd } from './util.js'; import { U } from './materials.js';
const N = 20;
export class Ink {
  constructor(rd, geos, size) {
    this.rd = rd; this.rt = new T.WebGLRenderTarget(size, size, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }); this.rt.texture.minFilter = T.LinearFilter; U.uInk.value = this.rt.texture; this.q = []; this.sc = new T.Scene(); this.cam = new T.Camera();
    this.m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, side: T.DoubleSide, transparent: true, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { s: { value: Array.from({ length: N }, () => new T.Vector4()) }, d: { value: Array.from({ length: N }, () => new T.Vector4()) }, n: { value: 0 }, t: { value: 0 }, j: { value: new T.Vector2() } },
      vertexShader: `attribute vec2 uv2; varying vec3 w; uniform vec2 j; void main(){ w=position; gl_Position=vec4(uv2*2.-1.+j,0.,1.); }`,
      fragmentShader: `precision highp float; varying vec3 w; uniform vec4 s[${N}]; uniform vec4 d[${N}]; uniform int n; uniform float t; ${NOISE}
      void main(){ float a=0.,tm=0.; for(int i=0;i<${N};i++){ if(i>=n) break; vec3 q=w-s[i].xyz; float r=s[i].w; if(dot(q,q)>r*r*2.4) continue; vec3 dr=vec3(d[i].x,0.,d[i].y); float al=dot(q,dr); q-=dr*al*.38*step(0.,al); float l=length(q)/r; vec3 u=w*(1.6/r)+d[i].w*7.; l+=(vn(u)-.5)*.62+(vn(u*2.7)-.5)*.30; float k=smoothstep(1.04,.52,l); if(k>0.){ a=a+k*(1.-a); tm=mix(tm,d[i].z,k); } }
       if(a<.004) discard; gl_FragColor=vec4(tm,1.-tm,t,a); }` });
    for (const g of geos) { const h = new T.BufferGeometry(); h.setIndex(g.index); h.setAttribute('position', g.attributes.position); h.setAttribute('uv2', g.attributes.uv2); const m = new T.Mesh(h, this.m); m.frustumCulled = false; this.sc.add(m); const ix = g.index.array, V = g.attributes.position.count, E = new Map(); for (let i = 0; i < ix.length; i += 3) for (let k = 0; k < 3; k++) { const a = ix[i + k], b = ix[i + (k + 1) % 3], q = a < b ? a * V + b : b * V + a; E.has(q) ? E.set(q, 0) : E.set(q, 1); } const L = []; for (const [q, v] of E) if (v) L.push(Math.floor(q / V), q % V); const lg = new T.BufferGeometry(); lg.setIndex(L); lg.setAttribute('position', g.attributes.position); lg.setAttribute('uv2', g.attributes.uv2); const ln = new T.LineSegments(lg, this.m); ln.frustumCulled = false; (this.ls ||= new T.Scene()).add(ln); }
    this.px = 1 / size; this.clear();
  }
  clear() { const r = this.rd, o = r.getRenderTarget(), c = new T.Color(); r.getClearColor(c); const a = r.getClearAlpha(); r.setRenderTarget(this.rt); r.setClearColor(0, 0); r.clear(); r.setRenderTarget(o); r.setClearColor(c, a); this.q.length = 0; }
  // team 1=味方 0=敵。dx,dz=のびる向き
  add(x, y, z, r, team, dx = 0, dz = 0) { if (this.q.length < 160) this.q.push([x, y, z, r, dx, dz, team, Math.random()]); }
  flush(t) {
    if (!this.q.length || (this.sk = !this.sk) && this.q.length < 60) return; const u = this.m.uniforms, r = this.rd, o = r.getRenderTarget(), ac = r.autoClear; r.autoClear = false; u.t.value = t; r.setRenderTarget(this.rt); let c = 0;
    while (this.q.length && c++ < 3) { const b = this.q.splice(0, N); b.forEach((e, i) => { u.s.value[i].set(e[0], e[1], e[2], e[3]); u.d.value[i].set(e[4], e[5], e[6], e[7]); }); u.n.value = b.length; for (const [x, y] of (this.thin ? [] : [[1.5, 1.5], [-1.5, -1.5]])) { u.j.value.set(x * this.px, y * this.px); r.render(this.ls, this.cam); } u.j.value.set(0, 0); r.render(this.sc, this.cam); }
    r.setRenderTarget(o); r.autoClear = ac;
  }
}
