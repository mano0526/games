# みんなの世界：ほかの人が動かしている敵を 見切ると、その敵が ほんとうに 止まる・くずしは 1回
import asyncio
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('見切りの島', '9753', 0, 2, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(1000)
    P = f"const k = {K}, w = k.world, p = k.player, B = k.B, I = k.I, g = k.game, Z = k.WAZA;"
    O = await m.ev(0, f"() => {{ {P} return [Math.floor(p.x), 92, Math.floor(p.z)]; }}"); o = f"const o = {O};"
    for i in (0, 1): await m.ev(i, f"() => {{ {P}{o} k.settings.viewDist = 4; p.hurtT = 0; p.fallDist = 0; const h = () => {{ p.x = o[0] + {i * 2} + .5; p.y = o[1] + .01; p.z = o[2] + 2.5; p.vy = 0; p.fallDist = 0; p.hp = 20; }}; h(); window.__h = setInterval(h, 40); }}")
    await m.ev(0, f"() => {{ {P}{o} for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) {{ w.setBlock(o[0] + a, o[1] - 1, o[2] + b, B.stone, 0); for (let c = 0; c < 5; c++) w.setBlock(o[0] + a, o[1] + c, o[2] + b, (c === 0 && a % 3 === 0 && b % 3 === 0) ? B.torch : 0, 0); }} w.time = 18000; }}")
    await m.wait(1200)
    await m.ev(0, f"() => {{ {P}{o} const e = k.spawnMob('zombi', o[0] + 2.5, o[1], o[2] + 1.2); e.hp = e.maxHp = 100; e.burnT = 0; e.atkCd = 999; window.__e = e; }}")
    F = f"() => {{ {P} const e = k.ents.find(q => q.kind === 'mob' && q.type === 'zombi' && q.remote); return e ? [e.x, e.z] : 0; }}"
    r = await poll(m, 1, F, lambda r: r, 100); check('相手の 敵が 見える', r, r)
    r = await m.ev(1, f"() => {{ {P} const e = k.ents.find(q => q.kind === 'mob' && q.type === 'zombi' && q.remote); p.armor[4] = {{ id: I.shield, n: 1, d: 0 }}; p.yaw = Math.atan2(-(e.x - p.x), -(e.z - p.z)); p.hurtT = 0; p.blocking = true; Z.up = .1; const q = p.damage(4, e.x, e.z, 0, 'x'); p.blocking = false; return [q, Z.stunned(e)]; }}"); check('見切り', r == ['block', True], r)
    r = await poll(m, 0, f"() => {{ const k = {K}; return window.__e.stunT > k.world.tick - 40 && window.__e.stunT > 0 ? 1 : 0; }}", lambda r: r, 60); check('動かしている人の 端末でも ふらつく', r == 1, r)
    r = await m.ev(1, f"() => {{ {P} const e = k.ents.find(q => q.kind === 'mob' && q.type === 'zombi' && q.remote); e.stunT = w.tick + 30; e.hurt = 0; p.inv[0] = {{ id: I.iron_sword, n: 1, d: 0 }}; p.sel = 0; p.vy = 0; p.onGround = true; p.attack(e); return Z.stunned(e); }}"); h = await poll(m, 0, "() => window.__e.hp", lambda r: r < 100, 60); check('くずしの 2倍が とどく', r is False and 84 <= h <= 89, h)
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
