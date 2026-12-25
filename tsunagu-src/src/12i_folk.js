// ===== 島の人：島ごとに 1人。頼みごとを 4つずつ。つりや 洞や 天気を つなぐ 役 =====
// rq の 種類：give わたす／show 仲間に いる／els その 属性を n種／fish その島の 大きさzの 魚／fishn 魚 n種／cave 洞 n階／duel 手あわせの ★／wx その 天気に 話す／night 夜に 話す
const FOLK = [
  { n: 'キヌ', end: 'おかえり。綱の ゆるみは ないかい。', who: 'kinu', w: '綱ない', dye: ['あかね', '#7d2c22'], coat: '#7d2c22', sc: .95, by: 'bench', hi: 'あんた、綱を 引けるのかい。', rq: [
    { give: 'fiber', c: 12, t: '草せんいを 12 おくれ。かわりに いい 綱を なって やるよ。', y: 'ほら、できた。手に なじむだろう。', rw: { rope1: 12 } },
    { show: 'kokedori', t: '背中に 花の さく 鳥が いるって？ つれて きて おくれ。', y: 'ああ、いい においだ。長生きは するもんだね。', rw: { omelet: 3, knot: 4 } },
    { fish: 0, z: 0, t: 'この 岸の 魚が 食べたいねえ。つった 話だけでも いいよ。', y: 'ホソヒモかい！ 子どもの ころ よく つったよ。', rw: { yakizakana: 3, thread: 10 } },
    { wx: 'rain', t: '綱は 雨の 日に なうと よく しまる。雨が ふったら また おいで。', y: 'よく 来た。これが 雨の 日の 綱と、あかねの 染め粉だ。', rw: { rope2: 10 } }] },
  { n: 'スギ', end: 'おう。森は きょうも 静かだ。おまえの おかげだな。', who: 'sugi', w: '木こり', dye: ['まつば', '#2c4a2f'], coat: '#2c4a2f', sc: 1.05, by: 'chopyard', hi: '木の 声が 聞こえるか？ おれは 聞こえん。', rq: [
    { give: 'wood', c: 40, t: '腰を やっちまった。木材 40、たのめるか。', y: 'たすかった！ 礼だ、とっといて くれ。', rw: { iron: 6, coal: 6 } },
    { show: 'fukurowa', t: '夜に なくと、眠くて 仕事に ならん。あの 丸い 鳥の 顔を 見せろ。', y: '……かわいいじゃ ないか。ゆるす。', rw: { cake: 2, fur: 8 } },
    { show: 'nenrin', t: 'ネンリンの 年輪で、この 森の 年が わかるんだ。つれて きて くれ。', y: '三百と 七つ。おれの じいさんの じいさんより 上だ。', rw: { g_leaf: 6, knot: 6 } },
    { duel: 1, t: '石の 前で ヌシと 手あわせ できるそうだな。しばりを 1つ つけて 勝って みせろ。', y: '見て いたぞ。まつばの 染め粉を やろう。森の 色だ。', rw: { echo: 12 } }] },
  { n: 'ナツメ', end: 'いらっしゃい！ きょうは ちゃんと 水が あるよ。', who: 'natsume', w: '水売り', dye: ['やまぶき', '#a5761f'], coat: '#a5761f', sc: .98, by: 'tent', hat: 'kasa', hi: 'お水、いかが？ ……売り切れ だけど。', rq: [
    { give: 'g_water', c: 4, t: '井戸が かれちゃった。水の石を 4つ、わけて。', y: 'わいた、わいた！ はい、これは お礼。', rw: { glass: 8, med: 4 } },
    { show: 'tsubodako', t: 'つぼに 入った タコが いるの。水を 入れる つぼに ちょうど いいと 思わない？', y: 'だめ？ ……だめかあ。見せて くれて ありがとう。', rw: { rope3: 5, knot: 6 } },
    { cave: 5, t: '洞の 5階で 水の 音が するんだって。たしかめて きて くれる？', y: 'ほんとに 流れてるんだ。商売の たねに なりそう。', rw: { echo: 14 } },
    { wx: 'sand', t: '砂あらしの 中で 光る 物が あるの。その 日に また 来て。', y: '見えた？ あれ、わたしの 染め粉。飛んでっちゃう 前に あげる。', rw: { star: 1, steel: 4 } }] },
  { n: 'ユキワ', end: '湯が わいて います。ゆっくり して いって ください。', who: 'yukiwa', w: '湯もり', dye: ['ゆき', '#c4cbd0'], coat: '#6f8797', sc: .92, by: 'pot', hi: '火の そばへ どうぞ。話は それからです。', rq: [
    { give: 'fur', c: 15, t: '夜が ひえます。毛皮を 15 いただけますか。', y: 'これで 春まで 眠れます。', rw: { crystal: 5, stew: 3 } },
    { els: 'ice', c: 3, t: '氷の シマモノを 3種 そばに 置くと、湯が ちょうど よく なるのです。', y: 'ああ、いい 湯かげん。あなたも どうぞ。', rw: { g_ice: 8, med: 6 } },
    { fish: 3, z: 2, t: 'この 海の いちばん 大きな 影。あれは 何なのでしょう。', y: 'そんなに 大きいのですか。もう 泳げませんね。', rw: { ushio: 3, echo: 16 } },
    { wx: 'snow', t: '吹雪の 日だけ お見せできる 物が あります。', y: '雪で 糸を さらすと、この 白に なるのです。お持ちください。', rw: { rope3: 10, knot: 10 } }] },
  { n: 'テツ', end: '来たか。……まあ、すわれ。', who: 'tetsu', w: 'かじ屋', dye: ['すみ', '#1f1f21'], coat: '#3a2a26', sc: 1.08, by: 'furnace', hi: 'うるさい。いま 打ってる。……よし、何だ。', rq: [
    { give: 'steel', c: 10, t: 'はがねが 足りん。10 持って こい。', y: 'いい 目だ。まぜ物が ない。', rw: { crystal: 8, g_fire: 6 } },
    { show: 'haganeko', t: '鉄を 食う ネコが いる。うちの 釘が 減るわけを 知りたい。', y: 'こいつか。……釘くらい くれて やる。', rw: { steel: 10, knot: 8 } },
    { cave: 15, t: '洞の 15階の 石は、たたくと 鐘の ように 鳴るそうだ。聞いて こい。', y: 'おまえの 足音まで 変わった。いい 顔だ。', rw: { echo: 30 } },
    { duel: 8, t: '手あわせの ★を 8つ。口より 腕で 語れ。', y: '文句なしだ。すみの 染め粉を 持って いけ。', rw: { star: 4, steel: 10 } }] },
  { n: 'ホシミ', end: 'あなたの 星は、このごろ よく 光ります。', who: 'hoshimi', w: '星よみ', dye: ['ふじ', '#5b4a78'], coat: '#5b4a78', sc: .96, by: 'lantern', hi: 'ここから 見ると、島は みんな 1本の 綱の 上に あります。', rq: [
    { night: 1, t: '昼の 星は はずかしがりやです。夜に また 来て ください。', y: 'ほら、あの 星。あなたの 島の 真上です。', rw: { star: 3 } },
    { show: 'kumokujira', t: '雲を 泳ぐ クジラの 歌を、もう 一度 聞きたい。', y: '……ありがとう。むかしと 同じ 歌でした。', rw: { g_water: 10, cake: 4 } },
    { fishn: 12, t: '海にも 星が あります。魚を 12種、数えて みて ください。', y: '12の 星座が そろいました。', rw: { echo: 40 } },
    { cave: 25, t: '洞の 25階では、下にも 空が 見えると いいます。', y: 'やはり、空は つながって いるのですね。これは ふじの 染め粉です。', rw: { star: 8, rope4: 8 } }] }
];
const DYE0 = ['あい', '#1c2a3e'];
const Folk = {
  list: [], cur: 0, done: null,
  step(i) { return (Game.s.folk || {})[i] || 0; }, rq(i) { return FOLK[i].rq[this.step(i)]; }, full() { let n = 0; for (let i = 0; i < 6; i++) if (this.step(i) >= 4) n++; return n; },
  // [いま, ひつよう, 絵の種類, 絵, 文字]
  prog(q) {
    const s = Game.s; if (q.give) return [Math.min(q.c, s.inv[q.give] || 0), q.c, 'it', q.give, ITEMS[q.give].n]; if (q.show) return [s.mons.some(m => m.sp === q.show) ? 1 : 0, 1, 'sp', q.show, SP[q.show].n + 'が 仲間に いる'];
    if (q.els) return [Math.min(q.c, new Set(s.mons.filter(m => SP[m.sp].el === q.els).map(m => m.sp)).size), q.c, 'sp', SPL.find(k => SP[k].el === q.els), EL[q.els].n + 'の シマモノを そろえる']; if (q.fish !== undefined) { const k = FISHL.find(k => FISH[k].isle === q.fish && FISH[k].z === q.z); return [s.fish && s.fish[k] ? 1 : 0, 1, 'fish', k, ISLES[q.fish].name + 'の ' + ['小さい', '中くらいの', '大きい'][q.z] + ' 魚影を つる']; }
    if (q.fishn) return [Math.min(q.fishn, Object.keys(s.fish || {}).length), q.fishn, 'fish', 'hosohimo', '魚の 種類']; if (q.cave) return [Math.min(q.cave, (s.cave || {}).best || 0), q.cave, 'it', 'echo', '綱の洞の 階']; if (q.duel) return [Math.min(q.duel, Duel.total()), q.duel, 'it', 'proof1', '手あわせの ★'];
    if (q.wx) return [Wx.on() && Wx.id === q.wx ? 1 : 0, 1, 'it', { rain: 'g_water', sand: 'g_earth', snow: 'g_ice' }[q.wx], WX_T[q.wx].n + 'の 日に 話す']; return [W.night > .6 ? 1 : 0, 1, 'it', 'star', '夜に 話す'];
  },
  ok(i) { const q = this.rq(i); if (!q) return false; const p = this.prog(q); return p[0] >= p[1]; },
  spot(I) { const b = I.towers[0], R = mulberry(I.d.seed * 41 + 11); let best = null, bs = -1e9; for (let i = 0; i < 240; i++) { const a = R() * TAU, q = 5 + R() * 9, x = b[0] + Math.cos(a) * q, z = b[1] + Math.sin(a) * q, y = W.lh(I, x, z); if (y < 1.8) continue; let v = -q * .05 - (Math.abs(W.lh(I, x + 2, z) - W.lh(I, x - 2, z)) + Math.abs(W.lh(I, x, z + 2) - W.lh(I, x, z - 2))) * 2; for (const n of I.nodes) { const d = Math.hypot(n.lx - x, n.lz - z); if (d < 4) v -= (4 - d) * 3; } for (const c of [...I.chests, ...I.bells]) if (Math.hypot(c[0] - x, c[1] - z) < 4) v -= 9; if (Game.mouths.some(m => dist2(m.pos.x, m.pos.z, x + I.cx, z + I.cz) < 6)) v -= 20; if (Fish.spots.some(m => dist2(m.x, m.z, x + I.cx, z + I.cz) < 4)) v -= 9; if (v > bs) { bs = v; best = [x, z]; } } return best || [b[0] + 6, b[1]]; },
  build() { for (const f of this.list) { if (f.a) { W.scene.remove(f.a.g); f.a.free(); } W.scene.remove(f.pr); if (f.bb) W.scene.remove(f.bb); } this.list = []; for (const I of W.isles) { if (!I.joined) continue; const D = FOLK[I.id], p = this.spot(I), x = p[0] + I.cx, z = p[1] + I.cz, t = I.towers[0], yaw = Math.atan2(t[0] - p[0], t[1] - p[1]), b = new Bld(3); BM[D.by](b); const m = new T.Mesh(b.geo(), MAT.bld), r = BLD[D.by].r + .75, sd = D.by === 'tent' ? 0 : 1; const bx = x - Math.sin(yaw) * r * (sd ? .75 : 1.2) + Math.cos(yaw) * r * sd * .8, bz = z - Math.cos(yaw) * r * (sd ? .75 : 1.2) - Math.sin(yaw) * r * sd * .8; m.position.set(bx, W.h(bx, bz) - .02, bz); m.rotation.y = yaw; m.castShadow = m.receiveShadow = true; W.scene.add(m); this.list.push({ i: I.id, I, pos: new T.Vector3(x, W.h(x, z), z), yaw0: yaw, yaw, pr: m, br: BLD[D.by].r * .8, a: null, ph: I.id * 1.7, wv: 0, hy: 0, bl: 2 }); } },
  hat() { const b = new Builder(); b.k('root', '#c9a660', 0, .12, 0, .33, .17, null, 28, '#a07c3e'); b.c('root', '#8a6a36', 0, .205, 0, .03, .04, .03, null, 8); const m = new T.Mesh(b.geo(), MAT.item); m.castShadow = true; return m; },
  // 体の データは 近づいた 時に 1人ずつ 読む
  want(f) { const w = FOLK[f.i].who; if (Body.f[w]) { this.body(f); return; } if (this.ld) return; this.ld = 1; Body.one(w).catch(() => { FOLK[f.i].who = 'hero'; }).then(() => { this.ld = 0; }); },
  body(f) { const D = FOLK[f.i], a = f.a = Art.hero({ coat: D.coat, who: D.who }); a.g.position.copy(f.pos); a.g.scale.setScalar(D.sc); a.g.rotation.y = f.yaw; const h = D.hat && this.hat(); if (h) { { a.g.updateMatrixWorld(true); const y = (a.b.head.getWorldPosition(new T.Vector3()).y - f.pos.y) / D.sc; h.position.set(0, a.dim.top - y - .13, -.005); h.rotation.x = -.1; } a.b.head.add(h); } a.grip(0, .3); a.grip(1, .3); W.scene.add(a.g); },
  // 頭の 上の ふきだし：ほしい 物の 絵。かなえられる 時は 黄色く はずむ
  bubble(f) { const q = this.rq(f.i), key = q ? this.step(f.i) + (this.ok(f.i) ? '!' : '') : ''; if (f.bk === key) return; f.bk = key; if (f.bb) { W.scene.remove(f.bb); f.bb.material.map.dispose(); f.bb.material.dispose(); f.bb = null; } if (!q) return; const c = document.createElement('canvas'), x = c.getContext('2d'), ok = this.ok(f.i), p = this.prog(q); c.width = 128; c.height = 148; x.fillStyle = ok ? '#f2b92c' : '#f4efe2'; x.beginPath(); x.roundRect(6, 6, 116, 112, 26); x.fill(); x.beginPath(); x.moveTo(50, 114); x.lineTo(78, 114); x.lineTo(64, 142); x.fill(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const im = new Image(); im.onload = () => { x.drawImage(im, 16, 14, 96, 96); if (ok) { x.fillStyle = '#c02a18'; x.beginPath(); x.arc(104, 24, 20, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '700 32px sans-serif'; x.textAlign = 'center'; x.fillText('!', 104, 35); } t.needsUpdate = true; }; im.src = UI.icon(p[2], p[3]); const s = f.bb = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false, toneMapped: false, fog: false })); s.renderOrder = 8; W.scene.add(s); },
  near() { for (const f of this.list) if (dist2(f.pos.x, f.pos.z, P.pos.x, P.pos.z) < 2.6) return { t: `${FOLK[f.i].n}と 話す`, f: () => this.talk(f) }; return null; },
  talk(f) { this.cur = f.i; this.done = null; f.tk = 1; P.yaw = Math.atan2(f.pos.x - P.pos.x, f.pos.z - P.pos.z); Au.play('folk', FOLK[f.i].sc); UI.show('folk'); },
  give() { const i = this.cur, q = this.rq(i), s = Game.s; if (!this.ok(i)) return; if (q.give) Game.take(q.give, q.c); s.folk = s.folk || {}; s.folk[i] = this.step(i) + 1; for (const k in q.rw) Game.give(k, q.rw[k], 1); const fin = s.folk[i] >= 4; Game.xp(30 + i * 60 + s.folk[i] * 20); if (fin) { Game.pts(2); this.wear(i + 1); } this.done = { q, fin, i }; const f = this.list.find(f => f.i === i); f.joy = 1.8; Au.play('caught'); Au.play('fan'); { const x = f.pos.x - P.pos.x, z = f.pos.z - P.pos.z, q = Math.hypot(x, z) || 1; Fx.burst(f.pos.x + x / q * 2.6, f.pos.y + 1.2, f.pos.z + z / q * 2.6, ['#ffd23d', '#fff', FOLK[i].dye[1]], 34, 5); } Quest.on('folk'); UI.redraw(); Game.save(); },
  dyes() { return [DYE0, ...FOLK.map(f => f.dye)].map((d, i) => ({ d, i, has: !i || this.step(i - 1) >= 4 })); },
  wear(i) { const L = [DYE0, ...FOLK.map(f => f.dye)]; Game.s.look = Object.assign({}, Game.s.look, { coat: L[i][1] }); for (const m of P.a.ms) if (m.userData.k === 'coat') m.material.color.set(L[i][1]); },
  // 話す 間の カメラ：相手の 顔を 右に、枠を 左に
  cam(dt) { const f = UI.open === 'folk' && this.list.find(f => f.i === this.cur); this.ck = damp(this.ck || 0, f ? 1 : 0, f ? 6 : 9, dt); if (f) this.lf = f; if (this.ck < .02 || !this.lf) return; const p = this.lf.pos, S = FOLK[this.lf.i].sc, x = P.pos.x - p.x, z = P.pos.z - p.z, q = Math.hypot(x, z) || 1, ux = x / q, uz = z / q, C = Game.cam, t = _aimv, sd = COARSE || innerWidth < 700 ? 0 : .62; t.set(p.x + ux * 1.75 + uz * .35, p.y + 1.52 * S, p.z + uz * 1.75 - ux * .35); t.y = Math.max(t.y, W.h(t.x, t.z) + .4); if (!this.dc) this.dc = new T.PerspectiveCamera(); this.dc.position.copy(t); this.dc.lookAt(p.x - uz * sd, p.y + 1.4 * S, p.z + ux * sd); C.position.lerp(t, this.ck); C.quaternion.slerp(this.dc.quaternion, this.ck); C.updateMatrixWorld(); if (this.ck > .4) P.a.g.visible = false; },
  tick(dt) {
    this.cam(dt);
    if (Cave.on || End.on) { for (const f of this.list) { if (f.a) f.a.g.visible = false; if (f.bb) f.bb.visible = false; } return; }
    for (const f of this.list) { const q = dist2(f.pos.x, f.pos.z, P.pos.x, P.pos.z); f.pr.visible = q < 130; if (q > 75) { if (f.a) f.a.g.visible = false; if (f.bb) f.bb.visible = false; continue; } if (!f.a) { this.want(f); if (!f.a) continue; } const a = f.a, b = a.b, S = FOLK[f.i].sc, talk = UI.open === 'folk' && this.cur === f.i; a.g.visible = true;
      if (q < .75 + P.r && q > .001 && !P.mount) { const m = .75 + P.r; P.pos.x = f.pos.x + (P.pos.x - f.pos.x) / q * m; P.pos.z = f.pos.z + (P.pos.z - f.pos.z) / q * m; } const pq = dist2(f.pr.position.x, f.pr.position.z, P.pos.x, P.pos.z), pm = f.br + P.r; if (pq < pm && pq > .001) { P.pos.x = f.pr.position.x + (P.pos.x - f.pr.position.x) / pq * pm; P.pos.z = f.pr.position.z + (P.pos.z - f.pr.position.z) / pq * pm; }
      f.ph += dt; const t = f.ph, to = Math.atan2(P.pos.x - f.pos.x, P.pos.z - f.pos.z), see = q < 9; f.yaw = dampAng(f.yaw, see && (talk || Math.abs(angDiff(f.yaw0, to)) > .9) ? to : f.yaw0, 3, dt); a.g.rotation.y = f.yaw; if (q < 8 && !f.hi) { f.hi = 1; f.wv = 1.9; if (!UI.open) Au.play('folk', S); if (!this.step(f.i) && !(Game.s.did['hi' + f.i])) { Game.s.did['hi' + f.i] = 1; UI.say(`${FOLK[f.i].w}の ${FOLK[f.i].n}`, '#f3e3b8'); } } if (q > 24) f.hi = 0; f.wv -= dt; f.joy = (f.joy || 0) - dt;
      const br = Math.sin(t * 1.7), sway = Math.sin(t * .55), set = (n, x, y = 0, z = 0, sp = 9) => { const o = b[n]; if (!o) return; o.rotation.x = damp(o.rotation.x, x, sp, dt); o.rotation.y = damp(o.rotation.y, y, sp, dt); o.rotation.z = damp(o.rotation.z, z, sp, dt); };
      const lk = see ? clamp(angDiff(f.yaw, to), -.8, .8) : Math.sin(t * .31) * .4, nod = talk ? Math.sin(t * 5.2) * .05 : 0; set('body', br * .008, 0, sway * .018); set('chest', br * .018, lk * .2, 0); set('head', nod + (see ? -.02 : .06), lk * .75, talk ? Math.sin(t * 1.9) * .05 : 0, 6);
      if (f.joy > 0) { set('a0', -2.8, 0, .35, 14); set('a1', -2.8, 0, -.35, 14); set('e0', -.3); set('e1', -.3); } else if (f.wv > 0) { set('a0', .02, 0, .1); set('e0', -.25); set('a1', -2.5, 0, -.45 + Math.sin(t * 11) * .22, 14); set('e1', -.55, 0, 0, 14); } else if (talk) { set('a0', -.35 + Math.sin(t * 2.3) * .16, 0, .12); set('e0', -1.15 + Math.sin(t * 2.9) * .22); set('a1', -.28 + Math.sin(t * 1.7 + 2) * .18, 0, -.12); set('e1', -1 + Math.sin(t * 2.5 + 1) * .25); } else { set('a0', .02 + br * .02, 0, .1); set('a1', .04 - br * .02, 0, -.1); set('e0', -.28); set('e1', -.32); }
      const r = b.body.userData.r; b.body.position.y = r.y + br * .004 + (f.joy > 0 ? Math.abs(Math.sin(t * 9)) * .12 : 0); f.bl -= dt; if (f.bl < -.16) f.bl = rand(1.6, 4.6); a.face(f.bl < 0 ? Math.sin(-f.bl / .16 * Math.PI) : 0, clamp(lk * .4, -.35, .35), see ? .02 : 0); b.ht && set('ht', .1 + Math.sin(t * 2.3) * .06);
      f.bt = (f.bt || 0) - dt; if (f.bt < 0) { f.bt = .6; this.bubble(f); } if (f.bb) { f.bb.visible = q < 34 && !talk && !Game.cine; const ok = f.bk.endsWith('!'), z = .62 * (1 + clamp((q - 8) / 26, 0, 1) * .9); f.bb.scale.set(z * .865, z, 1); f.bb.position.set(f.pos.x, f.pos.y + 1.98 * S + z * .5 + (ok ? Math.abs(Math.sin(t * 4)) * .13 : Math.sin(t * 1.6) * .02) + (FOLK[f.i].hat === 'kasa' ? .1 : 0), f.pos.z); } }
  }
};
SFX.folk = (a, s = 1) => { for (let i = 0; i < 3; i++) a.o(230 / (s * s) * (1 + [.0, .16, -.08][i]), .11, { at: a.ac.currentTime + i * .1, v: .1, w: 'triangle', lp: 1100 }); };
QUESTS.push({ t: '島の人の 頼みを きく', on: 'folk', n: 1, rw: { echo: 8 }, tip: '鳥居の そば、頭の 上に ふきだし' });
