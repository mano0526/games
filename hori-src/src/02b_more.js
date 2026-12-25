// ===== 足した物（番号が 変わると 昔の世界が 化けるので、ブロックと 壁は かならず 最後に 足す） =====
// --- 置き物 ---
Object.assign(OD, {
  warp: { n: 'みちしるべ灯', w: 2, h: 3, light: [.9, 1.55, 1.9], snd: 'stone', drop: 'warp' },
});
// 調べられる物：ボタンの ことば（関数なら 時と場合で 変わる）
const ACT = { door: o => o.open ? 'しめる' : 'あける', chest: 'あける', bed: () => S.night ? 'ねる' : '休む', bench: 'つくる', furnace: 'つくる', anvil: 'つくる', altar: 'しらべる', life: 'つみとる', bigshroom: 'つみとる', warp: 'わたる' };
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
