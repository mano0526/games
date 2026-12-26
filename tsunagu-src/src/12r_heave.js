// ===== せーの！：綱引き中、相棒が 主人公の 後ろで 綱の 端を 引く =====
// つかれている 時に 声を かける＝大きく すすみ、綱も ゆるむ。あばれている 時＝綱が 切れそうに なる（リスクと リターン）。つかれた 直後なら ぴったり
const HV = { cd: 7, up: 9, win: .55, set: 1.8, just: 1.6, slack: 22, bad: 50, badUp: -12 };
const Heave = {
  e: null, w: 0, cd: 0, t: 9, ok: 1,
  // 手伝える 相棒（いなければ null）
  who() { const e = Cr.partner, o = Catch.on; return e && o && !o.fish && e !== P.mount && !e.gone && e.state !== 'faint' && !(e.fx.sleep > 0) && !(e.fx.stun > 0) && e !== o ? e : null; },
  tick(dt) {
    this.cd = Math.max(0, this.cd - dt); this.t += dt; const e = this.who(); if (this.e && this.e !== e) { if (this.e.anim === 'pull') this.e.play(''); this.e = null; this.w = 0; } if (Catch.on && this.o !== Catch.on) this.cd = Math.max(this.cd, HV.set); this.o = Catch.on; if (!e) return; this.e = e;
    if (In.hit.skill && !UI.open && Catch.time > .3) { In.hit.skill = false; this.call(e); }
  },
  call(e) {
    if (this.w < .5) { Au.play('no'); return; } if (this.cd > 0) { Au.play('no'); return; } const c = Catch, o = c.on, b = Bond.lv(e.mon); this.cd = HV.cd * (1 - b * .05); this.t = 0; Au.cry(e.mon.sp, 1); Quest.on('heave'); const s = Game.s; s.did.hv = (s.did.hv || 0) + 1;
    if (c.ph === 'tired') { const r = clamp(c.rate(o).r, .7, 1.8), now = c.pl - c.pt < HV.win; this.ok = 1; c.prog += HV.up * r * (1 + b * .06) * (now ? HV.just : 1); c.ten = Math.max(0, c.ten - HV.slack); c.pt = Math.max(c.pt, .5); Fx.hitStop(now ? .12 : .08); Fx.quake(now ? .5 : .35); Au.play('big'); if (now) Au.play('now'); Game.vib && Game.vib(now ? .9 : .6, 150); Fx.num(P.pos, now ? 'せーの！！' : 'せーの！', '#ffd23d', now ? 2 : 1.6, 2.2); const p = o.pos; Fx.burst(p.x, p.y + .15, p.z, ['#cbb892', '#fff'], now ? 26 : 16, 5); Fx.burst(e.pos.x, e.pos.y + .1, e.pos.z, '#cbb892', 12, 3); if (now) UI.pulse(); }
    else { this.ok = 0; c.ten += HV.bad / Math.sqrt(c.rate(o).rp); c.prog = Math.max(0, c.prog + HV.badUp); this.w = 0; this.far = 0; e.fx.stun = 1; e.play('stun'); Fx.burst(e.pos.x, e.pos.y + .1, e.pos.z, '#cbb892', 14, 4); Fx.quake(.4); Fx.hitStop(.06); Au.play('creak', 90); Au.play('hurt'); Fx.num(P.pos, 'まだ はやい！', '#ff8a6a', 1.4, 2.2); }
  },
  // 相棒の 動き：主人公の 左ななめ後ろへ 走り（真後ろだと カメラを ふさぐ）、綱を にぎって ふんばる。true＝いつもの 動きを しない
  move(e, dt) {
    if (this.e !== e) return false; const p = e.pos, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), d = .45 + e.r * .5, l = .75 + e.r * 1.15, x = P.pos.x - fx * d + fz * l, z = P.pos.z - fz * d - fx * l, q = dist2(p.x, p.z, x, z); e.target = null;
    if (this.w < .5 && q > .55) { e.moveTo(x, z, Math.max(e.st.spd * 1.3, 7), dt, .3); this.far = (this.far || 0) + dt; if (this.far > 1.6) { p.x = x; p.z = z; p.y = W.h(x, z, P.pos.y + 1); } if (q > .55) return true; }
    this.far = 0; if (e.anim !== 'pull') e.play('pull'); this.w = Math.min(1, this.w + dt * 4); e.spd = 0; const k = this.t < .7 ? Math.sin(Math.min(1, this.t / .7) * Math.PI) * (this.ok ? .75 : -.6) : 0; p.x = damp(p.x, x - fx * k, 10, dt); p.z = damp(p.z, z - fz * k, 10, dt); e.yaw = dampAng(e.yaw, P.yaw, 10, dt); if (Catch.pull && chance(dt * 5)) Fx.burst(p.x, p.y + .08, p.z, '#cbb892', 2, 1.6); return true;
  },
  hint() { const e = this.e; if (!e) return ''; const n = esc(monName(e.mon)), t = Catch.ph === 'tired' && this.cd <= 0 && this.w >= .5; return `<div class="tie ${t ? 'go' : 'no'}"><kbd>${In.label('skill') || 'わざ'}</kbd>${this.w < .5 ? `${n}が 来る` : this.cd > 0 ? `${n}と 引く ${Math.ceil(this.cd)}` : `${n}と せーの！`}</div>`; }
};
{ const A = Cr.ally; Cr.ally = function (e, dt) { if (Heave.move(e, dt)) return; return A.call(this, e, dt); };
  const G = Catch.grip; Catch.grip = function (c) { const a = G.call(this, c), e = Heave.e; if (e && Heave.w > 0) { const b = this.hand(1), t = _hva.set(e.pos.x + Math.sin(e.yaw) * e.r * .55, e.pos.y + e.hh * .46 + (e.air || 0), e.pos.z + Math.cos(e.yaw) * e.r * .55); Fx.setRope(Fx.ropeB[1], b, t, Catch.pull ? .03 : .16, 0, c); } return a; }; }
const _hva = new T.Vector3();
QUESTS.push({ t: '綱引き中に 相棒と「せーの！」', h: 'skill', on: 'heave', n: 1, rw: { rope2: 4, knot: 4 }, tip: '相手が つかれた 瞬間に よぶ。あばれている 時は 綱が 切れやすい' });
