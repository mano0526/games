# みんなの世界での からくり：相手の画面でも 線・扉・ランプ・かくし壁が 同じになる。どちらが さわっても 動く。矢や音が 2重に出ない
import asyncio
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('からくり島', '5353', 0, 2, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(1500)
    o = await m.ev(0, f"""() => {{ const k = {K}, w = k.world, p = k.player, B = k.B, x = Math.floor(p.x), y = 90, z = Math.floor(p.z); k.game.rules.mobs = false; const S = (a, b, c, id, m) => w.setBlock(x + a, y + b, z + c, id, m || 0, 1);
      for (let a = -7; a <= 7; a++) for (let b = -10; b <= 4; b++) for (let c = -1; c < 4; c++) S(a, c, b, c < 0 ? B.stone : 0); p.x = x + .5; p.y = y + .01; p.z = z + 2.5; p.vy = 0;
      S(-3, 0, -4, B.lever, 4); for (let a = -2; a <= 2; a++) S(a, 0, -4, B.hibiki); S(3, 0, -4, B.k_lamp); S(0, 0, -5, B.door_oak, 0); S(0, 1, -5, B.door_oak, 8); S(-1, 0, -5, B.kabe_cobble); S(5, 0, -4, B.fumiita); S(6, 0, -4, B.uchidashi, 0); const it = new Array(27).fill(null); it[0] = {{ id: k.I.arrow, n: 9, d: 0 }}; w.setEnt(x + 6, y, z - 4, {{ t: 'chest', items: it }}); w.touch(x + 6, y, z - 4); return [x, y, z]; }}""")
    await m.wait(1000); await m.ev(1, f"(o) => {{ const k = {K}, p = k.player; k.game.rules.mobs = false; p.x = o[0] - 2.5; p.y = o[1] + .1; p.z = o[2] + 1.5; p.vy = 0; }}", o); await m.wait(1200)
    ST = f"() => {{ const o = {o}, k = {K}, w = k.world, g = (a, b, c) => [w.getBlock(o[0] + a, o[1] + b, o[2] + c), w.getMeta(o[0] + a, o[1] + b, o[2] + c)]; return [g(-3, 0, -4)[1], g(2, 0, -4)[1], g(3, 0, -4)[0] === k.B.k_lamp_on, g(0, 0, -5)[1], g(0, 1, -5)[1], g(-1, 0, -5)[0] === k.B.kabe_o_cobble].join(); }}"
    TAP = f"() => {{ const o = {o}, k = {K}, w = k.world; k.player.interactBlock(w, {{ x: o[0] - 3, y: o[1], z: o[2] - 4, id: k.B.lever, meta: w.getMeta(o[0] - 3, o[1], o[2] - 4) }}, 'lever'); }}"
    ON = '12,8,true,20,28,true'; OFF = '4,0,false,0,8,false'
    await m.ev(1, TAP); r = [await poll(m, i, ST, lambda r: r == ON) for i in (1, 0)]; check('B が レバーを 入れる → 2人とも 同じ', r == [ON, ON], r)
    await m.ev(0, TAP); r = [await poll(m, i, ST, lambda r: r == OFF) for i in (0, 1)]; check('A が 切る → 2人とも 同じ', r == [OFF, OFF], r)
    want = ON; bad = 0
    for n in range(8):   # さわった人と 反対がわの人が 同じ すがたを 見るまで 待ってから、次の人が さわる
        await m.ev((n + 1) & 1, TAP); r = [await poll(m, i, ST, lambda r, w=want: r == w) for i in (0, 1)]; bad += r != [want, want]; want = OFF if want == ON else ON
    check('かわるがわる 8回 さわっても ずれない', bad == 0 and r == [OFF, OFF], [bad, r])
    for _ in range(4): await m.ev(1, TAP); await m.ev(0, TAP); await m.wait(350)
    r = await poll(m, 0, ST, lambda r: r in (ON, OFF)); await m.wait(1200); r = [await m.ev(i, ST) for i in (0, 1)]; check('ほぼ同時に さわっても 2人は 同じ すがたに なる', r[0] == r[1] and r[0] in (ON, OFF), r)
    if r[0] == ON: await m.ev(0, TAP); r = [await poll(m, i, ST, lambda r: r == OFF) for i in (0, 1)]; check('切れた すがたに もどせる', r == [OFF, OFF], r)
    SH = f"() => {{ const o = {o}, e = {K}.world.getEnt(o[0] + 6, o[1], o[2] - 4); return e && e.items[0] ? e.items[0].n : 0; }}"
    n0 = [await m.ev(i, SH) for i in (0, 1)]; await m.ev(1, f"(o) => {{ const p = {K}.player; p.x = o[0] + 5.5; p.z = o[2] - 3.5; p.y = o[1]; }}", o); t0 = await m.ev(1, f"() => {K}.world.tick"); await m.wait(700); t1 = await m.ev(1, f"() => {K}.world.tick"); await m.ev(1, f"(o) => {{ const p = {K}.player; p.x = o[0] - 2.5; p.z = o[2] + 1.5; }}", o); await m.wait(2500)
    n1 = [await m.ev(i, SH) for i in (0, 1)]; pl = [await m.ev(i, f"() => {{ const o = {o}; return {K}.world.getMeta(o[0] + 5, o[1], o[2] - 4); }}") for i in (0, 1)]
    check('ふみ板で 矢が 出る（のっている間 1秒に1本。2重に へらない）・板は もどる', n0 == [9, 9] and n1[0] == n1[1] and 1 <= 9 - n1[0] <= (t1 - t0) / 20 + 3 and pl == [0, 0], (n0, n1, pl, t1 - t0))
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
