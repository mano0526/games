# 釣り（なげる・あわせ・引き合い・切れる・にげる・ずかん・場所と時間）と 荷物の整理（1人用）
import asyncio, os
from lib import Sess
K = 'window.__kk'; ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print('OK ' if c else 'NG ', n, x)
async def main():
    s = await Sess().start(960, 540); await s.ev(f"() => {{ {K}.settings.viewDist = 4; }}"); await s.new_world('777', mode=0, diff=2)
    await s.ev(f"""() => {{ const k = {K}, w = k.world, p = k.player, B = k.B, I = k.I; k.game.rules.mobs = false; w.time = 5000; const x = Math.floor(p.x), y = 90, z = Math.floor(p.z); window.__o = [x, y, z];
      for (let a = -6; a <= 6; a++) for (let b = -14; b <= 3; b++) for (let c = -3; c < 5; c++) w.setBlock(x + a, y + c, z + b, c < 0 ? (b < -1 && b > -13 && Math.abs(a) < 6 && c > -3 ? B.water : B.stone) : 0, 0);
      p.x = x + .5; p.y = y; p.z = z + .5; p.vx = p.vy = p.vz = 0; p.yaw = 0; p.pitch = -.25; p.inv.fill(null); p.inv[0] = {{ id: I.rod, n: 1, d: 0 }}; p.sel = 0; p.hp = p.food = 20; }}""")
    await s.wait(900); ph = f"() => {K}.fishing.ph"
    async def cast():
        await s.ev(f"() => {{ const f = {K}.fishing; if (f.on) f.end(); f.press({K}.world); }}")
        for _ in range(60):
            if await s.ev(ph) != 'fly': break
            await s.wait(60)
    await cast(); r = await s.ev(f"() => {{ const f = {K}.fishing; return [f.ph, f.open, f.wait, f.wy - window.__o[1]]; }}"); check('なげると 水に うかぶ', r[0] == 'wait' and r[1] == 25 and abs(r[3] + .12) < .02, r); await s.shot('fish_wait')
    await s.ev(f"() => {{ const f = {K}.fishing; f.wait = f.t + 1.2; }}")
    for _ in range(80):
        if await s.ev(ph) == 'bite': break
        await s.wait(50)
    await s.shot('fish_bite'); check('魚が かかる', await s.ev(ph) == 'bite')
    await s.ev(f"() => {{ const f = {K}.fishing; f.got = {{ id: {K}.I.tai, n: 1, pw: 3, xp: 4, cm: 71.5, k: .6, kind: 'fish' }}; f.press(); }}"); await s.wait(250); await s.shot('fish_fight'); check('あわせると 引き合いに', await s.ev(ph) == 'fight')
    # 引き方ごとの 勝ち負け（計算だけ）
    r = await s.ev(f"""() => {{ const k = {K}, f = k.fishing, p = k.player, w = k.world, out = {{}}; f.end(); const hud = k.ui.fishHud, card = k.ui.fishCard, ts = k.ui.toast; k.ui.fishHud = k.ui.fishCard = k.ui.toast = () => {{}}; k.audio.play = () => {{}}; k.game.hitStop = () => {{}};
      for (const pw of [1, 3, 5]) for (const how of ['calm', 'always', 'never', 'greedy']) {{ let win = 0, T = 0; for (let i = 0; i < 60; i++) {{ p.inv.fill(null); p.inv[0] = {{ id: k.I.rod, n: 1, d: 0 }}; f.on = true; f.ph = 'bite'; f.x = window.__o[0] + .5; f.z = window.__o[2] - 6; f.y = f.wy = window.__o[1] - .1; f.got = {{ id: k.I.tai, n: 1, pw, xp: 0, cm: 40, k: .2, kind: 'fish' }}; const c0 = (p.fish[k.I.tai] || [0])[0]; f.hook(); let t = 0, react = 0; for (; t < 60 && f.on; t += .05) {{ react = f.run === window.__r ? react + .05 : 0; window.__r = f.run; const run = react > .25 ? f.run : !f.run; f.step(w, .05, how === 'always' || (how === 'calm' && !run) || (how === 'greedy' && (!run || f.T < .4))); }} if ((p.fish[k.I.tai] || [0])[0] > c0) {{ win++; T += t; }} }} out[pw + how] = [win, +(T / Math.max(1, win)).toFixed(1)]; }}
      k.ui.fishHud = hud; k.ui.fishCard = card; k.ui.toast = ts; return out; }}""")
    check('ゆるめながら 引けば つれる（強い魚ほど 長い）', r['1calm'][0] >= 57 and r['3calm'][0] >= 50 and 33 <= r['5calm'][0] and r['5calm'][1] > r['1calm'][1] * 1.3 and r['5calm'][1] < 20, r)
    check('引きっぱなしは 強い魚では 切れる・何もしないと にげる', r['5always'][0] <= 3 and r['3always'][0] <= 20 and r['1never'][0] == 0, '')
    check('あばれている間にも 少し引くと 早い（危険と見返り）', r['3greedy'][1] < r['3calm'][1], '')
    r = await s.ev(f"""() => {{ const k = {K}, f = k.fishing, w = k.world, o = window.__o, I = k.I, bi = w.biomeAt; f.x = o[0]; f.y = o[1]; f.z = o[2] - 5; f.open = 25; const P = (b, t, n) => {{ w.biomeAt = () => b; w.time = t; const c = {{}}; for (let i = 0; i < n; i++) {{ const g = f.choose(w); c[g.id] = (c[g.id] || 0) + 1; }} return c; }};
      const sea = P(0, 5000, 2500), river = P(10, 5000, 2500), rn = P(10, 17000, 2500); f.open = 6; const pud = P(10, 5000, 800); delete w.biomeAt; if (w.biomeAt !== bi) w.biomeAt = bi; f.y = 30; f.open = 25; return {{ sea, river, rn, pud, I: {{ aji: I.aji, maguro: I.maguro, funa: I.funa, namazu: I.namazu, ayu: I.ayu, jade: I.jade, koi: I.koi }} }}; }}""")
    g = lambda a, n: r[a].get(str(r['I'][n]), 0)
    check('海・川・昼・夜で つれる魚が ちがう', g('sea', 'aji') > 300 and 20 < g('sea', 'maguro') < 170 and g('sea', 'funa') == 0 and g('river', 'funa') > 300 and g('river', 'aji') == 0 and g('river', 'namazu') == 0 and g('rn', 'namazu') > 200 and g('rn', 'ayu') == 0, {k: g(a, k) for a, k in [('sea', 'aji'), ('sea', 'maguro'), ('river', 'funa'), ('rn', 'namazu')]})
    check('せまい水たまりでは 宝も 大物も つれない', g('pud', 'jade') == 0 and g('pud', 'koi') == 0 and g('pud', 'funa') > 100, '')
    await s.ev(f"() => {{ const k = {K}; k.world.time = 5000; k.player.fish = {{}}; k.fishing.land({{ id: k.I.tai, n: 1, pw: 3, xp: 4, cm: 81.5, k: .8, kind: 'fish' }}); }}"); await s.wait(650); await s.shot('fish_card')
    r = await s.ev(f"() => {{ const k = {K}, p = k.player; const q = JSON.parse(JSON.stringify(p.serialize())); p.load(q); return [p.fish[k.I.tai], p.countSpec(k.I.tai) > 0, !!k.game.ach.fish]; }}"); check('つれた記録・持ち物・めあて・セーブ', r == [[1, 81.5], True, True], r)
    await s.ev(f"() => {{ const k = {K}; k.game.pause(true); k.ui.noteTab = 'fish'; k.ui.openNotes(); }}"); await s.wait(400); await s.shot('fish_dex'); r = await s.ev("() => [document.querySelectorAll('.dexc').length, document.querySelectorAll('.dexc:not(.no)').length]"); check('さかなの ずかん', r == [14, 1], r)
    await s.ev(f"() => {{ document.querySelector('#noteTabs [data-t=goal]').click(); }}"); await s.wait(200); r = await s.ev("() => document.querySelectorAll('#notes .note').length"); check('めあてに もどれる', r > 40, r)
    await s.ev(f"() => {{ {K}.ui.back(); }}"); await s.wait(200); r = await s.ev(f"() => {K}.ui.menu"); check('もどるで ポーズの画面へ', r == 'mPause', r); await s.ev(f"() => {K}.game.resume()"); await s.wait(300)
    # 整理
    r = await s.ev(f"""() => {{ const k = {K}, p = k.player, I = k.I, B = k.B, o = window.__o; p.inv.fill(null); const put = (i, id, n, d) => p.inv[i] = {{ id, n, d: d || 0 }}; put(0, I.rod, 1); put(10, B.stone, 40); put(14, B.stone, 40); put(20, I.bread, 3); put(25, I.bread, 4); put(30, I.iron_pick, 1, 5); put(33, I.coal, 9); const tot = () => p.inv.reduce((a, q) => a + (q ? q.n : 0), 0), t0 = tot(); k.ui.open('inv'); k.ui.sortNow();
      const a = p.inv.slice(9, 16).map(q => q && [q.id, q.n, q.d]), ok = tot() === t0 && p.inv[0].id === I.rod; k.ui.close(true); const it = new Array(27).fill(null); it[5] = {{ id: B.stone, n: 60, d: 0 }}; k.world.setBlock(o[0] + 1, o[1], o[2], B.chest, 0); const e = {{ t: 'chest', items: it }}; k.world.setEnt(o[0] + 1, o[1], o[2], e); k.ui.open('chest', e, {{ x: o[0] + 1, y: o[1], z: o[2] }}); return [a, ok, [I.iron_pick, I.bread, I.coal, B.stone]]; }}""")
    I = r[2]; check('整理：まとめて 種類ごとに ならぶ・手もとは そのまま', r[1] and r[0] == [[I[0], 1, 5], [I[1], 7, 0], [I[2], 9, 0], [I[3], 64, 0], [I[3], 16, 0], None, None], r[0])
    await s.wait(200); await s.shot('sort_chest'); r = await s.ev(f"() => {{ const k = {K}; k.ui.stashNow(); const n = k.player.countSpec(k.B.stone), m = k.ui.ent.items.reduce((a, q) => a + (q ? q.n : 0), 0); k.ui.sortNow(); const f = k.ui.ent.items.slice(0, 4).map(q => q && q.n); k.ui.close(); return [n, m, f, k.player.countSpec(k.I.bread)]; }}")
    check('まとめて しまう：同じ種類だけ チェストへ', r == [0, 140, [64, 64, 12, None], 7], r)
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
