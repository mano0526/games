# ゾンビ・ガイコツ・オオグモ、日がわりの夜、骨とこやし（1人用）。時間は game.tick を まとめて呼んで 進める
import asyncio
from lib import Sess
K = 'window.__kk'; ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print('OK ' if c else 'NG ', n, x)
async def main():
    s = await Sess().start(640, 360)
    await s.ev(f"() => {{ const k = {K}; k.settings.viewDist = 4; }}"); await s.new_world('777', mode=0, diff=2)
    await s.ev(f"""() => {{ const k = {K}, w = k.world, p = k.player, B = k.B; k.R.skip = true; k.WX.force = 0; k.game.rules.mobs = true; const x = Math.floor(p.x), y = 90, z = Math.floor(p.z); window.__o = [x, y, z];
      for (let a = -18; a <= 18; a++) for (let b = -18; b <= 18; b++) {{ w.setBlock(x + a, y - 1, z + b, B.grass, 0); w.setBlock(x + a, y - 2, z + b, B.stone, 0); }}
      window.__clr = () => {{ for (const e of k.ents) e.dead = true; }};
      window.__put = (dx, dz) => {{ p.x = x + .5 + dx; p.y = y; p.z = z + .5 + dz; p.vx = p.vy = p.vz = 0; p.hp = 20; p.food = 20; }};
      window.__t = (n, f) => {{ for (let i = 0; i < n; i++) {{ w.time = 17000; p.hp = Math.max(p.hp, 12); k.game.tick(); if (f && f(i)) return i; }} return -1; }};
      window.__sp = (t, dx, dz) => {{ const e = k.spawnMob(t, x + .5 + dx, y, z + .5 + dz); return e; }}; __put(0, 0); __clr(); }}""")
    # ゾンビ
    r = await s.ev("""() => { __clr(); __put(0, 0); const e = __sp('zombi', 0, -8); e.fuse = 40; const z0 = e.z; __t(30); const still = Math.abs(e.z - z0) < .01; const hit = __t(400, () => window.__kk.player.hp < 20); return [still, e.fuse, hit]; }""")
    check('ゾンビ：はい出ている間は 動かない → 歩いてきて たたく', r[0] and r[1] == 0 and r[2] > 60, r)
    r = await s.ev("""() => { const k = window.__kk; __clr(); __put(0, 0); const L = [0, 1, 2].map(i => __sp('zombi', i * 2 - 2, -14)); __t(4); const v0 = L.map(e => e.mad); k.hurtMob(L[0], 2, k.player.x, k.player.z); __t(20); const sp = Math.hypot(L[2].vx, L[2].vz); return [v0, L.map(e => e.mad > 0), +sp.toFixed(2)]; }""")
    check('ゾンビ：1体をたたくと なかまが おこって 速くなる', all(r[1]) and not any(r[0]) and r[2] > 2.4, r)
    r = await s.ev("""() => { const k = window.__kk, w = k.world, B = k.B, o = __o; __clr(); __put(0, 0); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let y = 0; y < 4; y++) if (Math.abs(a) === 2 || Math.abs(b) === 2 || y === 3) w.setBlock(o[0] + a, o[1] + y, o[2] + b, B.planks_oak || B.planks, 0);
      const D = k.BLOCKS.findIndex(b => b && b.shape === 10); for (const y of [1, 0]) w.setBlock(o[0], o[1] + y, o[2] - 2, 0, 0, 1); w.setBlock(o[0], o[1], o[2] - 2, D, 0, 1); w.setBlock(o[0], o[1] + 1, o[2] - 2, D, 8, 1); const has = w.getBlock(o[0], o[1], o[2] - 2); let kn = 0; const pl = k.audio.play; k.audio.play = function (n) { if (n === 'knock') kn++; }; if (!k.audio.ctx) k.audio.unlock();
      const e = __sp('zombi', 0, -6); __sp('gaikotsu', 1, -6); __sp('oogumo', -1, -7).mad = 999; k.player.hp = 20; __t(500); k.audio.play = pl; const r = [kn, w.getBlock(o[0], o[1], o[2] - 2) === D, k.player.hp, has, D, e.z - o[2], e.hitH];
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let y = 0; y < 4; y++) w.setBlock(o[0] + a, o[1] + y, o[2] + b, 0, 0); return r; }""")
    check('家の中は 安全：とびらを たたくが こわれない・けがなし', r[0] >= 2 and r[1] and r[2] == 20, r)
    # ガイコツ
    r = await s.ev("""() => { const k = window.__kk, p = k.player; __clr(); __put(0, 0); const e = __sp('gaikotsu', 0, -9); __t(2); k.hurtMob(e, 50, p.x, p.z); const a = [e.dead, e.fuse, e.hp]; __t(30); const b = [e.fuse > 20, Math.hypot(e.vx, e.vz) < .2]; __t(60); const c = [e.fuse, e.hp, e.dead]; k.hurtMob(e, 50, p.x, p.z); __t(12); k.hurtMob(e, 1, p.x, p.z); __t(20); return [a, b, c, e.dead, k.ents.filter(i => i.kind === 'item' && i.id === k.I.hone && !i.dead).length]; }""")
    check('ガイコツ：くずれる → 4秒で 組みなおす', r[0][0] is False and r[0][1] >= 1 and all(r[1]) and r[2][0] == 0 and r[2][1] == 9 and not r[2][2], r)
    check('ガイコツ：くずれている間に たたくと たおれて 骨を落とす', r[3] and r[4] >= 1, r[3:])
    r = await s.ev("""() => { const k = window.__kk, w = k.world; __clr(); __put(0, 0); const e = __sp('gaikotsu', 0, -9); e.hp = 3; for (let i = 0; i < 90; i++) { w.time = 6000; k.game.tick(); } return [e.dead || e.hp <= 0, e.fuse]; }""")
    check('ガイコツ：日の光で もえた時は そのまま たおれる', r[0] and r[1] == 0, r)
    # オオグモ
    r = await s.ev("""() => { const k = window.__kk, w = k.world, o = __o, B = k.B; __clr(); __put(0, 4); for (let a = -4; a <= 4; a++) for (let y = 0; y < 5; y++) w.setBlock(o[0] + a, o[1] + y, o[2] - 3, B.stone, 0);
      const e = __sp('oogumo', 0, -7); let top = 0, cl = 0; const got = __t(300, () => { top = Math.max(top, e.y); cl = Math.max(cl, e.climb); return e.z > o[2] - 2; }); const r = [got, +(top - o[1]).toFixed(1), +cl.toFixed(2)]; for (let a = -4; a <= 4; a++) for (let y = 0; y < 5; y++) w.setBlock(o[0] + a, o[1] + y, o[2] - 3, 0, 0); return r; }""")
    check('オオグモ：高さ5の かべを のぼって こえる', r[0] > 0 and r[1] >= 4.9 and r[2] > 0.6, r)
    r = await s.ev("""() => { const k = window.__kk, w = k.world, p = k.player; __clr(); __put(0, 0); const e = __sp('oogumo', 0, -5); for (let i = 0; i < 160; i++) { w.time = 6000; k.game.tick(); } const calm = p.hp; k.hurtMob(e, 1, p.x, p.z); let hit = -1; for (let i = 0; i < 200; i++) { w.time = 6000; k.game.tick(); if (p.hp < 20) { hit = i; break; } } return [calm, hit]; }""")
    check('オオグモ：昼は おとなしい。たたくと おこる', r[0] == 20 and r[1] >= 0, r)
    # 出る割合
    r = await s.ev("""() => { const k = window.__kk, c = {}; for (const L of ['SPAWN_NIGHT', 'SPAWN_RED', 'SPAWN_CAVE']) { const q = c[L] = {}; for (let i = 0; i < 3000; i++) { const t = k.pickW(k[L]); q[t] = (q[t] || 0) + 1; } } return c; }""")
    check('夜・赤い月・洞窟で 出る敵の割合が ちがう', r['SPAWN_RED']['zombi'] > r['SPAWN_NIGHT']['zombi'] * 1.4 and r['SPAWN_CAVE']['gaikotsu'] > 500 and len(r['SPAWN_NIGHT']) == 8, r['SPAWN_NIGHT'])
    # 日がわりの夜
    r = await s.ev("""() => { const k = window.__kk; const L = []; for (let d = 1; d <= 400; d++) L.push(k.nightKind(777, d)); let same = 0; for (let i = 2; i < L.length; i++) if (L[i] && L[i] === L[i - 1]) same++; return [L.slice(0, 12), [0, 1, 2, 3, 4].map(q => L.filter(v => v === q).length), same, k.nightKind(777, 9) === k.nightKind(777, 9)]; }""")
    check('最初の夜は 流れ星・4日目は 赤い月・同じ夜は つづかない・ふつうの夜は 半分ほど', r[0][0] == 3 and r[0][3] == 1 and r[2] == 0 and 140 < r[1][0] < 240, r)
    r = await s.ev("""() => { const k = window.__kk, N = k.NIGHT, w = k.world; const out = []; __clr(); __put(0, 0); k.game.rules.mobs = false;
      for (const q of [1, 2, 3, 4]) { N.reset(); N.force = q; w.day = 5; k.player.hp = 10; const n0 = k.ents.filter(e => e.kind === 'item').length; for (let i = 0; i < 400; i++) { w.time = 17000; k.game.tick(); N.frame(w, .05); N.draw(w, k.player, .05); } out.push([+k.R.moonRed.toFixed(2), +k.R.aurora.toFixed(2), k.player.hp, k.ents.filter(e => e.kind === 'item').length - n0, +N.cap(w).toFixed(2), !!N.star]); __clr(); k.game.tick(); }
      N.force = 0; k.game.rules.mobs = true; return out; }""")
    check('赤い月：空が赤い・敵の上限が ふえる', r[0][0] > 0.9 and r[0][4] > 1.3, r[0]); check('オーロラ：空に出る・体力が もどる・敵が へる', r[1][1] > 0.9 and r[1][2] > 10 and r[1][4] < 0.5, r[1])
    check('流れ星：1晩に1つ 宝が落ちる', r[2][3] >= 3 and r[2][5], r[2]); check('ほたる：敵が 少し へる', 0.6 < r[3][4] < 0.8, r[3])
    # こやし
    r = await s.ev("""() => { const k = window.__kk, w = k.world, p = k.player, B = k.B, o = __o; __clr(); __put(0, 0); p.inv.fill(null); p.inv[0] = { id: k.I.koyashi, n: 20, d: 0 }; p.sel = 0; const T = (x, y, z) => ({ x, y, z, nx: 0, ny: 1, nz: 0, id: w.getBlock(x, y, z), meta: w.getMeta(x, y, z), t: 2 });
      w.setBlock(o[0] + 2, o[1] - 1, o[2], B.farmland, 7); w.setBlock(o[0] + 2, o[1], o[2], B.wheat_crop, 0); p.target = T(o[0] + 2, o[1], o[2]); p.targetMob = null; const u = p.use(w), m = w.getMeta(o[0] + 2, o[1], o[2]);
      w.setBlock(o[0] - 5, o[1], o[2], B.sapling_oak, 0); let tr = 0; for (; tr < 12 && w.getBlock(o[0] - 5, o[1], o[2]) === B.sapling_oak; tr++) { p.target = T(o[0] - 5, o[1], o[2]); p.use(w); }
      p.target = T(o[0] + 6, o[1] - 1, o[2] + 6); p.use(w); let g = 0; for (let a = 3; a < 10; a++) for (let b = 3; b < 10; b++) if (k.SHAPE[w.getBlock(o[0] + a, o[1], o[2] + b)] === 2) g++; return [u, m, tr, w.getBlock(o[0] - 5, o[1], o[2]) === B.log_oak, g, p.inv[0].n, k.RECIPES.some(q => q.out === k.I.koyashi)]; }""")
    check('こやし：作物が育つ・苗木が木になる・草がはえる・つくれる', r[0] and r[1] >= 1 and r[3] and r[4] >= 3 and r[5] < 19 and r[6], r)
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
