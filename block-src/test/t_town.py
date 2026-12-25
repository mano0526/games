# 村の たのみごとと なかよし：しるし → わたす → お礼 → 村が そだつ（4段）・保存・人の作った物は こわさない
import asyncio, sys
from lib import Sess
K = 'window.__kk'; ok_all = True; HI = len(sys.argv) > 1
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    s = await Sess().start(1280, 720); await s.ev(f"() => {{ const st = {K}.settings; st.viewDist = 5; st.music = 0; st.showInfo = false; st.minimap = false; st.handShow = false; {K}.gfxSet && {'1' if HI else '0'} && {K}.gfxSet(2); }}"); await s.new_world('8642', mode=0, diff=0); await s.wait(500)
    async def poll(js, n=120):
        for _ in range(n):
            r = await s.ev(js)
            if r: return r
            await s.wait(400)
        return r
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, B = k.B, I = k.I, V = window.__V, L = k.VIL, key = V && L.key(V), sato = k.ents.filter(e => e.type === 'sato' && !e.dead); " + js + " }")
    await s.ev(f"() => {{ const k = {K}, w = k.world, p = k.player; const V = window.__V = k.game.villageNear(p.x, p.z); k.game.rules.day = true; k.WX.force = 0; p.x = V.x + 2.5; p.z = V.z + 2.5; p.y = V.y + 1.2; p.hp = 20; }}")
    n = await poll("() => { const k = window.__kk, V = window.__V; return k.VIL.loaded(k.world, V) && k.ents.filter(e => e.type === 'sato').length > 3; }"); check('村が 読みこまれる', n)
    # たのみの表：1000人・日ぶん 全部 ちゃんとした物か
    r = await J("const c = {}; let bad = 0; for (let v = 0; v < 400; v++) for (let d = 1; d < 6; d++) { const q = L.make(v * 77 + (v & 3), d); c[q[0]] = (c[q[0]] || 0) + 1; if (q[0] === 'i' && !k.ITEMS[q[1]] || !(q[2] > 0) || !(q[3] > 0)) bad++; } return [bad, c, JSON.stringify(L.make(5, 3)) === JSON.stringify(L.make(5, 3))];"); check('たのみは みな 正しい品・同じ日は 同じ', r[0] == 0 and r[2] and len(r[1]) == 4, r)
    # 物をわたす
    r = await J("const e = window.__e = sato.find(e => L.make(e.vs, w.day)[0] === 'i'); const q = L.make(e.vs, w.day); p.inv.fill(null); p.inv[0] = { id: q[1], n: q[2] + 1, d: 0 }; p.x = e.x + 1.4; p.z = e.z; p.y = e.y + .1; k.ui.open('trade', e); const ok = !!document.querySelector('.vask.go'); return [q, ok];"); check('わたせる時は 目立つ', r[1], r); await s.wait(400); await s.shot('town_ask')
    r = await J("const e = window.__e, q = L.make(e.vs, w.day); document.querySelector('.vask').click(); const a = [p.countSpec(q[1]), p.countSpec(I.jade), p.vil[key][0]]; document.querySelector('.vask').click(); return [a, q, p.vil[key][0], !!k.game.ach.tanomi];"); check('わたすと お礼・2回は わたせない', r[0][0] == 1 and r[0][1] == r[1][3] and r[0][2] == r[1][4] == r[2] and r[3], r)
    # 夜の見はり
    r = await J("k.ui.close(); let d = w.day, vs = 0; while (L.make(vs, d)[0] !== 'm') vs++; const o = L.ask(vs, true), n = o.q[2]; L.kill('sheep'); const z = o.a[2]; for (let i = 0; i < n + 2; i++) L.kill('shade'); return [z, o.a[2] === n, L.ready(o)];"); check('夜の見はり：敵だけ 数える', r == [0, True, True], r)
    # 村が そだつ：人の作った物は 残る
    await J("p.vil[key] = [3, 0]; const P = L.plan(w, V, 1); window.__mine = P[0].slice(0, 3); w.setBlock(...window.__mine, B.obsidian, 0);")
    for l in range(1, 5):
        await J(f"p.vil[key][0] = k.VLV[{l - 1}]; window.__P = L.plan(w, V, {l}); p.x = V.x + .5; p.z = V.z + .5; p.y = V.y + 12; p.damage = () => false; k.settings.fly = 1;")
        await poll(f"() => {{ const k = window.__kk, p = k.player, V = window.__V; p.x = V.x + .5; p.z = V.z + 2.5; p.y = V.y + 6; p.vy = 0; return p.vil[k.VIL.key(V)][1] === {l} && !k.VIL.q.length; }}")
        r = await J("const P = window.__P, no = P.filter(q => w.getBlock(q[0], q[1], q[2]) !== q[3]); return [P.length, no.length, no.slice(0, 5)];"); check(f'段{l}：計画どおりに できる', r[0] > 3 and r[1] <= (2 if l == 1 else r[0] * .12), r)
    r = await J("return [w.getBlock(...window.__mine) === B.obsidian, L.lv(V), p.tradeLeft(9, 0, 6, L.lv(V))];"); check('人の置いた物は のこる・こうかんの回数が ふえる', r == [True, 4, 10], r)
    r = await J("const S = JSON.parse(JSON.stringify(p.serialize())); const v = S.vil[key], n = Object.keys(S.ask).length; return [v, n];"); check('保存に入る', r[0] == [25, 4] and r[1] >= 2, r)
    sfx = '_hi' if HI else ''
    cam = lambda x, z, y, yaw, pitch, t: J(f"w.time = {t}; k.game.rules.day = {'true' if t == 6000 else 'false'}; const g = L.ground(w, V.x + ({x}), V.z + ({z}), V.y); w.setBlock(V.x + ({x}), g + {y}, V.z + ({z}), B.barrier || B.glass, 0); p.x = V.x + ({x}) + .5; p.z = V.z + ({z}) + .5; p.y = g + {y} + 1; p.vx = p.vy = p.vz = 0; p.yaw = {yaw}; p.pitch = {pitch}; return g;")
    a = await J("return V.arms;"); print('道', a)
    await cam(9, 9, 5, 0.785, -0.42, 6000); await s.wait(1500); await s.shot('town_day' + sfx)
    st = await J("const W = k.B; const q = L.plan(w, V, 3).filter(q => q[3] !== V.st.path); return q.length ? [q[0][0] - V.x, q[0][2] - V.z] : null;"); print('市場', st)
    if st:
        await cam(st[0] + (6 if st[0] < 0 else -6), st[1] + (6 if st[1] < 0 else -6), 3, 0, -.3, 6000); await J(f"p.yaw = Math.atan2(-(V.x + {st[0]} - p.x), -(V.z + {st[1]} - p.z));"); await s.wait(1200); await s.shot('town_shop' + sfx)
    await cam(9, 9, 5, 0.785, 0.5, 13400); await s.wait(700); await J("for (let i = 0; i < 4; i++) L.hanabi(V);"); await s.wait(150); await s.shot('town_night' + sfx)
    # しるし：！と ♥
    await cam(2, 2, 1, 0, 0, 6000); r = await J("const es = sato.filter(e => L.ask(e.vs)).slice(0, 2); p.ask = {}; es.forEach((e, i) => { let v = 40 + (e.vs & 3); while (L.make(v, w.day)[0] !== 'i') v += 4; e.vs = v; e.x = p.x - 1 + i * 2; e.z = p.z - 3.2; e.y = V.y + 1.05; e.home = [Math.floor(e.x), V.y + 1, Math.floor(e.z), 0, 1]; e.vst = 2; e.busy = 9999; e._at = 0; }); p.inv.fill(null); const q = L.make(es[1].vs, w.day); p.inv[3] = { id: q[1], n: q[2], d: 0 }; es[0].vs += 4 * 400; p.x = p.x; p.y = V.y + 1; return es.length;"); await s.wait(700); await s.shot('town_mark' + sfx)
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
