# ためしの大穴：入る → 敵 → とっぱ → 札／もどる → 宝・力つきる・保存・こわせない・武器
import asyncio, sys
from lib import Sess
K = 'window.__kk'; ok_all = True; HI = len(sys.argv) > 1
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    s = await Sess().start(1280, 720); await s.ev(f"() => {{ const st = {K}.settings; st.viewDist = 4; st.music = 0; st.showInfo = false; st.minimap = false; {'%s.gfxSet(2);' % K if HI else ''} }}"); await s.new_world('9753', mode=0, diff=2); await s.wait(400)
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, g = k.game, B = k.B, I = k.I, A = k.ANA; " + js + " }")
    async def poll(js, n=150):
        for _ in range(n):
            r = await J(js)
            if r: return r
            await s.wait(200)
        return r
    r = await J("window.__p = [p.x, p.y, p.z]; p.damage0 = p.damage; p.inv[0] = { id: I.diamond_sword, n: 1, d: 0 }; p.sel = 0; w.setBlock(Math.floor(p.x) + 1, Math.floor(p.y), Math.floor(p.z), B.ooana, 0); A.open({ x: 0, y: 0, z: 0 }); return [document.getElementById('anaTitle').textContent, g.state];"); check('説明が出る', r == ['ためしの大穴', 'paused'], r); await s.wait(300); await s.shot('ana_in')
    await J("document.querySelector('[data-a=go]').click();"); r = await poll("return w.dim === 3 && g.state === 'playing' && A.st === 'fight' ? [p.ana.f, Math.round(p.x), Math.round(p.y)] : 0;"); check('ちか1階に 着く', r and r[0] == 1 and r[2] == 41, r)
    r = await poll("return k.ents.filter(e => e.kind === 'mob').length;"); check('敵が出る', r, r); await J("p.damage = () => false;"); await s.wait(700); await s.shot('ana_f1')
    r = await J("const n = w.getBlock(Math.floor(p.x), 40, Math.floor(p.z)); p.target = { x: Math.floor(p.x), y: 40, z: Math.floor(p.z), id: n, meta: 0, t: 1 }; k.input.breakHeld = true; for (let i = 0; i < 60; i++) p.breakStep(w, .1); k.input.breakHeld = false; return w.getBlock(Math.floor(p.x), 40, Math.floor(p.z)) === n;"); check('床は こわせない', r)
    KILL = "for (const e of k.ents) if (e.kind === 'mob') { e.hp = 0; e.pk = 1; if (!e.death) e.death = 1; e.broke = true; }"
    async def clear():
        for _ in range(200):
            r = await J("if (g.state === 'playing') { " + KILL + " } return A.st === 'done' && document.querySelector('#mAna .anac') && g.state === 'paused' ? 1 : 0;")
            if r: return 1
            await s.wait(150)
        return 0
    r = await clear(); check('とっぱ → えらぶ画面', r); await s.wait(600); await s.shot('ana_pick')
    r = await J("return [p.ana.bag.length, p.anaB, !!g.ach.ana1, document.querySelectorAll('.anac .btn').length];"); check('宝が ふくろに・記録', r[0] >= 1 and r[1] == 1 and r[2] and r[3] == 3, r)
    r = await J("document.querySelectorAll('.anac .btn')[0].click(); return [p.ana.f, Object.keys(p.ana.bo).length, g.state, A.st];"); check('札で つぎの階へ（読みこみ画面なし）', r[0] == 2 and r[1] == 1 and r[2] == 'playing', r)
    # 4階まで とばして 5階の ぬし
    await J("p.ana.f = 5; p.ana.bo = {}; A.enter();"); r = await poll("const e = k.ents.find(e => e.big); return e ? [e.hp, A.view().nm] : 0;"); check('5階の ぬし', r and r[0] > 100, r); await s.wait(1200); await J("const e = k.ents.find(e => e.big); if (e) { p.yaw = Math.atan2(-(e.x - p.x), -(e.z - p.z)); }"); await s.wait(300); await s.shot('ana_boss')
    r = await clear(); r2 = await J("return [p.ana.bag.some(q => q[0] === I.kazakiri), p.anaB, k.ITEMS[I.kazakiri].name];"); check('はじめての5階：特別な武器', r and r2[0] and r2[1] == 5, r2); await s.shot('ana_pick5')
    # 保存と 読みもどし
    r = await J("const S = JSON.parse(JSON.stringify(p.serialize())); return [S.ana.f, S.ana.bag.length > 1, S.anaB];"); check('とちゅうの記録が 保存される', r == [5, True, 5], r)
    # もどる
    r0 = await J("const n = p.ana.bag.length, q = p.ana.bag[0]; document.querySelector('[data-a=back]').click(); return [n, q];"); r = await poll("return w.dim === 0 && g.state === 'playing' ? [p.countSpec(" + str(r0[1][0]) + "), Math.hypot(p.x - window.__p[0], p.z - window.__p[2]) < 4, p.ana] : 0;"); check('もどると 宝が 手に入り、入った場所に立つ', r and r[0] >= r0[1][1] and r[1] and r[2] is None, (r0, r))
    # 力つきる：持ち物は のこり、宝は1つ
    await J("g.rules.keep = false; A.open({}); document.querySelector('[data-a=go]').click();"); await poll("return w.dim === 3 && A.st === 'fight' ? 1 : 0;"); r = await J("p.ana.bag = [[I.diamond, 3], [I.jade, 5], [I.gold_ingot, 4]]; const n = p.inv.filter(Boolean).length; p.damage = p.damage0; p.hp = 1; p.hurtT = 0; p.damage(30, p.x + 1, p.z, 1, 'ゾンビ'); return [p.dead, n, p.inv.filter(Boolean).length, p.ana, A.pay && A.pay.length];"); check('力つきても 持ち物は のこる・宝は1つ', r[0] and r[1] == r[2] and r[3] is None and r[4] == 1, r); await s.wait(1300); await s.shot('ana_dead')
    await J("const b = [...document.querySelectorAll('#mDeath .btn')][0]; b.click();"); r = await poll("return w.dim === 0 && g.state === 'playing' && !p.dead ? 1 : 0;"); check('もとの世界で 復活', r)
    # 武器：つちは まわりも・小太刀は つづけて
    r = await J("""const near = () => { for (const e of k.ents) if (e.kind === 'mob') e.dead = true; const L = []; for (let i = 0; i < 3; i++) { const e = k.spawnMob('zombi', p.x + 1 + i * .8, p.y, p.z); L.push(e); } return L; };
      const hold = id => { p.inv[0] = { id, n: 1, d: 0 }; p.sel = 0; p.vy = 0; p.onGround = true; }; hold(I.oozuchi); let L = near(); p.attack(L[0]); const a = L.map(e => e.maxHp - e.hp), c = p.cool; hold(I.kazakiri); L = near(); p.attack(L[0]); const h = L[0].hurt, c2 = p.cool; hold(I.hoshigari); L = near(); L[0].hp = 1; p.hp = 10; p.attack(L[0]); p.onKill(L[0]); return [a, c, h, c2, p.hp];"""); check('武器の くせ', r[0][0] == 15 and r[0][1] == 9 and r[1] == 1.25 and r[2] <= 3 and r[3] < .2 and r[4] == 12, r)
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
