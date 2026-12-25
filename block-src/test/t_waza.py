# 戦いの 読み合い：見切り・くずし・3段目のなぎはらい・斧・矢の はね返し
import asyncio
from lib import Sess
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    s = await Sess().start(1280, 720); await s.new_world('9753', mode=0, diff=2)
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, g = k.game, B = k.B, I = k.I, Z = k.WAZA, o = window.__o; " + js + " }")
    await J("""k.WX.force = 0; g.rules.mobs = false; w.time = 18000; const x = Math.floor(p.x), y = 90, z = Math.floor(p.z); window.__o = [x, y, z];
      for (let a = -14; a <= 14; a++) for (let b = -14; b <= 14; b++) { w.setBlock(x + a, y - 1, z + b, B.stone, 0, 1); for (let c = 0; c < 9; c++) if (w.getBlock(x + a, y + c, z + b)) w.setBlock(x + a, y + c, z + b, 0, 0, 1); }
      for (let a = -12; a <= 12; a += 4) for (let b = -12; b <= 12; b += 4) w.setBlock(x + a, y, z + b, B.torch, 0, 1);
      window.RST = () => { p.x = x + .5; p.y = y; p.z = z + 1.5; p.vx = p.vy = p.vz = 0; p.yaw = 0; p.pitch = -.15; p.hp = 20; p.hurtT = 0; p.dead = false; for (const e of k.ents) e.dead = true; Z.n = 0; }; RST();
      p.inv.fill(null); p.sel = 0; p.inv[0] = { id: I.iron_sword, n: 1, d: 0 }; p.inv[1] = { id: I.iron_axe, n: 1, d: 0 }; p.armor[4] = { id: I.shield, n: 1, d: 0 }; p.invDirty = true;
      window.MOB = (t, a, c) => { const e = k.spawnMob(t, x + .5 + a, y, z + .5 + c); e.awake = true; e.burnT = 0; return e; };""")
    await s.wait(600)
    r = await J("RST(); const e = MOB('zombi', 0, -.3); p.blocking = true; Z.up = .1; const d0 = p.armor[4].d; const q = p.damage(5, e.x, e.z, 5, 'x'); return [q, p.hp, p.armor[4].d - d0, Z.stunned(e), !!g.ach.mikiri];"); check('寸前なら 見切り：体力も 盾も へらない・ふらつく', r == ['block', 20, 0, True, True], r)
    await s.wait(150); await s.shot('waza1')
    r = await J("RST(); const e = MOB('zombi', 0, -.3); p.blocking = true; Z.up = .6; const d0 = p.armor[4].d; const q = p.damage(5, e.x, e.z, 5, 'x'); return [q, p.hp, p.armor[4].d - d0 > 0, Z.stunned(e)];"); check('早くかまえると ただの守り', r == ['block', 20, True, False], r)
    r = await J("p.blocking = false; Z.off = 0; Z.up = 9; Z.frame(.1); p.blocking = true; Z.frame(.016); const a = Z.ok(); p.blocking = false; Z.frame(.2); Z.frame(.2); p.blocking = true; Z.frame(.016); const b = Z.ok(); for (let i = 0; i < 20; i++) Z.frame(.016); const c = Z.ok(); p.blocking = false; return [a, b, c];"); check('れんだは 見切りに ならない・まをあければ なる・0.24秒で 終わる', r == [False, True, False], r)
    H = "const HIT = (e, n) => { const h = e.hp; e.hurt = 0; p.vy = 0; p.onGround = true; p.attack(e); return +(h - e.hp).toFixed(2); };"
    r = await J("RST(); " + H + "const e = MOB('zombi', 0, -.3); e.hp = e.maxHp = 200; const a = HIT(e); Z.n = 0; Z.stun(e, 30); const b = HIT(e), c = Z.stunned(e); return [a, b, c];"); check('くずしは 2倍・1回で きれる', abs(r[1] - r[0] * 2) < .05 and r[2] is False, r)
    r = await J("RST(); " + H + "const e = MOB('zombi', 0, -.3), f = MOB('zombi', 1, 0), b = MOB('zombi', 0, 3); for (const m of [e, f, b]) m.hp = m.maxHp = 200; HIT(e); const n1 = Z.n; HIT(e); const n2 = Z.n, f0 = f.hp; const d = HIT(e); return [n1, n2, Z.n, d, f0 - f.hp, b.hp];"); check('3段目：前の敵も まとめて・うしろは 当たらない', r[:3] == [1, 2, 0] and r[4] > 0 and r[5] == 200, r)
    await J("RST(); g.rules.mobs = true; const e = MOB('zombi', 0, -1), f = MOB('zombi', 1, -.6); for (const m of [e, f]) m.hp = m.maxHp = 200; Z.n = 2; Z.nT = 5; Z.sweep(e, 6); Z.n = 2; Z.arcT = 1e9; Object.defineProperty(Z, 'arcT', { get: () => .1, set: () => {}, configurable: true });"); await J('k.game.state = "x"; Z.n = 2;') if 0 else None; await s.shot('waza2'); await J('delete Z.arcT; Z.arcT = 0; g.rules.mobs = false;')
    r = await J("RST(); " + H + "const e = MOB('zombi', 0, -.3); e.hp = 200; HIT(e); HIT(e); p.blocking = false; p.hurtT = 0; p.damage(1, e.x, e.z, 0, 'x'); return Z.n;"); check('たたかれると れんぞくが 切れる', r == 0, r)
    r = await J("RST(); p.sel = 1; const e = MOB('zombi', 0, -.3); e.hp = 200; e.hurt = 0; p.onGround = false; p.vy = -3; p.attack(e); const a = Z.stunned(e); p.sel = 0; p.vy = 0; p.onGround = true; return a;"); check('斧の とびおりで ふらつく', r is True, r)
    r = await J("RST(); g.rules.mobs = true; const e = MOB('bakudake', 0, -.3); e.fuse = 20; Z.stun(e, 30); const L = []; for (let i = 0; i < 20; i++) { g.tick(); L.push([e.fuse, p.hp, e.dead, e.stunT - w.tick].join()); } return [e.fuse, e.dead, e.stunT - w.tick];"); check('バクダケの はじけも 止まる', r == [0, False, 10], r)
    r = await J("""RST(); g.rules.mobs = true; const m = MOB('yumikage', 0, -9); m.atkCd = m.shotCd = 999; Z.stun(m, 39); m.stunT += 60; const h = m.hp; const t = 9 / 24; const a = k.spawnShot(m.x, m.y + 1.25, m.z + .4, 0, .5 * 20 * t, 24, 4, 5); let back = 0; for (let i = 0; i < 60; i++) { p.blocking = true; Z.up = .1; g.tick(); if (a.dark === 6 && a.vz < 0) back = 1; if (a.dead) break; } p.blocking = false; return [back, h - m.hp, p.hp];"""); check('見切った矢は うった相手に はね返る', r[0] == 1 and r[1] > 0 and r[2] == 20, r)
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
