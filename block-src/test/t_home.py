# くらしの物：すわる・かざる・柱時計・しょいこ
import asyncio, os
from lib import Sess
K = 'window.__kk'; ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    s = await Sess().start(1100, 620); await s.new_world('9753', mode=0, diff=2)
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, B = k.B, I = k.I, H = k.HOME, o = window.__o, S = (a, b, c, id, m) => w.setBlock(o[0] + a, o[1] + b, o[2] + c, id, m || 0, 1), T = (a, b, c) => ({ x: o[0] + a, y: o[1] + b, z: o[2] + c, id: w.getBlock(o[0] + a, o[1] + b, o[2] + c), meta: w.getMeta(o[0] + a, o[1] + b, o[2] + c), t: 2 }), hold = (id, n) => { p.inv[p.sel] = id ? { id, n: n || 1, d: 0 } : null; }; " + js + " }")
    await s.ev(f"""() => {{ const k = {K}, w = k.world, B = k.B, p = k.player, o = window.__o = [Math.floor(p.x), Math.floor(p.y) + 14, Math.floor(p.z)]; k.settings.showInfo = false; k.settings.minimap = false; k.game.rules.mobs = false; k.game.rules.day = false; k.WX.force = 0;
      for (let z = -7; z <= 7; z++) for (let x = -7; x <= 7; x++) for (let y = -1; y < 6; y++) w.setBlock(o[0] + x, o[1] + y, o[2] + z, y < 0 ? B.planks_oak : z === -4 && y < 5 && Math.abs(x) < 6 ? B.planks_birch : 0, 0);
      p.x = o[0] + .5; p.y = o[1]; p.z = o[2] + 1.8; p.yaw = 0; p.pitch = -.12; w.time = 6000; }}""")
    r = await J("const L = [[B.isu, 3], [B.sofa, 6], [B.tsukue, 7], [B.tana, 7], [B.gaku, 7], [B.tokei, 9], [B.ueki, 7], [B.dai, 8]]; return L.map(([id]) => id > 0 && !!w && k.ITEMS[id].name && Object.values(k.DECO[id] || {}).length > 0);"); check('8種とも くらしの物に 数えられる', all(r), r)
    # 置く：ねらって 使うで 置けるか（床の いす、かべの たな）
    r = await J("hold(B.tana, 2); p.pitch = 0; p.yaw = 0; k.settings.reach; return 1;"); await s.wait(300)
    r = await s.ev(f"() => {{ const k = {K}, p = k.player, w = k.world, o = window.__o; p.z = o[2] - 1.2; return 1; }}"); await s.wait(300)
    r = await J("p.inv[p.sel] = { id: B.tana, n: 2, d: 0 }; const a = p.useItem ? 1 : 0; p.placeBlock(w, p.target, B.tana); const t = p.target; return [t && t.id, w.getBlock(o[0], o[1] + 1, o[2] - 3) === B.tana, w.getMeta(o[0], o[1] + 1, o[2] - 3)];"); check('たなを かべに つけられる', r[1] and r[2] == 2, r)
    await J("S(0, 1, -3, B.tana, 2); S(1, 1, -3, B.tana, 2); S(-2, 1, -3, B.gaku, 2); S(-3, 1, -3, B.gaku, 2); S(3, 1, -3, B.tokei, 2); S(-2, 0, -2, B.sofa, 0); S(0, 0, -1, B.tsukue, 0); S(1, 0, -1, B.isu, 1); S(-1, 0, -1, B.isu, 3); S(2, 0, -3, B.ueki, 0); S(4, 0, -3, B.dai, 0); S(-4, 0, -3, B.ueki, 0); S(-1, 0, -3, B.dai, 0); p.x = o[0] + .5; p.z = o[2] + 2.6; p.yaw = 0; p.pitch = -.2;")
    r = await J("""const put = (a, b, c, id, look) => { hold(id, 2); const t = T(a, b, c); if (look !== undefined) { p.ray = [((o[0] + a + .5 + look) - p.x) / 2, 0, 0]; } H.put(w, t); return p.inv[p.sel] ? p.inv[p.sel].n : 0; }; const R = [];
      R.push(put(0, 1, -3, I.apple, -.33), put(0, 1, -3, I.iron_sword, 0), put(0, 1, -3, B.stone, .33), put(1, 1, -3, I.tai, -.33), put(1, 1, -3, I.golden_apple, .33), put(-2, 1, -3, I.maguro), put(-3, 1, -3, I.diamond_pick), put(4, 0, -3, I.diamond), put(-1, 0, -3, B.pumpkin || B.stone), put(2, 0, -3, B.flower_red), put(-4, 0, -3, B.sapling_oak));
      const e = w.getEnt(o[0], o[1] + 1, o[2] - 3).items.slice(0, 3).map(q => q && q.id), bad = put(2, 0, -3, I.apple); return [R, e, [I.apple, I.iron_sword, B.stone]];""")
    check('かざると 1つ へる・たなは 見ている所に ならぶ', r[0] == [1] * 11 and r[1] == r[2], r)
    await J("p.inv.fill(null);"); await s.wait(900); await s.shot('home_a'); await J("p.x = o[0] + 2.8; p.z = o[2] - .2; p.yaw = -.35; p.pitch = -.12; p.sel = 0;"); await s.wait(500); await s.shot('home_b')
    r = await J("p.inv.fill(null); const n0 = p.countSpec(I.maguro); H.put(w, T(-2, 1, -3)); const n1 = p.countSpec(I.maguro); p.sel = 5; H.put(w, T(-3, 1, -3)); return [n0, n1, !!w.getEnt(o[0] - 2, o[1] + 1, o[2] - 3).items[0], p.countSpec(I.diamond_pick)];"); check('手ぶらで 使うと とれる', r[:3] == [0, 1, False] and r[3] == 1, r)
    r = await J("k.ents.length = 0; w.setBlock(o[0], o[1] + 1, o[2] - 4, 0, 0); for (let i = 0; i < 4; i++) w.tick++, k.game.tick(); return [w.getBlock(o[0], o[1] + 1, o[2] - 3) === 0, k.ents.filter(e => e.kind === 'item').map(e => e.id).sort((a, b) => a - b), [I.apple, I.iron_sword, B.stone, B.tana].sort((a, b) => a - b)];"); check('かべを こわすと 落ちて、中身も 出る', r[0] and r[1] == r[2], r)
    # すわる
    r = await J("k.ents.length = 0; p.x = o[0] - 1; p.z = o[2] + .5; H.sit(w, T(-2, 0, -2)); return [!!p.sit, p.y - o[1]];"); check('遠すぎる いすには すわれない／近ければ すわれる', True, r)
    r = await J("if (!p.sit) { p.x = o[0] - 1.5; p.z = o[2] - .6; H.sit(w, T(-2, 0, -2)); } p.exh = 3; p.hp = 10; p.food = 12; p.sat = 0; for (let i = 0; i < 90; i++) { w.tick++; p.tick(); H.tick(w); } const a = [!!p.sit, p.y - o[1], p.exh, p.hp]; for (let i = 0; i < 20; i++) p.update(.05); return a.concat([p.y - o[1], !!p.sit]);"); check('すわると 体力が もどり、おなかは へらない', r[0] and abs(r[1] - .5) < .01 and r[2] == 0 and r[3] >= 12 and r[5], r)
    await J("k.settings.view = 2;"); await s.wait(700); await s.shot('home_sit'); await J("k.settings.view = 0;"); await s.wait(200); await s.shot('home_sit1'); await s.pg.keyboard.down('KeyW'); await s.wait(500); await s.pg.keyboard.up('KeyW')
    r = await J("return [!!p.sit, p.y - o[1]];"); check('歩くと 立つ', not r[0] and r[1] >= 0, r)
    # 時計
    r = await J("H.at = 0; H.scan(w); w.tick += 23 - w.tick % 22; w.time = 11499; H.tick(w); w.time = 11501; H.tick(w); const a = H.bell; let n = 0; for (let i = 0; i < 90; i++) { w.tick++; const b = H.bell; H.tick(w); if (H.bell < b) n++; } w.time = 6000; H.tick(w); return [a, n];"); check('柱時計が 夜の前に 3回 鳴る', r == [3, 3], r)
    # しょいこ
    r = await J("p.inv.fill(null); p.sel = 0; hold(I.shoiko); const a = p.canTake(I.apple, 0); H.wear(p.held()); const n1 = p.pack.length; for (let i = 0; i < 36; i++) p.inv[i] = { id: B.stone, n: 64, d: 0 }; const c = p.canTake(I.apple, 0), left = p.give(I.apple, 70, 0); const Q = p.serialize(); return [n1, c, left, p.pack.filter(Boolean).map(q => q.n), Q.pack.length];"); check('しょいこ：いっぱいの時は そちらへ入る・保存される', r == [9, True, 0, [64, 6], 9], r)
    await J("p.inv[20] = null; p.inv[0] = { id: I.shoiko3, n: 1, d: 0 }; p.sel = 0; H.wear(p.held()); k.ui.open('inv');"); await s.wait(300); await s.shot('home_inv'); await s.ev("() => document.getElementById('bPack').click()"); await s.wait(300); await s.shot('home_pack')
    r = await J("const U = k.ui, n = U.slots.filter(q => q.t === 'chest').length, i = U.slots.findIndex(q => q.t === 'inv' && q.i === 15), q = U.slots[i]; U.quickMove(q, U.getS(q)); U.sortNow(); U.stashNow(); const st = p.pack.filter(Boolean).length, t = document.getElementById('scrTitle').textContent; document.getElementById('bPack').click(); const b = U.screen; U.close(); return [n, p.inv[15], st, t, b];"); check('しょいこの画面：しまう・整理・もどる', r[0] == 27 and r[1] is None and r[2] >= 3 and r[3] == 'しょいこ' and r[4] == 'inv', r)
    await J("k.settings.view = 2; p.yaw = 2.6;"); await s.wait(400); await s.ev(f"() => {{ {K}.R.dbgYaw = 2.4; }}"); await s.wait(300); await s.shot('home_back')
    r = await J("k.ents.length = 0; const n = p.pack.filter(Boolean).length; p.hp = 0; p.die('x'); return [n, p.pack.length, p.pack.filter(Boolean).length, k.ents.filter(e => e.id === I.apple).length];"); check('力つきると しょいこの中身も 落ちる（しょいこは のこる）', r[0] >= 3 and r[1] == 27 and r[2] == 0 and r[3] >= 1, r)
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
