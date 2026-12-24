// ===== おわり：みんなで 引く。1回ごとに 島が つながり、引ききると 夜が 明ける =====
const End = {
  on: null,
  start() { UI.fade(() => this.make()); },
  make() {
    const s = Game.s, I = W.isles[5], a = I.d.ang + Math.PI, fx = Math.cos(a), fz = Math.sin(a), bx = I.cx + fx * I.R * .62, bz = I.cz + fz * I.R * .62; Game.cine = 1; document.body.classList.add('cine'); if (P.mount) P.unmount(); Cr.setPartner(-1); for (const e of Cr.list) if (e.side !== 'base') e.free(); Cr.spawnT = 999; Fx.clear(); for (const n of Fx.nums) n.l = 9;
    if (W.t > .24) W.day++; W.t = .246; P.pos.set(bx, W.h(bx, bz, 99), bz); P.vel.set(0, 0, 0); P.yaw = Math.atan2(fx, fz); W.grass(P.pos, true); const hid = W.nodes.filter(n => !n.dead && dist2(W.nx(n), W.nz(n), bx - fx * 7, bz - fz * 7) < 21); for (const n of hid) { n.pop = .0001; W.setNode(n); }
    // 仲間：1種類 1匹、いつもの 組が 前。綱の 左右に ならぶ
    const seen = new Set(), L = []; for (const m of [...s.team.map(id => Game.mon(id)), ...s.mons]) if (m && !seen.has(m.sp) && L.length < 14) { seen.add(m.sp); L.push(m); } L.sort((p, q) => SP[p.sp].size - SP[q.sp].size); const back = [1.5, 2.1], fr = L.map((m, i) => { const e = Cr.add(m, bx, bz, 'wild'), k = i % 2, sd = k ? 1 : -1, r = Math.max(.5, e.r); back[k] += r; const lat = sd * (r + .5 + i * .16), x = bx - fx * back[k] - fz * lat, z = bz - fz * back[k] + fx * lat; back[k] += r + .15; e.state = 'caught'; e.pos.set(x, W.h(x, z, 99), z); e.yaw = P.yaw; e.pop = .01; e.gt = .5 + i * .16; return e; });
    this.on = { t: 0, ph: 0, n: 0, idle: 0, kick: 0, fx, fz, bx, bz, len: Math.max(...back), fr, ropes: [], hid, cam: 0, q: 0 }; W.scene.add(this.on.tail = this.rope(.045, 0)); UI.end(true); Au.play('warn'); this.say('みんなで さいごの 綱を 引こう', '');
  },
  rope(r, r1) { const m = Fx.mkRope(r); m.userData.r1 = r1; m.material.color.setRGB(2.4, 1.9, 1.1); return m; },
  say(a, b) { UI.endSay(a, b); },
  pull(o) {
    o.idle = 0; o.kick = 1; o.n++; Au.play('yoi', 1 + o.n * .06); Fx.hitStop(.07); Fx.quake(.35 + o.n * .06); for (const e of o.fr) e.sq = -.2; Fx.burst(P.pos.x, P.pos.y + .2, P.pos.z, ['#d8c49a', '#fff'], 12, 4);
    if (o.n <= 5) { const I = W.isles[o.n - 1], m = this.rope(.05, .5); W.scene.add(m); o.ropes.push({ m, I, l: 0 }); Au.play('bell'); this.say(I.d.name, I.d.sub); } else { o.ph = 2; o.t = 0; Au.play('boom'); Au.play('caught'); Fx.hitStop(.16); Fx.quake(1); Fx.wave(P.pos.x, P.pos.y, P.pos.z, 26, '#ffe08a', 1.3); Fx.burst(P.pos.x, P.pos.y + 1.4, P.pos.z, ['#ffd23d', '#fff', '#ff9a6a'], 70, 9, { l: 1.4, g: 4 }); for (const e of o.fr) e.play('joy'); P.joy = 1.5; this.say('', ''); UI.endKey(false); }
  },
  tick(dt) {
    const o = this.on; if (!o) return; o.t += dt; o.q += dt; o.kick = damp(o.kick, 0, 5, dt); const tap = In.hit.atk || In.hit.rope || In.hit.jump || In.hit.use || UI.tap; UI.tap = 0; const { fx, fz } = o, b = P.a.b; if (P.wmesh) P.wmesh.visible = false;
    for (const e of o.fr) { const k = clamp((o.q - e.gt) * 3, 0, 1); if (k > 0 && e.pop < .02) Fx.burst(e.pos.x, e.pos.y + .3, e.pos.z, ['#fff', '#ffe9b0'], 6, 2.5); e.pop = Math.max(.01, k < 1 ? k * (1.25 - .25 * k) : 1); if (o.ph < 2) { if (e.anim !== 'pull') { e.play('pull'); e.at = e.gt; } } else if (!e.anim && chance(dt * .9)) { e.play('joy'); e.vyy = 1; } }
    if (o.ph === 0 && o.t > 2.6) { o.ph = 1; o.t = 0; o.idle = 0; UI.endKey(true); }
    if (o.ph === 1) { o.idle += dt; if (o.t > .3 && (tap && o.idle > .42 || o.idle > (UI.set.autotug ? 1 : 2.8))) this.pull(o); }
    if (o.ph === 2) { W.t = lerp(.246, .288, smooth(.3, 8, o.t)); W.scene.fog.density = lerp(.0032, .0015, smooth(1, 8, o.t)); if (chance(dt * 5)) { const x = P.pos.x + rand(-9, 9), z = P.pos.z + rand(-9, 9); Fx.p(x, P.pos.y + rand(3, 7), z, { c: pick(['#ffd8e4', '#fff3c8', '#ffffff']), vx: rand(-.8, .8), vz: rand(-.8, .8), g: .35, l: 3, s: .055 }); } if (o.t > 4 && !o.s1) { o.s1 = 1; this.say('島は、ひとつに なった。', ''); } if (o.t > 8.5 && !o.s2) { o.s2 = 1; this.say(`仲間 ${Object.keys(Game.s.dex).length}種と、${W.day}日の 旅`, ''); } if (o.t > 13 || (tap && o.t > 1.6)) { this.say('', ''); o.ph = 3; W.t = .288; UI.end(false); UI.show('end'); Au.play('fan'); } }
    // 主人公：うしろへ たおれて 引く
    P.pos.y = W.h(o.bx, o.bz, 99); P.a.g.position.copy(P.pos); P.a.g.rotation.y = P.yaw; if (o.ph < 2) { b.body.rotation.x = -.26 - o.kick * .32; b.a0.rotation.x = b.a1.rotation.x = -1.35 + o.kick * .5; if (b.l0) { b.l0.rotation.x = -.5 - o.kick * .2; b.l1.rotation.x = .1; } } else { const j = Math.abs(Math.sin(o.t * 5)) * clamp(1 - (o.t - 1.8), 0, 1); P.a.g.position.y += j * .45; b.a0.rotation.x = b.a1.rotation.x = lerp(-2.75, -.1, smooth(1.9, 2.8, o.t)); b.a0.rotation.z = .3; b.a1.rotation.z = -.3; }
    // 綱：手もとで 1本に まとまり、島へ のびる
    const gy = P.pos.y, h = new T.Vector3(o.bx + fx * (.62 - o.kick * .3), gy + 1.05, o.bz + fz * (.62 - o.kick * .3)); o.tail.visible = o.ph < 2; const ex = o.bx - fx * o.len, ez = o.bz - fz * o.len; Fx.setRope(o.tail, h, new T.Vector3(ex, W.h(ex, ez, 99) + .5, ez), .15, 0, '#ffd98a');
    for (const r of o.ropes) { r.m.visible = o.cam !== 1; r.l = Math.min(1, r.l + dt * 1.5); const k = 1 - Math.pow(1 - r.l, 3), I = r.I, e = new T.Vector3(I.cx, I.y + Math.max(9, W.lh(I, 0, 0) + 5), I.cz).sub(h).multiplyScalar(k).add(h); Fx.setRope(r.m, h, e, -(15 - o.kick * 6) * k, 0, '#ffd98a'); if (r.l >= 1 && !r.d) { r.d = 1; Au.play('hook'); Fx.quake(.25); } }
    this.camera(o, dt);
  },
  camera(o, dt) { // 引く間は 肩ごし → 顔 → 高く 上がって 島ぜんぶ
    const c = Game.cam, { fx, fz } = o, sx = -fz, sz = fx, y = P.pos.y, at = (f, s, h) => new T.Vector3(o.bx + fx * f + sx * s, y + h, o.bz + fz * f + sz * s); let p, l, cut = 0; const n = o.ph < 2 ? 0 : o.t < 3.2 ? 1 : 2;
    if (n === 0) { const z = Math.min(1, o.q / 5); p = at(-o.len * .6 - 5 + o.n * .2, -5.2 + z, 5.4 - o.n * .1); l = at(6, .9, 1.6); } else if (n === 1) { p = at(5.2 - o.t * .3, 1.1, 2.1); l = at(-2.4, 0, 1.2); } else { const k = smooth(3.2, 12.5, o.t); p = at(-o.len * .5 - 7 - k * 26, -4 + k * 9, 4.5 + k * 27); l = at(30 + k * 40, 0, 1 - k * 8); }
    if (o.cam !== n) { o.cam = n; cut = 1; } if (cut || o.q < dt * 2) { c.position.copy(p); o.look = l.clone(); } else { c.position.lerp(p, 1 - Math.exp(-3 * dt)); o.look.lerp(l, 1 - Math.exp(-3.5 * dt)); } const gy = W.h(c.position.x, c.position.z, 99) + .7; if (c.position.y < gy) c.position.y = gy; const s = Fx.shake * Fx.shake * .3; c.position.y += Math.sin(o.q * 62) * s; c.lookAt(o.look); const f = n === 1 ? 42 : 54; if (c.fov !== f) { c.fov = f; c.updateProjectionMatrix(); }
  },
  clear() { const o = this.on; if (!o) return; for (const e of o.fr) e.free(); for (const r of [...o.ropes.map(r => r.m), o.tail]) { W.scene.remove(r); r.geometry.dispose(); r.material.dispose(); } for (const n of o.hid) { n.pop = undefined; W.setNode(n); } W.scene.fog.density = .0032; this.on = null; if (P.wmesh) P.wmesh.visible = true; UI.end(false); Game.cine = 0; Cr.spawnT = 1; P.camSm = undefined; P.cy = P.yaw; P.cp = .16; Game.cam.fov = 54; Game.cam.updateProjectionMatrix(); if (Game.s.team.length) Cr.setPartner(Math.min(Game.s.cur, Game.s.team.length - 1)); Game.save(); }
};
