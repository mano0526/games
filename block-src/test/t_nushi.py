# 土地のヌシ：場所・気配・ねむり・4つの戦い方・よけ方・力・保存。 hi で 高画質の写真
import asyncio, sys
from lib import Sess
ok_all = True; HI = 'hi' in sys.argv
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x, flush=True)
async def main():
    s = await Sess().start(1280, 720); await s.ev(f"() => {{ const k = window.__kk; k.settings.viewDist = 5; {'k.gfxSet(2);' if HI else ''} }}"); await s.new_world('9753', mode=0, diff=2)
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, g = k.game, B = k.B, I = k.I, Z = k.TOCHI, o = window.__o; " + js + " }")
    await J("k.WX.force = 0; w.time = 4000; g.rules.mobs = true; window.__o = [Math.floor(p.x), 104, Math.floor(p.z)]; window.__hits = []; const D = p.damage.bind(p); window.__D = D; p.damage = (a, x, z, kb, src) => { window.__hits.push([src, +a.toFixed(1), kb]); return true; };")
    r = await J("const c = {}; for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) { const q = Z.cell(i, j); if (q) c[q.k] = (c[q.k] || 0) + 1; } return c;"); check('4種とも いる', len(r) == 4, r)
    # 気配と しるし・ねむって あらわれる
    r = await J("const q = Z.near(0, 0, 900).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0]; window.__s = q; Z.sense(q, 120); return [q.k, k.map.pins.some(t => t.n === 'ヌシ' && t.x === q.x), !!p.chiSeen[q.key]];"); check('気配で 地図に しるし', r[1] and r[2], r)
    await J("const q = window.__s; p.x = q.x + 12.5; p.z = q.z + .5; p.y = 95; p.flying = true; window.__h = setInterval(() => { p.y = 95; p.vy = 0; p.fallDist = 0; }, 30);")
    r = None
    for _ in range(200):
        r = await J("const q = window.__s, e = k.ents.find(e => e.kind === 'mob' && k.MOBS[e.type].tochi && !e.dead); return e ? [e.type, e.awake, Math.round(Math.hypot(e.x - q.x, e.z - q.z)), g.boss ? 1 : 0] : null;")
        if r: break
        await s.wait(200)
    check('しるしの所で ねむっている', r and r[1] is False and r[2] < 18 and r[3] == 0, r)
    if r:
        await J("const e = k.ents.find(e => e.kind === 'mob' && k.MOBS[e.type].tochi); clearInterval(window.__h); p.flying = false; p.x = e.x + 5; p.z = e.z + 5; p.y = w.surfaceY(Math.floor(p.x), Math.floor(p.z)) + 1.1; p.yaw = Math.atan2(-(e.x - p.x), -(e.z - p.z)); p.pitch = -.05; p.fallDist = 0; return 1;"); await s.wait(9000 if HI else 1500); await s.shot('nushi_wild')
        r = await J("const e = k.ents.find(e => e.kind === 'mob' && k.MOBS[e.type].tochi); for (let i = 0; i < 100; i++) g.tick(); const a = [e.awake, window.__hits.length]; k.hurtMob(e, 3, p.x, p.z); g.tick(); a.push(e.awake, g.boss === e); e.dead = true; g.boss = null; return a;"); check('手を出すまで おとなしい・たたくと おきる', r == [False, 0, True, True], r)
    # 闘技場
    await J("g.rules.mobs = false; window.__hits = []; p.x = o[0] + .5; p.z = o[2] + 8.5; p.y = 104.01; p.flying = true; const f = () => { if (!window.__free) { p.x = o[0] + .5; p.z = o[2] + 8.5; } p.y = Math.max(p.y, 104.01); p.vx = p.vz = 0; }; return 1;"); await s.wait(1500)
    await J("for (let a = -22; a <= 22; a++) for (let b = -22; b <= 22; b++) { w.setBlock(o[0] + a, 103, o[2] + b, B.grass, 0, 1); for (let c = 0; c < 8; c++) w.setBlock(o[0] + a, 104 + c, o[2] + b, (Math.abs(a) === 22 || Math.abs(b) === 22) && c < 4 ? B.stone : 0, 0, 1); } p.flying = false; p.y = 104.01; g.rules.mobs = true; Z.near = () => []; return 1;"); await s.wait(1500)
    MK = "const mk = (t, dx, dz) => { for (const e of k.ents) if (e.kind === 'mob') { e.dead = true; e.noCredit = true; } g.tick(); g.boss = null; const e = k.spawnMob(t, o[0] + dx + .5, 104, o[2] + dz + .5); e.awake = true; e.hk = '7_7'; e.timer = 20; window.__e = e; window.__hits = []; p.hurtT = 0; p.dead = false; p.onGround = true; return e; }; const at = (x, z) => { p.x = o[0] + x + .5; p.z = o[2] + z + .5; p.y = 104.01; p.vx = p.vy = p.vz = 0; p.fallDist = 0; p.sprinting = false; };"
    # モリヌシ：よけると かべに ぶつかって 目を回す
    r = await J(MK + "at(0, 14); const e = mk('morinushi', 0, 4), L = []; for (let i = 0; i < 400 && e.st !== 5; i++) { at(0, 14); if (e.st === 2) at(6, 14); g.tick(); if (L[L.length - 1] !== e.st) L.push(e.st); } const h = window.__hits.length; at(0, 9); const hp = e.hp; e.hurt = 0; k.hurtMob(e, 10, p.x, p.z, 0); return [L, h, hp - e.hp];"); check('モリヌシ：よけると かべに ぶつかり 目を回す・その間 1.5倍', r[0][-1] == 5 and r[1] == 0 and r[2] == 15, r)
    r = await J(MK + "at(0, 9); const e = mk('morinushi', 0, 0); for (let i = 0; i < 120 && !window.__hits.length; i++) { at(0, 9); g.tick(); } return window.__hits;"); check('モリヌシ：よけないと 突進が 当たる', len(r) == 1 and r[0][2] == 14, r)
    # スナヌシ
    r = await J(MK + "at(0, 6); const e = mk('sunanushi', 0, 0); let und = 1, seen = 0; for (let i = 0; i < 300 && e.st !== 4; i++) { at(0, 6); g.tick(); if (e.st === 2) { seen = 1; e.hurt = 0; const a = e.hp; k.hurtMob(e, 10, p.x, p.z); und = und && a === e.hp; } } return [seen, und, window.__hits];"); check('スナヌシ：もぐっている間は きかない・立ち止まると とび出しに 当たる', r[0] and r[1] and any(q[2] == 9 for q in r[2]), r)
    r = await J(MK + "at(0, 6); const e = mk('sunanushi', 0, 0); e.atkCd = 999; let ok = 0; for (let i = 0; i < 300 && e.st !== 5; i++) { e.atkCd = 999; if (e.st < 3) at(0, 6); else if (e.st === 3) { const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || 1; p.x += (d < .01 ? 1 : dx / d) * .22; p.z += dz / d * .22; } g.tick(); } return [e.st, window.__hits.length];"); check('スナヌシ：止まった時に 歩いて はなれれば 当たらない・そのあと すき', r == [5, 0], r)
    # ユキヌシ
    r = await J(MK + "at(0, 5); const e = mk('yukinushi', 0, 0); e.ar = 4; e.timer = 9999; const a = e.hp; k.hurtMob(e, 10, p.x, p.z, 0); const d1 = a - e.hp; for (let i = 0; i < 4; i++) Z.chip(e, 1); const s1 = e.st; e.hurt = 0; const b = e.hp; k.hurtMob(e, 10, p.x, p.z, 0); return [d1, e.ar, s1, b - e.hp];"); check('ユキヌシ：氷の間は 3わり・4まい はがすと 目を回す', r == [3, 0, 5, 15], r)
    W = "at(0, 5); const e = mk('yukinushi', 0, 0); e.ar = 4; e.atkCd = 9999; e.timer = 5; for (let i = 0; i < 90 && !(e.st === 4 && e.sT <= 1); i++) { e.atkCd = 9999; at(0, 5); if (%s && e.st === 4) p.y = 105.1; g.tick(); } return window.__hits.map(q => q[2]);"
    r = [await J(MK + W % 0), await J(MK + W % 1)]; check('ユキヌシ：氷の輪は ジャンプで よけられる', r == [[7], []], r)
    # ハナヌシ
    r = await J(MK + "at(0, 7); const e = mk('hananushi', 0, 0); e.atkCd = 9999; let n = 0, was = 0; const R = Math.random; Math.random = () => .9; for (let i = 0; i < 500 && e.st !== 5; i++) { e.atkCd = 9999; if (e.st === 2 && !was) { n++; } was = e.st === 2; if (e.st === 2) { const a = n % 2 ? 7 : -7; at(a, a); } g.tick(); } Math.random = R; return [n, e.st, window.__hits.length];"); check('ハナヌシ：影から はなれれば よけられる・3回で 息ぎれ', r == [3, 5, 0], r)
    r = await J(MK + "at(0, 7); const e = mk('hananushi', 0, 0); const R = Math.random; Math.random = () => .1; for (let i = 0; i < 80 && !window.__hits.length; i++) { at(0, 7); g.tick(); } Math.random = R; return window.__hits;"); check('ハナヌシ：舌で 引きよせる', len(r) and r[0][2] == -13, r)
    # たおす → 力
    r = await J(MK + "at(0, 5); const e = mk('hananushi', 0, 0); e.pk = 1; e.st = 5; e.sT = 90; g.boss = e; e.hp = 5; k.hurtMob(e, 9, p.x, p.z); for (let i = 0; i < 60; i++) g.tick(); return [p.chi.hana, Z.done['7_7'] === w.day, document.getElementById('daybanner').textContent, k.ents.filter(q => q.kind === 'item' && !q.dead).length > 0, !!g.ach.tochi, g.boss === null, Z.gone({ key: '7_7' })];"); check('たおすと 力が やどる', r[0] == 1 and r[1] and 'とびはねる' in r[2] and r[3] and r[4] and r[5] and r[6], r)
    # 力
    r = await J(MK + "at(0, 0); p.damage = window.__D; p.sneaking = false; k.input.jump = false; const st = (n) => { for (let i = 0; i < n; i++) p.physics(w, .02); }; st(5); k.input.jump = true; st(8); k.input.jump = false; st(12); const y1 = p.y; k.input.jump = true; let top = 0; for (let i = 0; i < 18; i++) { p.physics(w, .02); top = Math.max(top, p.y); } k.input.jump = false; st(3); k.input.jump = true; const v = p.vy; st(1); const again = p.vy > v; k.input.jump = false; st(120); return [+(y1 - 104).toFixed(2), +(top - 104).toFixed(2), again];"); check('空中で 1回だけ ジャンプ', r[1] > 2 and r[2] is False, r)
    r = await J(MK + "const F = () => { at(0, 0); p.hp = 20; p.hurtT = 0; p.armor[3] = null; p.y = 118; for (let i = 0; i < 160; i++) p.physics(w, .02); return 20 - p.hp; }; p.chi.yuki = 0; const a = F(); p.chi.yuki = 1; const b = F(); p.inv[p.sel] = null; p.onGround = true; p.chi.suna = 0; const c = p.breakTime(B.dirt), s0 = p.breakTime(B.stone); p.chi.suna = 1; return [a, b, c / p.breakTime(B.dirt), s0 / p.breakTime(B.stone)];"); check('落ちた時 半分・土を 2倍で ほる', r[0] >= 8 and abs(r[1] - r[0] / 2) <= 1 and r[2] == 2 and r[3] == 1, r)
    r = await J(MK + "at(0, 0); const e = mk('shade', 0, -1.2); const a = e.hp; p.chi.mori = 1; p.yaw = 0; p.sprinting = true; p.vz = -5.6; Z.ramCd = 0; Z.ram(w); return [a - e.hp, Math.hypot(e.vx, e.vz) > 8];"); check('走って はねとばす', r[0] == 5 and r[1], r)
    r = await J("const d = p.serialize(); p.chi = {}; p.load(JSON.parse(JSON.stringify(d))); return p.chi;"); check('力は 保存される', len(r) == 4, r)
    # 写真
    await J("w.time = 4000; for (let i = 0; i < 9; i++) p.inv[i] = null; p.invDirty = true; return 1;"); await s.wait(3000)
    for t, st, ar in (('morinushi', 1, 0), ('sunanushi', 0, 0), ('yukinushi', 3, 4), ('hananushi', 0, 0)):
        await J(MK + f"at(0, 5.6); p.yaw = 0; p.pitch = .02; const e = mk('{t}', 0, 0); clearInterval(window.__p); const f = Z.mob; Z.mob = () => {{}}; e.yaw = e.pyaw = Math.PI + .6; window.__p = setInterval(() => {{ e.st = {st}; e.ar = {ar}; e.sT = 12; e.awake = true; e.hurt = 0; }}, 15); return 1;"); await s.wait(9000 if HI else 1200); await s.shot('nushi_' + t)
    await J("clearInterval(window.__p); g.diff = 2; k.ui.open && 0; return 1;")
    r = await J("return k.MOB_USED;"); check('生き物の絵が 画像に おさまる', r is None or r <= 512, r)
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
