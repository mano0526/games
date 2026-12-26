// 岬の仕掛け「灯台の光」：18秒で ひと回りし、照らされた 大物は くらむ。計算は sim.js の beam、床や体を 照らすのは materials.js の uBm
import * as T from 'three'; import { mk, U } from './materials.js'; import { TX } from './stage.js'; import { join, at } from './crane.js'; import { damp, clamp } from './util.js';
export class Light {
  constructor(root, q) {
    this.q = q; const mat = (n, t, mul, p) => mk({ name: n, c: TX[t][0], n: TX[t][1], mul, p, def: { DYN: 1 } }), add = (g, m, par) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; par.add(o); return o; };
    // 灯室の レンズ（回る 台・同心の わく）
    const L = this.g = new T.Group(); L.position.set(q[0], q[1], q[2]); root.add(L); const R = [[new T.CylinderGeometry(.5, .62, .5, 20), at(0, -.95, 0)]]; for (const [r, w] of [[.62, .035], [.48, .025], [.34, .02], [.2, .02]]) for (const s of [-1, 1]) R.push([new T.TorusGeometry(r, w, 6, 26), at(0, 0, s * .34)]); for (const s of [-1, 1]) R.push([new T.BoxGeometry(.08, 1.3, .68), at(s * .64, 0, 0)]); add(join(R), mat('li_f', 'beam', [1.1, .8, .42], [.1, .5, .8, .6]), L);
    this.lm = new T.MeshBasicMaterial({ color: 0xffffff }); const b = new T.Mesh(new T.SphereGeometry(.3, 16, 12), this.lm); L.add(b);
    // 光の すじ：まるい つつ。ふちほど うすく、遠いほど うすい
    const N = 40, M = 14, P = [], K = [], I = [], len = 62, dn = -.36; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, u = j / M, r = .35 + u * len * .145; P.push(Math.cos(a) * r, Math.sin(a) * r * .75 + u * len * dn, u * len); K.push(u); } for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, c = a + N + 1; I.push(a, c, a + 1, a + 1, c, c + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('u', new T.Float32BufferAttribute(K, 1)); g.setIndex(I); g.computeVertexNormals();
    this.bm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false, uniforms: { k: { value: 1 }, uT: U.uT }, vertexShader: 'attribute float u; varying float vu; varying vec3 vn,vv,vw; void main(){ vu=u; vec4 w=modelMatrix*vec4(position,1.); vw=w.xyz; vn=normalize(mat3(modelMatrix)*normal); vv=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: 'uniform float k,uT; varying float vu; varying vec3 vn,vv,vw; void main(){ float f=pow(abs(dot(normalize(vn),normalize(vv))),2.2); float m=.82+.18*sin(vw.x*.35+uT*.5+sin(vw.z*.28-uT*.4)*2.); float a=f*m*pow(1.-vu,1.5)*smoothstep(0.,.03,vu); gl_FragColor=vec4(vec3(1.,.86,.60)*a*.34*k,1.); }' });
    const s = new T.Mesh(g, this.bm); s.frustumCulled = false; s.renderOrder = 8; L.add(s);
    // ハンドルの 輪
    const W = this.w = new T.Group(); W.position.set(q[3], q[4] + .22, q[5] + .02); W.rotation.order = 'YXZ'; root.add(W); const H = [[new T.TorusGeometry(.42, .036, 9, 34), at(0, 0, .26)], [new T.CylinderGeometry(.085, .085, .16, 14), at(0, 0, .24, Math.PI / 2)]]; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; H.push([new T.CylinderGeometry(.02, .026, .4, 8), at(-Math.sin(a) * .21, Math.cos(a) * .21, .26, 0, 0, a)]); } H.push([new T.CylinderGeometry(.028, .034, .2, 10), at(0, .42, .36, Math.PI / 2)]); this.r = new T.Group(); add(join(H), mat('li_w', 'paint', [2.0, .42, .20], [.1, .6, .4, .8]), this.r); W.add(this.r); this.a = 0; this.f = 0;
  }
  update(l, dt, cam) {
    if (!l) return; const q = this.q; this.g.rotation.y = l.a; const on = l.st === 1 ? 1 : 0; this.f = damp(this.f, on, 4, dt); this.a += dt * (l.st === 1 && l.t < 1.1 ? 11 : l.st === 2 ? -.35 : 0); this.r.rotation.z = this.a; U.uBm.value.set(q[0], q[1], q[2], l.a); U.uBmK.value = 5.2 + 3.2 * this.f; this.bm.uniforms.k.value = 1 + .7 * this.f;
    const x = cam.x - q[0], z = cam.z - q[2], d = Math.cos(Math.atan2(x, z) - l.a), k = 2.5 + 26 * Math.pow(clamp(d, 0, 1), 40); this.lm.color.setRGB(k, k * .86, k * .6);
  }
}
