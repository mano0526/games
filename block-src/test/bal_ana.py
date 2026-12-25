# ためしの大穴の強さを測る： python test/bal_ana.py 装備(2石 3鉄 4ダイヤ) [回数] ＝ なみの人のまね（0.45秒ごとに たたく・7割当たる・弱ると にげる）が 何階まで 行けるか
import asyncio, sys
from lib import Sess
async def main():
    gear, N = [int(sys.argv[i]) if len(sys.argv) > i else d for i, d in ((1, 3), (2, 6))]
    s = await Sess().start(480, 270); await s.ev("() => { window.__kk.settings.viewDist = 4; }"); await s.new_world('777', mode=0, diff=2)
    await s.ev("() => { const k = window.__kk, p = k.player; k.R.skip = true; k.audio.play = () => {}; p.ana = { d: 1, f: 1, bag: [], bo: {} }; k.game.travel(3, 'ana'); }")
    for _ in range(100):
        await s.wait(200)
        if await s.ev("() => window.__kk.world.dim === 3 && window.__kk.game.state === 'playing'"): break
    r = await s.pg.evaluate("""async ([gear, N]) => { const k = window.__kk, w = k.world, p = k.player, I = k.I, A = k.ANA, out = []; k.game.state = 'paused'; A.choose = () => {}; k.game.save = async () => {}; const loopOff = k.game.loop; p.die = function () { this.dead = true; };
      const D0 = p.damage, LOG = {}; p.damage = function (...a) { const h = this.hp, r = D0.apply(this, a), q = (a[4] || '?'); LOG[q] = Math.round((LOG[q] || 0) + h - this.hp); if (this.dead && !this._l) { this._l = 1; KILL.push(q + Math.round(h)); } return r; }; const KILL = [];
      const sw = [, , 'stone_sword', 'iron_sword', 'diamond_sword'][gear], ar = gear === 2 ? [] : ['helmet', 'chest', 'legs', 'boots'].map(q => (gear === 3 ? 'iron_' : 'diamond_') + q), dmg = k.ITEMS[I[sw]].tool.dmg;
      for (let run = 0; run < N; run++) { for (const e of k.ents) { e.dead = true; e.noCredit = true; } p.ana = { d: 1 + run, f: 1, bag: [], bo: {} }; A.st = ''; p.dead = false; p._l = 0; p.maxHp = () => 20; p.hp = p.food = 20; p.fx = {}; p.inv.fill(null); p.inv[0] = { id: I[sw], n: 1, d: 0 }; p.sel = 0; for (let i = 0; i < 4; i++) p.armor[i] = ar[i] ? { id: I[ar[i]], n: 1, d: 0 } : null;
        let cd = 0, t = 0, dead = 0, ft = []; let t0 = 0;
        for (; t < 14000 && !p.dead && p.ana.f <= 20; t++) { if (t % 200 === 0) { p.food = 20; for (const a of p.armor) if (a) a.d = 0; p.inv[0] = { id: I[sw], n: 1, d: 0 }; await new Promise(q => setTimeout(q, 5)); }
          if (A.st === 'wait' && !w.isLoaded(Math.floor(p.x), Math.floor(p.z))) { w.update && 0; await new Promise(q => setTimeout(q, 20)); }
          if (A.st === 'done') { ft.push(Math.round((t - t0) / 20)); t0 = t; const K = A.pick.filter(q => q !== 'yoku' && q !== 'tak'); const c = K[Math.floor(Math.random() * K.length)] || A.pick[0]; p.ana.bo[c] = (p.ana.bo[c] | 0) + 1; p.ana.f++; A.enter(); p.hp = Math.min(20, p.hp + 4 + 8 * A.n('iya')); continue; }
          let best = null, bd = 1e9; for (const e of k.ents) if (e.kind === 'mob' && e.hp > 0 && !e.dead) { const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < bd) { bd = d; best = e; } }
          const cx = p.ana.f * 64 + .5, cz = p.ana.d * 64 + .5; let gx = best ? best.x : cx, gz = best ? best.z : cz; const dx = gx - p.x, dz = gz - p.z, l = Math.hypot(dx, dz) || 1; p.yaw = Math.atan2(-dx, -dz); let sp = !best ? 0 : p.hp < 6 && l < 6 ? -4.3 : l > 2.4 ? 4.3 : 0, vx = dx / l * sp, vz = dz / l * sp; if (sp < 0) { const ex = cx - p.x, ez = cz - p.z, el = Math.hypot(ex, ez) || 1; if (el > 9) { vx = -dz / l * 4.3; vz = dx / l * 4.3; vx += ex / el * 2; vz += ez / el * 2; } } if (p.fx.speed > 0) { vx *= 1.25; vz *= 1.25; } p.vx = vx; p.vz = vz;
          if (--cd < 0 && best && l < 3 && Math.abs(best.y - p.y) < 2.5) { cd = 9; if (Math.random() < .7) { const crit = Math.random() < .2; p.cool = 0; p.vy = crit ? -1 : p.vy; p.onGround = !crit; p.attack(best); } }
          const ox = p.x, oz = p.z; p.update(0.05); if (sp && Math.hypot(p.x - ox, p.z - oz) < .01 && p.onGround) p.vy = 8.4; k.game.state = 'playing'; k.game.tick(); k.game.state = 'paused'; }
        out.push([p.ana ? p.ana.f : 0, Math.round(t / 20), ft.slice(0, 6)]); p.dead = false; } out.push([LOG, KILL]); return out; }""", [gear, N])
    ex = r.pop(); f = sorted(q[0] for q in r); print('装備', gear, ' たどりついた階', f, ' まん中', f[len(f) // 2], ' 秒', [q[1] for q in r], ' 階ごとの秒', r[0][2], ex, [l for l in s.logs if 'rror' in l.lower()][:2]); await s.close()
asyncio.run(main())
