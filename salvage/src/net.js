// オンライン協力：敵と進行は 部屋主の端末、自分のキャラは 自分の端末が 計算する。
//   Host   … 部屋主。Sim を そのまま動かし、友だちのキャラだけ 届いた位置で 置きかえる
//   Client … 参加者。自分のキャラと 自分の弾だけ 計算し、敵・灯り玉・進行は 届いた物を なめらかに つなぐ
// 送る物（1秒に10回、r/{部屋}/q{回}/{席}/{0〜23 をぐるぐる}）：{n 番号, t 時刻, s 受け持ちのキャラ, e できごと, w 進行, E 敵, g 灯り玉}
import { dealt, SPX, NW } from './hand.js';
import { mix } from './diff.js'; import { Sim, KIND, gf, under, soft, ORD } from './sim.js'; import { clamp, lerp, wrap } from './util.js';
const RING = 24, GAP = .1, LATE = .24, r3 = v => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v, now = () => performance.now() / 1000;
const Z = { mx: 0, mz: 0, fire: false, swim: false, jump: false, at: null };
// 自分のキャラの できごと（どの端末からも 送る）／世界の できごと（部屋主だけ 送る）
const OWN = new Set(['ink', 'fire', 'wind', 'dive', 'rise', 'plop', 'jump', 'land', 'roll', 'down', 'splash', 'revive', 'toss', 'blast', 'sp', 'spw', 'ray', 'whirl', 'slop', 'sig', 'tumb']);
const WLD = new Set(['hit', 'clang', 'break', 'kill', 'boom', 'rope', 'pick', 'egg', 'throw', 'deliver', 'quota', 'snarl', 'bite', 'bell', 'rear', 'dash', 'thud', 'gurgle', 'fuse', 'spit', 'bash', 'slam', 'roar', 'horde', 'big', 'boss', 'start', 'clear', 'tide', 'gone', 'foam', 'gunB', 'crk', 'puff', 'dig', 'leap', 'flop', 'ldc', 'ldf', 'jam', 'load', 'surge', 'thief', 'steal', 'stolen', 'shl', 'tgt']);
const enc = a => a.map(v => Array.isArray(v) ? v.map(r3) : v && typeof v === 'object' ? '@' + v.id : r3(v));
class Track { // 届いた記録を 少しおくれて なめらかに読む
  constructor() { this.a = []; }
  push(t, v) { const o = t - now(); this.o = this.o === undefined || o > this.o || o < this.o - 1.5 ? o : this.o + (o - this.o) * .04; const l = this.a[this.a.length - 1]; if (l && t <= l[0]) return; this.a.push([t, v]); if (this.a.length > 12) this.a.shift(); this.at0 = now(); }
  get() { const q = this.a; if (!q.length) return null; const t = now() + this.o - LATE; let i = q.length - 1; while (i > 0 && q[i][0] > t) i--; const A = q[i], B = q[i + 1]; if (B) return [A[1], B[1], clamp((t - A[0]) / (B[0] - A[0])), B[0] - A[0]]; const P = q[i - 1] || A; return P === A ? [A[1], A[1], 1, GAP] : [P[1], A[1], Math.min(2, (t - P[0]) / (A[0] - P[0])), A[0] - P[0]]; } // 届かない間は 少しだけ 先へ のばす
}
class NetSim extends Sim {
  constructor(L, o) { super(L, o); this.out = []; this.tr = {}; this.mine = o.human[0]; this.seen = {}; this.inq = []; this.sn = 0; this.st = 0; }
  e(...a) { super.e(...a); if (this.rx) return; const k = a[0]; if (!this.fwd(k, a)) return; this.out.push(enc(a)); }
  fwd(k, a) { return OWN.has(k) && !(k === 'splash' && a[3] <= .3); }
  // ほかの人の弾は 見た目だけ（当たりも インクも 撃った人の端末が 決めて 送ってくる）
  stepB(dt) { const v = this.B.filter(b => b.vis); this.B = this.B.filter(b => !b.vis); super.stepB(dt); const own = this.B; this.B = v; this.vis = this.rx = 1; super.stepB(dt); this.vis = this.rx = 0; this.B = own.concat(this.B); }
  // ほかの人のボムも 見た目だけ飛ばす。はじけるのは 投げた人の知らせが 来たとき
  stepO(dt) { const v = this.O.filter(b => b.vis); this.O = this.O.filter(b => !b.vis); super.stepO(dt); const own = this.O; this.O = v; this.vis = this.rx = 1; super.stepO(dt); this.vis = this.rx = 0; this.O = own.concat(this.O); }
  blast(...a) { if (!this.vis) super.blast(...a); }
  slop(...a) { if (!this.vis) super.slop(...a); }
  ink(...a) { return this.vis ? 0 : super.ink(...a); }
  hit(...a) { return this.vis ? false : super.hit(...a); }
  revive(...a) { if (!this.vis) super.revive(...a); }
  shots(e) { const [, i, w, o, d] = e, add = (p, v, r, k) => this.B.push({ p, v, r, dm: 0, l: 1.4, o: i, tr: 99, f: k ? 0 : .3, k, ir: 0, vis: 1 }); this.P[i].fire = .2; if (w === 0) add([...o], d.map(q => q * 31), .16, 0); else if (w === 3) this.pail(i, o, d, 1); else if (w === 4) this.burst(i, o, d, 1); else if (w === 5) add([...o], d.map(q => q * (24 + 14 * (e[5] || 0))), .15, 0); else if (w === 6) this.bolts(i, o, d, e[5] || 0, 1); else if (w === 7) { this.P[i].sd = e[5]; this.drops(i, [o[0] - d[0] * .45, o[1] + .5, o[2] - d[2] * .45], Math.atan2(d[0], d[2]), e[5], this.P[i].aim || 0, 1); } else if (w === 8) { add([...o], d.map(q => q * 42), .15, 0); this.B[this.B.length - 1].f = .38; } else if (w === 9) { add([...o], d.map(q => q * 20), .22, 0); this.B[this.B.length - 1].f = .2; } else if (w === 10) this.anch(i, o, d, 1); else if (w === 11) add([...o], d.map(q => q * 29), .15, 0); else if (w === 1) { const y = Math.atan2(d[0], d[2]); for (let j = 0; j < 13; j++) { const a = y + (j - 6) * .085, v = 8.5 + Math.random() * 5.5; add([o[0], o[1] + .3, o[2]], [Math.sin(a) * v, 2.2 + Math.random() * 1.6, Math.cos(a) * v], .2, 1); } } }
  row(s) { return [s.i, s.p.x, s.p.y, s.p.z, s.yaw, s.aim, (s.ground ? 1 : 0) | (s.swim ? 2 : 0) | (s.sub ? 4 : 0) | (s.down ? 8 : 0) | (s.roll ? 16 : 0) | (s.on === 1 ? 32 : 0) | (s.on === 2 ? 64 : 0) | (s.bh ? 128 : 0) | (s.put > 0 ? 256 : 0), s.hp, s.ch, s.aiming, s.vx, s.vz, s.ink, s.wall ? s.wall[0] : 0, s.wall ? s.wall[1] : 0, s.carry, s.dt, s.sp, s.su, s.sl || 0].map(r3); }
  netP(s, dt) { // 届いた記録どおりに 動かす
    s.hold = Math.max(0, (s.hold || 0) - dt); s.fire = Math.max(0, s.fire - dt); if (s.sw > 0 && (s.sw += dt) > .42) s.sw = 0; s.dt += dt; const T = this.tr[s.i], q = T && T.get(); if (!q) return; const [A, B, u, h] = q, f = B[6]; s.jumpd = 0; if (Math.hypot(B[1] - A[1], B[3] - A[3]) > 4.5) { s.p.x = B[1]; s.p.y = B[2]; s.p.z = B[3]; } else { s.p.x = lerp(A[1], B[1], u); s.p.y = lerp(A[2], B[2], u); s.p.z = lerp(A[3], B[3], u); }
    const v = Math.min(1, u); s.yaw = A[4] + wrap(B[4] - A[4]) * v; s.aim = lerp(A[5], B[5], v); s.ground = !!(f & 1); s.swim = !!(f & 2); s.sub = !!(f & 4); s.roll = f & 16 ? 1 : 0; s.on = f & 32 ? 1 : f & 64 ? 2 : 0; s.hp = B[7]; s.ch = B[8]; s.aiming = lerp(A[9], B[9], v); s.vx = lerp(A[10], B[10], v); s.vz = lerp(A[11], B[11], v); s.vy = (B[2] - A[2]) / (h || GAP); s.spd = Math.hypot(s.vx, s.vz); s.ink = B[12]; s.bh = f & 128 ? 1 : 0; s.put = f & 256 ? .13 : 0; s.sp = B[17] || 0; s.su = B[18] || 0; s.sl = B[19] || 0; s.wall = B[13] || B[14] ? [B[13], B[14]] : null; const dn = !!(f & 8) && s.hold <= 0; if (dn && !s.down) { s.down = true; s.dt = B[16]; this.fell(s); } else if (!dn) s.down = false; this.carryOf(s, B[15]);
  }
  fell() { } carryOf() { }
  recv(seat, pk) { this.inq.push([seat, pk]); }
  take() { // たまった知らせを 順に あてはめる
    for (const [seat, k] of this.inq) { if (k.n <= (this.seen[seat] ?? -1)) continue; this.seen[seat] = k.n; this.heard(seat); for (const r of k.s || []) if (r[0] !== this.mine) (this.tr[r[0]] ||= new Track()).push(k.t, r); for (const e of k.e || []) try { this.on(seat, e); } catch (q) { this.rx = 0; this.bad = String(q.stack); } if (k.w) this.world(k); } this.inq.length = 0; }
  heard() { }
  show(e) { this.rx = 1; const s = this.P[e[1]], k = e[0]; if (k === 'ink') this.ink(...e.slice(1)); else { if (k === 'fire') this.shots(e); else if (k === 'toss') this.O.push({ p: [...e[2]], v: [...e[3]], t: 0, h: 0, o: e[1], r: e[4], dm: 0, vis: 1 }); else if (k === 'whirl') { const f = clamp(e[5] | 0, 0, 6); super.whirl(e[1], e[2], e[3], e[4], f, +e[6] || 0, +e[7] || 0); this.ev.pop(); } else if (k === 'wind') s.sw = .001; else if (k === 'land') s.land = e[2]; super.e(...e); } this.rx = 0; }
  pack() { const k = { n: this.sn++, t: r3(now()), e: this.out }; this.out = []; return k; }
  tick(send) { const t = now(); if (t - this.st < GAP) return; this.st = t; send(this.pack()); }
}
export class Host extends NetSim {
  constructor(L, o) { super(L, o); this.seats = o.seats; this.P.forEach((s, i) => { if (i !== this.mine && o.seats[i]) { s.net = 1; s.com = false; s.quiet = now(); } }); }
  fwd(k, a) { if (this.fx && (k === 'ink' || k === 'splash')) return false; return WLD.has(k) || super.fwd(k, a); }
  heard(i) { const s = this.P[i]; if (!s || i === this.mine) return; s.quiet = now(); if (!s.net) { s.net = 1; s.com = false; } }
  gone(i) { const s = this.P[i]; if (s && s.net) { s.net = 0; s.com = true; s.quiet = 0; delete this.tr[i]; s.swim = s.sub = false; s.wall = null; s.roll = s.ch = 0; } } // ぬけた人は COM が ひきつぐ
  step(dt, In) { this.take(); for (const s of this.P) if (s.net && now() - s.quiet > 7) this.gone(s.i); super.step(dt, In); for (const s of this.S) if (!s.sent) { s.sent = 1; const o = {}; for (const k in s) if (k !== 'sent') o[k] = r3(s[k]); this.out.push(['S', JSON.stringify(o)]); } for (const r of this.R) if (!r.sent) { r.sent = 1; this.out.push(['R', JSON.stringify({ x: r3(r.x), y: r.y, z: r3(r.z), r: r3(r.r), h: 0 })]); } }
  stepP(s, I, dt) { if (s.net) this.netP(s, dt); else super.stepP(s, I, dt); }
  stepS(dt) { this.fx = this.skip = 1; super.stepS(dt); this.fx = this.skip = 0; } // 落ちてくる物と 波は 全端末が 同じ計算をする
  stepR(dt) { this.skip = 1; super.stepR(dt); this.skip = 0; }
  hurt(s, d, x, z, kb = 0) { if (!s.net) return super.hurt(s, d, x, z, kb); if (this.skip || s.down || this.phase === 'end' || this.phase === 'rest') return false; this.out.push(['hu', s.i, r3(d), r3(x), r3(z), kb]); return true; }
  revive(s, by) { if (!s.net) return super.revive(s, by); if (!s.down || this.vis) return; s.down = false; s.hold = 1; if (by >= 0) this.score[by].r++; this.e('revive', s.i, by); }
  fell(s) { this.score[s.i].dn++; for (let i = 0; i < s.carry; i++) this.egg(s.p.x, s.p.y + .6, s.p.z, 1); s.carry = 0; }
  fin(ok, why) { super.fin(ok, why); this.out.push(['FIN', JSON.stringify({ ok, why, over: this.over, res: this.res, score: this.score, total: this.total, kills: this.kills, got: this.got })]); }
  on(seat, e) { const k = e[0]; if (k === 'h') { const q = this.E.find(q => q.id === e[1]); if (q) this.hit(q, clamp(+e[2] || 0, 0, 600), seat, e[3], e[4], e[5], e[6], e[7], e[8], e[9] || undefined); } else if (k === 'rv') { const m = this.P[e[1]]; if (m) this.revive(m, seat); } else if (k === 'ld') this.cutL(clamp(+e[1] || 0, 0, 200), seat); else if (OWN.has(k)) { this.show(e); if (k === 'sig') this.order(seat, e[2] | 0, e[3]); } }
  world() { }
  pack() {
    const k = super.pack(); k.s = this.P.filter(s => !s.net).map(s => this.row(s)); k.c = this.P.map(s => s.carry); k.w = [this.phase, this.pt, this.wave, this.got, this.need, this.water, this.total, this.t, this.mod, this.sg].map(r3); if (this.ld) k.L = [this.ld.st, this.ld.t, this.ld.h].map(r3); k.g = this.eg.map(g => [g.id, r3(g.x), r3(g.y), r3(g.z), g.st]);
    const odd = this.sn & 1; k.i = this.E.filter(e => !KIND[e.k].big && (e.id & 1) === odd).map(e => e.id); k.E = this.E.filter(e => KIND[e.k].big || (e.id & 1) !== odd).map(e => [e.id, e.k, e.p.x, e.p.y, e.p.z, e.yaw, e.st, e.t, e.jaw, e.ink, Math.ceil(e.hp), (e.climb ? 1 : 0) | (e.gr ? 2 : 0) | (e.wet ? 4 : 0), Math.ceil(Math.max(0, e.sh)), e.k === 13 ? e.ca | 0 : e.bs || 0].map(v => Math.round(v * 100) / 100)); return k;
  }
}
export class Client extends NetSim {
  constructor(L, o) { super(L, o); this.slave = 1; this.P.forEach((s, i) => { s.com = !o.seats[i]; }); this.hs = now(); }
  fwd(k, a) { return super.fwd(k, a) && (k !== 'revive' || a[2] === -2) && !(this.nf && (k === 'ink' || k === 'splash')); }
  heard(i) { if (i === this.o.hostSeat) this.hs = now(); }
  step(dt, In) {
    dt = Math.min(dt, .05); this.take(); this.t += dt; const W = this.W, me = this.P[this.mine]; W.t = this.t; if (this.tw !== undefined) this.water += clamp(this.tw - this.water, -.6 * dt, .6 * dt); W.water = this.water; W.float(dt); this.pt -= dt; if (this.phase !== 'end') this.pt = Math.max(.01, this.pt);
    for (const s of this.P) if (s === me) { const c = s.carry; s.I = In[s.i] || Z; this.stepP(s, s.I, dt); if (!s.down) s.carry = c; } else this.netP(s, dt);
    if (!me.sub && !me.down) { for (const b of this.P) { if (b === me || b.sub) continue; const x = me.p.x - b.p.x, z = me.p.z - b.p.z, d = Math.hypot(x, z); if (d < .5 && d > .001 && Math.abs(me.p.y - b.p.y) < 1) { me.p.x += x / d * (.5 - d) * .4; me.p.z += z / d * (.5 - d) * .4; } } }
    { const g = this.goal, p = me.p; if (Math.abs(p.y - g.y) < 1.1 && (this.phase === 'play' || this.phase === 'ready')) { const x = p.x - g.x, z = p.z - g.z, u = 1.32 - Math.abs(x), v = 1 - Math.abs(z); if (u > 0 && v > 0) u < v ? p.x += Math.sign(x || 1) * u : p.z += Math.sign(z || 1) * v; } }
    this.foes(dt); this.stepC(dt); this.stepL(dt); this.stepB(dt); this.stepO(dt); this.stepV(dt); const all = this.P; this.P = [me]; this.solo = 1; this.stepS(dt); this.stepR(dt); this.solo = 0; this.P = all; for (const g of this.eg) { const k = 1 - Math.exp(-14 * dt); g.x += (g.tx - g.x) * k; g.y += (g.ty - g.y) * k; g.z += (g.tz - g.z) * k; }
  }
  stepS(dt) { this.nf = 1; super.stepS(dt); this.nf = 0; }
  foes(dt) { const t = now(); this.E = this.E.filter(e => !e.dead && !(e.gone && t > e.gone + .4)); for (const e of this.E) { e.age += dt; e.flash = Math.max(0, e.flash - dt * 7); const q = e.tl.get(); if (!q) continue; const [A, B, u, h] = q, v = Math.min(1, u), x = e.p.x, z = e.p.z; e.p.x = lerp(A[2], B[2], u); e.p.y = lerp(A[3], B[3], u); e.p.z = lerp(A[4], B[4], u); e.yaw = A[5] + wrap(B[5] - A[5]) * v; e.vx = (B[2] - A[2]) / (h || GAP); e.vz = (B[4] - A[4]) / (h || GAP); if (e.st !== B[6]) { e.st = B[6]; e.t = B[7]; } else e.t = A[6] === B[6] ? lerp(A[7], B[7], u) : e.t + dt; e.jaw = lerp(A[8], B[8], v); e.ink = B[9]; e.climb = B[11] & 1; e.gr = B[11] & 2 ? 1 : 0; e.wet = B[11] & 4 ? 1 : 0; e.bs = lerp(A[13], B[13], v); } }
  world(k) {
    const [ph, pt, wv, got, need, water, total, t, mod, sg] = k.w.map((v, i) => i ? +v || 0 : v); if (!(wv >= 0 && (this.o.end || wv < 4))) return; if (this.phase !== 'end') { this.phase = ph; if (Math.abs(this.pt - pt) > .25) this.pt = pt; } if (wv !== this.wave) { this.setW(wv); if (wv % 4 === 0 || this.nu()) this.P[this.mine].sp = Math.max(this.P[this.mine].sp, this.nu() ? 1 : SPX); this.swapW(); this.goal = this.gp(this.wi.tide); this.newL(); } if (k.L && this.ld) { const l = this.ld, [a, b, c] = k.L.map(Number); if (l.st !== a) { l.st = a; l.t = b; l.h = c; } } this.mod = mod | 0; this.sg = clamp(sg | 0, 0, 2); if (this.mod === 6 && this.wi.tide !== ORD[this.sg]) this.setT(ORD[this.sg]); this.got = got; this.need = need; this.total = total; if (this.tw === undefined || Math.abs(water - this.water) > 1.2) this.water = water; this.tw = water; { const d = t - this.t; this.t += Math.abs(d) > .5 ? d : d * .1; } k.c.forEach((c, i) => { this.P[i].carry = c; });
    const ids = new Set(k.i || []); for (const r of k.E) { ids.add(r[0]); let e = this.E.find(e => e.id === r[0]); if (!e) { if (this.dead && this.dead.has(r[0])) continue; const K = KIND[r[1]]; if (!K) continue; e = { id: r[0], k: r[1], p: { x: r[2], y: r[3], z: r[4] }, vx: 0, vz: 0, yaw: r[5], hp: r[10], mx: K.hp * this.D.hp, st: r[6], t: r[7], jaw: 0, ink: 0, flash: 0, climb: 0, sh: r[12], side: r[0] & 1 ? 1 : -1, hue: Math.random(), br: .35 + Math.random() * .65, z0: .92 + Math.random() * .16, age: 0, tl: new Track() }; this.E.push(e); } e.gone = 0; e.tl.push(k.t, r); if (r[10] < e.hp - .5 && !(e.lh > now())) e.flash = 1; e.hp = r[10]; e.sh = r[12]; } for (const e of this.E) if (!ids.has(e.id) && !e.gone) e.gone = now(); this.boss = this.E.find(e => e.k === 5 && !e.dead && !e.gone) || null;
    const old = new Map(this.eg.map(g => [g.id, g])); this.eg = k.g.map(([id, x, y, z, st]) => { const g = old.get(id) || { id, x, y, z, t: 0 }; g.tx = x; g.ty = y; g.tz = z; g.st = st; return g; });
  }
  on(seat, e) {
    const k = e[0], me = this.P[this.mine]; if (k === 'h' || k === 'rv') return; if (k === 'S' || k === 'R') { this[k].push(JSON.parse(e[1])); return; } if (k === 'hu') { if (e[1] === this.mine) this.hurt(me, e[2], e[3], e[4], e[5]); return; }
    if (k === 'FIN') { const o = JSON.parse(e[1]), N = q => { const a = {}; for (const k in q) a[k] = Number(q[k]) || 0; return a; }; this.over = { ...N(o.over), why: String(o.why) }; this.over.ok = !!o.ok; this.res = o.res.map(N); this.score = [0, 1, 2, 3].map(i => N(o.score[i])); this.total = +o.total || 0; this.kills = +o.kills || 0; this.got = +o.got || 0; this.phase = 'end'; this.pt = 1e9; super.e('fin', o.ok, o.why); return; } if (k === 'revive' && e[1] === this.mine) { this.revive(me, e[2]); return; } if ((k === 'hit' && e[6] === this.mine) || (k === 'clang' && e[4] === this.mine)) return;
    for (let i = 1; i < e.length; i++) if (typeof e[i] === 'string' && e[i][0] === '@') { const id = +e[i].slice(1); e[i] = this.E.find(q => q.id === id); if (!e[i]) return; } if (k === 'kill') { const q = e[1]; q.dead = 1; (this.dead ||= new Set()).add(q.id); if (q.k === 5) { this.boss = null; this.bossDead = 1; } } if (OWN.has(k) || WLD.has(k)) this.show(e);
  }
  // 自分の弾が 当たった：手ごたえは すぐ返し、結果は 部屋主が 決める
  hit(e, dm, by, x, y, z, dx, dz, pw, m) { if (this.vis || e.dead || (e.k === 5 && e.st === 0) || e.k === 14 && e.st === 5 || under(e) && dm < 150) return false; dm *= gf(this.P[this.mine], 'dm'); this.out.push(['h', e.id, r3(dm), r3(x), r3(y), r3(z), r3(dx), r3(dz), pw || 0, m || 0]); e.flash = 1; e.lh = now() + .5; const l = Math.hypot(dx, dz) || 1, fr = -(dx * Math.sin(e.yaw) + dz * Math.cos(e.yaw)) / l; if (e.k === 4 && e.sh > 0 && fr > .25) { e.flash = .6; e.wf = 1; this.e('clang', x, y, z, by); return true; } let cr = 0; if (e.k === 2 && m === 'm' || m === 'w' || e.k === 15 && e.st !== 3 && m !== 'x') { cr = 1; if (e.k === 15) { this.e('hit', x, y, z, dm, 1, by); return false; } } else { const gd = soft(e, fr, m, pw); if (gd < 1) e.wf = gd ? .7 : 1; if (!gd) { e.flash = .12; this.e('clang', x, y, z, by, e.k); return true; } dm *= gd; if (gd > 1) cr = 1; } if (e.k === 5 && e.jaw > .6) { dm *= 1.6; cr = 1; } this.e('hit', x, y, z, dm, cr, by, dm >= e.hp); return false; }
  revive(s, by) { if (this.vis) return; if (s.i === this.mine) return super.revive(s, by); if (!s.down || s.hold > 0) return; s.down = false; s.hold = 1; this.out.push(['rv', s.i]); }
  cutL(dm, by) { if (this.vis || !this.ld || this.ld.st) return; this.out.push(['ld', r3(dm)]); super.e('clang', this.ld.x, this.ld.y + this.ld.h + .7, this.ld.z, by); }
  egg() { } kill() { } boom() { } spawn() { } fill() { }
  stepV(dt) { for (const w of this.V) { w.t += dt; if (w.f === 5) this.roll5(w, dt); } this.V = this.V.filter(w => w.t < w.T); }
  pack() { const k = super.pack(); k.s = [this.row(this.P[this.mine])]; return k; }
}
// ── 部屋 ──
const clean = s => String(s || '').replace(/[<>&"'`\\]/g, '').slice(0, 10), AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const sdk = () => window.NetDB && !NetDB.LOCAL && !window.firebase ? ['app', 'database'].reduce((p, n) => p.then(() => new Promise((ok, ng) => { const s = document.createElement('script'); s.src = `https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}-compat.js`; s.onload = ok; s.onerror = () => ng(new Error('net')); document.head.append(s); })), Promise.resolve()) : Promise.resolve();
export async function openDB() { if (!window.NetDB) throw new Error('net'); await sdk(); const db = NetDB.open('salvage'); if (!db) throw new Error('net'); return db; }
export class Room {
  constructor(db, cb) { this.db = db; this.cb = cb; this.pid = AB[Math.random() * 32 | 0] + Math.random().toString(36).slice(2, 9); this.offs = []; this.p = {}; this.qo = []; }
  get host() { return !!this.m && this.m.host === this.pid; }
  who(o) { this.me = { name: clean(o.name) || 'ななし', c: o.c, w: o.w, h: o.h | 0, k: o.k | 0, z: String(o.z || ''), j: this.j ||= this.db.now() }; return this.me; }
  async create(o) { this.code = Array.from({ length: 4 }, () => AB[Math.random() * AB.length | 0]).join(''); const R = 'r/' + this.code; this.db.dis(R); await this.db.set(R + '/m', { host: this.pid, st: 'lobby', d: o.d, s: o.s | 0, hw: o.hw | 0, t: this.db.now() }); this.enter(o); this.pub = NetDB.lobby.publish('salvage', this.code, { host: this.me.name, n: 1, max: 4, st: 'lobby' }); NetDB.hub && NetDB.hub.report('salvage', this.code); }
  join(code, o) { this.code = code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4); return new Promise((ok, ng) => { let f = 0; const end = (g, v) => { if (f) return; f = 1; off && off(); g(v); }; const off = this.db.on(`r/${this.code}/m`, 'value', (k, m) => { if (m && m.host) end(ok); else if (!NetDB.LOCAL) end(ng, new Error('none')); }); setTimeout(() => end(ng, new Error('none')), NetDB.LOCAL ? 1500 : 9000); }).then(() => this.enter(o)); }
  enter(o) { const R = 'r/' + this.code; this.db.dis(`${R}/p/${this.pid}`); this.pick(o); this.offs.push(this.db.on(R + '/m', 'value', (k, m) => { if (!m || !m.host) { if (this.m) this.lost(); return; } this.m = m; this.chg(); }), this.db.on(R + '/p', 'value', (k, p) => { this.p = p || {}; this.chg(); })); this.bt = setInterval(() => { this.db.update(`${R}/p/${this.pid}`, { b: this.db.now() }); if (this.host) for (const k in this.p) if (k !== this.pid && this.db.now() - (this.p[k].b || 0) > 25000) this.db.remove(`${R}/p/${k}`); }, 5000); }
  pick(o) { this.db.update(`r/${this.code}/p/${this.pid}`, { ...this.who(o), b: this.db.now() }); }
  // だれが どのキャラか：先に入った人が 先。かぶったら あいている所へ
  seats() { const s = [null, null, null, null]; for (const [id, p] of Object.entries(this.p).filter(q => q[1] && q[1].j).sort((a, b) => a[1].j - b[1].j || (a[0] < b[0] ? -1 : 1)).slice(0, 4)) { let c = clamp(p.c | 0, 0, 3); if (s[c]) c = s.indexOf(null); s[c] = { id, name: clean(p.name), w: clamp(p.w | 0, 0, NW - 1), h: clamp(p.h | 0, 0, 99), k: clamp(p.k | 0, 0, 99), z: String(p.z || '').replace(/[^0-3]/g, '').slice(0, NW) }; } return s; }
  chg() { if (!this.m) return; const st = this.seats(); if (this.host && this.pub) { const n = st.filter(Boolean).length, k = n + this.m.st; if (k !== this.pk) { this.pk = k; this.pub.update({ n, st: this.m.st }); } } if (this.m.st === 'play' && this.m.gid !== this.gid) { this.gid = this.m.gid; const i = this.m.seats.indexOf(this.pid); if (i >= 0) this.go(i); } else if (this.sim instanceof Host) this.sim.seats.forEach((id, i) => { if (id && id !== this.pid && !this.p[id]) this.sim.gone(i); }); this.cb('room'); }
  setS(s) { if (this.host) this.db.update(`r/${this.code}/m`, { s }); }
  setD(d) { if (this.host) this.db.update(`r/${this.code}/m`, { d }); }
  setH(hw) { if (this.host) this.db.update(`r/${this.code}/m`, { hw }); }
  start(w, e, sd = 0, sq = 1) { if (!this.host) return; const st = this.seats(), W = st.map(s => s ? s.w : -1); for (let i = 0; i < 4; i++) if (W[i] < 0) W[i] = [0, 1, 2, 3].sort((a, b) => W.filter(q => q === a).length - W.filter(q => q === b).length || a - b)[0]; if (this.gid) this.db.remove(`r/${this.code}/q${this.gid}`); this.db.update(`r/${this.code}/m`, { st: 'play', gid: (this.gid || 0) + 1, w0: w, e: e ? 1 : 0, seats: st.map(s => s ? s.id : ''), names: st.map(s => s ? s.name : ''), wr: st.map(s => s ? s.k + ',' + s.h + ',' + s.z : '0,0'), wp: sd ? dealt(sd, w) : W, sd, sq }); }
  back() { if (this.host) this.db.update(`r/${this.code}/m`, { st: 'lobby' }); this.stop(); }
  go(i) { this.stop(); this.seat = i; const m = this.m, hs = m.seats.indexOf(m.host); this.q = `r/${this.code}/q${m.gid}/`; this.o = { diff: mix(m.d).join(), human: [i], wpn: m.wp.map(w => clamp(w | 0, 0, NW - 1)), start: m.w0 | 0, end: m.e ? 1 : 0, sd: m.sd | 0, sq: m.sq | 0, place: clamp(m.s | 0, 0, 2), seats: m.seats, hostSeat: hs, names: m.names.map(clean), wr: (m.wr || []).map(v => String(v).split(',').map((q, i) => i > 1 ? q : q | 0)), net: this.host ? Host : Client }; const q0 = this.q; Promise.resolve(this.cb('go', this.o)).then(() => { if (this.q !== q0 || this.end) return; m.seats.forEach((id, k) => { if (!id || k === i) return; const f = (_, v) => { try { this.sim && this.sim.recv(k, JSON.parse(v)); } catch { } }; this.qo.push(this.db.on(q0 + k, 'child_added', f), this.db.on(q0 + k, 'child_changed', f)); }); }); }
  stop() { this.q = null; this.qo.forEach(f => f()); this.qo = []; this.sim = null; }
  tick() { const s = this.sim; if (!s) return; s.tick(k => this.db.set(this.q + this.seat + '/' + k.n % RING, JSON.stringify(k))); if (s instanceof Client && now() - s.hs > 12) this.lost(); }
  lost() { if (this.end) return; this.leave(); this.cb('lost'); }
  leave() { if (this.end) return; this.end = 1; this.stop(); this.offs.forEach(f => f()); clearInterval(this.bt); this.pub && this.pub.close(); const R = 'r/' + this.code; if (this.host) { this.db.undis(R); this.db.remove(R); } else { this.db.undis(`${R}/p/${this.pid}`); this.db.remove(`${R}/p/${this.pid}`); } }
}
