// ===== 08_entities.js : 落ちているアイテム・落下ブロック・動物・敵・ボス =====
let ents = [];
let _nid = 1;            // 生き物・落とし物の通し番号（みんなで遊ぶとき、どれのことか伝えるのに使う）
const MOB_TEX = 1024;    // 生き物の絵をまとめた画像の大きさ。上の半分が 生き物、下の半分は かべに かける絵（10n_pic.js）
function addEnt(e) { e.nid = _nid++; ents.push(e); return e; }
const _cb = [];
// 段差（0.6マスまで）を のぼりながら動く。のぼった高さを返す。階段やハーフブロックを ジャンプなしで歩けるように
function moveStep(world, e, dx, dy, dz, step) {
  const x = e.x, y = e.y, z = e.z, vx = e.vx, vz = e.vz, wasG = e.onGround;
  moveAABB(world, e, dx, dy, dz);
  if (!e.hitH || step <= 0 || !(wasG || e.onGround) || (dx === 0 && dz === 0)) return 0;
  const ax = e.x, ay = e.y, az = e.z, aG = e.onGround, avx = e.vx, avy = e.vy, avz = e.vz;
  e.x = x; e.y = y; e.z = z;
  moveAABB(world, e, 0, step, 0);                       // いったん上がる
  const up = e.y - y;
  if (up > 0.01) {
    e.vx = vx; e.vz = vz;
    moveAABB(world, e, dx, 0, dz);                      // 進む
    const hit2 = e.hitH, bvx = e.vx, bvz = e.vz;
    moveAABB(world, e, 0, -up - 0.001, 0);              // おろす
    const d1 = (ax - x) * (ax - x) + (az - z) * (az - z), d2 = (e.x - x) * (e.x - x) + (e.z - z) * (e.z - z);
    if (e.onGround && d2 > d1 + 1e-7 && e.y > y + 0.01) { e.hitH = hit2; e.vx = bvx; e.vz = bvz; e.vy = 0; return e.y - y; }
  }
  e.x = ax; e.y = ay; e.z = az; e.onGround = aG; e.vx = avx; e.vy = avy; e.vz = avz; e.hitH = true;
  return 0;
}
// 箱どうしの当たり判定つき移動。e: {x,y,z（足もと中心）, hw（幅の半分）, h（高さ）}
function moveAABB(world, e, dx, dy, dz) {
  const hw = e.hw, E = 1e-7;
  let x0 = e.x - hw, x1 = e.x + hw, y0 = e.y, y1 = e.y + e.h, z0 = e.z - hw, z1 = e.z + hw;
  _cb.length = 0;
  world.collectBoxes(Math.min(x0, x0 + dx) - 0.02, Math.min(y0, y0 + dy) - 0.02, Math.min(z0, z0 + dz) - 0.02, Math.max(x1, x1 + dx) + 0.02, Math.max(y1, y1 + dy) + 0.02, Math.max(z1, z1 + dz) + 0.02, _cb);
  const b = _cb, n = b.length, ox = dx, oy = dy, oz = dz;
  for (let i = 0; i < n; i += 6) {
    if (x1 > b[i] + E && x0 < b[i + 3] - E && z1 > b[i + 2] + E && z0 < b[i + 5] - E) {
      if (dy > 0 && y1 <= b[i + 1] + E) { const m = b[i + 1] - y1; if (m < dy) dy = m; }
      else if (dy < 0 && y0 >= b[i + 4] - E) { const m = b[i + 4] - y0; if (m > dy) dy = m; }
    }
  }
  y0 += dy; y1 += dy;
  for (let i = 0; i < n; i += 6) {
    if (y1 > b[i + 1] + E && y0 < b[i + 4] - E && z1 > b[i + 2] + E && z0 < b[i + 5] - E) {
      if (dx > 0 && x1 <= b[i] + E) { const m = b[i] - x1; if (m < dx) dx = m; }
      else if (dx < 0 && x0 >= b[i + 3] - E) { const m = b[i + 3] - x0; if (m > dx) dx = m; }
    }
  }
  x0 += dx; x1 += dx;
  for (let i = 0; i < n; i += 6) {
    if (y1 > b[i + 1] + E && y0 < b[i + 4] - E && x1 > b[i] + E && x0 < b[i + 3] - E) {
      if (dz > 0 && z1 <= b[i + 2] + E) { const m = b[i + 2] - z1; if (m < dz) dz = m; }
      else if (dz < 0 && z0 >= b[i + 5] - E) { const m = b[i + 5] - z0; if (m > dz) dz = m; }
    }
  }
  e.x += dx; e.y += dy; e.z += dz;
  e.onGround = oy < 0 && dy !== oy;
  e.hitH = dx !== ox || dz !== oz;
  if (dy !== oy) e.vy = 0;
  if (dx !== ox) e.vx = 0;
  if (dz !== oz) e.vz = 0;
}
function fluidAt(world, x, y, z) { return FLUID[world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z))]; }

// ---------------- アイテム・落下ブロック ----------------
function spawnDrop(x, y, z, id, n, d, vx, vy, vz, delay) {
  if (!ITEMS[id] || n <= 0) return null;
  const e = { kind: 'item', x, y, z, px: x, py: y, pz: z, vx: vx === undefined ? (Math.random() - 0.5) * 2 : vx, vy: vy === undefined ? 3 + Math.random() * 1.5 : vy, vz: vz === undefined ? (Math.random() - 0.5) * 2 : vz,
    hw: 0.125, h: 0.25, id, n, d: d || 0, age: 0, life: 6000, delay: delay === undefined ? 8 : delay, spin: Math.random() * 6.28, dead: false, onGround: false };
  return addEnt(e);
}
// けいけんの玉を出す
function spawnXp(x, y, z, n) { return n > 0 ? spawnDrop(x, y, z, I.xp_orb, n, 0, (Math.random() - 0.5) * 3, 3 + Math.random() * 2, (Math.random() - 0.5) * 3, 12) : null; }
function spawnFalling(x, y, z, id) {
  return addEnt({ kind: 'falling', x: x + 0.5, y, z: z + 0.5, px: x + 0.5, py: y, pz: z + 0.5, vx: 0, vy: 0, vz: 0, hw: 0.49, h: 0.98, id, age: 0, dead: false, onGround: false });
}
function itemTick(world, e) {
  if (e.dead) return;   // 同じ回に ほかの落とし物に まとめられた物は、もう動かさない（これが無いと、同時に落ちた同じ物どうしが おたがいを消して 両方なくなる）
  e.age++;
  if (e.age > e.life) { e.dead = true; return; }
  const fl = fluidAt(world, e.x, e.y + 0.1, e.z);
  if (fl === 2) { e.dead = true; fxPuff(e.x, e.y + 0.2, e.z, 4, 0.3, 0.3, 0.3); sfxAt('fizz', e.x, e.y, e.z); return; }
  if (fl === 1) { e.vy = e.vy * 0.8 + 0.5; e.vx *= 0.8; e.vz *= 0.8; } else e.vy -= 1.4;
  if (!player.dead && e.age > e.delay) {
    const dx = player.x - e.x, dy = player.y + 0.8 - e.y, dz = player.z - e.z, dd = dx * dx + dy * dy + dz * dz;
    const orb = e.id === I.xp_orb;   // けいけんの玉は 遠くからでも すいよせる
    if ((dd < 2.9 || (orb && dd < 42)) && player.canTake(e.id, e.d)) {
      const d = Math.sqrt(dd) || 1, pull = orb ? 3.4 : 2.2;
      e.vx += dx / d * pull; e.vy += dy / d * pull + 0.6; e.vz += dz / d * pull; if (orb) { e.vx *= 0.9; e.vz *= 0.9; }
      if (dd < (orb ? 1.7 : 1.1)) {
        const left = player.give(e.id, e.n, e.d);
        if (left < e.n && !orb) { sfx('pop'); ui.pickupFx(e.id, e.n - left); player.stat('pick', e.id); }
        e.n = left; if (left <= 0) { e.dead = true; return; }
      }
    }
  }
  if (e.onGround) { const v = HAKO.belt(world, e, true); if (v) { e.vx = v[0]; e.vz = v[1]; if (e.age > 4000) e.age = 200; } }
  moveAABB(world, e, e.vx * 0.05, e.vy * 0.05, e.vz * 0.05);
  if (e.onGround) { e.vx *= 0.6; e.vz *= 0.6; } else { e.vx *= 0.98; e.vz *= 0.98; }
  if (e.y < -20) e.dead = true;
  if ((e.age & 31) === 7) {
    for (const o of ents) {
      if (o === e || o.kind !== 'item' || o.dead || o.id !== e.id || o.d !== e.d || o.d) continue;
      if (Math.abs(o.x - e.x) < 0.8 && Math.abs(o.y - e.y) < 0.8 && Math.abs(o.z - e.z) < 0.8 && e.n + o.n <= maxStack(e.id)) { e.n += o.n; o.dead = true; }
    }
  }
}
function fallingTick(world, e) {
  e.age++; e.vy -= 1.4;
  moveAABB(world, e, 0, e.vy * 0.05, 0);
  if (e.onGround || e.age > 600) {
    e.dead = true;
    const bx = Math.floor(e.x), by = Math.floor(e.y + 0.2), bz = Math.floor(e.z), cur = world.getBlock(bx, by, bz);
    if (cur === 0 || FLUID[cur] || (REPLACE[cur] && !SOLID[cur]) || SHAPE[cur] === S_CROSS) { if (cur && !FLUID[cur]) world.breakNatural(bx, by, bz); world.setBlock(bx, by, bz, e.id, 0); sfxAt('place_' + BLOCKS[e.id].sound, e.x, e.y, e.z); }
    else spawnDrop(e.x, e.y + 0.3, e.z, e.id, 1, 0);
  }
}

// ---------------- 生き物の定義 ----------------
const MOBS = {
  sheep: { name: 'ヒツジ', hw: 0.42, h: 1.15, hp: 8, speed: 1.3, model: 'sheep', voice: 'sheep', drops: (e) => (e && e.sheared) ? [[I.raw_mutton, 1 + rnd(2)]] : [[I.raw_mutton, 1 + rnd(2)], [WOOL[e ? e.color | 0 : 0], 1]] },
  pig: { name: 'ブタ', hw: 0.42, h: 0.9, hp: 10, speed: 1.4, model: 'pig', voice: 'pig', drops: () => [[I.raw_pork, 1 + rnd(2)]] },
  cow: { name: 'ウシ', hw: 0.45, h: 1.3, hp: 10, speed: 1.2, model: 'cow', voice: 'cow', drops: () => [[I.raw_beef, 1 + rnd(2)]] },
  chicken: { name: 'ニワトリ', hw: 0.22, h: 0.7, hp: 4, speed: 1.3, model: 'chicken', voice: 'chicken', flutter: true, drops: () => [[I.raw_chicken, 1], [I.feather, rnd(3)]] },
  shade: { name: 'ヨルカゲ', hw: 0.3, h: 1.9, hp: 20, speed: 2.5, model: 'shade', voice: 'shade', hostile: true, dmg: 3, burns: true, drops: () => { const o = Math.random() < 0.7 ? [[I.shadow_shard, 1 + rnd(2)]] : []; const r = Math.random(); if (r < 0.07) o.push([I.carrot, 1]); else if (r < 0.14) o.push([I.potato, 1]); return o; } },
  rock: { name: 'イワコロ', hw: 0.4, h: 0.8, hp: 14, speed: 0, model: 'rock', voice: 'rock', hostile: true, dmg: 3, hop: true, drops: () => [[B.cobble, 1 + rnd(2)], [I.coal, rnd(2)], [B.ore_iron, Math.random() < 0.12 ? 1 : 0]] },
  wisp: { name: 'ヒトダマ', hw: 0.25, h: 0.55, hp: 8, speed: 2.4, model: 'wisp', voice: 'wisp', hostile: true, dmg: 3, fly: true, glow: true, drops: () => [[I.glow_dust, 1 + rnd(2)]] },
  king: { name: 'カゲの王', hw: 0.7, h: 4.1, hp: 160, speed: 2.0, model: 'king', voice: 'king', hostile: true, dmg: 7, boss: true, scale: 2.2, drops: () => [[B.crown_block, 1], [I.shadow_shard, 6], [I.diamond, 3], [I.golden_apple, 2]] },
  // 土地のヌシ（動きと くわしい説明は 10l_nushi.js）
  morinushi: { name: 'モリヌシ', tochi: 'mori', col: [0.5, 0.9, 0.35], hw: 1.0, h: 2.6, hp: 260, speed: 3.3, model: 'morinushi', voice: 'nmori', hostile: true, dmg: 6, boss: true, scale: 2, drops: () => [[I.diamond, 2], [I.golden_apple, 1], [I.raw_pork, 6]] },
  sunanushi: { name: 'スナヌシ', tochi: 'suna', col: [1, 0.75, 0.3], hw: 1.1, h: 2, hp: 230, speed: 2.9, model: 'sunanushi', voice: 'nsuna', hostile: true, dmg: 5, boss: true, scale: 2, fireproof: true, drops: () => [[I.diamond, 2], [I.gold_ingot, 6], [I.golden_apple, 1]] },
  yukinushi: { name: 'ユキヌシ', tochi: 'yuki', col: [0.6, 0.9, 1], hw: 1.0, h: 3.5, hp: 270, speed: 2.5, model: 'yukinushi', voice: 'nyuki', hostile: true, dmg: 6, boss: true, scale: 2, drops: () => [[I.diamond, 3], [I.jade, 3], [I.golden_apple, 1]] },
  hananushi: { name: 'ハナヌシ', tochi: 'hana', col: [1, 0.55, 0.75], hw: 1.1, h: 2.2, hp: 250, speed: 0, model: 'hananushi', voice: 'nhana', hostile: true, dmg: 6, boss: true, scale: 2, drops: () => [[I.diamond, 2], [I.jade, 4], [I.golden_apple, 1]] },
  yumikage: { name: 'ユミカゲ', hw: 0.3, h: 1.95, hp: 18, speed: 2.2, model: 'yumikage', voice: 'yumi', hostile: true, dmg: 4, burns: true, drops: () => [[I.arrow, rnd(3)], [I.shadow_shard, rnd(2)], [I.bow, Math.random() < 0.06 ? 1 : 0]] },
  bakudake: { name: 'バクダケ', hw: 0.42, h: 1.2, hp: 18, speed: 2.1, model: 'bakudake', voice: 'dake', hostile: true, dmg: 26, drops: () => [[I.pop_powder, 1 + rnd(2)]] },
  itohaki: { name: 'イトハキ', hw: 0.4, h: 0.75, hp: 14, speed: 2.7, model: 'itohaki', voice: 'ito', hostile: true, dmg: 3, drops: () => [[I.string, 1 + rnd(2)]] },
  // ゾンビ：地面から はい出てくる。のろいが、1体をたたくと まわりの なかまが おこって走ってくる
  zombi: { name: 'ゾンビ', hw: 0.32, h: 1.9, hp: 22, speed: 1.75, model: 'zombi', voice: 'zombi', hostile: true, dmg: 4, burns: true, drops: () => { const o = [[I.string, rnd(2)]], r = Math.random(); if (r < 0.09) o.push([I.carrot, 1]); else if (r < 0.18) o.push([I.potato, 1]); else if (r < 0.26) o.push([I.iron_ingot, 1]); return o; } },
  // ガイコツ：1回たおすと ばらばらに くずれるだけ。くずれている間に もう1回たたくと 本当にたおせる（ほうっておくと 組みなおして 立ち上がる）
  gaikotsu: { name: 'ガイコツ', hw: 0.3, h: 1.9, hp: 14, speed: 2.75, model: 'gaikotsu', voice: 'gai', hostile: true, dmg: 3, burns: true, drops: () => [[I.hone, 1 + rnd(2)]] },
  // オオグモ：かべをのぼり、高くとびかかる。明るい所では こちらから 手を出さなければ おとなしい
  oogumo: { name: 'オオグモ', hw: 0.6, h: 0.75, hp: 16, speed: 3.1, model: 'oogumo', voice: 'kumo', hostile: true, dmg: 3, drops: () => [[I.string, 1 + rnd(3)]] },
  // 水の中（動きは 09c_sea.js）。swim＝しまわない・はなれると消える
  sakana: { name: 'さかな', hw: 0.2, h: 0.35, hp: 3, speed: 1.7, model: 'sakana', voice: 'sakana', swim: true, drops: () => [] },
  utsubo: { name: 'ウツボ', hw: 0.3, h: 0.5, hp: 16, speed: 1.5, model: 'utsubo', voice: 'utsubo', swim: true, hostile: true, dmg: 4, drops: () => [[I.namazu, rnd(2)], [I.jade, Math.random() < 0.3 ? 1 : 0]] },
  sato: { name: 'サトビト', hw: 0.25, h: 1.8, hp: 20, speed: 1.25, model: 'sato', voice: 'sato', drops: () => [] },   // 村人。物を こうかんしてくれる
  horse: { name: 'ウマ', hw: 0.5, h: 1.6, hp: 22, speed: 1.6, model: 'horse', voice: 'horse', drops: (e) => e && e.saddle ? [[I.saddle, 1]] : [] },   // なつかせて くらを つけると 乗って走れる
  boat: { name: 'ボート', hw: 0.55, h: 0.5, hp: 3, speed: 0, model: 'boat', voice: 'boat', vehicle: true, drops: () => [[I.boat, 1]] },
  cart: { name: 'トロッコ', hw: 0.45, h: 0.6, hp: 3, speed: 0, model: 'cart', voice: 'cart', vehicle: true, drops: () => [[I.cart, 1]] },
  neko: { name: 'ネコ', hw: 0.25, h: 0.62, hp: 12, speed: 1.8, model: 'neko', voice: 'neko', flutter: true, drops: () => [] },   // バクダケが よけて通る。朝に おくり物（09h_naka.js）
  yagi: { name: 'ヤギ', hw: 0.4, h: 1.25, hp: 12, speed: 1.4, model: 'yagi', voice: 'yagi', drops: () => [[I.raw_mutton, 1 + rnd(2)]] },   // 小麦で 近くの鉱石を かぎあてる
  pengin: { name: 'ペンギン', hw: 0.28, h: 0.95, hp: 8, speed: 1.0, model: 'pengin', voice: 'pengin', drops: () => [[I.feather, 1 + rnd(2)]] },   // そばで釣ると 食いつきが 早い
  dog: { name: 'イヌ', hw: 0.3, h: 0.78, hp: 20, speed: 1.9, model: 'dog', voice: 'dog', drops: () => [] },
  // ---- ホムラの底 ----
  homurabi: { name: 'ホムラビ', hw: 0.35, h: 1.5, hp: 20, speed: 2.2, model: 'homurabi', voice: 'homurabi', hostile: true, dmg: 5, fly: true, glow: true, fireproof: true, drops: () => Math.random() < 0.7 ? [[I.homura_rod, 1]] : [] },
  ukikurage: { name: 'ウキクラゲ', hw: 1.0, h: 2.6, hp: 10, speed: 1.3, model: 'ukikurage', voice: 'kurage', hostile: true, dmg: 6, fly: true, fireproof: true, scale: 2, drops: () => [[I.glow_dust, rnd(3)], [I.homura_powder, rnd(2)]] },
  yakebone: { name: 'ヤケボネ', hw: 0.3, h: 1.9, hp: 26, speed: 2.4, model: 'yakebone', voice: 'bone', hostile: true, dmg: 6, fireproof: true, drops: () => [[I.coal, rnd(3)], [I.quartz, rnd(2)]] },
  magmadama: { name: 'マグマコロ', hw: 0.4, h: 0.8, hp: 12, speed: 0, model: 'magmadama', voice: 'magma', hostile: true, dmg: 4, hop: true, fireproof: true, glow: true, drops: () => Math.random() < 0.3 ? [[I.homura_powder, 1]] : [] },
  // ---- ソラのはて ----
  hoshikage: { name: 'ホシカゲ', hw: 0.3, h: 1.9, hp: 30, speed: 2.8, model: 'hoshikage', voice: 'shade', hostile: true, dmg: 5, drops: () => [[I.shadow_shard, 1 + rnd(2)], [I.star_feather, Math.random() < 0.35 ? 1 : 0]] },
  hoshikui: { name: 'ホシクイ', hw: 1.5, h: 2.2, hp: 260, speed: 0, model: 'hoshikui', voice: 'hoshi', hostile: true, dmg: 8, boss: true, fly: true, fireproof: true, deathT: 110, scale: 2.2, drops: () => [[I.diamond, 8], [I.golden_apple, 3], [I.quartz, 12], [I.glider, 2]] }
};
function rnd(n) { return Math.floor(Math.random() * n); }

// ---- 体の形（1/16ブロック単位。-Z が前） ----
const MODELS = {};
function part(id, x0, y0, z0, x1, y1, z1, px, py, pz) { return { id, b: [x0, y0, z0, x1, y1, z1], pv: [px, py, pz], uv: null }; }
function quadruped(o) {
  const hbw = o.bw / 2, hbd = o.bd / 2, lw = o.legW, lx = hbw - lw / 2, lz = hbd - lw / 2;
  const p = [part('body', -hbw, o.legH, -hbd, hbw, o.legH + o.bh, hbd, 0, o.legH + o.bh / 2, 0),
    part('head', -o.hw / 2, o.hy, -hbd - o.hd + 2, o.hw / 2, o.hy + o.hh, -hbd + 2, 0, o.hy + o.hh / 2, -hbd + 1)];
  [['leg0', -lx, -lz], ['leg1', lx, -lz], ['leg2', -lx, lz], ['leg3', lx, lz]].forEach(([n, x, z]) => p.push(part(n, x - lw / 2, 0, z - lw / 2, x + lw / 2, o.legH, z + lw / 2, x, o.legH, z)));
  return p;
}
function nushiModels() {
  // モリヌシ：背中に 木が 生えた 大イノシシ
  const legs = (h, w, x, z0, z1) => [['leg0', -x, z0], ['leg1', x, z0], ['leg2', -x, z1], ['leg3', x, z1]].map(([n, a, z]) => part(n, a - w / 2, 0, z - w / 2, a + w / 2, h, z + w / 2, a, h, z));
  MODELS.morinushi = [part('body', -6, 5, -8, 6, 15, 9, 0, 10, 0), part('hump', -5, 14, -8, 5, 18, 4, 0, 10, 0), part('moss', -5.5, 14.4, 2, 5.5, 16, 9.4, 0, 10, 0), part('trunk', -1, 17, -4, 1, 24, -2, 0, 10, 0), part('leafA', -4, 22, -7, 4, 27, 1, 0, 10, 0), part('leafB', -2.5, 27, -5.5, 2.5, 30, -0.5, 0, 10, 0),
    part('head', -4.5, 5, -15, 4.5, 14, -7, 0, 11, -8), part('snout', -2.5, 5, -19, 2.5, 9.5, -15, 0, 11, -8), part('tuskL', -4, 5.5, -19.5, -2.6, 10.5, -17.5, 0, 11, -8), part('tuskR', 2.6, 5.5, -19.5, 4, 10.5, -17.5, 0, 11, -8), part('ear0', -5.5, 12, -11, -3, 16, -9.5, 0, 11, -8), part('ear1', 3, 12, -11, 5.5, 16, -9.5, 0, 11, -8),
    part('glow0', -3.6, 10, -15.12, -1.8, 11.4, -15, 0, 11, -8), part('glow1', 1.8, 10, -15.12, 3.6, 11.4, -15, 0, 11, -8)].concat(legs(6, 3.4, 4, -5.5, 6.5));
  // スナヌシ：岩のからの 大サソリ
  const S = MODELS.sunanushi = [part('body', -6, 3, -6, 6, 9, 7, 0, 5, 0), part('shell0', -5, 9, -5, 5, 11, -1, 0, 5, 0), part('shell1', -5.5, 9, 0, 5.5, 11.6, 5, 0, 5, 0), part('head', -4, 3, -9, 4, 8, -6, 0, 5, -6), part('glow0', -3, 5.6, -9.12, -1, 7, -9, 0, 5, -6), part('glow1', 1, 5.6, -9.12, 3, 7, -9, 0, 5, -6),
    part('clawaL', -9, 3.5, -12, -6.5, 6.5, -4, -6, 5, -4), part('clawbL', -11.5, 2.5, -19, -6, 7.5, -12, -6, 5, -4), part('clawcL', -10.5, 3.5, -23, -8.8, 6.5, -19, -6, 5, -4), part('clawdL', -7.6, 3.5, -22, -6, 6.5, -19, -6, 5, -4),
    part('clawaR', 6.5, 3.5, -12, 9, 6.5, -4, 6, 5, -4), part('clawbR', 6, 2.5, -19, 11.5, 7.5, -12, 6, 5, -4), part('clawcR', 8.8, 3.5, -23, 10.5, 6.5, -19, 6, 5, -4), part('clawdR', 6, 3.5, -22, 7.6, 6.5, -19, 6, 5, -4),
    part('tail0', -3, 5, 7, 3, 9.5, 12, 0, 6, 7), part('tail1', -2.5, 8, 11, 2.5, 14, 15, 0, 6, 7), part('tail2', -2.2, 13, 12, 2.2, 19, 15.5, 0, 6, 7), part('tail3', -2, 18, 8, 2, 22, 13, 0, 6, 7), part('sting', -1.2, 16.5, 5, 1.2, 21, 8, 0, 6, 7)];
  for (let i = 0; i < 6; i++) { const s = i & 1 ? 1 : -1, z = -4 + (i >> 1) * 4; S.push(part('leg' + i + 'a', s > 0 ? 6 : -12, 6, z - 0.8, s > 0 ? 12 : -6, 7.6, z + 0.8, s * 6, 6, z), part('leg' + i + 'b', s > 0 ? 11 : -12.6, 0, z - 0.7, s > 0 ? 12.6 : -11, 7, z + 0.7, s * 6, 6, z)); }
  // ユキヌシ：うでの長い 雪の大ザル。氷の板は 残りの まい数だけ 描く
  MODELS.yukinushi = [part('leg0', -6, 0, -3, -1, 8, 3, -3.5, 8, 0), part('leg1', 1, 0, -3, 6, 8, 3, 3.5, 8, 0), part('body', -7, 7, -4.5, 7, 21, 4.5, 0, 8, 0), part('mane', -7.5, 17, -5, 7.5, 23, 5, 0, 8, 0), part('head', -4, 20, -8, 4, 28, 0, 0, 21, -3), part('snout', -2.5, 20.5, -9.6, 2.5, 24, -8, 0, 21, -3), part('brow', -4.4, 25.5, -8.8, 4.4, 27, -7, 0, 21, -3),
    part('glow0', -3, 24, -8.12, -1.2, 25.4, -8, 0, 21, -3), part('glow1', 1.2, 24, -8.12, 3, 25.4, -8, 0, 21, -3), part('arm0', -11.5, 6, -2.5, -7, 21, 2.5, -8, 20, 0), part('fist0', -12.2, 1, -3.4, -6.4, 7, 3.4, -8, 20, 0), part('arm1', 7, 6, -2.5, 11.5, 21, 2.5, 8, 20, 0), part('fist1', 6.4, 1, -3.4, 12.2, 7, 3.4, 8, 20, 0),
    part('ice0', -5, 9, -6.5, 5, 18, -4.6, 0, 8, 0), part('ice1', -13, 19, -3.6, -6, 25, 3.6, 0, 8, 0), part('ice2', 6, 19, -3.6, 13, 25, 3.6, 0, 8, 0), part('ice3', -5.5, 10, 4.6, 5.5, 20, 7, 0, 8, 0)];
  // ハナヌシ：背中に 花が さいた 大ガエル
  MODELS.hananushi = [part('body', -8, 2, -7, 8, 9, 8, 0, 3, 6), part('head', -7.5, 7, -10, 7.5, 12, 1, 0, 3, 6), part('jaw', -7, 3, -10.6, 7, 7, -2, 0, 6, 0), part('sac', -4.5, 1.6, -9.6, 4.5, 4.4, -4, 0, 3, 6), part('eyeL', -7, 11.6, -7, -3, 15, -3, 0, 3, 6), part('eyeR', 3, 11.6, -7, 7, 15, -3, 0, 3, 6), part('glow0', -6.2, 12.4, -7.12, -3.8, 14, -7, 0, 3, 6), part('glow1', 3.8, 12.4, -7.12, 6.2, 14, -7, 0, 3, 6),
    part('pad', -6, 9, 0, 6, 10, 9, 0, 3, 6), part('petA', -4.5, 10, 2, 4.5, 12, 7, 0, 3, 6), part('petB', -2.5, 10, 0, 2.5, 12.6, 9, 0, 3, 6), part('core', -1.5, 12, 3, 1.5, 14, 6, 0, 3, 6), part('tongue', -1, 6, -50, 1, 7.2, -9, 0, 6.6, -9),
    part('leg0', -11, 0, -7, -7.5, 5, -3.5, -8, 5, -5), part('leg1', 7.5, 0, -7, 11, 5, -3.5, 8, 5, -5), part('leg2', -12, 0, 0, -7, 7, 9, -8, 6, 6), part('leg3', 7, 0, 0, 12, 7, 9, 8, 6, 6)];
}
const NUSHI_PAL = {
  morinushi: { _: ['#5b4330', '#6a4e38', '#4e3928', '#735640'], moss: ['#4f7a34', '#5d8a3e', '#44692c'], hump: ['#4f7a34', '#5d8a3e', '#44692c', '#6b4f39'], trunk: ['#4a3423', '#57402c'], leafA: ['#4c8f3a', '#5aa346', '#3f7a30', '#67b350'], leafB: ['#5aa346', '#6fbd57', '#4c8f3a'], snout: ['#a5765c', '#96694f'], tuskL: ['#efe6cf', '#dccfae'], tuskR: ['#efe6cf', '#dccfae'], leg: ['#46331f', '#3b2a19'], glow: ['#ffcf4a', '#ffe07a'] },
  sunanushi: { _: ['#a87843', '#b9874e', '#976a39', '#c4945a'], shell: ['#8a5f38', '#7b5330', '#9a6c42'], head: ['#8a5f38', '#7b5330'], claw: ['#b9874e', '#a4713c', '#cf9c5e'], tail: ['#a87843', '#976a39', '#c4945a'], sting: ['#4a1f16', '#64291c', '#8c3a26'], leg: ['#74502f', '#664526'], glow: ['#ff6a3a', '#ff8e55'] },
  yukinushi: { _: ['#e9eef2', '#dde5ec', '#f4f7f9', '#d2dce5'], head: ['#8fa3b5', '#7f94a7', '#9db0c0'], snout: ['#6f8496', '#627688'], brow: ['#f4f7f9', '#e2e9ef'], fist: ['#8fa3b5', '#7f94a7'], ice: ['#8fd3ef', '#a9e2f7', '#6fbfe2', '#d3f3fd'], glow: ['#5ae0ff', '#9af0ff'] },
  hananushi: { _: ['#4f8f58', '#5c9f63', '#43804c', '#69ad6c'], jaw: ['#d9d59a', '#cfc98a', '#e4e0ac'], sac: ['#e9dfa8', '#f0e8ba'], eye: ['#6fb36a', '#5c9f63'], pad: ['#2f6b3c', '#397a46'], pet: ['#f29ac0', '#f7b3d0', '#e983b0'], core: ['#ffd65a', '#f2bd38'], tongue: ['#e0607a', '#cf4f69'], leg: ['#43804c', '#397341'], glow: ['#ffd23f', '#ffe27a'] },
};
function paintNushi(m, id, f, g) {
  const Q = NUSHI_PAL[m], k = id in Q ? id : Object.keys(Q).find(q => q !== '_' && id.startsWith(q)) || '_', pal = CP(Q[k]); g.fill(pal);
  if (k === 'glow') { if (m === 'hananushi' && f === 5) g.rect(g.w >> 1, 0, 1, g.h, C('#1d1406')); return; } const R0 = (n, c) => { for (let i = 0; i < n; i++) g.px(Math.floor(g.rng() * g.w), Math.floor(g.rng() * g.h), C(c)); };
  if (f !== 2 && f !== 3) { for (let x = 0; x < g.w; x++) if (g.rng() < 0.6) g.px(x, g.h - 1, pal[pal.length - 2 < 0 ? 0 : 2 % pal.length]); }
  if (m === 'morinushi') { if (k === '_' && f !== 3) for (let i = 0; i < g.w * g.h / 14; i++) { const x = Math.floor(g.rng() * g.w), y = Math.floor(g.rng() * (g.h - 2)); g.px(x, y, C('#3d2b1c')); g.px(x, y + 1, C('#3d2b1c')); } if (id === 'body' && f < 2) for (let x = 0; x < g.w; x++) for (let y = 0; y < 1 + g.rng() * 3; y++) g.px(x, y, C('#4f7a34')); if (id === 'snout' && f === 5) { g.rect(1, 1, 1, 2, C('#4a2f24')); g.rect(g.w - 2, 1, 1, 2, C('#4a2f24')); } if (k.startsWith('leaf')) R0(g.w * g.h / 9, '#f0c0d4'); if (k === 'leg' && f !== 2 && f !== 3) g.rect(0, g.h - 1, g.w, 1, C('#1f160d')); }
  else if (m === 'sunanushi') { if (k === '_' || k === 'shell' || k === 'tail') { R0(g.w * g.h / 12, '#e0b67a'); if (f === 2) for (let y = 2; y < g.h; y += 4) g.rect(0, y, g.w, 1, C('#6b4727')); } if (k === 'claw' && f === 2) g.rect(0, 0, g.w, 1, C('#5d3d20')); }
  else if (m === 'yukinushi') { if (k === '_') for (let i = 0; i < g.w * g.h / 10; i++) { const x = Math.floor(g.rng() * g.w), y = Math.floor(g.rng() * (g.h - 2)); g.px(x, y, C('#bccbd8')); g.px(x, y + 1, C('#bccbd8')); } if (k === 'ice') { for (let i = 0; i < Math.max(g.w, g.h); i++) { g.px(i, (i * 2 + 3) % g.h, C('#ffffff')); } R0(4, '#ffffff'); } if (id === 'snout' && f === 5) { g.rect(1, 0, g.w - 2, 1, C('#2c3742')); g.rect(1, 2, g.w - 2, 1, C('#38454f')); } }
  else { if (k === '_' && f !== 3) for (let i = 0; i < g.w * g.h / 34; i++) { const x = Math.floor(g.rng() * (g.w - 2)), y = Math.floor(g.rng() * (g.h - 2)); g.rect(x, y, 2, 2, C('#2f6b3c')); } if (id === 'head' && f === 5) g.rect(0, g.h - 1, g.w, 1, C('#2a4f30')); if (k === 'pad' && f === 2) for (let y = 0; y < g.h; y++) g.px(g.w >> 1, y, C('#58a060')); }
}
function buildModels() {
  nushiModels();
  MODELS.sheep = quadruped({ bw: 10, bh: 9, bd: 14, legH: 6, legW: 3, hw: 6, hh: 6, hd: 6, hy: 10 });
  MODELS.pig = quadruped({ bw: 10, bh: 8, bd: 14, legH: 5, legW: 4, hw: 8, hh: 8, hd: 7, hy: 6 });
  MODELS.pig.push(part('snout', -2, 7, -15, 2, 10, -13, 0, 10, -6));
  MODELS.cow = quadruped({ bw: 12, bh: 10, bd: 16, legH: 8, legW: 4, hw: 8, hh: 8, hd: 6, hy: 12 });
  MODELS.cow.push(part('hornL', -5, 19, -11, -4, 22, -10, 0, 16, -7), part('hornR', 4, 19, -11, 5, 22, -10, 0, 16, -7));
  MODELS.chicken = [part('body', -3, 4, -4, 3, 10, 4, 0, 7, 0), part('head', -2, 8, -7, 2, 13, -4, 0, 9, -4), part('beak', -2, 10, -9, 2, 12, -7, 0, 9, -4), part('comb', -1, 13, -7, 1, 15, -5, 0, 9, -4),
    part('leg0', -2.5, 0, -0.5, -1.5, 4, 0.5, -2, 4, 0), part('leg1', 1.5, 0, -0.5, 2.5, 4, 0.5, 2, 4, 0), part('wing0', -4, 5, -3, -3, 9, 3, -3, 9, 0), part('wing1', 3, 5, -3, 4, 9, 3, 3, 9, 0)];
  const shade = () => [part('body', -4, 11, -2, 4, 22, 2, 0, 16, 0), part('head', -4, 22, -4, 4, 30, 4, 0, 22, 0),
    part('arm0', -7, 8, -1.5, -4, 22, 1.5, -5.5, 21, 0), part('arm1', 4, 8, -1.5, 7, 22, 1.5, 5.5, 21, 0), part('leg0', -4, 0, -2, 0, 11, 2, -2, 11, 0), part('leg1', 0, 0, -2, 4, 11, 2, 2, 11, 0)];
  const eyes = (m, x, y, z, w, h, pv) => { m.push(part('glow0', -x - w, y, z - 0.12, -x, y + h, z, 0, pv, 0), part('glow1', x, y, z - 0.12, x + w, y + h, z, 0, pv, 0)); return m; };   // 暗い所でも 光って見える目
  MODELS.shade = eyes(shade(), 1, 26, -4, 2, 1, 22);
  MODELS.zombi = eyes([part('leg0', -4, 0, -2, 0, 11, 2, -2, 11, 0), part('leg1', 0, 0, -2, 4, 10, 2, 2, 11, 0), part('body', -4.5, 10, -2.5, 4.5, 22, 2.5, 0, 11, 0), part('hem', -4.8, 9, -2.8, 4.8, 13, 2.8, 0, 11, 0),
    part('head', -4, 22, -5, 4, 30, 3, 0, 22, -1), part('jaw', -3, 20.6, -5.6, 3, 22.6, -1, 0, 22, -1), part('sodA', -4.4, 29.4, -4, 3, 31, 3.4, 0, 22, -1), part('sprout', -1, 31, -1, 1, 35, 1, 0, 22, -1),
    part('arm0', -7.5, 8, -1.5, -4.5, 22, 1.5, -6, 20.5, 0), part('arm1', 4.5, 10, -1.5, 7.5, 22, 1.5, 6, 20.5, 0)], 1, 25, -5, 2, 2, 22);
  MODELS.gaikotsu = eyes([part('leg0', -3, 0, -1, -1.4, 11, 0.6, -2.2, 11, 0), part('leg1', 1.4, 0, -1, 3, 11, 0.6, 2.2, 11, 0), part('hip', -3.4, 10.4, -1.4, 3.4, 12.6, 1.2, 0, 11, 0), part('spine', -0.8, 12, -0.4, 0.8, 22, 1.2, 0, 12, 0),
    part('rib0', -3.8, 19, -2, 3.8, 20.6, 2, 0, 12, 0), part('rib1', -3.4, 16.6, -2, 3.4, 18, 2, 0, 12, 0), part('rib2', -2.8, 14.4, -1.6, 2.8, 15.6, 1.8, 0, 12, 0), part('neck', -4.8, 21, -0.8, 4.8, 22.4, 1, 0, 12, 0),
    part('head', -3.6, 23.4, -3.8, 3.6, 30, 3.6, 0, 23, 0), part('jaw', -2.6, 22, -3.6, 2.6, 23.6, 0, 0, 23, 1), part('arm0', -6, 11, -0.8, -4.4, 22, 0.8, -5.2, 21, 0), part('arm1', 4.4, 11, -0.8, 6, 22, 0.8, 5.2, 21, 0),
    part('club', -6.2, 10, -10, -4.2, 12, 1, -5.2, 21, 0), part('clubE', -6.8, 9.4, -12.4, -3.6, 12.6, -9.6, -5.2, 21, 0)], 1.1, 26.2, -3.8, 1.4, 1.4, 23);
  MODELS.oogumo = [part('body', -3.5, 5, -4, 3.5, 10, 3, 0, 7, 0), part('abd', -6, 5, 2.5, 6, 14, 15, 0, 8, 3), part('head', -3.5, 5, -9, 3.5, 10.5, -4, 0, 7, -4), part('fang0', -2.4, 2.6, -9.8, -0.8, 6, -8.4, 0, 7, -4), part('fang1', 0.8, 2.6, -9.8, 2.4, 6, -8.4, 0, 7, -4),
    part('glow0', -2.8, 7.4, -9.12, -1, 9.2, -9, 0, 7, -4), part('glow1', 1, 7.4, -9.12, 2.8, 9.2, -9, 0, 7, -4), part('glow2', -3.2, 9.5, -9.12, -2.4, 10.3, -9, 0, 7, -4), part('glow3', 2.4, 9.5, -9.12, 3.2, 10.3, -9, 0, 7, -4), part('glow4', -0.4, 9.3, -9.12, 0.4, 10.1, -9, 0, 7, -4)];
  for (let i = 0; i < 8; i++) { const s = i & 1 ? 1 : -1, z = -3 + (i >> 1) * 1.8; MODELS.oogumo.push(part('leg' + i + 'a', s > 0 ? 3 : -11, 9, z - 0.7, s > 0 ? 11 : -3, 10.6, z + 0.7, s * 3, 8, z), part('leg' + i + 'b', s > 0 ? 10 : -11.4, 0, z - 0.6, s > 0 ? 11.4 : -10, 10, z + 0.6, s * 3, 8, z)); }
  MODELS.king = shade();
  MODELS.king.push(part('crown', -4.5, 30, -4.5, 4.5, 32, 4.5, 0, 22, 0), part('spike0', -4.5, 32, -4.5, -2.5, 34, -2.5, 0, 22, 0), part('spike1', 2.5, 32, -4.5, 4.5, 34, -2.5, 0, 22, 0), part('spike2', -1, 32, -4.5, 1, 35, -2.5, 0, 22, 0));
  MODELS.rock = [part('body', -6, 1, -6, 6, 12, 6, 0, 6, 0), part('foot0', -5, 0, -3, -1, 2, 3, -3, 2, 0), part('foot1', 1, 0, -3, 5, 2, 3, 3, 2, 0), part('eye0', -4, 7, -7, -2, 9, -6, 0, 6, 0), part('eye1', 2, 7, -7, 4, 9, -6, 0, 6, 0)];
  for (let i = 0; i < 4; i++) MODELS['pl' + i] = humanParts();   // 人の姿（0 は自分、1〜3 はほかの参加者）
  MODELS.dog = quadruped({ bw: 6, bh: 6, bd: 11, legH: 5, legW: 2, hw: 6, hh: 5, hd: 5, hy: 8 });
  MODELS.dog.push(part('snout', -1.5, 8, -11, 1.5, 10.5, -8.5, 0, 10, -4.5), part('ear0', -3, 13, -6.5, -1.5, 15, -5, 0, 10, -4.5), part('ear1', 1.5, 13, -6.5, 3, 15, -5, 0, 10, -4.5),
    part('tail', -1, 9, 5.5, 1, 11, 10, 0, 10, 5.5), part('collar', -3.4, 7.6, -4.3, 3.4, 13.4, -3.3, 0, 10, -4.5));
  nakaModels(); MODELS.yakebone = shade(); MODELS.hoshikage = shade();
  // ウマ：首が長く、たてがみと しっぽ。くらは つけた時だけ描く
  MODELS.horse = [part('body', -4.5, 12, -10, 4.5, 21, 10, 0, 16, 0), part('neck', -2.5, 16, -15, 2.5, 27, -9, 0, 19, -9), part('head', -3, 22, -21, 3, 29, -13, 0, 26, -12), part('muzzle', -2.5, 22, -25, 2.5, 26.5, -21, 0, 26, -12),
    part('ear0', -2.6, 29, -15, -1.2, 31.5, -13.5, 0, 26, -12), part('ear1', 1.2, 29, -15, 2.6, 31.5, -13.5, 0, 26, -12), part('mane', -1, 19, -9.6, 1, 29.6, -8, 0, 19, -9), part('tail', -1.5, 9, 10, 1.5, 20, 12, 0, 20, 10),
    part('leg0', -4, 0, -9.5, -1, 12, -6.5, -2.5, 12, -8), part('leg1', 1, 0, -9.5, 4, 12, -6.5, 2.5, 12, -8), part('leg2', -4, 0, 6.5, -1, 12, 9.5, -2.5, 12, 8), part('leg3', 1, 0, 6.5, 4, 12, 9.5, 2.5, 12, 8),
    part('saddle', -5, 20.5, -4, 5, 22.5, 4, 0, 21, 0)];
  // ボートと トロッコ（動かない形）
  MODELS.boat = [part('bottom', -7, 0, -12, 7, 2, 12, 0, 0, 0), part('side0', -9, 2, -12, -7, 7, 12, 0, 0, 0), part('side1', 7, 2, -12, 9, 7, 12, 0, 0, 0), part('bow', -7, 2, -14, 7, 7, -12, 0, 0, 0), part('stern', -7, 2, 12, 7, 7, 14, 0, 0, 0), part('seat', -7, 3, 3, 7, 4.5, 6, 0, 0, 0)];
  MODELS.cart = [part('floor', -7, 2, -9, 7, 4, 9, 0, 0, 0), part('side0', -8, 4, -9, -7, 10, 9, 0, 0, 0), part('side1', 7, 4, -9, 8, 10, 9, 0, 0, 0), part('end0', -7, 4, -10, 7, 10, -9, 0, 0, 0), part('end1', -7, 4, 9, 7, 10, 10, 0, 0, 0),
    part('wheel0', -8, 0, -7, -6, 3, -4, 0, 0, 0), part('wheel1', 6, 0, -7, 8, 3, -4, 0, 0, 0), part('wheel2', -8, 0, 4, -6, 3, 7, 0, 0, 0), part('wheel3', 6, 0, 4, 8, 3, 7, 0, 0, 0)];
  // サトビト（村人）：長い上着と おび。しごとごとに かぶり物がちがう（j0＝むぎわら、j1＝はちまきと前かけ、j2＝羽根のぼうし、j3＝四角いぼうし）
  MODELS.sato = [part('leg0', -3.5, 0, -1.5, -0.5, 6, 1.5, -2, 6, 0), part('leg1', 0.5, 0, -1.5, 3.5, 6, 1.5, 2, 6, 0), part('body', -4, 6, -2.5, 4, 20, 2.5, 0, 13, 0), part('sash', -4.4, 11, -2.9, 4.4, 13, 2.9, 0, 12, 0),
    part('arm0', -6.5, 9, -1.5, -4, 20, 1.5, -5.25, 19, 0), part('arm1', 4, 9, -1.5, 6.5, 20, 1.5, 5.25, 19, 0), part('head', -3.5, 20, -3.5, 3.5, 27, 3.5, 0, 20, 0),
    part('j0brim', -6, 26.4, -6, 6, 27.4, 6, 0, 20, 0), part('j0hat', -3, 27.4, -3, 3, 30, 3, 0, 20, 0),
    part('j1band', -3.8, 24.6, -3.8, 3.8, 26, 3.8, 0, 20, 0), part('j1apron', -3.2, 7, -3.1, 3.2, 15, -2.5, 0, 13, 0),
    part('j2cap', -3.8, 26, -3.8, 3.8, 28.6, 3.8, 0, 20, 0), part('j2feather', 2.6, 28, -1, 3.6, 32.5, 1, 0, 20, 0),
    part('j3base', -3.2, 27, -3.2, 3.2, 28, 3.2, 0, 20, 0), part('j3board', -4.6, 28, -4.6, 4.6, 28.8, 4.6, 0, 20, 0)];
  // ユミカゲ：かさをかぶった ほそい影。左手に弓
  MODELS.yumikage = [part('body', -3, 11, -2, 3, 22, 2, 0, 16, 0), part('head', -3.5, 22, -3.5, 3.5, 29, 3.5, 0, 22, 0), part('brim', -6.5, 27.5, -6.5, 6.5, 29, 6.5, 0, 22, 0), part('hat', -3, 29, -3, 3, 32, 3, 0, 22, 0),
    part('arm0', -5.5, 9, -1, -3.5, 22, 1, -4.5, 21, 0), part('arm1', 3.5, 9, -1, 5.5, 22, 1, 4.5, 21, 0), part('bow', -5, 8.5, -8, -4, 9.5, 8, -4.5, 21, 0),
    part('leg0', -3, 0, -1.5, -0.5, 11, 1.5, -1.5, 11, 0), part('leg1', 0.5, 0, -1.5, 3, 11, 1.5, 1.5, 11, 0)];
  MODELS.sakana = [part('body', -1.5, 1, -4, 1.5, 6, 3, 0, 3, 0), part('nose', -1, 2, -6, 1, 5, -4, 0, 3, -4), part('tail', -0.5, 1, 3, 0.5, 6, 7, 0, 3, 3), part('fin', -0.5, 6, -2, 0.5, 8, 2, 0, 6, 0), part('pec0', -3, 2, -2, -1.5, 3, 0, -1.5, 2.5, -1), part('pec1', 1.5, 2, -2, 3, 3, 0, 1.5, 2.5, -1)];
  MODELS.utsubo = [part('head', -3, 1, -12, 3, 7, -5, 0, 4, -5), part('jaw', -2.5, -0.5, -11, 2.5, 1, -5, 0, 1, -5)]; for (let i = 0; i < 5; i++) MODELS.utsubo.push(part('seg' + i, -2.6 + i * 0.3, 1 + i * 0.2, -5 + i * 6, 2.6 - i * 0.3, 7 - i * 0.5, 1 + i * 6, 0, 4, -5 + i * 6)); MODELS.utsubo.push(part('fin', -0.5, 6, 0, 0.5, 9, 22, 0, 4, 0));
  // バクダケ：歩くキノコ。ふくらんで はじける
  MODELS.bakudake = [part('stem', -3.5, 2, -3.5, 3.5, 10, 3.5, 0, 6, 0), part('cap', -7, 10, -7, 7, 16, 7, 0, 10, 0), part('top', -5, 16, -5, 5, 19, 5, 0, 10, 0),
    part('foot0', -3.5, 0, -2.5, -0.5, 2, 2.5, -2, 2, 0), part('foot1', 0.5, 0, -2.5, 3.5, 2, 2.5, 2, 2, 0)];
  // イトハキ：糸をはく けむし
  MODELS.itohaki = [part('head', -4, 2, -10, 4, 9, -4, 0, 5, -4), part('seg0', -4.5, 1, -4, 4.5, 9, 2, 0, 5, -1), part('seg1', -4, 1, 2, 4, 8, 7, 0, 5, 4), part('tail', -2.5, 2, 7, 2.5, 6, 10, 0, 4, 7),
    part('ant0', -3, 9, -9, -2, 13, -8, -2.5, 9, -8.5), part('ant1', 2, 9, -9, 3, 13, -8, 2.5, 9, -8.5)];
  [[-4.5, -6], [3, -6], [-4.5, -1], [3, -1], [-4.5, 4], [3, 4]].forEach(([x, z], i) => MODELS.itohaki.push(part('leg' + i, x, 0, z, x + 1.5, 2, z + 1.5, x + 0.75, 2, z + 0.75)));
  MODELS.homurabi = [part('fl0', -4, 2, -4, 4, 10, 4, 0, 6, 0), part('fl1', -3, 10, -3, 3, 16, 3, 0, 13, 0), part('fl2', -2, 16, -2, 2, 21, 2, 0, 18, 0), part('fl3', -1, 21, -1, 1, 24, 1, 0, 22, 0),
    part('mask', -4, 8, -6, 4, 17, -4, 0, 12, -5), part('hand0', 6, 8, -2, 9, 11, 1, 0, 9, 0), part('hand1', -9, 8, -2, -6, 11, 1, 0, 9, 0)];
  MODELS.ukikurage = [part('cap', -9, 11, -9, 9, 16, 9, 0, 13, 0), part('dome', -6, 16, -6, 6, 19, 6, 0, 17, 0), part('core', -3, 8, -3, 3, 11, 3, 0, 9, 0)];
  [[-6, -6], [6, -6], [-6, 6], [6, 6], [0, -7], [0, 7], [-7, 0], [7, 0]].forEach(([x, z], i) => MODELS.ukikurage.push(part('ten' + i, x - 1, i < 4 ? -1 : 3, z - 1, x + 1, 11, z + 1, x, 11, z)));
  MODELS.magmadama = [part('body', -6, 1, -6, 6, 12, 6, 0, 6, 0), part('foot0', -5, 0, -3, -1, 2, 3, -3, 2, 0), part('foot1', 1, 0, -3, 5, 2, 3, 3, 2, 0), part('eye0', -4, 7, -7, -2, 9, -6, 0, 6, 0), part('eye1', 2, 7, -7, 4, 9, -6, 0, 6, 0), part('tuft', -2, 12, -2, 2, 15, 2, 0, 12, 0)];
  // ホシクイ：頭・胴のふし・つばさ・尾
  MODELS.hoshikui = [part('head', -7, 0, -9, 7, 10, 9, 0, 5, 0), part('jaw', -6, -3, -9, 6, 0, 3, 0, 0, 3), part('horn0', -7, 10, 2, -4, 16, 6, -5.5, 10, 4), part('horn1', 4, 10, 2, 7, 16, 6, 5.5, 10, 4),
    part('eye0', -8, 5, -6, -7, 8, -2, 0, 5, 0), part('eye1', 7, 5, -6, 8, 8, -2, 0, 5, 0)];
  MODELS.hoshiseg = [part('seg', -6, 0, -8, 6, 9, 8, 0, 4.5, 0), part('fin', -1, 9, -5, 1, 13, 5, 0, 9, 0)];
  MODELS.hoshiwing = [part('wing0', -30, 4, -8, -6, 6, 8, -6, 5, 0), part('wing1', 6, 4, -8, 30, 6, 8, 6, 5, 0)];
  MODELS.hoshitail = [part('tail', -3, 1, -8, 3, 7, 8, 0, 4, 0), part('fluke', -10, 3, 6, 10, 5, 13, 0, 4, 8)];
  MODELS.wisp = [part('core', -3, 2, -3, 3, 8, 3, 0, 5, 0), part('orb0', 5, 4, -1, 7, 6, 1, 0, 5, 0), part('orb1', -7, 4, -1, -5, 6, 1, 0, 5, 0), part('orb2', -1, 4, 5, 1, 6, 7, 0, 5, 0), part('tail', -1.5, 0, 1, 1.5, 3, 4, 0, 5, 0)];
}
// ---- 生き物の絵（1枚の画像にまとめる） ----
function buildMobAtlas() {
  buildModels();
  const cv = document.createElement('canvas'); cv.width = cv.height = MOB_TEX;
  const ctx = cv.getContext('2d'), im = ctx.createImageData(MOB_TEX, MOB_TEX), d = im.data;
  let sx = 1, sy = 1, rowH = 0;
  const px = (x, y, c, a) => { const i = (y * MOB_TEX + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a === undefined ? 255 : a; };
  for (const mname in MODELS) {
    const rng = mulberry32(strSeed('mob_' + mname));
    for (const p of MODELS[mname]) {
      const w = Math.ceil(p.b[3] - p.b[0]), h = Math.ceil(p.b[4] - p.b[1]), dd = Math.ceil(p.b[5] - p.b[2]);
      p.uv = [];
      for (let f = 0; f < 6; f++) {
        const fw = f < 2 ? dd : w, fh = (f === 2 || f === 3) ? dd : h;
        if (sx + fw + 1 > MOB_TEX) { sx = 1; sy += rowH + 1; rowH = 0; }
        p.uv.push([sx, sy, fw, fh]);
        const g = { w: fw, h: fh, rng, px: (x, y, c, a) => { if (x >= 0 && x < fw && y >= 0 && y < fh) px(sx + x, sy + y, c, a); },
          fill(pal) { for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) px(sx + x, sy + y, pal[Math.floor(rng() * pal.length)]); },
          rect(x0, y0, w2, h2, c) { for (let y = y0; y < y0 + h2; y++) for (let x = x0; x < x0 + w2; x++) g.px(x, y, c); } };
        paintMob(mname, p.id, f, g);
        sx += fw + 1; if (fh > rowH) rowH = fh;
      }
    }
  }
  ctx.putImageData(im, 0, 0);
  MOB_CV = cv; MOB_USED = sy + rowH;
  return cv;
}
let MOB_USED = 0;
function paintMob(m, id, f, g) {
  if (m.length === 3 && m.startsWith('pl')) { paintHuman(id, f, g, [0, +m[2] % 6, 0, +m[2], 0]); return; }
  if (NUSHI_PAL[m]) { paintNushi(m, id, f, g); return; }
  if (id.startsWith('glow')) { const q = m === 'oogumo' ? ['#ff5a3c', '#ff7a52'] : m === 'gaikotsu' ? ['#7fd6ff', '#a6e6ff'] : m === 'zombi' ? ['#ffb347', '#ffc870'] : ['#fff2a8', '#fff8d0']; g.fill(CP(q)); return; }
  if (m === 'sakana') { g.fill(CP(f === 3 ? ['#ffffff', '#f2f2f2'] : f === 2 ? ['#a8a8a8', '#989898', '#b4b4b4'] : ['#d8d8d8', '#e6e6e6', '#cacaca'])); if (f < 2 && id === 'body') { g.rect(0, 0, g.w, 1, C('#9a9a9a')); g.rect(0, g.h - 1, g.w, 1, C('#ffffff')); for (let i = 1; i < g.w; i += 2) g.px(i, 2, C('#b0b0b0')); } if (f < 2 && id === 'nose') { g.px(0, 0, C('#101418')); g.px(1, 0, C('#f8f8f8')); } if (id === 'tail' && f < 2) for (let y = 0; y < g.h; y++) g.rect(0, y, g.w, 1, C(y & 1 ? '#a8a8a8' : '#c8c8c8')); return; }
  if (m === 'utsubo') { g.fill(CP(f === 3 || id === 'jaw' ? ['#d6c68a', '#c8b878'] : ['#7a6a2a', '#8c7a34', '#6a5a22'])); if (id !== 'jaw' && f !== 3) for (let i = 0; i < g.w * g.h / 7; i++) g.px(Math.floor(g.rng() * g.w), Math.floor(g.rng() * g.h), C(g.rng() < 0.6 ? '#3c3210' : '#c8b050')); if (id === 'head' && f < 2) { const x = f === 0 ? g.w - 3 : 2; g.px(x, 1, C('#f8f4d0')); g.px(x + (f ? -1 : 1), 1, C('#101010')); g.rect(0, g.h - 1, g.w, 1, C('#f4f0e0')); } if (id === 'head' && f === 5) { g.px(0, 1, C('#f8f4d0')); g.px(5, 1, C('#f8f4d0')); for (let x = 0; x < g.w; x += 2) g.px(x, g.h - 1, C('#ffffff')); } if (id === 'jaw' && f === 2) g.fill(CP(['#8a2a2a', '#a03838'])); return; }
  const front = f === 5, top = f === 2, isLeg = id.startsWith('leg') || id.startsWith('foot');
  if (m === 'sheep') {
    const wool = CP(['#efe9dc', '#e6dfd0', '#f6f1e6', '#ebe4d6']), skin = CP(['#6b5a4e', '#62524a', '#74635a']);
    if (isLeg) { g.fill(skin); if (!top) g.rect(0, 0, g.w, 2, wool[0]); if (f !== 2 && f !== 3) g.rect(0, g.h - 1, g.w, 1, C('#3d322c')); return; }
    if (id === 'head') {
      g.fill(skin); if (top || f === 4) { g.fill(wool); return; }
      g.rect(0, 0, g.w, 2, wool[1]);
      if (front) { g.px(1, 2, C('#f4f4f4')); g.px(4, 2, C('#f4f4f4')); g.px(1, 3, C('#1b1b1b')); g.px(4, 3, C('#1b1b1b')); g.rect(2, 4, 2, 1, C('#c9a09a')); g.px(2, 5, C('#4a3c35')); g.px(3, 5, C('#4a3c35')); }
      return;
    }
    g.fill(wool); for (let i = 0; i < g.w * g.h / 9; i++) g.px(Math.floor(g.rng() * g.w), Math.floor(g.rng() * g.h), C('#d8d0bf'));
  } else if (m === 'pig') {
    const pink = CP(['#f0a8a8', '#eb9c9c', '#f5b5b5', '#eea2a2']);
    g.fill(pink);
    if (isLeg && f !== 2 && f !== 3) g.rect(0, g.h - 1, g.w, 1, C('#9a5f5a'));
    if (id === 'head' && front) { g.px(1, 2, C('#ffffff')); g.px(6, 2, C('#ffffff')); g.px(1, 3, C('#1b1b1b')); g.px(6, 3, C('#1b1b1b')); }
    if (id === 'snout') { g.fill(CP(['#e08f8f', '#d98585'])); if (front) { g.px(0, 1, C('#a85f5f')); g.px(3, 1, C('#a85f5f')); } }
  } else if (m === 'cow') {
    const cream = CP(['#f2ede4', '#e8e2d6', '#f6f2ea']), brown = C('#5a3d2b'), brown2 = C('#4d3324');
    if (id.startsWith('horn')) { g.fill(CP(['#e8e0cf', '#d9d0bc'])); return; }
    g.fill(cream);
    for (let k = 0; k < 2 + Math.floor(g.w * g.h / 50); k++) { const cx = g.rng() * g.w, cy = g.rng() * g.h, r = 1.5 + g.rng() * 2.6; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (Math.hypot(x - cx, (y - cy) * 1.2) < r) g.px(x, y, g.rng() < 0.8 ? brown : brown2); }
    if (isLeg && f !== 2 && f !== 3) g.rect(0, g.h - 2, g.w, 2, C('#3a2a1f'));
    if (id === 'head') {
      if (front) { g.fill([brown, brown2]); g.rect(3, 0, 2, 5, cream[0]); g.rect(1, 5, 6, 3, C('#e2c4b4')); g.px(2, 6, C('#7a5a50')); g.px(5, 6, C('#7a5a50')); g.px(1, 2, C('#ffffff')); g.px(6, 2, C('#ffffff')); g.px(1, 3, C('#141414')); g.px(6, 3, C('#141414')); }
    }
  } else if (m === 'chicken') {
    if (id === 'beak') { g.fill(CP(['#f0a030', '#e6952a'])); return; }
    if (id === 'comb') { g.fill(CP(['#d63a2f', '#c53228'])); return; }
    if (isLeg) { g.fill(CP(['#e8b030', '#d9a428'])); return; }
    g.fill(CP(['#f8f8f4', '#eeeee8', '#ffffff']));
    if (id === 'head' && (f === 0 || f === 1)) g.px(f === 0 ? 2 : 0, 1, C('#141414'));
    if (id === 'head' && front) { g.px(0, 1, C('#141414')); g.px(3, 1, C('#141414')); g.rect(1, 4, 2, 1, C('#d63a2f')); }
    if (id.startsWith('wing')) for (let y = 1; y < g.h; y += 2) g.rect(0, y, g.w, 1, C('#e2e2da'));
  } else if (m === 'shade' || m === 'king') {
    const king = m === 'king';
    if (id === 'crown' || id.startsWith('spike')) { g.fill(CP(['#f6cf3e', '#e8bd2e', '#fff3a0'])); if (id === 'crown' && f !== 2 && f !== 3) for (let x = 1; x < g.w; x += 3) g.px(x, 0, x % 2 ? C('#d63a2f') : C('#6ee6de')); return; }
    const a = king ? C('#1c1338') : C('#2a2350'), b = king ? C('#0c0818') : C('#141028'), hi = king ? C('#6a3fd0') : C('#463b80');
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const t = (top ? 0 : y / Math.max(1, g.h - 1)) + (g.rng() - 0.5) * 0.25; g.px(x, y, lerp3(a, b, clamp(t, 0, 1)).map(Math.round)); }
    for (let i = 0; i < g.w * g.h / 10; i++) { const x = Math.floor(g.rng() * g.w), y = Math.floor(g.rng() * g.h); g.px(x, y, hi); if (g.rng() < 0.5) g.px(x, y + 1, hi); }
    if (id === 'head' && front) {
      const e = king ? C('#ff4a3a') : C('#fff2a8'), e2 = king ? C('#ffb0a0') : C('#ffffff');
      g.rect(1, 3, 2, 1, e); g.rect(5, 3, 2, 1, e); g.px(1, 3, e2); g.px(6, 3, e2); g.px(2, 4, e, 255); g.px(5, 4, e, 255);
      if (king) { g.rect(2, 6, 4, 1, C('#ff4a3a')); g.px(2, 5, C('#ff4a3a')); g.px(5, 5, C('#ff4a3a')); }
    }
    if (id.startsWith('arm') && f !== 2 && f !== 3) g.rect(0, g.h - 2, g.w, 2, hi);
  } else if (m === 'zombi') {
    const skin = CP(['#6f8f6a', '#66855f', '#789a72', '#5d7b58']), cloth = CP(['#5b4f6d', '#534764', '#645777', '#4a3f5a']), rag = CP(['#6d4b36', '#62432f', '#78543d']), dirt = CP(['#6b4a2f', '#5e4029', '#775438']);
    if (id === 'sodA') { g.fill(top ? CP(['#6aa04a', '#5f9241', '#76ac54']) : dirt); if (!top && f !== 3) for (let x = 0; x < g.w; x++) if (g.rng() < 0.6) g.px(x, 0, C('#5f9241')); return; }
    if (id === 'sprout') { g.fill(CP(['#7fc25a', '#6fb04c'])); if (!top) g.rect(0, g.h - 2, g.w, 2, C('#4f8a38')); return; }
    if (id === 'jaw') { g.fill(skin); if (front) { g.rect(0, 0, g.w, 1, C('#2a1d1f')); g.px(1, 0, C('#e6dfc8')); g.px(4, 0, C('#e6dfc8')); } return; }
    if (id === 'head') { g.fill(skin); for (let i = 0; i < g.w * g.h / 10; i++) g.px(Math.floor(g.rng() * g.w), Math.floor(g.rng() * g.h), C('#4c6a4a')); if (front) { g.rect(1, 2, 2, 3, C('#26332a')); g.rect(5, 2, 2, 3, C('#26332a')); g.rect(3, 4, 2, 2, C('#4c6a4a')); g.rect(6, 6, 2, 1, C('#8c4a44')); } return; }
    if (id === 'hem') { if (f === 2 || f === 3) { g.fill(cloth); return; } for (let x = 0; x < g.w; x++) { const l = 2 + Math.floor(g.rng() * 3); for (let y = 0; y < g.h; y++) g.px(x, y, cloth[y & 3], y < l ? 255 : 0); } return; }
    if (id === 'body') { g.fill(cloth); if (front) { g.rect(3, 2, 3, 4, skin[1]); g.rect(3, 3, 3, 1, C('#4c6a4a')); g.px(2, 2, cloth[3]); } for (let i = 0; i < 6; i++) g.px(Math.floor(g.rng() * g.w), Math.floor(g.rng() * g.h), dirt[0]); return; }
    if (isLeg) { g.fill(rag); if (f !== 2 && f !== 3) { g.rect(0, g.h - 3, g.w, 3, skin[3]); for (let x = 0; x < g.w; x++) if (g.rng() < 0.5) g.px(x, g.h - 3, rag[0]); g.rect(0, g.h - 1, g.w, 1, dirt[1]); } return; }
    g.fill(skin); if (f !== 2 && f !== 3) { g.rect(0, 0, g.w, 4, cloth[0]); for (let x = 0; x < g.w; x++) if (g.rng() < 0.6) g.px(x, 4, cloth[2]); g.rect(0, g.h - 1, g.w, 1, dirt[0]); }
  } else if (m === 'gaikotsu') {
    const bone = CP(['#e9e3d0', '#ddd6c0', '#f3eedd', '#d2cab2']), dk = C('#a39a80');
    g.fill(bone); for (let i = 0; i < g.w * g.h / 12; i++) g.px(Math.floor(g.rng() * g.w), Math.floor(g.rng() * g.h), dk);
    if (id === 'head') { if (front) { g.rect(1, 2, 2, 3, C('#1d1a22')); g.rect(5, 2, 2, 3, C('#1d1a22')); g.rect(3, 4, 2, 1, C('#1d1a22')); for (let x = 1; x < g.w - 1; x += 2) g.px(x, 6, C('#6a6350')); } else if (top) { g.px(4, 2, dk); g.px(4, 3, dk); g.px(5, 4, dk); } }
    else if (id === 'jaw' && front) for (let x = 0; x < g.w; x += 2) g.px(x, 0, C('#6a6350'));
    else if (id === 'spine') for (let y = 1; y < g.h; y += 2) g.rect(0, y, g.w, 1, dk);
    else if (id.startsWith('rib') && front) g.rect(Math.floor(g.w / 2) - 1, 0, 2, g.h, C('#5a5344'));
    else if (isLeg || id.startsWith('arm')) { if (f !== 2 && f !== 3) { g.rect(0, Math.floor(g.h / 2), g.w, 1, dk); g.rect(0, g.h - 1, g.w, 1, dk); } }
  } else if (m === 'oogumo') {
    const fur = CP(['#3b2f3f', '#332837', '#453749', '#2c222f']), band = C('#c9783a'), lt = C('#e8b46a');
    g.fill(fur);
    if (id.startsWith('leg')) { for (let x = 0; x < g.w; x += 3) if (id.endsWith('a')) g.rect(x, 0, 1, g.h, band); if (id.endsWith('b') && f !== 2 && f !== 3) for (let y = 1; y < g.h; y += 4) g.rect(0, y, g.w, 1, band); return; }
    if (id.startsWith('fang')) { g.fill(CP(['#1f1722', '#2a1f2d'])); if (f !== 2 && f !== 3) g.rect(0, g.h - 1, g.w, 1, C('#e8dcc0')); return; }
    for (let i = 0; i < g.w * g.h / 9; i++) g.px(Math.floor(g.rng() * g.w), Math.floor(g.rng() * g.h), C('#5a4a5e'));
    if (id === 'abd' && (top || f === 4)) { const cx = (g.w - 1) / 2; for (let k = 0; k < 3; k++) { const cy = 2 + k * 4, r = 2.6 - k * 0.6; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const q = Math.abs(x - cx) + Math.abs(y - cy); if (q <= r) g.px(x, y, q <= r - 1.4 ? lt : band); } } }
    if (id === 'head' && front) g.rect(1, g.h - 1, g.w - 2, 1, C('#1f1722'));
  } else if (m === 'rock') {
    if (id.startsWith('eye')) { g.fill(CP(['#ffb02e', '#ffd75a'])); if (front) g.px(1, 1, C('#5a2a00')); return; }
    g.fill(CP(['#8f9195', '#7e8085', '#9c9ea2', '#74767b', '#85878c']));
    for (let i = 0; i < g.w * g.h / 14; i++) { const x = Math.floor(g.rng() * g.w), y = Math.floor(g.rng() * g.h); g.rect(x, y, 2, 1, C('#5d8a3a')); }
    for (let i = 0; i < g.w * g.h / 20; i++) g.px(Math.floor(g.rng() * g.w), Math.floor(g.rng() * g.h), C('#55575c'));
    if (id === 'body' && front) { for (let x = 3; x < 9; x++) g.px(x, 8 + (x & 1), C('#2a2a2d')); g.rect(1, 2, 3, 3, C('#3a3a3d')); g.rect(8, 2, 3, 3, C('#3a3a3d')); }
    if (id === 'body' && top) for (let i = 0; i < 10; i++) g.px(Math.floor(g.rng() * g.w), Math.floor(g.rng() * g.h), C('#6a9a44'));
  } else if (NAKA_KIND[m]) { paintNaka(m, id, f, g, isLeg, front, top);
  } else if (m === 'dog') {
    const tan = CP(['#c98f55', '#c0864d', '#d29a60', '#b97e46']), cream = CP(['#f2e6d0', '#eadcc2', '#f8efdd']);
    if (id === 'collar') { g.fill(CP(['#c9413a', '#b8352f'])); if (front || f === 4) g.px(Math.floor(g.w / 2), Math.floor(g.h / 2), C('#f6cf3e')); return; }
    if (id.startsWith('ear')) { g.fill(CP(['#8a5a30', '#7c5029'])); return; }
    if (id === 'snout') { g.fill(cream); if (front) { g.rect(1, 0, 1, 1, C('#1b1b1b')); g.px(1, 2, C('#7a4a3a')); } return; }
    if (id === 'tail') { g.fill(tan); if (f === 4) g.fill(cream); return; }
    g.fill(tan);
    if (isLeg) { if (f !== 2 && f !== 3) g.rect(0, g.h - 2, g.w, 2, cream[0]); return; }
    if (id === 'body') { if (f === 3) g.fill(cream); else if (!top) g.rect(0, g.h - 2, g.w, 2, cream[1]); }
    if (id === 'head' && front) { g.rect(1, 3, 4, 2, cream[0]); g.px(1, 1, C('#141414')); g.px(4, 1, C('#141414')); g.px(1, 0, C('#fffaf0')); g.px(4, 0, C('#fffaf0')); }
  } else if (m === 'horse') {
    const coat = CP(['#f1ece2', '#e8e2d6', '#f6f2ea', '#ece6da']), dark = CP(['#2e2622', '#28211d', '#352c27']);   // 体は 白っぽく描いて、毛色を かけ算する
    if (id === 'saddle') { g.fill(CP(['#9a5a2c', '#8c5026', '#a66332'])); if (f !== 2 && f !== 3) g.rect(0, g.h - 1, g.w, 1, C('#5a3418')); return; }
    if (id === 'mane' || id === 'tail') { g.fill(dark); return; }
    g.fill(coat);
    if (isLeg && f !== 2 && f !== 3) g.rect(0, g.h - 2, g.w, 2, dark[0]);
    if (id === 'head') { if (f === 0 || f === 1) { const ex = f === 0 ? 3 : g.w - 4; g.px(ex, 2, C('#1b1b1b')); g.px(ex, 3, C('#1b1b1b')); g.px(ex + (f === 0 ? -1 : 1), 2, C('#f4f4f4')); } }
    else if (id === 'muzzle') { g.rect(0, 0, g.w, g.h, C('#d9cfc0')); if (front) { g.px(1, 1, dark[0]); g.px(g.w - 2, 1, dark[0]); g.rect(1, g.h - 1, g.w - 2, 1, C('#8a7a6a')); } }
  } else if (m === 'boat') {
    g.fill(CP(['#b08a52', '#a88049', '#b9945c', '#a17a44']));
    if (id === 'seat') g.fill(CP(['#8a6638', '#7e5c30'])); else if (!top && f !== 3) { g.rect(0, g.h - 1, g.w, 1, C('#6e4c29')); if (id !== 'bottom') g.rect(0, 0, g.w, 1, C('#caa66c')); }
  } else if (m === 'cart') {
    if (id.startsWith('wheel')) { g.fill(CP(['#2a2c30', '#33363b'])); return; }
    g.fill(CP(['#8e949c', '#868c94', '#969ca4', '#80868e']));
    if (!top && f !== 3) { g.rect(0, 0, g.w, 1, C('#c4c9d0')); g.rect(0, g.h - 1, g.w, 1, C('#5a6068')); }
  } else if (m === 'sato') {
    const cloth = CP(['#f2efe6', '#e9e5da', '#f7f4ec', '#ece8de']), skin = CP(['#e6b98c', '#dfb083', '#ecc296']), hair = CP(['#3b2a20', '#33241b', '#44322a']), dark = C('#2a2320');
    const straw = CP(['#dcc070', '#d0b262', '#e6cc82', '#c6a654']);
    if (id === 'j0brim' || id === 'j0hat') { g.fill(straw); if (top) { for (let y = 0; y < g.h; y++) for (let x = (y & 1); x < g.w; x += 3) g.px(x, y, C('#b8964a')); } else if (id === 'j0hat') g.rect(0, g.h - 1, g.w, 1, C('#b0452f')); return; }
    if (id === 'j1band') { g.fill(CP(['#f4f1ea', '#e8e4da'])); if (f === 4) g.rect((g.w >> 1) - 1, 0, 2, g.h, C('#c9c3b4')); return; }
    if (id === 'j1apron') { g.fill(CP(['#4a3a2e', '#42332a', '#54433a'])); if (front) { g.rect(0, 0, g.w, 1, C('#2e241e')); g.rect(2, 3, 3, 2, C('#6a5648')); } return; }
    if (id === 'j2cap') { g.fill(CP(['#5a6b3a', '#516232', '#647542'])); if (!top && f !== 3) g.rect(0, g.h - 1, g.w, 1, C('#3d4a26')); return; }
    if (id === 'j2feather') { g.fill(CP(['#d8503a', '#c8432f', '#e86a4a'])); return; }
    if (id === 'j3base' || id === 'j3board') { g.fill(CP(['#2c3350', '#262c46', '#333b5c'])); if (id === 'j3board' && top) g.rect((g.w >> 1) - 1, (g.h >> 1) - 1, 2, 2, C('#e6c860')); return; }
    if (isLeg) { g.fill(CP(['#5a4a3e', '#514236', '#645346'])); if (f !== 2 && f !== 3) g.rect(0, g.h - 1, g.w, 1, C('#c9a66b')); return; }
    if (id === 'sash') { g.fill(CP(['#b0452f', '#a53d28', '#bc4f38'])); if (front) g.rect((g.w >> 1) - 1, 0, 2, g.h, C('#d9a441')); return; }
    if (id === 'head') {
      g.fill(skin); if (top) { g.fill(hair); return; } if (f === 3) return;
      g.rect(0, 0, g.w, 1, hair[0]);
      if (front) { g.px(0, 1, hair[1]); g.px(g.w - 1, 1, hair[1]); g.px(1, 1, hair[2]); g.px(g.w - 2, 1, hair[2]); g.px(2, 3, dark); g.px(4, 3, dark); g.px(1, 4, C('#f0a090')); g.px(5, 4, C('#f0a090')); g.px(3, 5, C('#a8644a')); }
      else if (f === 4) g.rect(0, 0, g.w, 5, hair[1]);
      else g.rect(0, 0, g.w, 3, hair[2]);
      return;
    }
    g.fill(cloth);   // 上着と そで（色は しごとごとに かけ算する）
    if (id === 'body') {
      if (front) { for (let y = 0; y < 5; y++) { g.px(3 - Math.min(3, y >> 1), y, C('#b9b3a4')); g.px(4 + Math.min(3, y >> 1), y, C('#b9b3a4')); } g.rect(3, 0, 2, 2, skin[0]); }
      if (f !== 2 && f !== 3) g.rect(0, g.h - 1, g.w, 1, C('#b9b3a4'));
    } else if (f !== 2 && f !== 3) g.rect(0, g.h - 2, g.w, 2, C('#c9c3b4'));
  } else if (m === 'yumikage') {
    const cloth = CP(['#2b3050', '#262b48', '#30365a', '#23284a']), straw = CP(['#cfae62', '#c2a056', '#d8b86c', '#b8964a']);
    if (id === 'bow') { g.fill(CP(['#8a5f33', '#7a5630', '#96693a'])); if (f === 0 || f === 1 || top) { g.px(0, 0, C('#e9e6d8')); g.px(g.w - 1, 0, C('#e9e6d8')); } return; }
    if (id === 'brim' || id === 'hat') { g.fill(straw); if (top || f === 3) { for (let i = 0; i < g.w; i += 2) for (let y = 0; y < g.h; y++) if ((i + y) % 4 === 0) g.px(i, y, C('#a8873e')); } else if (id === 'hat') g.rect(0, g.h - 1, g.w, 1, C('#7a2f2a')); return; }
    g.fill(cloth);
    if (id === 'head') { g.fill(CP(['#15172a', '#1a1c32', '#121426'])); if (front) { g.rect(1, 3, 2, 1, C('#bfe8ff')); g.rect(4, 3, 2, 1, C('#bfe8ff')); g.px(1, 4, C('#7fc4ee')); g.px(5, 4, C('#7fc4ee')); } }
    else if (id === 'body') { if (front) { for (let y = 0; y < g.h; y++) g.px(Math.min(g.w - 1, 1 + (y >> 1)), y, C('#3d4470')); g.rect(0, g.h - 4, g.w, 1, C('#7a2f2a')); } else if (f !== 2 && f !== 3) g.rect(0, g.h - 4, g.w, 1, C('#7a2f2a')); }
    else if (id.startsWith('arm')) { if (f !== 2 && f !== 3) g.rect(0, g.h - 2, g.w, 2, C('#15172a')); }
    else if (isLeg) { if (f !== 2 && f !== 3) { g.rect(0, g.h - 2, g.w, 2, C('#15172a')); g.rect(0, g.h - 5, g.w, 1, C('#cfae62')); } }
  } else if (m === 'bakudake') {
    const capP = CP(['#d9532e', '#cf4a28', '#e25d36', '#d44f2b']), cream = CP(['#efe2c4', '#e8d9b8', '#f4e9cf']), spot = C('#f8ecc8');
    if (id.startsWith('foot')) { g.fill(CP(['#8a6a4a', '#7c5e40'])); return; }
    if (id === 'stem') {
      g.fill(cream); if (f !== 2 && f !== 3) { g.rect(0, 0, g.w, 1, C('#c9b48a')); for (let x = 0; x < g.w; x += 2) g.px(x, 1, C('#d8c8a0')); }
      if (front) { g.rect(1, 3, 2, 1, C('#2a2320')); g.rect(4, 3, 2, 1, C('#2a2320')); g.px(1, 2, C('#6b5a4e')); g.px(2, 2, C('#6b5a4e')); g.px(4, 2, C('#6b5a4e')); g.px(5, 2, C('#6b5a4e')); g.rect(3, 5, 1, 1, C('#8a5a4a')); }
      return;
    }
    g.fill(capP);
    if (f === 3) { g.fill(CP(['#e9d6b0', '#dcc79e'])); for (let x = 0; x < g.w; x += 2) g.rect(x, 0, 1, g.h, C('#c9b48a')); return; }
    const n = Math.max(2, Math.floor(g.w * g.h / 22));
    for (let k = 0; k < n; k++) { const cx = 1 + Math.floor(g.rng() * (g.w - 2)), cy = (top ? 1 : 0) + Math.floor(g.rng() * Math.max(1, g.h - 2)), big = g.rng() < 0.45; g.rect(cx, cy, big ? 2 : 1, big ? 2 : 1, spot); }
    if (!top && id === 'cap') g.rect(0, g.h - 1, g.w, 1, C('#a83a1e'));
  } else if (m === 'itohaki') {
    const fur = CP(['#e9efe0', '#dfe7d4', '#f2f6ea', '#e3ebd8']), teal = C('#5fa8a0');
    if (id.startsWith('leg')) { g.fill(CP(['#4f8f88', '#458078'])); return; }
    if (id.startsWith('ant')) { g.fill(CP(['#5fa8a0', '#4f968e'])); if (f !== 3) g.px(0, 0, C('#ffe08a')); return; }
    g.fill(fur);
    for (let i = 0; i < g.w * g.h / 7; i++) g.px(Math.floor(g.rng() * g.w), Math.floor(g.rng() * g.h), C('#cfd8c2'));
    if (id === 'head') { if (front) { g.rect(1, 2, 2, 2, C('#1d2422')); g.rect(5, 2, 2, 2, C('#1d2422')); g.px(1, 2, C('#ffffff')); g.px(5, 2, C('#ffffff')); g.rect(3, 5, 2, 1, C('#3a4a46')); g.px(0, 5, C('#ffd0a8')); g.px(7, 5, C('#ffd0a8')); } }
    else if (id !== 'tail') { if (f === 0 || f === 1) { g.rect(0, 0, 1, g.h, teal); } else if (top) { g.rect(0, 0, g.w, 1, teal); g.rect(Math.floor(g.w / 2) - 1, 2, 2, 2, C('#ffe08a')); } }
    else if (f === 4) g.rect(1, 1, g.w - 2, g.h - 2, teal);
  } else if (m === 'yakebone') {
    const bone = CP(['#3a3436', '#2e292b', '#463f41', '#262123']);
    g.fill(bone);
    for (let i = 0; i < g.w * g.h / 7; i++) { const x = Math.floor(g.rng() * g.w), y = Math.floor(g.rng() * g.h); g.px(x, y, g.rng() < 0.5 ? C('#ff8a1c') : C('#c93d12')); }   // すき間から見える おき火
    if (id === 'body' && (front || f === 4)) for (let y = 1; y < g.h; y += 2) g.rect(1, y, g.w - 2, 1, C('#1a1617'));   // あばら
    if (id === 'head' && front) { g.rect(1, 2, 2, 2, C('#ffb02e')); g.rect(5, 2, 2, 2, C('#ffb02e')); g.px(1, 2, C('#fff3a0')); g.px(6, 2, C('#fff3a0')); g.rect(2, 6, 4, 1, C('#141011')); g.px(3, 5, C('#141011')); }
  } else if (m === 'hoshikage') {
    const a = C('#cfc8ee'), b = C('#8f86c8'), hi = C('#ffffff');
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const t = (top ? 0 : y / Math.max(1, g.h - 1)) + (g.rng() - 0.5) * 0.25; g.px(x, y, lerp3(a, b, clamp(t, 0, 1)).map(Math.round)); }
    for (let i = 0; i < g.w * g.h / 9; i++) g.px(Math.floor(g.rng() * g.w), Math.floor(g.rng() * g.h), g.rng() < 0.5 ? hi : C('#f6cf3e'));
    if (id === 'head' && front) { g.rect(1, 3, 2, 2, C('#1a1038')); g.rect(5, 3, 2, 2, C('#1a1038')); g.px(1, 3, C('#f6cf3e')); g.px(6, 3, C('#f6cf3e')); }
  } else if (m === 'homurabi') {
    if (id === 'mask') {   // 炭のお面
      g.fill(CP(['#2b2624', '#231f1d', '#332d2a']));
      if (front) { g.rect(1, 3, 2, 2, C('#ffd75a')); g.rect(5, 3, 2, 2, C('#ffd75a')); g.px(1, 3, C('#ffffff')); g.px(5, 3, C('#ffffff')); g.rect(2, 7, 4, 1, C('#ff8a1c')); g.px(0, 0, C('#ff8a1c')); g.px(7, 0, C('#ff8a1c')); }
      return;
    }
    const lv = id === 'fl0' ? 0 : id === 'fl1' ? 1 : id === 'fl2' ? 2 : id === 'fl3' ? 3 : 1;   // 下ほど赤く、上ほど黄色い炎
    const pal = [CP(['#c93d12', '#e8591a', '#d94a16']), CP(['#e8591a', '#ff8a1c', '#f2701a']), CP(['#ff8a1c', '#ffb02e', '#ffa126']), CP(['#ffd75a', '#fff3a0', '#ffe27a'])][lv];
    g.fill(pal);
    if (!top && f !== 3) for (let x = 0; x < g.w; x++) if (g.rng() < 0.5) g.px(x, 0, [CP(['#ff8a1c']), CP(['#ffb02e']), CP(['#ffd75a']), CP(['#ffffff'])][lv][0]);
  } else if (m === 'ukikurage') {
    if (id === 'cap' || id === 'dome') {   // かさ：むらさき〜もも色。ふちに明るい玉
      g.fill(id === 'dome' ? CP(['#c477d9', '#b96bd0', '#cf85e2']) : CP(['#a558c4', '#9a4fb8', '#b064ce', '#8f47ad']));
      if (top) for (let k = 0; k < 5; k++) { const cx = 2 + g.rng() * (g.w - 4), cy = 2 + g.rng() * (g.h - 4); for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (Math.hypot(x - cx, y - cy) < 1.5) g.px(x, y, C('#f3b6f0')); }
      if (id === 'cap' && !top && f !== 3) { for (let x = 0; x < g.w; x++) g.px(x, g.h - 1, x % 3 === 1 ? C('#ffe08a') : C('#6f3590')); if (front) { g.rect(4, 1, 2, 2, C('#1e1230')); g.rect(12, 1, 2, 2, C('#1e1230')); g.px(4, 1, C('#ffffff')); g.px(12, 1, C('#ffffff')); } }
      if (f === 3) g.fill(CP(['#6f3590', '#7a3d9c']));
    } else if (id === 'core') g.fill(CP(['#ffe08a', '#ffc23a', '#fff3a0']));
    else { for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) g.px(x, y, C(y < 3 ? '#b064ce' : y < 8 ? '#d08ae0' : '#f3b6f0')); }
  } else if (m === 'magmadama') {
    if (id.startsWith('eye')) { g.fill(CP(['#fff3a0', '#ffd75a'])); if (front) g.px(1, 1, C('#3a1408')); return; }
    if (id === 'tuft') { g.fill(CP(['#ff8a1c', '#ffb02e', '#ffd75a'])); return; }
    g.fill(CP(['#4a2a22', '#3e221b', '#573228', '#44261f']));
    for (let k = 0; k < 3; k++) { let x = Math.floor(g.rng() * g.w), y = 0; for (let i = 0; i < g.h + 3; i++) { g.px(x, y, i % 4 === 0 ? C('#ffd75a') : C('#ff8a1c')); if (g.rng() < 0.5) x += g.rng() < 0.5 ? 1 : -1; else y++; } }
    if (id === 'body' && front) g.rect(3, 9, 6, 1, C('#ff8a1c'));
  } else if (m.startsWith('hoshi')) {
    // ホシクイ：夜空の色の体に、星のもよう。おなかは うすい色
    const a = C('#231a52'), b = C('#0f0a2a');
    if (id.startsWith('eye')) { g.fill(CP(['#fff3a0', '#ffe27a'])); g.px(Math.floor(g.w / 2), 1, C('#b0509a')); return; }
    if (id.startsWith('horn')) { g.fill(CP(['#e6dcff', '#cfc0f6', '#f6f0ff'])); return; }
    if (f === 3) { g.fill(CP(['#8f86c8', '#8279bd', '#9a92d2'])); return; }
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const t = (top ? 0.15 : y / Math.max(1, g.h - 1)) + (g.rng() - 0.5) * 0.3; g.px(x, y, lerp3(a, b, clamp(t, 0, 1)).map(Math.round)); }
    for (let i = 0; i < g.w * g.h / 16; i++) { const x = Math.floor(g.rng() * g.w), y = Math.floor(g.rng() * g.h), c = g.rng() < 0.3 ? C('#fff3a0') : g.rng() < 0.5 ? C('#c8b6ff') : C('#ffffff'); g.px(x, y, c); if (g.rng() < 0.25) { g.px(x + 1, y, c); g.px(x, y + 1, c); g.px(x - 1, y, c); g.px(x, y - 1, c); } }
    if (id.startsWith('wing') && (f === 2)) for (let x = 2; x < g.w; x += 5) for (let y = 0; y < g.h; y++) g.px(x, y, C('#3d2f86'));   // つばさの すじ
    if (id === 'fin' || id === 'fluke') for (let x = 0; x < g.w; x++) if (!top) g.px(x, 0, C('#b0509a'));
    if (id === 'head' && front) { g.rect(2, 7, 10, 1, C('#b0509a')); for (let x = 2; x < 12; x += 2) g.px(x, 8, C('#f6f0ff')); }
    if (id === 'jaw' && front) for (let x = 1; x < g.w; x += 2) g.px(x, 0, C('#f6f0ff'));
  } else if (m === 'wisp') {
    if (id === 'core') { g.fill(CP(['#dff6ff', '#c8f0ff', '#ffffff'])); for (let i = 0; i < g.w; i++) { g.px(i, 0, C('#8fe0ff')); g.px(i, g.h - 1, C('#6fd0ff')); g.px(0, i, C('#8fe0ff')); g.px(g.w - 1, i, C('#8fe0ff')); } if (front) { g.px(1, 2, C('#1a4a70')); g.px(4, 2, C('#1a4a70')); } }
    else g.fill(CP(['#6fd0ff', '#8fe0ff', '#b8eeff']));
  }
}

// ---------------- 生き物の生成と動き ----------------
// 生き物の入れ物を作るだけ（一覧には入れない。乗っている乗り物を描く時にも使う）
function mkMob(type, x, y, z) {
  const d = MOBS[type];
  const e = { kind: 'mob', type, x, y, z, px: x, py: y, pz: z, vx: 0, vy: 0, vz: 0, hw: d.hw, h: d.h, hp: d.hp, maxHp: d.hp, yaw: Math.random() * 6.28, pyaw: 0, headPitch: 0,
    age: 0, hurt: 0, death: 0, atkCd: 0, walk: 0, walkAmp: 0, state: 0, timer: 0, moveYaw: 0, moving: false, panic: 0, kb: 0, dead: false, onGround: false, hitH: false, awake: type !== 'rock', swing: 0, burst: 0, love: 0, breedCd: 0, baby: 0, sheared: false, color: 0, owner: null, tamer: null, broke: false, mad: 0, climb: 0, fuse: 0, see: false, sit: false, eggT: 6000 + rnd(6000), shotCd: 60, summonCd: 200, slam: 0, voiceCd: 100 + rnd(300), fire: 0, vs: 0, home: null, vst: 2, vt: 0, vin: 0, wt: 0, busy: 0, stk: 0, det: 0, path: null, pi: 0, saddle: false, tameN: 0, spinOff0: Math.random() * 6.28, spinSeed0: Math.random() * 6.28 };
  e.pyaw = e.yaw;
  if (type === 'horse') e.color = 1 + rnd(5); if (type === 'neko') e.color = 1 + rnd(NEKO_RGB.length - 1);
  return e;
}
function spawnMob(type, x, y, z) { return addEnt(mkMob(type, x, y, z)); }
function hurtMob(e, dmg, fromX, fromZ, kb) {
  if (e.hurt > 0 || e.hp <= 0 || e.nap > 0) return false;
  if (e.remote) {   // ほかの人が動かしている生き物：たたいたことを持ち主に伝える（体力は持ち主が決める）
    if (MOBS[e.type].tochi && TOCHI.hurt(e, 1) === 0) return false;
    e.hurt = 10; sfxAt('hurt_' + MOBS[e.type].voice, e.x, e.y, e.z);
    fxPuff(e.x, e.y + e.h * 0.6, e.z, 5, 0.75, 0.1, 0.1, { speed: 2, life: 0.4, size: 0.05, grav: 10 });
    net.dm(e.owner, { t: 'hit', n: e.rnid, d: r2(dmg), x: r2(fromX), z: r2(fromZ), k: kb === undefined ? 5.5 : kb, b: e.hb | 0, l: e.hl | 0 }); e.hb = e.hl = 0;
    return true;
  }
  if (MOBS[e.type].tochi) { dmg = TOCHI.hurt(e, dmg); if (!dmg) return false; }
  if (e.hb) { if (!MOBS[e.type].fireproof) e.burnT = Math.max(e.burnT | 0, e.hb); e.hb = 0; }   // 「もえる刃」「火の矢」
  if (e.hl) { e.loot = e.hl; e.hl = 0; }   // 「えものふやし」
  e.hp -= dmg; e.hurt = 10; e.awake = true;
  const dx = e.x - fromX, dz = e.z - fromZ, d = Math.hypot(dx, dz) || 1, k = (kb === undefined ? 5.5 : kb) * (MOBS[e.type].boss ? 0.15 : 1);
  e.vx = dx / d * k; e.vz = dz / d * k; if (e.onGround || MOBS[e.type].fly) e.vy = MOBS[e.type].boss ? 1 : 4.5; e.kb = 6;
  if (!MOBS[e.type].hostile) e.panic = 80 + rnd(40);
  sfxAt('hurt_' + MOBS[e.type].voice, e.x, e.y, e.z);
  fxPuff(e.x, e.y + e.h * 0.6, e.z, 5, 0.75, 0.1, 0.1, { speed: 2, life: 0.4, size: 0.05, grav: 10 });
  if (e.type === 'gaikotsu' && e.hp <= 0 && !e.broke && kb !== 0) {   // 1回目は くずれるだけ
    e.broke = true; e.hp = 1; e.fuse = 1; e.vx *= 0.3; e.vz *= 0.3; sfxAt('die_gai', e.x, e.y, e.z); fxPuff(e.x, e.y + 0.8, e.z, 10, 0.9, 0.87, 0.78, { speed: 2.4, life: 0.6, size: 0.07, grav: 12 });
    return true;
  }
  if (e.type === 'zombi' && e.hp > 0) callPack(e);
  if (e.type === 'oogumo') e.mad = 400;
  if (e.hp <= 0 && AIBO.faint(e)) return true;
  if (e.hp <= 0) { e.death = 1; sfxAt('die_' + MOBS[e.type].voice, e.x, e.y, e.z); }
  return true;
}
// ゾンビの なかま呼び：16マス以内の ゾンビが おこって 走ってくる
function callPack(e) {
  let n = 0; for (const o of ents) if (o.kind === 'mob' && o.type === 'zombi' && !o.remote && o !== e && !o.dead && o.hp > 0 && Math.hypot(o.x - e.x, o.y - e.y, o.z - e.z) < 16) { if (o.mad <= 0) n++; o.mad = 240; }
  e.mad = 240; if (n) sfxAt('say_zombi', e.x, e.y, e.z);
}
function riseFx(world, e) { const b = world.getBlock(Math.floor(e.x), Math.floor(e.y - 0.5), Math.floor(e.z)); if (b && e.age % 2 === 0) fxBlockBits(e.x, e.y + 0.1, e.z, b, 2, 0.8); if (e.age % 9 === 0) sfxAt('dig_' + (b && BLOCKS[b] ? BLOCKS[b].sound : 'dirt'), e.x, e.y, e.z); }
function mobTick(world, e) {
  const d = MOBS[e.type];
  e.age++;
  if (e.hurt > 0) e.hurt--; if (e.atkCd > 0) e.atkCd--; if (e.kb > 0) e.kb--;
  if (e.type === 'dog' && e.tamer && e.hp > 0 && AIBO.tick(world, e)) return;
  if (e.hp <= 0) {
    e.death++;
    const dT = d.deathT || (d.boss ? 50 : 13);
    if (e.type === 'hoshikui' && e.death < dT) { hoshiDying(world, e); return; }
    if (d.boss && e.death < dT) { if (e.death % 3 === 0) fxPuff(e.x, e.y + Math.random() * e.h, e.z, 6, 0.5, 0.3, 0.9, { glow: true, speed: 4, life: 1, size: 0.14, spread: 1.2 }); return; }
    if (e.death > dT) {
      e.dead = true;
      if (e.type === 'hoshikui') hoshiReward(world, e);
      if (!(e.baby > 0)) for (const [id, n] of d.drops(e)) if (n > 0) spawnDrop(e.x, e.y + 0.4, e.z, id, n + (e.loot ? rnd(e.loot + 1) : 0), 0);
      if (e.pk && !(e.baby > 0) && !d.vehicle) spawnXp(e.x, e.y + 0.4, e.z, e.type === 'hoshikui' ? 300 : d.boss ? 80 : d.hostile ? (NIGHT.kind === 1 ? 10 : 5) : 1 + rnd(3));   // 人が たおした時だけ 経験値
      fxPuff(e.x, e.y + e.h * 0.5, e.z, d.boss ? 60 : 10, 0.85, 0.85, 0.85, { speed: d.boss ? 5 : 1.5, life: 0.9, size: 0.1, spread: e.hw * 2 });
      if (e.lastBy && net.on && e.lastBy !== net.pid) net.dm(e.lastBy, { t: 'kill', ty: e.type }); else if (!e.noCredit) player.onKill(e);
    }
    return;
  }
  if (e.mad > 0) e.mad--;
  if (e.type === 'gaikotsu' && e.fuse > 0) {   // ばらばら：4秒で 組みなおす
    if (++e.fuse > 80) { e.fuse = 0; e.broke = false; e.hp = 9; e.hurt = 6; sfxAt('say_gai', e.x, e.y, e.z); }
    else if (e.fuse > 62 && e.fuse % 5 === 0) sfxAt('hurt_gai', e.x, e.y, e.z);
    e.vy -= 1.4; e.vx *= 0.7; e.vz *= 0.7; moveStep(world, e, e.vx * 0.05, e.vy * 0.05, e.vz * 0.05, 0); if (e.y < -20) e.dead = true; return;
  }
  if (e.type === 'zombi' && e.fuse > 0) { e.fuse--; riseFx(world, e); e.vx = e.vz = 0; return; }   // 地面から はい出ている間
  if (d.vehicle) {   // ボート・トロッコ：考えない。水に うく・落ちる・すべって止まる だけ
    const fw = fluidAt(world, e.x, e.y + 0.14, e.z);   // 底が 水面の高さに 来るように うく（中に 水が 見えないように）
    if (fw === 1) e.vy = Math.min(e.vy * 0.8 + 0.6, 1.6); else if (fluidAt(world, e.x, e.y - 0.02, e.z) === 1) e.vy *= 0.5; else e.vy -= 1.4;
    e.vx *= 0.8; e.vz *= 0.8;
    moveStep(world, e, e.vx * 0.05, e.vy * 0.05, e.vz * 0.05, 0);
    if (e.y < -20) e.dead = true;
    return;
  }
  const fl = fluidAt(world, e.x, e.y + 0.3, e.z);
  if (fl === 2 && e.age % 10 === 0 && !d.fireproof) hurtMob(e, 4, e.x, e.z, 0);
  if (e.burnT > 0) {   // もえている：1秒ごとに1ダメージ。水に入ると消える
    e.burnT--; if (fl === 1 || d.fireproof) e.burnT = 0;
    else { if (e.age % 2 === 0) fxPuff(e.x + (Math.random() - 0.5) * e.hw * 2, e.y + Math.random() * e.h, e.z + (Math.random() - 0.5) * e.hw * 2, 1, 1, 0.55 + Math.random() * 0.3, 0.15, { glow: true, speed: 0.3, life: 0.5, size: 0.08, up: 1.2, grav: 0 }); if (e.burnT % 20 === 0) { e.hurt = 0; hurtMob(e, 1, e.x, e.z, 0); if (e.hp <= 0) return; } }
  }
  if (WAZA.tick(world, e)) return;   // 見切られて ふらついている
  const T = mobTarget(e);   // いちばん近い人をねらう
  const pdx = T.x - e.x, pdy = T.y - e.y, pdz = T.z - e.z, pdist = Math.hypot(pdx, pdz), pd3 = Math.hypot(pdx, pdy, pdz);
  const canTarget = d.hostile && !T.dead && T.mode === 0 && game.diff > 0;
  let wantSpeed = 0, wantYaw = e.yaw, chasing = false;
  if (--e.voiceCd <= 0) { e.voiceCd = 160 + rnd(400); if (pd3 < 20 && e.awake) sfxAt('say_' + d.voice, e.x, e.y, e.z); }

  if (d.swim) { swimTick(world, e, d, T, canTarget, pd3); return; }
  if (e.type === 'wisp') { wispTick(world, e, canTarget, pdx, pdy, pdz, pd3, T); return; }
  if (e.type === 'homurabi') { homurabiTick(world, e, canTarget, pdx, pdy, pdz, pd3, T); return; }
  if (e.type === 'ukikurage') { kurageTick(world, e, canTarget, pdx, pdy, pdz, pd3, T); return; }
  if (e.type === 'hoshikui') { hoshiTick(world, e, canTarget, T); return; }
  if (d.tochi) { TOCHI.mob(world, e, T, canTarget); return; }
  if (d.boss) {
    kingTick(world, e, canTarget, pdx, pdz, pdist, pd3, T);
    wantYaw = e.moveYaw; wantSpeed = e.moving ? d.speed * (e.hp < e.maxHp / 2 ? 1.35 : 1) : 0; chasing = true;
  } else if (d.hop) {
    chasing = true;
    if (!e.awake) { if (canTarget && pd3 < 6.5) { e.awake = true; sfxAt('say_rock', e.x, e.y, e.z); } }
    else if (canTarget && pd3 < 22) {
      e.yaw = Math.atan2(-pdx, -pdz);
      if (e.onGround && --e.timer <= 0) { e.timer = 14 + rnd(12); e.squash = 6; e.vy = 7.6; e.vx = pdx / (pdist || 1) * 3.6; e.vz = pdz / (pdist || 1) * 3.6; sfxAt('hop', e.x, e.y, e.z); }
      if (e.atkCd === 0 && Math.abs(pdx) < e.hw + 0.45 && Math.abs(pdz) < e.hw + 0.45 && pdy > -1.8 && pdy < e.h + 0.2) { e.atkCd = 18; hitTarget(T, d.dmg * DIFF_DMG[game.diff], e.x, e.z, 6, d.name); }
    } else if (pd3 > 26) e.awake = false;
  } else if (d.hostile) {
    if (e.type === 'yumikage') {   // はなれて 弓をうつ。近づかれると さがる
      if (canTarget && T.hearth) { chasing = true; wantYaw = Math.atan2(-pdx, -pdz); wantSpeed = pdist > 9 ? d.speed : 0; }
      else if (canTarget && pd3 < (e.raid ? 40 : 20)) {
        chasing = true; wantYaw = Math.atan2(-pdx, -pdz);
        if (e.age % 5 === 0) e.see = losTo(world, e, T);
        wantSpeed = !e.see ? d.speed : pdist > 12 ? d.speed : pdist < 5 ? -d.speed * 0.7 : 0;
        if (e.swing > 0) wantSpeed *= 0.3;
        if (e.see && pd3 < 17) {
          if (e.shotCd > 0) e.shotCd--;
          if (e.shotCd === 0 && e.swing === 0) { e.swing = 16; e.shotCd = 50 + rnd(30); sfxAt('bowdraw', e.x, e.y, e.z); }   // 弓を引く
          if (e.swing === 2) shootArrowAt(e, T, d.dmg);   // はなつ
        }
      } else wander(world, e, d);
    } else if (e.type === 'bakudake') {   // そばまで来て ふくらみ、はじける。はなれると しぼむ
      const cat = NAKA.cat(e, 9);
      if (cat) { if (e.fuse > 0) e.fuse--; chasing = true; wantYaw = Math.atan2(-(e.x - cat.x), -(e.z - cat.z)); wantSpeed = d.speed * 1.35; if (e.age % 40 === 0) fxPuff(e.x, e.y + e.h + 0.2, e.z, 2, 0.6, 0.85, 1, { speed: 0.6, life: 0.6, size: 0.06, up: 0.9 }); }
      else if (canTarget && pd3 < 18) {
        chasing = true; wantYaw = Math.atan2(-pdx, -pdz); wantSpeed = d.speed;
        if (pd3 < (e.fuse > 0 ? 4.5 : 2.8)) { if (e.fuse === 0) sfxAt('fuse', e.x, e.y, e.z); e.fuse++; wantSpeed = 0; }
        else if (e.fuse > 0) e.fuse--;
        if (e.fuse >= 30) { e.dead = true; blastAll(world, e.x, e.y + 0.6, e.z, d.dmg, 5, d.name, 2); return; }
      } else { if (e.fuse > 0) e.fuse--; wander(world, e, d); }
    } else if (e.type === 'itohaki') {   // とびかかる・かむ・糸をはいて 足をおそくする
      if (canTarget && pd3 < 18) {
        chasing = true; wantYaw = Math.atan2(-pdx, -pdz); wantSpeed = d.speed;
        if (pdist < 1.3 && Math.abs(pdy) < 1.6) { wantSpeed = 0; if (e.atkCd === 0) { e.atkCd = 22; e.swing = 8; hitTarget(T, d.dmg * DIFF_DMG[game.diff], e.x, e.z, 5, d.name); } }
        else if (e.onGround && pdist > 2.5 && pdist < 6 && --e.timer <= 0) { e.timer = 45 + rnd(30); e.vy = 7.2; e.vx = pdx / pdist * 7.5; e.vz = pdz / pdist * 7.5; e.kb = 8; sfxAt('hop', e.x, e.y, e.z); }
        if (e.shotCd > 0) e.shotCd--;
        if (e.shotCd === 0 && pd3 > 3.5 && pd3 < 13 && losTo(world, e, T)) {
          e.shotCd = 70 + rnd(50); e.swing = 8;
          const sx = e.x - Math.sin(e.yaw) * 0.5, sy = e.y + 0.45, sz = e.z - Math.cos(e.yaw) * 0.5, ax = T.x - sx, ay = T.y + 1.1 - sy, az = T.z - sz, al = Math.hypot(ax, ay, az) || 1;
          spawnShot(sx, sy, sz, ax / al * 15, ay / al * 15, az / al * 15, 1, 7); sfxAt('spit', e.x, e.y, e.z);
        }
      } else wander(world, e, d);
    } else if (e.type === 'oogumo') {
      const lit = world.lightLevel(Math.floor(e.x), Math.floor(e.y + 0.4), Math.floor(e.z)) > 11;   // 明るい所では おとなしい
      if (canTarget && pd3 < (e.raid ? 70 : 18) && (e.mad > 0 || !lit)) {
        chasing = true; wantYaw = Math.atan2(-pdx, -pdz); wantSpeed = d.speed;
        if (pdist < 1.5 && Math.abs(pdy) < 1.5) { wantSpeed = 0; if (e.atkCd === 0) { e.atkCd = 22; e.swing = 8; hitTarget(T, d.dmg * DIFF_DMG[game.diff], e.x, e.z, 5, d.name); } }
        else if (e.onGround && pdist > 2.2 && pdist < 5.5 && --e.timer <= 0) { e.timer = 40 + rnd(40); e.vy = 7.6; e.vx = pdx / pdist * 7; e.vz = pdz / pdist * 7; e.kb = 8; sfxAt('hop', e.x, e.y, e.z); }
      } else wander(world, e, d);
    } else if (canTarget && pd3 < (e.raid ? 70 : e.mad > 0 ? 40 : 22)) {
      chasing = true;
      wantYaw = Math.atan2(-pdx, -pdz); wantSpeed = d.speed * (e.type === 'zombi' && e.mad > 0 ? 1.65 : 1);
      if (e.type === 'zombi' && e.hitH && e.age % 28 === 0) {   // とびらの前では どんどん たたく（こわれない）
        for (const q of [0, 0.8]) {   // 戸の板は マスのはしに あるので、足もとのマスと その先を見る
          const fx = Math.floor(e.x - Math.sin(e.yaw) * q), fz = Math.floor(e.z - Math.cos(e.yaw) * q), b = world.getBlock(fx, Math.floor(e.y + 0.5), fz); if (SHAPE[b] !== S_DOOR) continue;
          e.swing = 8; sfxAt('knock', fx, e.y, fz); fxBlockBits(fx + 0.5, e.y + 1.2, fz + 0.5, b, 3, 0.4); break;
        }
      }
      if (pdist < 1.25 && Math.abs(pdy) < 1.8) {
        wantSpeed = 0;
        if (e.atkCd === 0) { e.atkCd = 20; e.swing = 8; hitTarget(T, d.dmg * DIFF_DMG[game.diff], e.x, e.z, 6, d.name); }
      }
    } else wander(world, e, d);
    if (d.burns && e.age % 20 === 0 && !world.wx && world.dayFactor() > 0.75 && (world.getLightRaw(Math.floor(e.x), Math.floor(e.y + e.h), Math.floor(e.z)) >> 4) === 15 && fl !== 1) {
      e.fire = 25; hurtMob(e, 3, e.x, e.z, 0); fxPuff(e.x, e.y + 1, e.z, 12, e.type === 'shade' ? 0.25 : 1, e.type === 'shade' ? 0.2 : 0.5, e.type === 'shade' ? 0.45 : 0.15, { glow: e.type !== 'shade', speed: 1.2, life: 1.1, size: 0.1, up: 1.4 });
    }
  } else {
    passiveLife(world, e, d);
    const goal = e.panic > 0 ? null : passiveGoal(world, e, d);   // [x, z, 速さ, 止まる近さ]。なければ ぶらぶら歩く
    if (e.panic > 0) { e.panic--; if (e.panic % 20 === 0 || e.hitH) e.moveYaw = Math.random() * 6.28; e.moving = true; e.sit = false; }
    else if (goal) { chasing = true; const gx = goal[0] - e.x, gz = goal[1] - e.z, gd = Math.hypot(gx, gz); if (gd > 0.05) wantYaw = Math.atan2(-gx, -gz); wantSpeed = gd > goal[3] ? goal[2] : 0; e.moving = false; }
    else if (e.sit) e.moving = false;
    else wander(world, e, d);
  }
  if (!chasing && e.moving) { wantYaw = e.moveYaw; wantSpeed = d.speed * (d.hostile ? 0.45 : e.panic > 0 ? 2.2 : 1); }
  if (e.swing > 0) e.swing--;
  // 向きと速さ
  if (!d.hop) {
    let dy = wantYaw - e.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
    e.yaw += clamp(dy, -0.35, 0.35);
    if (e.kb === 0) {
      const tx = -Math.sin(e.yaw) * wantSpeed, tz = -Math.cos(e.yaw) * wantSpeed, acc = e.onGround || fl ? 0.4 : 0.08;
      e.vx += (tx - e.vx) * acc; e.vz += (tz - e.vz) * acc;
    }
    if (e.type === 'oogumo') { const up = wantSpeed > 0 && e.hitH && chasing; if (up) e.vy = 4.6; e.climb += ((up ? 1 : 0) - e.climb) * 0.35; }   // かべを のぼる
    else if (wantSpeed > 0 && e.hitH && e.onGround) e.vy = 8.3;
    if (wantSpeed > 0 && e.onGround && !d.hostile) {   // 崖に近づいたら向きを変える
      const ax = Math.floor(e.x - Math.sin(e.yaw) * 0.9), az = Math.floor(e.z - Math.cos(e.yaw) * 0.9), ay = Math.floor(e.y);
      if (!SOLID[world.getBlock(ax, ay - 1, az)] && !SOLID[world.getBlock(ax, ay - 2, az)] && !SOLID[world.getBlock(ax, ay - 3, az)]) { e.moveYaw += 2 + Math.random() * 2; e.vx *= 0.2; e.vz *= 0.2; }
    }
  } else if (e.onGround) { e.vx *= 0.5; e.vz *= 0.5; }
  if (fl) { e.vy = Math.min(e.vy * 0.8 + 0.9, 2.2); e.vx *= 0.85; e.vz *= 0.85; }
  else { e.vy -= (d.flutter && e.vy < 0) ? 0.5 : 1.4; if (d.flutter && e.vy < -2.5) e.vy = -2.5; }
  const bv = e.onGround ? HAKO.belt(world, e) : null, ox = e.x + (bv ? bv[0] * 0.05 : 0), oz = e.z + (bv ? bv[1] * 0.05 : 0);
  moveStep(world, e, (e.vx + (bv ? bv[0] : 0)) * 0.05, e.vy * 0.05, (e.vz + (bv ? bv[1] : 0)) * 0.05, fl ? 0 : 0.6);   // 階段やハーフブロックは そのまま歩いてのぼる
  const moved = Math.hypot(e.x - ox, e.z - oz);
  e.walk += moved * 2.6; e.walkAmp += (Math.min(1, moved * 14) - e.walkAmp) * 0.3;
  if (e.y < -20) e.dead = true;
}
const DIFF_DMG = [0, 0.6, 1, 1.5];
function wander(world, e, d) {
  if (--e.timer <= 0) {
    if (e.moving) { e.moving = false; e.timer = 30 + rnd(90); }
    else { e.moving = true; e.moveYaw = Math.random() * 6.28; e.timer = 20 + rnd(60); }
  }
  if (e.moving && e.hitH && Math.random() < 0.1) e.moveYaw += 1.5;
}
function wispTick(world, e, canTarget, pdx, pdy, pdz, pd3, T) {
  let tx = e.x, ty = e.y, tz = e.z;
  if (canTarget && pd3 < 24) {
    const a = e.age * 0.02 + e.spinOff0, rr = 6.5;
    tx = T.x + Math.cos(a) * rr; tz = T.z + Math.sin(a) * rr; ty = T.y + 2.2 + Math.sin(e.age * 0.07) * 0.6;
    e.yaw = Math.atan2(-pdx, -pdz);
    if (--e.shotCd <= 0 && pd3 < 16) {
      e.shotCd = 50 + rnd(40);
      const sx = e.x, sy = e.y + 0.3, sz = e.z, dx = T.x - sx, dy = T.y + 1.0 - sy, dz = T.z - sz, dl = Math.hypot(dx, dy, dz) || 1;
      const hit = world.raycast(sx, sy, sz, dx / dl, dy / dl, dz / dl, dl);
      if (!hit) { spawnShot(sx, sy, sz, dx / dl * 9, dy / dl * 9, dz / dl * 9, MOBS.wisp.dmg, 0); sfxAt('shoot', sx, sy, sz); }
    }
  } else { if (--e.timer <= 0) { e.timer = 40 + rnd(60); e.moveYaw = Math.random() * 6.28; } tx = e.x - Math.sin(e.moveYaw) * 3; tz = e.z - Math.cos(e.moveYaw) * 3; ty = e.y + Math.sin(e.age * 0.05) * 0.5; }
  if (e.kb === 0) { e.vx += clamp((tx - e.x) * 0.6 - e.vx, -0.4, 0.4); e.vy += clamp((ty - e.y) * 0.8 - e.vy, -0.4, 0.4); e.vz += clamp((tz - e.z) * 0.6 - e.vz, -0.4, 0.4); }
  moveAABB(world, e, e.vx * 0.05, e.vy * 0.05, e.vz * 0.05);
  if (e.age % 3 === 0) fxPuff(e.x, e.y + 0.3, e.z, 1, 0.45, 0.8, 1, { glow: true, speed: 0.3, life: 0.5, size: 0.06, up: -0.2, grav: 0 });
  if (world.dayFactor() > 0.75 && !world.wx && e.age % 20 === 0 && (world.getLightRaw(Math.floor(e.x), Math.floor(e.y), Math.floor(e.z)) >> 4) === 15) hurtMob(e, 2, e.x, e.z, 0);
}
function kingTick(world, e, canTarget, pdx, pdz, pdist, pd3, T) {
  e.moving = false;
  if (!canTarget) return;
  e.moveYaw = Math.atan2(-pdx, -pdz);
  const rage = e.hp < e.maxHp / 2;
  if (e.slam > 0) {
    e.slam--;
    if (e.slam === 6) {
      sfxAt('slam', e.x, e.y, e.z); game.shake = 0.5;
      for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; fxPuff(e.x + Math.cos(a) * 2, e.y + 0.2, e.z + Math.sin(a) * 2, 1, 0.4, 0.25, 0.8, { glow: true, speed: 3, life: 0.7, size: 0.12, up: 1.5, grav: 6 }); }
      if (pd3 < 4.3) hitTarget(T, MOBS.king.dmg * DIFF_DMG[game.diff], e.x, e.z, 11, 'カゲの王');
      if (net.on) for (const p of net.peers.values()) if (p !== T && !p.dead && p.mode === 0 && Math.hypot(p.x - e.x, p.y - e.y, p.z - e.z) < 4.3) hitTarget(p, MOBS.king.dmg * DIFF_DMG[game.diff], e.x, e.z, 11, 'カゲの王');
      if (T !== player && !player.dead && Math.hypot(player.x - e.x, player.y - e.y, player.z - e.z) < 4.3) player.damage(MOBS.king.dmg * DIFF_DMG[game.diff], e.x, e.z, 11, 'カゲの王');
    }
    return;
  }
  if (pdist < 3.3 && e.atkCd === 0) { e.slam = 20; e.atkCd = rage ? 34 : 46; e.swing = 20; sfxAt('say_king', e.x, e.y, e.z); return; }
  e.moving = pdist > 2.6;
  if (--e.summonCd <= 0) {
    e.summonCd = rage ? 170 : 260;
    let minions = 0; for (const o of ents) if (o.kind === 'mob' && o.type === 'shade' && !o.dead) minions++;
    if (minions < 4) {
      for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28, sx = e.x + Math.cos(a) * 3, sz = e.z + Math.sin(a) * 3, sy = findFloor(world, Math.floor(sx), Math.floor(e.y + 2), Math.floor(sz)); if (sy !== null) { spawnMob('shade', sx, sy, sz); fxPuff(sx, sy + 1, sz, 20, 0.4, 0.25, 0.8, { glow: true, speed: 2, life: 0.8, size: 0.1 }); } }
      sfxAt('summon', e.x, e.y, e.z);
    }
  }
  if (rage && --e.shotCd <= 0 && pd3 < 26) {
    e.shotCd = 70 + rnd(30);
    const sx = e.x, sy = e.y + 3.2, sz = e.z;
    for (let k = -1; k <= 1; k++) { const dx = T.x - sx, dy = T.y + 1 - sy, dz = T.z - sz, dl = Math.hypot(dx, dy, dz) || 1, a = k * 0.22, cs = Math.cos(a), sn = Math.sin(a); spawnShot(sx, sy, sz, (dx * cs - dz * sn) / dl * 10, dy / dl * 10, (dx * sn + dz * cs) / dl * 10, 4, 1); }
    sfxAt('shoot', sx, sy, sz);
  }
  if (pdist > 9 && e.onGround && e.age % 90 === 0) { e.vy = 9; e.vx = pdx / pdist * 9; e.vz = pdz / pdist * 9; e.kb = 14; sfxAt('hop', e.x, e.y, e.z); }
  // 進路をふさぐブロックをこわす
  if (e.hitH && e.age % 12 === 0 && game.rules.grief !== false) {
    for (let k = 0; k < 6; k++) { const bx = Math.floor(e.x - Math.sin(e.yaw) * 1.2 + (Math.random() - 0.5) * 1.4), by = Math.floor(e.y + Math.random() * 4), bz = Math.floor(e.z - Math.cos(e.yaw) * 1.2 + (Math.random() - 0.5) * 1.4), id = world.getBlock(bx, by, bz); if (id && BLOCKS[id].hard >= 0 && BLOCKS[id].hard < 20 && id !== B.altar && !FLUID[id]) { fxBlockBits(bx + 0.5, by + 0.5, bz + 0.5, id, 8, 0.8); world.spillEnt(bx, by, bz); world.setBlock(bx, by, bz, 0, 0); } }
  }
}
// 弾の種類（dark）：0 ヒトダマ 1 カゲの王 2 ホムラビ（火がつく） 3 ウキクラゲ（当たると はじける） 4 ホシクイ
const SHOT_COL = [[0.45, 0.8, 1], [0.55, 0.3, 1], [1, 0.55, 0.15], [1, 0.42, 0.12], [0.8, 0.7, 1], [1, 1, 1], [1, 1, 1], [0.95, 0.97, 0.92], [0.7, 0.92, 1]], SHOT_SRC = ['ヒトダマ', 'カゲの王', 'ホムラビ', 'ウキクラゲ', 'ホシクイ', 'ユミカゲ', '矢', 'イトハキ', 'ユキヌシ'];
// 弾の種類（dark）：0〜4 光の弾、5 敵の矢、6 人の矢、7 イトハキの糸
const ARROW_G = 20;   // 矢が落ちる速さ（ブロック/秒²）
// 目から相手まで、かべに じゃまされずに見えるか
function losTo(world, e, T) {
  const ex = e.x, ey = e.y + e.h * 0.85, ez = e.z, dx = T.x - ex, dy = T.y + 1.4 - ey, dz = T.z - ez, d = Math.hypot(dx, dy, dz) || 1;
  const hit = world.raycast(ex, ey, ez, dx / d, dy / d, dz / d, d);
  return !hit || !SOLID[hit.id];
}
// 敵が矢をうつ（落ちるぶんを見こして 上をねらう。むずかしさで ねらいの正しさが変わる）
function shootArrowAt(e, T, dmg) {
  const sx = e.x - Math.sin(e.yaw) * 0.45, sy = e.y + e.h * 0.74, sz = e.z - Math.cos(e.yaw) * 0.45;
  const dx = T.x - sx, dy = T.y + 1.0 - sy, dz = T.z - sz, dh = Math.hypot(dx, dz) || 1, sp = 24, t = dh / sp, j = [0, 2.6, 1.5, 0.8][game.diff] || 1.5;
  netShot(spawnShot(sx, sy, sz, dx / dh * sp + (Math.random() - 0.5) * j, dy / t + 0.5 * ARROW_G * t + (Math.random() - 0.5) * j, dz / dh * sp + (Math.random() - 0.5) * j, dmg, 5));
  sfxAt('bowshot', e.x, e.y, e.z);
}
// 矢：重力で落ちる。ブロックに ささると しばらく残る。人の矢（6）は うった人の端末だけが 生き物へのダメージを決める
function arrowTick(world, e) {
  e.age++;
  if (e.stuck > 0) { if (--e.stuck === 0) { e.dead = true; if (e.dark === 6 && !e.foreign && !e.noPick) spawnDrop(e.x, e.y, e.z, I.arrow, 1, 0, 0, 0, 0, 6); } return; }
  if (e.age > 240) { e.dead = true; return; }
  e.vy -= ARROW_G * 0.05; e.vx *= 0.995; e.vz *= 0.995;
  const len = Math.hypot(e.vx, e.vy, e.vz) * 0.05, n = Math.max(1, Math.ceil(len / 0.35)), sx = e.vx * 0.05 / n, sy = e.vy * 0.05 / n, sz = e.vz * 0.05 / n;
  for (let i = 0; i < n; i++) {
    const nx = e.x + sx, ny = e.y + sy, nz = e.z + sz, bx = Math.floor(nx), by = Math.floor(ny), bz = Math.floor(nz), id = world.getBlock(bx, by, bz);
    if (SOLID[id]) {   // ささる
      e.stuck = 26; e.px = e.x; e.py = e.y; e.pz = e.z; sfxAt('arrowhit', e.x, e.y, e.z); fxBlockBits(nx, ny, nz, id, 3, 0.5);
      if (id === B.hajike_box && e.dark === 6 && !e.foreign && e.dmg >= 8) { world.setBlock(bx, by, bz, 0, 0); spawnPrimed(bx + 0.5, by, bz + 0.5, 80); e.dead = true; }   // 力いっぱいの矢で はじけ箱に火がつく
      return;
    }
    e.x = nx; e.y = ny; e.z = nz;
    if (!e.spent && (e.dark === 5 || e.trap || (e.foreign && game.rules.pvp)) && !player.dead && Math.abs(player.x - e.x) < 0.42 && Math.abs(player.z - e.z) < 0.42 && e.y > player.y - 0.1 && e.y < player.y + 1.9) {
      const res = player.damage(e.dmg * (e.dark === 5 ? DIFF_DMG[game.diff] : 1), e.x - e.vx, e.z - e.vz, 3, e.dark === 6 && e.by ? e.by : SHOT_SRC[e.dark]);
      if (res === 'block' && WAZA.up === 9 && e.dark === 5 && !e.foreign) { e.vx *= -1.02; e.vz *= -1.02; e.vy *= -1; e.dark = 6; e.dmg = 7; e.noPick = true; e.ox = player.x; e.oz = player.z; e.age = 0; }
      else if (res === 'block') { e.vx *= -0.25; e.vz *= -0.25; e.vy = 3; e.dark = 5; e.dmg = 0; e.spent = true; }   // 盾で はじいた
      else e.dead = true;
      return;
    }
    if (e.dark === 6 && !e.spent) for (const m of ents) {
      if (m.kind !== 'mob' || m.dead || m.hp <= 0 || Math.abs(m.x - e.x) > m.hw + 0.18 || Math.abs(m.z - e.z) > m.hw + 0.18 || e.y < m.y - 0.15 || e.y > m.y + m.h + 0.15) continue;
      if (m.type === 'dog' && m.tamer === meId()) continue;
      e.dead = true;
      if (!e.foreign) {
        const far = Math.hypot(m.x - e.ox, m.z - e.oz);
        m.pk = 1; if (e.flame) m.hb = 100;
        if (hurtMob(m, e.dmg, e.x - e.vx, e.z - e.vz, 4)) { sfx('arrowding', 0.7); if (e.dmg >= 8) fxPuff(m.x, m.y + m.h * 0.7, m.z, 10, 1, 0.9, 0.3, { glow: true, speed: 3, life: 0.4, size: 0.06 }); game.onStat('arrow', far); }
        else if (m.hurt > 0 && !e.noPick) spawnDrop(e.x, e.y, e.z, I.arrow, 1, 0, 0, 2, 0, 6);   // 当たったばかりで きかなかった矢は 落ちる
      }
      return;
    }
  }
}
function spawnShot(x, y, z, vx, vy, vz, dmg, dark) { return addEnt({ kind: 'shot', x, y, z, px: x, py: y, pz: z, vx, vy, vz, hw: 0.15, h: 0.3, dmg, dark: dark | 0, age: 0, dead: false }); }
// はじける（まわりの人にダメージ。やわらかいブロックをこわすのは、その弾を動かしている端末だけ）
// own＝このはじけを 自分の端末が受け持っている（生き物へのダメージと、大きく こわすのは ここだけ）。digR＝こわす広さ
function blast(world, x, y, z, dmg, rad, src, dig, own, digR) {
  sfxAt('boom', x, y, z); if (Math.hypot(player.x - x, player.y - y, player.z - z) < 20) game.shake = Math.max(game.shake, 0.4);
  fxPuff(x, y, z, 26, 1, 0.6, 0.2, { glow: true, speed: 5, life: 0.5, size: 0.13, spread: 0.6 }); fxPuff(x, y, z, 18, 0.35, 0.32, 0.3, { speed: 2.5, life: 1.1, size: 0.16, spread: 1, up: 1 });
  const dd = Math.hypot(player.x - x, player.y + 0.9 - y, player.z - z);
  if (!player.dead && dd < rad) player.damage(dmg * (1 - dd / (rad + 0.6)) * DIFF_DMG[game.diff], x, z, 7, src);
  if (own) for (const m of ents) {   // まわりの生き物
    if (m.kind !== 'mob' || m.dead || m.hp <= 0) continue;
    const md = Math.hypot(m.x - x, m.y + m.h * 0.5 - y, m.z - z);
    if (md < rad) hurtMob(m, dmg * (1 - md / (rad + 0.6)), x, z, 7);
  }
  if (dig && game.rules.grief !== false) {
    const R = digR || 1, maxHard = R > 1 ? 4 : 2.2;
    for (let dy = -R; dy <= R; dy++) for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
      if (R === 1 ? Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 2 : dx * dx + dy * dy + dz * dz > (R + 0.2 + Math.random() * 0.6) * (R + 0.2 + Math.random() * 0.6)) continue;
      const bx = Math.floor(x) + dx, by = Math.floor(y) + dy, bz = Math.floor(z) + dz, id = world.getBlock(bx, by, bz);
      if (!id || BLOCKS[id].hard < 0 || BLOCKS[id].hard >= maxHard || FLUID[id] || BLOCKS[id].ent || SHAPE[id] === S_PORTAL) continue;
      fxBlockBits(bx + 0.5, by + 0.5, bz + 0.5, id, R > 1 ? 2 : 4, 0.8);
      if (id === B.hajike_box) { world.setBlock(bx, by, bz, 0, 0); spawnPrimed(bx + 0.5, by, bz + 0.5, 8 + rnd(16)); }   // となりの はじけ箱にも 火がうつる
      else if (R > 1 && Math.random() < 0.3) world.breakNatural(bx, by, bz);   // 3つに1つは 落とし物になる
      else world.setBlock(bx, by, bz, 0, 0);
    }
  }
}
// 自分の端末が受け持つ はじけ。同じ世界の人にも知らせる（それぞれの画面で、自分へのダメージを決める）
function blastAll(world, x, y, z, dmg, rad, src, digR) {
  blast(world, x, y, z, dmg, rad, src, true, true, digR);
  if (net.on) for (const p of net.peers.values()) if (p.dim === world.dim && Math.hypot(p.x - x, p.z - z) < 48) net.dm(p.pid, { t: 'boom', x: r2(x), y: r2(y), z: r2(z), a: dmg, r: rad, s: src });
}
// 火のついた はじけ箱
function spawnPrimed(x, y, z, fuse) { sfxAt('fuse', x, y, z); return addEnt({ kind: 'primed', x, y, z, px: x, py: y, pz: z, vx: 0, vy: 4, vz: 0, hw: 0.49, h: 0.98, fuse, age: 0, dead: false, onGround: false }); }
function primedTick(world, e) {
  e.age++; e.vy -= 1.4; moveAABB(world, e, 0, e.vy * 0.05, 0); if (e.onGround) e.vy = 0;
  if (e.age % 3 === 0) fxPuff(e.x, e.y + 1.05, e.z, 1, 0.75, 0.75, 0.75, { speed: 0.3, life: 0.7, size: 0.08, up: 1.2, grav: 0 });
  if (--e.fuse <= 0) { e.dead = true; blastAll(world, e.x, e.y + 0.5, e.z, 26, 6.5, 'はじけ箱', 3); }
}
function shotTick(world, e) {
  if (e.dark === 5 || e.dark === 6) { arrowTick(world, e); return; }
  e.age++;
  const K = e.dark | 0, col = SHOT_COL[K] || SHOT_COL[0];
  if (e.age > (K === 3 ? 170 : 90)) { e.dead = true; return; }
  const nx = e.x + e.vx * 0.05, ny = e.y + e.vy * 0.05, nz = e.z + e.vz * 0.05;
  if (SOLID[world.getBlock(Math.floor(nx), Math.floor(ny), Math.floor(nz))]) {
    e.dead = true;
    if (K === 3) blast(world, e.x, e.y, e.z, e.dmg, 3.2, SHOT_SRC[3], !e.foreign);
    else { fxPuff(e.x, e.y, e.z, 8, col[0], col[1], col[2], { glow: true, speed: 2, life: 0.4, size: 0.07 }); sfxAt('fizz', e.x, e.y, e.z); }
    return;
  }
  e.x = nx; e.y = ny; e.z = nz;
  const hr = K === 3 ? 0.75 : 0.45;
  if (!player.dead && Math.abs(player.x - e.x) < hr && Math.abs(player.z - e.z) < hr && e.y > player.y - 0.2 - (hr - 0.45) && e.y < player.y + 1.9 + (hr - 0.45)) {
    e.dead = true;
    if (K === 3) blast(world, e.x, e.y, e.z, e.dmg, 3.2, SHOT_SRC[3], false);
    else {
      const res = player.damage(e.dmg * DIFF_DMG[game.diff], e.x - e.vx, e.z - e.vz, K === 7 ? 1.5 : 4, SHOT_SRC[K] || SHOT_SRC[0]);
      if (res !== 'block') {
        if (K === 2 && player.mode === 0) player.burnT = Math.max(player.burnT || 0, 70);
        if (K === 7 && player.mode === 0) { if (!(player.webT > 0)) ui.toast('糸が からまった！ 足がおそくなる'); player.webT = 70; sfx('web'); }
      }
    }
  }
  fxPuff(e.x, e.y, e.z, K === 3 ? 2 : 1, col[0], col[1], col[2], { glow: true, speed: 0.4, life: K === 3 ? 0.55 : 0.35, size: K === 3 ? 0.14 : 0.08, up: 0, grav: 0 });
}

function tickEntities(world) {
  const mp = net.on;
  for (let i = 0; i < ents.length; i++) {
    const e = ents[i];
    e.px = e.x; e.py = e.y; e.pz = e.z; if (e.kind === 'mob') e.pyaw = e.yaw;
    if (e.remote) { puppetTick(world, e); continue; }
    if (e.type !== 'hoshikui' && !world.isLoaded(Math.floor(e.x), Math.floor(e.z))) { offloadEnt(world, e); continue; }
    if (e.kind === 'item') itemTick(world, e);
    else if (e.kind === 'mob') { mobTick(world, e); if (mp && !e.dead && e.type !== 'hoshikui' && (e.age & 15) === (e.nid & 15)) handOver(e); }   // 空を飛び回るボスは 持ち主を変えない（変えるたびに 動きが最初からになるため）
    else if (e.kind === 'falling') fallingTick(world, e);
    else if (e.kind === 'primed') primedTick(world, e);
    else shotTick(world, e);
  }
  let w = 0;
  for (let i = 0; i < ents.length; i++) { const e = ents[i]; if (!e.dead) ents[w++] = e; else if (mp && e._ns && !e.remote) net.rmQ.push(e.nid); }
  ents.length = w;
  // しまってあった動物を、その場所が読みこまれたらもどす（ひとり用。みんなの世界は net.pollStash）
  if (!mp && world.stash.size && world.tick % 20 === 3) for (const [k, a] of world.stash) { const c = world.chunks.get(k); if (c && c.stage >= 2) { world.stash.delete(k); for (const r of a) spawnFromRec(r); } }
}

// ---------------- 自然にわく ----------------
function findFloor(world, x, y, z) {
  for (let k = 0; k < 12; k++) {
    const yy = y - k;
    if (yy < 2) return null;
    if (SOLID[world.getBlock(x, yy - 1, z)] && !SOLID[world.getBlock(x, yy, z)] && !SOLID[world.getBlock(x, yy + 1, z)] && !FLUID[world.getBlock(x, yy, z)]) return yy;
  }
  return null;
}
// 原作の決まりにならう：
//  敵…明かりのない場所に、人から24〜128ブロックの間で、数匹まとまって出る。128より遠いと消え、32より遠いままだと少しずつ消える。
//  動物…明るい草の上にまれに出る。消えない（遠くなったらしまっておき、近づいたらもどす）。
const HOSTILE_CAP = [0, 26, 38, 50];
function darkEnough(world, x, y, z) {
  const raw = world.getLightRaw(x, y, z), bl = raw & 15, sky = raw >> 4;
  if (bl > 0 || sky > rnd(32)) return false;
  return sky - world.skyDarken() <= rnd(8);
}
function spawnSpot(world, x, y, z) {   // 下が固いブロックで、体の高さぶん空いているか
  const below = world.getBlock(x, y - 1, z), a = world.getBlock(x, y, z), b = world.getBlock(x, y + 1, z);
  return OPAQUE[below] === 1 && below !== B.bedrock && !SOLID[a] && !SOLID[b] && !FLUID[a] && !FLUID[b];
}
// 出る割合（重み）。夜の地上・赤い月の夜・洞窟
const SPAWN_NIGHT = [['zombi', 27], ['shade', 18], ['gaikotsu', 14], ['oogumo', 13], ['yumikage', 11], ['bakudake', 8], ['itohaki', 5], ['wisp', 4]];
const SPAWN_RED = [['zombi', 48], ['gaikotsu', 18], ['oogumo', 14], ['shade', 10], ['yumikage', 6], ['wisp', 4]];
const SPAWN_CAVE = [['gaikotsu', 24], ['oogumo', 20], ['zombi', 18], ['shade', 14], ['itohaki', 9], ['yumikage', 8], ['bakudake', 7]];
function pickW(L) { let s = 0; for (const q of L) s += q[1]; let r = Math.random() * s; for (const q of L) { r -= q[1]; if (r < 0) return q[0]; } return L[0][0]; }
function trySpawnHostile(world, R) {
  if (world.dim === 1) return trySpawnHomura(world, R);
  if (world.dim === 2) return trySpawnSora(world, R);
  const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * R, x = Math.floor(player.x + Math.cos(a) * r), z = Math.floor(player.z + Math.sin(a) * r);
  if (!world.isLoaded(x, z)) return false;
  const c = world.getChunk(x >> 4, z >> 4), y = findFloor(world, x, 2 + rnd(Math.min(CH - 4, c.maxY + 2)), z);
  if (y === null || !spawnSpot(world, x, y, z) || !darkEnough(world, x, y, z)) return false;
  if (nearestPlayerDist(x + 0.5, y, z + 0.5) < 24) return false;
  if (HEARTH.guard(world, x, y, z)) return false;   // まもりの灯の まわりでは 生まれない
  const ws = game.worldSpawn; if (Math.hypot(ws.x - x, ws.y - y, ws.z - z) < 24) return false;
  if (world.biomeAt(x, z) === BIOME.MUSHROOM) return false;   // キノコの島には敵が出ない
  const under = (world.getLightRaw(x, y, z) >> 4) < 4, below = world.getBlock(x, y - 1, z), rr = Math.random();
  let type = 'shade'; const nk = NIGHT.kind;
  if (under) type = (rr < 0.3 && y < 46 && (below === B.stone || below === B.cobble || below === B.gravel || (below >= B.granite && below <= B.andesite))) ? 'rock' : (rr > 0.94 && y < 34) ? 'wisp' : pickW(SPAWN_CAVE);
  else type = pickW(nk === 1 ? SPAWN_RED : SPAWN_NIGHT);
  const n = type === 'zombi' ? (nk === 1 ? 2 + rnd(3) : world.day <= 2 ? 1 + rnd(2) : 1 + rnd(3)) : type === 'shade' ? 1 + rnd(2) : type === 'rock' || type === 'itohaki' || type === 'gaikotsu' ? 1 + rnd(2) : 1;
  let made = 0;
  for (let k = 0; k < n; k++) {
    const mx = k ? x + rnd(9) - 4 : x, mz = k ? z + rnd(9) - 4 : z, my = k ? findFloor(world, mx, y + 3, mz) : y;
    if (my === null || !world.isLoaded(mx, mz) || !spawnSpot(world, mx, my, mz) || (world.getLightRaw(mx, my, mz) & 15) > 0) continue;
    if (type === 'oogumo') { let ok = true; for (let q = 0; q < 9; q++) if (SOLID[world.getBlock(mx - 1 + q % 3, my, mz - 1 + (q / 3 | 0))]) ok = false; if (!ok) continue; }   // からだが 大きいので 広い所だけ
    const e = spawnMob(type, mx + 0.5, type === 'wisp' ? my + 1.5 : my, mz + 0.5); made++;
    if (type === 'wisp') e.spinOff0 = Math.random() * 6.28;
    if (type === 'zombi') e.fuse = 40 + rnd(20);
    if (nk === 1 && !under) e.loot = 1;   // 赤い月の夜は 落とし物が多い
  }
  return made > 0;
}
// バイオームごとに出る動物。地面が草（や落ち葉の土・きんしの土）の明るい場所に出る
const ANIMAL_POOL = [];
ANIMAL_POOL[BIOME.PLAINS] = ANIMAL_POOL[BIOME.FLOWER] = ANIMAL_POOL[BIOME.MEADOW] = ['sheep', 'cow', 'pig', 'chicken', 'sheep', 'horse'];
ANIMAL_POOL[BIOME.FOREST] = ANIMAL_POOL[BIOME.BIRCH] = ['pig', 'chicken', 'cow', 'dog'];
ANIMAL_POOL[BIOME.FOREST].push('neko');
ANIMAL_POOL[BIOME.CHERRY] = ['neko', 'chicken', 'sheep', 'pig'];
ANIMAL_POOL[BIOME.DARK] = ['pig', 'cow'];
ANIMAL_POOL[BIOME.JUNGLE] = ['neko', 'chicken', 'pig', 'chicken'];
ANIMAL_POOL[BIOME.SAVANNA] = ['cow', 'sheep', 'chicken', 'horse', 'horse'];
ANIMAL_POOL[BIOME.SWAMP] = ['pig', 'chicken'];
ANIMAL_POOL[BIOME.SNOW] = ANIMAL_POOL[BIOME.TAIGA] = ANIMAL_POOL[BIOME.SNOW_TAIGA] = ANIMAL_POOL[BIOME.OLD_TAIGA] = ['sheep', 'sheep', 'chicken', 'dog'];
ANIMAL_POOL[BIOME.MOUNTAIN] = ['yagi', 'yagi', 'sheep', 'cow']; ANIMAL_POOL[BIOME.SNOW_PEAK] = ['yagi']; ANIMAL_POOL[BIOME.MEADOW] = ['yagi', 'sheep', 'cow', 'horse']; ANIMAL_POOL[BIOME.ICE] = ['pengin']; ANIMAL_POOL[BIOME.SNOW] = ['pengin', 'pengin', 'sheep', 'chicken', 'dog'];
ANIMAL_POOL[BIOME.MUSHROOM] = ['cow'];
const ANIMAL_GROUND = new Uint8Array(NB); ANIMAL_GROUND[B.grass] = ANIMAL_GROUND[B.podzol] = ANIMAL_GROUND[B.mycelium] = ANIMAL_GROUND[B.snow_block] = 1;
function trySpawnPassive(world, R) {
  const a = Math.random() * 6.283, r = 24 + Math.random() * Math.max(8, Math.min(R, 96) - 24), x = Math.floor(player.x + Math.cos(a) * r), z = Math.floor(player.z + Math.sin(a) * r);
  if (!world.isLoaded(x, z)) return false;
  const sy = world.surfaceY(x, z);
  if (sy < SEA || !ANIMAL_GROUND[world.getBlock(x, sy, z)] || world.lightLevel(x, sy + 1, z) < 9) return false;
  if (nearestPlayerDist(x + 0.5, sy + 1, z + 0.5) < 24) return false;
  const bio = world.biomeAt(x, z);
  const pool = ANIMAL_POOL[bio];
  if (!pool) return false;
  const type = pool[rnd(pool.length)], cnt = type === 'dog' || type === 'neko' ? 1 + rnd(2) : 2 + rnd(3);
  if ((type === 'dog' || type === 'neko') && mobCount(type, 128) >= 2) return false;
  let made = 0;
  for (let k = 0; k < cnt; k++) { const mx = x + rnd(7) - 3, mz = z + rnd(7) - 3, my = findFloor(world, mx, sy + 3, mz); if (my !== null && world.isLoaded(mx, mz) && ANIMAL_GROUND[world.getBlock(mx, my - 1, mz)]) { spawnMob(type, mx + 0.5, my, mz + 0.5); made++; } }
  return made > 0;
}
function spawnCycle(world) {
  if (world.dim === 3) return;   // 大穴の敵は 10h_ana.js が 出す
  const hostileOn = game.diff > 0 && game.rules.mobs !== false && player.mode === 0;
  let passive = 0, hostile = 0;
  for (const e of ents) {
    if (e.kind !== 'mob' || e.dead) continue;
    const d = MOBS[e.type]; if (d.boss) continue;
    const dl = Math.hypot(e.x - player.x, e.y - player.y, e.z - player.z);
    if (d.swim) continue;   // 魚は seaSpawn が 数える
    if (!d.hostile) { if (dl < 128 && e.type !== 'sato' && !d.vehicle) passive++; continue; }   // 村人は 動物の数に入れない（村のまわりにも 動物が出るように）
    if (dl < 128) hostile++;
    if (e.remote) continue;
    if (game.diff === 0 || game.rules.mobs === false) { e.dead = true; e.noCredit = true; continue; }
    const dn = nearestPlayerDist(e.x, e.y, e.z);
    if (dn > 128) e.dead = true;
    else if (dn > 32) { e.farT = (e.farT || 0) + 20; if (e.farT > 600 && Math.random() < 0.025) e.dead = true; }
    else e.farT = 0;
  }
  if (player.dead) return;
  seaSpawn(world);
  const R = Math.max(40, Math.min(128, (Math.min(settings.viewDist, world.dim === 1 ? 6 : 99) - 1) * 16));   // ホムラの底は 読みこむ広さが6チャンクまで
  // 上限は、読みこんでいる広さに合わせる（見える距離が短い端末で、まわりが敵だらけにならないように）
  const hcap = Math.max(4, Math.round(HOSTILE_CAP[game.diff] * NIGHT.cap(world) * (R / 128) * (R / 128))), pcap = R >= 96 ? 10 : 6;
  if (hostileOn && hostile < hcap) for (let t = 0; t < 10; t++) if (trySpawnHostile(world, R)) break;
  if (world.dim === 1 && hostileOn) fortSpawn(world);
  const every = (passive === 0 || game.sessionT < 1200) ? 60 : 400;
  if (!world.dim && passive < pcap && world.tick % every === 0) for (let t = 0; t < 12; t++) if (trySpawnPassive(world, R)) break;
}

// ---------------- 描画 ----------------
const _mm = m4(), _mp = m4(), _mt = m4(), _mr = m4(), _lcE = [1, 1, 1], _pp = new Float32Array(3);
function lerpAngle(a, b, t) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * t; }
function drawEntities(world, cam, alpha) {
  for (const e of ents) {
    const x = e.px + (e.x - e.px) * alpha - cam.x, y = e.py + (e.y - e.py) * alpha - cam.y, z = e.pz + (e.z - e.pz) * alpha - cam.z;
    if (x * x + z * z > (e.type === 'hoshikui' ? 170 * 170 : 80 * 80)) continue;
    if (e.kind === 'item' && e.id === I.xp_orb) {   // けいけんの玉：光る小さな玉（数が多いほど大きい）
      const s = 0.06 + Math.min(0.07, e.n * 0.004), pu = 0.72 + Math.sin((e.age + alpha) * 0.35 + e.spin) * 0.28;
      m4Translate(_mm, x, y + 0.16 + Math.sin((e.age + alpha) * 0.15 + e.spin) * 0.05, z); m4RotY(_mr, (e.age + alpha) * 0.2); m4Mul(_mm, _mm, _mr);
      addColorBox(dynGlow, _mm, -s, -s, -s, s, s, s, 0.3 * pu + 0.12, 0.85 * pu + 0.1, 0.1 * pu, 0.95);
    } else if (e.kind === 'item') {
      lightRGB(world.getLightRaw(Math.floor(e.x), Math.floor(e.y + 0.3), Math.floor(e.z)), _lcE);
      const bob = Math.sin((e.age + alpha) * 0.12 + e.spin) * 0.06 + 0.22, isCube = isBlk(e.id) && !ICON[e.id], s = isCube ? 0.27 : 0.42;
      m4Translate(_mm, x, y + bob, z); m4RotY(_mr, (e.age + alpha) * 0.06 + e.spin); m4Mul(_mm, _mm, _mr); m4Scale(_mr, s, s, s); m4Mul(_mm, _mm, _mr);
      addItemModel(dynTex, dynCol, _mm, e.id, _lcE[0], _lcE[1], _lcE[2]);
    } else if (e.kind === 'falling') {
      lightRGB(world.getLightRaw(Math.floor(e.x), Math.floor(e.y + 0.5), Math.floor(e.z)), _lcE);
      m4Translate(_mm, x, y + 0.5, z); addBlockCube(dynTex, _mm, e.id, _lcE[0], _lcE[1], _lcE[2], 1);
    } else if (e.kind === 'primed') {   // 火のついた はじけ箱：白く点めつし、さいごに ふくらむ
      const fl = (e.fuse % 10) < 5 ? 1.9 : 1, sw = e.fuse < 12 ? 1 + (12 - e.fuse) * 0.02 : 1;
      lightRGB(world.getLightRaw(Math.floor(e.x), Math.floor(e.y + 0.5), Math.floor(e.z)), _lcE);
      m4Translate(_mm, x, y + 0.5, z); m4Scale(_mr, sw, sw, sw); m4Mul(_mm, _mm, _mr); addBlockCube(dynTex, _mm, B.hajike_box, _lcE[0] * fl, _lcE[1] * fl, _lcE[2] * fl, 1);
    } else if (e.kind === 'shot' && (e.dark === 5 || e.dark === 6)) {
      drawArrow(world, e, x, y, z);
    } else if (e.kind === 'shot') {
      m4Translate(_mm, x, y, z); m4RotY(_mr, e.age * 0.5); m4Mul(_mm, _mm, _mr);
      const K = e.dark | 0, sc = SHOT_COL[K] || SHOT_COL[0], s = K === 3 ? 0.3 : K ? 0.14 : 0.11; addColorBox(dynGlow, _mm, -s, -s, -s, s, s, s, sc[0], sc[1], sc[2], 0.9);
    } else drawMob(world, e, x, y, z, alpha);
  }
}
// 矢：とんでいる向きに ほそい棒・やじり・羽根。ささった直後は ぶるぶる ふるえる
function drawArrow(world, e, x, y, z) {
  lightRGB(world.getLightRaw(Math.floor(e.x), Math.floor(e.y), Math.floor(e.z)), _lcE);
  const r = Math.max(0.35, _lcE[0]), g = Math.max(0.35, _lcE[1]), b = Math.max(0.35, _lcE[2]);
  const yaw = Math.atan2(-e.vx, -e.vz), pitch = Math.atan2(e.vy, Math.hypot(e.vx, e.vz)) + (e.stuck > 14 ? Math.sin(e.stuck * 2.4) * 0.012 * (e.stuck - 14) : 0);
  m4Translate(_mm, x, y, z); m4RotY(_mr, yaw); m4Mul(_mm, _mm, _mr); m4RotX(_mr, pitch); m4Mul(_mm, _mm, _mr);
  addColorBox(dynCol, _mm, -0.025, -0.025, -0.4, 0.025, 0.025, 0.3, 0.79 * r, 0.64 * g, 0.42 * b, 1);
  addColorBox(dynCol, _mm, -0.045, -0.045, -0.5, 0.045, 0.045, -0.4, 0.72 * r, 0.74 * g, 0.78 * b, 1);
  addColorBox(dynCol, _mm, -0.09, -0.012, 0.16, 0.09, 0.012, 0.34, 0.96 * r, 0.96 * g, 0.96 * b, 1);
  addColorBox(dynCol, _mm, -0.012, -0.09, 0.16, 0.012, 0.09, 0.34, 0.9 * r, 0.9 * g, 0.9 * b, 1);
}
const _po = {};
function drawMob(world, e, x, y, z, alpha) {
  if (e.type === 'hoshikui') { drawHoshi(world, e, x, y, z, alpha); return; }
  const d = MOBS[e.type], model = MODELS[d.model], sc = (d.scale || 1) / 16 * (e.baby > 0 ? 0.55 : 1) * (e.big ? 1.6 : 1) * (e.fuse > 0 && e.type === 'bakudake' ? 1 + e.fuse / 30 * 0.28 : 1);
  if (d.glow) { _lcE[0] = _lcE[1] = _lcE[2] = 1; _dynSky = 0; } else lightRGB(world.getLightRaw(Math.floor(e.x), Math.floor(e.y + e.h * 0.6), Math.floor(e.z)), _lcE);
  let r = _lcE[0], g = _lcE[1], b = _lcE[2];
  if (e.hurt > 0 || e.hp <= 0) { r = Math.min(1.2, r * 1.6 + 0.2); g *= 0.45; b *= 0.45; }
  const yaw = lerpAngle(e.pyaw, e.yaw, alpha), t = e.age + alpha;
  m4Translate(_mm, x, y, z); m4RotY(_mr, yaw); m4Mul(_mm, _mm, _mr);
  if (e.hp <= 0 && !d.boss) { m4RotZ(_mr, Math.min(1, e.death / 10) * 1.5708); m4Mul(_mm, _mm, _mr); }
  if (d.boss && e.hp <= 0) { const k = 1 - Math.min(1, e.death / 50) * 0.5; m4Scale(_mr, k, 1 - e.death / 60, k); m4Mul(_mm, _mm, _mr); }
  if (e.climb > 0.02) { m4Translate(_mr, 0, 0.35 * e.climb, -0.2 * e.climb); m4Mul(_mm, _mm, _mr); m4RotX(_mr, 1.25 * e.climb); m4Mul(_mm, _mm, _mr); }   // かべをのぼる すがた
  m4Scale(_mr, sc, sc, sc); m4Mul(_mm, _mm, _mr);
  const pile = e.type === 'gaikotsu' && e.fuse > 0 ? Math.min(1, e.fuse / 5, (81 - e.fuse) / 14) : 0, rise = e.type === 'zombi' && e.fuse > 0 ? Math.min(1, e.fuse / 45) : 0, dsky = _dynSky;
  const sw = Math.sin(e.walk) * e.walkAmp;
  const sheep = d.model === 'sheep', wc = sheep ? (e.sheared ? SHEARED_RGB : e.color ? TINT_RGB[e.color + 1] : null) : null;
  for (const p of model) {
    let rx = 0, ry = 0, rz = 0, ox = 0, oy = 0, oz = 0, pr = r, pg = g, pb = b;
    const id = p.id, gl_ = id.charCodeAt(0) === 103 && id.startsWith('glow'); let sz = 1;
    if (gl_) { pr = pg = pb = pile > 0.5 ? 0.5 : 2.2; _dynSky = 0; } else _dynSky = dsky;
    if (wc && id === 'body') { pr = r * wc[0]; pg = g * wc[1]; pb = b * wc[2]; }   // 毛の色（かられた後は はだの色）
    if (d.vehicle) { /* 動かない */ } else
    if (d.tochi) { const o = _po; o.rx = o.ry = o.rz = o.ox = o.oy = o.oz = 0; o.sz = 1; if (!TOCHI.pose(e, id, t, sw, o)) continue; rx = o.rx; ry = o.ry; rz = o.rz; oy = o.oy; sz = o.sz; if (id.startsWith('ice')) { pr = r * 1.15; pg = g * 1.15; pb = b * 1.2; } } else
    if (d.model === 'sakana') { const q = SEA_FISH[(e.color | 0) % SEA_FISH.length][1]; pr = r * q[0]; pg = g * q[1]; pb = b * q[2]; const w = Math.sin(e.walk * 2.2); if (id === 'tail') ry = w * 0.6; else if (id === 'nose') ry = -w * 0.12; else if (id === 'pec0') rz = 0.5 + w * 0.3; else if (id === 'pec1') rz = -0.5 - w * 0.3; } else
    if (d.model === 'utsubo') { const k = id === 'head' || id === 'jaw' ? 0 : id === 'fin' ? 2 : id.charCodeAt(3) - 47; ox = Math.sin(e.walk * 1.5 - k * 1.05) * (0.4 + k * 0.75) - (k ? 0 : 0); ry = Math.cos(e.walk * 1.5 - k * 1.05) * 0.22; if (id === 'jaw') rx = e.swing > 0 ? -0.7 : -0.12 + Math.sin(t * 0.1) * 0.08; else if (id === 'head' && e.swing > 0) rx = 0.3; } else
    if (d.model === 'horse') {
      if (id === 'saddle') { if (!e.saddle) continue; }
      else { const q = HORSE_RGB[(e.color | 0) % HORSE_RGB.length]; pr = r * q[0]; pg = g * q[1]; pb = b * q[2]; }
      const gal = Math.min(1, e.walkAmp);
      if (id === 'leg0' || id === 'leg3') rx = sw * 0.9; else if (id === 'leg1' || id === 'leg2') rx = -sw * 0.9;
      else if (id === 'tail') { rx = 0.25 + gal * 0.5; rz = Math.sin(t * 0.09) * 0.12; }
      else if (id === 'neck' || id === 'head' || id === 'muzzle' || id === 'mane' || id.startsWith('ear')) { rx = e.headPitch * 0.4 + Math.sin(e.walk) * 0.06 * gal + (e.swing > 0 ? -0.5 * Math.sin(e.swing / 14 * Math.PI) : 0); }
    } else
    if (d.model === 'sato') {
      const job = e.vs & 3;
      if (id.charCodeAt(0) === 106 && id.charCodeAt(1) - 48 !== job) continue;   // j0〜j3：そのしごとの かぶり物だけ
      if (id === 'body' || id === 'arm0' || id === 'arm1') { const q = SATO_RGB[job]; pr = r * q[0]; pg = g * q[1]; pb = b * q[2]; }
      const nod = e.swing > 0 ? Math.sin(e.swing / 12 * Math.PI) * 0.45 : 0;   // こうかんの時に うなずく
      if (id === 'leg0') rx = sw * 0.8; else if (id === 'leg1') rx = -sw * 0.8;
      else if (id === 'arm0') { rx = -sw * 0.6 - nod * 1.2; rz = 0.05; } else if (id === 'arm1') { rx = sw * 0.6; rz = -0.05; }
      else if (id === 'head' || id.charCodeAt(0) === 106 && id !== 'j1apron') { rx = e.headPitch * 0.6 + nod; rz = Math.sin(t * 0.045 + e.spinSeed0) * 0.05; }
    } else
    if (NAKA_KIND[d.model]) { const o = _po; o.rx = o.ry = o.rz = o.oy = o.oz = 0; o.r = o.g = o.b = 1; if (!nakaPose(e, id, t, sw, o)) continue; rx = o.rx; ry = o.ry; rz = o.rz; oy = o.oy; oz = o.oz; pr = r * o.r; pg = g * o.g; pb = b * o.b; } else
    if (d.model === 'dog') { const sitP = e.sit || e.nap > 0;
      if (id === 'collar' && !e.tamer) continue;
      if (id === 'tail') { ry = Math.sin(t * (e.tamer ? 0.6 : 0.25)) * 0.5; rx = sitP ? 0.9 : 0.5; }
      else if (id === 'leg0' || id === 'leg3') rx = sitP ? (id === 'leg3' ? -1.35 : 0) : sw * 0.9;
      else if (id === 'leg1' || id === 'leg2') rx = sitP ? (id === 'leg2' ? -1.35 : 0) : -sw * 0.9;
      else if (id === 'body') { if (sitP) { rx = -0.42; oy = -1.2; } }
      else { rx = e.headPitch + Math.sin(t * 0.05 + e.spinSeed0) * 0.06 - (e.swing > 0 ? 0.4 : 0); if (sitP) oy = 1.4; }
    } else
    if (d.model === 'zombi') {
      const lunge = e.swing > 0 ? Math.sin(e.swing / 8 * Math.PI) : 0, w2 = Math.sin(t * 0.07 + e.spinSeed0);
      if (id === 'leg0') rx = sw * 0.75; else if (id === 'leg1') rx = -sw * 0.5;   // 片足を ひきずる
      else if (id === 'arm0') { rx = -1.35 + w2 * 0.12 - sw * 0.12 - lunge * 0.9; ry = 0.1; } else if (id === 'arm1') { rx = (e.mad > 0 ? -1.5 : -0.95) - w2 * 0.12 + sw * 0.12 - lunge * 0.9; ry = -0.12; }
      else if (id === 'body' || id === 'hem') { rx = -0.1; rz = sw * 0.05; }
      else { rz = 0.14 + w2 * 0.09; rx = 0.06; oz = -1; if (id === 'jaw') oy = -0.4 - lunge * 1.2 - (e.mad > 0 ? 0.6 : 0); }
      if (rise > 0) { oy -= rise * 31; if (id.startsWith('arm')) { rx = -2.7 + Math.sin(t * 0.5) * 0.25; oy += rise * 9; } }
    } else if (d.model === 'gaikotsu') {
      if (id === 'leg0') rx = sw * 1.0; else if (id === 'leg1') rx = -sw * 1.0;
      else if (id === 'arm0' || id.startsWith('club')) { rx = 0.5 - sw * 0.4 + (e.swing > 0 ? 2.3 * Math.sin(Math.min(1, e.swing / 8) * Math.PI) : 0); rz = -0.05; }
      else if (id === 'arm1') { rx = sw * 0.6; rz = 0.08; }
      else if (id === 'head' || gl_) { rx = 0.04 + Math.sin(e.walk * 2) * 0.05 * e.walkAmp; ry = Math.sin(t * 0.05 + e.spinSeed0) * 0.2; }
      else if (id === 'jaw') { rx = 0.04; ry = Math.sin(t * 0.05 + e.spinSeed0) * 0.2; oy = -Math.abs(Math.sin(t * 0.45)) * 0.5; }
      if (pile > 0) {   // ばらばらに 地面へ
        const h = id.startsWith('glow') || id === 'jaw' ? 7 : id.length * 3 + id.charCodeAt(id.length - 1), a = h * 2.4, q = pile * pile, sh = e.fuse > 62 ? Math.sin(t * 2.2 + h) * 0.4 : 0;
        ox = ox * (1 - q) + (Math.cos(a) * 5 + sh) * q; oz = oz * (1 - q) + Math.sin(a) * 5 * q; oy = oy * (1 - q) - (p.pv[1] - 1.6) * q; ry = ry * (1 - q) + a * q; rx = rx * (1 - q) + (id.startsWith('leg') || id.startsWith('arm') || id === 'spine' ? 1.5 : 0.15) * q;
      }
    } else if (d.model === 'oogumo') {
      if (id.startsWith('leg')) { const i = id.charCodeAt(3) - 48, s = i & 1 ? 1 : -1, k = i >> 1, ph = e.walk * 1.7 + (k & 1 ? Math.PI : 0) + (s > 0 ? Math.PI : 0); ry = s * (0.62 - k * 0.42) + Math.sin(ph) * 0.32 * e.walkAmp; oy = Math.max(0, Math.cos(ph)) * 1.6 * e.walkAmp + (e.onGround || e.climb > 0.3 ? 0 : 2); }
      else { oy = Math.sin(t * 0.09) * 0.35; if (id === 'abd') rx = 0.12 + Math.sin(t * 0.07) * 0.05; else if (id !== 'body') rx = e.swing > 0 ? 0.4 : 0; if (id.startsWith('fang')) rx += Math.sin(t * 0.3) * 0.12; }
    } else
    if (d.model === 'yumikage') {
      const aim = e.swing > 0 ? Math.min(1, (17 - e.swing) / 6) : 0;   // 弓をかまえる
      if (id === 'leg0') rx = sw * 0.9; else if (id === 'leg1') rx = -sw * 0.9;
      else if (id === 'arm0' || id === 'bow') { rx = -0.25 - aim * 1.3 + (aim ? 0 : -sw * 0.3); rz = 0.06; }
      else if (id === 'arm1') { rx = aim ? -1.2 + aim * 0.5 : sw * 0.5; rz = -0.06 - aim * 0.5; }
      else if (id === 'head' || id === 'brim' || id === 'hat') { rx = 0.08 + aim * 0.05; rz = Math.sin(t * 0.04) * 0.06; }
    } else if (d.model === 'bakudake') {
      const k = e.fuse > 0 ? e.fuse / 30 : 0;
      if (k > 0 && ((e.fuse >> 1) & 1)) { pr = Math.min(1.6, r * 1.5 + 0.3); pg = Math.min(1.6, g * 1.5 + 0.3); pb = Math.min(1.6, b * 1.5 + 0.3); }   // 白く点めつ
      if (id === 'foot0') rx = sw * 0.9; else if (id === 'foot1') rx = -sw * 0.9;
      else { oy = Math.abs(Math.sin(e.walk)) * 0.5 * e.walkAmp + (id !== 'stem' ? k * 1.2 + Math.sin(t * 0.08) * 0.25 : 0); if (id === 'cap' || id === 'top') rz = Math.sin(t * 0.06) * 0.04 + (k ? Math.sin(t * 1.9) * 0.05 * k : 0); }
    } else if (d.model === 'itohaki') {
      const kk = id === 'head' ? 0 : id === 'seg0' ? 1 : id === 'seg1' ? 2 : 3;
      if (id.startsWith('leg')) rx = Math.sin(e.walk * 2 + id.charCodeAt(3)) * 0.7 * e.walkAmp;
      else if (id.startsWith('ant')) { rx = -0.3 + Math.sin(t * 0.13 + id.charCodeAt(3)) * 0.2; oy = Math.sin(e.walk * 2) * 0.5 * e.walkAmp; }
      else { oy = Math.sin(e.walk * 2 - kk * 1.1) * 0.7 * e.walkAmp + (e.onGround ? 0 : 0.5); if (id === 'head') rx = e.swing > 0 ? -0.35 : Math.sin(t * 0.05) * 0.06; else if (id === 'tail') ry = Math.sin(t * 0.12) * 0.3; }
    } else if (d.model === 'rock') {
      if (!e.awake && (id.startsWith('eye') || id.startsWith('foot'))) continue;
      if (!e.awake) oy = -1; else if (id.startsWith('eye')) oy = Math.sin(t * 0.3) * 0.2;
    } else if (d.model === 'homurabi') {
      if (id.startsWith('hand')) { ry = t * 0.16; oy = Math.sin(t * 0.2 + id.charCodeAt(4)) * 1.2 + (e.swing > 0 ? 3 : 0); }
      else if (id.startsWith('fl')) { const lv = id.charCodeAt(2) - 48; ox = Math.sin(t * 0.33 + lv * 1.3) * 0.35 * lv; oz = Math.cos(t * 0.27 + lv) * 0.3 * lv; ry = Math.sin(t * 0.1 + lv) * 0.3; }
      oy += Math.sin(t * 0.1) * 0.8;
    } else if (d.model === 'ukikurage') {
      const pulse = Math.sin(t * 0.11);
      if (id.startsWith('ten')) { const k = id.charCodeAt(3); rx = Math.sin(t * 0.09 + k) * 0.3 + pulse * 0.12; rz = Math.cos(t * 0.07 + k * 2) * 0.28; }
      oy = Math.sin(t * 0.06) * 1.2 + (id === 'cap' ? pulse * 0.5 : id === 'dome' ? pulse * 0.9 : 0) + (e.swing > 0 && id === 'core' ? -2 : 0);
    } else if (d.model === 'magmadama') {
      if (id.startsWith('eye')) oy = Math.sin(t * 0.3) * 0.2; else if (id === 'tuft') oy = Math.sin(t * 0.5) * 0.4;
    } else if (d.model === 'wisp') {
      if (id.startsWith('orb')) { ry = t * 0.16; oy = Math.sin(t * 0.2 + id.charCodeAt(3)) * 1.2; }
      else if (id === 'tail') { ry = Math.sin(t * 0.25) * 0.5; }
      oy += Math.sin(t * 0.12) * 0.8;
    } else if (d.model === 'shade' || d.model === 'king' || d.model === 'yakebone' || d.model === 'hoshikage') {
      if (id === 'leg0') rx = sw * 0.9; else if (id === 'leg1') rx = -sw * 0.9;
      else if (id === 'arm0' || id === 'arm1') {
        const side = id === 'arm0' ? 1 : -1;
        rx = -sw * 0.5 * side + Math.sin(t * 0.07 + side) * 0.08; rz = side * (0.08 + Math.sin(t * 0.05) * 0.04);
        if (e.swing > 0) rx = -1.9 * Math.sin(Math.min(1, e.swing / (d.boss ? 20 : 8)) * Math.PI);
        if (d.boss && e.slam > 6) rx = -2.6;
      } else if (id === 'head' || gl_ || id === 'crown' || id.startsWith('spike')) { rz = Math.sin(t * 0.04) * 0.12; rx = 0.1; }
    } else if (d.model === 'chicken') {
      if (id === 'leg0') rx = sw * 1.1; else if (id === 'leg1') rx = -sw * 1.1;
      else if (id.startsWith('wing')) rz = (id === 'wing0' ? 1 : -1) * (e.onGround ? 0 : (0.9 + Math.sin(t * 1.6) * 0.7));
      else if (id !== 'body') rx = Math.sin(e.walk * 2) * 0.12 * e.walkAmp;
    } else {
      if (id === 'leg0' || id === 'leg3') rx = sw * 0.8; else if (id === 'leg1' || id === 'leg2') rx = -sw * 0.8;
      else if (id !== 'body') rx = e.headPitch + Math.sin(t * 0.05 + e.spinSeed0) * 0.06;
    }
    let M = _mm;
    if (rx || ry || rz || ox || oy || oz || sz !== 1) {
      m4Translate(_mp, p.pv[0] + ox, p.pv[1] + oy, p.pv[2] + oz);
      if (ry) { m4RotY(_mt, ry); m4Mul(_mp, _mp, _mt); }
      if (rz) { m4RotZ(_mt, rz); m4Mul(_mp, _mp, _mt); }
      if (rx) { m4RotX(_mt, rx); m4Mul(_mp, _mp, _mt); }
      if (sz !== 1) { m4Scale(_mt, 1, 1, Math.max(0.02, sz)); m4Mul(_mp, _mp, _mt); }
      m4Translate(_mt, -p.pv[0], -p.pv[1], -p.pv[2]); m4Mul(_mp, _mp, _mt);
      m4Mul(_mp, _mm, _mp); M = _mp;
    }
    const bb = p.b;
    for (let f = 0; f < 6; f++) {
      const uv = p.uv[f], sh = FACE_SHADE[f] * 0.9 + 0.1;
      for (let k = 0; k < 4; k++) {
        const c = (f * 4 + k) * 3;
        m4Point(_pp, M, CPOS[c] ? bb[3] : bb[0], CPOS[c + 1] ? bb[4] : bb[1], CPOS[c + 2] ? bb[5] : bb[2]);
        dynEnt.v(_pp[0], _pp[1], _pp[2], (uv[0] + 0.02 + CORNER_UV[k][0] * (uv[2] - 0.04)) / MOB_TEX, (uv[1] + 0.02 + (1 - CORNER_UV[k][1]) * (uv[3] - 0.04)) / MOB_TEX, 0, pr * sh, pg * sh, pb * sh, 1);
      }
    }
  }
}
const SHEARED_RGB = [0.93, 0.72, 0.66];
const HORSE_RGB = [[0.62, 0.42, 0.26], [0.62, 0.42, 0.26], [0.36, 0.25, 0.18], [0.93, 0.86, 0.72], [0.62, 0.62, 0.64], [0.2, 0.19, 0.2]];   // 毛色：くり毛・こげ茶・クリーム・あし毛・黒
const SATO_RGB = [[0.56, 0.78, 0.46], [0.56, 0.52, 0.56], [0.86, 0.6, 0.36], [0.46, 0.56, 0.92]];   // 上着の色：はたけ・かじや・かりうど・ものしり
// 視線が当たる生き物を探す
function pickMob(ox, oy, oz, dx, dy, dz, maxDist) {
  let best = null, bt = maxDist;
  for (const e of ents) {
    if (e.kind !== 'mob' || e.hp <= 0) continue;
    const h = rayBox(ox, oy, oz, dx, dy, dz, e.x - e.hw - 0.1, e.y, e.z - e.hw - 0.1, e.x + e.hw + 0.1, e.y + e.h, e.z + e.hw + 0.1);
    if (h && h.t < bt) { bt = h.t; best = e; }
    if (e.segs) for (let i = 1; i < e.segs.length; i++) { const s = e.segs[i], w = 1.25 - i * 0.07, h2 = rayBox(ox, oy, oz, dx, dy, dz, s.x - w, s.y, s.z - w, s.x + w, s.y + 1.7, s.z + w); if (h2 && h2.t < bt) { bt = h2.t; best = e; } }
  }
  return best ? { e: best, t: bt } : null;
}

// 世界側から呼ばれる小さな演出
function fxLeafDecay(x, y, z, id) { fxBlockBits(x + 0.5, y + 0.5, z + 0.5, id, 4, 0.8); }
function fxFizz(x, y, z) { fxPuff(x + 0.5, y + 0.8, z + 0.5, 8, 0.8, 0.8, 0.8, { speed: 0.8, life: 1, up: 1.2 }); sfxAt('fizz', x, y, z); }
function fxSmeltDone(x, y, z) { if (Math.hypot(x - player.x, z - player.z) < 12) sfxAt('ding', x, y, z); }

// ================= ホムラの底・ソラのはて の生き物 =================
// まわりの人（自分と、同じ世界にいるほかの人）にまとめてダメージ。test(x, y, z) が true の人だけ
function areaHit(test, amount, fx, fz, kb, src) {
  if (!player.dead && test(player.x, player.y, player.z)) player.damage(amount, fx, fz, kb, src);
  if (net.on) for (const p of net.peers.values()) if (!p.dead && p.mode === 0 && p.dim === game.world.dim && net.fresh(p) && test(p.x, p.y, p.z)) hitTarget(p, amount, fx, fz, kb, src);
}
function flyTo(world, e, tx, ty, tz, k) {
  if (e.kb === 0) { e.vx += clamp((tx - e.x) * 0.6 - e.vx, -k, k); e.vy += clamp((ty - e.y) * 0.8 - e.vy, -k, k); e.vz += clamp((tz - e.z) * 0.6 - e.vz, -k, k); }
  moveAABB(world, e, e.vx * 0.05, e.vy * 0.05, e.vz * 0.05);
}
// ホムラビ：まわりを回りながら、火の玉を3連発でうつ
function homurabiTick(world, e, canTarget, pdx, pdy, pdz, pd3, T) {
  let tx = e.x, ty = e.y, tz = e.z;
  if (canTarget && pd3 < 28) {
    const a = e.age * 0.025 + e.spinOff0, rr = 7;
    tx = T.x + Math.cos(a) * rr; tz = T.z + Math.sin(a) * rr; ty = T.y + 2.4 + Math.sin(e.age * 0.06) * 0.8;
    e.yaw = Math.atan2(-pdx, -pdz);
    if (--e.shotCd <= 0 && pd3 < 22) { e.burst = 3; e.shotCd = 95 + rnd(50); e.swing = 30; sfxAt('say_homurabi', e.x, e.y, e.z); }
    if (e.burst > 0 && e.age % 7 === 0 && e.shotCd < 125) {
      e.burst--;
      const sx = e.x, sy = e.y + 1.0, sz = e.z, dx = T.x - sx, dy = T.y + 1.0 - sy, dz = T.z - sz, dl = Math.hypot(dx, dy, dz) || 1;
      spawnShot(sx, sy, sz, dx / dl * 11, dy / dl * 11, dz / dl * 11, MOBS.homurabi.dmg, 2); sfxAt('shoot', sx, sy, sz);
    }
  } else { if (--e.timer <= 0) { e.timer = 40 + rnd(60); e.moveYaw = Math.random() * 6.28; } tx = e.x - Math.sin(e.moveYaw) * 3; tz = e.z - Math.cos(e.moveYaw) * 3; ty = e.y + Math.sin(e.age * 0.05) * 0.4 - (SOLID[world.getBlock(Math.floor(e.x), Math.floor(e.y - 2.5), Math.floor(e.z))] ? 0 : 0.3); }
  if (e.swing > 0) e.swing--;
  flyTo(world, e, tx, ty, tz, 0.4);
  if (e.age % 2 === 0) fxPuff(e.x + (Math.random() - 0.5) * 0.6, e.y + 0.4 + Math.random() * 0.8, e.z + (Math.random() - 0.5) * 0.6, 1, 1, 0.55 + Math.random() * 0.3, 0.15, { glow: true, speed: 0.3, life: 0.5, size: 0.07, up: 0.9, grav: 0 });
}
// ウキクラゲ：ゆっくり ただよい、見つけると 大きな火の玉をはく
function kurageTick(world, e, canTarget, pdx, pdy, pdz, pd3, T) {
  let tx = e.x, ty = e.y, tz = e.z;
  if (--e.timer <= 0) { e.timer = 60 + rnd(100); e.moveYaw = Math.random() * 6.28; e.rise = (Math.random() - 0.5) * 1.6; }
  tx = e.x - Math.sin(e.moveYaw) * 3; tz = e.z - Math.cos(e.moveYaw) * 3; ty = e.y + (e.rise || 0);
  if (canTarget && pd3 < 46) {
    e.yaw = Math.atan2(-pdx, -pdz);
    if (pd3 < 9) { tx = e.x - pdx / pd3 * 3; tz = e.z - pdz / pd3 * 3; ty = e.y + 1.5; }
    if (e.swing > 0) { if (--e.swing === 0) { const sx = e.x, sy = e.y + 1.2, sz = e.z, dx = T.x - sx, dy = T.y + 0.9 - sy, dz = T.z - sz, dl = Math.hypot(dx, dy, dz) || 1; spawnShot(sx + dx / dl * 1.2, sy, sz + dz / dl * 1.2, dx / dl * 7.5, dy / dl * 7.5, dz / dl * 7.5, MOBS.ukikurage.dmg, 3); sfxAt('shoot', sx, sy, sz); } }
    else if (--e.shotCd <= 0) {
      e.shotCd = 70 + rnd(50);
      const sx = e.x, sy = e.y + 1.2, sz = e.z, dx = T.x - sx, dy = T.y + 0.9 - sy, dz = T.z - sz, dl = Math.hypot(dx, dy, dz) || 1;
      if (!world.raycast(sx, sy, sz, dx / dl, dy / dl, dz / dl, dl)) { e.swing = 14; sfxAt('say_kurage', e.x, e.y, e.z); }
    }
  }
  flyTo(world, e, tx, ty, tz, 0.12);
  if (e.hitH) e.moveYaw += 1.2;
}
function mobCount(type, r) { let n = 0; for (const e of ents) if (e.kind === 'mob' && e.type === type && !e.dead && (!r || Math.hypot(e.x - player.x, e.z - player.z) < r)) n++; return n; }
function trySpawnHomura(world, R) {
  const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * R, x = Math.floor(player.x + Math.cos(a) * r), z = Math.floor(player.z + Math.sin(a) * r);
  if (!world.isLoaded(x, z)) return false;
  const y = findFloor(world, x, 8 + rnd(112), z);
  if (y === null || y <= H_LAVA || !spawnSpot(world, x, y, z)) return false;
  if (nearestPlayerDist(x + 0.5, y, z + 0.5) < 24) return false;
  const below = world.getBlock(x, y - 1, z), rr = Math.random();
  let type = null;
  if (below === B.yake_bricks) type = rr < 0.6 ? 'homurabi' : 'yakebone';
  else if (below === B.nageki_sand) type = rr < 0.55 ? 'yakebone' : 'ukikurage';
  else type = rr < 0.42 ? 'magmadama' : rr < 0.66 ? 'ukikurage' : rr < 0.72 ? 'homurabi' : null;
  if (!type) return false;
  if (type === 'ukikurage') {
    if (mobCount('ukikurage') >= 3) return false;
    for (let k = 2; k <= 7; k++) if (SOLID[world.getBlock(x, y + k, z)] || SOLID[world.getBlock(x + 2, y + k, z)] || SOLID[world.getBlock(x - 2, y + k, z)] || SOLID[world.getBlock(x, y + k, z + 2)] || SOLID[world.getBlock(x, y + k, z - 2)]) return false;
    spawnMob(type, x + 0.5, y + 3.5, z + 0.5); return true;
  }
  const n = type === 'homurabi' ? 1 : 1 + rnd(2);
  let made = 0;
  for (let k = 0; k < n; k++) {
    const mx = k ? x + rnd(7) - 3 : x, mz = k ? z + rnd(7) - 3 : z, my = k ? findFloor(world, mx, y + 3, mz) : y;
    if (my === null || !world.isLoaded(mx, mz) || !spawnSpot(world, mx, my, mz)) continue;
    spawnMob(type, mx + 0.5, type === 'homurabi' ? my + 1.2 : my, mz + 0.5); made++;
  }
  return made > 0;
}
// とりでの中（やけレンガの床の上）には ホムラビが わきやすい
function fortSpawn(world) {
  if (mobCount('homurabi', 56) >= 5) return;
  for (let t = 0; t < 8; t++) {
    const x = Math.floor(player.x + (Math.random() - 0.5) * 80), z = Math.floor(player.z + (Math.random() - 0.5) * 80), y = FORT_Y + 1;
    if (!world.isLoaded(x, z) || world.getBlock(x, y - 1, z) !== B.yake_bricks || SOLID[world.getBlock(x, y, z)] || SOLID[world.getBlock(x, y + 1, z)]) continue;
    if (nearestPlayerDist(x + 0.5, y, z + 0.5) < 14) continue;
    spawnMob('homurabi', x + 0.5, y + 1.2, z + 0.5); return;
  }
}
function trySpawnSora(world, R) {
  if ((game.boss && !game.boss.dead) || (!game.soraDone && game.diff > 0) || mobCount('hoshikage') >= 6) return false;   // ボスがいる間は出ない（戦いに集中できるように）
  const a = Math.random() * 6.283, r = 24 + Math.random() * Math.max(8, R - 24), x = Math.floor(player.x + Math.cos(a) * r), z = Math.floor(player.z + Math.sin(a) * r);
  if (!world.isLoaded(x, z)) return false;
  const sy = world.surfaceY(x, z);
  if (sy < 2 || world.getBlock(x, sy, z) !== B.soraishi || !spawnSpot(world, x, sy + 1, z)) return false;
  if (nearestPlayerDist(x + 0.5, sy + 1, z + 0.5) < 24) return false;
  spawnMob('hoshikage', x + 0.5, sy + 1, z + 0.5);
  return true;
}

// ---------------- ソラのはてのボス「ホシクイ」 ----------------
// まわる → とびかかる（すれちがいに たたける）→ まんなかの台にとまる（たたける。とちゅうで いきをはく）をくり返す。
// 柱の上の「ほしの結晶」が残っていると、体力がもどっていく。
const HOSHI_SEGS = 8, HOSHI_LINK = 1.9;
function hoshiTick(world, e, canTarget, T) {
  const d = MOBS.hoshikui, PX = 0.5, PZ = 0.5, PY = SORA_PED_Y + 5;
  if (e.ph === undefined) { e.ph = 0; e.bt = 0; e.pd = 140; e.ang = Math.atan2(e.z, e.x); e.cnt = 0; e.dirS = 1; e.land = 0; }
  e.bt++;
  let tx = e.x, ty = e.y, tz = e.z, sp = 10;
  const tgt = canTarget && Math.hypot(T.x, T.z) < 90 && T.y > 30;
  e.breath = false;
  if (e.ph === 0) {            // まわる
    e.ang += 0.0125 * e.dirS; tx = Math.cos(e.ang) * 42; tz = Math.sin(e.ang) * 42; ty = 86 + Math.sin(e.ang * 2) * 5; sp = 11;
    if (tgt && e.hp < e.maxHp * 0.65 && e.bt % 55 === 30) {
      const sx = e.x, sy = e.y + 1, sz = e.z;
      for (let k = -1; k <= 1; k++) { const dx = T.x - sx, dy = T.y + 1 - sy, dz = T.z - sz, dl = Math.hypot(dx, dy, dz) || 1, a = k * 0.16, cs = Math.cos(a), sn = Math.sin(a); spawnShot(sx, sy, sz, (dx * cs - dz * sn) / dl * 14, dy / dl * 14, (dx * sn + dz * cs) / dl * 14, 5, 4); }
      sfxAt('shoot', sx, sy, sz);
    }
    if (e.bt > e.pd) {
      if (tgt) { e.cnt++; if (e.cnt % 3 === 0) { e.ph = 2; e.land = 0; } else { e.ph = 1; e.sx = T.x; e.sy = T.y + 0.6; e.sz = T.z; e.hitDone = false; sfxAt('roar', e.x, e.y, e.z); } }
      e.bt = 0; e.pd = 110 + rnd(110); if (rnd(3) === 0) e.dirS = -e.dirS;
    }
  } else if (e.ph === 1) {     // とびかかる
    if (e.bt < 22 && tgt) { e.sx = T.x; e.sy = T.y + 0.6; e.sz = T.z; }
    tx = e.sx; ty = e.sy; tz = e.sz; sp = 17;
    if (!e.hitDone) {
      const hx = e.x, hy = e.y + 1, hz = e.z; let any = false;
      areaHit((x, y, z) => { const ok = Math.hypot(x - hx, y + 0.9 - hy, z - hz) < 3.1; if (ok) any = true; return ok; }, d.dmg * DIFF_DMG[game.diff], e.x - e.vx, e.z - e.vz, 13, d.name);
      if (any) e.hitDone = true;
    }
    if (Math.hypot(e.x - tx, e.y - ty, e.z - tz) < 2.2 || e.bt > 110) { e.ph = 3; e.bt = 0; const fl = Math.hypot(e.vx, e.vz) || 1; e.cx2 = e.x + e.vx / fl * 34; e.cz2 = e.z + e.vz / fl * 34; }
  } else if (e.ph === 2) {     // まんなかの台にとまる
    tx = PX; ty = PY; tz = PZ; sp = 11;
    if (!e.land) {
      if (Math.hypot(e.x - tx, e.y - ty, e.z - tz) < 1.3) { e.land = 1; e.bt = 0; e.x = PX; e.y = PY; e.z = PZ; sfxAt('slam', e.x, e.y, e.z); if (Math.hypot(player.x - e.x, player.z - e.z) < 40) game.shake = 0.45; }
      else if (e.bt > 320) { e.ph = 0; e.bt = 0; e.ang = Math.atan2(e.z, e.x); }
    } else {
      sp = 0;
      if (tgt) e.yawT = Math.atan2(-(T.x - e.x), -(T.z - e.z));
      if (e.bt === 30) sfxAt('breath', e.x, e.y, e.z);
      if (e.bt >= 42 && e.bt < 110) {   // 星のいき：台のまわりが あぶない
        e.breath = true;
        if (e.bt % 10 === 5) areaHit((x, y, z) => Math.hypot(x - PX, z - PZ) < 8.6 && y < PY + 3 && y > PY - 9, 3 * DIFF_DMG[game.diff], PX, PZ, 5, 'ホシクイのいき');
      }
      if (e.bt > 165) { e.ph = 3; e.bt = 0; e.land = 0; e.cx2 = Math.cos(e.ang) * 42; e.cz2 = Math.sin(e.ang) * 42; sfxAt('say_hoshi', e.x, e.y, e.z); }
    }
  } else {                     // 上へもどる
    tx = e.cx2; tz = e.cz2; ty = 86; sp = 12;
    if (e.bt > 70 || Math.hypot(e.x - tx, e.z - tz) < 4) { e.ph = 0; e.bt = 0; e.ang = Math.atan2(e.z, e.x); }
  }
  if (sp > 0) {
    if (e.kb === 0) { const dx = tx - e.x, dy = ty - e.y, dz = tz - e.z, dl = Math.hypot(dx, dy, dz) || 1, k = 0.12; e.vx += (dx / dl * sp - e.vx) * k; e.vy += (dy / dl * sp - e.vy) * k; e.vz += (dz / dl * sp - e.vz) * k; }
    e.x += e.vx * 0.05; e.y += e.vy * 0.05; e.z += e.vz * 0.05;
    if (Math.hypot(e.vx, e.vz) > 1) e.yaw = lerpAngle(e.yaw, Math.atan2(-e.vx, -e.vz), 0.25);
  } else { e.vx = e.vy = e.vz = 0; e.x = PX; e.y = PY; e.z = PZ; if (e.yawT !== undefined) e.yaw = lerpAngle(e.yaw, e.yawT, 0.08); }
  if (e.y < 20) e.y = 20;
  hoshiBody(world, e, true);
}
// 胴のふし・結晶からの回復・いきの見た目（動かしている端末でも、見ているだけの端末でも呼ぶ）
function hoshiBody(world, e, own) {
  if (!e.segs) { e.segs = []; for (let i = 0; i <= HOSHI_SEGS; i++) e.segs.push({ x: e.x + Math.sin(e.yaw) * i * HOSHI_LINK, y: e.y, z: e.z + Math.cos(e.yaw) * i * HOSHI_LINK }); e.pit = 0; }
  const s = e.segs; s[0].x = e.x; s[0].y = e.y; s[0].z = e.z;
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1], b = s[i]; let dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; const dl = Math.hypot(dx, dy, dz) || 1;
    b.x = a.x + dx / dl * HOSHI_LINK; b.y = a.y + dy / dl * HOSHI_LINK; b.z = a.z + dz / dl * HOSHI_LINK;
    if (e.land) b.y += (Math.max(SORA_PED_Y + 1.2, a.y - 0.9) - b.y) * 0.08;   // とまっている間は 体をたらす
  }
  const mvx = e.x - e.px, mvy = e.y - e.py, mvz = e.z - e.pz, hs = Math.hypot(mvx, mvz);
  e.pit += ((hs > 0.02 ? Math.atan2(mvy, hs) : 0) - e.pit) * 0.2;
  if (e.hp <= 0) return;
  if (e.age % 10 === 0) {   // いちばん近い結晶
    let best = null, bd = 70;
    for (const p of soraPillars()) { if (world.getBlock(p.x, p.top + 2, p.z) !== B.hoshi_crystal) continue; const dd = Math.hypot(p.x - e.x, p.top - e.y, p.z - e.z); if (dd < bd) { bd = dd; best = p; } }
    e.healP = best;
    if (own && best && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + 1);
  }
  if (e.healP && e.age % 3 === 0) {   // 結晶から光のすじ
    const p = e.healP, x0 = p.x + 0.5, y0 = p.top + 2.5, z0 = p.z + 0.5;
    for (let k = 0; k < 5; k++) { const t = Math.random(); fxPuff(x0 + (e.x - x0) * t, y0 + (e.y + 1 - y0) * t, z0 + (e.z - z0) * t, 1, 1, 0.6, 0.9, { glow: true, speed: 0.2, life: 0.4, size: 0.1, up: 0, grav: 0 }); }
  }
  if (e.breath) for (let k = 0; k < 7; k++) { const a = Math.random() * 6.283, r = 1.5 + Math.random() * 7; fxPuff(0.5 + Math.cos(a) * r, SORA_PED_Y + 1 + Math.random() * 3.5, 0.5 + Math.sin(a) * r, 1, 0.75, 0.6, 1, { glow: true, speed: 1.2, life: 0.7, size: 0.13, up: 0.8, grav: 0 }); }
}
// たおれるところ：ゆっくり上がりながら 光がふき出す
function hoshiDying(world, e) {
  e.breath = false; e.land = 0; e.y += 0.05; e.yaw += 0.05;
  hoshiBody(world, e, true);
  if (e.death === 2) { sfxAt('roar', e.x, e.y, e.z); game.shake = 0.6; }
  if (e.death % 2 === 0) { const s = e.segs[rnd(e.segs.length)]; fxPuff(s.x, s.y + 0.8, s.z, 8, 1, 0.9, 1, { glow: true, speed: 6, life: 1.1, size: 0.16, spread: 1 }); }
  if (e.death % 14 === 0) sfxAt('crystal', e.x, e.y, e.z);
}
// たおしたあと：まんなかの台に かえりの門と たまご（動かしていた端末だけが置く。ブロックの変更として全員に届く）
function hoshiReward(world, e) {
  for (const s of e.segs || []) fxPuff(s.x, s.y + 0.8, s.z, 30, 1, 0.9, 1, { glow: true, speed: 7, life: 1.4, size: 0.18, spread: 1.4 });
  sfxAt('boom', e.x, e.y, e.z);
  const y = SORA_PED_Y + 1;
  for (const [dx, dz] of soraGateCells()) { const id = world.getBlock(dx, y, dz); if (id && id !== B.sora_gate) world.setBlock(dx, y, dz, 0, 0, 1); }
  for (const [dx, dz] of soraGateCells()) world.setBlock(dx, y, dz, B.sora_gate, 2, 1);
  world.setBlock(0, SORA_PED_Y + 5, 0, B.hoshi_egg, 0);
  e.x = 0.5; e.z = 3.5; e.y = SORA_PED_Y + 3;   // 落とし物は 台のそばに
}
const _mb = m4(), _mq = m4();
// 形ひとつを 好きな向き・場所に描く。pose(id) は [rx, ry, rz]（なければ null）
function drawModel(model, base, r, g, b, pose) {
  for (const p of model) {
    let M = base; const a = pose ? pose(p.id) : null;
    if (a) {
      m4Translate(_mq, p.pv[0], p.pv[1], p.pv[2]);
      if (a[1]) { m4RotY(_mt, a[1]); m4Mul(_mq, _mq, _mt); }
      if (a[2]) { m4RotZ(_mt, a[2]); m4Mul(_mq, _mq, _mt); }
      if (a[0]) { m4RotX(_mt, a[0]); m4Mul(_mq, _mq, _mt); }
      m4Translate(_mt, -p.pv[0], -p.pv[1], -p.pv[2]); m4Mul(_mq, _mq, _mt);
      m4Mul(_mq, base, _mq); M = _mq;
    }
    const bb = p.b;
    for (let f = 0; f < 6; f++) {
      const uv = p.uv[f], sh = FACE_SHADE[f] * 0.9 + 0.1;
      for (let k = 0; k < 4; k++) {
        const c = (f * 4 + k) * 3;
        m4Point(_pp, M, CPOS[c] ? bb[3] : bb[0], CPOS[c + 1] ? bb[4] : bb[1], CPOS[c + 2] ? bb[5] : bb[2]);
        dynEnt.v(_pp[0], _pp[1], _pp[2], (uv[0] + 0.02 + CORNER_UV[k][0] * (uv[2] - 0.04)) / MOB_TEX, (uv[1] + 0.02 + (1 - CORNER_UV[k][1]) * (uv[3] - 0.04)) / MOB_TEX, 0, r * sh, g * sh, b * sh, 1);
      }
    }
  }
}
function drawHoshi(world, e, x, y, z, alpha) {
  const d = MOBS.hoshikui, sc = d.scale / 16, t = e.age + alpha;
  lightRGB(world.getLightRaw(Math.floor(e.x), clamp(Math.floor(e.y + 1), 0, CH - 1), Math.floor(e.z)), _lcE);
  let r = Math.max(0.7, _lcE[0]), g = Math.max(0.66, _lcE[1]), b = Math.max(0.8, _lcE[2]);
  if (e.hurt > 0 || e.hp <= 0) { r = Math.min(1.3, r * 1.6 + 0.2); g *= 0.5; b *= 0.6; }
  const yaw = lerpAngle(e.pyaw, e.yaw, alpha), fade = e.hp <= 0 ? Math.max(0.2, 1 - e.death / 110) : 1;
  m4Translate(_mb, x, y, z); m4RotY(_mr, yaw); m4Mul(_mb, _mb, _mr); m4RotX(_mr, clamp(e.pit || 0, -0.9, 0.9)); m4Mul(_mb, _mb, _mr); m4Scale(_mr, sc * fade, sc * fade, sc * fade); m4Mul(_mb, _mb, _mr);
  const mouth = e.breath ? 0.75 : e.ph === 1 ? 0.5 : 0.08 + Math.sin(t * 0.08) * 0.05;
  drawModel(MODELS.hoshikui, _mb, r, g, b, (id) => id === 'jaw' ? [mouth, 0, 0] : null);
  const s = e.segs; if (!s) return;
  const ox = x - e.x, oy = y - e.y, oz = z - e.z;   // カメラから見た位置へのずれ
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1], c = s[i], dx = a.x - c.x, dy = a.y - c.y, dz = a.z - c.z, hs = Math.hypot(dx, dz);
    const k = sc * fade * (1 - i * 0.065);
    m4Translate(_mb, c.x + ox, c.y + oy, c.z + oz); m4RotY(_mr, Math.atan2(-dx, -dz)); m4Mul(_mb, _mb, _mr); m4RotX(_mr, clamp(Math.atan2(dy, hs || 1e-4), -1.2, 1.2)); m4Mul(_mb, _mb, _mr); m4Scale(_mr, k, k, k); m4Mul(_mb, _mb, _mr);
    drawModel(i === s.length - 1 ? MODELS.hoshitail : MODELS.hoshiseg, _mb, r, g, b, null);
    if (i === 1 || i === 3) { const fl = e.land ? 1.15 : Math.sin(t * 0.22 + i) * 0.55 + 0.1; drawModel(MODELS.hoshiwing, _mb, r, g, b, (id) => [0, 0, id === 'wing0' ? fl : -fl]); }
  }
}

// ================= 動物を飼う・ふやす =================
// 乗り物の記録（乗っている間は 生き物の一覧から はずして、乗っている人が これを持つ）
const RIDE_EYE = { boat: 1.15, cart: 1.2, horse: 2.28 }, RIDE_T = ['', 'boat', 'cart', 'horse'];
function rideRec(e) { return { t: e.type, hp: e.hp, c: e.color | 0, s: e.saddle ? 1 : 0, tm: e.tamer || null, n: e.tameN | 0, yaw: e.yaw }; }
// ほかの人・自分の姿に そえる 番号：下2ビット＝乗り物、その上3ビット＝ウマの毛色、32＝くら、64＝ソラの羽を つけている
function rideCode(p) { const r = p.ride, a = p.armor[1]; return (r ? RIDE_T.indexOf(r.t) | ((r.c & 7) << 2) | (r.s ? 32 : 0) : 0) | (a && ITEMS[a.id].glide ? 64 : 0) | (p.pack.length ? 128 : 0) | (p.sit ? 256 : 0) | (p.pack.length > 9 ? 512 : 0); }
const _rideE = {};
function drawRide(world, code, ryaw, wx, wy, wz, cam, walk, walkAmp) {
  const type = RIDE_T[code & 3]; if (!type) return;
  const e = _rideE[type] || (_rideE[type] = mkMob(type, 0, 0, 0));
  e.x = wx; e.y = wy; e.z = wz; e.yaw = e.pyaw = ryaw; e.color = (code >> 2) & 7; e.saddle = !!(code & 32); e.tamer = 'x'; e.walk = walk || 0; e.walkAmp = walkAmp || 0; e.age = (R.time * 20) | 0; e.hp = 1; e.hurt = 0; e.headPitch = 0;
  drawMob(world, e, wx - cam.x, wy - cam.y, wz - cam.z, 0);
}
function meId() { return net.on ? net.pid : 'me'; }
function heartFx(e, n) { for (let i = 0; i < (n || 2); i++) fxPuff(e.x + (Math.random() - 0.5) * 0.8, e.y + e.h + 0.2 + Math.random() * 0.3, e.z + (Math.random() - 0.5) * 0.8, 1, 1, 0.35, 0.5, { glow: true, speed: 0.2, life: 0.9, size: 0.09, up: 0.9, grav: 0 }); }
function setBaby(e, ticks) { const d = MOBS[e.type]; e.baby = ticks; if (ticks > 0) { e.hw = d.hw * 0.55; e.h = d.h * 0.55; } else { e.hw = d.hw; e.h = d.h; } }
// セーブ・しまうときに持っていく「その動物だけの状態」
function mobEx(e) {
  const o = {}; let any = false;
  if (e.baby > 0) { o.b = e.baby; any = true; } if (e.sheared) { o.s = 1; any = true; } if (e.color) { o.c = e.color; any = true; }
  if (e.tamer) { o.o = e.tamer; any = true; if (e.type === 'dog') { o.bd = e.bond | 0; o.nm = e.nmI | 0; if (e.nap > 0) o.np = e.nap; } } if (e.sit) { o.t = 1; any = true; } if (e.breedCd > 0) { o.cd = e.breedCd; any = true; }
  if (e.type === 'sato') { o.v = e.vs; if (e.home) o.hm = e.home; any = true; }
  if (e.saddle) { o.sd = 1; any = true; } if (e.tameN > 0) { o.tn = e.tameN; any = true; }
  if (e.hk) { o.nk = e.hk; o.nx = [r2(e.hx), r2(e.hz)]; any = true; }
  return any ? o : 0;
}
function applyEx(e, o) {
  if (!o || typeof o !== 'object') return;
  if (o.b > 0) setBaby(e, Math.min(24000, o.b | 0)); if (o.s) e.sheared = true; if (o.c > 0 && o.c < 16) e.color = o.c | 0;
  if (typeof o.o === 'string') e.tamer = o.o.slice(0, 40); if (o.t) e.sit = true; if (o.cd > 0) e.breedCd = Math.min(12000, o.cd | 0);
  if (typeof o.nk === 'string' && MOBS[e.type].tochi) { e.hk = o.nk.slice(0, 16); if (Array.isArray(o.nx)) { e.hx = +o.nx[0] || 0; e.hz = +o.nx[1] || 0; } }
  if (e.type === 'dog' && e.tamer) { e.bond = clamp(o.bd | 0, 0, 400); e.nmI = clamp(o.nm | 0, 0, AIBO_NAMES.length) || 1 + rnd(AIBO_NAMES.length); e.nap = clamp(o.np | 0, 0, AIBO_NAP); e.snT = 1200; e.maxHp = AIBO.maxHp(e); }
  if (o.sd) e.saddle = true; if (o.tn > 0) e.tameN = Math.min(9, o.tn | 0);
  if (o.v > 0) e.vs = o.v >>> 0; if (Array.isArray(o.hm) && o.hm.length === 5) e.home = o.hm.map(n => n | 0);
  if (e.type === 'sato' && e.home) { e.vst = (e.home[4] !== 1 && Math.abs(e.x - e.home[0] - 0.5) < 2.6 && Math.abs(e.z - e.home[2] - 0.5) < 2.6) ? 0 : 2; e.vt = 100 + rnd(500); e.vin = 0; }   // 家の中で しまわれたなら、家の中から
}
// 毎回：育つ・こうふんがさめる・たまごを生む・毛がのびる
function passiveLife(world, e, d) {
  if (e.baby > 0 && --e.baby === 0) setBaby(e, 0);
  if (e.breedCd > 0) e.breedCd--;
  if (e.love > 0) { e.love--; if (e.age % 14 === 0) heartFx(e, 1); }
  if (e.type === 'chicken' && !(e.baby > 0) && --e.eggT <= 0) { e.eggT = 6000 + rnd(6000); spawnDrop(e.x, e.y + 0.3, e.z, I.egg, 1, 0, 0, 2, 0); sfxAt('pop', e.x, e.y, e.z); }
  if (e.type === 'sheep' && e.sheared && e.onGround && e.age % 40 === 0 && Math.random() < 0.05) {   // 草を食べると 毛がのびる
    const bx = Math.floor(e.x), by = Math.floor(e.y - 0.5), bz = Math.floor(e.z);
    if (world.getBlock(bx, by, bz) === B.grass) { world.setBlock(bx, by, bz, B.dirt, 0); fxBlockBits(bx + 0.5, by + 1, bz + 0.5, B.grass, 6, 0.6); e.sheared = false; sfxAt('eat', e.x, e.y, e.z); }
  }
}
// その動物の好物を 手に持っている いちばん近い人
function foodHolder(e, foods, maxD) {
  let best = null, bd = maxD; const h = player.held();
  if (!player.dead && h && foods.indexOf(h.id) >= 0) { const dd = Math.hypot(player.x - e.x, player.y - e.y, player.z - e.z); if (dd < bd) { bd = dd; best = player; } }
  if (net.on) for (const p of net.peers.values()) { if (p.dead || p.dim !== game.world.dim || !net.fresh(p) || foods.indexOf(p.held) < 0) continue; const dd = Math.hypot(p.x - e.x, p.y - e.y, p.z - e.z); if (dd < bd) { bd = dd; best = p; } }
  return best;
}
function ownerOf(e) {
  if (!e.tamer) return null;
  if (e.tamer === meId()) return player.dead ? null : player;
  if (net.on) { const p = net.peers.get(e.tamer); if (p && !p.dead && p.dim === game.world.dim && net.fresh(p)) return p; }
  return null;
}
// 動物の行き先を決める。[x, z, 速さ, 止まる近さ] か null
function passiveGoal(world, e, d) {
  if (e.type === 'dog') return dogGoal(world, e, d);
  if (e.type === 'neko' && e.tamer && !(e.love > 0)) return NAKA.goal(world, e, d);
  if (e.type === 'sato') return satoGoal(world, e, d);
  if (e.love > 0) {   // 相手を探して近づく。くっついたら 子どもが生まれる
    let best = null, bd = 10;
    for (const o of ents) { if (o === e || o.kind !== 'mob' || o.type !== e.type || o.dead || o.remote || !(o.love > 0) || o.baby > 0) continue; const dd = Math.hypot(o.x - e.x, o.z - e.z); if (dd < bd) { bd = dd; best = o; } }
    if (best) {
      if (bd < 1.5 && e.nid < best.nid) {
        const b = spawnMob(e.type, (e.x + best.x) / 2, Math.max(e.y, best.y) + 0.1, (e.z + best.z) / 2); setBaby(b, 12000); spawnXp(b.x, b.y + 0.3, b.z, 1 + rnd(4));
        if (e.type === 'neko') { b.color = rnd(2) ? e.color : best.color; b.tamer = e.tamer; }
        if (e.type === 'sheep') b.color = rnd(2) ? e.color : best.color;
        e.love = best.love = 0; e.breedCd = best.breedCd = 6000;
        heartFx(e, 8); heartFx(best, 8); sfxAt('pop', b.x, b.y, b.z); sfxAt('say_' + d.voice, b.x, b.y, b.z);
        game.unlock('breed');
      }
      return [best.x, best.z, d.speed * 1.3, 0.8];
    }
  }
  const foods = MOB_FOOD[e.type];
  if (foods) { const T = foodHolder(e, foods, 8); if (T) return [T.x, T.z, d.speed * 1.25, 2.1]; }
  return null;
}
// イヌ：野生は 肉を持った人についていく。なついたら 飼い主についていき、近くの敵にかみつく。「おすわり」中は動かない
function dogGoal(world, e, d) {
  if (!e.tamer) { const T = foodHolder(e, MEATS, 8); return T ? [T.x, T.z, d.speed * 1.3, 2.2] : null; }
  if (e.sit || e.nap > 0) return null;
  const O = ownerOf(e);
  if (!O) return [e.x, e.z, 0, 99];   // 飼い主がいない間は その場で待つ
  let tg = null, td = 9;
  for (const o of ents) { if (o.kind !== 'mob' || o.dead || o.hp <= 0 || !MOBS[o.type].hostile || MOBS[o.type].boss || MOBS[o.type].fly || !o.awake) continue; const dd = Math.hypot(o.x - e.x, o.y - e.y, o.z - e.z); if (dd < td && Math.hypot(o.x - O.x, o.z - O.z) < 14) { td = dd; tg = o; } }
  if (tg) {
    if (td < 1.5 && e.atkCd === 0) { e.atkCd = 16; e.swing = 6; hurtMob(tg, AIBO.lv(e) >= 4 ? 7 : 4, e.x, e.z, 4); if (tg.hp <= 0) AIBO.add(e, 2); sfxAt('say_dog', e.x, e.y, e.z); }
    return [tg.x, tg.z, d.speed * 1.7, 1.0];
  }
  if (e.dg) return AIBO.goal(world, e, d);
  if (O === player) { const F = AIBO.fetch(e, d, O); if (F) return F; }
  const dd = Math.hypot(O.x - e.x, O.y - e.y, O.z - e.z);
  if (dd > 14 && e.age % 20 === 0) {   // はなれすぎたら 飼い主のそばへ とぶ
    for (let k = 0; k < 8; k++) { const x = Math.floor(O.x) + rnd(5) - 2, z = Math.floor(O.z) + rnd(5) - 2, y = findFloor(world, x, Math.floor(O.y) + 2, z); if (y !== null && world.isLoaded(x, z)) { e.x = x + 0.5; e.y = y; e.z = z + 0.5; e.vx = e.vy = e.vz = 0; break; } }
    return null;
  }
  if (dd > 3) return [O.x, O.z, d.speed * (dd > 7 ? 1.8 : 1.15), 2.4];
  return [O.x, O.z, 0, 99];   // そばにいるときは 飼い主のほうを向く
}
// サトビト（村人）：昼は 家の前や 村の中を歩き、夜は 家にもどる。こうかん中は 立ち止まって 相手を見る
// home＝[家の中の x, y, z, 入口の向き, 0 ふつう／1 外ぐらし（畑）／2 入口から4マスおく]
function nearPlayer(e, maxD) {
  let best = null, bd = maxD;
  if (!player.dead) { const dd = Math.hypot(player.x - e.x, player.y - e.y, player.z - e.z); if (dd < bd) { bd = dd; best = player; } }
  if (net.on) for (const p of net.peers.values()) { if (p.dead || p.dim !== game.world.dim || !net.fresh(p)) continue; const dd = Math.hypot(p.x - e.x, p.y - e.y, p.z - e.z); if (dd < bd) { bd = dd; best = p; } }
  return best;
}
function spawnSato(x, y, z, o) {
  const e = spawnMob('sato', x + 0.5, y, z + 0.5);
  e.vs = o.s >>> 0; e.home = [o.h[0] | 0, o.h[1] | 0, o.h[2] | 0, o.f & 3, o.o | 0]; e.vst = o.o === 1 ? 2 : 0; e.vt = 100 + rnd(500);
  return e;
}
// 歩ける ます目を たどる 道さがし（はば優先。1だんの のぼりおり・ドアは通れる。水・フェンスは よける）。行けたら [x0, z0, x1, z1, …]
let _wpY = null, _wpP = null, _wpQ = null;
function walkOK(id) { return (!SOLID[id] && !FLUID[id]) || SHAPE[id] === S_DOOR; }
function walkPath(world, e, tx, tz, R) {
  const sx = Math.floor(e.x), sz = Math.floor(e.z), W = 2 * R + 1, N = W * W;
  if (Math.abs(tx - sx) > R || Math.abs(tz - sz) > R) return null;
  if (!_wpY || _wpY.length < N) { _wpY = new Int16Array(N); _wpP = new Int32Array(N); _wpQ = new Int32Array(N); }
  _wpY.fill(-999, 0, N);
  const stand = (x, y, z) => {
    for (let k = 0; k < 3; k++) {
      const yy = k === 0 ? y : k === 1 ? y + 1 : y - 1; if (yy < 1 || yy > 124) continue;
      const b = world.getBlock(x, yy - 1, z);
      if (SOLID[b] && SHAPE[b] !== S_DOOR && SHAPE[b] !== S_FENCE && SHAPE[b] !== S_WALL && walkOK(world.getBlock(x, yy, z)) && walkOK(world.getBlock(x, yy + 1, z))) return yy;
    }
    return -999;
  };
  const sy = stand(sx, Math.floor(e.y + 0.5), sz); if (sy === -999) return null;
  const si = R * W + R, ti = (tz - sz + R) * W + (tx - sx + R);
  _wpY[si] = sy; _wpP[si] = -1; let qh = 0, qt = 0; _wpQ[qt++] = si;
  while (qh < qt) {
    const i = _wpQ[qh++]; if (i === ti) break;
    const cx = i % W, cz = (i / W) | 0, y = _wpY[i];
    for (let k = 0; k < 4; k++) {
      const nx = cx + F4[k][0], nz = cz + F4[k][1]; if (nx < 0 || nz < 0 || nx >= W || nz >= W) continue;
      const j = nz * W + nx; if (_wpY[j] !== -999) continue;
      const ny = stand(sx - R + nx, y, sz - R + nz); if (ny === -999) continue;
      _wpY[j] = ny; _wpP[j] = i; _wpQ[qt++] = j;
    }
  }
  if (_wpY[ti] === -999) return null;
  const out = [];
  for (let i = ti; i !== si; i = _wpP[i]) {
    const x = sx - R + (i % W), z = sz - R + ((i / W) | 0); let ox = 0.5, oz = 0.5;
    if (SHAPE[world.getBlock(x, _wpY[i], z)] === S_DOOR) { const sd = F4[((world.getMeta(x, _wpY[i], z) & 3) + 1) & 3]; ox -= sd[0] * 0.1; oz -= sd[1] * 0.1; }   // あいたドアの板を よけて通る
    out.push(z + oz, x + ox);
  }
  out.reverse();
  return out;
}
// 道の次の点へ。しまっているドアは あける。着いたら null
function satoFollow(world, e, speed) {
  const P = e.path; if (!P) return null;
  while (e.pi < P.length) {
    const wx = P[e.pi], wz = P[e.pi + 1];
    if (Math.hypot(wx - e.x, wz - e.z) < 0.2) { e.pi += 2; continue; }
    if (e.age % 5 === 0) {
      const bx = Math.floor(wx), bz = Math.floor(wz), by = Math.floor(e.y + 0.5);
      for (let y = by - 1; y <= by + 1; y++) { const id = world.getBlock(bx, y, bz), m = world.getMeta(bx, y, bz); if (SHAPE[id] === S_DOOR && !(m & 4)) { world.setBlock(bx, y, bz, id, m | 4, 1); sfxAt('door', bx, y, bz); } }
    }
    return [wx, wz, speed, 0.05];
  }
  e.path = null; return null;
}
function satoGo(world, e, tx, tz) { e.path = walkPath(world, e, Math.floor(tx), Math.floor(tz), 18); e.pi = 0; e.stk = 0; return !!e.path; }
function satoGoal(world, e, d) {
  if (e.age % 60 === 7) {   // 同じ しるしから 2人できてしまった時は、片方が消える（2台が同時に見つけた時）
    for (const o of ents) if (o !== e && o.kind === 'mob' && o.type === 'sato' && !o.dead && o.vs === e.vs && (o.remote ? String(o.owner) < String(net.pid) : o.nid < e.nid)) { e.dead = true; return null; }
  }
  if (e.busy > 0) { e.busy--; const T = nearPlayer(e, 6); return T ? [T.x, T.z, 0, 99] : [e.x, e.z, 0, 99]; }
  if (!e.home) return null;
  if (e.det > 0) { e.det--; return [e.x - Math.sin(e.moveYaw) * 3, e.z - Math.cos(e.moveYaw) * 3, d.speed, 0]; }
  const G = satoTarget(world, e, d);
  if (G[2] > 0 && e.hitH) { if (++e.stk > 40) { e.stk = 0; e.path = null; e.det = 16 + rnd(16); e.moveYaw = Math.random() * 6.28; } }   // 長く つっかえたら 少し動いてから 道を さがし直す
  else if (e.stk > 0) e.stk--;
  return G;
}
// vst＝0 家の中／1 出ていく／2 外／3 もどる
function satoTarget(world, e, d) {
  const here = [e.x, e.z, 0, 99];
  const hx = e.home[0] + 0.5, hz = e.home[2] + 0.5, f = F4[e.home[3] & 3], out = e.home[4] === 1, kd = e.home[4] === 2 ? 4 : 3;
  const ox = out ? hx : hx + f[0] * kd, oz = out ? hz : hz + f[1] * kd;   // 入口の前
  const night = world.isNight(), dist = (x, z) => Math.hypot(x - e.x, z - e.z);
  if (e.vst === 0 && !out) {
    if (!night && --e.vt <= 0) { if (satoGo(world, e, ox, oz)) e.vst = 1; else e.vt = 200; }
    if (e.vst === 0) { const T = nearPlayer(e, 4); return dist(hx, hz) > 0.9 ? [hx, hz, d.speed * 0.7, 0.4] : T ? [T.x, T.z, 0, 99] : here; }
  }
  if (e.vst === 1) {
    const g = satoFollow(world, e, d.speed); if (g) return g;
    if (dist(ox, oz) < 1.2) { e.vst = 2; e.vt = 900 + rnd(1500); e.wt = 0; } else if (!satoGo(world, e, ox, oz)) { e.vst = 0; e.vt = 200; }
    return here;
  }
  if (e.vst === 3) {   // もどる。道が見つからない・長く たどりつけない時は 家の前に 出なおす
    const g = satoFollow(world, e, d.speed * 1.15); if (g) { if (++e.vt > 2400) { e.x = ox; e.z = oz; e.y = e.home[1] + 0.05; e.vx = e.vy = e.vz = 0; e.vt = 0; e.path = null; } return g; }
    if (dist(hx, hz) < 0.8) { e.vst = out ? 2 : 0; e.vt = 300 + rnd(700); e.wt = 100; return here; }
    if (e.age % 40 === 0 && !satoGo(world, e, hx, hz) && ++e.vin > 5 && !nearPlayer(e, 20)) { e.x = hx; e.z = hz; e.y = e.home[1] + 0.05; e.vx = e.vy = e.vz = 0; e.vin = 0; }
    return here;
  }
  // 外
  if (night ? dist(hx, hz) > (out ? 2 : 0.8) : (!out && --e.vt <= 0)) { e.vst = 3; e.vin = 0; e.vt = 0; e.path = null; satoGo(world, e, hx, hz); return here; }
  if (night) return here;
  const T = nearPlayer(e, 3.2);
  if (T) return [T.x, T.z, 0, 99];   // 人が そばに来たら 立ち止まって そちらを見る
  const g = satoFollow(world, e, d.speed * 0.85); if (g) return g;
  if (--e.wt <= 0) {   // ときどき 行き先を決めて歩く
    e.wt = 80 + rnd(200);
    if (rnd(4)) { const a = Math.random() * 6.28, r = 2 + Math.random() * 10; satoGo(world, e, ox + Math.cos(a) * r, oz + Math.sin(a) * r); }
  }
  return here;
}
// 手に持った物を 動物に使うと どうなるか。'wait' は「いまは何も起きないが、この動物の好物」
function mobUse(e, it) {
  if (!e || e.kind !== 'mob' || e.hp <= 0) return null;
  const id = it ? it.id : 0, baby = e.baby > 0, me = meId();
  if (e.type === 'sato') return 'trade';
  if (MOBS[e.type].vehicle) return 'ride';
  if (e.type === 'horse') {
    if (baby) return MOB_FOOD.horse.indexOf(id) >= 0 ? 'grow' : null;
    if (MOB_FOOD.horse.indexOf(id) >= 0) return e.hp < e.maxHp ? 'heal' : (e.tamer && !(e.love > 0) && !(e.breedCd > 0)) ? 'love' : 'wait';
    if (id === I.saddle && e.tamer && !e.saddle) return 'saddle';
    return 'ride';
  }
  if (e.type === 'dog') {
    const meat = MEATS.indexOf(id) >= 0;
    if (!e.tamer) return meat ? 'tame' : null;
    if (e.tamer !== me) return null;
    if (meat && (e.hp < e.maxHp || e.nap > 0)) return 'heal';
    if (e.nap > 0 || player.sneaking) return 'pet';
    return 'sit';
  }
  if (e.type === 'neko') {
    const fish = FISH_FOOD.indexOf(id) >= 0; if (baby) return fish ? 'grow' : null; if (!e.tamer) return fish ? 'tame' : null; if (e.tamer !== me) return null;
    return fish && e.hp < e.maxHp ? 'heal' : fish && !(e.love > 0) && !(e.breedCd > 0) ? 'love' : 'sit';
  }
  if (e.type === 'yagi' && !baby && id === I.wheat) return NAKA.canSniff(e) ? 'sniff' : 'wait';
  const foods = MOB_FOOD[e.type];
  if (foods && foods.indexOf(id) >= 0) return baby ? 'grow' : (e.love > 0 || e.breedCd > 0) ? 'wait' : 'love';
  if (e.type === 'sheep' && !baby && !e.sheared) {
    if (id === I.shears) return 'shear';
    const c = DYE.indexOf(id); if (c >= 0 && c !== e.color) return 'dye';
  }
  if ((e.type === 'cow' || e.type === 'yagi') && !baby && id === I.bucket) return 'milk';
  return null;
}
// 動物のがわで起きること（その動物を動かしている端末で）。who＝使った人
function applyMobUse(e, act, who, arg) {
  if (act === 'sniff') { e.swing = 20; act = 'love'; heartFx(e, 2); }
  if (act === 'love') { if (e.love > 0 || e.breedCd > 0 || e.baby > 0) return; e.love = 600; heartFx(e, 7); sfxAt('say_' + MOBS[e.type].voice, e.x, e.y, e.z); }
  else if (act === 'grow') { if (e.baby > 0) { setBaby(e, Math.max(1, Math.floor(e.baby * 0.85) - 300)); fxPuff(e.x, e.y + e.h, e.z, 5, 0.5, 1, 0.5, { glow: true, speed: 0.6, life: 0.6, size: 0.07, up: 0.6, grav: 0 }); } }
  else if (act === 'shear') { if (e.sheared || e.type !== 'sheep') return; e.sheared = true; const n = 1 + rnd(3); for (let i = 0; i < n; i++) spawnDrop(e.x, e.y + 0.7, e.z, WOOL[e.color | 0], 1, 0); sfxAt('shear', e.x, e.y, e.z); }
  else if (act === 'dye') { if (arg >= 0 && arg < 16) e.color = arg | 0; }
  else if (act === 'tame') {
    if (e.tamer) return;
    if (e.type === 'neko') { if (rnd(3) === 0) { e.tamer = String(who); e.sit = false; heartFx(e, 10); sfxAt('say_neko', e.x, e.y, e.z); if (e.tamer === meId()) NAKA.tamed(e); } else fxPuff(e.x, e.y + e.h, e.z, 6, 0.4, 0.4, 0.4, { speed: 0.8, life: 0.6, size: 0.08, up: 0.6 }); return; }
    if (e.type !== 'dog') return;
    if (rnd(3) === 0) { e.tamer = String(who); e.sit = false; AIBO.start(e); e.hp = e.maxHp; heartFx(e, 10); if (e.tamer === meId()) AIBO.say(e, 'が なかまに なった！', 5); sfxAt('say_dog', e.x, e.y, e.z); }
    else fxPuff(e.x, e.y + e.h, e.z, 6, 0.4, 0.4, 0.4, { speed: 0.8, life: 0.6, size: 0.08, up: 0.6 });
  }
  else if (act === 'pet') { if (e.type === 'dog' && e.tamer === who) AIBO.pet(e); }
  else if (act === 'heal') { if (e.nap > 0) AIBO.wake(e); if (e.type === 'dog') AIBO.add(e, 2); e.hp = Math.min(e.maxHp, e.hp + 6); heartFx(e, 3); }
  else if (act === 'saddle') { if (e.type === 'horse' && !e.saddle) { e.saddle = true; e.swing = 14; sfxAt('equip', e.x, e.y, e.z); heartFx(e, 3); } }
  else if (act === 'busy') { if (e.type === 'sato') e.busy = 50; }
  else if (act === 'traded') { if (e.type === 'sato') { e.busy = 50; e.swing = 12; sfxAt('say_sato', e.x, e.y, e.z); fxPuff(e.x, e.y + e.h + 0.1, e.z, 6, 0.4, 0.95, 0.5, { glow: true, speed: 0.5, life: 0.8, size: 0.07, up: 0.8, grav: 0, spread: 0.5 }); } }
  else if (act === 'sit') { if (e.tamer === who) { e.sit = !e.sit; sfxAt('say_' + MOBS[e.type].voice, e.x, e.y, e.z); } }
}
