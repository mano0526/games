# 季節：色・雪がつもる／とける・作物の速さ・秋のみのり・切りかわり・設定で切れる。 hi で 高画質の写真
import asyncio, sys
from lib import Sess
ok_all = True; HI = 'hi' in sys.argv
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    s = await Sess().start(1280, 720); await s.ev(f"() => {{ const k = window.__kk; k.settings.viewDist = 6; {'k.gfxSet(2);' if HI else ''} }}"); await s.new_world('9753', mode=0, diff=0)
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, g = k.game, B = k.B, I = k.I, Z = k.SEASON, o = window.__o; " + js + " }")
    async def until(js, n=100):
        for _ in range(n):
            r = await J('return ' + js)
            if r: return r
            await s.wait(100)
        return r
    r = await J("return [1, 5, 6, 11, 16, 20, 21].map(d => Z.at(d));"); check('5日ずつ めぐる', r == [0, 0, 1, 2, 3, 3, 0], r)
    await J("k.WX.force = 0; w.time = 4000; p.pitch = -.02; const x = Math.floor(p.x), z = Math.floor(p.z); window.__o = [x, Math.floor(p.y), z]; p.damage = () => false;")
    L = "(k.TEX_LAYER ? 1 : 1)"; cols = {}
    for d, n in ((3, 'haru'), (8, 'natsu'), (13, 'aki'), (18, 'fuyu')):
        await J(f"w.day = {d}; w.time = 4000;"); await s.wait(1500 if not HI else 5000); cols[n] = await J("return Array.from(k.R.tintArr.slice(72, 90)).map(v => +v.toFixed(2));"); await s.shot('season_' + n)
    check('4つの季節で 色が ちがう', len({tuple(v) for v in cols.values()}) == 4 and cols['natsu'][:3] == [1, 1, 1], cols['aki'][:6])
    r = await J("w.day = 6; w.time = 3000; Z.k = ''; Z.frame(w, 0); const a = k.R.tintArr[84]; w.time = 20000; Z.frame(w, 0); return [a, k.R.tintArr[84]];"); check('1日かけて うつりかわる', .5 < r[0] < 1 and r[1] < r[0], r)
    # 雪：冬に つもり 春に とける
    await J("w.day = 17; w.time = 4000; k.WX.force = 1; for (let i = 0; i < 40; i++) g.tick(); return 1;")
    C = "(() => { let n = 0; const x = o[0], z = o[2]; for (let a = -24; a <= 24; a++) for (let b = -24; b <= 24; b++) { const y = w.surfaceY(x + a, z + b); if (w.getBlock(x + a, y + 1, z + b) === B.snow_layer) n++; } return n; })()"
    r = await J("for (let i = 0; i < 6000; i++) w.randomTicks(o[0] >> 4, o[2] >> 4); return " + C); check('冬の雪が つもる', r > 200, r); await s.wait(1500 if not HI else 8000); await s.shot('season_snow')
    r = await J("const q = w.getMeta; let m1 = 0; for (let a = -9; a <= 9; a++) { const y = w.surfaceY(o[0] + a, o[2]); if (w.getBlock(o[0] + a, y + 1, o[2]) === B.snow_layer) m1 += w.getMeta(o[0] + a, y + 1, o[2]) === 1; } w.day = 21; k.WX.force = 0; for (let i = 0; i < 40; i++) g.tick(); for (let i = 0; i < 6000; i++) w.randomTicks(o[0] >> 4, o[2] >> 4); return " + C); check('春に とける', r < 5, r)
    # 作物
    G = """const x = o[0], z = o[2], y = 100; const T = (d, roof) => { w.day = d; let n = 0; for (let i = 0; i < 1200; i++) { w.setBlock(x, y, z, B.farmland, 1); w.setBlock(x, y + 1, z, 51, 0); w.setBlock(x, y + 4, z, roof ? B.glass : 0, 0); w.randomTick(x, y + 1, z, 51, 0); n += w.getMeta(x, y + 1, z); } return n / 1200; };"""
    r = await J(G + "w.time = 6000; return [T(3), T(8), T(18), T(18, 1)].map(v => +v.toFixed(2));"); check('作物：春は はやい・冬は おそい・冬も 屋根の下は ふつう', r[0] > r[1] + .1 and r[2] < .35 and abs(r[3] - r[1]) < .08, r)
    r = await J("const t = { x: o[0], y: 101, z: o[2] }; const F = (d) => { w.day = d; let n = 0; for (let i = 0; i < 300; i++) n += Z.bonus(w, 710, 3, o[0], o[2], [[I.carrot, 2]])[0][1]; return n / 300; }; return [F(8), F(13)];"); check('秋の みのりは 1こ 多い', r == [2, 3], r)
    r = await J("w.day = 13; g.rules.season = false; Z.k = ''; Z.frame(w, 0); const a = [k.R.tintArr[75], Z.label(w), Z.now(w)]; g.rules.season = true; return a;"); check('設定で 切れる', r == [1, '', 1], r)
    await J("k.WX.force = 0; w.day = 10; w.time = 23990; Z.tick(w); return 1;"); r = await until("w.day === 11 && document.getElementById('daybanner').textContent"); check('かわり目に 大きな字', r and '秋' in r, r); await s.wait(500); await s.shot('season_turn')
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
