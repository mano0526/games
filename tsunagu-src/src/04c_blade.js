// ===== 足もとの 草むら：1本ずつの 形を ならべる。人や シマモノが 通ると たおれる =====
// 株は 目の前の 四角の 中を くり返し 使う（遠ざかった 分が 前へ まわる）。高さと こさは 小さな 地図 uH（1ます CE m、CN×CN）から 読む
const BL = { lite: { s: .42, r: 5.5 }, low: { s: .34, r: 8.5 }, mid: { s: .27, r: 13 }, high: { s: .235, r: 17 }, n: 7, CN: 72, CE: .6 };
const Blade = {
  m: null, q: '', key: null, id: -1,
  u: { uC: { value: new T.Vector3() }, uS: { value: new T.Vector2(1, 1) }, uH: { value: null }, uY: { value: 0 }, uG: { value: new T.Color() }, uT: { value: new T.Color() }, uFt: { value: [0, 1, 2, 3, 4].map(() => new T.Vector4(0, 0, 0, 0)) }, uRg: { value: [0, 1, 2, 3].map(() => new T.Vector4()) }, uWn: { value: 0 }, uWk: { value: 1 } },
  mat() {
    const m = new T.MeshStandardMaterial({ roughness: .78, side: T.DoubleSide }); m.customProgramCacheKey = () => 'blade'; m.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.u); s.vertexShader = `attribute vec2 iO;attribute vec4 aC;uniform vec3 uC;uniform vec2 uS;uniform sampler2D uH;uniform float uY,uWn,uWk;uniform vec3 uG,uT;uniform vec4 uFt[5],uRg[4];varying vec3 vK;varying float vTp;
        vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
        ` + s.vertexShader.replace('#include <beginnormal_vertex>', `
        float S_=uS.x*uS.y;vec2 b_=(iO+.5)*uS.x,w_=uC.xz+mod(b_-uC.xz+S_*.5,S_)-S_*.5;vec3 r_=h3(floor(w_/uS.x)+17.);w_+=(r_.xy-.5)*uS.x*1.3;
        float an_=r_.z*6.2832,cs_=cos(an_),sn_=sin(an_);w_+=vec2(aC.x*cs_-aC.y*sn_,aC.x*sn_+aC.y*cs_);vec4 g_=texture2D(uH,w_/${(BL.CN * BL.CE).toFixed(2)});float D_=distance(w_,uC.xz),R_=S_*.5;
        float t_=position.y,hh_=aC.w*(.55+.75*r_.x)*smoothstep(.12+.5*fract(r_.z*7.+aC.z),.75,g_.g)*(.6+.7*g_.b)*(1.-smoothstep(R_*.62,R_*.97,D_));
        vec2 ln_=vec2(cos(an_+aC.z),sin(an_+aC.z)),sd_=vec2(-ln_.y,ln_.x);float bd_=.3+.75*fract(r_.y*5.+aC.z*3.);vec2 wd_=vec2(.8,.6)*(.55+.45*sin(uWn*1.1+w_.x*.16+w_.y*.21))*(.6+.4*sin(uWn*2.9+w_.x*.9+w_.y*.7+aC.z))*.34*uWk;
        vec2 ps_=vec2(0.);float pr_=0.;for(int i=0;i<5;i++){vec2 e_=w_-uFt[i].xy;float l_=length(e_),k_=uFt[i].w*(1.-smoothstep(uFt[i].z*.35,uFt[i].z,l_));ps_+=e_/max(l_,.02)*k_;pr_=max(pr_,k_);}
        for(int i=0;i<4;i++){float k_=uRg[i].w*(1.-smoothstep(uRg[i].z,uRg[i].z+.5,distance(w_,uRg[i].xy)));hh_*=1.-.72*k_;}
        vec2 bn_=(ln_*bd_+wd_)*(1.-pr_)+ps_*.95;float bl_=min(length(bn_),1.05);hh_*=1.-.25*pr_;float up_=t_-.42*bl_*bl_*t_*t_,W_=(.0068+.0046*r_.y)*(1.+D_*.13)*(1.-t_*t_*.92)*smoothstep(.0,.05,hh_);
        vec3 bp_=vec3(w_.x+bn_.x*hh_*t_*t_*.8+sd_.x*position.x*W_,uY+g_.r-.015+hh_*up_,w_.y+bn_.y*hh_*t_*t_*.8+sd_.y*position.x*W_);if(hh_<.025)bp_=vec3(w_.x,uY-60.,w_.y);
        vec3 objectNormal=normalize(vec3(ln_.x*.45+sd_.x*position.x*.35-bn_.x*.3,1.,ln_.y*.45+sd_.y*position.x*.35-bn_.y*.3));vTp=t_;float dy_=step(.86,fract(r_.x*13.+aC.z*2.));vK=mix(uG*mix(.66,1.02,smoothstep(0.,.5,t_)),mix(uG,uT,.55)*(1.05+.3*r_.z),t_*t_*.8);vK=mix(vK,dot(vK,vec3(.35,.55,.1))*vec3(1.75,1.35,.72),dy_*(.2+.4*t_));vK*=.8+.45*g_.a;`)
        .replace('#include <begin_vertex>', 'vec3 transformed=bp_;');
      s.fragmentShader = 'uniform vec3 uSun;varying vec3 vK;varying float vTp;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=vK;').replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=.5;material.specularF90=.25;')
        .replace('#include <opaque_fragment>', 'float bl=pow(max(0.,dot(-normalize(vViewPosition),uSun)),3.);\n#if NUM_DIR_LIGHTS > 0\noutgoingLight+=vK*directLight.color*vec3(1.05,1.1,.4)*(.03+.2*bl)*vTp;\n#endif\n#include <opaque_fragment>'); s.uniforms.uSun = Land.sunV;
    }; return m;
  },
  build(q) {
    this.q = q; const o = BL[q]; if (this.m) { W.scene.remove(this.m); this.m.geometry.dispose(); } const M = Math.ceil(o.r * 2 / o.s), pos = [], c = [], ix = []; for (let k = 0; k < BL.n; k++) { const a = k * 2.4, d = .035 + .1 * Math.sqrt((k + .5) / BL.n), b = pos.length / 3; for (const [x, y] of [[-1, 0], [1, 0], [-1, .5], [1, .5], [0, 1]]) { pos.push(x, y, 0); c.push(Math.cos(a) * d, Math.sin(a) * d, a * 1.7, .17 + .19 * hash2(k, 3, 5)); } ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4); }
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.setAttribute('aC', new T.Float32BufferAttribute(c, 4)); g.setIndex(ix); const io = new Float32Array(M * M * 2); for (let i = 0; i < M * M; i++) { io[i * 2] = i % M; io[i * 2 + 1] = i / M | 0; } g.setAttribute('iO', new T.InstancedBufferAttribute(io, 2)); g.instanceCount = M * M;
    this.mt = this.mt || this.mat(); const m = this.m = new T.Mesh(g, this.mt); m.frustumCulled = false; m.receiveShadow = true; m.userData.blade = 1; W.scene.add(m); this.u.uS.value.set(o.s, M);
    if (!this.tx) { const n = BL.CN; this.d = new Float32Array(n * n * 4); this.key = new Int32Array(n * n).fill(-1e9); const t = this.tx = new T.DataTexture(this.h = new Uint16Array(n * n * 4), n, n, T.RGBAFormat, T.HalfFloatType); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; this.u.uH.value = t; }
  },
  reset() { if (this.key) this.key.fill(-1e9); },
  // 地図の かわった ますだけ 作り直す
  map(P, I) {
    const n = BL.CN, c = BL.CE, ci = Math.round(P.x / c), cj = Math.round(P.z / c), K = n / 2 - 1, G = GRASSY[I.id], hf = T.DataUtils.toHalfFloat, d = this.h, bx = I.d.boss; if (this.id !== I.id || this.iy !== I.y) { this.id = I.id; this.iy = I.y; this.reset(); this.u.uY.value = I.y; this.u.uG.value.set(LAND[I.id].c[0]); this.u.uT.value.set(G.c[0]).multiply(this.u.uG.value).multiplyScalar(1.7); } if (ci === this.ci && cj === this.cj && this.key[0] !== -1e9) return; this.ci = ci; this.cj = cj; let ch = 0;
    for (let j = cj - K; j <= cj + K; j++) for (let i = ci - K; i <= ci + K; i++) {
      const e = ((j % n) + n) % n * n + ((i % n) + n) % n, k = (i + 2000) * 5000 + j + 2000; if (this.key[e] === k) continue; this.key[e] = k; ch = 1; const x = (i + .5) * c, z = (j + .5) * c, lx = x - I.cx, lz = z - I.cz, y = W.lh(I, lx, lz); let g = 0, f = 0; if (y > 1.9) { f = fbm(x * .09, z * .09, 7, 2); g = (G.d === undefined ? 1 : G.d) * this.gw(I, lx, lz) * smooth(1.9, 2.5, y) * lerp(G.lim < .4 ? .62 : 0, 1, smooth(G.lim - .16, G.lim + .1, f)) * smooth(11, 14, Math.hypot(lx - bx[0], lz - bx[1])); if (g > .05 && (Base.list.length && Base.blocked(x, z) || Game.mouths.some(m => dist2(x, z, m.pos.x, m.pos.z) < 2.2))) g = 0; if (g > .05) g *= Tado.tram(x, z); } if (g < .03 && y > .35) { g = Ishi.w(I, lx, lz, y, fbm(x * .09, z * .09, 7, 2)); if (g > .03 && Base.list.length && Base.blocked(x, z)) g *= .2; g = -g; } d[e * 4] = hf(y); d[e * 4 + 1] = hf(g); this.d[e * 4] = y; this.d[e * 4 + 1] = g; d[e * 4 + 2] = hf(smooth(G.lim, G.lim + .3, f)); d[e * 4 + 3] = hf(fbm(x * .23, z * .23, 11, 2));
    } if (ch) { this.tx.needsUpdate = true; this.mv = (this.mv || 0) + 1; }
  },
  gw(I, lx, lz) { const S = I.S, N = I.N, c = 2 * S / N, i = Math.round((lx + S) / c), j = Math.round((lz + S) / c); return i < 0 || j < 0 || i > N || j > N ? 0 : clamp(I.wt[(j * (N + 1) + i) * 4] * 1.25, 0, 1); },
  tick(dt) {
    const q = Gfx.q, on = !Cave.on && !!q, I = on && W.isleAt(P.pos.x, P.pos.z); if (!on || !I || this.off) { if (this.m) this.m.visible = false; Ishi.tick(null); Hana.tick(null); return; } if (q !== this.q) this.build(q); this.m.visible = true; const p = P.pos, c = Game.cam, u = this.u;     const F = u.uC.value, l = BL[q].r * .45, v = _blv.set(0, 0, -1).applyQuaternion(c.quaternion); v.y = 0; v.normalize(); F.set(p.x + v.x * l, 0, p.z + v.z * l); this.map(F, I); Ishi.tick(I); Hana.tick(I); u.uWn.value = W.wind.value; u.uWk.value = Wx.id === 'thunder' ? 1 + Wx.k * .9 : 1;
    const L = u.uFt.value, w = clamp(1 - (p.y - W.h(p.x, p.z, p.y)) * 1.6, 0, 1); this.st = damp(this.st || 0, w, 9, dt); L[0].set(p.x, p.z, .62, this.st); let n = 1; for (const e of Cr.list) { if (n > 4) break; if (e.gone || e.air > .4 || dist2(e.pos.x, e.pos.z, p.x, p.z) > BL[q].r) continue; L[n++].set(e.pos.x, e.pos.z, e.r * 1.15 + .3, .95); } for (; n < 5; n++) L[n].w = 0; const G = u.uRg.value, rg = Fx.rings.slice(-4); for (const p of Tomo.flat()) if (rg.length < 4) rg.push({ g: { position: p }, r: 1.3 }); for (const e of Cr.list) if (rg.length < 4 && e.grd && !e.gone && e.side === 'wild') rg.push({ g: { position: e.pos }, r: SOS_R }); for (let i = 0; i < 4; i++) { const r = rg[i]; if (r) { const g = r.g.position; G[i].set(g.x, g.z, r.r, damp(dist2(G[i].x, G[i].y, g.x, g.z) < 1 ? G[i].w : 0, 1, 14, dt)); } else G[i].w = damp(G[i].w, 0, 5, dt); }
  }
};
const _blv = new T.Vector3();
