// ===== ブロック =====
const T = {}; const TD = [];
function tile(k, o) { const id = TD.length; T[k] = id; TD.push(Object.assign({ k, id, solid: true, hp: 100, tier: 0, snd: 'stone', drop: k, nat: false, glow: null, op: .67 }, o)); }
tile('air', { solid: false, drop: null, op: .915 });
tile('dirt', { n: '土', hp: 50, snd: 'dirt', nat: true, col: ['#2a1a16', '#452a1f', '#5f3b28', '#7a4f33', '#976743', '#b58458'] });
tile('grass', { n: '草の土', hp: 50, snd: 'dirt', drop: 'dirt', nat: true, col: ['#2a1a16', '#452a1f', '#5f3b28', '#7a4f33', '#976743', '#b58458'], gr: ['#1c4a2a', '#2c6e34', '#46943c', '#6fb948', '#a6d95e'] });
tile('fgrass', { n: '森の土', hp: 50, snd: 'dirt', drop: 'dirt', nat: true, col: ['#241816', '#3c261f', '#533527', '#6b4631', '#85593e', '#a07450'], gr: ['#12382f', '#1c5638', '#2c7842', '#4a9a4a', '#7cbd58'] });
tile('mgrass', { n: 'もみじの土', hp: 50, snd: 'dirt', drop: 'dirt', nat: true, col: ['#2b1717', '#47261f', '#623527', '#7d4831', '#9b603f', '#b97d53'], gr: ['#5a2318', '#93391d', '#c65a24', '#e58a34', '#f6bf5b'] });
tile('stone', { n: '石', hp: 100, nat: true, col: ['#1f2130', '#343848', '#4b5061', '#646a7b', '#828898', '#a5aab6'] });
tile('sand', { n: '砂', hp: 38, snd: 'sand', nat: true, fall: true, col: ['#7a5633', '#a87c48', '#cda05f', '#e2bd7b', '#f0d59a', '#fae9bd'] });
tile('sandstone', { n: '砂岩', hp: 95, nat: true, col: ['#4f2f22', '#75492f', '#99663e', '#b98452', '#d3a56c', '#e8c78e'] });
tile('snow', { n: '雪', hp: 36, snd: 'snow', nat: true, col: ['#5d7fa8', '#86a7c8', '#adc8e0', '#cfe1ef', '#e8f2f9', '#ffffff'] });
tile('ice', { n: '氷', hp: 80, snd: 'glass', nat: true, slip: true, op: .74, col: ['#2b5a91', '#3f7fb7', '#5ea5d3', '#86c6e6', '#b4e2f3', '#e6f9ff'] });
tile('clay', { n: 'ねんど', hp: 56, snd: 'dirt', nat: true, col: ['#4a2320', '#6e352c', '#92493a', '#b0614b', '#c97d63', '#dfa083'] });
tile('moss', { n: 'ひかりごけの石', hp: 100, nat: true, drop: 'stone', glow: [.05, .2, .19], col: ['#1b2030', '#2d3447', '#424a5f', '#59637a', '#747f95', '#959fb2'], gr: ['#0b4a55', '#0f7d80', '#1fb3a4', '#5ce0c0', '#c4ffe6'] });
tile('ash', { n: '灰岩', hp: 120, tier: 1, nat: true, col: ['#1a1218', '#2b1e26', '#3f2c34', '#543b41', '#6c4e51', '#896866'] });
tile('obsidian', { n: '黒ガラス石', hp: 190, tier: 2, nat: true, snd: 'glass', col: ['#0d0a18', '#1b1530', '#2d234b', '#44366c', '#665493', '#9c8cc8'] });
tile('coal', { n: '石炭', hp: 90, nat: true, ore: ['#0f0f15', '#1d1e27', '#30323e', '#565a69'], base: 'stone' });
tile('copper', { n: '銅の鉱石', hp: 110, nat: true, ore: ['#5e2716', '#a34d24', '#dd7f3e', '#ffc07f'], base: 'stone' });
tile('iron', { n: '鉄の鉱石', hp: 140, tier: 1, nat: true, ore: ['#59403a', '#9a7564', '#d2b09b', '#fbe9da'], base: 'stone' });
tile('gold', { n: '金の鉱石', hp: 160, tier: 2, nat: true, ore: ['#7a4a10', '#c98a1a', '#f7cc3c', '#fff6ae'], base: 'stone' });
tile('hiiro', { n: 'ヒイロの鉱石', hp: 230, tier: 3, nat: true, glow: [.42, .13, .06], ore: ['#7a0f1c', '#d42a26', '#ff6d32', '#ffd98a'], base: 'ash' });
tile('crystal', { n: '水晶', hp: 90, nat: true, snd: 'glass', glow: [.17, .13, .42], col: ['#2c2068', '#4b3aa2', '#7261d8', '#9f93f4', '#cfc8ff', '#ffffff'] });
tile('wood', { n: '木の板', hp: 60, snd: 'wood', col: ['#38200f', '#5a3619', '#7d4f26', '#9d6a36', '#bb864a', '#d6a566'] });
tile('brick', { n: '石れんが', hp: 110, col: ['#232634', '#3c4152', '#565c6e', '#727889', '#9197a5', '#b4b9c4'] });
tile('rbrick', { n: '赤れんが', hp: 110, col: ['#3a1a19', '#642b25', '#8c4034', '#aa5744', '#c4755c', '#de9b7e'] });
tile('glass', { n: 'ガラス', hp: 30, snd: 'glass', op: .9, col: ['#5fa1b5', '#8bc7d6', '#b8e4ec', '#d9f4f7', '#f0fcfd', '#ffffff'] });
tile('platform', { n: '足場', hp: 30, snd: 'wood', solid: false, plat: true, op: .9, col: ['#38200f', '#5a3619', '#7d4f26', '#9d6a36', '#bb864a', '#d6a566'] });
tile('ruin', { n: '古いれんが', hp: 130, nat: false, col: ['#191f2b', '#273445', '#38495a', '#4d6170', '#698087', '#90a6a3'] });
tile('cloud', { n: '雲', hp: 30, snd: 'snow', soft: true, op: .8, col: ['#8fa9cf', '#b0c6e2', '#cfdef0', '#e5eef8', '#f5f9fd', '#ffffff'] });
tile('web', { n: 'くもの巣', hp: 20, snd: 'leaf', solid: false, web: true, drop: 'silk', op: .88, col: ['#8a93a0', '#aab2bd', '#c8ced6', '#dfe3e8', '#f0f2f5', '#ffffff'] });
tile('rope', { n: 'ロープ', hp: 15, snd: 'wood', solid: false, rope: true, op: .915, col: ['#4c3416', '#7a5626', '#a67c3c', '#c9a158', '#e2c27c', '#f4dfa4'] });
tile('bedrock', { n: '底の岩', hp: 1e9, tier: 99, drop: null, col: ['#08070c', '#110f18', '#1b1825', '#272334', '#353044', '#474057'] });
const isSolid = id => TD[id].solid;
// ===== 壁 =====
const W = {}; const WD = [];
function wall(k, o) { const id = WD.length; W[k] = id; WD.push(Object.assign({ k, id }, o)); }
wall('none', {});
wall('dirt', { n: '土の壁', nat: 1, from: 'dirt' }); wall('stone', { n: '岩の壁', nat: 1, from: 'stone' }); wall('sandstone', { n: '砂岩の壁', nat: 1, from: 'sandstone' });
wall('ice', { n: '氷の壁', nat: 1, from: 'ice' }); wall('moss', { n: 'こけの壁', nat: 1, from: 'moss' }); wall('ash', { n: '灰の壁', nat: 1, from: 'ash' }); wall('ruin', { n: '古い壁', nat: 1, from: 'ruin' });
wall('wood', { n: '木の壁', from: 'wood', item: 'wood_wall' }); wall('brick', { n: '石れんがの壁', from: 'brick', item: 'brick_wall' }); wall('rbrick', { n: '赤れんがの壁', from: 'rbrick', item: 'rbrick_wall' }); wall('glass', { n: 'ガラスの壁', from: 'glass', item: 'glass_wall', op: 1 });
// ===== 置き物（家具など） =====
const OD = {
  torch: { n: 'たいまつ', w: 1, h: 1, light: [2.05, 1.42, .78], attach: 1, snd: 'wood', drop: 'torch' },
  itorch: { n: 'こおりのたいまつ', w: 1, h: 1, light: [.95, 1.6, 2.05], attach: 1, snd: 'wood', drop: 'itorch' },
  campfire: { n: 'たき火', w: 3, h: 2, light: [2.1, 1.45, .75], snd: 'wood', drop: 'campfire' },
  lamp: { n: '石どうろう', w: 1, h: 2, light: [2.0, 1.65, 1.15], snd: 'stone', drop: 'lamp' },
  bench: { n: '作業台', w: 2, h: 1, snd: 'wood', drop: 'bench', top: 1, station: 'bench' },
  furnace: { n: 'かまど', w: 3, h: 2, light: [.85, .5, .22], snd: 'stone', drop: 'furnace', station: 'furnace' },
  anvil: { n: 'かなとこ', w: 2, h: 1, snd: 'metal', drop: 'anvil', top: 1, station: 'anvil' },
  door: { n: 'とびら', w: 1, h: 3, snd: 'wood', drop: 'door' },
  chest: { n: '宝箱', w: 2, h: 2, snd: 'wood', drop: 'chest' },
  bed: { n: 'ベッド', w: 4, h: 2, snd: 'wood', drop: 'bed' },
  table: { n: 'テーブル', w: 3, h: 2, snd: 'wood', drop: 'table', top: 1 },
  chair: { n: 'いす', w: 1, h: 2, snd: 'wood', drop: 'chair' },
  shelf: { n: '本だな', w: 2, h: 3, snd: 'wood', drop: 'shelf' },
  pot: { n: 'つぼ', w: 1, h: 1, snd: 'pot', nat: 1 },
  life: { n: 'いのちの実', w: 2, h: 2, light: [.75, .16, .24], snd: 'glass', nat: 1 },
  bigshroom: { n: 'おおひかりだけ', w: 3, h: 4, light: [.16, .62, .6], snd: 'leaf', nat: 1 },
  altar: { n: '大灯籠', w: 5, h: 7, light: [.5, .4, .28], fixed: 1 },
};
// ===== 持ち物 =====
const I = {};
const it = (k, n, kind, o) => { I[k] = Object.assign({ k, n, kind, max: kind === 'pick' || kind === 'axe' || kind === 'hammer' || kind === 'sword' || kind === 'bow' || kind === 'armor' || kind === 'acc' || kind === 'hook' ? 1 : 999, d: '' }, o); };
for (const t of TD) if (t.id && !['air', 'grass', 'fgrass', 'mgrass', 'moss', 'web', 'bedrock'].includes(t.k)) it(t.k, t.n, 'block', { tile: t.id });
Object.assign(I.dirt, { d: 'まずは これで 足場づくり。' }); I.coal.d = 'たいまつの もと。かまどの 火にもなる。'; I.crystal.d = '暗い所で 光る。矢や お守りの 材料。'; I.sand.d = '下が あくと 落ちる。かまどで ガラスに。'; I.clay.d = 'かまどで 赤れんがに。';
I.platform.d = '下から 上へ すりぬけられる。↓で おりる。'; I.rope.d = '↑↓で のぼりおり できる。'; I.stone.d = 'かまどや 石れんがの 材料。'; I.cloud.d = '落ちても 痛くない。'; I.obsidian.d = '水と 溶岩が ふれると できる。'; I.ice.d = 'よく すべる。'; I.snow.d = '雪原の 雪。れんがに まぜて 使える。'; I.ruin.d = '遺跡の れんが。かたくて じょうぶ。'; I.ash.d = '地の底の 岩。'; I.sandstone.d = '砂漠の 下の 岩。';
for (const w of WD) if (w.item) it(w.item, w.n, 'wall', { wall: w.id, d: '部屋の うしろに はると 敵が わかない。' });
for (const k of ['torch', 'itorch', 'campfire', 'lamp', 'bench', 'furnace', 'anvil', 'door', 'chest', 'bed', 'table', 'chair', 'shelf']) it(k, OD[k].n, 'obj', { obj: k, max: 99 });
Object.assign(I.torch, { max: 999, d: 'まわりを 照らす。暗闇を おいはらう。' }); Object.assign(I.itorch, { max: 999, d: '水の中でも 消えない 青い火。' }); I.campfire.d = '近くにいると 体力の もどりが はやい。'; I.lamp.d = 'まわりに 敵が わかなくなる。'; I.bench.d = '木の道具や 家具が 作れる。'; I.furnace.d = '鉱石を 金属の のべ棒に。'; I.anvil.d = '金属の 道具・武器・防具が 作れる。'; I.door.d = '敵は あけられない。右クリックで 開け閉め。'; I.chest.d = '物を しまえる。中身は クラフトにも 使える。'; I.bed.d = '家の中で ねると 朝になる。復活する 場所にもなる。'; I.table.d = '物を のせる 台。家の かざり。'; I.chair.d = 'ひとやすみ。'; I.shelf.d = '近くにいると 掘る力が 少し上がる（知恵）。';
// 素材
it('gel', 'ゼリー', 'mat', { d: 'スライムが 落とす。よく燃える。' }); it('fiber', '草の糸', 'mat', { d: '草を かると 手に入る。' }); it('bone', 'ほね', 'mat', { d: 'ホネ兵が 落とす。' }); it('silk', 'くもの糸', 'mat', { d: 'じょうぶな 糸。' });
it('wing', 'コウモリの羽', 'mat', { d: '軽くて 丈夫。' }); it('rag', 'ぼろ布', 'mat', { d: 'ゾンビの 服の きれはし。' }); it('star', '星のかけら', 'mat', { d: '夜空から 落ちてくる。朝になると 消える。', glow: 1 }); it('ember', '火のこ', 'mat', { d: '地の底の 敵が 落とす。', glow: 1 }); it('ecto', '霧のしずく', 'mat', { d: '霧の夜の オバケが 落とす。' });
it('herb', '月見草', 'mat', { d: '夜に だけ 花がひらく。' }); it('cactus', 'サボテン', 'mat', { d: '砂漠の 水がめ。' });
it('copper_bar', '銅の のべ棒', 'mat'); it('iron_bar', '鉄の のべ棒', 'mat'); it('gold_bar', '金の のべ棒', 'mat'); it('hiiro_bar', 'ヒイロガネ', 'mat', { d: '燃えるように 赤い 伝説の金属。', glow: 1 });
// 食べ物・薬
it('mushroom', 'きのこ', 'food', { heal: 15, max: 99, d: '体力 +15' }); it('glowcap', 'ひかりだけ', 'mat', { d: '光る きのこ。', glow: 1, max: 99 });
it('jelly', 'ゼリーだんご', 'food', { heal: 35, max: 99, d: '体力 +35' }); it('soup', 'きのこスープ', 'food', { heal: 70, max: 99, d: '体力 +70。30秒 回復が はやい。', buff: ['regen', 30] }); it('elixir', '月見の薬', 'food', { heal: 130, max: 99, d: '体力 +130' });
it('eyedrop', 'よるめ薬', 'food', { buff: ['night', 180], max: 99, d: '3分間 暗い所が 見える。' }); it('tough', 'いわはだ薬', 'food', { buff: ['tough', 180], max: 99, d: '3分間 守り +6。' }); it('digger', 'ほりほり薬', 'food', { buff: ['dig', 180], max: 99, d: '3分間 掘る速さ +30%、きらめきが 出やすい。' });
it('lifefruit', 'いのちの実', 'food', { life: 20, max: 99, d: '体力の 上限が 20 ふえる（最大 300）。', glow: 1 });
// 道具：ツルハシは 段（tier）と 速さで 個性をつける
it('pick_wood', '木のツルハシ', 'pick', { pow: 34, use: 14, tier: 0, dmg: 5, pal: 'wood', d: '土は 2回、石は 3回。' }); it('pick_copper', '銅のツルハシ', 'pick', { pow: 50, use: 13, tier: 1, dmg: 7, pal: 'copper', d: '土が 1回で くずれる。鉄が 掘れる。' }); it('pick_iron', '鉄のツルハシ', 'pick', { pow: 72, use: 14, tier: 2, dmg: 9, pal: 'iron', d: '金と 黒ガラス石が 掘れる。' });
it('pick_gold', '金のツルハシ', 'pick', { pow: 56, use: 8, tier: 3, dmg: 8, pal: 'gold', spark: .22, d: 'とても速く、きらめきが 出やすい。ヒイロが 掘れる。' }); it('pick_hiiro', 'ヒイロのツルハシ', 'pick', { pow: 125, use: 14, tier: 4, dmg: 18, pal: 'hiiro', wide: 1, glow: 1, d: 'ひとふりで まわりの 3マスを まとめて くだく。' });
it('axe_wood', '木のオノ', 'axe', { pow: 20, use: 22, dmg: 7, pal: 'wood' }); it('axe_copper', '銅のオノ', 'axe', { pow: 34, use: 21, dmg: 10, pal: 'copper' }); it('axe_iron', '鉄のオノ', 'axe', { pow: 50, use: 21, dmg: 15, kb: 6, pal: 'iron' }); it('axe_hiiro', 'ヒイロのオノ', 'axe', { pow: 120, use: 18, dmg: 30, kb: 7, pal: 'hiiro', glow: 1 });
it('hammer', '木づち', 'hammer', { pow: 50, use: 16, dmg: 8, kb: 7, pal: 'wood', d: 'うしろの 壁を はがす。敵を よく ふきとばす。' });
// 剣：それぞれ ちがう クセ
it('sword_wood', '木の剣', 'sword', { dmg: 9, use: 21, kb: 4.5, len: 30, pal: 'wood' }); it('sword_copper', '銅の短剣', 'sword', { dmg: 9, use: 11, kb: 2.2, len: 25, pal: 'copper', shape: 'dagger', d: '短いが とても 速い。' }); it('sword_iron', '鉄の大剣', 'sword', { dmg: 26, use: 33, kb: 9, len: 46, pal: 'iron', shape: 'great', d: '遅いが 長くて 重い。まとめて ふきとばす。' });
it('sword_gold', '金の剣', 'sword', { dmg: 19, use: 19, kb: 4.5, len: 36, pal: 'gold', loot: 1, d: '倒した敵の コインが 2倍。' }); it('sword_ice', '氷の剣', 'sword', { dmg: 17, use: 24, kb: 4, len: 36, pal: 'ice', shoot: 'icebolt', glow: 1, d: 'ふるたびに 氷のつぶてが とぶ。' }); it('sword_bone', 'ほねこん棒', 'sword', { dmg: 21, use: 25, kb: 11, len: 34, pal: 'bone', shape: 'club', d: 'ふきとばす力が いちばん強い。' });
it('sword_hiiro', 'ヒイロの剣', 'sword', { dmg: 40, use: 21, kb: 6, len: 44, pal: 'hiiro', shoot: 'wave', fire: 1, glow: 1, d: '炎の やいばが とぶ。敵を 燃やす。' });
it('bow_wood', '木の弓', 'bow', { dmg: 7, use: 27, spd: 9, pal: 'wood' }); it('bow_copper', '銅の弓', 'bow', { dmg: 7, use: 15, spd: 9.5, pal: 'copper', d: 'はやうち。' }); it('bow_iron', '鉄の強弓', 'bow', { dmg: 22, use: 40, spd: 14, pierce: 3, pal: 'iron', d: '3体まで つらぬく。' }); it('bow_silk', 'くも糸の弓', 'bow', { dmg: 9, use: 24, spd: 10, multi: 3, pal: 'silk', d: '3本 いっしょに とぶ。' }); it('bow_hiiro', 'ヒイロの弓', 'bow', { dmg: 26, use: 20, spd: 14, pal: 'hiiro', fire: 1, burst: 1, glow: 1, d: '当たると はじける 炎の矢。' });
it('arrow', '木の矢', 'ammo', { dmg: 5, proj: 'arrow' }); it('arrow_fire', '火の矢', 'ammo', { dmg: 8, proj: 'arrow_fire', d: '敵を 燃やし、あたりを 照らす。' }); it('arrow_crystal', '水晶の矢', 'ammo', { dmg: 10, proj: 'arrow_crystal', d: '当たると かけらが 飛びちる。' });
it('bomb', 'ほりばくだん', 'throw', { proj: 'bomb', use: 26, max: 99, d: 'まわりの 岩を いっきに くだく。自分も 痛い。' });
it('hook', 'かぎづめロープ', 'hook', { d: '持っていれば Q で 発射。壁に ひっかけて とんでいく。' });
// 防具：そろえると 効果
const SETS = { wood: { n: '木の よろい', d: '体力の もどりが はやい' }, copper: { n: '銅の よろい', d: '掘る速さ +15%' }, iron: { n: '鉄の よろい', d: 'ふきとばされない・守り +3' }, gold: { n: '金の よろい', d: '足が 速い・コインが ふえる' }, bone: { n: 'ほねの よろい', d: '矢の いりょく +30%・矢が へりにくい' }, hiiro: { n: 'ヒイロの よろい', d: '溶岩と 火が きかない・攻撃 +15%' } };
const AR = { wood: [1, 1, 1], copper: [2, 3, 2], iron: [3, 5, 3], gold: [4, 5, 4], bone: [3, 4, 3], hiiro: [7, 9, 7] };
for (const s in AR) ['かぶと', 'むねあて', 'すねあて'].forEach((n, i) => it(['head', 'body', 'legs'][i] + '_' + s, { wood: '木', copper: '銅', iron: '鉄', gold: '金', bone: 'ほね', hiiro: 'ヒイロ' }[s] + 'の' + n, 'armor', { slot: i, def: AR[s][i], set: s, pal: s }));
// お守り
it('acc_cloud', '雲の びん', 'acc', { d: '空中で もう1回 ジャンプできる。' }); it('acc_boots', 'はや足の くつ', 'acc', { d: '走りつづけると どんどん 速くなる。' }); it('acc_feather', '羽の お守り', 'acc', { d: '落ちても 痛くない。ジャンプ中 ゆっくり おちる。' }); it('acc_lantern', '腰あかり', 'acc', { d: '歩くと まわりが 明るい。', glow: 1 });
it('acc_glove', '石工の 手ぶくろ', 'acc', { d: '掘る速さ +25%、とどく きょり +2。' }); it('acc_magnet', 'じしゃくの 輪', 'acc', { d: '落とし物を 遠くから すいよせる。' }); it('acc_heart', '命の 首かざり', 'acc', { d: '体力の もどりが はやい。ピンチで 1度だけ ふみとどまる（3分ごと）。' }); it('acc_fang', '夜の きば', 'acc', { d: '夜と 暗闇で 攻撃 +25%。' });
// よびだす物・火だね
it('call_slime', 'あまい 大ゼリー', 'use', { call: 'king', max: 20, d: '昼の 地上で 使うと、ヌシスライムが やってくる。' }); it('call_moth', 'おとり灯', 'use', { call: 'moth', max: 20, d: '夜の 地上で 使うと、ヨルガが やってくる。' }); it('call_worm', 'ひびきの 鈴', 'use', { call: 'worm', max: 20, d: '地の底で 鳴らすと、ソコナシが 目をさます。' });
it('flame1', '森の 火だね', 'quest', { max: 1, glow: 1, d: '大灯籠に ともそう。' }); it('flame2', '月の 火だね', 'quest', { max: 1, glow: 1, d: '大灯籠に ともそう。' }); it('flame3', '地の 火だね', 'quest', { max: 1, glow: 1, d: '大灯籠に ともそう。' });
it('recall', '帰りの 笛', 'use', { recall: 1, max: 1, d: '何度でも 使える。拠点へ もどる。' });
// ===== 作れる物 =====
const RECIPES = [];
const rc = (st, out, n, ing) => RECIPES.push({ st, k: out, n, ing });
rc(null, 'torch', 4, { wood: 1, gel: 1 }); rc(null, 'torch', 6, { wood: 1, coal: 1 }); rc(null, 'bench', 1, { wood: 10 }); rc(null, 'platform', 2, { wood: 1 }); rc(null, 'wood_wall', 4, { wood: 1 }); rc(null, 'campfire', 1, { wood: 10, torch: 3 }); rc(null, 'rope', 4, { fiber: 2 }); rc(null, 'jelly', 1, { gel: 3, mushroom: 1 });
rc('bench', 'arrow', 15, { wood: 1, stone: 1 }); rc('bench', 'sword_wood', 1, { wood: 7 }); rc('bench', 'bow_wood', 1, { wood: 10, fiber: 4 }); rc('bench', 'pick_wood', 1, { wood: 8 }); rc('bench', 'axe_wood', 1, { wood: 8 }); rc('bench', 'hammer', 1, { wood: 8, stone: 5 });
rc('bench', 'door', 1, { wood: 6 }); rc('bench', 'chest', 1, { wood: 8, copper_bar: 1 }); rc('bench', 'furnace', 1, { stone: 20, wood: 4, torch: 3 }); rc('bench', 'bed', 1, { wood: 15, rag: 5 }); rc('bench', 'bed', 1, { wood: 15, silk: 6 }); rc('bench', 'bed', 1, { wood: 15, fiber: 20 });
rc('bench', 'table', 1, { wood: 8 }); rc('bench', 'chair', 1, { wood: 4 }); rc('bench', 'shelf', 1, { wood: 20, rag: 4 }); rc('bench', 'head_wood', 1, { wood: 15 }); rc('bench', 'body_wood', 1, { wood: 22 }); rc('bench', 'legs_wood', 1, { wood: 18 });
rc('bench', 'brick', 2, { stone: 2 }); rc('bench', 'brick_wall', 4, { brick: 1 }); rc('bench', 'rbrick_wall', 4, { rbrick: 1 }); rc('bench', 'glass_wall', 4, { glass: 1 }); rc('bench', 'itorch', 6, { torch: 6, ice: 1 }); rc('bench', 'lamp', 1, { stone: 12, star: 1, torch: 1 });
rc('bench', 'arrow_fire', 15, { arrow: 15, gel: 2 }); rc('bench', 'arrow_crystal', 20, { arrow: 20, crystal: 1 }); rc('bench', 'soup', 1, { mushroom: 3, clay: 1, herb: 1 }); rc('bench', 'eyedrop', 1, { herb: 1, glowcap: 2 }); rc('bench', 'tough', 1, { cactus: 3, ash: 3 }); rc('bench', 'digger', 1, { cactus: 2, glowcap: 1, star: 1 }); rc('bench', 'elixir', 2, { herb: 2, crystal: 1, ecto: 1 });
rc('bench', 'bow_silk', 1, { wood: 20, silk: 14, bone: 5 }); rc('bench', 'sword_bone', 1, { bone: 22, silk: 4 }); rc('bench', 'head_bone', 1, { bone: 12, silk: 3 }); rc('bench', 'body_bone', 1, { bone: 18, silk: 5 }); rc('bench', 'legs_bone', 1, { bone: 14, silk: 4 });
rc('bench', 'call_slime', 1, { gel: 25, mushroom: 3, herb: 1 });
rc('furnace', 'copper_bar', 1, { copper: 3 }); rc('furnace', 'iron_bar', 1, { iron: 3 }); rc('furnace', 'gold_bar', 1, { gold: 4 }); rc('furnace', 'hiiro_bar', 1, { hiiro: 3, obsidian: 1 }); rc('furnace', 'glass', 1, { sand: 2 }); rc('furnace', 'rbrick', 2, { clay: 1, dirt: 2 }); rc('furnace', 'brick', 6, { sandstone: 3, snow: 3 }); rc('furnace', 'ruin', 4, { ash: 2, stone: 2 }); rc('furnace', 'coal', 1, { wood: 4 });
rc('bench', 'anvil', 1, { copper_bar: 5, stone: 5 });
rc('anvil', 'pick_copper', 1, { copper_bar: 8, wood: 4 }); rc('anvil', 'axe_copper', 1, { copper_bar: 6, wood: 4 }); rc('anvil', 'sword_copper', 1, { copper_bar: 6 }); rc('anvil', 'bow_copper', 1, { copper_bar: 6, fiber: 6 }); rc('anvil', 'head_copper', 1, { copper_bar: 7 }); rc('anvil', 'body_copper', 1, { copper_bar: 11 }); rc('anvil', 'legs_copper', 1, { copper_bar: 9 });
rc('anvil', 'hook', 1, { iron_bar: 3, rope: 20, bone: 3 }); rc('anvil', 'hook', 1, { copper_bar: 8, rope: 30, wing: 2 });
rc('anvil', 'pick_iron', 1, { iron_bar: 9, wood: 4 }); rc('anvil', 'axe_iron', 1, { iron_bar: 7, wood: 4 }); rc('anvil', 'sword_iron', 1, { iron_bar: 10 }); rc('anvil', 'bow_iron', 1, { iron_bar: 8, silk: 4 }); rc('anvil', 'head_iron', 1, { iron_bar: 9 }); rc('anvil', 'body_iron', 1, { iron_bar: 14 }); rc('anvil', 'legs_iron', 1, { iron_bar: 11 });
rc('anvil', 'bomb', 3, { iron: 1, coal: 3, gel: 2 }); rc('anvil', 'recall', 1, { gold_bar: 2, star: 3 });
rc('anvil', 'pick_gold', 1, { gold_bar: 10, crystal: 3 }); rc('anvil', 'sword_gold', 1, { gold_bar: 9 }); rc('anvil', 'head_gold', 1, { gold_bar: 9 }); rc('anvil', 'body_gold', 1, { gold_bar: 14 }); rc('anvil', 'legs_gold', 1, { gold_bar: 11 });
rc('anvil', 'acc_lantern', 1, { copper_bar: 4, glass: 4, glowcap: 3 }); rc('anvil', 'acc_magnet', 1, { iron_bar: 8, crystal: 4 }); rc('anvil', 'acc_feather', 1, { wing: 10, cloud: 5, gold_bar: 2 }); rc('anvil', 'acc_fang', 1, { ecto: 8, gold_bar: 4 });
rc('anvil', 'call_moth', 1, { gold_bar: 3, star: 3, herb: 3 }); rc('anvil', 'call_worm', 1, { hiiro_bar: 4, ember: 6, crystal: 4 });
rc('anvil', 'pick_hiiro', 1, { hiiro_bar: 12, ember: 4 }); rc('anvil', 'axe_hiiro', 1, { hiiro_bar: 9, ember: 3 }); rc('anvil', 'sword_hiiro', 1, { hiiro_bar: 12, ember: 8 }); rc('anvil', 'bow_hiiro', 1, { hiiro_bar: 10, ember: 6, silk: 8 }); rc('anvil', 'head_hiiro', 1, { hiiro_bar: 10 }); rc('anvil', 'body_hiiro', 1, { hiiro_bar: 15 }); rc('anvil', 'legs_hiiro', 1, { hiiro_bar: 12 });
// 売り値（商人が 買う）。書いていない物は 1
const PRICE = { wood: 1, stone: 1, dirt: 0, gel: 2, fiber: 1, bone: 5, silk: 4, wing: 6, rag: 4, star: 20, ember: 14, ecto: 14, herb: 8, cactus: 3, copper: 4, iron: 7, gold: 14, hiiro: 26, crystal: 12, copper_bar: 13, iron_bar: 22, gold_bar: 58, hiiro_bar: 85, coal: 3, mushroom: 4, glowcap: 7, sand: 1, clay: 2, obsidian: 8, ash: 1, ice: 1, snow: 1, sandstone: 1, cloud: 3, ruin: 3 };
