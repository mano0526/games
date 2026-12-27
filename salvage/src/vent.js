// 洞くつの仕掛け「潮の 吹く穴」の 見た目：泡だち → 潮の柱（白い あわの 流れる 筒）。計算は sim.js の vents
import * as T from 'three'; import { U } from './materials.js'; import { damp, clamp, rnd } from './util.js';
function pipe() {
  const N = 28, M = 18, P = [], K = [], I = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, u = j / M, r = .40 + .14 * u + .62 * Math.pow(u, 5); P.push(Math.cos(a) * r, u, Math.sin(a) * r); K.push(i / N, u); } for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, c = a + N + 1; I.push(a, c, a + 1, a + 1, c, c + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(K, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function water() {
  return new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, uniforms: { h: { value: 0 }, a: { value: 0 }, c: { value: 0 }, g: { value: 0 }, uT: U.uT }, vertexShader: `uniform float h,uT; varying vec2 v; varying vec3 vn,vv; varying float vd; float w(float a,float b){return sin(a*3.+b)*.5+sin(a*7.-b*1.7)*.3;}
        void main(){ v=uv; vec3 p=position; float a=uv.x*6.2832; p.xz*=1.+.16*w(a,uv.y*6.-uT*13.); p.y=p.y*h-pow(uv.y,6.)*.35+.12*w(a*2.,uT*9.)*uv.y; p.x+=sin(uT*6.+uv.y*3.)*.05*uv.y; vec4 q=modelMatrix*vec4(p,1.); vn=normalize(mat3(modelMatrix)*normal); vv=cameraPosition-q.xyz; vd=length(vv.xz); vv/=length(vv); gl_Position=projectionMatrix*viewMatrix*q; }`,
        fragmentShader: `uniform float a,c,g,uT,h; varying vec2 v; varying vec3 vn,vv; varying float vd; float H(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float w=14.;vec2 e=vec2(1.,0.);return mix(mix(H(mod(i,w)),H(mod(i+e.xy,w)),f.x),mix(H(mod(i+e.yx,w)),H(mod(i+e.xx,w)),f.x),f.y);}
        void main(){ float y=v.y*h; float s=n(vec2(v.x*14.,y*1.1-uT*8.))*.6+n(vec2(v.x*28.,y*2.6-uT*13.))*.4; float f=abs(dot(normalize(vn),normalize(vv))); float w=smoothstep(.36,.72,s+v.y*.22+(1.-smoothstep(0.,.10,v.y))*.3); vec3 q=mix(vec3(.10,.26,.30),vec3(.80,.88,.90),w); q=mix(q,mix(vec3(.01,.30,.48),vec3(.30,.85,1.05),w),c*.75); q=mix(q,mix(vec3(.02,.10,.01),vec3(.26,.50,.10),w),g); float al=mix(.34,.92,w)*mix(1.,.55,f*f)*smoothstep(1.,.80,v.y+.25*(s-.5)); gl_FragColor=vec4(q,al*a*mix(.10,1.,smoothstep(1.8,6.,vd))); }` });
}
export class Vents {
  constructor(root) {
    const g = pipe(); this.L = [];
    for (let k = 0; k < 3; k++) {
      const m = water();
      const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 7; o.visible = false; root.add(o); this.L.push({ o, u: m.uniforms, p: 0 });
    }
  }
  update(G, dt, FX) {
    this.L.forEach((l, i) => {
      const g = G && G[i], on = g && g.st === 2; l.o.visible = !!g && (on || l.u.a.value > .02); if (!g) return; l.o.position.set(g.x, g.y - .1, g.z); l.u.h.value = damp(l.u.h.value, on ? 5.6 * Math.min(1, .25 + g.t * 5) : .4, on ? 16 : 5, dt); l.u.a.value = damp(l.u.a.value, on ? 1 : 0, on ? 30 : 5, dt); const ink = g.by >= 0 && g.q > 1 || g.by >= 0 && on ? 1 : 0; l.u.c.value = damp(l.u.c.value, ink, 9, dt); if (dt <= 0) return;
      const y = g.y + .1; if (!g.st && Math.random() < dt * 1.6) FX.puff(g.x + rnd(-.2, .2), y, g.z + rnd(-.2, .2), { s: .10, g: .7, l: 1.2, c: [.75, .82, .85], a: .16, up: .7 }); if (g.st === 1) { const k = clamp(g.t / 1.1); if (Math.random() < dt * (14 + 26 * k)) FX.puff(g.x + rnd(-.35, .35), y, g.z + rnd(-.35, .35), { s: .14 + .12 * k, g: 1.1, l: .55, c: [.85, .92, .95], a: .42, up: 1.2 + 2 * k }); if (Math.random() < dt * 26) FX.drop(g.x + rnd(-.3, .3), y, g.z + rnd(-.3, .3), 2, 1 + 2 * k, .03, ink ? 1 : 0, { up: 1.5 + 3 * k }); }
      if (on) { if (Math.random() < dt * 60) FX.drop(g.x, y + l.u.h.value * .9, g.z, 4, 3.4, .045, ink ? 1 : 0, { up: .6 }); if (Math.random() < dt * 30) FX.puff(g.x + rnd(-.5, .5), y + rnd(0, l.u.h.value), g.z + rnd(-.5, .5), { s: .5, g: 1.6, l: .5, c: ink ? [.35, .85, 1.05] : [.85, .92, .95], a: .3, sp: 1.6 }); }
    });
  }
}

// 間欠泉（特別な海 4）の 見た目：わくと ふた・潮の柱（はずれ＝緑の墨の 柱が 立ったまま。高いほど 当たりに 近い。当たり＝大きく 吹いて おさまる）。計算は sim.js の geys・gys・gopen
export class Geysers {
  constructor(root, n = 8) { const g = pipe(); this.H = [.35, 1.1, 2.6, 4.8, 6.2]; this.L = []; for (let i = 0; i < n; i++) { const m = water(), o = new T.Mesh(g, m); m.uniforms.g.value = 1; o.frustumCulled = false; o.renderOrder = 7; o.visible = false; root.add(o); this.L.push({ o, u: m.uniforms, a: 0, v: 0 }); } this.M = new T.Matrix4(); this.R = new T.Matrix4(); }
  update(G, dt, FX, SCH) {
    this.L.forEach((l, i) => {
      const g = G && G[i]; if (!g) { l.o.visible = false; l.a = l.v = 0; l.u.a.value = 0; l.u.h.value = .3; return; }
      const op = g.st > 0, on = op && (g.st < 4 || g.t < 1.5), H = this.H[g.st] * (g.st < 4 && g.t < .5 ? 1.25 : 1) * (1 + .05 * Math.sin(g.t * 5 + i)); l.o.visible = on || l.u.a.value > .02; l.o.position.set(g.x, g.y - .05, g.z); l.o.scale.set([1, .7, .85, 1.05, 1.25][g.st], 1, [1, .7, .85, 1.05, 1.25][g.st]);
      l.u.h.value = damp(l.u.h.value, on ? H : .3, on ? 11 : 4, dt); l.u.a.value = damp(l.u.a.value, on ? 1 : 0, on ? 24 : 5, dt); l.u.g.value = g.st === 4 ? 0 : 1;
      // ふた：ばねで はね上がり、たおれて 開いたまま。閉まる時は どさっと
      const to = op ? 2.05 : 0; if (dt > 0) { l.v += (op ? (to - l.a) * 130 - l.v * 13 : -26 - l.v * 2) * dt; l.a += l.v * dt; if (l.a <= 0) { l.a = 0; l.v = Math.abs(l.v) > 3 ? -l.v * .22 : 0; } } const sh = !op && g.q > .15 ? Math.sin(g.t * 60) * .02 * Math.min(1, g.q) : 0;
      const yw = Math.atan2(-g.x, -g.z); this.M.makeRotationY(yw).setPosition(g.x, g.y, g.z); SCH.prop('ge_b', this.M); this.M.multiply(this.R.makeTranslation(0, .085, -.67)).multiply(this.R.makeRotationX(-Math.max(0, l.a) + sh)); SCH.prop('ge_l', this.M); if (dt <= 0) return;
      const y = g.y + .1, c = [.35, .62, .12]; if (!op && Math.random() < dt * 2.2) FX.puff(g.x + rnd(-.5, .5), y, g.z + rnd(-.5, .5), { s: .10, g: .8, l: 1.1, c: [.75, .82, .85], a: .16, up: .7 }); if (on) { if (Math.random() < dt * (6 + 8 * g.st)) FX.drop(g.x, y + l.u.h.value * .9, g.z, 2, 1.4 + g.st * .5, .04, g.st === 4 ? 0 : 2, { up: .5 }); if (Math.random() < dt * 5 * g.st) FX.puff(g.x + rnd(-.4, .4), y + rnd(0, l.u.h.value), g.z + rnd(-.4, .4), { s: .35, g: 1.4, l: .5, c: g.st === 4 ? [.85, .92, .95] : c, a: .22, sp: 1.2 }); }
    });
  }
}
