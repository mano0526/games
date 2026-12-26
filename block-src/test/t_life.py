# さしがね（まとめて置く）と 小さな生き物（鳥・チョウ・ホタル…）・みつめる図鑑
import asyncio
from lib import Sess
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    s = await Sess().start(1280, 720); await s.new_world('9753', mode=0, diff=2)
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, g = k.game, B = k.B, I = k.I, W = k.WAND, Z = k.LIFEZ, o = window.__o; " + js + " }")
    async def until(js, n=80):
        for _ in range(n):
            r = await J('return ' + js)
            if r: return r
            await s.wait(100)
        return r
    await J("""k.WX.force = 0; g.rules.mobs = false; w.time = 5000; const x = Math.floor(p.x), y = 90, z = Math.floor(p.z); window.__o = [x, y, z];
      for (let a = -14; a <= 14; a++) for (let b = -14; b <= 14; b++) { w.setBlock(x + a, y - 1, z + b, B.grass, 0, 1); for (let c = 0; c < 9; c++) if (w.getBlock(x + a, y + c, z + b)) w.setBlock(x + a, y + c, z + b, 0, 0, 1); }
      for (let a = -3; a <= 3; a++) for (let c = 0; c < 2; c++) w.setBlock(x + a, y + c, z - 4, B.planks_oak, 0, 1);
      p.x = x + .5; p.y = y; p.z = z + .5; p.vx = p.vy = p.vz = 0; p.yaw = 0; p.pitch = -.12; p.inv.fill(null); p.sel = 0; p.inv[0] = { id: I.sashigane, n: 1, d: 0 }; p.inv[1] = { id: B.planks_oak, n: 40, d: 0 }; p.invDirty = true;""")
    r = await until("p.target && p.target.id === B.planks_oak && [p.target.nx, p.target.ny, p.target.nz]"); check('かべに むいている', r == [0, 0, 1], r)
    r = await J("return W.cells(w, p.target).length;"); check('面ぜんぶ 14マスが 見える', r == 14, r); await s.wait(300); await s.shot('wand1')
    r = await J("p.use(w); let n = 0; for (let a = -3; a <= 3; a++) for (let c = 0; c < 2; c++) if (w.getBlock(o[0] + a, o[1] + c, o[2] - 3) === B.planks_oak) n++; return [n, p.countSpec(B.planks_oak), k.itemDmg ? 1 : p.inv[0].d & 65535, !!g.ach.sashi];"); check('14マス 置かれ 材料が14へる', r[0] == 14 and r[1] == 26 and r[3], r)
    await s.wait(300); r = await J("p.sneaking = true; W.key = ''; const L = W.cells(w, p.target); p.sneaking = false; W.key = ''; return [L.length, new Set(L.map(q => q[1])).size];"); check('しゃがむと 横1列', r == [7, 1], r)
    r = await J("p.inv[1].n = 5; p.invDirty = true; W.key = ''; return W.cells(w, p.target).length;"); check('持っている数まで', r == 5, r)
    r = await J("p.inv[1] = null; W.key = ''; const q = p.countSpec(B.planks_oak); p.use(w); return [q, w.getBlock(o[0], o[1], o[2] - 2)];"); check('材料が なければ 置けない', r == [0, 0], r)
    r = await J("p.inv[1] = { id: B.chest, n: 9, d: 0 }; w.setBlock(o[0] + 6, o[1], o[2], B.chest, 0, 1); return [W.ok(B.chest), W.ok(B.stone), W.ok(B.oak_door || B.door_oak), W.ok(B.stairs_oak)];"); check('チェストや ドアには きかない・石や階段には きく', r[0] is False and r[1] is True and not r[2] and r[3] is True, r)
    r = await J("p.inv[1] = { id: B.dirt, n: 60, d: 0 }; W.key = ''; const t = { id: B.grass, meta: 0, x: o[0], y: o[1] - 1, z: o[2] + 5, nx: 0, ny: 1, nz: 0, t: 3 }; const L = W.cells(w, t); return [L.length, W.mat(B.grass)[0] === B.dirt, L.some(q => q[0] === o[0] && q[2] === o[2])];"); check('草の面は 土で のびる・自分の所には 置かない', r[0] == 25 and r[1] and not r[2], r)
    # 小さな生き物
    await J("p.inv.fill(null); p.invDirty = true; w.time = 5000; Z.L.length = 0; w.setBlock(o[0], o[1], o[2] - 3, 0, 0, 1);")
    r = await J("const c = {}; k.LIFE.forEach((q, i) => { c[q[0]] = q[4].every(b => b !== undefined); }); return [k.LIFE.length, Object.values(c).every(v => v), new Set(k.LIFE.map(q => q[0])).size];"); check('12種類・いる土地が 全部ある', r == [12, True, 12], r)
    r = await until("(() => { const m = {}; for (const e of Z.L) m[k.LIFE[e.i][0]] = 1; return Z.L.length >= 5 && Object.keys(m); })()", 200); check('昼：まわりに 出てくる', bool(r) and 'hotaru' not in (r or []), r)
    # 1ぴきずつ 前に 置いて 見つめる
    await J("for (let a = -4; a <= 4; a++) for (let c = 0; c < 3; c++) for (const d of [3, 4]) w.setBlock(o[0] + a, o[1] + c, o[2] - d, 0, 0, 1); p.pitch = -.35; window.PUT = (n, dx, dy, dz, fly) => { const i = k.LIFE.findIndex(q => q[0] === n); const e = { i, T: k.LIFE[i][2], x: o[0] + .5 + dx, y: o[1] + dy, z: o[2] + .5 + dz, vx: 0, vy: 0, vz: 0, yaw: 1.1, fly, ph: 1, t: 50, hx: o[0] + .5, hz: o[2] - 3, hy: o[1], a: 0, s: 1 }; Z.L.push(e); return e; }; Z.L.length = 0; window.__sp = Z.spawn; Z.spawn = () => {}; Z._f = Z.bird; Z._g = Z.bug; Z.bird = () => {}; Z.bug = (w2, e) => {};")
    await J("const n = ['suzume', 'aotori', 'kamome', 'akahane', 'shirasagi', 'yorufuku']; n.forEach((q, i) => PUT(q, i * .75 - 1.9, .02, -2.6, false)); n.forEach((q, i) => PUT(q, i * .75 - 1.9, 1.5, -2.6, true)); ['shirochou', 'kichou', 'aochou', 'sakurachou', 'tonbo'].forEach((q, i) => PUT(q, i * .6 - 1.2, .8, -1.9, true));"); await s.wait(400); await s.shot('life1')
    await J("Z.L.length = 0; p.life = {}; const e = PUT('kichou', 0, 1.0, -2.4, true); const d = [e.x - p.x, e.y + .15 - p.eyeY(), e.z - p.z], l = Math.hypot(...d); p.pitch = Math.asin(d[1] / l); p.yaw = 0; window.__xp = p.xpLv * 1000 + p.xpPt;"); await s.wait(700); await s.shot('life2')
    r = await until("p.life.kichou && Object.keys(p.life).length"); check('見つめると 図鑑に のる', r == 1, r)
    r = await J("const a = JSON.parse(JSON.stringify(p.serialize())); return a.life;"); check('保存に 入る', r == {'kichou': 1}, r)
    await J("Object.assign(p.life, { suzume: 1, hotaru: 1, tonbo: 1, aotori: 1, aochou: 1 }); k.ui.noteTab = 'life'; k.ui.openNotes();"); await s.wait(400); r = await J("return [document.querySelectorAll('.dexc').length, document.querySelectorAll('.dexc.no').length, document.getElementById('notesHead').textContent];"); check('図鑑の画面', r[0] == 12 and r[1] == 6 and '6種類' in r[2], r); await s.shot('life3'); await J("k.ui.noteTab = 'goal'; k.ui.menuStack = []; k.ui.back(); k.ui.hideMenu && k.ui.hideMenu();")
    # にげる・夜の ホタル・雨
    r = await J("Z.L.length = 0; Z.bird = Z._f; Z.bug = Z._g; const e = PUT('suzume', 0, .02, -3, false); e.t = 5; Z.bird(w, e, .05, 3, 0, -3); const f = e.fly; const q = PUT('suzume', 0, .02, -3, false); q.t = 5; p.sneaking = true; Z.bird(w, q, .05, 3, 0, -3); p.sneaking = false; return [f, q.fly];"); check('近づくと とび立つ・しゃがめば にげない', r == [True, False], r)
    r = await J("Z.L.length = 0; const t = w.time, x = o[0], z = o[2], a = Z.kinds(w, x, z).map(i => k.LIFE[i][0]); w.time = 18000; const b = Z.kinds(w, x, z).map(i => k.LIFE[i][0]); w.wx = 1; const c = Z.kinds(w, x, z).length; w.wx = 0; return [a, b, c];"); check('夜は 夜の生き物だけ・雨の日は いない', not set(r[0]) & set(r[1]) and len(r[1]) >= 1 and r[2] == 0, r)
    await J("k.LIFE.findIndex(q => 1); for (let i = 0; i < 14; i++) { const e = PUT('hotaru', Math.random() * 6 - 3, .4 + Math.random() * 1.2, -1.5 - Math.random() * 5, true); e.ph = Math.random() * 9; }"); await s.wait(900); await s.shot('life4')
    r = await J("Z.spawn = window.__sp; const t0 = performance.now(); for (let i = 0; i < 300; i++) Z.frame(w, .016); return (performance.now() - t0) / 300;"); check('1コマの 計算が 軽い（1ミリ秒 未満）', r < 1, round(r, 3))
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
