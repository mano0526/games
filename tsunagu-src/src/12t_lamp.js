// ===== 腰の ちょうちん：夜に ともす 灯り =====
// ともす＝まわりが 見え、夜の シマモノが 見とれて 寄ってくる。でも 気の荒い 相手にも 遠くから 見つかる。
// けす＝暗いが、見つかりにくく、ねている 子も 起きない（リスクと リターン）
const LA = { lure: 30, near: 3.6, wake: 5.5, wakeT: 1.3, on: 1.35, off: .55, pow: 1.3, len: .16, out: .25, up: .02 }; // よぶ 距離・止まる 距離・起こす 距離と 秒・見つかる 遠さ（ともす／けす）・綱の ききめ・ひもの 長さ
const _lma = new T.Vector3(), _lmb = new T.Vector3(), _lmc = new T.Vector3();
const Lamp = {
  v: 0, show: 0,
  dark() { return !Cave.on && !End.on && W.night > .35; }, // ちょうちんを 下げる 時間
  lit() { return this.dark() && !Game.s.lampoff; },
  sight() { return this.dark() ? this.lit() ? LA.on : LA.off : 1; },
  toggle() {
    if (!this.dark()) { UI.toast(Cave.on ? '洞の 中では ともさない' : 'まだ 明るい。暗く なったら ともせる'); Au.play('no'); return; }
    const s = Game.s; s.lampoff = s.lampoff ? 0 : 1; const o = this.g ? this.g.position : P.pos; Au.play(s.lampoff ? 'dodge' : 'hook'); UI.say(s.lampoff ? '灯りを けした　見つかりにくい' : '灯りを ともした　夜の シマモノが 寄ってくる', s.lampoff ? '#b9c8ea' : '#ffc070'); Fx.burst(o.x, o.y, o.z, s.lampoff ? ['#8a8f98', '#5d626b'] : ['#ffd58a', '#ff9a3c'], s.lampoff ? 7 : 14, s.lampoff ? .7 : 1.6, { g: s.lampoff ? -1.5 : 3 });
  },
  mat() { const m = rmat(4, { moss: 0, bld: 1, p: { side: T.DoubleSide } }); m.userData.u.uGlow = { value: 0 }; return m; },
  make() {
    const mk = b => { chochin(b, 0, -LA.len - .1, 0, .075, .1); b.rope('root', [[0, 0, 0], [0, -LA.len * .5, .004], [0, -LA.len + .004, 0]], .006); b.c('root', '#241f22', 0, -LA.len + .006, 0, .012, .012, .02, null, 8); };
    this.a = Art.thing('hiplamp', mk, this.mat()); const g = this.g = this.a.g; g.traverse(o => { if (o.isMesh) o.castShadow = false; }); W.scene.add(g); g.visible = false; this.q = new T.Vector3(); this.w = new T.Vector3();
    // 灯りに 集まる 小さな 虫
    const n = 7, G = new T.BufferGeometry(), ps = [], id = []; for (let i = 0; i < n; i++) for (const c of [[-1, 0], [0, .35], [0, -.35], [1, 0], [0, .35], [0, -.35]]) { ps.push(c[0], 0, c[1]); id.push(i / n); } G.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); G.setAttribute('k', new T.Float32BufferAttribute(id, 1));
    this.mu = { t: { value: 0 }, a: { value: 0 } }; const m = this.m = new T.Mesh(G, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, toneMapped: false, uniforms: this.mu, vertexShader: 'attribute float k;uniform float t;varying float e;void main(){float a=t*(1.6+k*2.1)+k*37.,r=.17+.14*sin(t*(.9+k)+k*21.);vec3 c=vec3(cos(a)*r,sin(t*(2.3+k*1.7)+k*9.)*.15,sin(a)*r);float f=abs(sin(t*31.+k*50.));vec3 p=vec3(position.x*mix(.25,1.,f),abs(position.x)*(1.-f)*.9,position.z)*.017;float s=sin(a),q=cos(a);p.xz=vec2(p.x*q-p.z*s,p.x*s+p.z*q);e=.55+.45*f;gl_Position=projectionMatrix*modelViewMatrix*vec4(c+p,1.);}', fragmentShader: 'uniform float a;varying float e;void main(){gl_FragColor=vec4(vec3(1.,.74,.42)*e*1.15,a);\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 5; W.scene.add(m);
  },
  // P.update の あと。腰から ひもで ぶら下げる（体が 動くと おくれて ゆれる）
  tick(dt) {
    const d = this.dark(), s = Game.s; if (In.hit.lamp && Game.playing() && !UI.open && !Game.cine && !Photo.on) this.toggle(); if (!this.g) { if (!d) return; this.make(); } this.show = damp(this.show, d ? 1 : 0, 5, dt); this.v = damp(this.v, this.lit() ? 1 : 0, 7, dt); const g = this.g; g.visible = this.show > .03 && P.a.g.visible && !Dive.on; this.m.visible = g.visible && this.v > .05; document.body.classList.toggle('nite', d); if (!g.visible) return;
    if (d && !s.did.lamp && !Game.cine && !UI.open) { s.did.lamp = 1; UI.banner('夜に なった', `腰の ちょうちんを ともした。${In.dev === 'touch' ? '「灯」' : In.label('lamp') + ' '}で けすと 見つかりにくい`); }
    const cx = Math.cos(P.yaw), sz = Math.sin(P.yaw), B = P.a.b.body; B.updateWorldMatrix(true, false); const A = _lma.setFromMatrixPosition(B.matrixWorld), q = this.q; A.x += cx * LA.out - sz * .02; A.z -= sz * LA.out + cx * .02; A.y += LA.up; if (!this.has || q.distanceTo(A) > 1.5) { q.copy(A).y -= LA.len; this.w.set(0, 0, 0); this.has = 1; }
    const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { this.w.y -= 11 * h; this.w.multiplyScalar(1 - 3 * h); q.addScaledVector(this.w, h); _lmb.copy(q).sub(A); const o = _lmb.x * cx - _lmb.z * sz; if (o < .035) { _lmb.x += cx * (.035 - o); _lmb.z -= sz * (.035 - o); } _lmb.setLength(LA.len); _lmc.copy(A).add(_lmb); this.w.addScaledVector(_lmc.clone().sub(q), 1 / h * .9); q.copy(_lmc); if (this.w.length() > 6) this.w.setLength(6); }
    g.position.copy(A); g.quaternion.setFromUnitVectors(_lmc.set(0, -1, 0), _lmb.normalize()); g.scale.setScalar(this.show); this.a.mesh.material.userData.u.uGlow.value = this.v * .9; this.m.position.copy(A).addScaledVector(_lmb, LA.len + .1); this.mu.t.value += dt; this.mu.a.value = this.v;
  },
  // 灯りを 1つ かりて 体の まわりを てらす（W.lamps から）
  light(l) { const v = this.g && !Dive.on ? this.v * this.show : 0; l.distance = v ? 17 : 11; l.decay = v ? 1.15 : 1.6; l.intensity = v * 4.6 * (1 + (Math.sin(W.wind.value * 6.1) * .6 + Math.sin(W.wind.value * 14.3) * .4) * .06); if (!v) return; l.color.set('#ffa552'); const cx = Math.cos(P.yaw), sz = Math.sin(P.yaw); l.position.set(this.m.position.x + cx * .55 - sz * .28, this.m.position.y + .3, this.m.position.z - sz * .55 - cx * .28); },
  // 夜の シマモノ：見とれて 寄る。昼の シマモノ：近くを てらされると 目を さます
  lure(e, dt, night, q) {
    if (!this.lit() || this.v < .5 || e.grd || e.mon.alpha) { e.gaz = 0; return false; } const s = e.sp, p = e.pos;
    if (e.state === 'sleep') { if (q > LA.wake + e.r) { e.wk = 0; return false; } e.wk = (e.wk || 0) + dt; if (e.wk < LA.wakeT) return false; e.wk = 0; e.state = 'idle'; e.t = rand(7, 11); e.home = [p.x, p.z]; Fx.num(p, '？', '#ffd58a', 1.2, e.hh + .3); Au.cry(e.mon.sp, 1); return false; }
    if (s.night !== 2 || e.state !== 'idle' || q > LA.lure || s.temper === 2 && q < 11 || P.spd > 5.5 && q < 5.5 || Catch.on) { e.gaz = 0; return false; }
    e.cd -= dt; e.skcd -= dt; const a = Math.atan2(P.pos.x - p.x, P.pos.z - p.z), k = LA.near + e.r + (e.mon.id % 5) * .28; if (q > k + .5 && !(e.gaz > 0)) { e.moveTo(P.pos.x - Math.sin(a) * k, P.pos.z - Math.cos(a) * k, Math.min(3.4, e.st.spd * .55), dt, .3); return true; }
    if (q > k + 3) { e.gaz = 0; return true; } if (!(e.gaz > 0)) { e.gaz = .01; e.play('joy'); Au.cry(e.mon.sp, 1); Fx.num(p, '♪', '#ffc070', 1.4, e.hh + .4); if (!Game.s.did.lure) { Game.s.did.lure = 1; UI.toast('灯りに 見とれている。いま 綱を かけると 引きやすい'); } Quest.on('lure'); } e.gaz += dt; e.spd = damp(e.spd, 0, 8, dt); e.yaw = dampAng(e.yaw, a, 4, dt); e.home = [p.x, p.z]; e.t = 2; return true;
  }
};
{ const wd = Cr.wild; Cr.wild = function (e, dt, night, q) { if (Lamp.lure(e, dt, night, q)) return; return wd.call(this, e, dt, night, q); };
  const rt = Catch.rate; Catch.rate = function (e) { const o = rt.call(this, e); if (e.gaz > 0) o.r *= LA.pow; return o; };
  const bg = Catch.begin; Catch.begin = function (e, k) { const z = e.gaz > 0; bg.call(this, e, k); if (z) { e.gaz = 1; Fx.num(e.pos, '見とれていた！', '#ffc070', 1.3, e.hh + .9); } }; }
QUESTS.push({ t: '夜に ちょうちんを ともし、夜の シマモノを さそう', h: 'lamp', on: 'lure', n: 1, rw: { rope2: 4, g_bolt: 3 }, tip: 'モリモリ島の ホタビや フクロワは 灯りに 見とれる。走ると にげる' });
