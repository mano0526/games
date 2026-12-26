// ===== 送りぎつね：夜、灯りを ともして 見とれさせた アンドンギツネが、宝の うまった 所まで 道を てらす =====
// 綱を かけるなら 足を 止めて 待っている 時（見とれている のと 同じ ききめ）。ついて行けば ひと夜に 1回だけ 宝
const OK = { wait: 1.6, gap: 9, far: 14, lost: 36, min: 46, max: 78, sp: 6.6 };
const OKR = [{ glass: 4, rope3: 4 }, { g_fire: 4, crystal: 2 }, { iron: 6, g_earth: 3 }, { rope3: 5, knot: 4 }, { crystal: 2, glass: 3, g_bolt: 2 }];
const Okuri = {
  e: null, to: null, ph: '', box: null, au: 0,
  nid: () => W.day + (W.t > .5 ? 1 : 0),
  free() { return !Cave.on && !End.on && (Game.s.okuri || {}).d !== this.nid(); },
  // 宝の うまった 所：歩いて 行ける たいらな 所
  spot(e) {
    const I = W.isleAt(e.pos.x, e.pos.z); if (!I) return null; let best = null, bs = -1e9;
    for (let i = 0; i < 160; i++) { const a = rand(TAU), r = rand(i < 90 ? OK.min : OK.min * .55, OK.max), x = e.pos.x + Math.sin(a) * r, z = e.pos.z + Math.cos(a) * r; if (W.isleAt(x, z) !== I) continue; const lx = x - I.cx, lz = z - I.cz, y = W.lh(I, lx, lz); if (y < 1.8 || Base.inside(x, z, 10) || [...Game.chests, ...Game.bells, ...Game.towers, ...Game.mouths, ...Folk.list, ...Duel.stones].some(o => o.pos && dist2(o.pos.x, o.pos.z, x, z) < 6) || dist2(lx, lz, I.d.boss[0], I.d.boss[1]) < 26) continue; let v = rand(6), py = W.h(e.pos.x, e.pos.z); for (let k = 0; k < 6; k++) v -= Math.abs(W.lh(I, lx + Math.cos(k) * 2.5, lz + Math.sin(k) * 2.5) - y) * 3; const n = Math.ceil(r / 2); for (let k = 1; k <= n; k++) { const q = W.lh(I, e.pos.x + Math.sin(a) * r * k / n - I.cx, e.pos.z + Math.cos(a) * r * k / n - I.cz); if (q < .8) v -= 8; v -= Math.max(0, Math.abs(q - py) - 1.1) * 7; py = q; } W.near(x, z, 3.2, () => v -= 6); if (v > bs) { bs = v; best = [x, z]; } }
    return bs > -24 ? best : null;
  },
  begin(e) { const t = this.spot(e); if (!t) { this.no = 20; return; } this.e = e; this.to = t; this.ph = 'go'; this.t = 0; this.ft = 0; this.stk = 0; this.q0 = dist2(e.pos.x, e.pos.z, t[0], t[1]); e.gaz = 0; e.play('joy'); Au.cry('andongitsune', 1); Fx.num(e.pos, '！', '#ffb25a', 1.6, e.hh + .4); UI.toast('アンドンギツネが 道を てらしている。灯りを ともしたまま ついて行こう', 'g'); },
  stop(say) { if (this.e) { this.e.home = [this.e.pos.x, this.e.pos.z]; this.e.gaz = 0; } this.e = null; this.ph = ''; this.no = 12; if (say) UI.toast(say); },
  // Cr.wild から：道を てらしている 間の 動き
  lead(e, dt, q) {
    const p = e.pos; this.t += dt; e.t = 2; e.cd -= dt; e.home = [p.x, p.z]; if (!Lamp.lit()) return this.stop('灯りが きえて、キツネは 行ってしまった'); if (q > OK.lost) return this.stop('キツネを 見うしなった'); if (this.t > 150) return this.stop('');
    const [x, z] = this.to, d = dist2(p.x, p.z, x, z), me = dist2(P.pos.x, P.pos.z, x, z), look = () => { e.spd = damp(e.spd, 0, 9, dt); e.yaw = dampAng(e.yaw, Math.atan2(P.pos.x - p.x, P.pos.z - p.z), 5, dt); };
    if ((this.ft -= dt) < 0) { this.ft = .16; const a = e.yaw; Fx.p(p.x - Math.sin(a) * .7 + rand(-.05, .05), p.y + 1.02 * e.sc, p.z - Math.cos(a) * .7 + rand(-.05, .05), { vy: rand(.2, .6), g: -.4, l: rand(1.1, 2), s: rand(.025, .05), c: pick(['#ffb54a', '#ff8a2c', '#ffd98a']) }); }
    if (d < 1.4) { look(); e.gaz = 1; if (!this.hi) { this.hi = 1; Au.cry('andongitsune', 1); Fx.num(p, '♪', '#ffc070', 1.6, e.hh + .4); } if (q < 6.5) this.dig(); return; }
    if (this.w ? q > OK.gap : q > OK.far && me > d) { if (!this.w) { this.w = 1; Au.cry('andongitsune', 1); } look(); e.gaz = 1; return; } this.w = 0; e.gaz = 0;
    e.moveTo(x, z, Math.min(e.st.spd, Math.max(OK.sp, P.spd + 1.6)), dt, .4); const mv = Math.hypot(p.x - (this.px || 0), p.z - (this.pz || 0)); this.px = p.x; this.pz = p.z; if (mv < dt * 1.2) { this.stk += dt; if (this.stk > .5 && !e.dodge) { e.dodge = chance(.5) ? 1.3 : -1.3; e.stuck = 1.1; } if (this.stk > 9) { this.to = [p.x, p.z]; } } else this.stk = Math.max(0, this.stk - dt * .5);
  },
  dig() {
    const e = this.e, [x, z] = [e.pos.x + Math.sin(e.yaw) * 1.7, e.pos.z + Math.cos(e.yaw) * 1.7], y = W.h(x, z); this.ph = 'dig'; Game.s.okuri = { d: this.nid(), n: ((Game.s.okuri || {}).n || 0) + 1 }; this.hi = 0;
    const a = Art.thing('chest', CHESTB); a.g.position.set(x, y - .9, z); a.g.rotation.y = e.yaw + Math.PI; W.scene.add(a.g); this.box = { a, g: a.g, x, z, y, u: 0 }; e.play('joy'); Au.play('yoi'); let t = 0, n = 0;
    Game.tasks.push(dt => { t += dt; if (t > n * .22 && n < 6) { n++; Fx.burst(x, y + .1, z, ['#b98a5a', '#8c6844', '#d9b27c'], 9, 3.4, { floor: y }); Fx.quake(.1); Au.play('hit'); } const k = clamp((t - .5) / .75, 0, 1); a.g.position.y = y - .9 * (1 - k) * (1 - k) + Math.sin(k * Math.PI) * .22; if (k >= 1) { a.g.position.y = y; Fx.quake(.2); Au.play('chest'); this.ph = 'box'; } return k < 1; });
  },
  near() { const b = this.box; return b && this.ph === 'box' && !b.done && dist2(b.x, b.z, P.pos.x, P.pos.z) < 2.3 ? { t: '宝箱を あける', f: () => this.open() } : null; },
  open() {
    const b = this.box, e = this.e, n = Game.s.okuri.n; b.done = 1; Au.play('chest'); let t = 0; Game.tasks.push(dt => { t += dt * 3; b.a.b.lid.rotation.x = -1.9 * Math.min(1, t); return t < 1; }); Fx.burst(b.x, b.y + .8, b.z, ['#ffd23d', '#fff', '#ffb050'], 40, 6); Fx.hitStop(.06); const r = Object.assign({}, OKR[(n - 1) % OKR.length]); if (n % 5 === 0) { r.star = 2; Game.pts(1); } for (const k in r) Game.give(k, r[k], 1); Game.xp(60 + Game.s.lv * 5); Quest.on('okuri'); UI.banner('送りぎつね', n % 5 === 0 ? n + '回目の 道案内。つよさの 点 +1' : '旅人の おとし物を 見つけた');
    if (e && !e.gone) { e.gaz = 2; e.play('joy'); Au.cry('andongitsune', 1); } this.stop(''); Game.later(14, () => { if (this.box === b) { W.scene.remove(b.g); this.box = null; } });
  },
  tick(dt) {
    this.no = Math.max(0, (this.no || 0) - dt); const e = this.e; if (e && (e.gone || e.side !== 'wild' || !Cr.list.includes(e))) { this.e = null; if (this.ph === 'go') this.ph = ''; } else if (e && Cave.on) this.stop(''); if (this.ph === 'dig' && !this.box) this.ph = '';
    // オーロラ：雪の 島の 晴れた 夜。相棒が オーロラッコなら どこでも
    const I = Cave.on || End.on ? null : W.isleAt(P.pos.x, P.pos.z), own = Cr.partner && Cr.partner.mon.sp === 'oorarakko', on = I && (I.id === 3 || own) && (!Wx.on() || Wx.w.cov < .7); this.au = damp(this.au, on ? smooth(.55, .95, W.night) : 0, 1.2, dt); W.skyU.au.value = this.au < .01 ? 0 : this.au; if (this.au > .6 && !Game.s.did.aur && !Game.cine && !UI.open) { Game.s.did.aur = 1; UI.banner('オーロラ', 'オーロラッコが 空の どこかに いる'); }
  }
};
{ const wd = Cr.wild; Cr.wild = function (e, dt, night, q) {
    if (Okuri.e === e) { if (e.state === 'idle' && Okuri.ph === 'go' && Catch.on !== e) { Okuri.lead(e, dt, q); return; } if (e.state === 'fight' || e.state === 'flee') Okuri.stop('キツネを おどろかせてしまった'); else if (Okuri.ph !== 'go') { e.spd = damp(e.spd, 0, 9, dt); e.gaz = 1; e.yaw = dampAng(e.yaw, Math.atan2(P.pos.x - e.pos.x, P.pos.z - e.pos.z), 5, dt); return; } }
    const r = wd.call(this, e, dt, night, q); if (e.mon.sp === 'andongitsune' && e.gaz > OK.wait && !Okuri.e && !Okuri.no && !e.grd && night && !P.mount && Game.fightT <= 0 && !Catch.on && !Catch.fly && Okuri.free()) Okuri.begin(e); return r; }; }
QUESTS.push({ t: 'カラカラ島の 夜、アンドンギツネに ついて行く', h: 'lamp', on: 'okuri', n: 1, rw: { g_fire: 5, crystal: 2 }, tip: 'ちょうちんを ともして 近づき、少し まつと 道を てらしてくれる' });
DAYQ.push({ ev: 'lure', c: 3, ic: ['sp', 'futomonga'], n: '夜、ちょうちんで シマモノを さそう', t: ['夜の シマモノが 気に なる。灯りで 3びき さそって みて おくれ。', '夜道に だれか いる 気が する。3びき さそい出して くれ。'], y: '夜の 子も かわいい ものだねえ。' });
