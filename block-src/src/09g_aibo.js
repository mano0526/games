// ===== 09g_aibo.js : 相棒のイヌ（きずな・ここほれワンワン・うなり・ひろい物・力つきない） =====
// なついたイヌの状態：e.bond きずな（0〜400）／e.nmI 名前の番号（1〜）／e.nap 休んでいる のこりコマ。きずなの段は 1〜5
// 力つきても たおれずに 休む（60秒。肉をあげると すぐ元気）。死なせてしまう心配なく 連れ歩ける
// 考えるのは そのイヌを動かしている端末。ここほれ・うなり・ひろい物は 飼い主の端末が 動かしている時だけ
const AIBO_NAMES = ['コタロウ', 'ハナ', 'ムギ', 'ソラ', 'マメ', 'クロ', 'モモ', 'ゴン', 'チャチャ', 'ラッキー', 'シロ', 'キナコ', 'ポチ', 'サクラ', 'ダイゴ', 'アズキ', 'リキ', 'ユキ', 'タロ', 'ココ', 'テツ', 'スズ', 'フク', 'カイ'];
const AIBO_LV = [0, 20, 60, 120, 200];
const AIBO_SAY = ['', '', 'うまった物を よく さがすようになった', '敵が うしろから来ると うなって 知らせる', '体力と かむ力が 上がった', '落ちている物を ひろってきてくれる'];
const AIBO_NAP = 1200;
const AIBO = {
  name(e) { return AIBO_NAMES[((e.nmI | 0) || 1) - 1] || 'イヌ'; },
  lv(e) { let n = 1; while (n < 5 && (e.bond | 0) >= AIBO_LV[n]) n++; return n; },
  hearts(e) { const l = this.lv(e); return '♥'.repeat(l) + '♡'.repeat(5 - l); },
  say(e, t, s) { ui.toast(this.name(e) + '　' + this.hearts(e) + (t ? '　' + t : ''), s || 3); },
  maxHp(e) { return this.lv(e) >= 4 ? 34 : 20; },
  start(e) { e.nmI = 1 + rnd(AIBO_NAMES.length); e.bond = 0; e.nap = 0; e.snT = 900; },
  add(e, n) {
    if (!e.tamer) return; const a = this.lv(e); e.bond = Math.min(400, (e.bond | 0) + n); const b = this.lv(e); if (b === a) return;
    const h = this.maxHp(e); e.hp += h - e.maxHp; e.maxHp = h; heartFx(e, 16); sfxAt('say_dog', e.x, e.y, e.z); if (e.tamer === meId()) { sfx('levelup', 0.7); this.say(e, AIBO_SAY[b], 6); }
  },
  // なでる：2分に1回 きずなが ふえる
  pet(e) { heartFx(e, 5); e.swing = 8; sfxAt('say_dog', e.x, e.y, e.z); if (!(e.petCd > 0)) { e.petCd = 2400; this.add(e, 4); } },
  // 力つきた：たおれずに 休む
  faint(e) { if (e.type !== 'dog' || !e.tamer) return false; e.hp = 1; e.death = 0; e.burnT = 0; e.nap = AIBO_NAP; e.dg = null; e.pk = 0; sfxAt('hurt_dog', e.x, e.y, e.z); if (e.tamer === meId()) this.say(e, 'くたくた… 休めば 元気になる（肉をあげると すぐ）', 6); return true; },
  wake(e) { e.nap = 0; e.hp = Math.max(e.hp, Math.round(e.maxHp / 2)); heartFx(e, 6); sfxAt('say_dog', e.x, e.y, e.z); if (e.tamer === meId()) this.say(e, '元気になった！'); },
  // 毎コマ。true なら ほかの考えは しない（休んでいる）
  tick(w, e) {
    if (e.petCd > 0) e.petCd--; if (e.maxHp !== this.maxHp(e)) e.maxHp = this.maxHp(e);
    if (e.nap > 0) {
      if (--e.nap === 0) this.wake(e); else if (e.age % 34 === 0) fxPuff(e.x, e.y + 0.7, e.z, 1, 0.8, 0.85, 1, { speed: 0.1, life: 1.6, size: 0.09, up: 0.6, grav: 0 });
      const wet = fluidAt(w, e.x, e.y + 0.3, e.z) === 1; e.vy = wet ? 1.2 : e.vy - 1.4; e.vx *= 0.7; e.vz *= 0.7; e.walkAmp = 0; moveStep(w, e, e.vx * 0.05, e.vy * 0.05, e.vz * 0.05, 0); return true;
    }
    if (e.tamer !== meId() || player.dead || e.sit) { e.dg = null; return false; }
    const near = Math.hypot(player.x - e.x, player.z - e.z) < 24; if (near && e.age % 1200 === 0) this.add(e, 1);
    if (e.dg) { if (--e.dg.t <= 0 || !near || w.dim) { e.dg = null; e.snT = 1200; } }
    else if (near && !w.dim && !(e.baby > 0) && game.rules && --e.snT <= 0) { e.snT = this.find(w, e) ? 5600 - 700 * this.lv(e) : 200; }
    if (e.snT === undefined || e.snT !== e.snT) e.snT = 1200;
    if (this.lv(e) >= 3 && e.age % 20 === 0) this.growl(e);
    return false;
  },
  // うまっている所を さがす：人から 8〜18マスの、空の見える しぜんの地面
  soft: null,
  find(w, e) {
    const S = this.soft || (this.soft = new Set([B.grass, B.dirt, B.sand, B.red_sand, B.gravel, B.podzol, B.snow_block].filter(q => q)));
    for (let k = 0; k < 24; k++) {
      const a = Math.random() * 6.283, r = 8 + Math.random() * 10, x = Math.floor(player.x + Math.cos(a) * r), z = Math.floor(player.z + Math.sin(a) * r); if (!w.areaLoaded(x, z, 1, 2)) continue;
      const y = findFloor(w, x, Math.floor(player.y) + 4, z); if (y === null || Math.abs(y - player.y) > 5) continue; const Y = Math.floor(y + 0.01) - 1, up = w.getBlock(x, Y + 1, z);
      if (!S.has(w.getBlock(x, Y, z)) || FLUID[up] || !WX.open(w, x, Y + 1, z)) continue;
      e.dg = { x, y: Y, z, t: 1600, n: 0, go: 0 }; sfxAt('say_dog', e.x, e.y, e.z); this.say(e, '何かの においを 見つけた！ ついていこう', 5); return true;
    }
    return false;
  },
  // さがしている間の 行き先
  goal(w, e, d) {
    const g = e.dg; if (!g) return null; const dd = Math.hypot(g.x + 0.5 - e.x, g.z + 0.5 - e.z);
    if (dd > 1.6 && ++g.go > 260) { const y = findFloor(w, g.x + 1, g.y + 3, g.z); if (y !== null) { e.x = g.x + 1.5; e.y = y; e.z = g.z + 0.5; } g.go = 0; }   // とちゅうで つかえた
    if (dd > 1.6) return [g.x + 0.5, g.z + 0.5, d.speed * 1.9, 1.3];
    if (!g.at) { g.at = 1; this.say(e, 'ここほれ ワンワン！', 6); }
    if (e.age % 26 === 0) { sfxAt('say_dog', e.x, e.y, e.z); e.swing = 6; } if (e.age % 5 === 0) fxBlockBits(g.x + 0.5, g.y + 1.05, g.z + 0.5, w.getBlock(g.x, g.y, g.z) || B.dirt, 2, 0.4);
    if (e.age % 6 === 0) fxPuff(g.x + 0.5, g.y + 1.1, g.z + 0.5, 1, 1, 0.85, 0.35, { glow: true, speed: 0.2, life: 1.1, size: 0.07, up: 1.3, grav: 0, spread: 0.8 });
    return [g.x + 0.5, g.z + 0.5, 0, 99];
  },
  // ほる所に 光の柱と わく（明るい地面でも 見えるように）
  draw(w, cam) {
    for (const e of ents) { const g = e.dg; if (!g || !g.at || e.type !== 'dog') continue; const p = 0.55 + 0.35 * Math.sin(R.time * 5), y = g.y + 1.03; WX.seg(cam, g.x + 0.5, y, g.z + 0.5, g.x + 0.5, y + 2.6, g.z + 0.5, 0.16, p, p * 0.8, p * 0.25);
      for (const [a, b, c, d] of [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]]) WX.seg(cam, g.x + a, y, g.z + b, g.x + c, y, g.z + d, 0.06, p, p * 0.8, p * 0.25); }
  },
  loot(w, x, z, l) {
    const b = w.biomeAt(x, z), L = [[I.hone, 1, 2, 8], [I.iron_ingot, 1, 3, 8], [I.jade, 1, 2, 7], [I.arrow, 4, 8, 6], [I.potato, 2, 4, 5], [I.carrot, 2, 4, 5], [I.kessho_kakera, 1, 3, 3 + l], [I.gold_ingot, 1, 2, 2 + l], [I.takara_map, 1, 1, 1 + l], [I.diamond, 1, 1, l - 1], [I.golden_apple, 1, 1, (l - 1) * 0.6]];
    if (WX_COLD[b] === 2) L.push([I.gold_ingot, 1, 3, 8]); else if (WX_COLD[b] === 1) L.push([I.coal, 4, 8, 9]);
    const Q = L.filter(q => q[0] && q[3] > 0); let S = 0; for (const q of Q) S += q[3]; let v = Math.random() * S; for (const q of Q) if ((v -= q[3]) <= 0) return [q[0], q[1] + rnd(q[2] - q[1] + 1)]; return [I.hone, 1];
  },
  // 人が ほった：その場所なら お宝
  dug(w, x, y, z) {
    for (const e of ents) { const g = e.dg; if (!g || e.type !== 'dog' || e.remote || g.x !== x || g.z !== z || g.y !== y) continue;
      e.dg = null; const q = this.loot(w, x, z, this.lv(e)); game.hitStop(0.1); game.shake = Math.max(game.shake, 0.2); sfx('treasure'); ui.flash(); ui.dayBanner('ここほれ ワンワン！'); fxPuff(x + 0.5, y + 0.8, z + 0.5, 40, 1, 0.85, 0.35, { glow: true, speed: 4, life: 1.1, size: 0.08, up: 3, grav: 5 });
      spawnDrop(x + 0.5, y + 0.4, z + 0.5, q[0], q[1], 0, 0, 5, 0); spawnXp(x + 0.5, y + 0.4, z + 0.5, 4); this.add(e, 10); this.say(e, itemName(q[0]) + '×' + q[1] + ' を 見つけた', 5); e.vy = 5; heartFx(e, 8); game.unlock('koko'); return true; }
    return false;
  },
  // うなり：うしろから 近づく敵を 知らせる
  growl(e) {
    if (this.gT > performance.now()) return; const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
    for (const o of ents) { if (o.kind !== 'mob' || o.dead || o.hp <= 0 || !MOBS[o.type].hostile || !o.awake) continue; const dx = o.x - player.x, dz = o.z - player.z, d = Math.hypot(dx, dz); if (d > 14 || d < 1 || Math.abs(o.y - player.y) > 6 || (dx * fx + dz * fz) / d > 0.2) continue;
      this.gT = performance.now() + 20000; sfxAt('hurt_dog', e.x, e.y, e.z); this.say(e, '「ウゥー…」 うしろに 何か いる！'); return; }
  },
  // ひろい物：5段めから。近くの落とし物を くわえて 飼い主へ
  fetch(e, d, O) {
    if (this.lv(e) < 5 || O !== player) return null; let b = null, bd = 11; for (const o of ents) { if (o.kind !== 'item' || o.dead || o.remote || o.age < Math.max(60, o.delay)) continue; if (Math.hypot(o.x - player.x, o.z - player.z) < 2.5 || Math.abs(o.y - e.y) > 3 || !player.canTake(o.id, o.d)) continue; const q = Math.hypot(o.x - e.x, o.z - e.z); if (q < bd && Math.hypot(o.x - player.x, o.z - player.z) < 14) { bd = q; b = o; } }
    if (!b) return null; if (bd < 1.2) { b.x = b.px = player.x; b.y = b.py = player.y + 0.3; b.z = b.pz = player.z; b.vx = b.vy = b.vz = 0; e.swing = 6; sfxAt('pop', e.x, e.y, e.z); return null; } return [b.x, b.z, d.speed * 1.8, 0.6];
  },
};
