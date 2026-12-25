# 近くの箱から つくる・名前でさがす
import asyncio
from lib import Sess
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    s = await Sess().start(1280, 720); await s.new_world('9753', mode=0, diff=0)
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, g = k.game, B = k.B, I = k.I, N = k.NEAR, ui = k.ui, $ = (i) => document.getElementById(i), o = window.__o; " + js + " }")
    await J("window.__o = [Math.floor(p.x), 100, Math.floor(p.z)]; return 1;")
    await J("for (let a = -12; a <= 12; a++) for (let b = -12; b <= 12; b++) { w.setBlock(o[0] + a, 99, o[2] + b, B.stone, 0); } p.y = 100.01; p.fallDist = 0; const C = (x, z, L, x2) => { w.setBlock(o[0] + x, 100, o[2] + z, B.chest, 0); const it = new Array(27).fill(null); L.forEach((q, i) => it[i] = q); w.setEnt(o[0] + x, 100, o[2] + z, Object.assign({ t: 'chest', items: it }, x2 || {})); }; const Q = (id, n) => ({ id, n, d: 0 }); C(2, 1, [Q(I.iron_ingot, 5), Q(I.stick, 9)]); C(5, 1, [Q(I.iron_ingot, 20)]); C(-3, 1, [Q(I.diamond, 9)], { g: 1 }); C(11, 0, [Q(I.gold_ingot, 9)]); w.setBlock(o[0], 100, o[2] - 2, B.crafting_table || B.table, 0); p.inv[0] = Q(I.iron_ingot, 1); p.inv[1] = null; p.invDirty = true; return 1;"); await s.wait(500)
    R = "const R = k.RECIPES.find(r => r.out === I.iron_pickaxe || r.out === I.iron_pick);"
    r = await J(R + "ui.open('inv'); const a = [N.L.length, ui.canCraft(R)]; ui.close(); ui.open('table'); return [a, N.L.length, ui.canCraft(R), N.count(I.diamond), N.count(I.gold_ingot), N.count(I.iron_ingot)];"); check('作業台の時だけ・まだあけていない宝箱と 遠い箱は 使わない', r == [[0, False], 2, True, 0, 0, 25], r)
    r = await J(R + "const cnt = (x) => w.getEnt(o[0] + x, 100, o[2] + 1).items.reduce((a, q) => a + (q && q.id === I.iron_ingot ? q.n : 0), 0); ui.craftFromList(R, false); return [p.countSpec(I.iron_ingot), cnt(2), cnt(5), p.countSpec(R.out), !!g.ach && 1];"); check('持ち物 → 近い箱 の順に へる', r == [0, 3, 20, 1, 1], r)
    r = await J("ui.recTab = 'tool'; ui.paintRecipes(); return [document.querySelectorAll('#recList .bx').length > 0, $('recList').textContent.includes('近くの箱 2こ')];"); check('箱の数が 出る', r == [True, True], r); await s.wait(300); await s.shot('near_pc')
    F = lambda q: f"$('recFind').value = '{q}'; $('recFind').dispatchEvent(new Event('input')); return [...document.querySelectorAll('#recList .nm')].map(e => e.textContent);"
    a = await J(F('つるはし')); b = await J(F('ダイヤ')); c = await J(F('ぬぬぬ')); d = await J("return $('recList').textContent;"); check('ひらがなでも・材料でも さがせる・ない時は 言う', len(a) >= 4 and all('ツルハシ' in x for x in a) and len(b) > 5 and c == [] and '合う物は' in d, [a[:3], b[:4]])
    await J(F('たいまつ')); await s.wait(300); await s.shot('near_find')
    P = s.pg
    await P.click('#recFind', timeout=8000)   # とじて すぐ開いた後でも マウスで 押せる（前は マウスが つかまれたままで 押せなかった）
    await P.keyboard.type('er'); r = await J("return [$('recFind').value, ui.screen];"); await P.keyboard.press('Escape'); await P.keyboard.press('Escape'); r2 = await J("return [ui.screen || null, N.q, N.L.length];"); check('文字を打っても 画面が とじない・Escで もどる', r[0].endswith('er') and r[1] == 'table' and r2 == [None, '', 0], [r, r2])
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
