# みちしるべの石：置く→名前→おぼえる→一覧→飛ぶ→着く。敵・おなか・こわれた石・イヌとウマ・保存
import asyncio, sys
from lib import Sess
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    s = await Sess().start(1280, 720); await s.ev("() => { window.__kk.settings.viewDist = 5; }"); await s.new_world('9753', mode=0, diff=2)
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, g = k.game, B = k.B, I = k.I, M = k.MICHI, ui = k.ui, o = window.__o; " + js + " }")
    async def poll(js, n=300):
        for _ in range(n):
            r = await J(js)
            if r: return r
            await s.wait(100)
        return r
    if len(sys.argv) > 1: await J("k.gfxSet(2); return 1;")
    await J("k.WX.force = 0; w.time = 3000; g.rules.day = true; g.rules.mobs = false; const o2 = window.__o = [Math.floor(p.x), Math.floor(p.y), Math.floor(p.z)]; for (let a = -3; a <= 3; a++) for (let c = -1; c <= 4; c++) for (let b = -6; b <= 3; b++) w.setBlock(o2[0] + a, o2[1] + c, o2[2] + b, c < 0 ? B.grass : 0, 0); p.x = o2[0] + .5; p.z = o2[2] + .5; p.yaw = 0; p.pitch = -.5; p.inv[0] = { id: B.michi, n: 3, d: 0 }; p.sel = 0; p.invDirty = true; return 1;"); await s.wait(500)
    r = await J("const t = p.target; p.use(w); return [!!t, ui.screen, document.getElementById('signL1').value.length > 0, document.getElementById('signL2').hidden, ui.signPos];"); check('置くと 名前を きく（土地の名前が 入っている）', r[0] and r[1] == 'sign' and r[2] and r[3], r); q = r[4]
    await s.pg.fill('#signL1', 'わが家'); await s.pg.click('#signOk'); await s.wait(200); r = await J(f"const e = w.getEnt({q['x']}, {q['y']}, {q['z']}); return [p.michi.length, p.michi[0].n, e.s];"); check('名前を おぼえる', r == [1, 'わが家', 'わが家'], r)
    await J("p.pitch = -.3; return 1;"); await s.wait(300); r = await J("const t = p.target; p.use(w); return [t && t.id === B.michi, ui.screen, document.querySelectorAll('.mi').length];"); check('1つだけの時も 一覧が ひらく', r == [True, 'michi', 0], r); await s.pg.keyboard.press('Escape'); await s.wait(200)
    if len(sys.argv) > 1: await s.shot('michi_near')
    # 遠くに もう1つ（自分で 行って 置いた ことに する）
    await J("p.x = o[0] + 600.5; p.z = o[2] + .5; p.y = 120; p.flying = true; p.vy = 0; window.__h = setInterval(() => { p.y = 120; p.vy = 0; p.fallDist = 0; }, 30); return 1;"); r = await poll("return w.areaLoaded(Math.floor(p.x), Math.floor(p.z), 4, 2) ? 1 : 0;"); check('遠くの地形', r == 1)
    r = await J("clearInterval(window.__h); p.flying = false; const X = o[0] + 600, Z = o[2], Y = 90; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) for (let c = -1; c < 4; c++) w.setBlock(X + a, Y + c, Z + b, c < 0 ? B.stone_bricks : 0, 0); w.setBlock(X, Y, Z, B.michi, 0); w.setEnt(X, Y, Z, { t: 'sign', s: '石の台' }); p.x = X + .5; p.y = Y + .01; p.z = Z + 2.5; p.vy = 0; p.fallDist = 0; p.yaw = 0; p.pitch = -.3; p.hp = 20; p.food = 3; M.open({ x: X, y: Y, z: Z }); const b = document.querySelector('.mi'); return [p.michi.length, b.disabled, b.textContent];"); check('おなかが 足りないと えらべない', r[0] == 2 and r[1] and 'わが家' in r[2] and '−2' in r[2], r)
    await J("ui.close(true); p.food = 20; p.michi.push({ x: o[0] + 900, y: 80, z: o[2], d: 0, n: 'こわれた石' }); M.open({ x: o[0] + 600, y: 90, z: o[2] }); return 1;"); await s.wait(200); await s.shot('michi_list')
    # 敵が近いと 飛べない
    r = await J("const e = k.spawnMob('zombi', p.x + 3, p.y, p.z); const f = p.food; document.querySelector('.mi:last-child').click(); const a = [!!g.arrive, ui.screen, p.food === f]; e.dead = true; return a;"); check('敵が近いと 飛べない', r == [False, 'michi', True], r); await s.wait(300)
    # イヌと ウマを つれて 飛ぶ
    await J("k.ents.length = 0; const d = k.spawnMob('dog', p.x + 1, p.y, p.z); d.tamer = k.meId(); const d2 = k.spawnMob('dog', p.x - 1, p.y, p.z); d2.tamer = k.meId(); d2.sit = true; p.ride = { t: 'horse', hp: 20, c: 1, s: 1, tm: k.meId(), n: 9, yaw: 0 }; return 1;"); await s.wait(200)
    n = await J("return [...document.querySelectorAll('.mi')].findIndex(b => b.textContent.includes('わが家')) + 1;"); await s.pg.click(f'.mi:nth-child({n})'); r = await poll("return !g.arrive && g.state === 'playing' ? [Math.round(p.x) - o[0], Math.round(p.z) - o[2], p.food, !!p.ride, k.ents.filter(e => e.type === 'horse' && Math.hypot(e.x - p.x, e.z - p.z) < 4).length, k.ents.filter(e => e.type === 'dog' && !e.sit && Math.hypot(e.x - p.x, e.z - p.z) < 5).length, !!g.ach.michi, p.y - o[1]] : 0;"); check('飛んで 石のそばに 着く・おなか・ウマと イヌも いっしょ', r and abs(r[0]) < 5 and abs(r[1]) < 7 and r[2] in (15, 16) and not r[3] and r[4] == 1 and r[5] == 1 and r[6] and abs(r[7]) < 2, r); await s.wait(300); await s.shot('michi_home')
    # こわされた石
    await J("M.go(p.michi.find(q => q.n === 'こわれた石')); return 1;"); r = await poll("return !g.arrive && g.state === 'playing' ? [p.michi.length, p.food, Math.abs(p.x - o[0] - 900) < 12] : 0;"); check('なくなった石：おなかが もどり、一覧から きえる・無事に 立つ', r and r[0] == 2 and r[1] >= 15 and r[2], r); await s.wait(1500); r = await J("return [p.hp, p.dead];"); check('落ちて けがを しない', r[0] >= 19 and not r[1], r)
    r = await J("const a = JSON.parse(JSON.stringify(p.serialize())).michi; return [M.load(a).length, M.load(undefined).length, M.load([{ x: 'a' }, null]).length, k.RECIPES.filter(r => r.out === B.michi).length];"); check('保存・昔の保存・作り方', r == [2, 0, 0, 2], r)
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
