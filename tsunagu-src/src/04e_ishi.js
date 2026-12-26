// ===== 足もとの 小石：地面の 絵に うめこんだ 本物の 形 =====
// 置き方は 草むら（04c_blade.js）と 同じ：目の前の 四角を くり返し 使い、高さと こさは 草の 小さな 地図 uH から 読む（g が マイナス＝小石の こさ）
const IS = {
  lite: { s: .8, r: 4 }, low: { s: .5, r: 7 }, mid: { s: .27, r: 10.5 }, high: { s: .235, r: 13 },
  // 島ごと：[草地, 土, 岩, 砂] の こさ、大きさ、色（地面の 層 a・b の あいだ）、明るさ、sn 雪を かぶる
  t: [{ w: [.1, .5, .7, .16], k: .8, a: 1, b: 2, m: 1.15 }, { w: [.12, .5, .8, .2], k: .9, a: 1, b: 2, m: 1.2 }, { w: [.3, .42, .8, .3], k: .95, a: 1, b: 2, m: .95 }, { w: [.05, .1, .3, .1], k: 1.5, a: 2, b: 2, m: .62, sn: 1 }, { w: [.62, .85, .95, .7], k: 1.15, a: 1, b: 2, m: 1.5 }, { w: [.08, .5, .7, .1], k: .8, a: 1, b: 2, m: 1.1 }]
};
const Ishi = {
  m: null, q: '', u: { uS: { value: new T.Vector2(1, 1) }, uA: { value: new T.Color() }, uB: { value: new T.Color() }, uK: { value: new T.Vector4(1, 0, 1, 0) } },
  // 地図の 1ます：草が ない 所の こさ 0〜1
  w(I, lx, lz, y, f) {
    if (y < .35) return 0; const S = I.S, N = I.N, c = 2 * S / N, i = Math.round((lx + S) / c), j = Math.round((lz + S) / c); if (i < 0 || j < 0 || i > N || j > N) return 0; const k = (j * (N + 1) + i) * 4, A = I.wt, w = IS.t[I.id].w; let s = 0, t = .001; for (let n = 0; n < 4; n++) { s += A[k + n] * w[n]; t += A[k + n]; }
    /* 急な 坂には 石は 止まらない */ const sl = Math.hypot(W.lh(I, lx + .7, lz) - W.lh(I, lx - .7, lz), W.lh(I, lx, lz + .7) - W.lh(I, lx, lz - .7)) / 1.4, fl = smooth(.62, .34, sl); return fl * s / Math.max(t, 1) * (.35 + 1.1 * smooth(.32, .62, fbm(lx * .21, lz * .21, 31, 2))) * (.6 + .6 * f) * smooth(.35, 1, y);
  },
  geo() { // 点は 共有する（ばらばらの ままだと 6倍 重い）
    const o = new T.IcosahedronGeometry(1, 1).attributes.position, at = {}, V = [], X = []; for (let i = 0; i < o.count; i++) { const q = [o.getX(i), o.getY(i), o.getZ(i)], k = q.map(v => Math.round(v * 1e3)).join(); if (at[k] === undefined) { at[k] = V.length / 3; V.push(...q); } X.push(at[k]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setIndex(X); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .17 * Math.sin(x * 3.1 + y * 2.3 + 1) + .13 * Math.sin(z * 3.7 - y * 2.9 + x) + .07 * Math.sin(x * 7 + z * 6.1); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; },
  mat() {
    const m = new T.MeshStandardMaterial({ roughness: .9 }); m.customProgramCacheKey = () => 'ishi'; m.onBeforeCompile = s => {
      const B = Blade.u; Object.assign(s.uniforms, { uC: B.uC, uH: B.uH, uY: B.uY, uRg: B.uRg, gD: Land.u.gD, uWet: Art.wet }, this.u);
      s.vertexShader = `attribute vec2 iO;uniform vec3 uC;uniform vec2 uS;uniform sampler2D uH;uniform float uY;uniform vec4 uK,uRg[4];varying vec3 vO;varying vec4 vI;varying vec3 vUp;
        vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
        ` + s.vertexShader.replace('#include <beginnormal_vertex>', `
        float S_=uS.x*uS.y;vec2 b_=(iO+.5)*uS.x,w_=uC.xz+mod(b_-uC.xz+S_*.5,S_)-S_*.5,id_=floor(w_/uS.x);vec3 r_=h3(id_+71.),e_=h3(id_*1.7+5.);w_+=(r_.xy-.5)*uS.x*.95;
        vec4 g_=texture2D(uH,w_/${(BL.CN * BL.CE).toFixed(2)});float D_=distance(w_,uC.xz),R_=S_*.5,d_=clamp(-g_.g,0.,1.);
        float z_=(.014+.026*e_.x+.075*pow(e_.y,7.)+.1*pow(e_.y,40.))*uK.x*step(r_.z,d_)*smoothstep(0.,.18,d_-r_.z+.1)*(1.+.045*D_)*(1.-smoothstep(R_*.6,R_*.96,D_));
        for(int i=0;i<4;i++)z_*=1.-.6*uRg[i].w*(1.-smoothstep(uRg[i].z,uRg[i].z+.5,distance(w_,uRg[i].xy)));
        float a_=e_.z*6.283,c_=cos(a_),s_=sin(a_),t_=(r_.x-.5)*.9,ct_=cos(t_),st_=sin(t_);vec3 k_=vec3(.8+.55*r_.y,.5+.35*e_.x,.75+.4*r_.x);
        vec3 p_=position*(1.+.16*sin(position.yzx*2.7+e_*20.))*k_,n_=normalize(normal/k_);
        p_=vec3(p_.x*ct_-p_.y*st_,p_.x*st_+p_.y*ct_,p_.z);n_=vec3(n_.x*ct_-n_.y*st_,n_.x*st_+n_.y*ct_,n_.z);p_=vec3(p_.x*c_-p_.z*s_,p_.y,p_.x*s_+p_.z*c_);n_=vec3(n_.x*c_-n_.z*s_,n_.y,n_.x*s_+n_.z*c_);
        vec3 objectNormal=n_;vUp=n_;vO=position*z_*4.+r_*3.;vI=vec4(e_,p_.y);vec3 bp_=vec3(w_.x,uY+g_.r+z_*.12,w_.y)+p_*z_;if(z_<.003)bp_=vec3(w_.x,uY-60.,w_.y);`)
        .replace('#include <begin_vertex>', 'vec3 transformed=bp_;');
      s.fragmentShader = `uniform sampler2DArray gD;uniform vec3 uA,uB;uniform vec4 uK;uniform float uWet;varying vec3 vO;varying vec4 vI;varying vec3 vUp;float snK;\n` + s.fragmentShader.replace('#include <color_fragment>', `
        vec3 n_=normalize(vUp),an=abs(n_);vec2 q_=an.y>an.x&&an.y>an.z?vO.xz:an.x>an.z?vO.zy:vO.xy;vec3 tx=texture(gD,vec3(q_*1.4,2.)).rgb/vec3(.227,.14,.08);tx=mix(vec3(dot(tx,vec3(.33))),tx,.4);
        vec3 c=mix(uA,uB,vI.x)*mix(vec3(.72),vec3(1.4,1.3,1.18),vI.z*vI.y)*tx*uK.z*mix(.42,1.,smoothstep(-.25,.3,vI.w))*(1.-.4*uWet);
        float sn=uK.y*smoothstep(.25,.6,n_.y+.25*(tx.g-1.)+.1);c=mix(c,vec3(.74,.8,.88),sn);snK=sn;diffuseColor.rgb=c;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.92,.35,uWet*.8);').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nvec3 fl_=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));if(dot(fl_,normal)<0.)fl_=-fl_;normal=normalize(mix(normal,fl_,.6*(1.-snK)));').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=mix(.35,1.,uWet);');
    }; return m;
  },
  build(q) {
    this.q = q; const o = IS[q]; if (this.m) { W.scene.remove(this.m); this.m.geometry.dispose(); } const M = Math.ceil(o.r * 2 / o.s), b = this.geo(), g = new T.InstancedBufferGeometry(); g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal); g.setIndex(b.index); const io = new Float32Array(M * M * 2); for (let i = 0; i < M * M; i++) { io[i * 2] = i % M; io[i * 2 + 1] = i / M | 0; } g.setAttribute('iO', new T.InstancedBufferAttribute(io, 2)); g.instanceCount = M * M;
    this.mt = this.mt || this.mat(); const m = this.m = new T.Mesh(g, this.mt); m.frustumCulled = false; m.receiveShadow = true; m.userData.blade = 1; W.scene.add(m); this.u.uS.value.set(o.s, M);
  },
  // Blade.tick の さいごから（地図が できた 後）
  tick(I) {
    if (!I) { if (this.m) this.m.visible = false; return; } if (Gfx.q !== this.q) this.build(Gfx.q); this.m.visible = !this.off; const t = IS.t[I.id], L = LAND[I.id].c, u = this.u; u.uA.value.set(L[t.a]); u.uB.value.set(L[t.b]); u.uK.value.set(t.k, t.sn || 0, t.m, 0);
  }
};
