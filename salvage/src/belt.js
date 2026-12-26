// 雪の魚河岸の仕掛け「コンベヤ」：玉を 炉まで はこぶ。うごきの計算は sim.js の stepC
import * as T from 'three'; import { mk } from './materials.js'; import { TX } from './stage.js'; import { join, at } from './crane.js';
const box = (w, h, d, m) => [new T.BoxGeometry(w, h, d), m];
export class Belts {
  constructor(root, L) {
    const mat = (n, t, mul, p) => mk({ name: n, c: TX[t][0], n: TX[t][1], mul, p, def: { DYN: 1 } }), rub = mat('bl_rub', 'rope', [.075, .078, .085], [.45, .95, 0, .5]), fr = mat('bl_fr', 'beam', [.95, .95, .95], [.05, .85, .4, 1]), ye = mat('bl_ye', 'paint', [2.6, 1.55, .16], [.2, .75, .05, .5]), st = mat('bl_st', 'mast', [1.8, 1.5, .55], [.1, .7, .2, .8]);
    this.B = L.map(b => {
      const g = new T.Group(), len = b[5] ? b[2] : b[3], w = b[5] ? b[3] : b[2]; g.position.set(b[0], b[4], b[1]); g.rotation.y = Math.atan2(b[5], b[6]); root.add(g); // 手もとの +z＝流れの向き
      const add = (P, m, par = g) => { const q = new T.Mesh(join(P), m); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; par.add(q); return q; };
      add([box(w - .2, .06, len - .4, at(0, .07, 0))], rub); const F = []; for (const s of [-1, 1]) { F.push(box(.1, .17, len, at(s * (w / 2 - .05), .075, 0))); for (let z = -len / 2 + .5; z < len / 2; z += 1.2) F.push(box(.16, .05, .2, at(s * (w / 2 - .05), .16, z))); } add(F, fr);
      const H = []; for (const s of [-1, 1]) { H.push(box(w, .07, .86, at(0, .19, s * (len / 2 - .43)))); H.push(box(w, .2, .07, at(0, .1, s * (len / 2 - .035)))); H.push([new T.CylinderGeometry(.075, .075, w - .2, 14), at(0, .085, s * (len / 2 - .92), 0, 0, Math.PI / 2)]); } add(H, st);
      const n = Math.max(3, Math.floor((len - 1) / .92)), p = (len - 1) / n, K = []; for (let i = 0; i < n; i++) for (const s of [-1, 1]) K.push(box((w - .5) * .56, .022, .11, at(s * (w - .5) * .245, .108, -len / 2 + .5 + i * p, 0, s * .52, 0))); const mv = add(K, ye); mv.castShadow = false;
      const P = [], lm = new T.MeshBasicMaterial({ color: 0 }), LP = []; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { P.push([new T.CylinderGeometry(.03, .035, .52, 8), at(sx * (w / 2 + .02), .28, sz * (len / 2 - .1))]); LP.push([new T.SphereGeometry(.062, 14, 10), at(sx * (w / 2 + .02), .58, sz * (len / 2 - .1))]); } add(P, fr); const q = new T.Mesh(join(LP), lm); q.frustumCulled = false; g.add(q);
      return { g, mv, p, lm, z: 0 };
    });
  }
  update(cv, dt, t) { this.B.forEach((b, i) => { const c = cv && cv[i]; if (!c) return; b.z = (b.z + c.v * dt) % b.p; b.mv.position.z = b.z; if (!c.on) b.lm.color.setRGB(.03, .035, .04); else if (c.jam) { const k = .25 + .75 * (Math.sin(t * 9) > 0); b.lm.color.setRGB(3.6 * k, .28 * k, .05 * k); } else b.lm.color.setRGB(.12, 1.9, 2.4); }); }
}
