// シマモノ・建物・道具を ならべて 撮る： node test/gallery.js 出力先 [sp back b i p]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); const root = path.join(__dirname, '..'), out = process.argv[2];
const src = ['00_util.js', '01_data.js', '02_geo.js', '03_models.js', '05_world.js', '05b_bmodels.js'].map(f => fs.readFileSync(root + '/src/' + f, 'utf8')).join('\n');
const gal = () => { const rd = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); rd.setSize(1600, 1000); document.body.append(rd.domElement);
  window.shot = (kind) => { const sc = new THREE.Scene(); sc.background = new THREE.Color('#bfe0ea'); sc.add(new THREE.HemisphereLight(0xd8ecff, 0xa3946c, 1.55)); const s = new THREE.DirectionalLight(0xfff2d8, 2.5); s.position.set(4, 8, 6); sc.add(s);
    let L = [], cols = 9, sp = 2.3; const B = f => () => { const b = new Builder(); f(b); return b; };
    if (kind === 'sp' || kind === 'back') L = [...SPL.map(k => [MODEL[k], 1]), [MODEL.motsure, 1], [() => heroModel({ hair: '#4a2f2a', coat: '#2f5f9f' }), 1]];
    if (kind === 'b') { L = Object.keys(BLD).map(k => [B(BM[k]), .42]); cols = 8; } if (kind === 'i') { L = Object.keys(ITEMS).map(k => [B(ITEM_M[k]), 1.1]); cols = 10; sp = 1.6; }
    if (kind === 'p') L = [...Object.keys(PROP).map(k => [B(PROP[k].m), .5]), ...Object.keys(WEAP).flatMap(k => [0, 3, 5].map(t => [() => weaponModel(k, t), 1]))];
    const rows = Math.ceil(L.length / cols); L.forEach((e, i) => { const m = new Model(e[0]()).inst(); m.g.position.set((i % cols - (cols - 1) / 2) * sp, -(Math.floor(i / cols) - (rows - 1) / 2) * sp, 0); m.g.scale.setScalar(e[1]); m.g.rotation.y = kind === 'back' ? 2.6 : kind === 'i' ? .3 : .55; m.g.rotation.x = .12; sc.add(m.g); });
    const w = Math.max(cols * sp * .53, rows * sp * .53 * 1.6), h = w / 1.6; const c = new THREE.OrthographicCamera(-w, w, h + .55, -h + .55, .1, 60); c.position.set(0, 0, 20); rd.render(sc, c); }; };
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const pg = await b.newPage({ viewport: { width: 1600, height: 1000 } }); pg.on('pageerror', e => console.log('ERR', e.stack)); pg.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 400)));
  await pg.setContent('<body style="margin:0"></body>'); await pg.addScriptTag({ path: root + '/../three.min.js' }); await pg.addScriptTag({ content: src + ';(' + gal + ')()' });
  for (const k of process.argv.slice(3).length ? process.argv.slice(3) : ['sp', 'back', 'b', 'i', 'p']) { await pg.evaluate(k => shot(k), k); await pg.screenshot({ path: `${out}/g_${k}.png` }); } await b.close(); })();
