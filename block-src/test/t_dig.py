# ほる手応え：のり（続けると速い）・急所・近くの鉱石の きらめき・ほりだしもの・当たった瞬間の止め（1人用）
import asyncio
from lib import Sess
K = 'window.__kk'; ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print('OK ' if c else 'NG ', n, x)
async def main():
    s = await Sess().start(640, 360); await s.ev(f"() => {{ {K}.settings.viewDist = 4; }}"); await s.new_world('777', mode=0, diff=2)
    await s.ev(f"""() => {{ const k = {K}, w = k.world, p = k.player, B = k.B, I = k.I; k.R.skip = true; k.game.rules.mobs = false; const x = Math.floor(p.x), y = 90, z = Math.floor(p.z); const o = window.__o = [x, y, z];
      for (let a = -3; a <= 3; a++) for (let b = -12; b <= 3; b++) for (let c = -1; c < 4; c++) w.setBlock(x + a, y + c, z + b, c < 0 || b < -2 ? B.stone : 0, 0);
      window.__put = () => {{ p.x = x + .5; p.y = y; p.z = z + .5; p.vx = p.vy = p.vz = 0; p.onGround = true; }}; __put(); p.inv.fill(null); p.inv[0] = {{ id: I.wood_pickaxe || I.wooden_pickaxe || I.wood_pick, n: 1, d: 0 }}; p.sel = 0; window.__names = Object.keys(I).filter(q => /pick/.test(q)); }}""")
    # aim: 'spot'=急所をねらう / 'mid'=まん中。1つほる時間を はかる
    await s.ev("""() => { const k = window.__kk, w = k.world, p = k.player, o = __o, B = k.B; window.__dig = (aim, dx, id) => { w.setBlock(o[0] + dx, o[1] + 1, o[2] - 3, id || B.stone, 0); p.brk = null; p.brkDelay = 0; let t = 0; const ex = p.x, ey = p.eyeY(), ez = p.z;
      for (; t < 600; t++) { let u = .5, v = .5; if (aim === 'spot' && p.brk && p.brk.sp) { u = p.brk.sp.u; v = p.brk.sp.v; } const X = o[0] + dx + u - ex, Y = o[1] + 1 + v - ey, Z = o[2] - 2 - ez, L = Math.hypot(X, Y, Z); p.ray = [X / L, Y / L, Z / L];
        p.target = { x: o[0] + dx, y: o[1] + 1, z: o[2] - 3, nx: 0, ny: 0, nz: 1, id: w.getBlock(o[0] + dx, o[1] + 1, o[2] - 3), meta: 0, t: L }; if (!p.target.id) break; k.R.time += .02; p.onGround = true; p.breakStep(w, .02); } return +(t * .02).toFixed(2); }; }""")
    r = await s.ev("() => { const p = window.__kk.player; p.digN = 0; const a = __dig('mid', 0); const n1 = p.digN; for (let i = 0; i < 5; i++) { p.digT = 2.5; __dig('mid', 0); } p.digT = 2.5; const b = __dig('mid', 0); p.digN = 0; p.digT = 0; const c = __dig('spot', 0); return [a, b, c, n1, p.held() && p.held().id]; }")
    check('のり：続けて ほると 速くなる（1.2〜1.35倍）', 1.2 <= r[0] / r[1] <= 1.36 and r[3] == 1, r)
    check('急所を ねらうと 速い。ねらわなくても ふつうに ほれる', r[2] < r[0] * 0.8 and r[2] > r[0] * 0.35 and 0.8 < r[0] < 1.6, r)
    r = await s.ev("() => { const k = window.__kk, p = k.player; p.digN = 5; p.digT = 2.5; __put(); for (let i = 0; i < 60; i++) p.update(.05); return p.digN; }"); check('休むと のりは もどる', r == 0, r)
    r = await s.ev("""() => { const k = window.__kk, w = k.world, p = k.player, o = __o, B = k.B; let g = 0; p.flying = true; p.x = o[0] + .5; p.y = 30; p.z = o[2] - 2; const pl = k.audio.play; k.audio.play = n => { if (n === 'kirari') g++; }; if (!k.audio.ctx) k.audio.unlock(); w.setBlock(o[0], 30, o[2] - 6, B.ore_diamond, 0);
      for (let i = 0; i < 60; i++) p.digFinds(w, { id: B.stone, x: o[0], y: 30, z: o[2] - 4 }); const near = g; g = 0; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let c = -2; c <= 2; c++) w.setBlock(o[0] + a, 30 + c, o[2] - 4 + b, B.stone, 0); for (let i = 0; i < 60; i++) p.digFinds(w, { id: B.stone, x: o[0], y: 30, z: o[2] - 4 }); k.audio.play = pl;
      const n = {}; for (const [q, b] of [['gravel', B.gravel], ['sand', B.sand], ['dirt', B.dirt], ['stone', B.stone]]) { for (const e of k.ents) e.dead = true; k.game.tick(); __put(); let c = 0; const f0 = k.spawnDrop; const len = () => k.ents.filter(e => e.kind === 'item' && !e.dead && e.id !== k.I.xp_orb).length; const a0 = len(); for (let i = 0; i < 6000; i++) p.digFinds(w, { id: b, x: o[0] + 40, y: 38, z: o[2] }); n[q] = len() - a0; } return [near, g, n]; }""")
    check('近くに鉱石があると きらっと鳴る・なければ鳴らない', 15 < r[0] < 45 and r[1] == 0, r[:2]); n = r[2]
    check('ほりだしものの割合', 240 < n['gravel'] < 360 and 95 < n['sand'] < 170 and 45 < n['dirt'] < 105 and 26 < n['stone'] < 74, n)
    r = await s.ev("""() => { const k = window.__kk, p = k.player, g = k.game; __put(); for (const e of k.ents) e.dead = true; g.stopT = 0; g.shake = 0; const e = k.spawnMob('shade', p.x, p.y, p.z - 2); p.cool = 0; p.attack(e); const a = [g.stopT, g.shake]; e.hp = 1; e.hurt = 0; p.attack(e); return [a, [g.stopT, g.shake]]; }""")
    check('こうげき：当たると 止まって ゆれる。とどめは もっと', r[0][0] > .02 and r[1][0] > r[0][0] and r[1][1] > r[0][1], r)
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
