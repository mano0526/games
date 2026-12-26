# みんなの世界での ためしの大穴：2人で同じ階 → 敵は1そろいだけ → 2人とも とっぱ → べつべつに えらべる
import asyncio, sys
from mplib import Mp, K
from mp22 import poll
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    m = await Mp().start(2); await m.ev(0, f"() => {{ {K}.game.startNew('穴の島', '5353', 0, 2, true, {{}}); }}"); await m.playing(0)
    code = await m.ev(0, f"() => {K}.net.code"); await m.ev(1, f"(c) => {{ {K}.game.joinOnline(c); }}", code); await m.playing(1); await m.wait(1000)
    for i in (0, 1): await m.ev(i, f"() => {{ const k = {K}; k.settings.viewDist = 4; k.player.damage = () => false; k.ANA.open({{}}); document.querySelector('#mAna [data-a=go]').click(); }}")
    F = f"() => {{ const k = {K}; return k.world.dim === 3 && k.ANA.st === 'fight' ? 1 : 0; }}"
    a = await poll(m, 0, F, lambda r: r, 400); b = await poll(m, 1, F, lambda r: r, 400); check('2人とも ちか1階に 着く', a and b, (a, b))
    LOST = 'lost' in sys.argv   # 合図が とどかない時：すこし おくれても 2人とも 進める（前は 1人が 取り残された）
    if LOST:
        for i in (0, 1): await m.ev(i, f"() => {{ {K}.ANA.tell = () => {{}}; }}")
    C = f"() => {{ const k = {K}; return [k.ANA.mates().length, k.ents.filter(e => e.kind === 'mob' && !e.dead).length, k.ents.filter(e => e.kind === 'mob' && !e.dead && !e.remote).length]; }}"
    a = await poll(m, 0, C, lambda r: r[0] == 1 and r[1] > 0, 200); await m.wait(2500); a = await m.ev(0, C); b = await poll(m, 1, C, lambda r: r[1] == a[1], 60); check('敵は 1そろいだけ・同じ数が見える', a[1] > 0 and a[1] == b[1] and a[2] + b[2] == a[1], (a, b))
    KILL = f"() => {{ const k = {K}; for (const e of k.ents) if (e.kind === 'mob' && !e.remote) {{ e.hp = 0; e.broke = true; if (!e.death) e.death = 1; }} return k.ANA.st === 'done' && document.querySelector('#mAna .anac') ? 1 : 0; }}"
    d = [0, 0]
    for _ in range(300):
        for i in (0, 1): d[i] = await m.ev(i, KILL) or d[i]
        if all(d): break
        await m.wait(100)
    check('2人とも とっぱの画面', all(d), d); await m.wait(600)
    r = [await m.ev(i, f"() => {{ const p = {K}.player; return [p.ana.f, p.ana.bag.length > 0, p.anaB]; }}") for i in (0, 1)]; check('宝は それぞれの物', all(x == [1, True, 1] for x in r), r)
    await m.ev(0, "() => document.querySelector('#mAna .anac .btn').click()"); await m.ev(1, "() => document.querySelector('#mAna [data-a=back]').click()")
    b = await poll(m, 1, f"() => {{ const k = {K}; return k.world.dim === 0 && k.game.state === 'playing' ? 1 : 0; }}", lambda r: r, 300); a = await poll(m, 0, f"() => {{ const k = {K}; return k.player.ana && k.player.ana.f === 2 && k.ANA.st === 'fight' && k.ents.some(e => e.kind === 'mob' && !e.dead) ? 1 : 0; }}", lambda r: r, 300); check('1人は 下り、1人は もどれる', a and b, (a, b))
    e = [l for l in m.errs() if '404' not in l]; check('エラーなし', not e, e[:3]); await m.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
