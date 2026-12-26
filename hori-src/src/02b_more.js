// ===== 足した物（番号が 変わると 昔の世界が 化けるので、ブロックと 壁は かならず 最後に 足す） =====
// --- 置き物 ---
Object.assign(OD, {
  warp: { n: 'みちしるべ灯', w: 2, h: 3, light: [.9, 1.55, 1.9], snd: 'stone', drop: 'warp' },
});
// 調べられる物：ボタンの ことば（関数なら 時と場合で 変わる）
const ACT = { door: o => o.open ? 'しめる' : 'あける', chest: 'あける', bed: () => S.night ? 'ねる' : '休む', bench: 'つくる', furnace: 'つくる', anvil: 'つくる', altar: o => o.off ? '火を ともす' : 'しらべる', life: 'つみとる', bigshroom: 'つみとる', warp: 'わたる' };
it('warp', OD.warp.n, 'obj', { obj: 'warp', max: 99, d: '青い火の 道しるべ。置いた所どうしと 大灯籠の あいだを 一瞬で わたれる。', glow: 1 });
rc('bench', 'warp', 1, { brick: 8, crystal: 1, star: 1 });
// ===== 釣り =====
// 色：しずむ深さの ちがう ウキは いらない。竿は 3本だけ、それぞれ はっきり ちがう
it('rod_wood', '木の つりざお', 'rod', { max: 1, use: 18, spd: 1, pal: 'wood', d: '水へ むけて ふる。ウキが 大きく しずんだら もう1度 おす。' });
it('rod_iron', 'はがねの つりざお', 'rod', { max: 1, use: 18, spd: 1.8, pal: 'iron', d: '魚が かかるのが とても はやい。' });
it('rod_hiiro', 'ヒイロの つりざお', 'rod', { max: 1, use: 18, spd: 1.2, big: 1, lava: 1, pal: 'hiiro', glow: 1, d: '大物が かかりやすい。溶岩でも つれる。' });
// 魚：[名前, 小, 大(cm), 出やすさ, 値, 体の色, 腹の色, 形, 条件(c), 説明]
const FISH = {
  funa: ['フナ', 8, 26, 30, 8, 'leafM2', 'bone', 0, c => c.up && c.b !== B.sea, '池なら どこにでも いる。'],
  ayu: ['アユ', 12, 28, 16, 14, 'green', 'white', 1, c => c.up && !c.nt && (c.b === B.forest || c.b === B.meadow), '昼の 森と 草原。すばやい。'],
  koi: ['ニシキゴイ', 30, 85, 7, 40, 'red', 'white', 0, c => c.up && (c.b === B.meadow || c.b === B.maple), '草原と もみじの丘の 池の 主役。'],
  namazu: ['ナマズ', 30, 95, 12, 24, 'dark', 'bone', 2, c => c.up && c.b !== B.sea && (c.nt || c.rain), '夜か 雨の日に うごきだす。'],
  momiji: ['モミジウオ', 14, 36, 18, 20, 'leafM', 'gold', 0, c => c.up && c.b === B.maple, 'もみじの丘だけに いる。'],
  sabote: ['サボテンダイ', 20, 46, 20, 26, 'cactus', 'bone', 3, c => c.up && c.b === B.desert, '砂漠の 池の とげとげ。'],
  waka: ['こおりワカサギ', 5, 15, 26, 12, 'ice', 'white', 1, c => c.b === B.snow, '雪の山の つめたい 水に。'],
  iwashi: ['イワシ', 10, 24, 30, 8, 'blue', 'white', 1, c => c.up && c.b === B.sea, '海辺に むれで いる。'],
  tai: ['マダイ', 25, 75, 13, 36, 'red', 'copper', 0, c => c.up && c.b === B.sea, '海の めでたい魚。'],
  maguro: ['クロマグロ', 90, 240, 3, 160, 'blue', 'stone', 1, c => c.up && c.b === B.sea, '海の 大物。引きが つよい。'],
  hikari: ['ひかりメダカ', 2, 6, 24, 18, 'teal', 'silk', 1, c => !c.up && !c.lava, '地下の 水に。暗闇で 光る。'],
  unagi: ['ヤミウナギ', 40, 110, 14, 34, 'purple', 'dark', 4, c => !c.up && !c.lava, '地下の 水の そこに ひそむ。'],
  suisho: ['スイショウウオ', 20, 52, 6, 80, 'purple', 'ice', 3, c => c.y > 230 && !c.lava, '地下 深くの 水に。うろこが 水晶。'],
  tsukimi: ['ツキミウオ', 20, 64, 5, 90, 'silk', 'gold', 3, c => c.up && c.nt && (c.ev === 'star' || c.ev === 'full'), '満月か 星ふる夜だけ 水面に くる。'],
  yogan: ['ヨウガンギョ', 30, 82, 30, 75, 'hiiro', 'dark', 3, c => c.lava, '溶岩を およぐ。ヒイロの つりざおで。'],
  nushi: ['池の ヌシ', 120, 210, .8, 260, 'leaf0', 'gold', 2, c => c.up, 'どの水にも 1ぴき。めったに 会えない。'],
};
for (const k in FISH) { const f = FISH[k]; it(k, f[0], 'mat', { fish: 1, max: 99, d: f[9], glow: ['hikari', 'suisho', 'yogan', 'tsukimi'].includes(k) ? 1 : 0 }); PRICE[k] = f[4]; }
it('fish', '魚（どれでも）', 'mat', { d: '', hid: 1 });
const GROUP = { fish: ['funa', 'iwashi', 'waka', 'ayu', 'momiji', 'namazu', 'hikari', 'sabote', 'tai', 'koi', 'unagi'] };
// ===== 料理：たき火か かまどで =====
const food = (k, n, heal, b, d) => it(k, n, 'food', { heal, max: 99, d: '体力 +' + heal + '。' + d, buff: b });
food('yaki', '焼き魚', 45, null, 'こんがり。'); food('nabe', '魚ときのこの なべ', 100, ['regen', 60], '1分 回復が はやい。'); food('kaba', 'ウナギの かばやき', 80, ['atk', 240], '4分 攻撃 +15%。'); food('sashi', '海の さしみ盛り', 70, ['swift', 240], '4分 足が 速い。');
food('kanro', 'もみじの 甘露煮', 60, ['luck', 240], '4分 落とし物が ふえ、大物が つれやすい。'); food('yakig', 'ヨウガンギョの 丸焼き', 90, ['heat', 180], '3分 火と 溶岩が きかない。'); food('suip', '水晶の すまし汁', 80, ['night', 300], '5分 暗い所が 見える。');
OD.campfire.station = 'fire'; OD.furnace.st2 = 'fire'; const STN = { bench: '作業台', furnace: 'かまど', anvil: 'かなとこ', fire: 'たき火' }; ACT.campfire = 'りょうり';
rc('bench', 'rod_wood', 1, { wood: 10, fiber: 6 }); rc('anvil', 'rod_iron', 1, { iron_bar: 6, silk: 8 }); rc('anvil', 'rod_hiiro', 1, { hiiro_bar: 8, silk: 12, ember: 4 });
rc('fire', 'yaki', 1, { fish: 1 }); rc('fire', 'nabe', 1, { fish: 2, mushroom: 2, herb: 1 }); rc('fire', 'kaba', 1, { unagi: 1, gel: 1 }); rc('fire', 'sashi', 1, { tai: 1, iwashi: 2 }); rc('fire', 'kanro', 1, { momiji: 2, mushroom: 1 }); rc('fire', 'yakig', 1, { yogan: 1 }); rc('fire', 'suip', 1, { suisho: 1, glowcap: 2 });
for (const [k, v] of [['yaki', 14], ['nabe', 40], ['kaba', 60], ['sashi', 60], ['kanro', 50], ['yakig', 90], ['suip', 100]]) PRICE[k] = v;
// ===== 鍛える：品の 種類ごとに きたえ方を おぼえる（なくしても 作りなおせば 同じ強さ） =====
const FMAX = 6, fl = k => (P && P.forge && P.forge[k]) || 0, dm = d => d.dmg * (1 + .1 * fl(d.k)), pw = d => d.pow * (1 + .07 * fl(d.k));
const canForge = k => ['pick', 'axe', 'sword', 'bow', 'armor', 'spear', 'boom', 'staff'].includes(I[k].kind);
// ===== 火だねで 目ざめる 鉱石（かならず この順。番号が 保存に 入る） =====
tile('moonrock', { n: '月の石', hp: 120, nat: true, col: ['#2f3350', '#4d5376', '#717a9f', '#9aa4c4', '#c5cde2', '#eef2fb'] });
tile('midori', { n: 'みどりがね', hp: 150, tier: 2, nat: true, glow: [.05, .26, .1], ore: ['#0c4a34', '#1f9a5c', '#5fe08a', '#d8ffd0'], base: 'stone' });
tile('tsuki', { n: '月長石', hp: 190, tier: 3, nat: true, glow: [.2, .26, .42], ore: ['#3b4a8a', '#7f9be6', '#c3d8ff', '#ffffff'], base: 'moonrock' });
tile('hoshi', { n: '星がね', hp: 260, tier: 3, nat: true, glow: [.55, .4, .1], ore: ['#8a4a08', '#f0a818', '#ffe45a', '#fffbd8'], base: 'obsidian' });
for (const k of ['moonrock', 'midori', 'tsuki', 'hoshi']) it(k, TD[T[k]].n, 'block', { tile: T[k] });
const ORE3 = ['midori', 'tsuki', 'hoshi']; it('midori_bar', 'みどりがねの のべ棒', 'mat', { d: '森の火で 目ざめた 金属。生きている。' }); it('tsuki_bar', '月長石の のべ棒', 'mat', { d: '羽のように 軽い。' }); it('hoshi_bar', '星がねの のべ棒', 'mat', { d: '落ちてきた 星の しん。いちばん 硬い。', glow: 1 });
rc('furnace', 'midori_bar', 1, { midori: 3 }); rc('furnace', 'tsuki_bar', 1, { tsuki: 3 }); rc('furnace', 'hoshi_bar', 1, { hoshi: 3, star: 1 });
Object.assign(PRICE, { moonrock: 2, midori: 10, tsuki: 22, hoshi: 34, midori_bar: 32, tsuki_bar: 70, hoshi_bar: 120 });
// --- 槍：ねらった方向へ つく。穂先だけで 当てると 1.5倍 ---
it('spear_copper', '銅の槍', 'spear', { dmg: 13, use: 26, kb: 5, len: 58, pal: 'copper', d: 'ねらった方向へ つく。穂先だけで 当てると 1.5倍。' }); it('spear_midori', '根の槍', 'spear', { dmg: 24, use: 24, kb: 6, len: 72, pal: 'midori', leech: 2, glow: 1, d: 'いちばん 長い。当てるたび 体力 +2。穂先で 1.5倍。' });
// --- ブーメラン：行きと 帰りで 2回 当たる。もどるまで 投げられない ---
it('boom_wood', '木の ブーメラン', 'boom', { dmg: 9, use: 14, spd: 8, out: 20, pal: 'wood', d: '行きと 帰りで 2回 当たる。弾は いらない。' }); it('boom_tsuki', '三日月', 'boom', { dmg: 30, use: 12, spd: 12, out: 26, num: 2, pal: 'tsuki', glow: 1, d: '2まいまで いちどに とぶ。' });
// --- 灯の杖：まわりが 明るいほど 速く うてる（このゲームの しん） ---
it('staff_crystal', '水晶の 灯杖', 'staff', { dmg: 15, use: 36, spd: 7, pal: 'purple', glow: 1, d: '光の玉が 敵を おう。まわりが 明るいほど 速く うてる。' }); it('staff_hoshi', '星の 灯杖', 'staff', { dmg: 30, use: 34, spd: 8, num: 2, pal: 'hoshi', glow: 1, d: '玉が 2つ。まわりが 明るいほど 速く うてる。' });
it('sword_midori', '根の剣', 'sword', { dmg: 32, use: 19, kb: 4, len: 38, pal: 'midori', leech: 1, glow: 1, d: '当てるたび 体力 +1。' }); it('sword_hoshi', '星くだき', 'sword', { dmg: 58, use: 27, kb: 8, len: 50, pal: 'hoshi', shape: 'great', starfall: 1, glow: 1, d: 'ふるたびに ねらった所へ 星が ふる。' });
it('bow_tsuki', '月の弓', 'bow', { dmg: 24, use: 22, spd: 13, pal: 'tsuki', ghost: 1, glow: 1, d: '矢が 壁を すりぬける。' });
it('pick_hoshi', '星がねの ツルハシ', 'pick', { pow: 170, use: 9, tier: 5, dmg: 24, pal: 'hoshi', wide: 1, spark: .16, glow: 1, d: 'いちばん 速く、3マスを まとめて くだく。きらめきも 出やすい。' });
Object.assign(SETS, { midori: { n: 'みどりがねの よろい', d: '敵を たおすと 体力 +6' }, tsuki: { n: '月長石の よろい', d: '空中で もう1回 ジャンプ・ゆっくり おちる' }, hoshi: { n: '星がねの よろい', d: '攻撃 +25%・当てると 星が ふってくる' } });
{ const D = { midori: [4, 6, 5], tsuki: [6, 7, 6], hoshi: [9, 11, 9] }, N = { midori: 'みどりがね', tsuki: '月長石', hoshi: '星がね' }; Object.assign(AR, D); for (const s in D) { ['かぶと', 'むねあて', 'すねあて'].forEach((n, i) => { const k = ['head', 'body', 'legs'][i] + '_' + s; it(k, N[s] + 'の' + n, 'armor', { slot: i, def: D[s][i], set: s, pal: s }); rc('anvil', k, 1, { [s + '_bar']: [8, 14, 10][i] }); }); } }
rc('anvil', 'spear_copper', 1, { copper_bar: 6, wood: 8 }); rc('bench', 'boom_wood', 1, { wood: 14, fiber: 4 }); rc('anvil', 'staff_crystal', 1, { crystal: 8, wood: 10, star: 2 });
rc('anvil', 'spear_midori', 1, { midori_bar: 10, wood: 10 }); rc('anvil', 'sword_midori', 1, { midori_bar: 9, herb: 3 }); rc('anvil', 'boom_tsuki', 1, { tsuki_bar: 9, star: 3 }); rc('anvil', 'bow_tsuki', 1, { tsuki_bar: 10, silk: 10 });
rc('anvil', 'sword_hoshi', 1, { hoshi_bar: 14, star: 6 }); rc('anvil', 'staff_hoshi', 1, { hoshi_bar: 10, crystal: 10, tsuki_bar: 4 }); rc('anvil', 'pick_hoshi', 1, { hoshi_bar: 14, tsuki_bar: 4 });
it('call_yomi', '夜の 心臓', 'use', { call: 'yomi', max: 20, d: '夜、大灯籠の 近くで 使うと、夜の主が めざめる。', glow: 1 }); rc('anvil', 'call_yomi', 1, { midori_bar: 3, tsuki_bar: 3, hoshi_bar: 3, ecto: 5 });
it('acc_dawn', '夜明けの 首かざり', 'acc', { d: '自分が 灯に なる。まわりが 明るく、攻撃 +12%、体力の もどりも はやい。', glow: 1 });
// ===== くずれた灯台（中身は 11e_tower.js） =====
tile('lbrick', { n: '灯台の れんが', hp: 230, tier: 3, nat: false, col: ['#1b1920', '#322c37', '#4b424b', '#685a5f', '#8a7977', '#b4a297'] }); wall('lbrick', { n: '灯台の 壁', nat: 1, from: 'lbrick' });
it('lbrick', TD[T.lbrick].n, 'block', { tile: T.lbrick, d: '灯台を つくっていた れんが。とても 硬い。' }); PRICE.lbrick = 3;
Object.assign(OD, {
  brazier: { n: '火台', w: 2, h: 2, light: [2.1, 1.4, .7], snd: 'metal', fixed: 1 }, gate: { n: '鉄の 門', w: 1, h: 3, snd: 'metal', fixed: 1, solid: 1 }, dart: { n: '石の 顔', w: 1, h: 1, snd: 'stone', fixed: 1, solid: 1 }, spikes: { n: 'とげ', w: 1, h: 1, snd: 'metal', fixed: 1 },
  lchest: { n: 'カギの かかった箱', w: 2, h: 2, snd: 'wood', fixed: 1 }, beacon: { n: '灯台の 大火', w: 4, h: 3, light: [2.2, 1.7, 1], snd: 'metal', fixed: 1 },
});
Object.assign(ACT, { brazier: 'ともす', lchest: 'あける', beacon: o => o.off ? 'ともす' : 'わたる' });
it('tkey', '灯台の カギ', 'mat', { max: 99, d: 'くずれた灯台の、カギの かかった箱が あく。', glow: 1 }); it('tanebi', '灯台の 種火', 'quest', { max: 1, d: '灯台の てっぺんの 大火に ともそう。', glow: 1 });
it('hook_tou', 'くさりの かぎづめ', 'hook', { max: 1, d: 'ふつうの かぎづめより ずっと 遠くへ、速く とどく。' }); it('staff_lamp', 'ともしび杖', 'staff', { dmg: 14, use: 20, spd: 9, proj: 'lampb', pal: 'gold', glow: 1, d: '灯の玉を うつ。当たった 壁に くっついて 45秒 まわりを 照らす（8つまで）。' });
it('acc_hiuchi', '火打ち石の 指輪', 'acc', { d: '攻撃が ときどき 敵を もやす。' }); it('acc_tate', '灯守の しるし', 'acc', { d: '明るい所に いるあいだ 守り +9。', glow: 1 }); it('sword_mori', '灯守の 大槌', 'sword', { dmg: 36, use: 38, kb: 10, len: 46, pal: 'copper', shape: 'maul', quake: 1, d: 'おもい。地面に 立って ふると、左右へ 地ひびきが 走る。' });
// ===== 建材（かならず 最後に 足す） =====
{ const BL = [['kawara', '青がわら', 'stone', ['#16263a', '#24405c', '#365c7e', '#4d7ba0', '#739fc0', '#a8c9de'], { clay: 2 }, 'furnace'], ['plaster', 'しっくい', 'stone', ['#8d8578', '#b3ab9b', '#cfc8b8', '#e3ddcf', '#f0ece1', '#fffdf6'], { sand: 1, clay: 1 }, 'bench'], ['wara', 'わらぶき', 'leaf', ['#4a3413', '#74531d', '#9c752b', '#c0983e', '#dcb95c', '#f3dc8e'], { fiber: 2 }, 'bench'], ['shoji', '障子', 'wood', ['#5b3a20', '#a08c70', '#d8ccb0', '#ede4cd', '#f8f2e2', '#fffdf4'], { wood: 1, fiber: 1 }, 'bench']];
  for (const [k, n, snd, col, ing, st] of BL) { tile(k, { n, hp: 70, snd, col, op: k === 'shoji' ? .86 : .67 }); wall(k, { n: n + 'の 壁', from: k, item: k + '_wall' }); it(k, n, 'block', { tile: T[k], d: { kawara: '屋根に にあう 青い かわら。', plaster: '白くて 明るい 壁。', wara: 'あたたかい わらの 屋根。', shoji: '明かりを やわらかく とおす。' }[k] }); it(k + '_wall', n + 'の 壁', 'wall', { wall: W[k], d: '部屋の うしろに はると 敵が わかない。' }); rc(st, k, 4, ing); rc('bench', k + '_wall', 4, { [k]: 1 }); } }
// ===== 海の 品（11i_sea.js） =====
tile('funaita', { n: '船板', hp: 120, snd: 'wood', nat: 1, col: ['#1c1714', '#30261f', '#47382c', '#5f4c3a', '#7b654d', '#9c8566'] }); wall('funaita', { n: '船板の 壁', nat: 1, from: 'funaita' });
it('funaita', '船板', 'block', { tile: T.funaita, d: '海の 底で 眠っていた 船の 板。' }); PRICE.funaita = 2;
it('shinju', '真珠', 'mat', { max: 99, glow: 1, d: '大貝の 口が 大きく あいている あいだに とる。高く 売れる。' }); PRICE.shinju = 45; it('akashi', 'ちかいの あかし', 'mat', { max: 99, glow: 1, d: '灯のちかいを たてて ボスを たおすと もらえる。ちかいの 数だけ ふえる。' });
it('acc_era', '人魚の うろこ', 'acc', { d: '水の中で 息が つづく。およぐのも 速い。', glow: 1 }); it('acc_shinju', '真珠の 首かざり', 'acc', { d: '身かわしが すぐに また つかえる。', glow: 1 }); it('acc_kage', 'かげろうの おび', 'acc', { d: '見切ると 体力 +6。つぎの 一撃が 2.6倍に なる。' }); it('acc_chikai', 'ちかいの 灯', 'acc', { d: 'たてている 灯のちかい 1つに つき、攻撃 +6%・守り +2。', glow: 1 });
it('boom_ikari', '船長の いかり', 'boom', { dmg: 40, use: 20, spd: 10, out: 17, pal: 'iron', kb: 8, d: 'ずしりと 重い。近くまでしか とばないが、いちばん 痛い ブーメラン。' });
rc('anvil', 'acc_shinju', 1, { shinju: 4, silk: 4 }); rc('anvil', 'acc_chikai', 1, { akashi: 8, gold_bar: 4 }); rc('anvil', 'lifefruit', 1, { akashi: 4 });
