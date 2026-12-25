# みんなの世界：みちしるべの石。友だちが つけた名前が とどく・さわると 自分も つかえる・飛んだ先で また いっしょの世界が 見える
import asyncio
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('石の島', '9753', 0, 2, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(800)
    P = f"const k = {K}, w = k.world, p = k.player, B = k.B, g = k.game, M = k.MICHI;"; O = await m.ev(0, f"() => {{ {P} g.rules.mobs = false; return [Math.floor(p.x), 100, Math.floor(p.z)]; }}"); o = f"const o = {O};"
    hold = lambda i, dx: m.ev(i, f"() => {{ {P}{o} k.settings.viewDist = 4; clearInterval(window.__h); const h = () => {{ if (g.state !== 'playing') return; p.x = o[0] + {dx} + .5; p.y = o[1] + .01; p.z = o[2] + 2.5; p.vy = 0; p.fallDist = 0; p.hp = 20; }}; h(); window.__h = setInterval(h, 40); }}")
    await hold(0, 0); await hold(1, 1)
    mk = lambda dx, n: f"for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) for (let c = -1; c < 4; c++) w.setBlock(o[0] + {dx} + a, o[1] + c, o[2] + b, c < 0 ? B.stone : 0, 0); w.setBlock(o[0] + {dx}, o[1], o[2], B.michi, 0); w.setEnt(o[0] + {dx}, o[1], o[2], {{ t: 'sign', s: '{n}' }});"
    await m.ev(0, f"() => {{ {P}{o} {mk(0, 'ひろば')} }}"); r = await poll(m, 1, f"() => {{ {P}{o} const e = w.getEnt(o[0], o[1], o[2]); return e && e.s; }}", lambda r: r == 'ひろば', 100); check('名前が とどく', r == 'ひろば', r)
    await hold(0, 400); r = await poll(m, 0, f"() => {{ {P}{o} return w.areaLoaded(o[0] + 400, o[2], 5, 2) ? 1 : 0; }}", lambda r: r, 200); await m.ev(0, f"() => {{ {P}{o} {mk(400, 'とおく')} M.learn(o[0], o[1], o[2]); M.learn(o[0] + 400, o[1], o[2]); }}")
    r = await m.ev(1, f"() => {{ {P}{o} M.open({{ x: o[0], y: o[1], z: o[2] }}); const a = [p.michi.length, document.querySelectorAll('.mi').length]; k.ui.close(true); return a; }}"); check('友だちの石でも、自分で さわった物だけが 行き先に なる', r == [1, 0], r)
    await m.ev(0, f"() => {{ {P}{o} clearInterval(window.__h); p.food = 20; M.go(p.michi.find(q => q.n === 'ひろば') || p.michi[0]); }}"); r = await poll(m, 0, f"() => {{ {P}{o} return g.state === 'playing' && !g.arrive ? [Math.abs(p.x - o[0]) < 5, w.getBlock(o[0], o[1], o[2]) === B.michi, p.food] : null; }}", lambda r: r, 300); check('飛んで もどる', r and r[0] and r[1] and r[2] < 20, r)
    r = await poll(m, 1, f"() => {{ {P}{o} const q = [...k.net.peers.values()][0]; return q && Math.abs(q.x - o[0]) < 6 && Math.abs(q.y - o[1]) < 4 ? 1 : 0; }}", lambda r: r, 80); check('友だちから 着いた姿が 見える', r == 1, r)
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
