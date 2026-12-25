// ===== 02_blocks.js : ブロック・アイテム・レシピの定義（作業スレッドと共用） =====
const S_NONE = 0, S_CUBE = 1, S_CROSS = 2, S_TORCH = 3, S_FLUID = 4, S_LAYER = 5, S_FARM = 6, S_CACTUS = 7,
  S_CROP = 8, S_CHEST = 9, S_DOOR = 10, S_BED = 11, S_LADDER = 12, S_FLAT = 13,
  S_SLAB = 14, S_STAIR = 15, S_FENCE = 16, S_WALL = 17, S_PANE = 18, S_GATE = 19, S_TRAP = 20, S_SIGN = 21, S_LANTERN = 22, S_FIRE = 23, S_PORTAL = 24, S_RAIL = 25, S_WIRE = 26, S_KARA = 27;

// ブロックの番号は 0〜255 と 512〜1023（256〜511 はアイテムの番号なので使わない）
const NB = 1024;
function isBlk(id) { return id < 256 || id >= 512; }
const BLOCKS = new Array(NB).fill(null);
const B = {};
const OPAQUE = new Uint8Array(NB);   // すき間のない立方体（となりの面を隠す）
const SOLID = new Uint8Array(NB);    // ぶつかる
const LOPAC = new Uint8Array(NB);    // 光の通しにくさ 0..15
const LEMIT = new Uint8Array(NB);    // 自分で光る強さ
const RCLASS = new Uint8Array(NB);   // 0:不透明 1:切り抜き 2:半透明
const SHAPE = new Uint8Array(NB);
const REPLACE = new Uint8Array(NB);  // 上から置きかえられる
const FLUID = new Uint8Array(NB);    // 1:水 2:溶岩
const GRAVITY = new Uint8Array(NB);
const ISLEAF = new Uint8Array(NB);
const ISLOG = new Uint8Array(NB);
const SOIL = new Uint8Array(NB);     // 草花や苗木を植えられる土
const TINT = new Uint8Array(NB);     // 色をかける番号（0＝そのまま）。TINT_RGB の何番目か
const TINT_RGB = [[1, 1, 1]];        // 色をかける表（絵は白っぽく描いておき、この色をかけ算する）

function defBlock(id, key, name, o) {
  if (!(id >= 0 && id < NB && isBlk(id)) || BLOCKS[id] || B[key] !== undefined) throw new Error('ブロックの番号か名前が重なっています: ' + id + ' ' + key);
  const d = Object.assign({ id, key, name, shape: S_CUBE, hard: 1, tool: null, level: 0, needTool: false, sound: 'stone', light: 0 }, o);
  if (d.opaque === undefined) d.opaque = d.shape === S_CUBE && !d.cutout && !d.trans;
  if (d.solid === undefined) d.solid = d.shape === S_CUBE || d.shape === S_FARM || d.shape === S_CACTUS || d.shape === S_CHEST || d.shape === S_DOOR || d.shape === S_BED || (d.shape >= S_SLAB && d.shape <= S_TRAP) || d.shape === S_LANTERN || d.shape === S_FIRE;
  if (d.opac === undefined) d.opac = d.opaque ? 15 : 0;
  BLOCKS[id] = d; B[key] = id;
  OPAQUE[id] = d.opaque ? 1 : 0; SOLID[id] = d.solid ? 1 : 0; LOPAC[id] = d.opac; LEMIT[id] = d.light;
  RCLASS[id] = d.trans ? 2 : (d.cutout || (d.shape !== S_CUBE && d.shape !== S_FLUID && d.shape !== S_FARM && d.shape !== S_CACTUS && d.shape !== S_CHEST && d.shape !== S_LAYER && d.shape !== S_BED && d.shape !== S_NONE && !(d.shape >= S_SLAB && d.shape <= S_FIRE))) ? 1 : 0;
  SHAPE[id] = d.shape; REPLACE[id] = d.replace ? 1 : 0; FLUID[id] = d.fluid || 0; GRAVITY[id] = d.gravity ? 1 : 0;
  ISLEAF[id] = d.leaves ? 1 : 0; ISLOG[id] = d.log ? 1 : 0; SOIL[id] = d.soil ? 1 : 0; TINT[id] = d.tint2 || 0;
  return d;
}

const I = {};       // アイテムのキー → 番号
const ITEMS = {};   // 番号 → 定義（ブロックも含む）
function defItem(id, key, name, o) {
  if (ITEMS[id] || (I[key] !== undefined && I[key] !== id)) throw new Error('アイテムの番号か名前が重なっています: ' + id + ' ' + key);
  const d = Object.assign({ id, key, name, stack: 64 }, o);
  ITEMS[id] = d; I[key] = id; return d;
}

// ---------------- ブロック ----------------
defBlock(0, 'air', '空気', { shape: S_NONE, hard: 0, replace: true, tex: null });
defBlock(1, 'stone', '石', { tex: 'stone', hard: 1.5, tool: 'pick', level: 1, needTool: true, drop: 'cobble' });
defBlock(2, 'grass', '草ブロック', { tex: { top: 'grass_top', side: 'grass_side', bottom: 'dirt' }, hard: 0.6, tool: 'shovel', sound: 'grass', drop: 'dirt', tint: true, soil: true });
defBlock(3, 'dirt', '土', { tex: 'dirt', hard: 0.5, tool: 'shovel', sound: 'dirt', soil: true });
defBlock(4, 'cobble', '丸石', { tex: 'cobble', hard: 2, tool: 'pick', level: 1, needTool: true });
defBlock(5, 'planks_oak', 'オークの板', { tex: 'planks_oak', hard: 2, tool: 'axe', sound: 'wood' });
defBlock(6, 'bedrock', '岩盤', { tex: 'bedrock', hard: -1 });
defBlock(7, 'water', '水', { shape: S_FLUID, tex: 'water_0', hard: -1, trans: true, opac: 2, fluid: 1, replace: true, sound: 'water' });
defBlock(8, 'lava', '溶岩', { shape: S_FLUID, tex: 'lava_0', hard: -1, light: 15, opac: 15, fluid: 2, replace: true, sound: 'water' });
defBlock(9, 'sand', '砂', { tex: 'sand', hard: 0.5, tool: 'shovel', sound: 'sand', gravity: true });
defBlock(10, 'gravel', '砂利', { tex: 'gravel', hard: 0.6, tool: 'shovel', sound: 'gravel', gravity: true, drop: (rng) => rng() < 0.12 ? [[I.flint, 1]] : null });
const _woods = [['oak', 'オーク', 11, 12, 5, 46], ['birch', 'シラカバ', 13, 14, 19, 47], ['spruce', 'マツ', 15, 16, 20, 48], ['cherry', 'サクラ', 17, 18, 21, 49],
  ['mahog', 'マホガニー', 74, 75, 76, 77], ['acacia', 'アカシア', 78, 79, 80, 81], ['walnut', 'クルミ', 82, 83, 84, 85]];
const SAP_TYPE = {};   // 苗木の番号 → 木の種類（genTreeShape の type）
_woods.forEach((w, i) => { SAP_TYPE[w[5]] = i; });
for (const [k, n, logId, leafId, plankId, sapId] of _woods) {
  defBlock(logId, 'log_' + k, n + 'の原木', { tex: { top: 'log_' + k + '_top', bottom: 'log_' + k + '_top', side: 'log_' + k }, hard: 2, tool: 'axe', sound: 'wood', log: true });
  defBlock(leafId, 'leaves_' + k, n + 'の葉', {
    tex: 'leaves_' + k, hard: 0.2, cutout: true, opac: 1, sound: 'leaf', leaves: true,
    drop: (rng) => {
      const out = [];
      if (rng() < 0.07) out.push([sapId, 1]);
      if (k === 'oak' && rng() < 0.035) out.push([I.apple, 1]);
      if (rng() < 0.05) out.push([I.stick, 1]);
      return out;
    }
  });
  if (plankId !== 5) defBlock(plankId, 'planks_' + k, n + 'の板', { tex: 'planks_' + k, hard: 2, tool: 'axe', sound: 'wood' });
}
defBlock(22, 'ore_coal', '石炭鉱石', { tex: 'ore_coal', hard: 3, tool: 'pick', level: 1, needTool: true, drop: () => [[I.coal, 1]] });
defBlock(23, 'ore_iron', '鉄鉱石', { tex: 'ore_iron', hard: 3, tool: 'pick', level: 2, needTool: true });
defBlock(24, 'ore_gold', '金鉱石', { tex: 'ore_gold', hard: 3, tool: 'pick', level: 3, needTool: true });
defBlock(25, 'ore_diamond', 'ダイヤ鉱石', { tex: 'ore_diamond', hard: 3, tool: 'pick', level: 3, needTool: true, drop: () => [[I.diamond, 1]] });
defBlock(26, 'ore_glow', 'ひかり鉱石', { tex: 'ore_glow', hard: 3, tool: 'pick', level: 3, needTool: true, light: 7, drop: (rng) => [[I.glow_dust, 2 + Math.floor(rng() * 3)]] });
defBlock(27, 'sandstone', '砂岩', { tex: { top: 'sandstone_top', bottom: 'sandstone_top', side: 'sandstone' }, hard: 0.8, tool: 'pick', level: 1, needTool: true });
defBlock(28, 'glass', 'ガラス', { tex: 'glass', hard: 0.3, cutout: true, sound: 'glass', drop: () => [] });
defBlock(29, 'crafting_table', '作業台', { tex: { top: 'table_top', bottom: 'planks_oak', side: 'table_side', front: 'table_front' }, hard: 2.5, tool: 'axe', sound: 'wood', interact: 'table' });
defBlock(30, 'furnace', 'かまど', { tex: { top: 'furnace_top', bottom: 'furnace_top', side: 'furnace_side', front: 'furnace_front' }, hard: 3.5, tool: 'pick', level: 1, needTool: true, facing: true, interact: 'furnace', ent: 'furnace' });
defBlock(31, 'furnace_lit', 'かまど', { tex: { top: 'furnace_top', bottom: 'furnace_top', side: 'furnace_side', front: 'furnace_front_lit' }, hard: 3.5, tool: 'pick', level: 1, needTool: true, facing: true, interact: 'furnace', ent: 'furnace', light: 13, drop: 'furnace' });
defBlock(32, 'chest', 'チェスト', { shape: S_CHEST, tex: { top: 'chest_top', bottom: 'chest_top', side: 'chest_side', front: 'chest_front' }, hard: 2.5, tool: 'axe', sound: 'wood', facing: true, interact: 'chest', ent: 'chest' });
defBlock(33, 'torch', 'たいまつ', { shape: S_TORCH, tex: 'torch', hard: 0, light: 14, sound: 'wood', sprite: 'torch' });
defBlock(34, 'snow_layer', 'つもった雪', { shape: S_LAYER, tex: 'snow', hard: 0.1, tool: 'shovel', needTool: true, level: 0, sound: 'snow', replace: true, drop: () => [[I.snowball, 1]], support: 'solid' });
defBlock(35, 'snow_block', '雪ブロック', { tex: 'snow', hard: 0.2, tool: 'shovel', sound: 'snow' });
defBlock(36, 'ice', '氷', { tex: 'ice', hard: 0.5, tool: 'pick', trans: true, opac: 2, sound: 'glass', drop: () => [] });
defBlock(37, 'cactus', 'サボテン', { shape: S_CACTUS, tex: { top: 'cactus_top', bottom: 'cactus_top', side: 'cactus_side' }, hard: 0.4, sound: 'cloth', support: 'cactus' });
defBlock(38, 'clay', '粘土', { tex: 'clay', hard: 0.6, tool: 'shovel', sound: 'dirt', drop: () => [[I.clay_ball, 4]] });
defBlock(39, 'bricks', 'レンガ', { tex: 'bricks', hard: 2, tool: 'pick', level: 1, needTool: true });
defBlock(40, 'tallgrass', '草', { shape: S_CROSS, tex: 'tallgrass', hard: 0, sound: 'grass', replace: true, tint: true, support: 'soil', drop: (rng) => { const r = rng(); return r < 0.18 ? [[I.wheat_seeds, 1]] : r < 0.2 ? [[I.pumpkin_seeds, 1]] : r < 0.22 ? [[I.melon_seeds, 1]] : r < 0.235 ? [[I.carrot, 1]] : r < 0.25 ? [[I.potato, 1]] : []; }, sprite: 'tallgrass_0' });
defBlock(41, 'flower_red', '赤い花', { shape: S_CROSS, tex: 'flower_red', hard: 0, sound: 'grass', support: 'soil', sprite: 'flower_red' });
defBlock(42, 'flower_yellow', '黄色い花', { shape: S_CROSS, tex: 'flower_yellow', hard: 0, sound: 'grass', support: 'soil', sprite: 'flower_yellow' });
defBlock(43, 'flower_blue', '青い花', { shape: S_CROSS, tex: 'flower_blue', hard: 0, sound: 'grass', support: 'soil', sprite: 'flower_blue' });
defBlock(44, 'flower_white', '白い花', { shape: S_CROSS, tex: 'flower_white', hard: 0, sound: 'grass', support: 'soil', sprite: 'flower_white' });
defBlock(45, 'deadbush', '枯れ草', { shape: S_CROSS, tex: 'deadbush', hard: 0, sound: 'grass', replace: true, support: 'sandy', drop: (rng) => rng() < 0.6 ? [[I.stick, 1]] : [], sprite: 'deadbush' });
for (const [k, n, , , , sapId] of _woods) defBlock(sapId, 'sapling_' + k, n + 'の苗木', { shape: S_CROSS, tex: 'sapling_' + k, hard: 0, sound: 'grass', support: 'soil', sprite: 'sapling_' + k });
defBlock(50, 'farmland', '耕地', { shape: S_FARM, tex: { top: 'farmland_dry', bottom: 'dirt', side: 'dirt' }, hard: 0.6, tool: 'shovel', sound: 'dirt', drop: 'dirt', soil: true });
defBlock(51, 'wheat_crop', '小麦', {
  shape: S_CROP, tex: 'wheat_0', stages: 'wheat', hard: 0, sound: 'grass', support: 'farmland',
  drop: (rng, meta) => meta >= 3 ? [[I.wheat, 1], [I.wheat_seeds, 1 + Math.floor(rng() * 3)]] : [[I.wheat_seeds, 1]]
});
defBlock(52, 'mushroom_brown', '茶色いキノコ', { shape: S_CROSS, tex: 'mushroom_brown', hard: 0, sound: 'grass', support: 'solid', sprite: 'mushroom_brown' });
defBlock(53, 'mushroom_red', '赤いキノコ', { shape: S_CROSS, tex: 'mushroom_red', hard: 0, sound: 'grass', support: 'solid', sprite: 'mushroom_red' });
const _wools = [['white', '白い'], ['red', '赤い'], ['yellow', '黄色い'], ['blue', '青い'], ['green', '緑の'], ['black', '黒い'], ['pink', 'ピンクの']];
_wools.forEach(([k, n], i) => defBlock(54 + i, 'wool_' + k, n + '羊毛', { tex: 'wool_' + k, hard: 0.8, sound: 'cloth', wool: true }));
defBlock(61, 'bed', 'ベッド', { shape: S_BED, tex: 'bed_side', hard: 0.2, sound: 'wood', interact: 'bed', sprite: 'icon_bed' });
defBlock(62, 'door', 'ドア', { shape: S_DOOR, tex: 'door_bottom', hard: 1.5, tool: 'axe', sound: 'wood', interact: 'door', sprite: 'icon_door' });
defBlock(63, 'ladder', 'はしご', { shape: S_LADDER, tex: 'ladder', hard: 0.4, tool: 'axe', sound: 'wood', sprite: 'ladder' });
defBlock(64, 'obsidian', '黒曜石', { tex: 'obsidian', hard: 30, tool: 'pick', level: 4, needTool: true });
defBlock(65, 'mossy_cobble', '苔むした丸石', { tex: 'mossy_cobble', hard: 2, tool: 'pick', level: 1, needTool: true });
defBlock(66, 'stone_bricks', '石レンガ', { tex: 'stone_bricks', hard: 1.5, tool: 'pick', level: 1, needTool: true });
defBlock(67, 'iron_block', '鉄ブロック', { tex: 'iron_block', hard: 5, tool: 'pick', level: 2, needTool: true, sound: 'metal' });
defBlock(68, 'gold_block', '金ブロック', { tex: 'gold_block', hard: 3, tool: 'pick', level: 3, needTool: true, sound: 'metal' });
defBlock(69, 'diamond_block', 'ダイヤブロック', { tex: 'diamond_block', hard: 5, tool: 'pick', level: 3, needTool: true, sound: 'metal' });
defBlock(70, 'glow_block', 'ひかり石', { tex: 'glow_block', hard: 0.3, light: 15, sound: 'glass' });
defBlock(71, 'altar', 'めざめの祭壇', { tex: { top: 'altar_top', bottom: 'obsidian', side: 'altar_side' }, hard: 8, tool: 'pick', level: 3, needTool: true, light: 7, interact: 'altar' });
defBlock(72, 'crown_block', 'カゲの王冠', { shape: S_CROSS, tex: 'crown', hard: 0.2, light: 12, sound: 'metal', support: 'solid', sprite: 'crown' });
defBlock(73, 'cracked_bricks', 'ひびわれ石レンガ', { tex: 'cracked_bricks', hard: 1.5, tool: 'pick', level: 1, needTool: true });
// ---- 版2の地形で使うブロック ----
defBlock(86, 'red_sand', '赤い砂', { tex: 'red_sand', hard: 0.5, tool: 'shovel', sound: 'sand', gravity: true });
defBlock(87, 'terracotta', '素焼き', { tex: 'terracotta', hard: 1.25, tool: 'pick', level: 1, needTool: true });
const _terras = [['white', '白い'], ['yellow', '黄色い'], ['orange', 'オレンジの'], ['red', '赤い'], ['brown', '茶色い']];
_terras.forEach(([k, n], i) => defBlock(88 + i, 'terracotta_' + k, n + '素焼き', { tex: 'terracotta_' + k, hard: 1.25, tool: 'pick', level: 1, needTool: true }));
defBlock(93, 'packed_ice', 'かたい氷', { tex: 'packed_ice', hard: 0.6, tool: 'pick', sound: 'glass' });
defBlock(94, 'podzol', '落ち葉の土', { tex: { top: 'podzol_top', side: 'podzol_side', bottom: 'dirt' }, hard: 0.5, tool: 'shovel', sound: 'dirt', drop: 'dirt', soil: true });
defBlock(95, 'mud', 'どろ', { tex: 'mud', hard: 0.5, tool: 'shovel', sound: 'dirt', soil: true });
defBlock(96, 'coarse_dirt', 'あらい土', { tex: 'coarse_dirt', hard: 0.5, tool: 'shovel', sound: 'gravel', soil: true });
defBlock(97, 'moss', 'コケ', { tex: 'moss', hard: 0.1, sound: 'grass', soil: true });
defBlock(98, 'mycelium', 'きんしの土', { tex: { top: 'mycelium_top', side: 'mycelium_side', bottom: 'dirt' }, hard: 0.6, tool: 'shovel', sound: 'grass', drop: 'dirt', soil: true });
// 大きなキノコ：オノで壊すとブロックのまま、それ以外は小さなキノコになる
const _capDrop = (small) => (rng, meta, tool) => (tool && tool.type === 'axe') ? null : (rng() < 0.6 ? [[small, 1 + Math.floor(rng() * 2)]] : []);
defBlock(99, 'mush_brown', '茶色いキノコのかさ', { tex: { top: 'mush_brown', side: 'mush_brown', bottom: 'mush_pore' }, hard: 0.2, tool: 'axe', sound: 'wood', drop: _capDrop(52) });
defBlock(100, 'mush_red', '赤いキノコのかさ', { tex: { top: 'mush_red', side: 'mush_red', bottom: 'mush_pore' }, hard: 0.2, tool: 'axe', sound: 'wood', drop: _capDrop(53) });
defBlock(101, 'mush_stem', 'キノコの柄', { tex: { top: 'mush_pore', side: 'mush_stem', bottom: 'mush_pore' }, hard: 0.2, tool: 'axe', sound: 'wood' });
defBlock(102, 'fern', 'シダ', { shape: S_CROSS, tex: 'fern', hard: 0, sound: 'grass', replace: true, support: 'soil', drop: (rng) => { const r = rng(); return r < 0.1 ? [[I.wheat_seeds, 1]] : r < 0.14 ? [[I.melon_seeds, 1]] : r < 0.17 ? [[I.potato, 1]] : []; }, sprite: 'fern' });
defBlock(103, 'lily_pad', 'スイレンの葉', { shape: S_FLAT, tex: 'lily_pad', hard: 0, sound: 'grass', solid: true, support: 'water', sprite: 'lily_pad' });
defBlock(104, 'vine', 'つた', { shape: S_LADDER, tex: 'vine', hard: 0.2, sound: 'grass', drop: (rng) => rng() < 0.4 ? [[104, 1]] : [], sprite: 'vine' });
defBlock(105, 'granite', '花こう岩', { tex: 'granite', hard: 1.5, tool: 'pick', level: 1, needTool: true });
defBlock(106, 'diorite', 'せん緑岩', { tex: 'diorite', hard: 1.5, tool: 'pick', level: 1, needTool: true });
defBlock(107, 'andesite', '安山岩', { tex: 'andesite', hard: 1.5, tool: 'pick', level: 1, needTool: true });
defBlock(108, 'flower_purple', 'むらさきの花', { shape: S_CROSS, tex: 'flower_purple', hard: 0, sound: 'grass', support: 'soil', sprite: 'flower_purple' });
defBlock(109, 'flower_orange', 'オレンジの花', { shape: S_CROSS, tex: 'flower_orange', hard: 0, sound: 'grass', support: 'soil', sprite: 'flower_orange' });

// ===== 形のあるブロック・色の素材・明かり（番号は 512 から） =====
// 16色。[キー, 「〜の染料」の名前, 「〜い／〜の」の形, 色]
const COLORS = [['white', '白', '白い', '#f2f2f2'], ['orange', 'オレンジ', 'オレンジの', '#f08a2e'], ['magenta', '赤むらさき', '赤むらさきの', '#c955c0'], ['lightblue', '水色', '水色の', '#5fb4e6'],
  ['yellow', '黄色', '黄色い', '#f0cc3a'], ['lime', '黄緑', '黄緑の', '#86c43a'], ['pink', 'ピンク', 'ピンクの', '#f0a0bd'], ['gray', '灰色', '灰色の', '#4a4f55'],
  ['lightgray', 'うすい灰色', 'うすい灰色の', '#a3a8a8'], ['cyan', '青緑', '青緑の', '#2a9aa0'], ['purple', 'むらさき', 'むらさきの', '#8544b8'], ['blue', '青', '青い', '#3f66c9'],
  ['brown', '茶色', '茶色い', '#7a5234'], ['green', '緑', '緑の', '#5a8f3a'], ['red', '赤', '赤い', '#c9413a'], ['black', '黒', '黒い', '#2e2e33']];
const _hex = (h) => [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255];
COLORS.forEach((c) => TINT_RGB.push(_hex(c[3])));                 // 1〜16：16色
const WOOD_TINT = { oak: '#b08a55', birch: '#d9c896', spruce: '#7a5a38', cherry: '#e0a3a8', mahog: '#a8623f', acacia: '#c26d3f', walnut: '#4f3320' };
_woods.forEach((w) => TINT_RGB.push(_hex(WOOD_TINT[w[0]])));      // 17〜23：木の色（ドア・トラップドア）
const TINT_WOOD0 = 17;
for (let i = 0; i < 6; i++) TINT_RGB.push([1, 1, 1]);   // 24〜29：季節で かわる色（草・オーク・シラカバ・クルミ・サクラ・マツ。10k_season.js が 書きかえる）
[[12, 25], [14, 26], [84, 27], [18, 28], [16, 29], [40, 24], [102, 24]].forEach(([id, t]) => { TINT[id] = t; if (BLOCKS[id]) BLOCKS[id].tint2 = t; });
// 色つきの羊毛（7色は前からある。足りない9色を足す）
const WOOL = [], CARPET = [], CONCRETE = [], CGLASS = [], TERRA = [];
{
  let nw = 512, nt = 576;
  COLORS.forEach(([k, , adj], c) => {
    if (B['wool_' + k] === undefined) defBlock(nw++, 'wool_' + k, adj + '羊毛', { tex: 'wool_white', tint2: c + 1, hard: 0.8, sound: 'cloth', wool: true });
    WOOL[c] = B['wool_' + k];
    CARPET[c] = defBlock(528 + c, 'carpet_' + k, adj + 'カーペット', { shape: S_LAYER, lh: 1, tex: 'wool_white', tint2: c + 1, hard: 0.1, sound: 'cloth', support: 'floor' }).id;
    CONCRETE[c] = defBlock(544 + c, 'concrete_' + k, adj + 'コンクリート', { tex: 'concrete', tint2: c + 1, hard: 1.8, tool: 'pick', level: 1, needTool: true }).id;
    CGLASS[c] = defBlock(560 + c, 'glass_' + k, adj + 'ガラス', { tex: 'glass_tint', tint2: c + 1, hard: 0.3, trans: true, opac: 1, sound: 'glass', drop: () => [] }).id;
    if (B['terracotta_' + k] === undefined) defBlock(nt++, 'terracotta_' + k, adj + '素焼き', { tex: 'terracotta_white', tint2: c + 1, hard: 1.25, tool: 'pick', level: 1, needTool: true });
    TERRA[c] = B['terracotta_' + k];
  });
}
// 階段とハーフブロック。[キー, 名前, もとのブロック]
const _mats = [['oak', 'オーク', 5], ['birch', 'シラカバ', 19], ['spruce', 'マツ', 20], ['cherry', 'サクラ', 21], ['mahog', 'マホガニー', 76], ['acacia', 'アカシア', 80], ['walnut', 'クルミ', 84],
  ['cobble', '丸石', 4], ['stone', '石', 1], ['stone_bricks', '石レンガ', 66], ['bricks', 'レンガ', 39], ['sandstone', '砂岩', 27], ['mossy_cobble', '苔むした丸石', 65], ['granite', '花こう岩', 105], ['diorite', 'せん緑岩', 106], ['andesite', '安山岩', 107]];
_mats.forEach(([k, n, base], i) => {
  const b = BLOCKS[base], o = { tex: b.tex, hard: b.hard, tool: b.tool, level: b.level, needTool: b.needTool, sound: b.sound, opac: 15, base };
  defBlock(592 + i, 'stairs_' + k, n + 'の階段', Object.assign({ shape: S_STAIR }, o));
  defBlock(608 + i, 'slab_' + k, n + 'のハーフブロック', Object.assign({ shape: S_SLAB }, o));
});
// 木のフェンス・フェンスゲート・ドア・トラップドア
_woods.forEach(([k, n, , , plank], w) => {
  const o = { tex: 'planks_' + k, hard: 2, tool: 'axe', sound: 'wood', base: plank };
  defBlock(624 + w, 'fence_' + k, n + 'のフェンス', Object.assign({ shape: S_FENCE, fence: true }, o));
  defBlock(632 + w, 'gate_' + k, n + 'のフェンスゲート', Object.assign({ shape: S_GATE, interact: 'gate' }, o));
  if (w > 0) defBlock(647 + w, 'door_' + k, n + 'のドア', { shape: S_DOOR, tex: 'door_bottom', tint2: TINT_WOOD0 + w, hard: 1.5, tool: 'axe', sound: 'wood', interact: 'door', base: plank });
  defBlock(656 + w, 'trapdoor_' + k, n + 'のトラップドア', { shape: S_TRAP, tex: 'trapdoor', tint2: TINT_WOOD0 + w, cutout: true, hard: 1.5, tool: 'axe', sound: 'wood', interact: 'trap', base: plank });
});
BLOCKS[62].tint2 = TINT_WOOD0; TINT[62] = TINT_WOOD0; BLOCKS[62].name = 'オークのドア'; BLOCKS[62].base = 5;
// 石のへい
[['cobble', '丸石', 4], ['mossy_cobble', '苔むした丸石', 65], ['stone_bricks', '石レンガ', 66], ['bricks', 'レンガ', 39], ['sandstone', '砂岩', 27]].forEach(([k, n, base], i) => {
  const b = BLOCKS[base];
  defBlock(640 + i, 'wall_' + k, n + 'のへい', { shape: S_WALL, tex: b.tex, hard: b.hard, tool: 'pick', level: 1, needTool: true, base });
});
defBlock(664, 'glass_pane', 'ガラス板', { shape: S_PANE, tex: 'glass', cutout: true, hard: 0.3, sound: 'glass', drop: () => [] });
defBlock(665, 'iron_bars', '鉄格子', { shape: S_PANE, tex: 'iron_bars', cutout: true, hard: 5, tool: 'pick', level: 1, needTool: true, sound: 'metal' });
defBlock(666, 'sign', '看板', { shape: S_SIGN, tex: 'planks_oak', hard: 1, tool: 'axe', sound: 'wood', interact: 'sign', ent: 'sign', support: 'floor', sprite: 'icon_sign' });
// 明かり
defBlock(667, 'lantern', 'ランタン', { shape: S_LANTERN, tex: { top: 'lantern_top', bottom: 'lantern_top', side: 'lantern_side' }, hard: 0.5, light: 15, sound: 'metal', hang: true });
defBlock(668, 'chochin', 'ちょうちん', { shape: S_LANTERN, big: true, tex: { top: 'chochin_top', bottom: 'chochin_top', side: 'chochin_side' }, hard: 0.2, light: 13, sound: 'cloth', hang: true });
defBlock(669, 'campfire', 'たき火', { shape: S_FIRE, tex: { top: 'campfire_log', bottom: 'campfire_log', side: 'campfire_log' }, hard: 1, tool: 'axe', light: 15, sound: 'wood', support: 'floor', drop: () => [[I.charcoal, 2]] });
defBlock(670, 'crystal_lamp', 'クリスタルランプ', { tex: 'crystal_lamp', hard: 0.4, light: 15, sound: 'glass' });
// かざりのブロック
defBlock(671, 'hay', '干し草の束', { tex: { top: 'hay_top', bottom: 'hay_top', side: 'hay_side' }, hard: 0.5, sound: 'grass' });
defBlock(672, 'granite_smooth', 'みがいた花こう岩', { tex: 'granite_smooth', hard: 1.5, tool: 'pick', level: 1, needTool: true });
defBlock(673, 'diorite_smooth', 'みがいたせん緑岩', { tex: 'diorite_smooth', hard: 1.5, tool: 'pick', level: 1, needTool: true });
defBlock(674, 'andesite_smooth', 'みがいた安山岩', { tex: 'andesite_smooth', hard: 1.5, tool: 'pick', level: 1, needTool: true });
defBlock(675, 'smooth_stone', 'なめらかな石', { tex: 'smooth_stone', hard: 1.5, tool: 'pick', level: 1, needTool: true });
defBlock(676, 'chiseled_bricks', 'もようの石レンガ', { tex: 'chiseled_bricks', hard: 1.5, tool: 'pick', level: 1, needTool: true });
defBlock(677, 'mossy_bricks', '苔むした石レンガ', { tex: 'mossy_bricks', hard: 1.5, tool: 'pick', level: 1, needTool: true });
defBlock(678, 'smooth_sandstone', 'なめらかな砂岩', { tex: 'sandstone_top', hard: 0.8, tool: 'pick', level: 1, needTool: true });
defBlock(679, 'chiseled_sandstone', 'もようの砂岩', { tex: { top: 'sandstone_top', bottom: 'sandstone_top', side: 'chiseled_sandstone' }, hard: 0.8, tool: 'pick', level: 1, needTool: true });
defBlock(680, 'red_sandstone', '赤い砂岩', { tex: { top: 'red_sandstone_top', bottom: 'red_sandstone_top', side: 'red_sandstone' }, hard: 0.8, tool: 'pick', level: 1, needTool: true });
// ===== ホムラの底・ソラのはて（べつの世界）で使うブロック（681〜） =====
// 門：meta 0＝X方向にのびる面、1＝Z方向にのびる面、2＝水平の面。手ではこわせない。わくがこわれると消える
defBlock(681, 'homura_gate', 'ホムラの門', { shape: S_PORTAL, tex: 'gate_h_0', hard: -1, solid: false, trans: true, opac: 0, light: 11, sound: 'glass', support: 'hgate', drop: () => [] });
defBlock(682, 'sora_frame', 'ソラの門のわく', { shape: S_FARM, tex: { top: 'sora_frame_top', bottom: 'obsidian', side: 'sora_frame_side' }, hard: 20, tool: 'pick', level: 3, needTool: true, light: 5 });
defBlock(683, 'sora_gate', 'ソラの門', { shape: S_PORTAL, tex: 'gate_s_0', hard: -1, solid: false, trans: true, opac: 0, light: 15, sound: 'glass', support: 'sgate', drop: () => [] });
defBlock(684, 'yakeishi', 'やけ石', { tex: 'yakeishi', hard: 0.5, tool: 'pick', level: 1, needTool: true });
defBlock(685, 'ore_quartz', '白水晶の鉱石', { tex: 'ore_quartz', hard: 2.5, tool: 'pick', level: 1, needTool: true, drop: (rng) => [[I.quartz, 1 + Math.floor(rng() * 2)]] });
defBlock(686, 'nageki_sand', 'なげきの砂', { tex: 'nageki_sand', hard: 0.6, tool: 'shovel', sound: 'sand', slow: true });
defBlock(687, 'magma', 'マグマ石', { tex: 'magma', hard: 0.8, tool: 'pick', level: 1, needTool: true, light: 4, hot: true });
defBlock(688, 'yake_bricks', 'やけレンガ', { tex: 'yake_bricks', hard: 2.5, tool: 'pick', level: 1, needTool: true });
defBlock(689, 'kurohashira', '黒い柱石', { tex: { top: 'kurohashira_top', bottom: 'kurohashira_top', side: 'kurohashira' }, hard: 1.5, tool: 'pick', level: 1, needTool: true });
defBlock(690, 'aobi_soil', 'アオビの土', { tex: { top: 'aobi_soil_top', side: 'aobi_soil_side', bottom: 'yakeishi' }, hard: 0.6, tool: 'pick', level: 1, needTool: true, drop: 'yakeishi' });
defBlock(691, 'aobi_stem', 'アオビの幹', { tex: { top: 'aobi_stem_top', bottom: 'aobi_stem_top', side: 'aobi_stem' }, hard: 2, tool: 'axe', sound: 'wood' });
defBlock(692, 'aobi_cap', 'アオビのかさ', { tex: 'aobi_cap', hard: 0.6, tool: 'axe', sound: 'grass' });
defBlock(693, 'aobi_lamp', 'アオビのあかり', { tex: 'aobi_lamp', hard: 0.6, tool: 'axe', sound: 'grass', light: 15 });
defBlock(694, 'aobi_sprout', 'アオビの芽', { shape: S_CROSS, tex: 'aobi_sprout', hard: 0, sound: 'grass', replace: true, support: 'solid', light: 6, sprite: 'aobi_sprout' });
defBlock(695, 'planks_aobi', 'アオビの板', { tex: 'planks_aobi', hard: 2, tool: 'axe', sound: 'wood' });
defBlock(696, 'quartz_block', '白水晶ブロック', { tex: { top: 'quartz_top', bottom: 'quartz_top', side: 'quartz_side' }, hard: 0.8, tool: 'pick', level: 1, needTool: true });
defBlock(703, 'soraishi', 'そら石', { tex: 'soraishi', hard: 3, tool: 'pick', level: 1, needTool: true });
defBlock(704, 'sora_bricks', 'そら石レンガ', { tex: 'sora_bricks', hard: 3, tool: 'pick', level: 1, needTool: true });
// 階段・ハーフブロック・へい・フェンス
[[697, 'stairs', 'yake_bricks', 'やけレンガ', S_STAIR], [698, 'slab', 'yake_bricks', 'やけレンガ', S_SLAB], [699, 'stairs', 'quartz_block', '白水晶', S_STAIR], [700, 'slab', 'quartz_block', '白水晶', S_SLAB],
  [705, 'stairs', 'sora_bricks', 'そら石レンガ', S_STAIR], [706, 'slab', 'sora_bricks', 'そら石レンガ', S_SLAB]].forEach(([id, kind, bk, n, sh]) => {
  const b = BLOCKS[B[bk]];
  defBlock(id, kind + '_' + (bk === 'quartz_block' ? 'quartz' : bk), n + (sh === S_STAIR ? 'の階段' : 'のハーフブロック'), { shape: sh, tex: b.tex, hard: b.hard, tool: b.tool, level: b.level, needTool: b.needTool, sound: b.sound, opac: 15, base: b.id });
});
defBlock(701, 'fence_yake', 'やけレンガのフェンス', { shape: S_FENCE, fence: true, tex: 'yake_bricks', hard: 2.5, tool: 'pick', level: 1, needTool: true, base: 688 });
defBlock(702, 'wall_yake_bricks', 'やけレンガのへい', { shape: S_WALL, tex: 'yake_bricks', hard: 2.5, tool: 'pick', level: 1, needTool: true, base: 688 });
defBlock(707, 'wall_sora_bricks', 'そら石レンガのへい', { shape: S_WALL, tex: 'sora_bricks', hard: 3, tool: 'pick', level: 1, needTool: true, base: 704 });
// ---- 畑の作物（710〜） ----
defBlock(710, 'carrot_crop', 'ニンジン', { shape: S_CROP, tex: 'carrot_0', stages: 'carrot', hard: 0, sound: 'grass', support: 'farmland', drop: (rng, meta) => meta >= 3 ? [[I.carrot, 2 + Math.floor(rng() * 3)]] : [[I.carrot, 1]] });
defBlock(711, 'potato_crop', 'ジャガイモ', { shape: S_CROP, tex: 'potato_0', stages: 'potato', hard: 0, sound: 'grass', support: 'farmland', drop: (rng, meta) => meta >= 3 ? [[I.potato, 2 + Math.floor(rng() * 3)]] : [[I.potato, 1]] });
// つる：育ちきると、となりの土の上に 実がなる
defBlock(712, 'pumpkin_stem', 'カボチャのつる', { shape: S_CROP, tex: 'stem_0', stages: 'stem', fruit: 714, hard: 0, sound: 'grass', support: 'farmland', drop: (rng, meta) => [[I.pumpkin_seeds, meta >= 3 ? 1 + Math.floor(rng() * 2) : 1]] });
defBlock(713, 'melon_stem', 'スイカのつる', { shape: S_CROP, tex: 'stem_0', stages: 'stem', fruit: 716, hard: 0, sound: 'grass', support: 'farmland', drop: (rng, meta) => [[I.melon_seeds, meta >= 3 ? 1 + Math.floor(rng() * 2) : 1]] });
defBlock(714, 'pumpkin', 'カボチャ', { tex: { top: 'pumpkin_top', bottom: 'pumpkin_top', side: 'pumpkin_side' }, hard: 1, tool: 'axe', sound: 'wood' });
defBlock(715, 'jack_lantern', 'カボチャのランタン', { tex: { top: 'pumpkin_top', bottom: 'pumpkin_top', side: 'pumpkin_side', front: 'pumpkin_face' }, hard: 1, tool: 'axe', sound: 'wood', light: 15, facing: true });
defBlock(716, 'melon', 'スイカ', { tex: { top: 'melon_top', bottom: 'melon_top', side: 'melon_side' }, hard: 1, tool: 'axe', sound: 'wood', drop: (rng) => [[I.melon_slice, 3 + Math.floor(rng() * 5)]] });
// ちからの台：道具・武器・防具に 力をこめる（経験値のレベルと ひかりの粉を使う）
defBlock(718, 'ench_table', 'ちからの台', { tex: { top: 'ench_top', bottom: 'obsidian', side: 'ench_side' }, hard: 8, tool: 'pick', level: 3, needTool: true, interact: 'ench', light: 7 });
// はじけ箱：火打ち金で火をつけると、4秒後に はじける
defBlock(717, 'hajike_box', 'はじけ箱', { tex: { top: 'hajike_top', bottom: 'hajike_bottom', side: 'hajike_side' }, hard: 0.2, sound: 'wood' });
// ほしの結晶：ソラのはての柱の上で、ボスの体力をもどす。こわすと はじける
defBlock(708, 'hoshi_crystal', 'ほしの結晶', { tex: 'hoshi_crystal', hard: 0.4, cutout: true, opac: 0, light: 15, sound: 'glass', drop: () => [] });
defBlock(709, 'hoshi_egg', 'ホシのたまご', { tex: 'hoshi_egg', hard: 3, light: 9, sound: 'stone' });
// 村の道。ふつうの土より 少し明るく、ふみかためてある（スコップで草を たたいても作れる）
defBlock(719, 'path', 'ふみかためた道', { tex: { top: 'path_top', bottom: 'dirt', side: 'path_side' }, hard: 0.6, tool: 'shovel', sound: 'gravel', drop: 'dirt' });
// レール：meta 0 南北／1 東西／2〜5 のぼり坂（南・西・北・東へ のぼる）／6〜9 まがり（南と西・西と北・北と東・東と南）。はやレールは まがらない
defBlock(721, 'rail', 'レール', { shape: S_RAIL, tex: { top: 'rail', bottom: 'rail', side: 'rail_curve' }, cutout: true, hard: 0.5, tool: 'pick', sound: 'metal', support: 'floor', sprite: 'rail' });
defBlock(722, 'rail_fast', 'はやレール', { shape: S_RAIL, tex: { top: 'rail_fast', bottom: 'rail_fast', side: 'rail_fast' }, cutout: true, hard: 0.5, tool: 'pick', sound: 'metal', support: 'floor', sprite: 'rail_fast', light: 3 });
// 村人のしるし：地形づくりが 家の中に置く ござ。近くの人の端末が見つけると、村人に かわって消える（持ち物にはならない）
defBlock(720, 'vmark', 'ござ', { shape: S_LAYER, lh: 1, tex: 'hay_top', hard: 0.1, sound: 'grass', drop: () => [] });
// 洞窟の景色（版4の地形から）
defBlock(723, 'tsurara', 'つらら石', { shape: S_CROSS, tex: 'tsurara', hard: 0.6, tool: 'pick', sound: 'stone', support: 'hang', sprite: 'tsurara' });
defBlock(724, 'takenoko_ishi', 'たけのこ石', { shape: S_CROSS, tex: 'takenoko_ishi', hard: 0.6, tool: 'pick', sound: 'stone', support: 'stack', sprite: 'takenoko_ishi', drop: 'tsurara' });
defBlock(725, 'kessho', '水晶', { shape: S_CROSS, tex: 'kessho', hard: 0.5, tool: 'pick', level: 1, needTool: true, sound: 'glass', light: 7, support: 'cling', sprite: 'kessho', drop: (rng) => [[I.kessho_kakera, 2 + Math.floor(rng() * 3)]] });
defBlock(726, 'kessho_block', '水晶の岩', { tex: 'kessho_block', hard: 1.5, tool: 'pick', level: 1, needTool: true, sound: 'glass', light: 5 });
defBlock(727, 'hikari_tsuru', 'ひかりづた', { shape: S_CROSS, tex: 'hikari_tsuru', hard: 0, sound: 'grass', light: 10, support: 'hang', sprite: 'hikari_tsuru', drop: (rng) => [[I.hikari_mi, 1 + (rng() < 0.4 ? 1 : 0)]] });
defBlock(728, 'hikari_kinoko', 'ひかりキノコ', { shape: S_CROSS, tex: 'hikari_kinoko', hard: 0, sound: 'grass', light: 8, support: 'solid', sprite: 'hikari_kinoko' });
defBlock(763, 'hikari_kasa', 'ひかりキノコのかさ', { tex: { top: 'hikari_kasa', side: 'hikari_kasa', bottom: 'hikari_hida' }, hard: 0.2, tool: 'axe', sound: 'wood', light: 11 });   // 03i_gen6.js
// ---- からくり（05b_kara.js）。meta の 8＝入っている。レバー・ボタンは 0〜3＝ついている向き・4＝床。はんてん石・おくれ石は 0〜3＝力を出す向き、おくれの長さは 16・32 の位 ----
defBlock(729, 'hibiki', 'ひびき線', { shape: S_WIRE, tex: 'hibiki_off', hard: 0, sound: 'cloth', support: 'floor', sprite: 'hibiki_i' });
defBlock(730, 'lever', 'レバー', { shape: S_KARA, tex: 'cobble', hard: 0.4, sound: 'wood', support: 'kara', interact: 'lever', sprite: 'lever_i' });
defBlock(731, 'button', 'ボタン', { shape: S_KARA, tex: 'stone', hard: 0.4, sound: 'stone', support: 'kara', interact: 'button', sprite: 'button_i' });
defBlock(732, 'fumiita', 'ふみ板', { shape: S_KARA, tex: 'fumiita', hard: 0.4, tool: 'pick', sound: 'stone', support: 'floor' });
defBlock(733, 'hanten', 'はんてん石', { shape: S_KARA, tex: { top: 'hanten_off', bottom: 'smooth_stone', side: 'kara_side' }, solid: true, hard: 0.4, sound: 'stone', support: 'floor' });
defBlock(734, 'okure', 'おくれ石', { shape: S_KARA, tex: { top: 'okure_off', bottom: 'smooth_stone', side: 'kara_side' }, solid: true, hard: 0.4, sound: 'stone', support: 'floor', interact: 'okure' });
defBlock(735, 'yorumi', 'よる見石', { shape: S_KARA, tex: { top: 'yorumi_off', bottom: 'planks_spruce', side: 'yorumi_side' }, solid: true, hard: 0.6, tool: 'axe', sound: 'wood' });
defBlock(736, 'mihari', '見はり石', { shape: S_KARA, tex: { top: 'mihari_top', bottom: 'mihari_top', side: 'mihari_off' }, solid: true, hard: 2, tool: 'pick', sound: 'stone' });
defBlock(737, 'k_lamp', 'からくりランプ', { tex: 'k_lamp', hard: 0.4, sound: 'glass' });
defBlock(738, 'k_lamp_on', 'からくりランプ', { tex: 'k_lamp_on', hard: 0.4, sound: 'glass', light: 15, drop: 'k_lamp' });
[['stone_bricks', '石レンガ', 'stone', 'pick'], ['planks_oak', '板', 'wood', 'axe'], ['cobble', '丸石', 'stone', 'pick']].forEach(([k, n, s, t], i) => {   // かくし壁：見た目は ふつうの壁
  defBlock(742 + i, 'kabe_o_' + k, 'かくし壁（ひらいている）', { tex: 'kabe_o_' + k, cutout: true, solid: false, opac: 0, hard: 1.5, tool: t, sound: s, drop: 'kabe_' + k });
  defBlock(739 + i, 'kabe_' + k, n + 'の かくし壁', { tex: 'kabe_' + k, hard: 1.5, tool: t, sound: s, kabe: 'kabe_o_' + k });
});
defBlock(745, 'uchidashi', 'うちだし箱', { tex: { top: 'smooth_stone', bottom: 'smooth_stone', side: 'cobble', front: 'uchidashi' }, facing: true, hard: 2.5, tool: 'pick', sound: 'stone', interact: 'chest', ent: 'chest' });
defBlock(746, 'otobako', '音箱', { tex: { top: 'otobako_top', bottom: 'otobako', side: 'otobako' }, hard: 0.8, tool: 'axe', sound: 'wood', interact: 'otobako' });
// サンゴ石（地形の版5の サンゴ礁）
[['momo', 'もも色の'], ['ki', '黄色い'], ['mura', 'むらさきの'], ['ao', '青い']].forEach(([k, n], i) => defBlock(749 + i, 'sango_' + k, n + ' サンゴ石', { tex: 'sango_' + k, hard: 1, tool: 'pick', sound: 'stone', light: 3 }));
// まもりの灯（10e_hearth.js）。meta の 0〜2の位＝段（1〜4）
defBlock(747, 'tomoshibi', 'まもりの灯', { shape: S_KARA, tex: { top: 'tomo_top', bottom: 'tomo_side', side: 'tomo_side' }, solid: true, hard: 3, tool: 'pick', light: 15, sound: 'stone', interact: 'hearth', sprite: 'tomo_i' });
defBlock(748, 'tomoshibi_off', 'きえた まもりの灯', { shape: S_KARA, tex: { top: 'tomo_top', bottom: 'tomo_side', side: 'tomo_side' }, solid: true, hard: 3, tool: 'pick', sound: 'stone', interact: 'hearth', drop: 'tomoshibi' });
// くらしの物（10f_home.js）。形は 05_world.js の kaguParts。sit＝すわれる、wall＝かべに つける
const _kg = (i, k, n, o) => defBlock(i, k, n, Object.assign({ shape: S_KARA, kagu: true, hard: 1, tool: 'axe', sound: 'wood', tex: 'planks_oak' }, o));
_kg(753, 'isu', 'いす', { solid: true, interact: 'sit', sit: true }); _kg(754, 'sofa', 'ソファ', { solid: true, interact: 'sit', sit: true, tex: 'wool_red', sound: 'cloth' }); _kg(755, 'tsukue', 'つくえ', { solid: true });
_kg(756, 'tana', 'かざりだな', { wall: true, support: 'wall', interact: 'kazaru', ent: 'chest', tex: 'planks_spruce' }); _kg(757, 'gaku', 'がく', { wall: true, support: 'wall', interact: 'kazaru', ent: 'chest', tex: 'planks_spruce', hard: 0.5 });
_kg(758, 'tokei', '柱時計', { wall: true, support: 'wall', tex: 'planks_spruce' }); _kg(759, 'ueki', '植木ばち', { solid: true, interact: 'kazaru', ent: 'chest', tex: 'terracotta', sound: 'stone', hard: 0.4 });
_kg(760, 'dai', 'かざり台', { solid: true, interact: 'kazaru', ent: 'chest', tex: 'stone_bricks', sound: 'stone', tool: 'pick', hard: 1.5 });
_kg(761, 'nabe', 'なべ', { solid: true, interact: 'nabe', ent: 'chest', tex: 'smooth_stone', sound: 'stone', tool: 'pick', hard: 1.5, light: 10 });   // 09d_cook.js
_kg(762, 'ooana', 'ためしの大穴', { solid: true, interact: 'ooana', tex: 'stone_bricks', sound: 'stone', tool: 'pick', hard: 2, light: 7 });   // 10h_ana.js
_kg(780, 'e_waku', 'えの がく', { wall: true, support: 'wall', interact: 'pic', ent: 'pic', tex: 'planks_spruce', hard: 0.5 });   // 10n_pic.js
_kg(781, 'michi', 'みちしるべの石', { solid: true, interact: 'michi', ent: 'sign', tex: 'stone_bricks', sound: 'stone', tool: 'pick', hard: 2, light: 9 });   // 10o_michi.js
// 物を運ぶ からくり（05c_hako.js）
_kg(782, 'okuri', 'おくり床', { solid: true, tex: 'smooth_stone', sound: 'stone', tool: 'pick', hard: 0.8 });
_kg(783, 'suikomi', 'すいこみ箱', { solid: true, interact: 'chest', ent: 'chest', tex: 'smooth_stone', sound: 'stone', tool: 'pick', hard: 2 });
_kg(784, 'oshidashi', 'おしだし石', { solid: true, interact: 'oshidashi', tex: 'cobble', sound: 'stone', tool: 'pick', hard: 1.5 });
_kg(785, 'oshi_te', 'おしだし石の手', { solid: true, tex: 'planks_oak', sound: 'wood', tool: 'pick', hard: 1.5, drop: () => [] });
_kg(787, 'subako', 'ハチの巣箱', { solid: true, interact: 'subako', tex: 'planks_oak', hard: 0.8 });   // 09h_naka.js
_kg(786, 'tsumitori', 'つみとり石', { solid: true, interact: 'tsumitori', tex: 'cobble', sound: 'stone', tool: 'pick', hard: 1.5 });
for (let i = 0; i < NB; i++) if (BLOCKS[i] && typeof BLOCKS[i].drop === 'string') BLOCKS[i].drop = B[BLOCKS[i].drop];

// ブロックをそのままアイテムとしても登録（持てないものは除く）
const _noItem = new Set([0, 7, 8, 31, 50, 51, 681, 683, 710, 711, 712, 713, 720, 738, 742, 743, 744, 748]);
for (let i = 1; i < NB; i++) if (BLOCKS[i] && !_noItem.has(i)) defItem(i, BLOCKS[i].key, BLOCKS[i].name, { block: i });
ITEMS[B.bed].stack = 1;

// ---------------- アイテム ----------------
defItem(256, 'stick', '棒', {});
defItem(257, 'coal', '石炭', {});
defItem(258, 'charcoal', '木炭', {});
defItem(259, 'iron_ingot', '鉄インゴット', {});
defItem(260, 'gold_ingot', '金インゴット', {});
defItem(261, 'diamond', 'ダイヤモンド', {});
defItem(262, 'glow_dust', 'ひかりの粉', {});
defItem(264, 'clay_ball', '粘土玉', {});
defItem(265, 'brick', 'レンガのかけら', {});
defItem(266, 'wheat_seeds', '小麦の種', { place: 51 });
defItem(267, 'wheat', '小麦', {});
defItem(268, 'bread', 'パン', { food: [5, 6] });
defItem(269, 'apple', 'リンゴ', { food: [4, 2.4] });
defItem(270, 'golden_apple', '金のリンゴ', { food: [4, 9.6], heal: 10 });
defItem(271, 'raw_pork', '生の豚肉', { food: [3, 1.2] });
defItem(272, 'cooked_pork', '焼き豚', { food: [8, 12] });
defItem(273, 'raw_beef', '生の牛肉', { food: [3, 1.2] });
defItem(274, 'steak', 'ステーキ', { food: [8, 12] });
defItem(275, 'raw_mutton', '生の羊肉', { food: [2, 1.2] });
defItem(276, 'cooked_mutton', '焼いた羊肉', { food: [6, 9.6] });
defItem(277, 'raw_chicken', '生の鶏肉', { food: [2, 1.2] });
defItem(278, 'cooked_chicken', '焼き鳥', { food: [6, 7.2] });
defItem(279, 'feather', '羽根', {});
defItem(280, 'bowl', 'おわん', {});
defItem(281, 'mushroom_stew', 'キノコシチュー', { food: [6, 7.2], stack: 1, leftover: 280 });
defItem(282, 'bucket', 'バケツ', { stack: 16, bucket: 'empty' });
defItem(283, 'water_bucket', '水入りバケツ', { stack: 1, bucket: 'water' });
defItem(284, 'lava_bucket', '溶岩入りバケツ', { stack: 1, bucket: 'lava' });
defItem(285, 'snowball', '雪玉', { stack: 16 });
const _dyes = [['red', '赤'], ['yellow', '黄色'], ['blue', '青'], ['green', '緑'], ['black', '黒'], ['pink', 'ピンク']];
_dyes.forEach(([k, n], i) => defItem(286 + i, 'dye_' + k, n + 'の染料', {}));
defItem(292, 'shadow_shard', 'カゲのかけら', {});
// 足りなかった10色の染料（330〜339）。DYE[c]＝その色の染料の番号
const DYE = [];
{
  let nd = 330;
  COLORS.forEach(([k, n], c) => { if (I['dye_' + k] === undefined) defItem(nd++, 'dye_' + k, n + 'の染料', {}); DYE[c] = I['dye_' + k]; });
}

// ---- べつの世界まわり（340〜） ----
defItem(340, 'flint', '火打ち石', {});
defItem(341, 'flint_steel', '火打ち金', { stack: 1, tool: { type: 'lighter', tier: 0, speed: 1, dur: 64, dmg: 1, mat: 'iron' } });
defItem(342, 'quartz', '白水晶', {});
defItem(343, 'homura_rod', 'ホムラの芯', {});
defItem(344, 'homura_powder', 'ホムラの粉', {});
defItem(345, 'hoshi_eye', 'ほしの目', {});
// ---- 畑と動物（346〜） ----
defItem(346, 'carrot', 'ニンジン', { food: [3, 3.6], place: 710 });
defItem(347, 'potato', 'ジャガイモ', { food: [1, 0.6], place: 711 });
defItem(348, 'baked_potato', '焼きジャガイモ', { food: [5, 6] });
defItem(349, 'pumpkin_seeds', 'カボチャの種', { place: 712 });
defItem(350, 'melon_seeds', 'スイカの種', { place: 713 });
defItem(351, 'melon_slice', 'スイカ', { food: [2, 1.2] });
defItem(352, 'pumpkin_pie', 'パンプキンパイ', { food: [8, 4.8] });
defItem(353, 'shears', 'ハサミ', { stack: 1, tool: { type: 'shears', tier: 0, speed: 1, dur: 238, dmg: 1, mat: 'iron' } });
defItem(354, 'egg', 'たまご', { stack: 16 });
defItem(355, 'fried_egg', '目玉焼き', { food: [4, 4.8] });
defItem(356, 'milk_bucket', 'ミルク入りバケツ', { stack: 1, food: [2, 2.4], leftover: 282, drink: true });
// ---- 弓矢と盾（357〜）。bow_p1・bow_p2 は 弓を引いている絵だけに使う（持ち物には出ない） ----
defItem(357, 'string', '糸', {});
defItem(358, 'arrow', '矢', {});
defItem(359, 'bow', '弓', { stack: 1, tool: { type: 'bow', tier: 0, speed: 1, dur: 384, dmg: 1, mat: 'wood' } });
defItem(360, 'bow_p1', '弓', { stack: 1, hide: true });
defItem(361, 'bow_p2', '弓', { stack: 1, hide: true });
defItem(362, 'shield', '盾', { stack: 1, armor: { slot: 4, def: 0, dur: 336, mat: 'shield' } });   // 防具の5つ目のマス（左手）
defItem(363, 'pop_powder', 'はじけ粉', {});
// ---- 経験値（364〜）。けいけんの玉は 落とし物として世界に出るが、ひろうと 持ち物ではなく 経験値になる ----
defItem(364, 'xp_orb', 'けいけんの玉', { stack: 9999, hide: true });
// ---- くすり（365〜）。POTIONS：[名前, 色, つづく長さ（20＝1秒。0＝その場で効く）, 材料, 説明] ----
defItem(365, 'glass_bottle', 'ガラスびん', { bottle: true });
defItem(366, 'water_bottle', '水入りびん', { stack: 16, food: [0, 0], drink: true, leftover: 365 });
const POTIONS = {
  heal: ['いやしの くすり', '#ff5a7a', 0, 351, '体力が 4つぶん もどる'],
  regen: ['さいせいの くすり', '#ff8fd0', 900, 262, '45秒のあいだ 体力が 少しずつ もどる'],
  speed: ['はやあしの くすり', '#7fd4ff', 3600, 279, '3分のあいだ 足が速くなる'],
  str: ['ちからの くすり', '#b04adf', 3600, 292, '3分のあいだ こうげきが強くなる'],
  fire: ['ひよけの くすり', '#ffa23a', 3600, 687, '3分のあいだ 火や溶岩で ダメージを受けない'],
  night: ['よめの くすり', '#3a55d8', 3600, 346, '3分のあいだ 暗い所が 明るく見える']
};
{ let pi = 367; for (const k in POTIONS) defItem(pi++, 'potion_' + k, POTIONS[k][0], { stack: 16, food: [0, 0], drink: true, leftover: 365, potion: k }); }
defItem(373, 'jade', 'ヒスイ', {});
defItem(374, 'boat', 'ボート', { stack: 1, vehicle: 'boat' });        // 水に「使う」と うかぶ。うかんだボートに「使う」で 乗る
defItem(375, 'cart', 'トロッコ', { stack: 1, vehicle: 'cart' });      // レールに「使う」と 置ける
defItem(376, 'saddle', 'くら', { stack: 1 });                          // なついた ウマに つけると、思いどおりに 走れる
defItem(377, 'glider', 'ソラの羽', { stack: 1, armor: { slot: 1, def: 0, dur: 432, mat: 'glider' }, glide: true });   // よろいのマスに入れる。落ちている時に ジャンプで 滑空
defItem(378, 'star_feather', 'ほしの羽根', {});                        // ソラのはての ホシカゲが ときどき落とす   // 村人との こうかんに使う 緑の石

// 洞窟で とれる物（379〜）
defItem(379, 'kessho_kakera', '水晶のかけら', {});
defItem(380, 'hikari_mi', 'ひかりの実', { food: [2, 1.2], place: 727, eatFx: ['night', 500] });   // 食べると 25秒 暗い所が見える。天井に植えると 明かりになる
defItem(381, 'hone', '骨', {});   // ガイコツが落とす。くだくと こやしになる
defItem(382, 'koyashi', 'こやし', { fert: true });
// ---- 釣り（383〜401）。どこで いつ つれるかは 09b_fish.js の FISH ----
defItem(383, 'rod', '釣りざお', { stack: 1, tool: { type: 'rod', tier: 0, speed: 1, dur: 96, dmg: 1, mat: 'wood' } });
defItem(384, 'aji', 'アジ', { food: [2, 0.6] }); defItem(385, 'saba', 'サバ', { food: [2, 0.8] }); defItem(386, 'tai', 'タイ', { food: [3, 1.5] }); defItem(387, 'katsuo', 'カツオ', { food: [4, 2] });
defItem(388, 'maguro', 'マグロ', { food: [6, 6] }); defItem(389, 'funa', 'フナ', { food: [2, 0.4] }); defItem(390, 'ayu', 'アユ', { food: [2, 0.8] }); defItem(391, 'koi', 'コイ', { food: [3, 1] });
defItem(392, 'namazu', 'ナマズ', { food: [3, 1] }); defItem(393, 'iwana', 'イワナ', { food: [3, 1.2] }); defItem(394, 'fugu', 'フグ', { food: [2, 0.5], poison: 6 });
defItem(395, 'medaka', 'ヒカリメダカ', { food: [1, 0.5], eatFx: ['night', 1200] }); defItem(396, 'tsukiuo', 'ツキウオ', { food: [5, 6], eatFx: ['regen', 400] }); defItem(397, 'nijiuo', 'ニジウオ', { food: [5, 6], eatFx: ['speed', 1200] });
defItem(398, 'yakizakana', '焼き魚', { food: [5, 6] }); defItem(399, 'ooyaki', '大きな焼き魚', { food: [9, 13] });
defItem(400, 'ushio', '魚の しる', { food: [9, 11], stack: 1, leftover: 280 }); defItem(401, 'nagagutsu', '古い長ぐつ', {}); defItem(402, 'rod_h', '釣りざお', { stack: 1, hide: true });   // 402＝人の姿が 手に持つ時の絵（糸なし）   // 作物・苗木・草に使うと 育つ

defItem(403, 'takara_map', '宝の地図', { stack: 1 }); defItem(404, 'shio_mamori', '潮のお守り', { stack: 1 }); defItem(405, 'shoiko', 'しょいこ', { stack: 1, pack: 9 }); defItem(406, 'shoiko2', '大きな しょいこ', { stack: 1, pack: 18 }); defItem(407, 'shoiko3', '旅の しょいこ', { stack: 1, pack: 27 });   // 09c_sea.js。お守り＝持っていると 息が4倍 つづき、泳ぎが はやい

// なべの料理（09d_cook.js）。c＝素材の組み合わせ（組の文字を ならべた物）、h＝図鑑の手がかり
const DISHES = [
  { k: 'd_yose', n: 'よせなべ', f: [10, 14], x: ['regen', 600], c: ['FMV', 'FMM', 'FFM', 'EFF', 'EFV', 'EFM'], h: '海の物と 牧場の物を いっしょに', b: 0, p: ['#c98a4a', '#e8785a', '#f2ede0', '#6aa84f'] },
  { k: 'd_kaisen', n: '海のスープ', f: [9, 13], x: ['speed', 2400], c: ['FFV', 'FFF', 'FVV', 'FKV', 'FFK'], h: '魚が たっぷり', b: 0, p: ['#d8a85a', '#f29a86', '#8fb8d8', '#e8785a'] },
  { k: 'd_nikomi', n: '肉の煮こみ', f: [10, 14], x: ['str', 2400], c: ['MMV', 'MMM', 'MVV', 'KMM'], h: '肉が 主役', b: 0, p: ['#7a3f22', '#a8603a', '#e8923a', '#d8b078'] },
  { k: 'd_curry', n: 'カレー', f: [11, 15], x: ['str', 3600], c: ['MVW', 'MMW'], h: '肉と野菜を 麦と いっしょに', b: 0, p: ['#a86a1c', '#f0e6c8', '#e8923a', '#8a4a22'] },
  { k: 'd_stew', n: '白いシチュー', f: [10, 13], x: ['regen', 900], c: ['KMV', 'KVV'], h: 'ミルクで やさしく煮る', b: 0, p: ['#f0e8d0', '#e8923a', '#c98a6a', '#8fbf5a'] },
  { k: 'd_don', n: '海鮮どんぶり', f: [10, 13], x: ['speed', 3600], c: ['FFW', 'FVW', 'EFW', 'FKW', 'FMW'], h: '魚を 麦に のせて', b: 0, p: ['#f2ede0', '#f2785a', '#d84a4a', '#f2c84a'] },
  { k: 'd_omu', n: 'オムレツ', f: [8, 10], x: ['regen', 500], c: ['EEV', 'EKV', 'EVV', 'EEK', 'EMV', 'EEM', 'EEE', 'EMM', 'EKM'], h: 'たまごが 主役', b: 1, p: ['#d8a02a', '#f6cf4a', '#ffe48a', '#d8402a'] },
  { k: 'd_yasai', n: '野菜スープ', f: [8, 10], x: ['regen', 400], c: ['VVV', 'VVW', 'EVW'], h: '畑だけで 作れる', b: 0, p: ['#d88a3a', '#f0a84a', '#7fb04a', '#e8d8a0'] },
  { k: 'd_hot', n: 'ホットケーキ', f: [8, 9], x: ['speed', 1800], c: ['EKW', 'EEW', 'EWW', 'KWW'], h: '麦・たまご・ミルク', b: 1, p: ['#a8662a', '#e8b45a', '#f6d88a', '#fff2b0'] },
  { k: 'd_pudding', n: 'くだものプリン', f: [8, 7], x: ['regen', 700], c: ['AEK', 'AAK', 'AKK', 'EKK', 'AEE', 'AAE'], h: 'くだものと ミルク', b: 1, p: ['#8a4a1c', '#f2cf6a', '#fae2a0', '#d8402a'] },
  { k: 'd_pie', n: 'くだもののパイ', f: [8, 9], x: ['speed', 2000], c: ['AAW', 'AEW', 'AKW', 'AWW', 'AAA'], h: 'くだものを 麦で つつむ', b: 1, p: ['#a86a2a', '#d8a04a', '#c8402a', '#f0c878'] },
  { k: 'd_pizza', n: 'ごちそうピザ', f: [11, 13], x: ['str', 3000], c: ['KMW', 'KVW', 'EMW'], h: 'ミルクと麦に 肉か野菜', b: 1, p: ['#b8742a', '#e8b04a', '#d8402a', '#6aa84f'] },
  { k: 'd_hikari', n: '光のスープ', f: [7, 9], x: ['night', 4800], c: [], h: 'まっ暗な所で とれる 光る物', b: 0, p: ['#5ad88a', '#c8ffd8', '#8affb0', '#3aa86a'] },
  { k: 'd_hono', n: 'ほのおなべ', f: [9, 12], x: ['fire', 4800], c: [], h: 'べつの世界の 赤い粉を ひとつまみ', b: 0, p: ['#d8401a', '#ff9a3a', '#ffd84a', '#8a1c10'] },
  { k: 'd_gochi', n: '王さまの ごちそう', f: [14, 18], x: ['regen', 900], x2: ['str', 3600], c: [], h: '金のリンゴか、月や にじの夜の 魚', b: 1, p: ['#c89a2a', '#ffe06a', '#fff6c8', '#d84a6a'] },
  { k: 'd_nazo', n: 'なぞの煮こみ', f: [5, 4], c: [], h: 'まぜたら だめな物も ある', b: 0, p: ['#6a5a7a', '#8a7a9a', '#4a4a3a', '#7a8a4a'] }
];
DISHES.forEach((d, i) => defItem(408 + i, d.k, d.n, { stack: 16, food: d.f, eatFx: d.x, eatFx2: d.x2, dish: true }));

const TOOL_MATS = [
  { k: 'wood', n: '木', tier: 1, speed: 2, dur: 60, mat: '#planks' },
  { k: 'stone', n: '石', tier: 2, speed: 4, dur: 132, mat: 4 },
  { k: 'iron', n: '鉄', tier: 3, speed: 6, dur: 251, mat: 259 },
  { k: 'diamond', n: 'ダイヤ', tier: 4, speed: 8, dur: 1562, mat: 261 }
];
const TOOL_TYPES = [
  { k: 'pick', n: 'のツルハシ', dmg: 2 }, { k: 'axe', n: 'のオノ', dmg: 3 }, { k: 'shovel', n: 'のシャベル', dmg: 1.5 },
  { k: 'sword', n: 'の剣', dmg: 4 }, { k: 'hoe', n: 'のクワ', dmg: 1 }
];
TOOL_MATS.forEach((m, mi) => TOOL_TYPES.forEach((t, ti) => {
  defItem(300 + mi * 5 + ti, m.k + '_' + t.k, m.n + t.n, { stack: 1, tool: { type: t.k, tier: m.tier, speed: m.speed, dur: m.dur, dmg: t.dmg + mi, mat: m.k } });
}));
// 大穴の 特別な武器（10h_ana.js）：強さを ならさず、それぞれ 使いどころを かえる
defItem(424, 'kazakiri', '風切りの小太刀', { stack: 1, tool: { type: 'sword', tier: 3, speed: 2, dur: 700, dmg: 3.5, mat: 'iron', cool: 0.13, quick: true }, tip: 'とても はやく ふれる' });
defItem(425, 'oozuchi', '大岩のつち', { stack: 1, tool: { type: 'sword', tier: 3, speed: 2, dur: 500, dmg: 15, mat: 'stone', cool: 1.25, slam: true }, tip: 'おそいが、まわりの敵も ふきとばす' });
defItem(426, 'hoshigari', '星がりのカマ', { stack: 1, tool: { type: 'sword', tier: 4, speed: 2, dur: 900, dmg: 8, mat: 'diamond', cool: 0.42, drain: true }, tip: '敵を たおすと ハート1つ もどる' });
// 廃坑の おくの 宝：かべを 3×3マス まとめて ほる（しゃがむと 1マスだけ）。作れない
defItem(427, 'oyakata', '親方のツルハシ', { stack: 1, tool: { type: 'pick', tier: 3, speed: 6, dur: 2600, dmg: 5, mat: 'iron', wide: true }, tip: '3×3マスを まとめて ほる（しゃがむと 1マス）' });
// さしがね：むけた面と つながった 同じブロックを まとめて 1だん のばす（09e_wand.js）
defItem(429, 'utsushi', 'うつし箱', { stack: 1, tip: '使うと けしきを 写真に とる（しゃがんで使うと アルバム）' });
defItem(430, 'hachimitsu', 'はちみつ', { food: [5, 8], tip: '巣箱で とれる。よく きく' });
defItem(428, 'sashigane', 'さしがね', { stack: 1, tool: { type: 'wand', tier: 0, speed: 1, dur: 600, dmg: 1, mat: 'iron' }, tip: 'かべや床を まとめて のばす（しゃがむと 横1列）' });
const ARMOR_MATS = [
  { k: 'iron', n: '鉄', def: [2, 6, 5, 2], dur: [165, 240, 225, 195], mat: 259 },
  { k: 'diamond', n: 'ダイヤ', def: [3, 8, 6, 3], dur: [363, 528, 495, 429], mat: 261 }
];
// 身につけている防具を 1つの数に（姿に出す用。マスごとに2ビット：0＝なし、1〜＝素材の番号+1）
function armorCode(arr) { let c = 0; for (let i = 0; i < 4; i++) { const a = arr[i]; if (a && ITEMS[a.id] && ITEMS[a.id].armor) c |= ((ARMOR_MATS.findIndex(m => m.k === ITEMS[a.id].armor.mat) + 1) & 3) << (i * 2); } return c; }
const ARMOR_RGB = [[0.82, 0.82, 0.85], [0.42, 0.9, 0.86]];   // 鉄・ダイヤ
const ARMOR_TYPES = [['helmet', 'のかぶと'], ['chest', 'のよろい'], ['legs', 'のズボン'], ['boots', 'のくつ']];
ARMOR_MATS.forEach((m, mi) => ARMOR_TYPES.forEach(([k, n], pi) => {
  defItem(320 + mi * 4 + pi, m.k + '_' + k, m.n + n, { stack: 1, armor: { slot: pi, def: m.def[pi], dur: m.dur[pi], mat: m.k } });
}));

// ---------------- 分類（どれでも使える材料） ----------------
const TAGS = {
  '#planks': _woods.map(w => w[4]).concat([695]),
  '#log': _woods.map(w => w[2]),
  '#wool': WOOL.slice(),
  '#coal': [257, 258]
};
const TAG_NAMES = { '#planks': '板（どの木でも）', '#log': '原木（どの木でも）', '#wool': '羊毛（何色でも）', '#coal': '石炭か木炭' };
function specMatch(spec, id) { return typeof spec === 'number' ? spec === id : TAGS[spec].indexOf(id) >= 0; }

// ---------------- クラフトのレシピ ----------------
const RECIPES = [];
function shaped(out, n, rows, key, cat) {
  const need = new Map();
  for (const row of rows) for (const ch of row) if (ch !== ' ') need.set(key[ch], (need.get(key[ch]) || 0) + 1);
  const w = Math.max(...rows.map(r => r.length));
  RECIPES.push({ out, n, rows: rows.map(r => r.padEnd(w, ' ')), key, cat, need: [...need.entries()], table: rows.length > 2 || w > 2 });
}
function shapeless(out, n, list, cat) {
  const need = new Map();
  for (const s of list) need.set(s, (need.get(s) || 0) + 1);
  RECIPES.push({ out, n, list, cat, need: [...need.entries()], table: list.length > 4 });
}
for (const [k, , logId, , plankId] of _woods) shapeless(plankId, 4, [logId], 'block');
shaped(I.stick, 4, ['P', 'P'], { P: '#planks' }, 'misc');
shaped(B.crafting_table, 1, ['PP', 'PP'], { P: '#planks' }, 'block');
shaped(B.torch, 4, ['C', 'S'], { C: '#coal', S: I.stick }, 'misc');
shaped(B.furnace, 1, ['CCC', 'C C', 'CCC'], { C: B.cobble }, 'block');
shaped(B.chest, 1, ['PPP', 'P P', 'PPP'], { P: '#planks' }, 'block');
TOOL_MATS.forEach((m, mi) => {
  const k = { M: m.mat, S: I.stick }, base = 300 + mi * 5;
  shaped(base + 0, 1, ['MMM', ' S ', ' S '], k, 'tool');
  shaped(base + 1, 1, ['MM', 'MS', ' S'], k, 'tool');
  shaped(base + 2, 1, ['M', 'S', 'S'], k, 'tool');
  shaped(base + 3, 1, ['M', 'M', 'S'], k, 'tool');
  shaped(base + 4, 1, ['MM', ' S', ' S'], k, 'tool');
});
ARMOR_MATS.forEach((m, mi) => {
  const k = { M: m.mat }, base = 320 + mi * 4;
  shaped(base + 0, 1, ['MMM', 'M M'], k, 'tool');
  shaped(base + 1, 1, ['M M', 'MMM', 'MMM'], k, 'tool');
  shaped(base + 2, 1, ['MMM', 'M M', 'M M'], k, 'tool');
  shaped(base + 3, 1, ['M M', 'M M'], k, 'tool');
});
shaped(I.bucket, 1, ['I I', ' I '], { I: I.iron_ingot }, 'tool');
shaped(B.bed, 1, ['WWW', 'PPP'], { W: '#wool', P: '#planks' }, 'block');
B.door_oak = B.door;
_woods.forEach(([k, , , , plank]) => shaped(B['door_' + k], 3, ['PP', 'PP', 'PP'], { P: plank }, 'build'));
shaped(B.ladder, 3, ['S S', 'SSS', 'S S'], { S: I.stick }, 'block');
shaped(B.stone_bricks, 4, ['SS', 'SS'], { S: B.stone }, 'block');
shaped(B.sandstone, 1, ['SS', 'SS'], { S: B.sand }, 'block');
shaped(B.bricks, 1, ['BB', 'BB'], { B: I.brick }, 'block');
shaped(B.clay, 1, ['CC', 'CC'], { C: I.clay_ball }, 'block');
shaped(B.snow_block, 1, ['SS', 'SS'], { S: I.snowball }, 'block');
shaped(B.glow_block, 1, ['GG', 'GG'], { G: I.glow_dust }, 'block');
shaped(B.iron_block, 1, ['III', 'III', 'III'], { I: I.iron_ingot }, 'block');
shaped(B.gold_block, 1, ['III', 'III', 'III'], { I: I.gold_ingot }, 'block');
shaped(B.diamond_block, 1, ['III', 'III', 'III'], { I: I.diamond }, 'block');
shapeless(I.koyashi, 3, [I.hone], 'misc');
shapeless(I.iron_ingot, 9, [B.iron_block], 'misc');
shapeless(I.gold_ingot, 9, [B.gold_block], 'misc');
shapeless(I.diamond, 9, [B.diamond_block], 'misc');
shaped(I.bread, 1, ['WWW'], { W: I.wheat }, 'food');
shaped(I.bowl, 4, ['P P', ' P '], { P: '#planks' }, 'food');
shapeless(I.mushroom_stew, 1, [I.bowl, B.mushroom_brown, B.mushroom_red], 'food');
shaped(I.golden_apple, 1, ['GGG', 'GAG', 'GGG'], { G: I.gold_ingot, A: I.apple }, 'food');
shapeless(I.dye_red, 2, [B.flower_red], 'misc');
shapeless(I.dye_yellow, 2, [B.flower_yellow], 'misc');
shapeless(I.dye_blue, 2, [B.flower_blue], 'misc');
shapeless(I.dye_black, 2, ['#coal'], 'misc');
shapeless(I.dye_pink, 2, [I.dye_red, B.flower_white], 'misc');
// ---- 色 ----
shapeless(I.dye_white, 2, [B.flower_white], 'color');
shapeless(I.dye_orange, 2, [B.flower_orange], 'color');
shapeless(I.dye_purple, 2, [B.flower_purple], 'color');
shapeless(I.dye_orange, 2, [I.dye_red, I.dye_yellow], 'color');
shapeless(I.dye_purple, 2, [I.dye_red, I.dye_blue], 'color');
shapeless(I.dye_pink, 2, [I.dye_red, I.dye_white], 'color');
shapeless(I.dye_magenta, 2, [I.dye_purple, I.dye_pink], 'color');
shapeless(I.dye_lightblue, 2, [I.dye_blue, I.dye_white], 'color');
shapeless(I.dye_lime, 2, [I.dye_green, I.dye_white], 'color');
shapeless(I.dye_gray, 2, [I.dye_black, I.dye_white], 'color');
shapeless(I.dye_lightgray, 2, [I.dye_gray, I.dye_white], 'color');
shapeless(I.dye_cyan, 2, [I.dye_blue, I.dye_green], 'color');
shapeless(I.dye_brown, 2, [I.dye_orange, I.dye_black], 'color');
COLORS.forEach(([k], c) => {
  if (c) shapeless(WOOL[c], 1, [B.wool_white, DYE[c]], 'color');
  shaped(CARPET[c], 3, ['WW'], { W: WOOL[c] }, 'color');
  shapeless(CONCRETE[c], 8, [B.sand, B.sand, B.sand, B.sand, B.gravel, B.gravel, B.gravel, B.gravel, DYE[c]], 'color');
  shaped(CGLASS[c], 8, ['GGG', 'GDG', 'GGG'], { G: B.glass, D: DYE[c] }, 'color');
  if (TERRA[c] !== B.terracotta_red && TERRA[c] !== B.terracotta_yellow) shaped(TERRA[c], 8, ['TTT', 'TDT', 'TTT'], { T: B.terracotta, D: DYE[c] }, 'color');
});
// ---- 形のあるブロック ----
_mats.forEach(([k, , base]) => {
  shaped(B['stairs_' + k], 4, ['M  ', 'MM ', 'MMM'], { M: base }, 'build');
  shaped(B['slab_' + k], 6, ['MMM'], { M: base }, 'build');
});
_woods.forEach(([k, , , , plank]) => {
  shaped(B['fence_' + k], 3, ['PSP', 'PSP'], { P: plank, S: I.stick }, 'build');
  shaped(B['gate_' + k], 1, ['SPS', 'SPS'], { P: plank, S: I.stick }, 'build');
  shaped(B['trapdoor_' + k], 2, ['PPP', 'PPP'], { P: plank }, 'build');
});
for (const k of ['cobble', 'mossy_cobble', 'stone_bricks', 'bricks', 'sandstone']) shaped(B['wall_' + k], 6, ['MMM', 'MMM'], { M: B[k] }, 'build');
shaped(B.glass_pane, 16, ['GGG', 'GGG'], { G: B.glass }, 'build');
shaped(B.iron_bars, 16, ['III', 'III'], { I: I.iron_ingot }, 'build');
shaped(B.isu, 2, ['P  ', 'PPP', 'S S'], { P: '#planks', S: I.stick }, 'build'); shaped(B.sofa, 1, ['W W', 'WWW', 'PPP'], { W: '#wool', P: '#planks' }, 'build'); shaped(B.tsukue, 2, ['PPP', 'S S', 'S S'], { P: '#planks', S: I.stick }, 'build');
shaped(B.tana, 2, ['PPP', 'S S'], { P: '#planks', S: I.stick }, 'build'); shaped(B.gaku, 2, ['SSS', 'SWS', 'SSS'], { S: I.stick, W: '#wool' }, 'build'); shaped(B.tokei, 1, ['PPP', 'PGP', 'PIP'], { P: '#planks', G: I.gold_ingot, I: I.iron_ingot }, 'build');
shaped(B.ueki, 2, ['C C', ' C '], { C: I.brick }, 'build'); shaped(B.dai, 2, ['BBB', ' B ', 'BBB'], { B: B.stone_bricks }, 'build');
shaped(I.shoiko, 1, ['TWT', 'SCS', 'SSS'], { T: I.string, W: '#wool', S: I.stick, C: B.chest }, 'tool'); shaped(I.shoiko2, 1, ['TWT', 'ICI', 'IWI'], { T: I.string, W: '#wool', I: I.iron_ingot, C: B.chest }, 'tool'); shaped(I.shoiko3, 1, ['TWT', 'JCJ', 'JDJ'], { T: I.string, W: '#wool', J: I.jade, D: I.diamond, C: B.chest }, 'tool');
shaped(B.ooana, 1, ['CIC', 'IJI', 'CIC'], { C: B.stone_bricks, I: I.iron_ingot, J: I.jade }, 'tool');
shaped(B.nabe, 1, ['C C', 'CCC', ' F '], { C: B.cobble, F: B.campfire }, 'food');
shaped(B.sign, 3, ['PPP', 'PPP', ' S '], { P: '#planks', S: I.stick }, 'build');
// ---- 明かり・かざり ----
shapeless(B.lantern, 2, [I.iron_ingot, B.torch, B.glass], 'block');
shapeless(B.chochin, 1, [B.torch, B.wool_red, I.stick], 'block');
shaped(B.campfire, 1, [' S ', 'SCS', 'LLL'], { S: I.stick, C: '#coal', L: '#log' }, 'block');
shaped(B.crystal_lamp, 2, ['GDG', 'DDD', 'GDG'], { G: B.glass, D: I.glow_dust }, 'block');
shaped(B.hay, 1, ['WWW', 'WWW', 'WWW'], { W: I.wheat }, 'block');
shapeless(I.wheat, 9, [B.hay], 'misc');
shaped(B.granite_smooth, 4, ['XX', 'XX'], { X: B.granite }, 'block');
shaped(B.diorite_smooth, 4, ['XX', 'XX'], { X: B.diorite }, 'block');
shaped(B.andesite_smooth, 4, ['XX', 'XX'], { X: B.andesite }, 'block');
shaped(B.chiseled_bricks, 1, ['S', 'S'], { S: B.slab_stone_bricks }, 'block');
shapeless(B.mossy_bricks, 1, [B.stone_bricks, B.vine], 'block');
shapeless(B.mossy_bricks, 1, [B.stone_bricks, B.moss], 'block');
shaped(B.chiseled_sandstone, 1, ['S', 'S'], { S: B.slab_sandstone }, 'block');
shaped(B.red_sandstone, 1, ['SS', 'SS'], { S: B.red_sand }, 'block');
shaped(B.terracotta_red, 8, ['TTT', 'TDT', 'TTT'], { T: B.terracotta, D: I.dye_red }, 'block');
shaped(B.terracotta_yellow, 8, ['TTT', 'TDT', 'TTT'], { T: B.terracotta, D: I.dye_yellow }, 'block');
shaped(B.coarse_dirt, 4, ['DG', 'GD'], { D: B.dirt, G: B.gravel }, 'block');
shapeless(B.mossy_cobble, 1, [B.cobble, B.vine], 'block');
shapeless(B.mossy_cobble, 1, [B.cobble, B.moss], 'block');
shaped(B.altar, 1, ['OSO', 'SDS', 'OSO'], { O: B.obsidian, S: I.shadow_shard, D: I.diamond }, 'block');

// ---- 畑と動物 ----
shaped(B.michi, 1, [' K ', 'BIB', 'BBB'], { K: I.kessho_kakera, I: I.iron_ingot, B: B.stone_bricks }, 'tool'); shaped(B.michi, 1, [' D ', 'BGB', 'BBB'], { D: I.glow_dust, G: I.gold_ingot, B: B.stone_bricks }, 'tool');
shaped(I.utsushi, 1, ['PIP', 'PGP', 'PPP'], { P: '#planks', I: I.iron_ingot, G: B.glass }, 'tool'); shaped(B.e_waku, 2, ['SSS', 'SPS', 'SSS'], { S: I.stick, P: '#planks' }, 'build');
shaped(I.sashigane, 1, ['I  ', 'I  ', 'SII'], { S: I.stick, I: I.iron_ingot }, 'tool');
shaped(I.shears, 1, [' I', 'I '], { I: I.iron_ingot }, 'tool');
shapeless(I.pumpkin_seeds, 4, [B.pumpkin], 'food');
shapeless(I.melon_seeds, 1, [I.melon_slice], 'food');
shaped(B.melon, 1, ['MMM', 'MMM', 'MMM'], { M: I.melon_slice }, 'food');
shapeless(B.jack_lantern, 1, [B.pumpkin, B.torch], 'block');
shapeless(I.pumpkin_pie, 1, [B.pumpkin, I.egg, I.wheat], 'food');
// ---- 弓矢と盾 ----
shaped(I.bow, 1, [' SI', 'S I', ' SI'], { S: I.stick, I: I.string }, 'tool');
shaped(I.arrow, 4, ['F', 'S', 'E'], { F: B.tsurara, S: I.stick, E: I.feather }, 'tool');
shaped(B.crystal_lamp, 2, [' K ', 'KTK', ' K '], { K: I.kessho_kakera, T: B.torch }, 'block');
shaped(B.kessho_block, 1, ['KK', 'KK'], { K: I.kessho_kakera }, 'block');
shaped(I.arrow, 4, ['F', 'S', 'E'], { F: I.flint, S: I.stick, E: I.feather }, 'tool');
shaped(B.tomoshibi, 1, ['CTC', 'BBB', ' B '], { C: I.coal, T: B.torch, B: B.stone_bricks }, 'block');
// からくり：スイッチ・かくし壁は 木と石だけで作れる。線から先は ひかりの粉か 水晶のかけら
shaped(B.lever, 1, ['T', 'C'], { T: I.stick, C: B.cobble }, 'kara'); shapeless(B.button, 1, [B.stone], 'kara'); shaped(B.fumiita, 1, ['SS'], { S: B.stone }, 'kara');
shaped(B.kabe_stone_bricks, 2, ['WT', 'TW'], { W: B.stone_bricks, T: I.stick }, 'kara'); shaped(B.kabe_planks_oak, 2, ['WT', 'TW'], { W: B.planks_oak, T: I.stick }, 'kara'); shaped(B.kabe_cobble, 2, ['WT', 'TW'], { W: B.cobble, T: I.stick }, 'kara');
shaped(B.subako, 1, ['PPP', 'FWF', 'PPP'], { P: '#planks', F: B.flower_yellow, W: I.wheat }, 'food');
shaped(B.suikomi, 1, ['I I', 'IHI', ' I '], { I: I.iron_ingot, H: B.chest }, 'kara');
for (const g of [I.glow_dust, I.kessho_kakera]) {
  shapeless(B.hibiki, 12, [I.iron_ingot, g], 'kara'); shaped(B.k_lamp, 2, [' G ', 'GDG', ' G '], { G: B.glass, D: g }, 'kara'); shaped(B.hanten, 1, ['TD', 'SS'], { T: B.torch, D: g, S: B.stone }, 'kara'); shaped(B.okure, 1, ['DTD', 'SSS'], { T: I.stick, D: g, S: B.stone }, 'kara');
  shaped(B.yorumi, 1, ['GGG', 'DDD', 'PPP'], { G: B.glass, D: g, P: '#planks' }, 'kara'); shaped(B.mihari, 1, ['CCC', 'DID', 'CCC'], { C: B.cobble, D: g, I: I.iron_ingot }, 'kara'); shaped(B.okuri, 6, ['PPP', 'IDI'], { P: '#planks', I: I.iron_ingot, D: g }, 'kara'); shaped(B.oshidashi, 1, ['PPP', 'CIC', 'CDC'], { P: '#planks', C: B.cobble, I: I.iron_ingot, D: g }, 'kara'); shaped(B.tsumitori, 1, ['I I', 'CDC', 'CCC'], { I: I.iron_ingot, C: B.cobble, D: g }, 'kara'); shaped(B.uchidashi, 1, ['CCC', 'CBC', 'CDC'], { C: B.cobble, B: I.bow, D: g }, 'kara'); shaped(B.otobako, 1, ['PPP', 'PDP', 'PPP'], { P: '#planks', D: g }, 'kara');
}
shaped(I.rod, 1, ['  S', ' SI', 'S I'], { S: I.stick, I: I.string }, 'tool');
for (const f of [I.aji, I.saba, I.tai, I.funa, I.ayu, I.koi, I.iwana, I.fugu, I.namazu]) shapeless(I.ushio, 1, [I.bowl, f, I.carrot, B.mushroom_brown], 'food');
shapeless(I.koyashi, 2, [I.nagagutsu], 'misc');
shaped(I.shield, 1, ['PIP', 'PPP', ' P '], { P: '#planks', I: I.iron_ingot }, 'tool');
shaped(I.boat, 1, ['P P', 'PPP'], { P: '#planks' }, 'tool');
shaped(I.cart, 1, ['I I', 'III'], { I: I.iron_ingot }, 'tool');
shaped(B.rail, 16, ['I I', 'ISI', 'I I'], { I: I.iron_ingot, S: I.stick }, 'tool');
shaped(B.rail_fast, 6, ['G G', 'GSG', 'GDG'], { G: I.gold_ingot, S: I.stick, D: I.glow_dust }, 'tool');
shaped(I.saddle, 1, ['WWW', 'S S', 'I I'], { W: '#wool', S: I.string, I: I.iron_ingot }, 'tool');
shaped(I.glider, 1, ['FSF', 'FFF', 'F F'], { F: I.star_feather, S: I.string }, 'tool');
shaped(B.hajike_box, 1, ['PSP', 'SPS', 'PSP'], { P: I.pop_powder, S: B.sand }, 'block');
shaped(B.wool_white, 1, ['SS', 'SS'], { S: I.string }, 'block');
// ---- 経験値と力・くすり ----
shaped(I.glass_bottle, 3, ['G G', ' G '], { G: B.glass }, 'food');
for (const k in POTIONS) { const out = I['potion_' + k], ing = POTIONS[k][3]; shapeless(out, 1, [I.water_bottle, I.homura_powder, ing], 'food'); shapeless(out, 3, [I.water_bottle, I.water_bottle, I.water_bottle, I.homura_powder, ing], 'food'); }
shaped(B.ench_table, 1, [' G ', 'DOD', 'OOO'], { G: I.glow_dust, D: I.diamond, O: B.obsidian }, 'block');
// ---- べつの世界 ----
shapeless(I.flint_steel, 1, [I.iron_ingot, I.flint], 'tool');
shapeless(I.homura_powder, 2, [I.homura_rod], 'misc');
shapeless(I.hoshi_eye, 1, [I.homura_powder, I.shadow_shard], 'misc');
shaped(B.sora_frame, 1, ['E', 'O'], { E: I.hoshi_eye, O: B.obsidian }, 'block');
shapeless(B.planks_aobi, 4, [B.aobi_stem], 'block');
shaped(B.yake_bricks, 4, ['XX', 'XX'], { X: B.yakeishi }, 'block');
shaped(B.quartz_block, 1, ['QQ', 'QQ'], { Q: I.quartz }, 'block');
shaped(B.sora_bricks, 4, ['XX', 'XX'], { X: B.soraishi }, 'block');
shaped(B.magma, 1, ['PP', 'PP'], { P: I.homura_powder }, 'block');
[['yake_bricks', 'yake_bricks'], ['quartz', 'quartz_block'], ['sora_bricks', 'sora_bricks']].forEach(([k, bk]) => {
  shaped(B['stairs_' + k], 4, ['M  ', 'MM ', 'MMM'], { M: B[bk] }, 'build');
  shaped(B['slab_' + k], 6, ['MMM'], { M: B[bk] }, 'build');
});
shaped(B.fence_yake, 6, ['MMM', 'MMM'], { M: B.yake_bricks }, 'build');
shaped(B.wall_yake_bricks, 6, ['MMM', 'M M'], { M: B.yake_bricks }, 'build');
shaped(B.wall_sora_bricks, 6, ['MMM', 'MMM'], { M: B.sora_bricks }, 'build');

// ---------------- かまど ----------------
const SMELT = {};
SMELT[B.ore_iron] = [I.iron_ingot, 1]; for (const f of [I.aji, I.saba, I.funa, I.ayu, I.iwana, I.fugu, I.koi, I.medaka]) SMELT[f] = [I.yakizakana, 1]; for (const f of [I.tai, I.katsuo, I.namazu]) SMELT[f] = [I.ooyaki, 1]; SMELT[I.maguro] = [I.ooyaki, 3]; SMELT[B.ore_gold] = [I.gold_ingot, 1];
SMELT[B.sand] = [B.glass, 1]; SMELT[B.red_sand] = [B.glass, 1]; SMELT[B.cobble] = [B.stone, 1]; SMELT[B.clay] = [B.terracotta, 1];
for (const id of TAGS['#log']) SMELT[id] = [I.charcoal, 1];
SMELT[I.clay_ball] = [I.brick, 1]; SMELT[B.cactus] = [I.dye_green, 1];
SMELT[B.stone_bricks] = [B.cracked_bricks, 1]; SMELT[B.stone] = [B.smooth_stone, 1]; SMELT[B.sandstone] = [B.smooth_sandstone, 1];
SMELT[I.raw_pork] = [I.cooked_pork, 1]; SMELT[I.raw_beef] = [I.steak, 1];
SMELT[I.raw_mutton] = [I.cooked_mutton, 1]; SMELT[I.raw_chicken] = [I.cooked_chicken, 1];
SMELT[B.ore_coal] = [I.coal, 1]; SMELT[B.ore_diamond] = [I.diamond, 1]; SMELT[B.ore_quartz] = [I.quartz, 1];
SMELT[I.potato] = [I.baked_potato, 1]; SMELT[I.egg] = [I.fried_egg, 1];
const FUEL = {};   // 燃える時間（秒）。1こ焼くのに10秒
FUEL[I.coal] = 80; FUEL[I.charcoal] = 80; FUEL[I.stick] = 5; FUEL[I.lava_bucket] = 1000;
for (const id of TAGS['#planks']) FUEL[id] = 15;
for (const id of TAGS['#log']) FUEL[id] = 15;
for (const w of _woods) FUEL[w[5]] = 5;
FUEL[B.crafting_table] = 15; FUEL[B.chest] = 15; FUEL[B.ladder] = 15; FUEL[I.bowl] = 5; FUEL[B.sign] = 10;
_woods.forEach(([k], w) => { FUEL[B['door_' + k]] = 10; FUEL[B['fence_' + k]] = 15; FUEL[B['gate_' + k]] = 15; FUEL[B['trapdoor_' + k]] = 15; FUEL[B['stairs_' + k]] = 15; FUEL[B['slab_' + k]] = 7; });
for (const id of WOOL) FUEL[id] = 5; for (const id of CARPET) FUEL[id] = 3;
for (let t = 0; t < 5; t++) FUEL[300 + t] = 10;
FUEL[I.homura_rod] = 120;
const SMELT_TIME = 200;   // 1こ焼くのにかかる時間（1秒=20）

function itemName(id) { return ITEMS[id] ? ITEMS[id].name : '？'; }
function maxStack(id) { return ITEMS[id] ? ITEMS[id].stack : 64; }

// ---------------- 動物の好物 ----------------
const FISH_FOOD = [I.aji, I.saba, I.tai, I.katsuo, I.funa, I.ayu, I.koi, I.iwana, I.medaka, I.namazu, I.yakizakana];
const MOB_FOOD = { neko: FISH_FOOD, pengin: FISH_FOOD, yagi: [267], cow: [267], sheep: [267], pig: [346, 347], chicken: [266, 349, 350], horse: [269, 346, 267] };   // 小麦／ニンジン・ジャガイモ／種
const MEATS = [271, 272, 273, 274, 275, 276, 277, 278];
// 経験値：次のレベルまでに いる数（本家と同じ式）／鉱石をほった時の数 [少ない, 多い]／かまどから取り出した時の1こあたり
function xpNeed(lv) { return lv >= 30 ? 112 + (lv - 30) * 9 : lv >= 15 ? 37 + (lv - 15) * 5 : 7 + lv * 2; }
const ORE_HINT = {}; for (const [k, c] of [['ore_coal', [0.75, 0.75, 0.8]], ['ore_iron', [1, 0.72, 0.52]], ['ore_gold', [1, 0.85, 0.3]], ['ore_diamond', [0.4, 1, 0.95]], ['ore_glow', [1, 0.95, 0.5]]]) if (B[k]) ORE_HINT[B[k]] = c;   // 近くに うまっている時の きらめきの色
const ITEM_NAME = (id) => isBlk(id) ? BLOCKS[id].name : ITEMS[id].name;
const XP_ORE = {}; XP_ORE[22] = [0, 2]; XP_ORE[25] = [3, 7]; XP_ORE[26] = [1, 4]; XP_ORE[685] = [2, 5];
// ---- 力をこめる（エンチャント） ----
// 持ち物の d：下の16ビット＝すりへり、その上に「力」のわく4つ（3ビットずつ＝レベル0〜7）。
// d を そのまま運ぶ所（落とし物・チェスト・通信・セーブ）は 何も変えなくてよい。すりへりを読む所だけ itemDmg() を通す
function itemDmg(d) { return d & 0xFFFF; }
function enchOf(d, k) { return k < 0 ? 0 : (d >> (16 + k * 3)) & 7; }
function enchSet(d, k, lv) { return (d & ~(7 << (16 + k * 3))) | ((lv & 7) << (16 + k * 3)); }
function enchAny(d) { return (d >>> 16) !== 0; }
// 種類ごとの「力」：[名前, いちばん上のレベル, 説明]。ならび順＝わくの番号（変えない）
const ENCH = {
  sword: [['するどさ', 4, 'こうげきが強くなる'], ['もえる刃', 2, 'たたいた相手が もえる'], ['おしかえし', 2, '相手を 遠くへ とばす'], ['えものふやし', 3, 'たおした時の 落とし物がふえる']],
  tool: [['はやほり', 4, 'ほるのが速くなる'], ['じょうぶ', 3, 'すりへりにくい'], ['ほりあて', 3, '鉱石から 多く出る']],
  bow: [['つよ弓', 4, '矢が強くなる'], ['火の矢', 1, '矢が当たった相手が もえる'], ['じょうぶ', 3, 'すりへりにくい']],
  armor: [['まもり', 4, 'ダメージがへる'], ['じょうぶ', 3, 'すりへりにくい'], ['ふわり', 3, '落ちた時のダメージがへる']],
  shield: [['じょうぶ', 3, 'すりへりにくい']]
};
const ENCH_UNBR = { tool: 1, bow: 2, armor: 1, shield: 0 };   // 「じょうぶ」が入っている わく
function enchKind(id) {
  const d = ITEMS[id]; if (!d) return null;
  if (d.tool) { const t = d.tool.type; return t === 'sword' ? 'sword' : t === 'bow' ? 'bow' : (t === 'pick' || t === 'axe' || t === 'shovel' || t === 'hoe' || t === 'shears') ? 'tool' : null; }
  if (d.armor) return d.armor.slot === 4 ? 'shield' : 'armor';
  return null;
}
function unbrLv(id, d) { const k = enchKind(id); return k && ENCH_UNBR[k] !== undefined ? enchOf(d, ENCH_UNBR[k]) : 0; }
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
function enchList(id, d) { const kind = enchKind(id), out = []; if (kind && enchAny(d)) ENCH[kind].forEach((e, k) => { const lv = enchOf(d, k); if (lv) out.push(e[0] + (e[1] > 1 ? ' ' + ROMAN[lv] : '')); }); return out; }
// 台で こめられる力（段 0〜2）を決める。種が同じなら いつも同じ答え（えらぶ前に 1つだけ見せるため）
function enchRoll(id, tier, seed) {
  const kind = enchKind(id); if (!kind) return 0;
  const rng = mulberry32((seed ^ (id * 7919) ^ ((tier + 1) * 104729)) >>> 0), list = ENCH[kind]; let d = 0;
  const cand = list.map((e, k) => k).filter(k => !(kind === 'armor' && k === 2 && ITEMS[id].armor.slot !== 3));   // 「ふわり」は くつだけ
  const n = Math.min(cand.length, 1 + (tier >= 1 && rng() < 0.45 ? 1 : 0) + (tier >= 2 && rng() < 0.4 ? 1 : 0));
  for (let i = 0; i < n; i++) { const k = cand.splice(Math.floor(rng() * cand.length), 1)[0], mx = list[k][1]; d = enchSet(d, k, clamp(Math.round(mx * (0.3 + tier * 0.3) + rng() * 0.9 - 0.2), 1, mx)); }
  return d;
}
const ENCH_NEED = [5, 12, 20];   // その段に いるレベル（使うのは 段+1 レベルと ひかりの粉 段+1 こ）
const XP_SMELT = {}; XP_SMELT[I.iron_ingot] = 0.7; XP_SMELT[I.gold_ingot] = 1; XP_SMELT[I.quartz] = 0.2;
for (const k of ['cooked_pork', 'steak', 'cooked_mutton', 'cooked_chicken', 'baked_potato', 'fried_egg']) if (I[k] !== undefined) XP_SMELT[I[k]] = 0.35;

// ---- 村人（サトビト）の しごとと こうかん ----
const VJOBS = ['はたけの人', 'かじや', 'かりうど', 'ものしり'];
// その村人の こうかんの一覧。[わたす物, 数, もらう物, 数, 1日に できる回数]。vs＝村人ごとの番号（下2ビットが しごと）
function tradesOf(vs) {
  const r = mulberry32(vs >>> 0), pk = (a, b) => r() < 0.5 ? a : b, J = I.jade;
  switch (vs & 3) {
    case 0: return [[I.wheat, 16, J, 1, 6], pk([I.carrot, 14, J, 1, 6], [I.potato, 14, J, 1, 6]), pk([B.pumpkin, 5, J, 1, 4], [B.melon, 4, J, 1, 4]),
      [J, 1, I.bread, 4, 6], pk([J, 1, I.apple, 3, 6], [J, 2, I.pumpkin_pie, 3, 4]), [J, 6, I.golden_apple, 1, 2]];
    case 1: return [[I.coal, 12, J, 1, 6], [I.iron_ingot, 4, J, 1, 6], pk([J, 4, I.iron_pick, 1, 3], [J, 4, I.iron_axe, 1, 3]),
      pk([J, 5, I.iron_sword, 1, 3], [J, 3, I.shield, 1, 3]), pk([J, 7, I.iron_chest, 1, 2], [J, 5, I.iron_helmet, 1, 2]), [J, 10, I.diamond, 1, 2]];
    case 2: return [[I.string, 8, J, 1, 6], pk([I.raw_beef, 8, J, 1, 6], [I.raw_pork, 8, J, 1, 6]), [I.feather, 12, J, 1, 4],
      [J, 1, I.arrow, 12, 6], pk([J, 3, I.bow, 1, 2], [J, 2, I.steak, 5, 4]), [J, 3, I.pop_powder, 2, 3]];
    default: return [[I.glow_dust, 6, J, 1, 6], pk([I.flint, 8, J, 1, 6], [B.glass, 10, J, 1, 6]), [J, 1, I.glass_bottle, 3, 6],
      pk([J, 4, I.potion_heal, 1, 3], [J, 4, I.potion_regen, 1, 3]), pk([J, 5, I.potion_night, 1, 2], [J, 5, I.potion_speed, 1, 2]), [J, 3, I.xp_orb, 18, 4]];
  }
}

// ---- レールの つながり方：[つながる向き2つ（F4 の番号）, のぼる向き（なければ -1）] ----
const RAIL_CON = [[0, 2, -1], [1, 3, -1], [0, 2, 0], [1, 3, 1], [2, 0, 2], [3, 1, 3], [0, 1, -1], [1, 2, -1], [2, 3, -1], [3, 0, -1]];
