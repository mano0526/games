# 海の生き物・新しい建物・宝の地図・砂の宮の しかけ・潮のお守り
import asyncio, sys
from lib import Sess
K = 'window.__kk'; ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print('OK ' if c else 'NG ', n, x)
async def main():
    s = await Sess().start(960, 540); await s.ev(f"() => {{ {K}.settings.viewDist = 5; }}"); await s.new_world('7919', mode=0, diff=2)
    J = lambda b: s.ev(f"async () => {{ const k = {K}, B = k.B, I = k.I, w = k.world, p = k.player, STEP = (n) => {{ for (let i = 0; i < n; i++) k.game.tick(); }}; {b} }}")
    await J("p.mode = 0; k.WX.force = 0; k.game.rules.mobs = false; k.game.rules.day = false; w.time = 6000; window.FIND = (kind) => { const g = w.genOf(5, 0); for (let r = 0; r < 60; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (Math.max(Math.abs(a), Math.abs(b)) === r) { const S = g.site(a, b); if (S && S.k === kind) return S; } return null; };")
    async def go(kind, dx, dy, dz, pitch, yaw=0):
        S = await s.pg.evaluate("(k) => window.FIND(k)", kind); await s.pg.evaluate(f"([S, a, b, c, pt, yw]) => {{ const p = {K}.player; p.mode = 0; p.damage = () => false; p.flying = true; p.x = S.x + a; p.y = S.y + b; p.z = S.z + c; p.vx = p.vy = p.vz = 0; p.pitch = pt; p.yaw = yw; }}", [S, dx, dy, dz, pitch, yaw]); await s.wait(500)
        for _ in range(40):
            if await s.pg.evaluate(f"(S) => {K}.world.areaLoaded(S.x, S.z, 14)", S): break
            await s.wait(250)
        await s.wait(1200); return S
    S = await go('camp', .5, 4, 10, -.3); await s.shot('site_camp'); r = await J("STEP(25); return [Object.values(p.stats.sites || {}).length, !!k.game.ach.iseki];"); check('建物を見つけると 記録・めあて', r[0] >= 1 and r[1], r)
    S = await go('ice', .5, 4, 11, -.25); await s.shot('site_ice')
    S = await go('wreck', 9, 5, 8, -.35, .8); await s.shot('site_wreck'); r = await J("p.mode = 0; p.damage = () => false; p.air = 300; for (let i = 0; i < 12 && !k.ents.some(e => e.type === 'sakana'); i++) k.seaSpawn(w); const f = k.ents.filter(e => e.type === 'sakana'), y0 = f.map(e => [e.x, e.y, e.z]); STEP(60); return [f.length, f.filter(e => !e.dead && k.FLUID0(e.x, e.y + .15, e.z) === 1).length, f.filter((e, i) => Math.hypot(e.x - y0[i][0], e.z - y0[i][2]) > .3).length];")
    check('魚の群れが 水の中を 泳ぐ', r[0] >= 1 and r[1] == r[0] and r[2] >= r[0] - 1, r)
    await J("const f = k.ents.filter(e => e.type === 'sakana'); f.forEach((e, i) => { e.color = i % 8; e.x = e.px = p.x - 2.4 + (i % 4) * 1.1; e.y = e.py = p.y + 1 + (i >> 2) * .8; e.z = e.pz = p.z - 5; e.yaw = 1.4; }); const u = k.spawnMob('utsubo', p.x + 1.5, p.y + .6, p.z - 6); u.yaw = 1.2; p.yaw = 0; p.pitch = -.05; k.game.paused0 = 1;"); await s.wait(120); await s.shot('sea_life')
    r = await J("for (const e of k.ents) if (e.kind === 'mob') e.dead = true; STEP(1); const u = k.spawnMob('utsubo', p.x + 5, p.y + .5, p.z); let hit = 0; p.damage = (a) => { hit += a; return true; }; const d0 = 5; for (let i = 0; i < 160 && !hit; i++) STEP(1); u.hp = 0; STEP(20); return [hit, u.dead];"); check('ウツボが 水の中の人を おそう・たおせる', r[0] > 0 and r[1], r)
    r = await J("p.damage = () => false; k.R.skip = false; p.inv[5] = null; p.air = 300; k.sites.tick(w); const a0 = p.air; for (let i = 0; i < 40; i++) { p.headIn = 1; p.tick(); w.tick++; } const a = a0 - p.air; p.inv[5] = { id: I.shio_mamori, n: 1, d: 0 }; k.sites.tick(w); const b0 = p.air; for (let i = 0; i < 40; i++) { p.headIn = 1; p.tick(); w.tick++; } p.inv[5] = null; return [a, b0 - p.air];"); check('お守りで 息が 長もち', r[0] > 0 and r[1] <= r[0] * .5, r)
    S = await go('shrine', 9, 6, 11, -.4, .7); await s.shot('site_shrine'); S = await go('reef', 6, 5, 8, -.4, .6); await s.shot('site_reef')
    S = await go('sand', .5, 5, 17, -.12); await s.shot('site_sand')
    r = await s.pg.evaluate(f"""(S) => {{ const k = {K}, w = k.world, p = k.player, B = k.B; const F = [[0, 1], [-1, 0], [0, -1], [1, 0]], at = (a, c) => S.f === 0 ? [S.x + a, S.z + c] : S.f === 1 ? [S.x - c, S.z + a] : S.f === 2 ? [S.x - a, S.z - c] : [S.x + c, S.z - a], q = at(0, -2), u = at(-1, -2), c = at(0, -4); const n0 = w.getEnt(u[0], S.y + 1, u[1]).items.reduce((a, b) => a + (b ? b.n : 0), 0), pl = w.getBlock(q[0], S.y + 1, q[1]) === B.fumiita; let hit = 0; p.mode = 0; p.flying = false; p.damage = (a) => {{ hit += a; return true; }}; p.x = q[0] + .5; p.y = S.y + 1.1; p.z = q[1] + .5; p.vx = p.vy = p.vz = 0; for (let i = 0; i < 40; i++) {{ p.update(.05); k.game.tick(); }} const n1 = w.getEnt(u[0], S.y + 1, u[1]).items.reduce((a, b) => a + (b ? b.n : 0), 0); return [pl, n0, n1, hit, w.getBlock(c[0], S.y + 1, c[1]) === B.chest, w.getEnt(c[0], S.y + 1, c[1]).items.filter(Boolean).length]; }}""", S); check('砂の宮：ふみ板で 矢が とぶ・おくに 宝箱', r[0] and r[2] < r[1] and r[3] > 0 and r[4] and r[5] >= 5, r)
    await s.pg.evaluate(f"(S) => {{ const p = {K}.player, F = [[0, 1], [-1, 0], [0, -1], [1, 0]][S.f]; p.x = S.x + F[0] * 1.2 + .5; p.z = S.z + F[1] * 1.2 + .5; p.y = S.y + 1.1; p.yaw = Math.atan2(F[0], F[1]); p.pitch = -.15; }}", S); await s.wait(500); await s.shot('site_sand2')
    S = await go('camp', .5, 3, 7, -.3); r = await J("p.mode = 0; p.flying = false; p.damage = () => false; p.inv.fill(null); p.sel = 0; p.inv[0] = { id: I.takara_map, n: 1, d: 0 }; p.target = null; k.takara.read(); const S = k.takara.mine()[0]; return S ? [S[1].x, S[1].z, S[1].h, k.map.pins.length, Math.hypot(S[1].x - p.x, S[1].z - p.z)] : null;"); check('地図を ひらくと しるしが付く', r and r[3] == 1 and 70 < r[4] < 420, r)
    if r:
        X = r; await s.pg.evaluate(f"(X) => {{ const p = {K}.player; p.mode = 1; p.flying = true; p.x = X[0] + .5; p.y = X[2] + 4; p.z = X[1] + 5.5; p.yaw = 0; p.pitch = -.6; }}", X)
        for _ in range(40):
            if await s.pg.evaluate(f"(X) => {K}.world.areaLoaded(X[0], X[1], 12)", X): break
            await s.wait(250)
        await s.wait(1000); await s.shot('takara_x'); r = await s.pg.evaluate(f"(X) => {{ const k = {K}, w = k.world, p = k.player; p.mode = 0; const y = w.surfaceY(X[0], X[1]), m = p.inv[0]; p.finishBreak(w, {{ x: X[0] + 1, y, z: X[1], id: w.getBlock(X[0] + 1, y, X[1]) || k.B.dirt, meta: 0 }}); const e = w.getEnt(X[0] + 1, y, X[1]); return [w.getBlock(X[0] + 1, y, X[1]) === k.B.chest, e ? e.items.filter(Boolean).length : 0, p.inv[0], k.map.pins.length, !!k.game.ach.takara, e && e.items.some(i => i && i.id === k.I.shio_mamori)]; }}", X); check('ほると 宝箱が 出て、地図と しるしが 消える（はじめは 必ず お守り）', r == [True, r[1], None, 0, True, True] and r[1] >= 5, r); await s.wait(350); await s.shot('takara_box')
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
