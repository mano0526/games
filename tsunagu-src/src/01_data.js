// ===== データ（調整は ここの数字を いじる。速さは m/秒、時間は 秒） =====
const EL = {
  none: { n: '無', c: '#b9ad98' }, fire: { n: '火', c: '#e8502e' }, water: { n: '水', c: '#2f8fd6' }, leaf: { n: '草', c: '#5aa336' },
  bolt: { n: '雷', c: '#e8b400' }, earth: { n: '土', c: '#a0703c' }, ice: { n: '氷', c: '#63c3d9' }
};
const EL_STRONG = { fire: ['leaf', 'ice'], water: ['fire', 'earth'], leaf: ['water', 'earth'], bolt: ['water'], earth: ['bolt', 'fire'], ice: ['leaf', 'earth'], none: [] };
const elMul = (a, d) => (EL_STRONG[a] || []).includes(d) ? 1.6 : (EL_STRONG[d] || []).includes(a) ? .65 : 1;
const WORK = { chop: 'きこり', mine: '石ほり', farm: '畑しごと', water: '水やり', fire: '火おこし', bolt: '発電', hand: '手しごと', haul: 'はこび' };

const ISLES = [
  { id: 0, name: 'ソヨギ島', sub: '風の 草原', R: 80, seed: 11, lv: [1, 8], ang: 0, dist: 0, y: 0, grass: ['#7fb542', '#5f9a34'], sand: '#ead9a4', rock: '#93897a', amb: '#8fc7e8' },
  { id: 1, name: 'モリモリ島', sub: '大きな木の 森', R: 86, seed: 23, lv: [8, 16], ang: .2, dist: 190, y: 0, grass: ['#4b8a3a', '#2f6b33'], sand: '#cdbb84', rock: '#6f7566', amb: '#86bda6' },
  { id: 2, name: 'カラカラ島', sub: 'かわいた 砂の海', R: 90, seed: 37, lv: [15, 23], ang: 1.45, dist: 194, y: 0, grass: ['#e3b863', '#cf9a4a'], sand: '#f0d392', rock: '#b9754a', amb: '#f0cf94' },
  { id: 3, name: 'シンシン島', sub: '雪と 氷の山', R: 90, seed: 41, lv: [22, 31], ang: 2.75, dist: 194, y: 0, grass: ['#eef4f7', '#cfe0ea'], sand: '#d9e6ec', rock: '#7f93a6', amb: '#c5dcee' },
  { id: 4, name: 'グラグラ島', sub: '火の山', R: 90, seed: 59, lv: [30, 39], ang: 4.02, dist: 194, y: 0, grass: ['#5d4d4a', '#433739'], sand: '#6e5b52', rock: '#3a3138', amb: '#d99a7c' },
  { id: 5, name: 'ソラノ島', sub: '雲の上の 庭', R: 64, seed: 73, lv: [38, 46], ang: 5.25, dist: 176, y: 16, grass: ['#a8d98a', '#7fc7a0'], sand: '#f4f0ff', rock: '#b9a9d6', amb: '#d9d2f7' }
];

const ITEMS = {
  wood: { n: '木材', d: '木を たたくと とれる' }, stone: { n: '石', d: '岩を たたくと とれる' }, fiber: { n: '草せんい', d: '草むらから とれる。綱の もと' },
  thread: { n: '糸', d: 'イトマルや カサグモが くれる' }, fur: { n: '毛皮', d: '無タイプの シマモノから' }, ore: { n: '鉄鉱石', d: '茶色い すじの 岩から' }, coal: { n: '石炭', d: '黒い 岩から' },
  iron: { n: '鉄', d: '炉で 鉄鉱石を とかす' }, glass: { n: 'ガラス', d: '炉で 砂を とかす' }, sand: { n: '砂', d: 'カラカラ島の 砂山から' }, steel: { n: 'はがね', d: '鉄と 石炭を 炉で' }, crystal: { n: '氷晶', d: 'シンシン島の 青い 結晶' }, star: { n: '星のかけら', d: 'ソラノ島の 光る 岩' }, knot: { n: 'モツレ糸', d: '夜に 出る モツレから' },
  g_fire: { n: '火の石', d: '火の シマモノから' }, g_water: { n: '水の石', d: '水の シマモノから' }, g_leaf: { n: '草の石', d: '草の シマモノから' }, g_bolt: { n: '雷の石', d: '雷の シマモノから' }, g_earth: { n: '土の石', d: '土の シマモノから' }, g_ice: { n: '氷の石', d: '氷の シマモノから' },
  berry: { n: 'きのみ', d: '食べると 体力 +25', food: 12, hp: 25 }, wheat: { n: '小麦', d: 'パンの もと' }, veg: { n: 'やさい', d: 'シチューの もと', food: 14, hp: 20 }, egg: { n: 'たまご', d: 'コケドリが うむ' }, milk: { n: 'ミルク', d: 'ケナゴウが くれる' },
  baked: { n: 'やききのみ', d: '体力 +60', food: 26, hp: 60 }, bread: { n: 'パン', d: '体力 +90・足が 少し はやく 2分', food: 36, hp: 90, buff: ['spd', 1.15, 120] }, omelet: { n: 'オムレツ', d: '体力 +120・攻撃 1.2倍 3分', food: 45, hp: 120, buff: ['atk', 1.2, 180] },
  stew: { n: 'シチュー', d: '体力 +200・守り 1.3倍 4分', food: 70, hp: 200, buff: ['def', 1.3, 240] }, cake: { n: 'なかよしケーキ', d: 'なかよし小屋で つかう', food: 60, hp: 150 }, med: { n: 'きずぐすり', d: '自分と 相棒の 体力を 半分 回復', med: .5 },
  rope1: { n: '草の綱', d: 'ふつうの 綱', rope: 1 }, rope2: { n: '麻の綱', d: '1.5倍 じょうぶ', rope: 1.5 }, rope3: { n: 'はがねの綱', d: '2.2倍 じょうぶ', rope: 2.2 }, rope4: { n: '星の綱', d: '3.2倍 じょうぶ', rope: 3.2 },
  bigrope: { n: '大綱', d: 'まきあげ台で 島を 引きよせる' }, bell: { n: 'しまの鈴', d: '3つで つなひきの 力が あがる' },
  proof0: { n: 'ドテカブトの 角かざり', d: 'ヌシを しずめた あかし', key: 1 }, proof1: { n: 'モリカメの 年輪', d: 'ヌシを しずめた あかし', key: 1 }, proof2: { n: 'オオハサミの 殻', d: 'ヌシを しずめた あかし', key: 1 }, proof3: { n: 'ユキオロシの 毛', d: 'ヌシを しずめた あかし', key: 1 }, proof4: { n: 'フンカザンの うろこ', d: 'ヌシを しずめた あかし', key: 1 }
};
const ROPES = ['rope1', 'rope2', 'rope3', 'rope4'];

// 特性（なかよし小屋で 子どもに うけつがれる）
const TRAITS = {
  worker: { n: 'はたらきもの', d: 'しごと +30%', work: 1.3 }, craft: { n: '職人', d: 'しごと +50%・攻撃 −10%', work: 1.5, atk: .9 }, lazy: { n: 'のんびりや', d: 'しごと −20%・体力 +20%', work: .8, hp: 1.2, bad: 1 },
  strong: { n: 'ちからもち', d: '攻撃 +15%', atk: 1.15 }, fierce: { n: 'あばれんぼう', d: '攻撃 +30%・守り −15%', atk: 1.3, def: .85 }, tough: { n: 'がんじょう', d: '守り +20%', def: 1.2 }, big: { n: 'どっしり', d: '体力 +25%・足 −10%', hp: 1.25, spd: .9 },
  swift: { n: 'すばしっこい', d: '足 +20%', spd: 1.2 }, wind: { n: '風の足', d: '足 +35%・体力 −10%', spd: 1.35, hp: .9 }, small: { n: 'すこし 小さめ', d: '足 +10%・攻撃 −8%', spd: 1.1, atk: .92, bad: 1 }, light: { n: '少食', d: 'ごはん −40%', eat: .6 }, eater: { n: 'くいしんぼう', d: 'ごはん +50%・体力 +10%', eat: 1.5, hp: 1.1, bad: 1 },
  night: { n: '夜ふかし', d: '夜も はたらく', night: 1 }, cheer: { n: 'おまつり男', d: 'まわりの しごとも +10%', aura: 1.1 }, scared: { n: 'こわがり', d: '攻撃 −15%・足 +15%', atk: .85, spd: 1.15, bad: 1 }, legend: { n: '島の めぐみ', d: 'ぜんぶ +15%', hp: 1.15, atk: 1.15, def: 1.15, work: 1.15, spd: 1.05, rare: 1 }
};

// わざ：type = shot 弾 / dash 体当たり / pound まわりに どすん / breath 前に ふきつける / rain 上から 落とす / heal 回復 / buff
const SKILLS = {
  tackle: { n: 'たいあたり', type: 'dash', pow: 1, cd: 2.6 }, bite: { n: 'かみつき', type: 'melee', pow: 1, cd: 1.6 },
  yarn: { n: '糸だま', type: 'shot', pow: 1.3, cd: 9, el: 'none', n2: 3, slow: 3 }, moss: { n: 'めぶきの 歌', type: 'heal', pow: .3, cd: 24, el: 'leaf' }, scythe: { n: '葉っぱの カマ', type: 'melee', pow: 2.4, cd: 9, el: 'leaf', arc: 1, r: 4 },
  brazier: { n: '火のこ とばし', type: 'shot', pow: .9, cd: 9, el: 'fire', n2: 4, burn: 1 }, barrel: { n: 'たるの 水でっぽう', type: 'breath', pow: 2.2, cd: 10, el: 'water' }, roll: { n: 'ごろごろ アタック', type: 'dash', pow: 2.4, cd: 9, el: 'earth' }, gallop: { n: '角の つきあげ', type: 'dash', pow: 2.2, cd: 9, el: 'none' },
  spore: { n: 'ねむり ほうし', type: 'pound', pow: .8, cd: 14, el: 'leaf', sleep: 3.5, r: 5 }, spark: { n: 'ぴかぴか 放電', type: 'pound', pow: 1.9, cd: 10, el: 'bolt', r: 5, stun: .8 }, rake: { n: 'くまで ひっかき', type: 'melee', pow: 3, cd: 10, el: 'earth', arc: 1, r: 4.5 }, stare: { n: 'ぐるぐる にらみ', type: 'pound', pow: .5, cd: 13, el: 'none', r: 7, stun: 2.4 },
  logs: { n: '丸太 おとし', type: 'rain', pow: 1.4, cd: 11, el: 'leaf', n2: 3 }, umbrella: { n: 'にわか雨', type: 'rain', pow: .8, cd: 11, el: 'water', n2: 6 }, needle: { n: 'はりの あらし', type: 'shot', pow: .7, cd: 9, el: 'leaf', n2: 7, fan: 1 }, sand: { n: 'すなもぐり', type: 'dash', pow: 2.9, cd: 9, el: 'earth' }, spit: { n: '砂けむり', type: 'breath', pow: 1.8, cd: 10, el: 'earth', slow: 3 },
  frill: { n: 'えりまき いかずち', type: 'rain', pow: 1.5, cd: 10, el: 'bolt', n2: 3, stun: .6 }, ink: { n: 'つぼの 大だこ波', type: 'pound', pow: 2.4, cd: 11, el: 'water', r: 6 }, oven: { n: 'かまど ほのお', type: 'breath', pow: 2.9, cd: 10, el: 'fire', burn: 1 }, igloo: { n: 'かまくら ガード', type: 'buff', cd: 22, el: 'ice', def: 2.2, t: 8 }, icicle: { n: 'つらら とばし', type: 'shot', pow: .8, cd: 9, el: 'ice', n2: 7, fan: 1, slow: 2 },
  skate: { n: 'つるつる アタック', type: 'dash', pow: 2.7, cd: 7, el: 'ice' }, blizz: { n: 'ふぶきの 羽ばたき', type: 'breath', pow: 3, cd: 11, el: 'ice', slow: 3 }, stomp: { n: 'じひびき', type: 'pound', pow: 2.7, cd: 11, el: 'earth', r: 7 }, stove: { n: 'まんまる 火の玉', type: 'shot', pow: 3.4, cd: 10, el: 'fire', n2: 1, big: 1, burn: 1 },
  magma: { n: 'マグマ もぐり', type: 'rain', pow: 1.5, cd: 10, el: 'fire', n2: 4, burn: 1 }, claws: { n: 'はがねの つめ', type: 'melee', pow: 3.8, cd: 9, el: 'earth', arc: 1, r: 4.5 }, thunder: { n: '竜の いかずち', type: 'rain', pow: 1.7, cd: 11, el: 'bolt', n2: 5, stun: .6 }, steam: { n: 'ゆけむり', type: 'heal', pow: .45, cd: 26, el: 'water' }, soot: { n: 'すみの かぜ', type: 'shot', pow: 1, cd: 9, el: 'fire', n2: 5, fan: 1, burn: 1 },
  cloud: { n: 'おおなみ', type: 'breath', pow: 3.6, cd: 11, el: 'water' }, starfall: { n: 'ながれ星', type: 'rain', pow: 1.6, cd: 11, el: 'none', n2: 6 }, rainbow: { n: 'にじの はね', type: 'shot', pow: 1, cd: 9, el: 'leaf', n2: 9, fan: 1 }, quake: { n: 'おおつの ドーン', type: 'pound', pow: 3.2, cd: 12, el: 'earth', r: 8 }, grove: { n: '森の めぐみ', type: 'heal', pow: .5, cd: 22, el: 'leaf' }, pincer: { n: 'おおばさみ', type: 'melee', pow: 4.2, cd: 10, el: 'earth', arc: 1, r: 5 },
  futon: { n: 'ふとん むし', type: 'pound', pow: .8, cd: 13, el: 'none', sleep: 3, r: 4.5 }, andon: { n: 'きつね火', type: 'shot', pow: 1.1, cd: 9, el: 'fire', n2: 5, fan: 1, burn: 1 }, aurora: { n: 'オーロラの 帯', type: 'breath', pow: 3, cd: 10, el: 'bolt', slow: 2 }, kagari: { n: 'かがり火', type: 'rain', pow: 1.7, cd: 11, el: 'fire', n2: 6, burn: 1 },
  avalanche: { n: 'なだれ', type: 'rain', pow: 2, cd: 12, el: 'ice', n2: 6, slow: 2 }, erupt: { n: '大ふんか', type: 'rain', pow: 2.1, cd: 12, el: 'fire', n2: 7, burn: 1 }, ropes: { n: '千本の綱', type: 'rain', pow: 2.2, cd: 11, el: 'none', n2: 8, stun: .8 }
};

// シマモノ。st:[体力,攻撃,守り,足m/s]  temper: 0 おくびょう 1 おだやか 2 けんかっぱやい  rk: なかよし小屋の 組み合わせで つかう 番号
const SP = {};
const SPL = [];
function sp(id, n, el, isle, o) { SP[id] = Object.assign({ id, n, el, isle, size: 1, temper: 1, w: {}, drop: {}, no: SPL.length + 1 }, o); SPL.push(id); }
sp('itomaru', 'イトマル', 'none', 0, { st: [62, 12, 12, 4.6], temper: 0, w: { hand: 1, haul: 1 }, ranch: 'thread', sk: 'yarn', rk: 10, drop: { fiber: 2, thread: 1 }, d: '体の 糸は ほどいても 次の朝には もどる。はしを 引っぱると くるくる 回って よろこぶ。' });
sp('kokedori', 'コケドリ', 'leaf', 0, { st: [58, 12, 11, 4.4], temper: 0, w: { farm: 1 }, ranch: 'egg', sk: 'moss', rk: 60, drop: { berry: 2, g_leaf: 1 }, d: '背中の コケに 花が さくと、うれしくて 一日中 歩きまわる。' });
sp('hagama', 'ハガマ', 'leaf', 0, { st: [70, 18, 11, 6], temper: 1, w: { chop: 1, farm: 1 }, sk: 'scythe', rk: 130, drop: { fiber: 3, g_leaf: 1 }, d: 'しっぽの 葉は よく切れる。ねる時は 自分を 切らないように まるめて ねる。' });
sp('hibachiri', 'ヒバチリ', 'fire', 0, { st: [80, 16, 15, 4.2], temper: 1, w: { fire: 1, haul: 1 }, sk: 'brazier', rk: 170, drop: { g_fire: 1, coal: 1 }, d: '背中の 火ばちで いつも 何かを あぶっている。こげると しょんぼりする。' });
sp('tarukero', 'タルケロ', 'water', 0, { st: [84, 14, 18, 4], temper: 1, w: { water: 1, hand: 1 }, sk: 'barrel', rk: 150, drop: { g_water: 1, wood: 2 }, d: 'お気に入りの たるに 住んでいる。引っこしの 日は 一年で いちばんの 大仕事。' });
sp('gorota', 'ゴロタ', 'earth', 0, { st: [92, 15, 24, 3.8], temper: 1, w: { mine: 1 }, sk: 'roll', rk: 210, drop: { stone: 4, g_earth: 1 }, d: '坂道が 大すき。まるくなって ころがり、上るのを わすれて 毎日 こまっている。' });
sp('kakejika', 'カケジカ', 'none', 0, { st: [90, 17, 14, 8.6], temper: 0, w: { chop: 1, haul: 1 }, ride: 'run', rideSpd: 13, sk: 'gallop', rk: 260, size: 1.2, drop: { fur: 2 }, d: '角に 風が あたると いい音が する。気に入った 相手だけを 背中に のせる。' });
sp('kinobou', 'キノボウ', 'leaf', 1, { st: [82, 17, 15, 4.2], temper: 1, w: { farm: 2, hand: 1 }, sk: 'spore', rk: 320, drop: { g_leaf: 2, berry: 2 }, d: '雨の 前の日に かさが ひらく。森の 天気よほう。' });
sp('hotabi', 'ホタビ', 'bolt', 1, { st: [66, 21, 11, 6.2], temper: 0, w: { bolt: 1 }, night: 2, fly: 1, sk: 'spark', rk: 380, size: .85, drop: { g_bolt: 1 }, d: 'おしりの あかりで 会話する。大勢 いると とても うるさい（まぶしい）。' });
sp('kumade', 'クマデ', 'earth', 1, { st: [130, 25, 21, 6], temper: 2, w: { chop: 2, haul: 2 }, sk: 'rake', rk: 520, size: 1.45, drop: { fur: 3, g_earth: 1 }, d: '手の つめが 熊手に そっくり。落ち葉を あつめると 落ちつく。' });
sp('fukurowa', 'フクロワ', 'none', 1, { st: [84, 20, 16, 5.8], temper: 1, w: { hand: 2 }, night: 2, fly: 1, sk: 'stare', rk: 430, drop: { fur: 2, fiber: 2 }, d: '目の わっかを 数えると ねむくなる。数えきった 人は まだ いない。' });
sp('nenrin', 'ネンリン', 'leaf', 1, { st: [100, 19, 22, 4.4], temper: 1, w: { chop: 1, mine: 1 }, sk: 'logs', rk: 470, drop: { wood: 5, g_leaf: 1 }, d: '切り口の わを 見れば 年が わかる。聞くと おこる。' });
sp('kasagumo', 'カサグモ', 'water', 1, { st: [78, 21, 15, 5.2], temper: 2, w: { water: 2, hand: 1 }, ranch: 'thread', sk: 'umbrella', rk: 400, drop: { thread: 3, g_water: 1 }, d: '雨が きらいで かさを さした。いまは かさを 見せたくて 雨を まっている。' });
sp('saborou', 'サボロウ', 'leaf', 2, { st: [104, 23, 20, 4.4], temper: 1, w: { farm: 1, hand: 2 }, sk: 'needle', rk: 600, drop: { fiber: 4, g_leaf: 2 }, d: '名前と ちがって とても まじめ。だきしめると いたがられるのが なやみ。' });
sp('sunazame', 'スナザメ', 'earth', 2, { st: [112, 29, 18, 7], temper: 2, w: { mine: 2 }, sk: 'sand', rk: 720, size: 1.2, drop: { sand: 4, g_earth: 2 }, d: '砂の中を 泳ぐ。水に 入ると おぼれる。' });
sp('koburaku', 'コブラク', 'none', 2, { st: [140, 20, 22, 8], temper: 0, w: { haul: 3 }, ride: 'run', rideSpd: 15, sk: 'spit', rk: 680, size: 1.5, drop: { fur: 4 }, d: '3つ目の こぶには 何が 入っているか、本人も 知らない。' });
sp('eribiri', 'エリビリ', 'bolt', 2, { st: [92, 27, 16, 7], temper: 2, w: { bolt: 2 }, sk: 'frill', rk: 760, drop: { g_bolt: 2 }, d: 'えりまきを ひろげると びりびり する。せんたくものが よく くっつく。' });
sp('tsubodako', 'ツボダコ', 'water', 2, { st: [96, 23, 26, 4.2], temper: 1, w: { water: 2, hand: 3 }, sk: 'ink', rk: 800, drop: { g_water: 2, glass: 1 }, d: '8本の 足で 8つの しごとを する。どれかは だいたい サボっている。' });
sp('kamadori', 'カマドリ', 'fire', 2, { st: [108, 26, 23, 4.6], temper: 1, w: { fire: 2, haul: 1 }, sk: 'oven', rk: 740, size: 1.15, drop: { g_fire: 2, coal: 2 }, d: 'おなかが かまどに なっている。パンが やけると「コケ」と 鳴る。' });
sp('kamakurau', 'カマクラウ', 'ice', 3, { st: [150, 24, 34, 3.8], temper: 1, w: { mine: 2, water: 1 }, sk: 'igloo', rk: 900, size: 1.4, drop: { crystal: 2, g_ice: 2 }, d: '背中の かまくらは 中が あたたかい。冬は 小さな シマモノで 満員。' });
sp('tsuraragi', 'ツララギ', 'ice', 3, { st: [102, 32, 22, 6], temper: 2, w: { chop: 3, farm: 1 }, sk: 'icicle', rk: 860, drop: { g_ice: 2, crystal: 1 }, d: '背中の つららは 音階の 順に ならんでいる。' });
sp('kooris', 'コオリス', 'ice', 3, { st: [90, 30, 18, 9], temper: 0, w: { haul: 2, hand: 1 }, sk: 'skate', rk: 830, size: .9, drop: { g_ice: 1, fur: 2 }, d: '氷の くつで すべる。止まり方は まだ 練習中。' });
sp('yukiwashi', 'ユキワシ', 'ice', 3, { st: [122, 34, 22, 9], temper: 2, w: { haul: 2 }, fly: 1, ride: 'fly', rideSpd: 17, sk: 'blizz', rk: 1100, size: 1.6, drop: { fur: 3, g_ice: 3 }, d: '雪山の てっぺんに すむ。のせてもらえたら 島じゅうの じまんに なる。' });
sp('kenagou', 'ケナゴウ', 'none', 3, { st: [170, 24, 28, 6.6], temper: 0, w: { haul: 3 }, ranch: 'milk', ride: 'run', rideSpd: 14, sk: 'stomp', rk: 880, size: 1.6, drop: { fur: 6 }, d: '毛が 長すぎて、どちらが 前か ときどき 自分でも まちがえる。' });
sp('danroton', 'ダンロトン', 'fire', 3, { st: [136, 28, 28, 4.6], temper: 1, w: { fire: 3 }, sk: 'stove', rk: 940, size: 1.2, drop: { g_fire: 3, coal: 3 }, d: '寒い夜は みんなが まわりに 集まる。本人は 暑くて 外に 出たい。' });
sp('magumogu', 'マグモグ', 'fire', 4, { st: [128, 33, 32, 5], temper: 2, w: { mine: 3, fire: 2 }, sk: 'magma', rk: 1150, drop: { g_fire: 3, ore: 3 }, d: 'ほった 穴から 湯気が 出たら、下に マグモグが いる。' });
sp('haganeko', 'ハガネコ', 'earth', 4, { st: [124, 40, 30, 8.4], temper: 2, w: { hand: 3, chop: 3 }, sk: 'claws', rk: 1260, drop: { steel: 1, g_earth: 3 }, d: '毎晩 つめを とぐ。朝まで とぐ。近所めいわく。' });
sp('raitatsu', 'ライタツ', 'bolt', 4, { st: [118, 40, 24, 7.4], temper: 1, w: { bolt: 3 }, fly: 1, sk: 'thunder', rk: 1300, drop: { g_bolt: 4 }, d: 'まだ 子どもの 竜。大きく なるまでに 千回 くしゃみを する。' });
sp('yugeushi', 'ユゲウシ', 'water', 4, { st: [190, 30, 34, 7], temper: 0, w: { water: 3, haul: 3 }, ride: 'run', rideSpd: 16, sk: 'steam', rk: 1210, size: 1.7, drop: { g_water: 4, fur: 3 }, d: '背中に 温泉が わいている。つかると 三日は きげんが いい。' });
sp('sumikoumori', 'スミコウモリ', 'fire', 4, { st: [104, 37, 22, 8], temper: 2, w: { fire: 2, hand: 2 }, night: 2, fly: 1, sk: 'soot', rk: 1180, drop: { coal: 4, g_fire: 2 }, d: '昼は 炭に 見えるので、たまに ヒバチリに 使われている。' });
sp('kumokujira', 'クモクジラ', 'water', 5, { st: [210, 38, 36, 8], temper: 0, w: { water: 4, haul: 2 }, fly: 1, ride: 'fly', rideSpd: 20, sk: 'cloud', rk: 1420, size: 1.8, drop: { star: 2, g_water: 5 }, d: '雲を 食べて、雨を ふらせる。食べすぎると 三日 くもる。' });
sp('hoshiusagi', 'ホシウサギ', 'none', 5, { st: [130, 42, 28, 9.6], temper: 0, w: { hand: 4, farm: 2 }, sk: 'starfall', rk: 1380, drop: { star: 3, fur: 3 }, d: '耳の 星は 夜ごとに 場所を かえる。ねがいごとは 3つまで。' });
sp('nijidori', 'ニジドリ', 'leaf', 5, { st: [138, 40, 30, 7.4], temper: 2, w: { farm: 4, chop: 3 }, sk: 'rainbow', rk: 1400, size: 1.25, drop: { star: 2, g_leaf: 5 }, d: '尾羽の 色は、見た人の 心で 順番が かわる。' });
sp('dotekabuto', 'ドテカブト', 'earth', 0, { st: [230, 26, 30, 6], temper: 2, w: { mine: 3, haul: 3 }, boss: 0, sk: 'quake', rk: 1350, size: 2, ride: 'run', rideSpd: 14, drop: {}, d: 'ソヨギ島の ヌシ。背中の 土手に 花が さくと 春。' });
sp('morikame', 'モリカメ', 'leaf', 1, { st: [280, 28, 40, 5], temper: 2, w: { farm: 4, chop: 3 }, boss: 1, sk: 'grove', rk: 1450, size: 2.1, ride: 'run', rideSpd: 12, drop: {}, d: 'モリモリ島の ヌシ。背中の 木は 島で いちばん 古い。' });
sp('oohasami', 'オオハサミ', 'earth', 2, { st: [240, 38, 36, 7], temper: 2, w: { chop: 4, mine: 3 }, boss: 2, sk: 'pincer', rk: 1480, size: 2, ride: 'run', rideSpd: 16, drop: {}, d: 'カラカラ島の ヌシ。はさみの 手入れだけは かかさない。' });
sp('yukioroshi', 'ユキオロシ', 'ice', 3, { st: [320, 36, 40, 6.4], temper: 2, w: { haul: 4, water: 3 }, boss: 3, sk: 'avalanche', rk: 1510, size: 2.1, ride: 'run', rideSpd: 15, drop: {}, d: 'シンシン島の ヌシ。くしゃみで 山の 雪が ぜんぶ 落ちる。' });
sp('funkazan', 'フンカザン', 'fire', 4, { st: [310, 41, 38, 6.6], temper: 2, w: { fire: 4, mine: 4 }, boss: 4, sk: 'erupt', rk: 1540, size: 2.1, ride: 'run', rideSpd: 16, drop: {}, d: 'グラグラ島の ヌシ。頭の 火山は きげんの 目じるし。' });
sp('tsunagami', 'ツナガミ', 'none', 5, { st: [340, 50, 42, 9], temper: 2, w: { hand: 4, bolt: 4, haul: 4 }, boss: 5, fly: 1, sk: 'ropes', rk: 1600, size: 2, ride: 'fly', rideSpd: 24, drop: {}, d: '島と 島を つないでいた 綱の 神さま。からまって 自分を わすれていた。' });
// 夜にだけ 出る（番号は うしろに 足す。ならびを 変えない）
sp('futomonga', 'フトモンガ', 'none', 0, { st: [68, 13, 15, 5.4], temper: 0, w: { hand: 1, haul: 1 }, night: 2, fly: 1, ranch: 'fur', sk: 'futon', rk: 100, size: .9, drop: { fur: 2, fiber: 2 }, d: 'おなかの 皮は、ほした ふとんの においが する。つつまれた 相手は 朝まで 起きない。' });
sp('andongitsune', 'アンドンギツネ', 'fire', 2, { st: [94, 30, 17, 8.8], temper: 0, w: { fire: 2, haul: 1 }, night: 2, sk: 'andon', rk: 640, size: 1.05, drop: { g_fire: 2, fur: 2 }, d: 'しっぽの あんどんで 砂漠の 旅人を 送る。道を まちがえても 気にしない。' });
sp('oorarakko', 'オーロラッコ', 'bolt', 3, { st: [126, 31, 27, 5.4], temper: 1, w: { bolt: 3, water: 2 }, night: 2, fly: 1, sk: 'aurora', rk: 990, size: 1.15, drop: { g_bolt: 3, crystal: 1 }, d: '空に うかんで 貝を わる。背中の 光が 空に うつると、オーロラに なると いう。' });
sp('kagariga', 'カガリガ', 'fire', 5, { st: [120, 44, 26, 8.2], temper: 1, w: { fire: 4, bolt: 2 }, night: 2, fly: 1, sk: 'kagari', rk: 1390, size: 1.3, drop: { star: 2, g_fire: 4 }, d: '羽の もようは 消えない かがり火。灯りを 見ると、仲間だと 思って あいさつに 来る。' });
const NWILD = SPL.filter(k => SP[k].boss === undefined);

// 道具。lv = 作れる 自分のレベル
const WEAP = {
  staff: { n: 'まるた棒', d: '3回めが 強い。すばやい', pow: 1, spd: 1, icon: 'staff' },
  hammer: { n: '大づち', d: 'おそいが 重い。岩と モツレに 2倍。ひるませる', pow: 2.5, spd: .5, icon: 'hammer' },
  bow: { n: '弓', d: '長く おすほど 強い。遠くから', pow: 1.1, spd: .9, icon: 'bow' },
  boom: { n: 'ブーメラン', d: '行きと 帰りで 2回。もどりを 走って 受けると 次が 強い', pow: .75, spd: .8, icon: 'boom' }
};
const TIER = ['木の', '石の', '鉄の', 'はがねの', '氷晶の', '星の'];
const TIER_ATK = [13, 20, 30, 43, 58, 78];
const TIER_LV = [1, 5, 12, 20, 28, 38];
const TIER_MAT = [{ wood: 5 }, { wood: 10, stone: 15 }, { iron: 8, wood: 15 }, { steel: 8, g_earth: 5 }, { crystal: 12, steel: 8, g_ice: 4 }, { star: 15, steel: 15 }];
const CLOTH = [{ n: '草の 服', def: 12, hp: 0, lv: 2, c: { fiber: 15 } }, { n: '毛皮の 服', def: 22, hp: 30, lv: 7, c: { fur: 10, thread: 8 } }, { n: '鉄の むねあて', def: 34, hp: 60, lv: 14, c: { iron: 12, fur: 8 } }, { n: 'はがねの よろい', def: 48, hp: 100, lv: 22, c: { steel: 12, thread: 15 } }, { n: '氷晶の よろい', def: 64, hp: 150, lv: 30, c: { crystal: 15, steel: 10, fur: 15 } }, { n: '星の 羽おり', def: 84, hp: 220, lv: 40, c: { star: 18, thread: 30 } }];

// 作る：at = つくる場所（hand 手もと / bench / furnace / pot / loom）、t = しごとの量、w = しごとの種類
const REC = [
  { id: 'rope1', out: 2, c: { fiber: 4 }, lv: 1, at: 'hand', t: 3 },
  { id: 'med', out: 1, c: { berry: 3, fiber: 3 }, lv: 3, at: 'hand', t: 3 },
  { id: 'rope2', out: 2, c: { thread: 3, fiber: 5 }, lv: 8, at: 'bench', t: 8, w: 'hand' },
  { id: 'rope3', out: 2, c: { steel: 1, thread: 5 }, lv: 18, at: 'bench', t: 12, w: 'hand' },
  { id: 'rope4', out: 2, c: { star: 2, thread: 8 }, lv: 36, at: 'bench', t: 16, w: 'hand' },
  { id: 'baked', out: 1, c: { berry: 2 }, lv: 2, at: 'pot', t: 4, w: 'fire' }, { id: 'yakizakana', out: 1, c: { sakana: 2 }, lv: 3, at: 'pot', t: 6, w: 'fire' }, { id: 'ushio', out: 1, c: { sakana: 4, veg: 2 }, lv: 14, at: 'pot', t: 10, w: 'fire' }, { id: 'bread', out: 1, c: { wheat: 3 }, lv: 9, at: 'pot', t: 8, w: 'fire' }, { id: 'omelet', out: 1, c: { egg: 2, berry: 1 }, lv: 6, at: 'pot', t: 8, w: 'fire' }, { id: 'stew', out: 1, c: { veg: 3, milk: 1 }, lv: 24, at: 'pot', t: 12, w: 'fire' }, { id: 'cake', out: 1, c: { wheat: 4, egg: 3, berry: 5 }, lv: 12, at: 'pot', t: 14, w: 'fire' },
  { id: 'iron', out: 1, c: { ore: 2 }, lv: 9, at: 'furnace', t: 5, w: 'fire' }, { id: 'glass', out: 1, c: { sand: 3 }, lv: 15, at: 'furnace', t: 6, w: 'fire' }, { id: 'steel', out: 1, c: { iron: 1, coal: 2 }, lv: 17, at: 'furnace', t: 8, w: 'fire' }
];
const BIGROPE = [ // 島を 引きよせる 大綱（次の 島の 番号 −1）
  { c: { proof0: 1, fiber: 40, wood: 40 } }, { c: { proof1: 1, thread: 25, iron: 8 } }, { c: { proof2: 1, thread: 28, steel: 7 } }, { c: { proof3: 1, thread: 32, steel: 10, crystal: 12 } }, { c: { proof4: 1, thread: 36, steel: 14, g_fire: 10 } }
];

// 建物。r = 当たりの半径、w = しごと、cap = はたらける数
const BLD = {
  camp: { n: 'キャンプの 旗', d: 'ここが みんなの 家に なる', c: { wood: 10, fiber: 5 }, lv: 1, r: 1, one: 1, cat: 'きほん' },
  bench: { n: '作業台', d: '武器・服・綱を つくる', c: { wood: 12, stone: 4 }, lv: 1, r: 1.6, w: 'hand', cap: 2, cat: 'きほん' },
  bed: { n: 'わらの 寝床', d: 'シマモノ 1匹ぶん。ごきげんが 早く もどる', c: { fiber: 10, wood: 3 }, lv: 2, r: 1.2, cat: 'くらし', walk: 1 },
  tent: { n: 'テント', d: '朝まで ねる。体力が ぜんぶ もどる', c: { wood: 15, fiber: 20 }, lv: 2, r: 2, one: 1, cat: 'くらし' },
  feeder: { n: 'ごはん箱', d: '入れた 食べ物を みんなが 食べる', c: { wood: 15 }, lv: 2, r: 1.3, cat: 'くらし' },
  chopyard: { n: 'まき割り場', d: '木材が できる（きこり）', c: { wood: 20, stone: 8 }, lv: 3, r: 1.7, w: 'chop', cap: 2, prod: ['wood', 9], cat: '自動' },
  quarry: { n: '石切り場', d: '石が できる（石ほり）', c: { wood: 15, stone: 20 }, lv: 4, r: 1.9, w: 'mine', cap: 2, prod: ['stone', 9], cat: '自動' },
  box: { n: 'みんなの 箱', d: 'はこびの シマモノが できた物を 集める', c: { wood: 18 }, lv: 3, r: 1.2, cat: '自動' },
  pot: { n: 'なべ', d: '料理を する（火おこし）', c: { stone: 12, wood: 8 }, lv: 2, r: 1.2, w: 'fire', cap: 1, cat: 'きほん' },
  farm1: { n: 'きのみ畑', d: '畑しごと → 水やり → しゅうかく', c: { berry: 5, stone: 10, wood: 8 }, lv: 4, r: 2, walk: 1, crop: ['berry', 8, 45], cat: '自動' },
  ranch: { n: '牧場', d: 'イトマル＝糸、コケドリ＝たまご、ケナゴウ＝ミルク', c: { wood: 30, fiber: 20 }, lv: 5, r: 3, walk: 1, cap: 4, cat: '自動' },
  torch: { n: 'ちょうちん', d: '夜を 明るく。モツレが 近よりにくい', c: { wood: 4, thread: 1 }, lv: 4, r: .4, cat: 'かざり' },
  fence: { n: '木の さく', d: 'かざり。モツレの 足止め', c: { wood: 4 }, lv: 3, r: .7, cat: 'かざり' },
  winch: { n: 'まきあげ台', d: 'みんなで 大綱を 引いて、島を 引きよせる！', c: { wood: 40, stone: 30 }, lv: 7, r: 2.6, one: 1, cat: 'きほん' },
  hut: { n: 'なかよし小屋', d: '2匹と ケーキで たまごが 生まれる', c: { wood: 40, fiber: 30, thread: 10 }, lv: 12, r: 2.6, cat: 'くらし' },
  furnace: { n: '石の 炉', d: '鉄・ガラス・はがね（火おこし）', c: { stone: 40, g_fire: 3 }, lv: 9, r: 1.6, w: 'fire', cap: 2, cat: '自動' },
  farm2: { n: '小麦畑', d: '小麦が できる', c: { fiber: 25, stone: 15, wood: 10 }, lv: 9, r: 2, walk: 1, crop: ['wheat', 10, 60], cat: '自動' },
  spa: { n: '温泉', d: '入ると ごきげんが ぐんぐん もどる', c: { stone: 40, g_water: 5 }, lv: 11, r: 2.4, walk: 1, cat: 'くらし' },
  minehole: { n: '鉱山', d: '鉄鉱石と 石炭が できる（石ほり Lv2〜）', c: { iron: 10, stone: 50 }, lv: 14, r: 2.2, w: 'mine', cap: 3, min: 2, prod: ['ore', 10, 'coal'], cat: '自動' },
  gen: { n: '発電機', d: '電気で 自動の しごとが 1.5倍（雷）', c: { iron: 12, g_bolt: 8 }, lv: 18, r: 1.5, w: 'bolt', cap: 2, cat: '自動' },
  farm3: { n: 'やさい畑', d: 'やさいが できる', c: { glass: 5, stone: 20, wood: 20 }, lv: 19, r: 2, walk: 1, crop: ['veg', 9, 70], cat: '自動' },
  dojo: { n: 'けいこ場', d: 'はたらいていない 仲間も 育つ', c: { steel: 8, wood: 40, fur: 15 }, lv: 22, r: 2.6, walk: 1, one: 1, cat: 'くらし' },
  crystalhole: { n: '氷晶の 岩戸', d: '氷晶が できる（石ほり Lv2〜）', c: { steel: 15, crystal: 15 }, lv: 28, r: 2.2, w: 'mine', cap: 2, min: 2, prod: ['crystal', 14], cat: '自動' },
  lantern: { n: '石の とうろう', d: 'かざり。やさしく 光る', c: { stone: 12 }, lv: 6, r: .6, cat: 'かざり' }, flower: { n: '花だん', d: 'かざり。近くの ごきげんが へりにくい', c: { fiber: 8, berry: 2 }, lv: 3, r: 1, walk: 1, cat: 'かざり' }, flag2: { n: 'こいのぼり', d: 'かざり。風に およぐ', c: { thread: 6, wood: 8 }, lv: 8, r: .4, cat: 'かざり' }
};
const xpNeed = L => Math.round(34 + L * 24 + L * L * .9);
const MAXLV = 50;
