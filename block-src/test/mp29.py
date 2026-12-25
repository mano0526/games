# みんなの世界での 村のたのみごと：受け持ちでない人も わたせる・村が そだつのが 2人に見える・2人とも そだてても 2重に ならない
import asyncio
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('村の島', '8642', 0, 0, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(1200)
    for i in (0, 1): await m.ev(i, f"(i) => {{ const k = {K}, p = k.player, V = window.__V = k.game.villageNear(p.x, p.z); k.settings.viewDist = 4; k.game.rules.day = true; p.damage = () => false; p.x = V.x + 2.5; p.z = V.z + (i ? -2.5 : 2.5); p.y = V.y + 1.2; p.vy = 0; }}", i)
    N = f"() => {{ const k = {K}; return k.VIL.loaded(k.world, window.__V) ? k.ents.filter(e => e.type === 'sato' && !e.dead).length : 0; }}"
    a = await poll(m, 0, N, lambda n: n > 4, 300); b = await poll(m, 1, N, lambda n: n > 4, 300); check('2人とも 村が見える', a and b, (a, b))
    GIVE = f"""() => {{ const k = {K}, p = k.player, V = window.__V, S = k.ents.filter(e => e.type === 'sato' && !e.dead && k.VIL.make(e.vs, k.world.day)[0] === 'i'), e = S.find(e => e.remote) || S[0], q = k.VIL.make(e.vs, k.world.day);
      p.inv.fill(null); p.inv[0] = {{ id: q[1], n: q[2], d: 0 }}; p.vil[k.VIL.key(V)] = [2, 0]; k.VIL.give(e); return [!!e.remote, p.vil[k.VIL.key(V)], p.countSpec(k.I.jade) >= q[3]]; }}"""
    r = [await m.ev(i, GIVE) for i in (0, 1)]; check('わたせる（受け持ちでない人も）・なかよしが 上がる', all(x[1][0] >= 3 and x[2] for x in r) and any(x[0] for x in r), r)
    B = f"() => {{ const k = {K}; return k.player.vil[k.VIL.key(window.__V)][1] === 1 && !k.VIL.q.length; }}"
    await poll(m, 0, B, lambda x: x, 300); await poll(m, 1, B, lambda x: x, 300); await m.wait(1500)
    C = f"""() => {{ const k = {K}, w = k.world, V = window.__V; let n = 0, h = 0; for (let x = V.x - 40; x <= V.x + 40; x++) for (let z = V.z - 40; z <= V.z + 40; z++) for (let y = V.y - 8; y < V.y + 12; y++) if (w.isLoaded(x, z) && w.getBlock(x, y, z) === k.B.lantern) {{ n++; if (w.getBlock(x, y - 1, z) === k.B.lantern) h++; }} return [n, h]; }}"""
    a = await poll(m, 0, C, lambda q: q[0] > 12); b = await poll(m, 1, C, lambda q: q == a); check('ふえた あかりが 同じ数・2重でない', a == b and a[0] > 12 and a[1] == 0, (a, b))
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
