# みんなの世界での くらしの物：飾った物が 相手にも見え、とれる（2つに ふえない）・すわった姿・しょいこの姿・同じ いすには すわれない
import asyncio
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('家の島', '5353', 0, 2, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(1500)
    o = await m.ev(0, f"""() => {{ const k = {K}, w = k.world, p = k.player, B = k.B, x = Math.floor(p.x), y = 84, z = Math.floor(p.z), S = (a, b, c, id, t) => w.setBlock(x + a, y + b, z + c, id, t || 0); k.game.rules.mobs = false; p.damage = () => false;
      for (let a = -5; a <= 5; a++) for (let c = -5; c <= 5; c++) S(a, -1, c, B.planks_oak); for (let a = -3; a <= 3; a++) for (let b = 0; b < 3; b++) S(a, b, -3, B.stone); S(0, 1, -2, B.tana, 2); S(2, 0, -2, B.isu, 0); S(-2, 0, -2, B.dai, 0); p.x = x + .5; p.y = y; p.z = z + .5; p.vy = 0; return [x, y, z]; }}""")
    await m.wait(1500); await m.ev(1, f"(o) => {{ const p = {K}.player; p.damage = () => false; p.x = o[0] + 1.5; p.y = o[1]; p.z = o[2] + .5; p.vy = 0; }}", o); await m.wait(800)
    T = lambda a, b, c: f"({{ x: o[0] + {a}, y: o[1] + {b}, z: o[2] + {c}, id: w.getBlock(o[0] + {a}, o[1] + {b}, o[2] + {c}), meta: w.getMeta(o[0] + {a}, o[1] + {b}, o[2] + {c}), t: 2 }})"
    P = f"(o) => {{ const k = {K}, w = k.world, p = k.player, I = k.I; "
    await m.ev(0, P + "p.inv.fill(null); p.sel = 0; p.inv[0] = { id: I.diamond, n: 1, d: 0 }; k.HOME.put(w, " + T(-2, 0, -2) + "); }", o)
    G = f"() => {{ const w = {K}.world, e = w.getEnt({o[0]} - 2, {o[1]}, {o[2]} - 2); return e && e.items[0] ? e.items[0].id === {K}.I.diamond : false; }}"
    r = await poll(m, 1, G, lambda r: r); check('飾った物が 相手にも 見える', r, r)
    await m.ev(1, P + "p.inv.fill(null); k.HOME.put(w, " + T(-2, 0, -2) + "); }", o); r = await poll(m, 0, G, lambda r: not r); n = [await m.ev(i, f"() => {K}.player.countSpec({K}.I.diamond)") for i in (0, 1)]; check('相手が とると 消える・ふえない', not r and n == [0, 1], n)
    await m.ev(0, P + "p.inv[0] = { id: I.shoiko, n: 1, d: 0 }; k.HOME.wear(p.inv[0]); k.HOME.sit(w, " + T(2, 0, -2) + "); }", o)
    r = await poll(m, 1, f"() => {{ const q = [...{K}.net.peers.values()][0]; return q ? [q.rideC & 256, q.rideC & 128] : 0; }}", lambda r: r and r[0]); check('すわった姿・しょいこが 相手にも 伝わる', r == [256, 128], r)
    r = await m.ev(1, P + "p.x = o[0] + 2.5; p.z = o[2] - .4; k.HOME.sit(w, " + T(2, 0, -2) + "); return !!p.sit; }", o); check('同じ いすには すわれない', not r, r)
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
