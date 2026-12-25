# 版6：廃坑（見つける・親方のツルハシ 3×3）・光るキノコの洞窟・水晶玉。 hi をつけると 高画質で 写真も撮る
import asyncio, sys
from lib import Sess
ok_all = True; HI = len(sys.argv) > 1
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    s = await Sess().start(1280, 720); await s.ev(f"() => {{ const k = window.__kk; k.settings.viewDist = {6 if HI else 4}; k.settings.minimap = false; {'k.gfxSet(2);' if HI else ''} }}"); await s.new_world('9753', mode=0, diff=0)
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, g = k.game, B = k.B, I = k.I; " + js + " }")
    async def go(x, y, z, yaw=0, pitch=0, wait=900):
        await J(f"p.damage = () => false; p.flying = false; p.x = {x}; p.y = {y}; p.z = {z}; p.vx = p.vy = p.vz = 0; p.yaw = {yaw}; p.pitch = {pitch}; g.rules.mobs = false; window.__hold = [{x},{y},{z}]; return 1;")
        for _ in range(150):
            await J(f"p.x = {x}; p.y = {y}; p.z = {z}; p.vy = 0; return 1;")
            if await J(f"const cx = {x} >> 4, cz = {z} >> 4; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (!w.isLoaded((cx + a) * 16, (cz + b) * 16)) return 0; return 1;"): break
            await s.wait(200)
        await s.wait(wait if not HI else 2500)
    M = await J("const M = k.sites.nearMine(); return { x: M.x, y: M.y, z: M.z, f: M.f, Y: M.Y, n: M.n, c0: M.c0, d: [M.dx, M.dy, M.dz], ch: M.ents.filter(e => e.t === 'chest').map(e => [e.x, e.y, e.z]) };"); print(M)
    D = [(0, 1), (-1, 0), (0, -1), (1, 0)][M['f']]; import math; yaw = math.atan2(-D[0], -D[1])
    await J("w.time = 3000; k.WX.force = 0;"); await go(M['x'] - D[0] * 12 + D[1] * 4 + .5, M['y'] + 2, M['z'] - D[1] * 12 + D[0] * 4 + .5, yaw - .3); 
    await go(M['x'] - D[0] * 5 + .5, M['y'] + 1, M['z'] - D[1] * 5 + .5, yaw, -.05); await s.shot('mine1')
    r = await J("return [!!g.ach.haikou, Object.values(p.stats.sites || {})];"); check('入口に 近づくと 見つかる', r[0], r)
    i = M['n'] // 3; await go(M['x'] + D[0] * i + .5, M['y'] - i + 1.2, M['z'] + D[1] * i + .5, yaw, -.35); await s.shot('mine2')
    a = M['n'] + 3; gx, gz = M['x'] + D[0] * a, M['z'] + D[1] * a; ya2 = math.atan2(-1, 0) if D[0] == 0 else math.atan2(0, -1); await go(gx + .5, M['Y'], gz + .5, ya2, 0); await s.shot('mine3')
    dx, dy, dz = M['d']; c = M['ch'][0]
    r = await J(f"return [w.getBlock({dx}, {dy}, {dz}) === B.chest];") 
    await go(c[0] + D[0] * 4 + .5, c[1], c[2] + D[1] * 4 + .5, yaw + math.pi, -.1); await s.shot('mine4')
    vx = 0 if D[0] == 0 else 0
    r = await J(f"for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {{ let n = 0; while (n < 9 && !w.getBlock({dx} + a * (n + 1), {dy}, {dz} + b * (n + 1))) n++; if (n >= 5) return [a, b, n]; }} return 0;"); print('部屋の向き', r)
    if r: await go(dx + r[0] * 6 + .5, dy - 1, dz + r[1] * 6 + .5, math.atan2(r[0], r[1]), -.02); await s.shot('mine5')
    r = await J(f"const e = w.getEnt({dx}, {dy}, {dz}); return e && e.items.some(q => q && q.id === I.oyakata);"); check('おくの箱に 親方のツルハシ', r, r)
    # 3×3
    r = await J("""const x = Math.floor(p.x), y = 100, z = Math.floor(p.z); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let c = -3; c <= 3; c++) w.setBlock(x + a, y + b, z + c, B.stone, 0); w.setBlock(x + 1, y, z + 3, B.chest, 0); w.setBlock(x - 1, y + 1, z + 3, B.ore_iron, 0);
      p.inv[0] = { id: I.oyakata, n: 1, d: 0 }; p.sel = 0; p.mode = 0; const t = { x, y, z: z + 3, nx: 0, ny: 0, nz: 1, id: B.stone, meta: 0, t: 2 }; p.sneaking = true; const n0 = p.wideCells(w, t).length; p.sneaking = false; const L = p.wideCells(w, t); p.finishBreak(w, t); p.wideBreak(w, L); let left = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (w.getBlock(x + a, y + b, z + 3)) left++; return [n0, L.length, left, w.getBlock(x + 1, y, z + 3) === B.chest, p.inv[0].d];"""); check('3×3マス（箱は のこる・しゃがむと 1マス）', r == [0, 7, 1, True, 8], r)
    # キノコの洞窟・水晶玉
    r = await J("""const g6 = w.genOf(6, 0), out = [0, 0]; for (let r = 0; r < 14 && !(out[0] && out[1]); r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const q = g6.genChunk(a, b); let kc = 0, qz = 0, at = 0, aq = 0; for (let i = 0; i < q.blocks.length; i++) { const id = q.blocks[i]; if (id === B.hikari_kasa) { kc++; at = i; } else if (id === B.kessho && (i >> 8) < 46) { qz++; aq = i; } } const P = (i) => [a * 16 + (i & 15), i >> 8, b * 16 + ((i >> 4) & 15)];
      if (!out[0] && kc > 40) { let best = 0, bd = -1; for (let i = 256 * 10; i < 256 * 50; i++) if (q.blocks[i] === 0 && q.blocks[i + 256] === 0 && q.blocks[i - 256] === B.mycelium) { let n = 0; for (let j = i; j < i + 2560 && !q.blocks[j]; j += 256) n++; const x = i & 15, z = (i >> 4) & 15, d = Math.hypot(x - (at & 15), z - ((at >> 4) & 15)); const v = Math.min(d, 8) + Math.min(n, 6); if (v > bd) { bd = v; best = i; } } if (bd > 8) out[0] = [P(best), P(at), kc]; } let nq = 0; for (let i = 0; i < q.blocks.length; i++) if (q.blocks[i] === B.quartz_block) nq++; if (!out[1] && nq > 60 && qz > 4) out[1] = [P(aq), nq]; } return out;"""); print(r); check('キノコの洞窟と 水晶玉が 近くに ある', r[0] and r[1], r)
    if r[0]: (x, y, z), (a, b, c), _ = r[0]; await go(x + .5, y, z + .5, math.atan2(-(a - x), -(c - z)), .1); await s.shot('mine6')
    if r[1]: (x, y, z), _ = r[1]; await go(x + .5, y, z + .5, math.atan2(-(8 - (x % 16)), -(8 - (z % 16))), 0); await s.shot('mine7')
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
