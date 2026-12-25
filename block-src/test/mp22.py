# みんなの世界での ゾンビ・ガイコツ・オオグモ：はい出る・くずれる・のぼる すがたと、なかま呼びが 相手にも伝わる
import asyncio
from mplib import Mp, K
ok_all = True
def check(name, cond, extra=''):
    global ok_all
    print(('OK  ' if cond else 'NG  ') + name, extra)
    if not cond: ok_all = False
async def poll(m, i, js, cond, n=60, ms=200):
    r = None
    for _ in range(n):
        r = await m.ev(i, js)
        if cond(r): break
        await m.wait(ms)
    return r
async def main():
    m = await Mp().start(2)
    await m.ev(0, f"() => {{ {K}.game.startNew('骨の島', '5353', 0, 2, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(2000)
    v = [await m.ev(i, f"() => {K}.NET_VER") for i in (0, 1)]; check('通信の版', v[0] == v[1] and v[0] >= 9, v)
    o = await m.ev(0, f"""() => {{ const k = {K}, w = k.world, B = k.B, p = k.player, ox = Math.floor(p.x), oz = Math.floor(p.z), Y = Math.floor(p.y) + 12;
      for (let z = -10; z <= 10; z++) for (let x = -10; x <= 10; x++) {{ w.setBlock(ox + x, Y - 2, oz + z, B.stone, 0); w.setBlock(ox + x, Y - 1, oz + z, B.grass, 0); }} p.x = ox + .5; p.y = Y + .01; p.z = oz + 7.5; return [ox, Y, oz]; }}""")
    await m.wait(1200)
    for i in (0, 1): await m.ev(i, f"(o) => {{ const k = {K}, p = k.player; window.__o = o; k.game.rules.mobs = true; if ({i}) {{ p.x = o[0] + 5.5; p.y = o[1] + .01; p.z = o[2] + 7.5; p.vy = 0; }} setInterval(() => {{ p.hp = 20; p.hurtT = 5; for (const e of k.ents) if (!e.remote && e.kind === 'mob' && !e.mine) e.dead = true; }}, 60); }}", o)
    await m.wait(1000)
    SP = lambda t, dx, dz, f='': f"() => {{ const k = {K}, o = window.__o, e = k.spawnMob('{t}', o[0] + {dx} + .5, o[1], o[2] + {dz} + .5); e.mine = true; {f}; window.__e = e; }}"
    P = lambda t, x: f"() => {{ const e = {K}.ents.find(e => e.remote && e.type === '{t}' && !e.dead); return e ? {x} : null; }}"
    await m.ev(0, SP('zombi', -4, -7, 'e.fuse = 60')); r = await poll(m, 1, P('zombi', '[e.fuse, e.y - window.__o[1]]'), lambda r: r and r[0] > 0); check('ゾンビが はい出るのが 相手にも見える', r and r[0] > 0, r)
    r = await poll(m, 1, P('zombi', 'e.fuse'), lambda r: r == 0, 250); check('はい出し終わると 相手の画面でも 立っている', r == 0, r)
    await m.ev(0, SP('zombi', -7, -4)); await m.wait(700)
    await m.ev(1, f"() => {{ const k = {K}, e = k.ents.find(e => e.remote && e.type === 'zombi'); k.hurtMob(e, 1, k.player.x, k.player.z); }}")
    r = await poll(m, 0, f"() => {K}.ents.filter(e => e.type === 'zombi' && e.mad > 0).length", lambda r: r >= 2); check('B が たたいても、A が動かす なかまが おこる', r >= 2, r)
    await m.ev(0, f"() => {{ for (const e of {K}.ents) if (e.kind === 'mob') e.dead = true; }}"); await m.ev(0, SP('gaikotsu', 5, -5)); await poll(m, 1, P('gaikotsu', '1'), lambda r: r)
    HIT = f"() => {{ const k = {K}, e = k.ents.find(e => e.remote && e.type === 'gaikotsu'); e.hurt = 0; return k.hurtMob(e, 30, k.player.x, k.player.z); }}"
    await m.ev(1, HIT); r = await poll(m, 1, P('gaikotsu', '[e.fuse, e.hp]'), lambda r: r and r[0] > 3); check('B が たたくと ガイコツが くずれ、B の画面でも ばらばら', r and r[0] > 3 and r[1] == 1, r)
    await poll(m, 0, '() => !(window.__e.hurt > 0)', lambda r: r)   # 1回目の むてき時間が すぎるのを 待つ
    await m.ev(0, '() => { window.__e.fuse = 78; }')   # 組みなおる（4秒）前に 2回目をたたく。計算機が混んでいる時の おくれで 試験が ぶれないように
    await m.wait(150); await m.ev(1, HIT); r = await poll(m, 0, f"() => [window.__e.dead, {K}.ents.filter(e => e.kind === 'item' && e.id === {K}.I.hone).length]", lambda r: r[0]); check('もう1回で たおれて 骨が出る', r[0], r)
    await m.ev(0, f"() => {{ const k = {K}, w = k.world, o = window.__o; for (let x = -10; x <= 10; x++) for (let y = 0; y < 5; y++) w.setBlock(o[0] + x, o[1] + y, o[2] - 2, k.B.stone, 0); }}"); await m.wait(600)
    await m.ev(0, SP('oogumo', 0, -5, 'e.mad = 9999')); r = await poll(m, 1, P('oogumo', '(window.__mc = Math.max(window.__mc || 0, e.climb))'), lambda r: r and r > .4, 200, 60); check('オオグモが かべを のぼる姿が 相手にも見える', r and r > .4, r)
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:4]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
if __name__ == "__main__": asyncio.run(main())
