# めあて：序盤は自動で進む・いる物の数・できた！・開拓ノートで えらぶ・保存・消せる
import asyncio
from lib import Sess
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    s = await Sess().start(1280, 720); await s.new_world('9753', mode=0, diff=2)
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, g = k.game, B = k.B, I = k.I, G = k.GOAL, el = document.getElementById('goal'); " + js + " }")
    async def until(js, n=80):
        for _ in range(n):
            r = await J('return ' + js)
            if r: return r
            await s.wait(100)
        return r
    r = await J("return Object.keys(k.GOAL_MAKE).filter(q => !G.recOf(k.GOAL_MAKE[q][0]) || !k.ACHS.some(a => a.id === q)).concat(k.GOAL_SEQ.filter(q => !k.ACHS.some(a => a.id === q)));"); check('めあての表：レシピと目標が 全部ある', r == [], r)
    check('はじめ：木', await until("!el.hidden && el.textContent.includes('木をあつめる')")); await s.wait(500); await s.shot('goal1')
    await J("p.give ? p.give(B.log_oak, 3) : 0; p.invDirty = true;"); r = await until("el.className.includes('ok') && el.textContent"); check('できた！が 出る', r and 'できた' in r, r); await s.shot('goal2')
    r = await until("G.cur === 'planks' && el.textContent"); check('つぎは板：いる物・作れる', r and '1/1' in r and '作れる' in r, r)
    await J("p.give(B.planks_oak, 2); p.invDirty = true;"); r = await until("G.cur === 'table' && el.textContent"); check('作業台：2/4', r and '2/4' in r and '作れる' not in r, r); await s.shot('goal3')
    await J("k.ui.noteTab = 'goal'; k.ui.openNotes(); document.querySelector('.note[data-id=boat]').click();"); await s.wait(300); r = await J("return [p.goal, document.querySelectorAll('.note.pin').length, JSON.parse(JSON.stringify(p.serialize())).goal];"); check('ノートで えらぶ・保存される', r == ['boat', 1, 'boat'], r); await s.shot('goal4')
    await J("k.ui.closeMenus ? k.ui.closeMenus() : g.resume();"); r = await until("G.cur === 'boat' && el.textContent"); check('えらんだ目標が 出る', r and 'ボート' in r, r)
    r = await J("p.goal = 'village'; G.key = ''; return 1;"); r = await until("G.cur === 'village' && el.textContent"); check('村は 方向と きょり', r and 'ブロック' in r, r)
    await J("g.unlock('village');"); r = await until("G.cur === 'table' && p.goal === ''"); check('たっせいすると もとの めあてに もどる', r)
    await J("k.settings.goal = false;"); check('設定で 消える', await until("el.hidden")); await J("k.settings.goal = true; p.mode = 1;"); await s.wait(500); check('クリエイティブでは 出ない', await J("return el.hidden;"))
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
