# みんなの世界での 料理：2人で 1つの なべに 入れる → 1回だけ できる → もらうと 消える・ふえない
import asyncio
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('なべの島', '5353', 0, 2, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(1500)
    o = await m.ev(0, f"""() => {{ const k = {K}, w = k.world, p = k.player, B = k.B, x = Math.floor(p.x), y = 84, z = Math.floor(p.z); k.game.rules.mobs = false; p.damage = () => false; for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) w.setBlock(x + a, y - 1, z + c, B.planks_oak, 0); w.setBlock(x, y, z - 2, B.nabe, 0); p.x = x + .5; p.y = y; p.z = z + .5; p.vy = 0; return [x, y, z]; }}""")
    await m.wait(1200); await m.ev(1, f"(o) => {{ const p = {K}.player; p.damage = () => false; p.x = o[0] + 1.5; p.y = o[1]; p.z = o[2] + .5; p.vy = 0; }}", o); await m.wait(600)
    PUT = lambda it: f"(o) => {{ const k = {K}, p = k.player; p.inv.fill(null); p.sel = 0; p.inv[0] = {'{ id: k.I.' + it + ', n: 1, d: 0 }' if it else 'null'}; k.COOK.use(k.world, {{ x: o[0], y: o[1], z: o[2] - 2, id: k.B.nabe, meta: 0, t: 2 }}); return k.player.inv.filter(Boolean).map(s => [s.id, s.n]); }}"
    N = f"() => {{ const e = {K}.world.getEnt({o[0]}, {o[1]}, {o[2]} - 2); return e && e.items ? e.items.slice(0, 3).filter(Boolean).length : 0; }}"; D = f"() => {{ const e = {K}.world.getEnt({o[0]}, {o[1]}, {o[2]} - 2); return e && e.items && e.items[3] ? [e.items[3].id === {K}.I.d_yose, e.items[3].n] : null; }}"
    await m.ev(0, PUT('tai'), o); a = await poll(m, 1, N, lambda r: r == 1); await m.ev(1, PUT('raw_beef'), o); b = await poll(m, 0, N, lambda r: r == 2); await m.ev(0, PUT('carrot'), o); c = await poll(m, 1, N, lambda r: r == 3, 40)
    st = [await m.ev(i, f"() => {{ const c = {K}.COOK, w = {K}.world; return [[...c.on.values()].map(q => [q.t, q.miss]), w.tick, {K}.game.state, w.getBlock({o[0]}, {o[1]}, {o[2]} - 2) === {K}.B.nabe]; }}") for i in (0, 1)]
    check('2人で 1つの なべに 入れられる', a == 1 and b == 2, (a, b, c))
    t0 = await m.ev(0, f"() => {K}.world.tick"); await poll(m, 0, f"() => {K}.world.tick", lambda t: t > t0 + 95, 400)   # 混んでいると 時間の進みが おそい。ゲームの拍数で 待つ
    r = await poll(m, 1, D, lambda r: r, 60); r0 = await m.ev(0, D); check('できた料理が 2人に 見える', r == [True, 3] and r0 == [True, 3], (r, r0, st, await m.ev(0, f"() => [{K}.world.tick, [...{K}.COOK.on.values()].map(q => [q.t, q.miss])]")))
    g = await m.ev(1, PUT(''), o); r = await poll(m, 0, D, lambda r: not r); h = await m.ev(0, PUT(''), o); check('もらうと 相手の なべからも 消える・ふえない', len(g) == 1 and g[0][1] == 3 and not r and h == [], (g, r, h))
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
