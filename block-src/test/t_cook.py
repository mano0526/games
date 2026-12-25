# 料理：なべに3つ入れる → 煮える → もらう → 食べる → 種類で ハートが ふえる
import asyncio
from lib import Sess
K = 'window.__kk'; ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    s = await Sess().start(1100, 620); await s.new_world('9753', mode=0, diff=2)
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, B = k.B, I = k.I, C = k.COOK, o = window.__o, N = { x: o[0], y: o[1], z: o[2] - 2, id: B.nabe, meta: 0, t: 2 }, items = () => (w.getEnt(o[0], o[1], o[2] - 2) || { items: [] }).items, put = (id) => { p.inv[p.sel] = { id, n: 1, d: 0 }; C.use(w, N); return p.inv[p.sel]; }, boil = () => { for (let i = 0; i < 90; i++) C.tick(w); }; " + js + " }")
    await s.ev(f"""() => {{ const k = {K}, w = k.world, B = k.B, p = k.player, o = window.__o = [Math.floor(p.x), Math.floor(p.y) + 14, Math.floor(p.z)]; k.settings.showInfo = false; k.settings.minimap = false; k.game.rules.mobs = false; k.game.rules.day = false; k.WX.force = 0; k.ui.toast = () => {{}};
      for (let z = -7; z <= 7; z++) for (let x = -7; x <= 7; x++) for (let y = -1; y < 6; y++) w.setBlock(o[0] + x, o[1] + y, o[2] + z, y < 0 ? B.planks_oak : z === -4 && y < 5 && Math.abs(x) < 6 ? B.stone_bricks : 0, 0);
      w.setBlock(o[0], o[1], o[2] - 2, B.nabe, 0); w.setBlock(o[0] + 2, o[1], o[2] - 2, B.nabe, 0); w.setBlock(o[0] - 2, o[1], o[2] - 2, B.nabe, 0); p.x = o[0] + .5; p.y = o[1]; p.z = o[2] + 1.2; p.yaw = 0; p.pitch = -.5; w.time = 6000; }}""")
    # 組み合わせの表に むだや かぶりが ないか・3つの組の全部で 何か できるか
    r = await J("const seen = {}, dup = []; for (const d of k.DISHES) for (const c of d.c) { if (c !== [...c].sort().join('')) dup.push('ならび ' + c); if (seen[c]) dup.push(c); seen[c] = 1; } const L = 'FMVWEKA', E = { F: I.aji, M: I.raw_pork, V: I.carrot, W: I.wheat, E: I.egg, K: I.milk_bucket, A: I.apple }; let n = 0, z = 0, bad = []; for (const a of L) for (const b of L) for (const c of L) { n++; const q = C.dish([E[a], E[b], E[c]]); if (q === I.d_nazo) z++; if (!k.ITEMS[q]) bad.push(a + b + c); } return [dup, n, z, bad, k.CUISINE.size, Object.keys(k.CK).length];"); check('組み合わせの表に かぶりなし・どの組も 何か できる', not r[0] and not r[3] and r[2] < r[1] * .4 and r[4] == 28, r)
    r = await J("const a = put(I.milk_bucket), b = put(I.carrot), n1 = items().filter(Boolean).length; p.inv[p.sel] = null; C.use(w, N); const c = p.inv[p.sel] && p.inv[p.sel].id, n2 = items().filter(Boolean).length; return [a && a.id === I.bucket, b, n1, c === I.carrot, n2];"); check('入れる・バケツは もどる・手ぶらで とり出せる', r == [True, None, 2, True, 1], r)
    r = await J("put(I.carrot); put(I.raw_pork); window.__st = C.on.size; return 0;"); t0 = await s.ev(f"() => {K}.world.tick")   # 時間を 手で進めず、本物の流れで 煮えるのを待つ（拍数で数える）
    for _ in range(150):
        await s.wait(200)
        if await s.ev(f"() => {K}.world.tick") > t0 + 90: break
    r = await J("const st = window.__st, it = items(); return [st, it.slice(0, 3).some(Boolean), it[3] && it[3].id === I.d_stew, it[3] && it[3].n, !!p.dish[I.d_stew]];"); check('3つで 煮えて 白いシチューが 3つ', r == [1, False, True, 3, True], r); await s.shot('cook_done')
    r = await J("p.inv.fill(null); C.use(w, N); const n = p.countSpec(I.d_stew); return [n, items()[3]];"); check('もらえる', r == [3, None], r)
    # 食べる（押しっぱなし）：おなか いっぱいでも 食べられる
    await J("p.sel = p.inv.findIndex(q => q && q.id === I.d_stew); p.food = 20; p.pitch = .4; p.autoEat = 2.4;")
    for _ in range(60):
        await s.wait(200)
        if await s.ev(f"() => {K}.player.autoEat <= 0"): break
    r = await J("return [p.countSpec(I.d_stew), p.fx.regen > 0, !!p.ate[I.d_stew], p.maxHp()];"); check('食べると 効き目・記録', r[0] <= 2 and r[1] and r[2] and r[3] == 20, r)
    r = await J("const L = [...k.CUISINE]; let hs = []; p.ate = {}; for (const id of L) { C.ate(id); hs.push(p.maxHp()); } C.ate(I.apple); C.ate(L[0]); const S = p.serialize(); return [hs[3], hs[4], hs[9], hs[24], hs[27], p.hp, S.ate.length];"); check('5種類ごとに ハートが ふえる（5つまで）', r == [20, 22, 24, 30, 30, 30, 28], r)
    await J("p.hp = 25; items().fill(null); for (const [x, L] of [[0, [I.tai, I.carrot]], [2, [I.apple, I.egg, I.milk_bucket]], [-2, []]]) { w.setEnt(o[0] + x, o[1], o[2] - 2, { t: 'chest', items: Object.assign(new Array(27).fill(null), L.map(id => ({ id, n: 1, d: 0 }))) }); } w.setEnt(o[0] - 2, o[1], o[2] - 2, { t: 'chest', items: Object.assign(new Array(27).fill(null), { 3: { id: I.d_curry, n: 3, d: 0 } }) }); p.pitch = -.55; p.inv.fill(null); k.DISHES.slice(0, 9).forEach((d, i) => { p.inv[i] = { id: I[d.k], n: 3, d: 0 }; }); p.sel = 4;"); await s.wait(900); await s.shot('cook_a')
    await J("p.ate = {}; for (const d of k.DISHES.slice(0, 7)) { p.ate[I[d.k]] = 1; p.dish[I[d.k]] = 1; } p.ate[I.bread] = 1; k.ui.noteTab = 'cook'; k.ui.openNotes();"); await s.wait(400); await s.shot('cook_dex')
    r = await s.ev("() => [document.querySelectorAll('#notes .dexc').length, document.getElementById('notesHead').textContent]"); check('図鑑', r[0] == 28 and '8' in r[1], r)
    await s.ev(f"() => {{ {K}.ui.noteTab = 'goal'; }}")
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
