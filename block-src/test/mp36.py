# みんなの世界：えの がく。かざった絵・大きさ・はずすのが 友だちに とどく。おかしな物は 受け取らない。入り直しても のこる
import asyncio
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('えの島', '9753', 0, 2, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(1000)
    P = f"const k = {K}, w = k.world, p = k.player, B = k.B, A = k.PIC;"; O = await m.ev(0, f"() => {{ {P} return [Math.floor(p.x), 100, Math.floor(p.z)]; }}"); o = f"const o = {O};"
    for i in (0, 1): await m.ev(i, f"() => {{ {P}{o} k.settings.viewDist = 4; const h = () => {{ p.x = o[0] + {i * 2} + .5; p.y = o[1] + .01; p.z = o[2] + 2.5; p.vy = 0; p.fallDist = 0; p.hp = 20; }}; h(); window.__h = setInterval(h, 40); }}")
    D = "const D = (c) => { const v = document.createElement('canvas'); v.width = v.height = 16; const x = v.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 16, 16); return v.toDataURL('image/png'); };"
    await m.ev(0, f"() => {{ {P}{o}{D} for (let a = -4; a <= 4; a++) for (let b = -3; b <= 4; b++) for (let c = -1; c < 4; c++) w.setBlock(o[0] + a, o[1] + c, o[2] + b, c < 0 || b === -3 ? B.stone : 0, 0); w.setBlock(o[0], o[1] + 1, o[2] - 2, B.e_waku, 2); w.setEnt(o[0], o[1] + 1, o[2] - 2, {{ t: 'pic', d: '', s: 1 }}); A.pos = {{ x: o[0], y: o[1] + 1, z: o[2] - 2 }}; A.set(D('#e2463a'), 2); }}")
    G = f"() => {{ {P}{o}{D} const e = w.getEnt(o[0], o[1] + 1, o[2] - 2); return e ? [e.t, e.s, e.d === D('#e2463a') ? 1 : e.d === D('#3f7fe0') ? 2 : e.d === '' ? 0 : -1] : null; }}"
    r = await poll(m, 1, G, lambda r: r == ['pic', 2, 1], 100); check('かざった絵と 大きさが とどく', r == ['pic', 2, 1], r)
    r = await poll(m, 1, f"() => {{ {P} return A.map.size && [...A.map.values()].every(q => q.ready) ? 1 : 0; }}", lambda r: r, 60); check('相手の画面にも 絵が 出る', r == 1, r)
    await m.ev(1, f"() => {{ {P}{o}{D} A.pos = {{ x: o[0], y: o[1] + 1, z: o[2] - 2 }}; A.set(D('#3f7fe0'), 3); }}"); r = await poll(m, 0, G, lambda r: r == ['pic', 3, 2], 100); check('友だちが かえると こちらも かわる', r == ['pic', 3, 2], r)
    await m.ev(1, f"() => {{ {P}{o} const e = w.getEnt(o[0], o[1] + 1, o[2] - 2); e.d = 'javascript:alert(1)'; w.touch(o[0], o[1] + 1, o[2] - 2); }}"); r = await poll(m, 0, G, lambda r: r and r[2] == 0, 100); check('おかしな物は 絵なしに なる', r == ['pic', 3, 0], r)
    await m.ev(0, f"() => {{ {P}{o}{D} A.pos = {{ x: o[0], y: o[1] + 1, z: o[2] - 2 }}; A.set(D('#e2463a'), 1); }}"); await poll(m, 1, G, lambda r: r == ['pic', 1, 1], 100)
    await m.ev(1, f"async () => {{ clearInterval(window.__h); await {K}.game.quitToTitle(); }}"); await m.wait(800); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); r = await poll(m, 1, G, lambda r: r == ['pic', 1, 1], 200); check('入り直しても のこる', r == ['pic', 1, 1], r)
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
