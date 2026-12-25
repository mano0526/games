// ===== 10e_hearth.js : まもりの灯 と よび火の夜（拠点をそだてる） =====
// 灯：まわりで 敵が生まれない。段（1〜4）を上げると 広がり、体力がもどる・畑がそだつ・足がはやくなる。
// 段を上げるには ①くらしの物を まわりに そろえる ②供え物 ③「よび火」をともして 夜の3〜5波を しのぐ。自分で えらんだ夜にだけ 来る。
// 負けても 灯が 消えるだけ（段は のこる。石炭で つけ直せる）。家や ブロックは こわされない。朝まで もちこたえれば 勝ち。
const H_RAD = [0, 20, 32, 44, 60], H_NEED = [0, 0, 8, 14, 20], H_GAIN = ['', 'まわりに 敵が 生まれない', '中にいると 体力が もどる', '畑が はやく そだつ', '中では 足が はやい'];
const H_COST = [null, null, [I.iron_ingot, 8], [I.gold_ingot, 6], [I.diamond, 3], [I.jade, 5]], H_WAVES = [0, 0, 3, 4, 5, 5];
KM[B.tomoshibi] = KM[B.tomoshibi_off] = K_POLL;
// くらしの物の 組：作って置いた物だけを数え、色ちがい・木の種類ちがいは 1種類とする
const DECO = {};
(function () {
  const out = new Set(); for (const r of RECIPES) if (isBlk(r.out)) out.add(r.out); for (const k in SMELT) if (isBlk(SMELT[k][0])) out.add(SMELT[k][0]);
  for (const id of out) { const b = BLOCKS[id], k = b.key, s = b.shape; if (id === B.tomoshibi || KM[id] & K_WIRE || k === 'torch') continue;
    DECO[id] = s === S_DOOR || (s >= S_SLAB && s <= S_SIGN) ? 's' + s : /^(wool|carpet|concrete|stained|glass_|terracotta|planks|kabe)/.test(k) ? k.split('_')[0] : 'b' + id; }
  DECO[B.farmland] = 'hatake';
})();
const HEARTH = {
  list: [], at: -1, w: null, pulse: 0,
  find(w) {   // 近くの灯の一覧（チャンクの からくり表 c.mech から）
    if (this.w === w && w.tick - this.at < 40 && w.tick >= this.at) return this.list; this.w = w; this.at = w.tick; const L = []; const pc = Math.floor(player.x) >> 4, pz = Math.floor(player.z) >> 4;
    for (let cz = pz - 8; cz <= pz + 8; cz++) for (let cx = pc - 8; cx <= pc + 8; cx++) { const c = w.getChunk(cx, cz); if (!c || !c.mech || !c.mech.size) continue; for (const [i, id] of c.mech) if (id === B.tomoshibi) L.push({ x: cx * 16 + (i & 15), y: i >> 8, z: cz * 16 + ((i >> 4) & 15), lv: clamp(c.meta[i] & 7, 1, 4) }); }
    this.list = L; return L;
  },
  // その場所を まもっている灯（いちばん段の高いもの）
  guard(w, x, y, z) { let b = null; if (w.dim) return null; for (const h of this.find(w)) if (Math.hypot(h.x + 0.5 - x, h.z + 0.5 - z) < H_RAD[h.lv] && Math.abs(h.y - y) < H_RAD[h.lv] && (!b || h.lv > b.lv)) b = h; return b; },
  deco(w, x, y, z) { const S = new Map(); for (let b = -5; b <= 8; b++) for (let c = -10; c <= 10; c++) for (let a = -10; a <= 10; a++) { const id = w.getBlock(x + a, y + b, z + c), g = id ? DECO[id] : 0; if (g && !S.has(g)) S.set(g, id === B.farmland ? I.iron_hoe || B.farmland : id); } return S; },
  tick(w) {
    RAID.tick(w); if (w.tick % 20 || player.dead || player.mode !== 0) return; const h = this.guard(w, player.x, player.y, player.z); this.cur = h; if (!h) return;
    if (h.lv >= 2 && player.hp < player.maxHp() && w.tick % 60 === 0) { player.hp = Math.min(player.maxHp(), player.hp + 1); fxPuff(player.x, player.y + 1, player.z, 4, 1, 0.75, 0.35, { glow: true, speed: 0.5, life: 0.8, size: 0.06, up: 1, grav: 0, spread: 0.6 }); }
    if (h.lv >= 4) player.fx.speed = Math.max(player.fx.speed || 0, 30);
    if (h.lv >= 3 && (!w.net || w.net.owns(h.x >> 4, h.z >> 4))) for (let i = 0; i < 14; i++) { const x = h.x + rnd(33) - 16, z = h.z + rnd(33) - 16; for (let y = h.y + 5; y > h.y - 6; y--) { const id = w.getBlock(x, y, z); if (!id) continue; if (SHAPE[id] === S_CROP) { const m = w.getMeta(x, y, z); if (m < 3 && Math.random() < 0.12) { w.setBlock(x, y, z, id, m + 1); fxPuff(x + 0.5, y + 0.4, z + 0.5, 4, 1, 0.85, 0.4, { glow: true, speed: 0.5, life: 0.7, size: 0.05, up: 0.8, grav: 0 }); } } break; } }
  },
  draw(w, cam, dt) {   // 灯の上に のぼる光。段が高いほど 高い
    if (w.dim) return; const dk = 1 - w.dayFactor() * 0.75;
    for (const h of this.find(w)) { const d = Math.hypot(h.x - player.x, h.z - player.z); if (d > 110) continue; const X = h.x + 0.5, Z = h.z + 0.5, n = 2 + h.lv * 2, p = (0.36 + 0.06 * Math.sin(R.time * 1.7)) * dk;
      for (let j = 0; j < n; j++) { const f = p * (1 - j / n); WX.seg(cam, X, h.y + 1 + j * 1.6, Z, X, h.y + 2.6 + j * 1.6, Z, 0.16, f, f * 0.72, f * 0.32); }
      if (d < 30 && Math.random() < dt * 5) fxPuff(X, h.y + 1.1, Z, 1, 1, 0.7, 0.3, { glow: true, speed: 0.3, life: 1.3, size: 0.045, up: 1.3, grav: 0, spread: 0.2 }); }
  }
};
const RAID = {
  on: false, h: null, wave: 0, waves: 0, hp: 0, max: 0, t: 0, gap: 0, mobs: [], seen: null, far: 0, qu: [], T: null, hurt: 0,
  calm() { return game.diff === 0 || game.rules.mobs === false || player.mode !== 0; },   // 敵が 出ない設定では たたかいなし（供え物だけ）
  // はじめられない理由（null＝できる）
  why(w, x, y, z, lv) {
    if (this.on || (this.seen && game.sessionT - this.seen.at < 60)) return 'いま まもっている最中'; if (w.dim) return 'この世界では ともせない'; if (!WX.open(w, x, y + 1, z)) return '空が 見える所に 置こう';
    if (lv < 4 && HEARTH.deco(w, x, y, z).size < H_NEED[lv + 1]) return 'くらしの物が たりない'; const c = H_COST[lv + 1]; if (player.mode === 0 && player.countSpec(c[0]) < c[1]) return '供え物が たりない';
    if (!this.calm() && !(w.time > 12300 && w.time < 20000)) return '夜に なったら（日ぐれ〜真夜中）'; return null;
  },
  start(w, x, y, z, lv) {
    if (this.why(w, x, y, z, lv)) { sfx('deny', 0.4); return; } const c = H_COST[lv + 1]; if (player.mode === 0) player.consumeSpec(c[0], c[1]);
    this.h = { x, y, z, lv }; if (this.calm()) { this.win(w); return; }   // へいわ・クリエイティブでは 供え物だけで よい
    this.on = true; this.wave = 0; this.waves = H_WAVES[lv + 1]; this.hp = this.max = lv === 1 ? 150 : 100 + lv * 20; this.gap = 100; this.mobs = []; this.qu = []; this.far = 0; this.t = 0; this.T = { hearth: true, x: x + 0.5, y, z: z + 0.5, h: 1, hw: 0.4, dead: false, mode: 0, pid: '' };
    ui.dayBanner('よび火の夜'); ui.toast('敵が 灯を けしに来る。灯を まもろう！', 5); sfx('redmoon', 0.9); this.fx(x, y, z, 40, 1, 0.45, 0.2); this.send(w);
  },
  fx(x, y, z, n, r, g, b) { fxPuff(x + 0.5, y + 1, z + 0.5, n, r, g, b, { glow: true, speed: 4, life: 1.2, size: 0.1, up: 3, grav: 3 }); },
  // 敵の ねらい：近くに人がいれば人、いなければ 灯
  target(e, T, d) { return !this.on || (T && !T.dead && T.mode === 0 && d < (e.type === 'yumikage' ? 40 : 6)) ? T : this.T; },
  hit(a, fx, fz) {
    if (!this.on) return; this.hp -= a * 0.8; this.hurt = 8; const h = this.h; sfxAt('knock', h.x, h.y, h.z); sfxAt('spark', h.x, h.y, h.z); this.fx(h.x, h.y, h.z, 9, 1, 0.5, 0.2); if (Math.hypot(player.x - h.x, player.z - h.z) < 12) game.shake = Math.max(game.shake, 0.08);
  },
  spawnWave(w) {
    this.wave++; const h = this.h, lv = h.lv, pn = net.on ? [...net.peers.values()].filter(p => p.dim === w.dim && net.fresh(p) && Math.hypot(p.x - h.x, p.z - h.z) < 64).length : 0;
    let n = Math.round(([0, 1.1, 2.2, 2.8, 7][lv] + this.wave * (lv < 3 ? 1 : 0.8)) * [0, 0.75, 1, 1.25][game.diff] * (1 + pn * 0.5)); n = Math.min(n, 18); const a0 = Math.random() * 6.283, P = this.wave === 1 ? ['zombi', 'zombi', 'shade'] : this.wave === 2 ? ['zombi', 'shade', 'yumikage', 'gaikotsu'] : ['zombi', 'gaikotsu', 'yumikage', 'oogumo', 'shade'];
    for (let i = 0; i < n; i++) this.qu.push({ t: 30 + i * 9, type: P[Math.floor(Math.random() * P.length)], a: a0 + (Math.random() - 0.5) * (this.wave > 2 ? 6.28 : 1.6) });   // はじめの2波は だいたい 同じ方角から来る
    ui.dayBanner(this.wave === this.waves ? 'さいごの波' : '第' + this.wave + '波'); sfx('summon', 0.9);
  },
  place(w, q) {
    const h = this.h; for (let k = 0; k < 14; k++) { const r = 15 + Math.random() * 6, a = q.a + (Math.random() - 0.5) * 0.12 * k, x = Math.floor(h.x + Math.cos(a) * r), z = Math.floor(h.z + Math.sin(a) * r); if (!w.isLoaded(x, z)) continue; const y = w.surfaceY(x, z); if (y < 1 || Math.abs(y - h.y) > 12 || FLUID[w.getBlock(x, y, z)] || ISLEAF[w.getBlock(x, y, z)]) continue;
      const e = spawnMob(q.type, x + 0.5, y + 1.01, z + 0.5); e.raid = 1; e.best = 99; e.stuck = 0; if (q.type === 'oogumo') e.mad = 9999; if (q.type === 'zombi') e.fuse = 24; this.mobs.push(e); fxPuff(x + 0.5, y + 1.6, z + 0.5, 22, 0.55, 0.2, 0.8, { glow: true, speed: 2, life: 0.9, size: 0.11, up: 2, grav: 1 }); return true; }
    return false;
  },
  tick(w) {
    if (this.hurt > 0) this.hurt--; if (!this.on) return; const h = this.h, id = w.getBlock(h.x, h.y, h.z); if (id !== B.tomoshibi && w.isLoaded(h.x, h.z)) { this.end(w, false); return; }
    if (Math.hypot(player.x - h.x, player.z - h.z) > 80) { if (++this.far > 200) { this.end(w, false, '灯から はなれすぎて、火が きえてしまった'); return; } if (this.far === 1) ui.toast('灯から はなれすぎ！ もどろう', 4); } else this.far = 0;
    for (let i = this.qu.length - 1; i >= 0; i--) { const q = this.qu[i]; if (--q.t <= 0) { this.place(w, q); this.qu.splice(i, 1); } }
    this.mobs = this.mobs.filter(e => !e.dead && e.hp > 0);
    if (w.tick % 20 === 0) for (const e of this.mobs) {   // かべや 穴で 進めない敵は 8秒で「かげわたり」して 近づく（かべは 時間かせぎに なる）
      const T = mobTarget(e), d = Math.hypot(T.x - e.x, T.y - e.y, T.z - e.z); if (d < e.best - 0.7 || d < 2.4) { e.best = Math.min(e.best, d); e.stuck = 0; } else if (++e.stuck >= 8) {
        e.stuck = 0; e.best = 99; const r = Math.max(2.2, d - 7), a = Math.atan2(e.z - h.z, e.x - h.x) + (Math.random() - 0.5); for (let k = 0; k < 8; k++) { const x = h.x + 0.5 + Math.cos(a + k * 0.8) * r, z = h.z + 0.5 + Math.sin(a + k * 0.8) * r, y = findFloor(w, Math.floor(x), h.y + 3, Math.floor(z)); if (y === null || Math.abs(y - h.y) > 4) continue; fxPuff(e.x, e.y + 1, e.z, 16, 0.4, 0.2, 0.7, { glow: true, speed: 2, life: 0.7, size: 0.1 }); e.x = e.px = Math.floor(x) + 0.5; e.y = e.py = y + 0.01; e.z = e.pz = Math.floor(z) + 0.5; e.vx = e.vy = e.vz = 0; fxPuff(e.x, e.y + 1, e.z, 16, 0.4, 0.2, 0.7, { glow: true, speed: 2, life: 0.7, size: 0.1 }); sfxAt('summon', e.x, e.y, e.z); break; } }
    }
    if (this.hp <= 0) { this.end(w, false); return; }
    const left = this.mobs.length + this.qu.length;
    if (this.gap > 0) { if (--this.gap === 0) this.spawnWave(w); } else if (left === 0) { if (this.wave >= this.waves) { this.end(w, true); return; } this.gap = 100; this.hp = Math.min(this.max, this.hp + this.max * 0.15); sfx('treasure', 0.7); ui.toast('しのいだ！ つぎの波まで 5秒', 3); }
    if (w.time > 23000) { this.end(w, true, '朝まで まもりきった！'); return; }
    if (w.tick % 10 === 0) this.send(w);
  },
  end(w, ok, msg) {
    this.on = false; const h = this.h; for (const e of this.mobs) if (!e.dead) { e.raid = 0; if (e.hp > 0) { e.dead = true; e.noCredit = true; fxPuff(e.x, e.y + 1, e.z, 14, 0.4, 0.3, 0.6, { glow: true, speed: 2, life: 0.8, size: 0.1, up: 1.5 }); } } this.mobs = []; this.qu = [];
    if (ok) this.win(w, msg); else { if (w.getBlock(h.x, h.y, h.z) === B.tomoshibi) w.setBlock(h.x, h.y, h.z, B.tomoshibi_off, h.lv, 1); HEARTH.at = -99; ui.dayBanner('灯が きえた…'); ui.toast(msg || '段は そのまま。石炭で つけ直して、また いどめる', 6); sfx('fizz', 0.9); this.fx(h.x, h.y, h.z, 30, 0.4, 0.4, 0.45); }
    this.send(w, ok ? 'win' : 'lose');
  },
  win(w, msg) {
    const h = this.h, up = h.lv < 4, lv = up ? h.lv + 1 : 4; w.setBlock(h.x, h.y, h.z, B.tomoshibi, lv, 1); HEARTH.at = -99; ui.flash(); sfx('victory'); game.shake = Math.max(game.shake, 0.3); ui.dayBanner(up ? 'まもりの灯 ' + lv + 'の段' : 'まもりきった！'); ui.toast((msg ? msg + ' ' : '') + (up ? H_GAIN[lv] + '・' + H_RAD[lv] + 'マスまで 広がった' : 'ほうびを うけとろう'), 6);
    for (let i = 0; i < 5; i++) fxPuff(h.x + 0.5 + (Math.random() - 0.5) * 5, h.y + 4 + Math.random() * 4, h.z + 0.5 + (Math.random() - 0.5) * 5, 26, Math.random() * 0.5 + 0.5, Math.random() * 0.6 + 0.4, Math.random(), { glow: true, speed: 6, life: 1.3, size: 0.1, grav: 5 });
    if (!this.calm()) { const L = [[I.jade, 2 + h.lv], [I.glow_dust, 3 + h.lv], [I.arrow, 8]]; if (!up || Math.random() < 0.3 * h.lv) L.push([I.diamond, up ? 1 : 2]); if (!up && Math.random() < 0.25) L.push([I.golden_apple, 1]); for (const [id, n] of L) if (id) spawnDrop(h.x + 0.5, h.y + 1.3, h.z + 0.5, id, n, 0); spawnXp(h.x + 0.5, h.y + 1.6, h.z + 0.5, 15 + h.lv * 15); game.unlock('raid'); }
    if (lv >= 4) game.unlock('tomo4');
  },
  // みんなの世界：灯の体力と 波を 近くの人の画面にも出す（たたかいを動かすのは よび火をともした人の端末だけ）
  send(w, s) {
    if (!net.on) return; const h = this.h; for (const p of net.peers.values()) if (p.dim === w.dim && net.fresh(p) && Math.hypot(p.x - h.x, p.z - h.z) < 96) net.dm(p.pid, { t: 'raid', p: [h.x, h.y, h.z], w: this.wave, W: this.waves, h: Math.round(this.hp), m: this.max, n: this.mobs.length + this.qu.length, s: s || '' });
  },
  recv(m, from) {
    if (!Array.isArray(m.p) || !m.p.every(v => Number.isFinite(v))) return; const o = this.seen, nw = !o || game.sessionT - o.at > 200;
    if (m.s) { this.seen = null; const [x, y, z] = m.p; if (m.s === 'win') { ui.dayBanner('まもりきった！'); sfx('victory'); ui.flash(); this.fx(x, y, z, 40, 1, 0.8, 0.4); if (Math.hypot(player.x - x, player.z - z) < 48 && player.mode === 0 && !player.dead) { player.addXp(20); game.unlock('raid'); } } else { ui.dayBanner('灯が きえた…'); sfx('fizz', 0.9); } HEARTH.at = -99; return; }
    this.seen = { at: game.sessionT, wave: m.w | 0, waves: m.W | 0, hp: +m.h || 0, max: +m.m || 1, n: m.n | 0 };
    if (nw) { ui.dayBanner('よび火の夜'); ui.toast(from.name + ' が よび火を ともした。灯を まもろう！', 5); sfx('redmoon', 0.9); } else if (o && this.seen.wave > o.wave) { ui.dayBanner(this.seen.wave === this.seen.waves ? 'さいごの波' : '第' + this.seen.wave + '波'); sfx('summon', 0.9); }
  },
  view() { if (this.on) return { wave: this.wave, waves: this.waves, hp: this.hp, max: this.max, n: this.mobs.length + this.qu.length, gap: this.gap }; const s = this.seen; return s && game.sessionT - s.at < 100 ? s : null; }
};
