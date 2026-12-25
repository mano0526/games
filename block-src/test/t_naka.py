# 役目のある動物（ネコ・ヤギ・ペンギン）と ハチの巣箱（1人用）。引数 pic で 写真だけ
import asyncio, json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import Sess
K = "window.__kk"
ok_all = True
def check(name, cond, extra=''):
    global ok_all
    print(('OK  ' if cond else 'NG  ') + name, extra, flush=True)
    if not cond: ok_all = False
PRE = f"const k = {K}, w = k.world, B = k.B, I = k.I, p = k.player, o = window.__o, N = k.NAKA;"
async def main():
    pic = 'pic' in sys.argv
    s = await Sess().start(1280, 720)
    await s.ev(f"() => {{ const st = {K}.settings; st.viewDist = 4; st.music = 0; st.showInfo = false; st.minimap = false; }}")
    await s.new_world('8642', mode=0, diff=2); await s.wait(1200)
    await s.ev(f"""() => {{ const k = {K}, w = k.world, B = k.B, p = k.player; const ox = Math.floor(p.x), oz = Math.floor(p.z), Y = Math.floor(p.y) + 12; window.__o = [ox, Y, oz];
      for (let z = -9; z <= 9; z++) for (let x = -9; x <= 9; x++) {{ w.setBlock(ox + x, Y - 1, oz + z, B.grass, 0); for (let y = Y; y < Y + 6; y++) w.setBlock(ox + x, y, oz + z, 0, 0); if (Math.abs(x) === 9 || Math.abs(z) === 9) w.setBlock(ox + x, Y, oz + z, B.cobble, 0); }}
      for (const e of k.ents) e.dead = true; p.x = ox + 0.5; p.y = Y + 0.01; p.z = oz + 6.5; p.yaw = 0; p.pitch = -0.2; p.hp = 20; p.food = 20; w.time = 6000; k.game.rules.day = true; }}""")
    await s.wait(500)
    if pic:
        await s.ev(f"""() => {{ {PRE} p.z = o[2] + 3.2; p.pitch = -0.32; const put = (t, x, z, yaw, f) => {{ const e = k.spawnMob(t, o[0] + x, o[1], o[2] + z); e.yaw = e.pyaw = yaw; if (f) f(e); return e; }};
          window.__L = [put('neko', -2.6, 0.6, 3.6, e => {{ e.color = 1; e.tamer = 'me'; e.sit = true; }}), put('neko', -1.5, -0.2, 4.4, e => {{ e.color = 2; }}), put('yagi', 0, -0.8, 4.2), put('pengin', 1.6, 0.4, 3.0), put('pengin', 2.4, -0.4, 2.2)];
          w.setBlock(o[0] + 3, o[1], o[2] - 2, B.subako, 0 | 3 << 2); w.setBlock(o[0] + 2, o[1], o[2] - 3, B.flower_red, 0); w.setBlock(o[0] + 4, o[1], o[2] - 3, B.flower_yellow, 0); p.inv[0] = {{ id: I.hachimitsu, n: 3, d: 0 }}; p.inv[1] = {{ id: B.subako, n: 1, d: 0 }}; p.sel = 0; p.invDirty = true;
          const T = window.__L.map(e => [e.x, e.z, e.yaw]); window.__iv = setInterval(() => window.__L.forEach((e, i) => {{ e.x = T[i][0]; e.z = T[i][1]; e.yaw = e.pyaw = T[i][2]; e.vx = e.vz = 0; e.headPitch = 0; }}), 10); }}""")
        await s.wait(1500); await s.shot('naka')
        await s.ev(f"""() => {{ {PRE} p.x = o[0] - 0.4; p.z = o[2] + 1.9; p.pitch = -0.5; }}"""); await s.wait(700); await s.shot('naka2')
        await s.ev(f"""() => {{ {PRE} p.x = o[0] + 3.4; p.z = o[2] + 0.2; p.pitch = -0.3; w.setBlock(o[0] - 2, o[1] - 5, o[2] - 7, B.ore_diamond, 0); N.sniff(w, window.__L[2]); window.__L[3].dead = window.__L[4].dead = true; }}"""); await s.wait(1200); await s.shot('naka3')
        print([l for l in s.logs if 'error' in l.lower() and 'favicon' not in l][:4]); await s.close(); return
    # ネコ：なつく・すわる・たたけない・バクダケが にげる・朝の おくり物
    r = await s.ev(f"""() => {{ {PRE} const e = window.__n = k.spawnMob('neko', o[0] + 0.5, o[1], o[2] + 4.5); p.inv[0] = {{ id: I.aji, n: 64, d: 0 }}; p.sel = 0; const a = [k.mobUse(e, {{ id: I.steak, n: 1, d: 0 }}), k.mobUse(e, p.held())];
      let n = 0; while (!e.tamer && n < 60) {{ p.useOnMob(e, 'tame', p.held()); n++; }} const b = [!!e.tamer, p.inv[0].n === 64 - n, !!k.game.ach.neko, k.mobUse(e, null)]; p.useOnMob(e, 'sit', null); const h = e.hp; p.attack(e); return [a, b, e.sit, e.hp === h, k.mobEx(e).c > 0, k.mobEx(e).o === e.tamer]; }}""")
    check('ネコ：魚で なつく・おすわり・たたけない・覚える', r == [[None, 'tame'], [True, True, True, 'sit'], True, True, True, True], r)
    for cat in (1, 0):
        await s.ev(f"""() => {{ {PRE} window.__n.x = {'o[0] + 0.5' if cat else 'o[0] + 500'}; window.__n.z = o[2] + 5.5; if (!{cat}) window.__n.dead = true; p.x = o[0] + 0.5; p.z = o[2] + 6.5; p.hp = 20; w.time = 18000; const e = window.__b = k.spawnMob('bakudake', o[0] + 0.5, o[1], o[2] - 2); e.awake = true; }}""")
        mn = 99
        for _ in range(24):
            await s.wait(250); q = await s.ev(f"() => {{ const e = window.__b, p = {K}.player; return e.dead ? 0 : Math.hypot(e.x - p.x, e.z - p.z); }}"); mn = min(mn, q)
            if mn == 0: break
        check('バクダケは ネコがいると 近づけない' if cat else '（くらべる）ネコが いないと 近づいてくる', mn > 5 if cat else mn < 4.5, round(mn, 1))
        await s.ev("() => { window.__b.dead = true; }")
    r = await s.ev(f"""() => {{ {PRE} p.hp = 20; const e = k.spawnMob('neko', p.x + 1, o[1], p.z - 1); e.tamer = 'me'; const c = k.spawnMob('neko', p.x + 1, o[1], p.z - 2); const n0 = k.ents.filter(q => q.kind === 'item').length, n = N.morning(); window.__n = e; c.dead = true; return [n, k.ents.filter(q => q.kind === 'item').length - n0]; }}""")
    check('朝の おくり物は 自分のネコだけ', r == [1, 1], r)
    # ヤギ：鉱石を さがす・つぎまで 休む・ミルク
    r = await s.ev(f"""() => {{ {PRE} w.time = 6000; for (let z = -12; z <= 12; z++) for (let x = -12; x <= 12; x++) for (let y = 1; y < o[1] + 6; y++) {{ const q = w.getBlock(o[0] + x, y, o[2] + z); if (q === B.ore_diamond || q === B.ore_gold || q === B.ore_iron) w.setBlock(o[0] + x, y, o[2] + z, B.stone, 0); }}
      const e = k.spawnMob('yagi', o[0] + 0.5, o[1], o[2] + 0.5); w.setBlock(o[0] + 2, o[1] - 6, o[2] + 1, B.ore_iron, 0); w.setBlock(o[0] - 5, o[1] - 9, o[2] - 4, B.ore_diamond, 0);
      p.inv[0] = {{ id: I.wheat, n: 5, d: 0 }}; p.sel = 0; const a = k.mobUse(e, p.held()); p.useOnMob(e, a, p.held()); const m = N.mark && [N.mark.x - o[0], N.mark.y - o[1], N.mark.z - o[2]], b = k.mobUse(e, p.held()); const c = k.mobUse(e, {{ id: I.bucket, n: 1, d: 0 }}); return [a, m, p.inv[0].n, b, c]; }}""")
    check('ヤギ：ねうちのある鉱石を かぎあてる・休み・ミルク', r == ['sniff', [-5, -9, -4], 4, 'wait', 'milk'], r)
    await s.wait(500); r = await s.ev(f"() => {{ {PRE} const a = !!N.mark; w.setBlock(N.mark.x, N.mark.y, N.mark.z, 0, 0); return a; }}"); await s.wait(500); r2 = await s.ev(f"() => {K}.NAKA.mark === null"); check('ほると 光の柱が きえる', r and r2)
    # ペンギン
    r = await s.ev(f"() => {{ {PRE} const a = N.fishK(); const e = k.spawnMob('pengin', p.x + 3, o[1], p.z); const b = N.fishK(); e.dead = true; return [a, b]; }}"); check('ペンギン：そばの 釣りが 早い', r == [1, 0.5], r)
    # 巣箱：花がないと たまらない・たまる・作物・とる（昼は さされる・たき火で 安全）
    r = await s.ev(f"""() => {{ {PRE} w.time = 6000; const X = o[0] - 4, Y = o[1], Z = o[2] - 4, T = () => ({{ x: X, y: Y, z: Z, id: B.subako, meta: w.getMeta(X, Y, Z) }}); w.setBlock(X, Y, Z, B.subako, 2); const lv = () => w.getMeta(X, Y, Z) >> 2 & 3, run = n => {{ for (let i = 0; i < n; i++) w.randomTick(X, Y, Z, B.subako, w.getMeta(X, Y, Z)); }};
      run(200); const a = lv(); for (let i = 0; i < 5; i++) w.setBlock(X - 2 + i, Y, Z + 2, B.flower_red, 0); const t0 = w.time; w.time = 18000; run(200); const nt = lv(); w.time = 6000; run(200); const b = lv(), f = w.getMeta(X, Y, Z) & 3;
      p.inv.fill(null); p.hp = 20; p.inv2 = 0; N.take(w, T()); const hp1 = p.hp, n1 = p.inv.reduce((s, q) => s + (q && q.id === I.hachimitsu ? q.n : 0), 0), c = lv(); run(200); w.setBlock(X + 2, Y, Z, B.campfire, 0); p.hp = 20; N.take(w, T()); const n2 = p.inv.reduce((s, q) => s + (q && q.id === I.hachimitsu ? q.n : 0), 0);
      return [a, nt, b, f, hp1 < 20, n1, c, p.hp, n2, !!k.game.ach.hachi, N.hive(w, X + 5, Y, Z), N.hive(w, X + 9, Y, Z)]; }}""")
    check('巣箱：花が いる・夜は たまらない・たまる・さされる・たき火で 安全・育ちの はんい', r == [0, 0, 3, 2, True, 3, 0, 20, 6, True, True, False], r)
    r = await s.ev(f"""() => {{ {PRE} const g = k.matchGrid([B.planks_oak, B.planks_oak, B.planks_oak, B.flower_yellow, I.wheat, B.flower_yellow, B.planks_oak, B.planks_oak, B.planks_oak].map(id => ({{ id, n: 1, d: 0 }})), 3); const grow = h => {{ const X = o[0] + 5, Y = o[1], Z = o[2] + 3; w.setBlock(X + 1, Y, Z, h ? B.subako : 0, 0); let n = 0; for (let i = 0; i < 300; i++) {{ w.setBlock(X, Y - 1, Z, B.farmland, 1); w.setBlock(X, Y, Z, B.carrot_crop, 0); while (w.getMeta(X, Y, Z) < 3 && n < 1e5) {{ w.randomTick(X, Y, Z, B.carrot_crop, w.getMeta(X, Y, Z)); n++; }} }} return n / 300; }}; w.setBlock(o[0] - 4, o[1], o[2] - 4, 0, 0); return [g && g.out, +grow(0).toFixed(2), +grow(1).toFixed(2)]; }}""")
    check('巣箱の レシピ・作物が 早く育つ', r[0] == 787 and r[2] < r[1] * 0.8, r)
    # 出てくる場所
    r = await s.ev(f"() => {{ const P = {K}.ANIMAL_POOL, b = {K}.BIOME; return [P[b.FOREST].includes('neko'), P[b.MOUNTAIN].includes('yagi'), P[b.SNOW].includes('pengin')]; }}"); check('出てくる場所', r == [True] * 3, r)
    # しばらく 動かして 値が こわれないか
    await s.ev(f"() => {{ {PRE} for (const t of ['neko', 'yagi', 'pengin']) for (let i = 0; i < 3; i++) k.spawnMob(t, o[0] + i, o[1], o[2]); }}"); await s.wait(4000)
    r = await s.ev(f"() => {K}.ents.filter(e => ['neko', 'yagi', 'pengin'].includes(e.type)).every(e => isFinite(e.x + e.y + e.z + e.yaw + e.headPitch))"); check('動いて 値が こわれない', r)
    err = [l for l in s.logs if 'error' in l.lower() and 'favicon' not in l]; check('エラーなし', not err, err[:3])
    await s.close(); print('ALL OK' if ok_all else 'SOME NG')
asyncio.run(main())
