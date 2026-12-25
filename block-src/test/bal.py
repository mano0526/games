# 夜の強さを測る： python test/bal.py [難しさ 1〜3] [装備 1素手 2石 3鉄＝それだけを12回] [何日目]   決まった動きの「なみの人」が 地上で夜を すごした時の けが・たおした数・力つきた回数を、防具と武器ごとに 数える
# 動き：いちばん近い敵へ向き、とどけば 0.45秒ごとに たたく（7割は当たる）。バクダケが ふくらんだら はなれる。体力が 6より少ないと にげる
import asyncio, sys, json
from lib import Sess
K = 'window.__kk'
async def main():
    diff = int(sys.argv[1]) if len(sys.argv) > 1 else 2
    s = await Sess().start(480, 270); await s.ev(f"() => {{ {K}.settings.viewDist = 6; }}"); await s.new_world('777', mode=0, diff=diff); 
    await s.ev(f"() => {{ const k = {K}, p = k.player, w = k.world, g = w.genOf(w.vilGv, 0); k.R.skip = true; k.game.rules.mobs = false; let b = null; for (let r = 60; r < 200 && !b; r += 8) for (let a = 0; a < 16 && !b; a++) {{ const x = Math.floor(p.x + Math.cos(a * .39) * r), z = Math.floor(p.z + Math.sin(a * .39) * r), h = g.column(x, z); if (h < 51) continue; let ok = 1; for (const [i, j] of [[14, 0], [-14, 0], [0, 14], [0, -14]]) if (Math.abs(g.column(x + i, z + j) - h) > 4 || g.column(x + i, z + j) < 50) ok = 0; if (ok) b = [x, h + 2, z]; }} window.__b = b; p.x = b[0] + .5; p.y = b[1] + 1; p.z = b[2] + .5; p.vy = 0; }}"); await s.wait(9000); await s.ev(f"() => {{ const k = {K}, w = k.world, p = k.player; k.game.rules.mobs = true; p.y = w.surfaceY(Math.floor(p.x), Math.floor(p.z)) + 1.1; }}")
    r = await s.pg.evaluate("""async ([diff, ONLY, DAY]) => { const k = window.__kk, w = k.world, p = k.player, I = k.I, out = []; k.R.skip = true; k.WX.force = 0; k.game.rules.day = false; k.audio.play = () => {}; k.game.update0 = 1;
      const G = [['素手', null, []], ['石の剣', 'stone_sword', []], ['鉄の剣＋鉄の防具', 'iron_sword', ['iron_helmet', 'iron_chest', 'iron_legs', 'iron_boots']]];
      for (const nk of ONLY ? [0] : [0, 1]) for (const [name, sw, ar] of ONLY ? G.slice(+ONLY - 1, +ONLY) : G) { if (nk && name === '素手') continue; const T = { name: (nk ? '赤い月 ' : 'ふつう ') + name, dmg: 0, die: 0, kill: 0, by: {}, near: 0, n: 0 }; const N = ONLY ? 12 : 4; const o0 = [p.x, p.y, p.z];
        const pd = p.damage; p.damage = function (a, x, z, kb, who, f) { const h = this.hp; const q = pd.call(this, a, x, z, kb, who, f); const d = h - this.hp; if (d > 0) { T.dmg += d; T.by[who] = +((T.by[who] || 0) + d).toFixed(1); } return q; };
        for (let run = 0; run < N; run++) { for (const e of k.ents) e.dead = true; k.game.tick(); k.NIGHT.force = nk; w.day = DAY; p.dead = false; p.hp = 20; p.food = 20; p.fx = Object.assign({}, p.fx); p.inv.fill(null); p.inv[0] = sw ? { id: I[sw], n: 1, d: 0 } : null; p.sel = 0; for (let i = 0; i < 4; i++) p.armor[i] = ar[i] && I[ar[i]] ? { id: I[ar[i]], n: 1, d: 0 } : null;
          p.x = o0[0]; p.y = o0[1]; p.z = o0[2]; let cd = 0, wa = Math.random() * 6.28; const k0 = p.stats.kills;
          for (let t = 0; t < 4800; t++) { w.time = 14000 + t; if (t % 400 === 0) { p.food = 20; await new Promise(q => setTimeout(q)); }   // 4分 = 夜の4割
            let best = null, bd = 9; for (const e of k.ents) if (e.kind === 'mob' && k.MOBS[e.type].hostile && e.hp > 0 && !e.dead) { const d = Math.hypot(e.x - p.x, e.y - p.y, e.z - p.z); if (d < bd) { bd = d; best = e; } }
            if (best) { T.near++; const dx = best.x - p.x, dz = best.z - p.z, l = Math.hypot(dx, dz) || 1; p.yaw = Math.atan2(-dx, -dz); const run = p.hp < 6 || (best.type === 'bakudake' && best.fuse > 0); const sp = run ? -5.2 : bd > 2.6 ? 3.6 : 0; p.vx = dx / l * sp; p.vz = dz / l * sp; if (--cd <= 0 && bd < 3 && !run) { cd = 9; p.targetMob = best; if (Math.random() < 0.7) p.attack(best); } } else { const cx = o0[0] - p.x, cz = o0[2] - p.z; if (Math.hypot(cx, cz) > 26) wa = Math.atan2(cz, cx); else wa += (Math.random() - .5) * .3; p.vx = Math.cos(wa) * 3.4; p.vz = Math.sin(wa) * 3.4; }
            const ox = p.x, oz = p.z; p.update(0.05); if (Math.hypot(p.x - ox, p.z - oz) < .01 && p.onGround) p.vy = 8.4; k.game.tick();
            if (p.dead) { T.die++; p.dead = false; p.hp = 20; for (const e of k.ents) if (k.MOBS[e.type] && k.MOBS[e.type].hostile) e.dead = true; p.x = o0[0]; p.y = o0[1]; p.z = o0[2]; k.ui.closeMenus && k.ui.closeMenus(); } }
          T.kill += p.stats.kills - k0; T.n++; }
        p.damage = pd; T.dmg = +(T.dmg / N).toFixed(1); T.kill = +(T.kill / N).toFixed(1); T.die = +(T.die / N).toFixed(2); T.near = Math.round(T.near / N / 48) + '%'; out.push(T); } return out; }""", [diff, sys.argv[2] if len(sys.argv) > 2 else '', int(sys.argv[3]) if len(sys.argv) > 3 else 5])
    print('難しさ', diff, '（4分あたり）')
    for t in r: print(' ', t['name'], ' けが', t['dmg'], ' たおした', t['kill'], ' 力つきた', t['die'], ' 敵が9マス以内', t['near'], json.dumps(t['by'], ensure_ascii=False))
    print([l for l in s.logs if 'rror' in l.lower()][:3]); await s.close()
asyncio.run(main())
