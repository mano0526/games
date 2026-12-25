# みんなの世界：相棒のイヌ。ほかの人の端末が動かしていても 名前・きずな・休みが 見える、飼い主が なでる・肉をあげると とどく、移しても のこる、ここほれは 飼い主の端末で
import asyncio
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('イヌの島', '9753', 0, 2, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(1000)
    P = f"const k = {K}, w = k.world, p = k.player, B = k.B, I = k.I, g = k.game, A = k.AIBO;"
    O = await m.ev(0, f"() => {{ {P} return [Math.floor(p.x), 100, Math.floor(p.z)]; }}"); o = f"const o = {O};"
    for i in (0, 1): await m.ev(i, f"() => {{ {P}{o} k.settings.viewDist = 4; const h = () => {{ p.x = o[0] + {i * 3} + .5; p.y = o[1] + .01; p.z = o[2] + 5.5; p.vy = 0; p.fallDist = 0; p.hp = 20; }}; h(); window.__h = setInterval(h, 40); }}")
    await m.ev(0, f"() => {{ {P}{o} for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) {{ w.setBlock(o[0] + a, o[1] - 1, o[2] + b, B.grass, 0); for (let c = 0; c < 6; c++) w.setBlock(o[0] + a, o[1] + c, o[2] + b, 0, 0); }} }}"); await m.wait(1200)
    pid1 = await m.ev(1, f"() => {K}.net.pid")
    await m.ev(0, f"(pid) => {{ {P}{o} const e = k.spawnMob('dog', o[0] + .5, o[1], o[2] + 3.5); k.applyEx(e, {{ o: pid, bd: 59, nm: 3, t: 1 }}); window.__e = e; }}", pid1)
    F = "const e = k.ents.find(q => q.kind === 'mob' && q.type === 'dog' && q.tamer);"
    r = await poll(m, 1, f"() => {{ {P}{F} return e ? [!!e.remote, e.tamer === k.net.pid, A.name(e), A.lv(e)] : 0; }}", lambda r: r, 100); check('飼い主の画面で 名前・きずなが 見える', r == [True, True, 'ムギ', 2], r)
    await m.ev(1, f"() => {{ {P}{F} p.useOnMob(e, 'pet', null); }}"); r = await poll(m, 1, f"() => {{ {P}{F} return e ? [e.bond, A.lv(e)] : 0; }}", lambda r: r and r[0] == 63, 60); check('なでると とどき、段が上がるのも 見える', r == [63, 3], r)
    await m.ev(0, f"() => {{ {P} const e = window.__e; e.hurt = 0; k.hurtMob(e, 99, e.x, e.z, 0); }}"); r = await poll(m, 1, f"() => {{ {P}{F} return e ? [e.nap > 0, k.hurtMob(e, 5, e.x, e.z, 0)] : 0; }}", lambda r: r and r[0], 60); check('休んでいるのが 見える・いためつけられない', r == [True, False], r)
    await m.ev(1, f"() => {{ {P}{F} p.inv[0] = {{ id: I.steak, n: 3, d: 0 }}; p.sel = 0; p.useOnMob(e, k.mobUse(e, p.held()), p.held()); }}"); r = await poll(m, 1, f"() => {{ {P}{F} return e ? [e.nap > 0, e.hp >= 10, p.inv[0].n] : 0; }}", lambda r: r and not r[0], 60); check('飼い主が 肉をあげると 元気になる', r == [False, True, 2], r)
    await m.ev(0, f"(pid) => {{ {P} k.net.give ? k.net.give(window.__e, pid) : k.netGive(window.__e, pid); }}", pid1); r = await poll(m, 1, f"() => {{ {P}{F} return e ? [!!e.remote, A.name(e), e.bond] : 0; }}", lambda r: r and not r[0], 80); check('動かす人が 飼い主に移っても 名前と きずなが のこる', r[:2] == [False, 'ムギ'] and r[2] >= 65, r)
    await m.ev(1, f"() => {{ {P}{F}{o} e.sit = false; e.dg = {{ x: o[0] + 6, y: o[1] - 1, z: o[2] + 1, t: 1500, n: 0, go: 0 }}; }}"); r = await poll(m, 1, f"() => {{ {P}{F}{o} return e.dg && e.dg.at ? A.dug(w, o[0] + 6, o[1] - 1, o[2] + 1) : 0; }}", lambda r: r, 200); check('ここほれ ワンワン', r is True, r)
    r = await poll(m, 0, f"() => {{ {P} return k.ents.some(q => q.kind === 'item' && q.remote); }}", lambda r: r, 60); check('出た物は 友だちにも 見える', r, r)
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
