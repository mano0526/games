# みんなの世界：土地のヌシ。相手の画面での すがた・氷・たたく・ツルハシ・たおすと 2人とも 力をもらう・たおした日の 共有
import asyncio
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('ヌシの島', '9753', 0, 2, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(1000)
    P = f"const k = {K}, w = k.world, p = k.player, B = k.B, I = k.I, g = k.game, Z = k.TOCHI;"
    O = await m.ev(0, f"() => {{ {P} return [Math.floor(p.x), 100, Math.floor(p.z)]; }}"); o = f"const o = {O};"
    for i in (0, 1): await m.ev(i, f"() => {{ {P}{o} k.settings.viewDist = 4; Z.near = () => []; const h = () => {{ p.x = o[0] + {i * 3} + .5; p.y = o[1] + .01; p.z = o[2] + 5.5; p.vy = 0; p.fallDist = 0; p.hp = 20; }}; h(); window.__h = setInterval(h, 40); }}")
    await m.ev(0, f"() => {{ {P}{o} for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) {{ w.setBlock(o[0] + a, o[1] - 1, o[2] + b, B.stone, 0); for (let c = 0; c < 6; c++) w.setBlock(o[0] + a, o[1] + c, o[2] + b, 0, 0); }} }}"); await m.wait(1200)
    await m.ev(0, f"() => {{ {P}{o} const e = k.spawnMob('yukinushi', o[0] + .5, o[1], o[2] + .5); e.awake = true; e.ar = 4; e.hk = '9_9'; e.timer = 99999; e.atkCd = 99999; window.__e = e; }}")
    F = "const e = k.ents.find(q => q.kind === 'mob' && q.type === 'yukinushi' && q.remote);"
    r = await poll(m, 1, f"() => {{ {P}{F} return e ? [e.ar, e.awake, g.boss === e] : 0; }}", lambda r: r and r[2], 100); check('相手にも 氷つきで 見える・体力の棒が 出る', r == [4, True, True], r)
    r = await m.ev(1, f"() => {{ {P}{F} p.inv[0] = {{ id: I.iron_pickaxe || I.iron_pick, n: 1, d: 0 }}; p.sel = 0; p.vy = 0; p.onGround = true; p.attack(e); return p.inv[0].id > 0; }}"); r = await poll(m, 0, "() => [window.__e.ar, window.__e.maxHp - window.__e.hp]", lambda r: r[0] == 3 and r[1] > 0, 60); check('相手の ツルハシで 氷が 1まい はがれる・ダメージも とどく', r[0] == 3 and 0 < r[1] < 3, r)
    await m.ev(1, f"() => {{ {P}{F} for (let i = 0; i < 3; i++) Z.chip(e, 1); }}"); r = await poll(m, 1, f"() => {{ {P}{F} return [e.ar, e.st]; }}", lambda r: r == [0, 5], 60); check('ぜんぶ はがすと 相手の画面でも 目を回す', r == [0, 5], r)
    await m.ev(0, f"() => {{ {P} const e = window.__e; e.pk = 1; e.hurt = 0; e.hp = 4; k.hurtMob(e, 9, p.x, p.z, 0); }}")
    G = f"() => {{ {P} return [p.chi.yuki || 0, Z.done['9_9'] !== undefined, !!g.ach.tochi, g.boss ? 1 : 0]; }}"
    for i in (0, 1): r = await poll(m, i, G, lambda r: r == [1, True, True, 0], 120); check(f'{i + 1}人め：力が やどる・たおした日が つたわる', r == [1, True, True, 0], r)
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
