# 土地のヌシの 強さを測る（人のまね。よける腕前 SK＝よけられる確率。人では 未計測）
import asyncio, sys
from lib import Sess
async def main():
    s = await Sess().start(640, 360); await s.ev("() => { window.__kk.settings.viewDist = 4; }"); await s.new_world('9753', mode=0, diff=2)
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, g = k.game, B = k.B, I = k.I, Z = k.TOCHI, o = window.__o; " + js + " }")
    await J("window.__o = [Math.floor(p.x), 104, Math.floor(p.z)]; return 1;")
    await J("k.WX.force = 0; w.time = 4000; w.day = 5; Z.near = () => []; g.rules.day = true; for (let a = -26; a <= 26; a++) for (let b = -26; b <= 26; b++) { w.setBlock(o[0] + a, 103, o[2] + b, B.stone, 0, 1); for (let c = 0; c < 6; c++) w.setBlock(o[0] + a, 104 + c, o[2] + b, (Math.abs(a) === 26 || Math.abs(b) === 26 || (a % 9 === 0 && b % 9 === 0 && a && b)) && c < 4 ? B.stone : 0, 0, 1); } return 1;")
    for gear, dmg, ar in (('鉄', 6, 'iron'), ('石・防具なし', 5, None)):
        for t in ('morinushi', 'sunanushi', 'yukinushi', 'hananushi'):
            out = []
            for n in range(4):
                r = await J(f"""for (const e of k.ents) if (e.kind === 'mob') {{ e.dead = true; e.noCredit = true; }} g.tick(); g.boss = null; const A = '{ar or ''}';
                p.armor = [0,1,2,3].map(i => A ? {{ id: I[A + '_' + ['helmet','chest','legs','boots'][i]], n: 1, d: 0 }} : null).concat([null]); if (A && !p.armor[0].id) return 'armor key';
                const e = k.spawnMob('{t}', o[0] + .5, 104, o[2] + .5); e.awake = true; e.ar = '{t}' === 'yukinushi' ? 4 : 0; e.timer = 20; p.x = o[0] + .5; p.z = o[2] + 7.5; p.y = 104.01; p.hp = 20; p.food = 20; p.dead = false; let took = 0, cd = 0, T = 0, ok = 1, ls = -1, ang = 1, air = 0, lx = 0; const H = [];
                for (; T < 20 * 240 && e.hp > 0; T++) {{ const s = e.st | 0; if (s !== ls) {{ ls = s; ok = Math.random() < .7; ang = Math.random() < .5 ? 1 : -1; }} const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || .01; let mx = 0, mz = 0; const kk = k.MOBS[e.type].tochi;
                  if (ok && (kk === 'mori' && (s === 1 && e.sT < 9 || s === 2) || kk === 'hana' && s === 3 && e.sT < 7)) {{ mx = -dz / d * ang; mz = dx / d * ang; }} else if (ok && (kk === 'suna' && (s === 2 || s === 3) || kk === 'hana' && s === 2)) {{ mx = dx / d; mz = dz / d; }}
                  else if (s === 0 && e.atkCd < 8 && kk !== 'hana' && ok && d < 3.6) {{ mx = dx / d; mz = dz / d; }}
                  else if (d > 2.7 && (s === 0 || s === 5 || kk === 'yuki')) {{ mx = -dx / d; mz = -dz / d; }}
                  if (kk === 'yuki' && s === 4 && ok) air = 12; p.x += mx * .24; p.z += mz * .24; const lim = 24; p.x = Math.max(o[0] - lim, Math.min(o[0] + lim, p.x)); p.z = Math.max(o[2] - lim, Math.min(o[2] + lim, p.z)); p.y = air-- > 0 ? 105 : 104.01; p.vx = p.vz = p.vy = 0; p.fallDist = 0; p.onGround = true;
                  if (cd > 0) cd--; if (cd === 0 && d < 3.4) {{ cd = 13; if (e.ar > 0) {{ k.hurtMob(e, 4, p.x, p.z, 0); Z.chip(e, 1); }} else k.hurtMob(e, {dmg}, p.x, p.z, 0); }}
                  const h0 = p.hp; g.tick(); if (p.hp < h0) {{ took += h0 - p.hp; H.push(Math.round(h0 - p.hp)); }} p.hp = 20; p.dead = false; if (k.ui.screen) k.ui.close(); }}
                return [Math.round(T / 20), Math.round(took), H.length, e.hp <= 0 ? 1 : 0, Math.max(0, ...H)];""")
                out.append(r)
            print(gear, t, '秒/うけた体力/回数/たおせた/最大', out, flush=True)
    print([l for l in s.logs if 'rror' in l.lower()][:3]); await s.close()
asyncio.run(main())
