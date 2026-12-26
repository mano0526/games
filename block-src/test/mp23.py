# みんなの世界での釣り：相手の画面に ウキと糸が出る・引き上げると消える・つれた魚は つった人だけに入る・整理したチェストが 2人で同じ
import asyncio
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('魚の島', '5353', 0, 0, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(1500)
    o = await m.ev(0, f"() => {{ const k = {K}, w = k.world, p = k.player, B = k.B, x = Math.floor(p.x), y = 90, z = Math.floor(p.z); k.game.rules.mobs = false; for (let a = -6; a <= 6; a++) for (let b = -10; b <= 4; b++) for (let c = -2; c < 4; c++) w.setBlock(x + a, y + c, z + b, c < 0 ? (b < -1 && b > -9 && Math.abs(a) < 6 && c > -2 ? B.water : B.stone) : 0, 0); p.x = x + .5; p.y = y + .01; p.z = z + .5; p.yaw = 0; p.pitch = -.3; p.vy = 0; p.inv.fill(null); p.inv[0] = {{ id: k.I.rod, n: 1, d: 0 }}; p.sel = 0; return [x, y, z]; }}")
    await m.wait(1200); await m.ev(1, f"(o) => {{ const p = {K}.player; p.x = o[0] + 2.5; p.y = o[1] + .1; p.z = o[2] + 1.5; p.vy = 0; p.inv.fill(null); }}", o); await m.wait(800)
    await m.ev(0, f"() => {{ const k = {K}; k.fishing.press(k.world); }}"); await poll(m, 0, f"() => {K}.fishing.ph", lambda r: r == 'wait')
    a = await m.ev(0, f"() => [{K}.fishing.x, {K}.fishing.z]")
    r = await poll(m, 1, f"() => {{ for (const p of {K}.net.peers.values()) if (p.bob) return [p.held === {K}.I.rod, ...p.bob]; return null; }}", lambda r: r and abs(r[3] - a[1]) < .3)
    check('相手の画面に ウキが 出る（同じ場所）', r and r[0] and abs(r[1] - a[0]) < .3 and abs(r[3] - a[1]) < .3, (r, a))
    await m.ev(0, f"() => {{ const k = {K}; k.fishing.land({{ id: k.I.tai, n: 1, pw: 3, xp: 1, cm: 50, k: .3, kind: 'fish' }}); }}")
    r = await poll(m, 1, f"() => [...{K}.net.peers.values()].every(p => !p.bob)", lambda r: r); n = [await m.ev(i, f"() => {K}.player.countSpec({K}.I.tai)") for i in (0, 1)]; check('つりおわると 消える・魚は つった人だけ', r and n == [1, 0], n)
    await m.ev(0, f"(o) => {{ const k = {K}, w = k.world, B = k.B; w.setBlock(o[0] + 2, o[1], o[2], B.chest, 0); const it = new Array(27).fill(null); it[3] = {{ id: B.dirt, n: 30, d: 0 }}; it[9] = {{ id: k.I.coal, n: 5, d: 0 }}; it[20] = {{ id: B.dirt, n: 50, d: 0 }}; w.setEnt(o[0] + 2, o[1], o[2], {{ t: 'chest', items: it }}); w.touch(o[0] + 2, o[1], o[2]); }}", o)
    J = f"() => {{ const o = {o}, k = {K}, e = k.world.getEnt(o[0] + 2, o[1], o[2]); return e ? e.items.map(q => q ? q.id + ':' + q.n : '').join('|') : ''; }}"
    await poll(m, 1, J, lambda r: ':50' in (r or '')); await m.ev(1, f"(o) => {{ const k = {K}; k.ui.open('chest', k.world.getEnt(o[0] + 2, o[1], o[2]), {{ x: o[0] + 2, y: o[1], z: o[2] }}); k.ui.sortNow(); k.ui.close(true); }}", o); b = await m.ev(1, J)
    a = await poll(m, 0, J, lambda r: r == b); check('B が整理した チェストが A でも 同じ', a == b and b.count(':') == 3 and ':64' in b, (a, b))
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
