# みんなの世界での 海の生き物と 宝：魚の色が 同じに見える・相手も たおせる・宝箱の中身を 相手も あけられる・しるしが 2人とも 消える
import asyncio
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('海の島', '5353', 0, 2, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(1500)
    o = await m.ev(0, f"""() => {{ const k = {K}, w = k.world, p = k.player, B = k.B, x = Math.floor(p.x), y = 80, z = Math.floor(p.z), S = (a, b, c, id, m) => w.setBlock(x + a, y + b, z + c, id, m || 0, 0);
      k.seaSpawn0 = 1; for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) for (let c = -1; c < 5; c++) S(a, c, b, c < 0 || Math.max(Math.abs(a), Math.abs(b)) === 8 ? B.stone : B.water); p.x = x + .5; p.y = y + 1; p.z = z + 3.5; p.vy = 0; p.damage = () => false; k.game.rules.mobs = false; return [x, y, z]; }}""")
    await m.wait(1500); await m.ev(1, f"(o) => {{ const p = {K}.player; p.x = o[0] + 2.5; p.y = o[1] + 1; p.z = o[2] + 3.5; p.vy = 0; p.damage = () => false; }}", o)
    n = await m.ev(0, f"(o) => {{ const k = {K}; for (let i = 0; i < 4; i++) {{ const e = k.spawnMob('sakana', o[0] - 3 + i, o[1] + 2, o[2] - 3); e.color = 2; }} return k.ents.filter(e => e.type === 'sakana' && e.color === 2 && !e.remote).length; }}", o)
    r = await poll(m, 1, f"() => {{ const L = {K}.ents.filter(e => e.type === 'sakana' && e.remote); return [L.length, L.filter(e => e.color === 2).length]; }}", lambda r: r and r[1] >= 3); check('魚と その色が 相手にも 見える', r[1] >= 3, (n, r))
    await m.ev(1, f"() => {{ for (const e of {K}.ents) if (e.type === 'sakana' && e.remote) {K}.hurtMob(e, 9, e.x + 1, e.z, 0); }}"); r = await poll(m, 0, f"() => {K}.ents.filter(e => e.type === 'sakana' && e.color === 2 && !e.remote && e.hp > 0).length", lambda r: r == 0, 60); d = await poll(m, 1, f"() => {K}.ents.filter(e => e.kind === 'item' && e.id === {K}.I.tai).length + {K}.player.countSpec({K}.I.tai)", lambda r: r >= 1, 60); check('相手が たおすと タイが 落ちる', r == 0 and d >= 1, (r, d))
    X = await m.ev(0, f"() => {{ const k = {K}, p = k.player; p.inv.fill(null); p.sel = 0; p.inv[0] = {{ id: k.I.takara_map, n: 1, d: 0 }}; k.takara.read(); const S = k.takara.mine()[0]; return S ? [S[1].x, S[1].h, S[1].z] : null; }}"); r = await poll(m, 1, f"() => {K}.map.pins.filter(p => p.n === 'たから').length", lambda r: r == 1); check('地図の しるしは 相手にも 見える', X and r == 1, (X, r))
    for i in (0, 1): await m.ev(i, f"(X) => {{ const p = {K}.player; p.mode = 1; p.flying = true; p.x = X[0] + {3 + i}; p.y = X[1] + 4; p.z = X[2] + 2; p.vy = 0; }}", X)
    L = [await poll(m, i, f"() => {K}.world.areaLoaded({X[0]}, {X[2]}, 6, 2)", lambda r: r, 500) for i in (0, 1)]; check('宝の場所が 2人とも 読みこまれる', all(L), L)
    y = await m.ev(0, f"(X) => {{ const k = {K}, w = k.world, y = k.takara.ground(w, X[0], X[2]); k.player.finishBreak(w, {{ x: X[0], y, z: X[2], id: w.getBlock(X[0], y, X[2]) || k.B.dirt, meta: 0 }}); window.__dg = [y, k.takara.mine().map(q => q[1]), k.player.inv.slice(0, 3), k.player.mode, w.isLoaded(X[0], X[2]), w.getBlock(X[0], y, X[2]), w.dim]; return y; }}", X)
    r = await poll(m, 1, f"() => {{ const w = {K}.world, e = w.getEnt({X[0]}, {y}, {X[2]}); return [w.getBlock({X[0]}, {y}, {X[2]}) === {K}.B.chest, e && e.items ? e.items.filter(Boolean).length : 0, {K}.map.pins.filter(p => p.n === 'たから').length].join(); }}", lambda r: r and r.startswith('true') and r.endswith(',0') and not ',0,' in r); check('ほり出した宝箱を 相手も あけられる・しるしが 消える', r.startswith('true') and r.endswith(',0') and ',0,' not in r, r)
    if not r.startswith('true'): print('失敗の中身', X, await m.ev(0, '() => JSON.stringify(window.__dg)'))
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
