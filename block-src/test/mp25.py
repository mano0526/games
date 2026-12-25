# みんなの世界での よび火の夜：相手にも 灯の体力と波が 見える・相手も敵を たおせる・勝つと 2人とも 段が上がった灯を見る・敵の受け持ちが 移らない
import asyncio
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('灯の島', '5353', 0, 2, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(1500)
    o = await m.ev(0, f"""() => {{ const k = {K}, w = k.world, p = k.player, B = k.B, x = Math.floor(p.x), y = 90, z = Math.floor(p.z), S = (a, b, c, id, m) => w.setBlock(x + a, y + b, z + c, id, m || 0, 1); k.net.testTime = 13000;
      for (let a = -23; a <= 23; a++) for (let b = -23; b <= 23; b++) {{ S(a, -1, b, B.stone); for (let c = 0; c < 4; c++) if (w.getBlock(x + a, y + c, z + b)) S(a, c, b, 0); }} S(0, 0, 0, B.tomoshibi, 1); p.x = x + .5; p.y = y; p.z = z + 3.5; p.vy = 0; p.hp = 20; p.damage = () => false; return [x, y, z]; }}""")
    await m.wait(1500); await m.ev(1, f"(o) => {{ const p = {K}.player; p.x = o[0] + 2.5; p.y = o[1] + .1; p.z = o[2] + 3.5; p.vy = 0; p.damage = () => false; }}", o); await m.wait(1500)
    await m.ev(0, f"(o) => {{ const k = {K}, y0 = k.RAID.why; k.RAID.why = () => null; k.player.inv[0] = {{ id: k.I.iron_ingot, n: 8, d: 0 }}; k.RAID.start(k.world, o[0], o[1], o[2], 1); k.RAID.why = y0; k.RAID.gap = 10; }}", o)
    r = await poll(m, 1, f"() => {{ const v = {K}.RAID.view(); return v ? [v.wave, v.hp, v.max, v.n] : null; }}", lambda r: r and r[0] == 1 and r[3] > 0); check('相手の画面にも 灯の体力と 波が 出る', r and r[2] == 150, r)
    r = await poll(m, 0, f"() => {K}.RAID.mobs.length", lambda r: r >= 2, 100); c = await poll(m, 1, f"() => {K}.ents.filter(e => e.kind === 'mob' && e.remote && {K}.MOBS[e.type].hostile).length", lambda q: q >= 2, 60); check('敵は 相手にも 見える', r >= 2 and c >= 2, (r, c))
    await m.ev(0, f"(o) => {{ const p = {K}.player; p.x = o[0] - 19.5; p.z = o[2] - 19.5; }}", o); await m.wait(2500); a = await m.ev(0, f"() => [{K}.RAID.mobs.length, {K}.RAID.mobs.filter(e => e.remote).length]"); check('ともした人が 少し はなれても 受け持ちは 移らない', a[0] >= 1 and a[1] == 0, a); await m.ev(0, f"(o) => {{ const p = {K}.player; p.x = o[0] + .5; p.z = o[2] + 3.5; }}", o)
    r = await m.ev(1, f"() => {{ let n = 0; for (const e of {K}.ents) if (e.kind === 'mob' && e.remote && {K}.MOBS[e.type].hostile) {{ {K}.hurtMob(e, 50, e.x + 1, e.z, 0); n++; }} return n; }}"); await m.wait(1200); b = await m.ev(0, f"() => {K}.RAID.mobs.filter(e => e.hp > 1).length"); check('相手が たおすと へる', b < a[0] or b == 0, (r, a[0], b))
    await m.ev(0, f"() => {{ const RA = {K}.RAID; RA.qu = []; for (const e of RA.mobs) e.dead = true; RA.wave = RA.waves; RA.gap = 0; }}")
    G = f"() => {{ const o = {o}, w = {K}.world; return [w.getBlock(o[0], o[1], o[2]) === {K}.B.tomoshibi, w.getMeta(o[0], o[1], o[2]), !!{K}.RAID.view(), !!{K}.game.ach.raid].join(); }}"
    r = [await poll(m, i, G, lambda r: r == 'true,2,false,true') for i in (0, 1)]; check('勝つと 2人とも 2の段・めあて達成', r == ['true,2,false,true'] * 2, r)
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
