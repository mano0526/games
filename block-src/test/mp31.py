# みんなの世界：親方のツルハシ（3×3）と さしがね（まとめて置く）が 相手にも同じに見える・廃坑の宝箱は 1つだけ
import asyncio
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('道具の島', '9753', 0, 0, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(1000)
    P = f"const k = {K}, w = k.world, p = k.player, B = k.B, I = k.I, g = k.game;"
    O = await m.ev(0, f"() => {{ {P} return [Math.floor(p.x), 92, Math.floor(p.z)]; }}"); o = f"const o = {O};"
    for i in (0, 1): await m.ev(i, f"() => {{ {P} k.settings.viewDist = 4; p.damage = () => false; g.rules.mobs = false; }}")
    await m.ev(0, f"() => {{ {P}{o} for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) {{ w.setBlock(o[0] + a, o[1] - 1, o[2] + b, B.stone, 0); for (let c = 0; c < 5; c++) w.setBlock(o[0] + a, o[1] + c, o[2] + b, b === -4 ? B.stone : 0, 0); }} p.x = o[0] + .5; p.y = o[1]; p.z = o[2] + .5; }}")
    WALL = lambda b: f"() => {{ {P}{o} let n = 0; for (let a = -4; a <= 4; a++) for (let c = 0; c < 5; c++) if (w.getBlock(o[0] + a, o[1] + c, o[2] + {b})) n++; return n; }}"
    r = await poll(m, 1, WALL(-4), lambda r: r == 45, 100); check('かべが 相手に とどく', r == 45, r)
    T = f"const t = {{ x: o[0], y: o[1] + 2, z: o[2] - 4, nx: 0, ny: 0, nz: 1, id: B.stone, meta: 0, t: 3 }};"
    await m.ev(0, f"() => {{ {P}{o}{T} p.inv.fill(null); p.sel = 0; p.inv[0] = {{ id: I.oyakata, n: 1, d: 0 }}; const L = p.wideCells(w, t); p.finishBreak(w, t); p.wideBreak(w, L); }}")
    r = await poll(m, 1, WALL(-4), lambda r: r == 36, 100); check('3×3の 穴が 相手にも あく', r == 36, r)
    D = f"() => {{ const k = {K}; return k.ents.filter(e => e.kind === 'item').reduce((a, e) => a + (e.n || 1), 0) + k.player.countSpec(k.B.cobble); }}"
    await m.wait(1500); a = await m.ev(0, D); b = await m.ev(1, D); check('落ちた石が 二重に ならない（9こ以下）', 1 <= a <= 9 and b <= 9, (a, b))
    await m.ev(1, f"() => {{ {P}{o} p.x = o[0] + 2.5; p.y = o[1]; p.z = o[2] + 2.5; p.inv.fill(null); p.sel = 0; p.inv[0] = {{ id: I.sashigane, n: 1, d: 0 }}; p.inv[1] = {{ id: B.stone, n: 64, d: 0 }}; const t = {{ x: o[0] - 3, y: o[1] + 2, z: o[2] - 4, nx: 0, ny: 0, nz: 1, id: B.stone, meta: 0, t: 5 }}; k.WAND.key = ''; k.WAND.use(w, t); }}")
    a = await m.ev(1, WALL(-3)); b = await poll(m, 0, WALL(-3), lambda r: r == a and r > 0, 100); u = await m.ev(1, f"() => 64 - {K}.player.countSpec({K}.B.stone)"); check('まとめて置いた数・へった数・相手の見え方が 同じ', 5 < a <= 25 and a == b == u, (a, b, u))
    # 廃坑の宝箱：1人が とると 相手の箱からも へる
    M = await m.ev(0, f"() => {{ {P} const M = k.sites.nearMine(); return [M.dx, M.dy, M.dz]; }}")
    for i in (0, 1): await m.ev(i, f"() => {{ const p = {K}.player; const h = () => {{ p.x = {M[0]} + .5; p.y = {M[1]} + 1.05; p.z = {M[2]} + .5; p.vy = 0; }}; h(); clearInterval(window.__h); window.__h = setInterval(h, 50); }}")
    G = f"() => {{ {P} const e = w.isLoaded({M[0]}, {M[2]}) && w.getEnt({M[0]}, {M[1]}, {M[2]}); return e ? e.items.filter(q => q && q.id === I.oyakata).length + 1 : 0; }}"
    a = await poll(m, 0, G, lambda r: r == 2, 300); b = await poll(m, 1, G, lambda r: r == 2, 300); check('2人とも 同じ宝が 見える', a == b == 2, (a, b))
    await m.ev(0, f"() => {{ {P} const e = w.getEnt({M[0]}, {M[1]}, {M[2]}), i = e.items.findIndex(q => q && q.id === I.oyakata); e.items[i] = null; k.net.entDirty({M[0]}, {M[1]}, {M[2]}); }}")
    b = await poll(m, 1, G, lambda r: r == 1, 100); check('1人が とると 相手の箱からも なくなる', b == 1, b)
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
