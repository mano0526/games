# みんなの世界：物を運ぶ からくり。1台だけが 計算し、物が ふえも へりも しない・友だちも おしだし石で どく
import asyncio
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('箱の島', '9753', 0, 2, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(800)
    P = f"const k = {K}, w = k.world, p = k.player, B = k.B, I = k.I, g = k.game;"; O = await m.ev(0, f"() => {{ {P} g.rules.mobs = false; return [Math.floor(p.x), 100, Math.floor(p.z)]; }}")
    o = f"const o = {O}, S = (a, b, c, id, q) => w.setBlock(o[0] + a, o[1] + b, o[2] + c, id, q || 0), G = (a, b, c) => [w.getBlock(o[0] + a, o[1] + b, o[2] + c), w.getMeta(o[0] + a, o[1] + b, o[2] + c)], E = (a, b, c) => w.getEnt(o[0] + a, o[1] + b, o[2] + c), sum = (e) => e && e.items ? e.items.reduce((s, q) => s + (q ? q.n : 0), 0) : -1;"
    for i, dx, dz in ((0, -6, 3), (1, 6, 3)): await m.ev(i, f"() => {{ {P}{o} k.settings.viewDist = 4; window.__fr = 1; const h = () => {{ p.hp = 20; if (!window.__fr) return; p.x = o[0] + {dx} + .5; p.y = o[1] + .01; p.z = o[2] + {dz} + .5; p.vy = 0; p.fallDist = 0; }}; h(); setInterval(h, 30); }}")
    await m.ev(0, f"() => {{ {P}{o} for (let a = -9; a <= 9; a++) for (let b = -9; b <= 5; b++) for (let c = 5; c >= -1; c--) S(a, c, b, c < 0 ? B.stone : 0); const it = new Array(27).fill(null); it[0] = {{ id: B.dirt, n: 20, d: 0 }}; S(0, 2, -4, B.chest); w.setEnt(o[0], o[1] + 2, o[2] - 4, {{ t: 'chest', items: it }}); S(0, 1, -4, B.suikomi, 3); S(1, 1, -4, B.suikomi, 3); S(2, 1, -4, B.chest, 0); }}"); await m.wait(200)
    Q = f"() => {{ {P}{o} return [sum(E(0, 2, -4)), sum(E(0, 1, -4)), sum(E(1, 1, -4)), sum(E(2, 1, -4))]; }}"
    r = await poll(m, 0, Q, lambda r: r[3] == 20, 500); check('箱から箱へ ぜんぶ とどく（20こ のまま）', r == [0, 0, 0, 20], r); r = await poll(m, 1, Q, lambda r: r[3] == 20, 60); check('友だちの画面でも 同じ', r[3] == 20 and sum(max(0, v) for v in r) == 20, r)
    # おしだし石：友だちが 上に 乗る
    await m.ev(0, f"() => {{ {P}{o} S(6, 0, -5, B.oshidashi, 4); S(6, 1, -5, B.planks_oak); }}"); await poll(m, 1, f"() => {{ {P}{o} return G(6, 1, -5)[0] === B.planks_oak ? 1 : 0; }}", lambda r: r, 60)
    await m.ev(1, f"() => {{ {P}{o} window.__fr = 0; p.x = o[0] + 6.5; p.z = o[2] - 4.5; p.y = o[1] + 2.01; p.vy = 0; }}"); await m.wait(400); await m.ev(0, f"() => {{ {P}{o} S(7, 0, -5, B.lever, 1 | 8); }}")
    r = await poll(m, 1, f"() => {{ {P}{o} return [G(6, 0, -5)[1], G(6, 1, -5)[0] === B.oshi_te, G(6, 2, -5)[0] === B.planks_oak, p.y - o[1] > 2.9]; }}", lambda r: r == [12, True, True, True], 80); check('相手が うごかした おしだし石で 自分が 持ち上がる', r == [12, True, True, True], r)
    # つみとり石：どちらが動かしても 1回分だけ
    await m.ev(0, f"() => {{ {P}{o} for (let i = 0; i < 5; i++) {{ S(-3 + i, -1, -7, B.farmland, 7); S(-3 + i, 0, -7, B.wheat_crop, 3); }} S(-4, 0, -7, B.tsumitori, 3); S(-5, 0, -7, B.chest, 0); w.setEnt(o[0] - 5, o[1], o[2] - 7, {{ t: 'chest', items: new Array(27).fill(null) }}); }}"); await poll(m, 1, f"() => {{ {P}{o} return G(-4, 0, -7)[0] === B.tsumitori && G(1, 0, -7)[0] === B.wheat_crop ? 1 : 0; }}", lambda r: r, 60)
    await m.ev(1, f"() => {{ {P}{o} S(-4, 0, -6, B.lever, 2 | 8); }}"); W = f"() => {{ {P}{o} const e = E(-5, 0, -7); return [e ? e.items.reduce((s, q) => s + (q && q.id === I.wheat ? q.n : 0), 0) : -1, [0, 1, 2, 3, 4].every(i => G(-3 + i, 0, -7)[0] === B.wheat_crop && G(-3 + i, 0, -7)[1] < 3)]; }}"
    r = await poll(m, 0, W, lambda r: r == [5, True], 100); check('つみとり石：小麦5こ ちょうど・植え直し', r == [5, True], r); await m.wait(800); r = [await m.ev(0, W), await m.ev(1, W)]; check('ふえない・2人とも 同じ', r == [[5, True], [5, True]], r)
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
