# うつし箱・アルバム・えの がく・自分で えがく絵
import asyncio, sys
from lib import Sess
ok_all = True
def check(n, c, x=''):
    global ok_all; ok_all &= bool(c); print(('OK  ' if c else 'NG  ') + n, x)
async def main():
    s = await Sess().start(1280, 720); await s.ev("() => { window.__kk.settings.viewDist = 6; }"); await s.new_world('9753', mode=0, diff=0)
    J = lambda js: s.ev("() => { const k = window.__kk, w = k.world, p = k.player, g = k.game, B = k.B, I = k.I, A = k.PIC, ui = k.ui, o = window.__o, $ = (i) => document.getElementById(i); " + js + " }")
    async def poll(js, n=100):
        for _ in range(n):
            r = await J(js)
            if r: return r
            await s.wait(100)
        return r
    if len(sys.argv) > 1: await J("k.gfxSet(2); return 1;")
    await s.wait(4000); r = await J("k.WX.force = 0; w.time = 3000; g.rules.day = true; window.__o = [Math.floor(p.x), Math.floor(p.y), Math.floor(p.z)]; p.inv[0] = { id: I.utsushi, n: 1, d: 0 }; p.sel = 0; p.invDirty = true; return [k.MOB_USED, k.RECIPES.some(r => r.out === I.utsushi), k.RECIPES.some(r => r.out === B.e_waku)];"); check('生き物の絵は 上の半分に おさまる・レシピ', r[0] < 500 and r[1] and r[2], r)
    await J("p.yaw = 0.6; p.pitch = -0.05; p.use(w); return 1;"); r = await poll("return p.album.length;"); await s.wait(400); await s.shot('pic_pop')
    r = await J("const q = p.album[0]; return [p.album.length, q.d.length, A.ok(q.d), q.n, !!g.ach.shashin];"); check('写真が とれる', r[0] == 1 and 1500 < r[1] < 15000 and r[2] and r[4], r)
    r = await s.ev("async () => { const im = new Image(); im.src = window.__kk.player.album[0].d; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, 128, 128).data; const S = new Set(); for (let i = 0; i < d.length; i += 4) S.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4)); return [im.width, S.size]; }"); check('まっ黒でなく けしきが うつっている', r[0] == 128 and r[1] > 25, r)
    # がくを かべに
    await J("const [x, y, z] = o; for (let a = -4; a <= 5; a++) for (let c = -1; c <= 4; c++) { for (let b = -7; b <= 3; b++) w.setBlock(x + a, y + c, z + b, c < 0 ? B.planks_oak : 0, 0); w.setBlock(x + a, y + c, z - 6, B.planks_birch, 0); } return 1;")
    m = await J("const [x, y, z] = o; p.x = x + .5; p.z = z - 1.5; p.y = y + .01; p.vy = 0; p.yaw = 0; p.pitch = 0; p.inv[1] = { id: B.e_waku, n: 3, d: 0 }; p.sel = 1; w.setBlock(x, y + 1, z - 5, 0, 0); return 1;"); await s.wait(500)
    r = await J("const t = p.target; p.use(w); const [x, y, z] = o; return [t && [t.x - x, t.y - y, t.z - z], w.getBlock(x, y + 1, z - 5) === B.e_waku, w.getMeta(x, y + 1, z - 5), ui.screen, (w.getEnt(x, y + 1, z - 5) || {}).t];"); check('かべに つけると えらぶ画面', r[1] and r[3] == 'pic' and r[4] == 'pic', r)
    meta = r[2]; await s.wait(200); await s.pg.click('#picGrid button'); await s.wait(200); r = await J("const e = w.getEnt(o[0], o[1] + 1, o[2] - 5); return [e.d === p.album[0].d, e.s];"); check('えらぶと 入る', r == [True, 1], r); await s.shot('pic_album')
    # 自分で えがく
    await s.pg.click('#picNew'); b = await s.pg.locator('#picCv').bounding_box(); c = lambda i, j: (b['x'] + b['width'] * (i + .5) / 16, b['y'] + b['height'] * (j + .5) / 16)
    await s.pg.click('#picPal button:nth-child(16)'); await s.pg.click('[data-k=fill]'); await s.pg.mouse.click(*c(3, 3)); await s.pg.click('[data-k=pen]'); await s.pg.click('#picPal button:nth-child(12)'); await s.pg.mouse.move(*c(2, 12)); await s.pg.mouse.down(); await s.pg.mouse.move(*c(8, 3), steps=5); await s.pg.mouse.move(*c(13, 12), steps=5); await s.pg.mouse.move(*c(2, 12), steps=5); await s.pg.mouse.up()
    r = await J("const n = A.px.filter(q => q === 11).length, m = A.px.filter(q => q === 15).length; return [n, m, n + m];"); check('ぬりつぶし・線', r[0] > 20 and r[2] == 256, r); await s.shot('pic_draw')
    await s.pg.mouse.click(*c(0, 0)); r0 = await J("return A.px[0];"); await s.pg.click('[data-k=undo]'); r = await J("return A.px[0];"); check('もどす', [r0, r] == [11, 15], [r0, r])
    await s.pg.click('#picOk'); await s.wait(200); r = await J("const e = w.getEnt(o[0], o[1] + 1, o[2] - 5); return [p.album.length, e.d === p.album[1].d, e.d.length];"); check('できた絵が アルバムと がくに 入る', r[0] == 2 and r[1], r)
    await s.pg.click('#picSizes [data-s="2"]'); await s.pg.keyboard.press('Escape'); await s.wait(200); r = await J("return [ui.screen || null, w.getEnt(o[0], o[1] + 1, o[2] - 5).s];"); check('大きさ・Escで とじる', r == [None, 2], r)
    await J(f"const [x, y, z] = o; [[-3, 1, 0], [-1, 1, 1], [3, 3, 0]].forEach(([a, s, i]) => {{ w.setBlock(x + a, y + 1, z - 5, B.e_waku, {meta}); w.setEnt(x + a, y + 1, z - 5, {{ t: 'pic', d: p.album[i].d, s }}); }}); p.sel = 8; return 1;"); await s.wait(1200); await s.shot('pic_wall')
    r = await J("return [A.map.size, [...A.map.values()].every(q => q.ready)];"); check('4まいの絵が 出ている', r[0] == 4 and r[1], r)
    await J("const [x, y, z] = o; p.z = z - 3.2; p.x = x - 2.2; return 1;"); await s.wait(500); await s.shot('pic_near')
    # 保存・悪いデータ・いっぱい
    r = await J("const q = JSON.parse(JSON.stringify(p.serialize())); q.album.push({ d: 'javascript:alert(1)', n: 'x' }); const c = p.album.length; const L = A.load(q.album); return [c, L.length, L[1].n, A.load(undefined).length];"); check('保存できる・おかしな物は 読まない・昔の保存も 読める', r == [2, 2, '自分の 絵', 0], r)
    r = await J("while (p.album.length < 16) p.album.push(p.album[0]); A.at = 0; p.sel = 0; p.sneaking = false; A.shoot(); return [A.want, ui.screen];"); check('いっぱいの時は とらずに アルバムを ひらく', r == [False, 'pic'], r); await s.wait(200)
    await s.pg.click('#picGrid button:nth-child(3)'); await s.pg.click('#picDel'); a = await J("return p.album.length;"); await s.pg.click('#picDel'); b2 = await J("return p.album.length;"); check('2回おすと すてる', [a, b2] == [16, 15], [a, b2]); await s.pg.click('#picClose')
    r = await J("const [x, y, z] = o; const n0 = k.ents.filter(e => e.kind === 'item').length; w.breakNatural(x, y + 1, z - 5); return [w.getEnt(x, y + 1, z - 5) || null, k.ents.filter(e => e.kind === 'item' && e.id === B.e_waku).length];"); check('こわすと がくが もどる', r == [None, 1], r)
    e = [l for l in s.logs if 'rror' in l.lower()]; check('エラーなし', not e, e[:3]); await s.close(); print('ALL OK' if ok_all else 'SOME NG'); raise SystemExit(0 if ok_all else 1)
asyncio.run(main())
