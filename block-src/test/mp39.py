# みんなの世界での ネコ・ヤギ・巣箱：ほかの人が動かしている ネコを なつかせる・色・すわる／ヤギの においは 使った人に／みつの量が 相手にも見える
import asyncio, sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(name, cond, extra=''):
    global ok_all
    print(('OK  ' if cond else 'NG  ') + name, extra, flush=True)
    if not cond: ok_all = False
async def main():
    m = await Mp().start(2)
    await m.ev(0, f"() => {{ {K}.game.startNew('ネコの島', '5151', 0, 0, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(1500)
    o = await m.ev(0, f"""() => {{ const k = {K}, w = k.world, B = k.B, p = k.player; const ox = Math.floor(p.x), oz = Math.floor(p.z), Y = Math.floor(p.y) + 10;
      for (let z = -7; z <= 7; z++) for (let x = -7; x <= 7; x++) {{ w.setBlock(ox + x, Y - 1, oz + z, B.grass, 0); for (let y = Y; y < Y + 5; y++) w.setBlock(ox + x, y, oz + z, 0, 0); if (Math.abs(x) === 7 || Math.abs(z) === 7) w.setBlock(ox + x, Y, oz + z, B.cobble, 0); }}
      for (const e of k.ents) if (!e.remote) e.dead = true; p.x = ox - 3.5; p.y = Y + 0.01; p.z = oz + 0.5; w.setBlock(ox + 2, Y - 5, oz + 1, B.ore_gold, 0); w.setBlock(ox - 2, Y, oz - 3, B.subako, 1 | 2 << 2); w.setBlock(ox - 1, Y, oz - 4, B.flower_red, 0);
      const c = k.spawnMob('neko', ox - 2.5, Y, oz + 1.5); c.color = 4; k.spawnMob('yagi', ox - 2.5, Y, oz - 0.5); k.spawnMob('pengin', ox - 1.5, Y, oz + 2.5); return [ox, Y, oz]; }}""")
    await m.wait(1000); await m.ev(1, f"(o) => {{ const p = {K}.player; window.__o = o; p.x = o[0] + 3.5; p.y = o[1] + 0.01; p.z = o[2] + 0.5; p.vx = p.vy = p.vz = 0; }}", o)
    r = await poll(m, 1, f"() => {K}.ents.filter(e => e.remote && e.kind === 'mob' && ['neko', 'yagi', 'pengin'].includes(e.type)).map(e => e.type + e.color).sort()", lambda r: len(r) == 3)
    check('3種が 相手にも見える（毛の色も）', r == ['neko4', 'pengin0', 'yagi0'], r)
    pid1 = await m.ev(1, f"() => {K}.net.pid"); st = None
    for _ in range(60):
        st = await m.ev(1, f"() => {{ const k = {K}, p = k.player, d = k.ents.find(e => e.type === 'neko'); if (!d) return null; p.inv[0] = {{ id: k.I.aji, n: 40, d: 0 }}; p.sel = 0; if (!d.tamer) p.useOnMob(d, 'tame', p.held()); return [d.tamer, !!k.game.ach.neko, !!d.remote]; }}")
        if st and st[0] == pid1 and st[1]: break
        await m.wait(400)
    check('B が ネコを なつかせる（実績も B に）', bool(st) and st[0] == pid1 and st[1], st)
    a = await m.ev(0, f"() => {{ const k = {K}, d = k.ents.find(e => e.type === 'neko'); return [d.tamer, !!k.game.ach.neko, k.mobUse(d, null)]; }}"); check('A からも B のネコ・A には 指図できない', a == [pid1, False, None], a)
    await m.ev(1, f"() => {{ const k = {K}, d = k.ents.find(e => e.type === 'neko'); k.player.useOnMob(d, 'sit', null); }}")
    a = await poll(m, 0, f"() => {K}.ents.find(e => e.type === 'neko').sit", lambda r: r is True); b = await poll(m, 1, f"() => {K}.ents.find(e => e.type === 'neko').sit", lambda r: r is True); check('おすわりが 両方に', a is True and b is True)
    r = await m.ev(1, f"() => {{ const k = {K}, p = k.player, e = k.ents.find(e => e.type === 'yagi'); p.inv[1] = {{ id: k.I.wheat, n: 3, d: 0 }}; p.sel = 1; const a = k.mobUse(e, p.held()); p.useOnMob(e, a, p.held()); return [a, k.NAKA.mark && k.NAKA.mark.y - window.__o[1], p.inv[1].n]; }}"); await m.wait(600)
    r2 = await m.ev(0, f"() => {{ const k = {K}; return [k.NAKA.mark, k.ents.find(e => e.type === 'yagi').love > 0]; }}"); check('ヤギの においは 使った人だけ', r == ['sniff', -5, 2] and r2 == [None, True], [r, r2])
    r = await m.ev(1, f"() => {{ const k = {K}, w = k.world, o = window.__o, x = o[0] - 2, y = o[1], z = o[2] - 3; w.time = 6000; const m0 = w.getMeta(x, y, z) >> 2; k.NAKA.take(w, {{ x, y, z, id: k.B.subako, meta: w.getMeta(x, y, z) }}); return [m0, k.player.inv.reduce((s, q) => s + (q && q.id === k.I.hachimitsu ? q.n : 0), 0)]; }}")
    a = await poll(m, 0, f"() => {{ const k = {K}, L = k.ents; return k.world.getMeta({o[0] - 2}, {o[1]}, {o[2] - 3}); }}", lambda r: r == 1); check('巣箱の みつが 両方で へる', r == [2, 2] and a == 1, [r, a])
    err = [l for i in (0, 1) for l in m.logs[i] if 'error' in l.lower() and 'favicon' not in l and 'status of 404' not in l] if hasattr(m, 'logs') else []; check('エラーなし', not err, err[:3])
    print('ALL OK' if ok_all else 'SOME NG'); await m.close()
asyncio.run(main())
