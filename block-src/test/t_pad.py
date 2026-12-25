# コントローラー：にせの パッドで、題名から 遊ぶ・掘る・置く・持ち物・地図・設定まで ボタンだけで 通す。全部の画面で 全部の項目に 行けるか
import asyncio, sys, math
from lib import Sess
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
K = "window.__kk"
async def main():
    s = await Sess().start(1280, 720)
    await s.ev("""() => { const p = window.__gp = { index: 0, id: 'Xbox Wireless Controller (Vendor: 045e)', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: [...Array(17)].map(() => ({ pressed: false, value: 0 })), vibrationActuator: { n: 0, playEffect() { this.n++; return Promise.resolve(); } } };
      navigator.getGamepads = () => [window.__gone ? null : p]; window.__b = (i, v) => { p.buttons[i] = { pressed: !!v, value: v ? 1 : 0 }; }; window.__kk.settings.viewDist = 4; }""")
    F = "() => new Promise(r => { let n = 0; const f = () => ++n > 2 ? r(1) : requestAnimationFrame(f); requestAnimationFrame(f); })"
    async def fr(): await s.ev(F)
    async def tap(i, n=1):
        for _ in range(n): await s.ev(f"() => window.__b({i}, 1)"); await fr(); await s.ev(f"() => window.__b({i}, 0)"); await fr()
    async def ax(*a): await s.ev(f"() => {{ window.__gp.axes = {list(a)}; }}")
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, g = k.game, B = k.B, I = k.I, u = k.ui, D = k.PAD; " + js + " }")
    async def go(js, lim=40):   # 十字だけで 目当ての ボタンへ：たどれる道を さがして 進む
        path = await J("const b = D.box(); if (!b) return null; const L = D.list(b), T = (" + js + ")(b); if (!D.el || !T) return null; const Q = [[D.el, '']], S = new Set([D.el]); while (Q.length) { const [e, q] = Q.shift(); if (e === T) return q; for (const d of 'udlr') { if (e.type === 'range' && 'lr'.includes(d)) continue; const n = D.step(L, e, d); if (n && !S.has(n)) { S.add(n); Q.push([n, q + d]); } } } return null;")
        if path is None: return False
        for c in path: await tap({'u': 12, 'd': 13, 'l': 14, 'r': 15}[c])
        return await J("return D.el === (" + js + ")(D.box());")
    REACH = "const b = D.box(); if (!b) return ['画面なし ' + [g.state, u.screen, u.menu]]; const L = D.list(b); if (!L.length) return ['なし']; const S = new Set([D.first(b, L)]), Q = [...S]; while (Q.length) { const e = Q.shift(); for (const d of 'udlr') { if (e.type === 'range' && 'lr'.includes(d)) continue; const n = D.step(L, e, d); if (n && !S.has(n)) { S.add(n); Q.push(n); } } } return L.filter(e => !S.has(e)).map(e => (e.id || e.dataset.i || e.textContent || e.className).slice(0, 20));"
    miss = {}
    async def reach(n):
        await fr(); r = await J(REACH)
        if r: miss[n] = r[:6]
    part = next((q for q in sys.argv[1:] if q in '123'), '')
    if part == '1':
        # 題名 → あたらしい世界 → 遊ぶ
        await ax(0, .9, 0, 0); await fr(); await ax(0, 0, 0, 0); await fr(); check('さわると コントローラーに 切りかわる', await J("return D.on && !!D.el && document.querySelector('#padBar').textContent.length >= 3;")); await reach('題名')
        if 'pic' in sys.argv: await s.shot('pad_title')
        for n in ('mNew', 'mWorlds', 'mOnline', 'mLook', 'mHow'): await J(f"u.showMenu('{n}', false, true); return 1;"); await reach(n); await tap(1); await fr()
        for t in ('video', 'ctrl', 'keys', 'pad', 'audio'): await J(f"u.openSettings('{t}'); return 1;"); await reach('設定' + t); await tap(1)
        r = await J("return u.menu;"); check('B で 題名まで もどる', r == 'mTitle', r)
        ok = await go("b => [...b.querySelectorAll('.btn')].find(e => /新しい|あたらしい|はじめ/.test(e.textContent))"); await tap(0); r = await J("return u.menu;"); check('決定で 新しい世界の 画面へ', ok and r == 'mNew', r)
        await J("document.querySelector('#mNew input') && (document.querySelectorAll('#mNew input').forEach(e => { if (/seed|種/i.test(e.id + e.placeholder)) e.value = '9753'; })); return 1;")
        ok = await go("b => b.querySelector('.btn.pri')"); await tap(0)
        for _ in range(300):
            if await J("return g.state === 'playing';"): break
            await s.wait(100)
        check('ボタンだけで 世界に 入る', ok and await J("return g.state === 'playing' && !u.screen;")); await s.wait(500)
    if part != '1':
        await s.new_world('9753', mode=0, diff=2); await ax(0, .9, 0, 0); await fr(); await ax(0, 0, 0, 0); await fr()
    await J("g.rules.mobs = false; k.WX.force = 0; w.time = 3000; window.__o = [Math.floor(p.x), 90, Math.floor(p.z)]; const o = window.__o; for (let a = -9; a <= 9; a++) for (let c = -9; c <= 9; c++) for (let b = 5; b >= -1; b--) w.setBlock(o[0] + a, o[1] + b, o[2] + c, b < 0 ? B.stone : 0); p.x = o[0] + .5; p.y = o[1]; p.z = o[2] + .5; p.vy = 0; p.yaw = 0; p.pitch = 0; p.fallDist = 0; for (let i = 0; i < 36; i++) p.inv[i] = null; p.inv[0] = { id: B.planks_oak, n: 20, d: 0 }; p.inv[1] = { id: B.dirt, n: 5, d: 0 }; p.sel = 0; p.invDirty = true; return 1;"); await s.wait(300)
    if part == '2':
        P0 = await J("return [p.x, p.z, p.yaw, p.pitch];"); await ax(0, -1, 0, 0); await s.wait(700); await ax(0, 0, .8, 0); await s.wait(300); await ax(0, 0, 0, .8); await s.wait(300); await ax(0, 0, 0, 0); P1 = await J("return [p.x, p.z, p.yaw, p.pitch];")
        check('左で 歩く・右で 見まわす（右へ・下へ）', P1[1] < P0[1] - .5 and math.sin(P1[2] - P0[2]) < -.1 and P1[3] < P0[3] - .05, [P0, P1])
        y = await s.ev("() => new Promise(r => { const p = window.__kk.player, y = p.y; let m = 0, n = 0; window.__b(0, 1); const f = () => { m = Math.max(m, p.y - y); if (++n > 25) { window.__b(0, 0); r(m); } else requestAnimationFrame(f); }; f(); })"); check('とぶ', y > .8, y); await s.wait(500)
        # 置く・掘る
        await J("const o = window.__o; p.x = o[0] + .5; p.z = o[2] + .5; p.y = o[1]; p.vx = p.vy = p.vz = 0; p.yaw = 0; p.pitch = -1; return 1;"); await s.wait(250); await tap(6); await s.wait(200); a = await J("let n = 0; const o = window.__o; for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) if (w.getBlock(o[0] + a, o[1], o[2] + c) === B.planks_oak) n++; return [n, p.inv[0].n];")
        await s.ev("() => window.__b(7, 1)"); 
        for _ in range(80):
            await s.wait(100)
            if await J("let n = 0; const o = window.__o; for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) if (w.getBlock(o[0] + a, o[1], o[2] + c) === B.planks_oak) n++; return n;") == 0: break
        await s.ev("() => window.__b(7, 0)"); b = await J("let n = 0; const o = window.__o; for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) if (w.getBlock(o[0] + a, o[1], o[2] + c) === B.planks_oak) n++; return n;"); check('ZL で 置く・ZR で こわす', a[0] == 1 and a[1] == 19 and b == 0, [a, b])
        await tap(5); a = await J("return p.sel;"); await tap(2); b = await J("return p.sel;"); await tap(15); c = await J("return p.sel;"); await tap(14); await tap(4); d = await J("return p.sel;"); check('持ちかえ：R・さっきの物・十字・L', [a, b, c, d] == [1, 0, 1, 8], [a, b, c, d])
        await J("p.sel = 0; g.shake = .4; return 1;"); await fr(); check('ゆれに 合わせて ふるえる', await s.ev("() => window.__gp.vibrationActuator.n") > 0)
        # 持ち物：開いたボタンで すぐ とじない・つかむ・半分・まとめて・とじても とばない
        await s.ev("() => window.__b(3, 1)"); await fr(); await fr(); a = await J("return u.screen;"); await s.ev("() => window.__b(3, 0)"); await fr(); check('持ち物が 開いたまま', a == 'inv' and await J("return u.screen;") == 'inv', a); await reach('持ち物')
        if 'pic' in sys.argv: await s.shot('pad_inv')
        HOT = "b => [...b.querySelectorAll('.slot[data-i]')].find(e => { const r = u.slots[+e.dataset.i]; return u.getS(r) && u.getS(r).id === B.planks_oak; })"
        ok = await go(HOT); n0 = await J("return p.countSpec(B.planks_oak);"); await tap(2); a = await J("return p.cursor && p.cursor.n;"); await tap(0); b = await J("return [p.cursor, p.countSpec(B.planks_oak)];"); check('持ち物：半分 つかんで もどす（へらない）', ok and a and a == -(-n0 // 2) and b == [None, n0], [ok, n0, a, b])
        ok = await go("b => [...b.querySelectorAll('#recList .btn.pri')].find(e => !e.disabled)"); n = await J("return p.stats.crafted || JSON.stringify(p.inv);"); await tap(0); check('一覧から つくる', ok and n != await J("return p.stats.crafted || JSON.stringify(p.inv);"), ok)
        t = await J("return u.recTab;"); await tap(5); check('R で タブ', t != await J("return u.recTab;")); await tap(4); await tap(1); check('B で とじる', await J("return !u.screen && g.state === 'playing';"))
    if part == '3':
        # 地図・ポーズ・設定・わりあて
        await tap(8); await fr(); a = await J("return [u.screen, k.map ? k.map.cx : 0];"); await ax(.9, 0, 0, 0); await s.wait(300); await ax(0, 0, 0, 0); await tap(0); await fr(); b = await J("return [k.map.cx, !!k.map.sel];"); await reach('地図の しるし')
        if 'pic' in sys.argv: await s.shot('pad_map')
        ok = await go("b => b.querySelector('#mapPinAdd')"); await tap(0); await fr(); c = await J("return k.map.pins.length;"); await tap(1); check('地図：動かして しるしを 置き、とじる', a[0] == 'map' and b[0] > a[1] and b[1] and ok and c == 1 and await J("return !u.screen;"), [a, b, ok, c])
        await tap(9); await fr(); a = await J("return u.menu;"); await reach('ポーズ'); await tap(9); await fr(); check('START で ポーズ・もう1回で つづき', a == 'mPause' and await J("return g.state;") == 'playing', a)
        await tap(9); await J("u.openSettings('pad'); return 1;"); await fr(); ok = await go("b => b.querySelector('[data-pad=jump]')"); await tap(0); await tap(1); r = await J("return [k.settings.pad.jump, k.settings.pad.sneak];"); check('わりあて：入れかわる', ok and r == [1, 0], [ok, r])
        if 'pic' in sys.argv: await s.shot('pad_set')
        await J("Object.assign(k.settings.pad, { jump: 0, sneak: 1 }); return 1;"); await tap(1); await tap(1); await fr(); check('設定から 遊びへ もどる', await J("return g.state;") == 'playing', await J("return [g.state, u.menu];"))
        # ほかの画面で 全部の項目に 行けるか
        for n, js in (('作業台', "u.open('table')"), ('ノート', "g.pause(); u.openNotes()"), ('力つきた', None)):
            if js: await J(js + "; return 1;"); await reach(n); await J("if (u.screen) u.close(); if (g.state === 'paused') g.resume(); return 1;"); await fr()
        await J("p.album = []; k.PIC.open(null); return 1;"); await fr(); await reach('アルバム'); ok = await go("b => b.querySelector('#picNew')"); await tap(0); await fr(); await reach('絵を えがく'); await ax(0, 0, .8, 0); await s.wait(200); await s.ev("() => window.__b(7, 1)"); await s.wait(400); await ax(0, 0, 0, 0); await s.ev("() => window.__b(7, 0)"); await fr(); a = await J("return k.PIC.px ? new Set(k.PIC.px).size : 0;")
        if 'pic' in sys.argv: await s.shot('pad_pic')
        await tap(1); await fr(); b = await J("return [u.screen, !!k.PIC.px];"); await tap(1); check('絵を えがく・B で 1つずつ もどる', ok and a == 2 and b == ['pic', False] and await J("return !u.screen;"), [ok, a, b])
    check('この部分の 全部の画面で 全部の項目に 行ける', not miss, miss)
    if part == '3':
        await s.ev("() => { window.__gp.id = '054c-0ce6-DualSense Wireless Controller'; window.__gp.index = 0; window.__kk.PAD.id = -1; }"); await tap(3); await fr(); r = await s.ev("() => document.querySelector('#padBar').textContent"); await tap(1); await s.ev("() => { window.__gp.id = 'Pro Controller (Vendor: 057e)'; window.__kk.PAD.id = -1; }"); await tap(3); await tap(0); await fr(); q = await J("return !u.screen;"); check('PS の名前・Switch は「A」が 決定、「B」で もどる', '□' in r and '×' in r and q, r)
        await s.ev("() => { window.__gone = 1; }"); await s.wait(300); check('はずれたら ポーズ', await J("return g.state;") == 'paused')
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
if any(q in '123' for q in sys.argv[1:]): asyncio.run(main())
else:   # 引数なし：3つに分けて 同時に
    import subprocess
    P = [subprocess.Popen([sys.executable, __file__, str(i)] + sys.argv[1:], stdout=subprocess.PIPE, text=True) for i in (1, 2, 3)]; R = [(p.communicate()[0], p.returncode) for p in P]
    for o, _ in R: print(o, end='')
    bad = any(c for _, c in R); print('SOME NG' if bad else 'ALL OK'); raise SystemExit(1 if bad else 0)
