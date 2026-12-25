// ---------------- ためしの大穴：1階ごとに「もどる」か「もっと深く」を えらぶ ----------------
// 階の敵を みんな たおすと、宝が 宝ぶくろに 入る。もどれば 全部 自分の物。力つきると 宝ぶくろは 1つを のこして なくなる（持ち物は へらない）
// ひとりごとの記録：player.ana＝{d 日, f 階, bag [[品, 数]…], bo {力: 数}}（いどんでいる時だけ）、player.anaB＝いちばん深い階
const ANA_BO = {   // 力：[名前, 説明, 絵, きけんな札か]
  atk: ['ちからの札', '攻撃が 25% 強くなる', 'iron_sword'], def: ['まもりの札', '受けるダメージが 15% へる', 'shield'], sui: ['吸いつきの札', '敵を たおすたびに ハート半分 もどる', 'raw_beef'],
  hay: ['はやての札', '足が はやくなる', 'feather'], iya: ['いやしの札', '階を下りるたびに ハート4つ 多く もどる', 'potion_heal'], kai: ['会心の札', 'とびおり切りの 強さが 2倍になる', 'flint'],
  den: ['いなずまの札', '5回 当てるごとに まわりへ いなずま', 'glow_dust'], tak: ['おたからの札', '宝が 40% ふえる', 'gold_ingot'], yoku: ['よくばりの札', '宝が 2倍！ でも 敵が 30% 強くなる', 'shadow_shard', 1]
};
const ANA_FIRST = { 5: 'kazakiri', 10: 'oozuchi', 15: 'hoshigari' };   // はじめて その階を こえた時の 特別な武器
const ANA = {
  st: '', t: 0, wave: 0, q: [], hits: 0, menu: null,   // st：''／wait 読みこみ待ち／fight／done
  n(k) { const a = player.ana; return a && game.world && game.world.dim === 3 ? a.bo[k] | 0 : 0; },
  cx(a) { return a.f * ANA_S + 0.5; }, cz(a) { return a.d * ANA_S + 0.5; },
  waves(f) { return f % 5 === 0 ? 1 : f < 4 ? 1 : f < 9 ? 2 : 3; },
  // この部屋にいる ほかの人。いちばん番号の小さい人の端末が 敵を出す
  mates() { const a = player.ana, L = []; if (a && net.on) for (const p of net.peers.values()) if (p.dim === 3 && !p.dead && net.fresh(p) && Math.abs(p.x - this.cx(a)) < 18 && Math.abs(p.z - this.cz(a)) < 18) L.push(p); return L; },
  host(M) { return !M.some(p => String(p.pid) < String(net.pid)); },
  open(t) {
    if (game.world.dim) { ui.toast('ここからは 入れない', 2); return; } this.at = t;
    const b = player.anaB | 0, nx = [5, 10, 15].find(v => v > b); this.show('ためしの大穴', '<p>日ごとに 形が変わる ふかい穴。<b>1階ごとに 宝が 手に入る</b>。もどれば 全部 自分の物、力つきると 宝は 1つだけ。持ち物と 経験値は へらない。</p><p class="anab">いちばん深い記録　<b>' + (b ? 'ちか ' + b + '階' : 'まだ なし') + '</b>' + (nx ? '<br>ちか ' + nx + '階を こえると　<i style="background-image:url(' + ICON_URL[I[ANA_FIRST[nx]]] + ')"></i>' + esc(itemName(I[ANA_FIRST[nx]])) : '') + '</p>', [['go', 'いどむ', 1], ['no', 'やめる']]);
  },
  show(title, html, btn) {
    this.menu = true; $('anaTitle').textContent = title; $('anaBody').innerHTML = html; $('anaBtn').innerHTML = btn.map(b => '<button type="button" class="btn' + (b[2] ? ' pri' : '') + '" data-a="' + b[0] + '">' + esc(b[1]) + '</button>').join('');
    if (game.state === 'playing') { game.state = 'paused'; game.pausedAt = performance.now(); if (document.pointerLockElement) { ui.expectUnlock = true; document.exitPointerLock(); } if (ui.screen) ui.close(true); $('app').classList.remove('playing'); } ui.showMenu('mAna', true);
  },
  hide() { this.menu = null; if (game.state === 'paused') game.resume(); },
  act(k) {
    if (!this.menu) return; sfx('click'); const a = player.ana;
    if (k === 'no') { this.hide(); return; }
    if (k === 'go') { this.hide(); player.ana = { d: game.world.day % 512, f: 1, bag: [], bo: {} }; game.travel(3, 'ana'); return; }
    if (!a) { this.hide(); return; }
    if (k === 'back') { this.hide(); this.leave(true); return; }
    if (ANA_BO[k]) { a.bo[k] = (a.bo[k] | 0) + 1; this.hide(); a.f++; this.enter(); player.hp = Math.min(player.maxHp(), player.hp + 4 + 8 * this.n('iya')); ui.bumpHearts(); sfx('enchant'); ui.toast(ANA_BO[k][0] + '：' + ANA_BO[k][1], 4); }
  },
  // 階に 着く（となりの部屋なので 読みこみの画面は 出ない）
  enter() {
    const a = player.ana; this.st = 'wait'; this.t = 0; this.wave = 0; this.q = []; player.x = this.cx(a); player.z = this.cz(a) + 11.2; player.y = ANA_Y + 1.02; player.yaw = 0; player.pitch = 0; player.vx = player.vy = player.vz = 0; player.fallDist = 0; player.hurtT = 40; PT.n = 0;
    for (const e of ents) if (!e.remote && (e.kind === 'mob' || e.kind === 'item')) { e.dead = true; e.noCredit = true; }
    ui.flash(); sfx('warp'); ui.dayBanner('ちか ' + a.f + '階' + (a.f % 5 === 0 ? '　ぬしの間' : ''));
  },
  leave(ok) {   // もどる：宝を もらう
    const a = player.ana; if (!a) return; if (ok) { this.pay = a.bag; } player.ana = null; this.st = ''; this.q = []; const p = this.at; this.ret = p; game.travel(0, 'anaout');
  },
  // もとの世界に もどった後
  arrive() {
    const L = this.pay; this.pay = null; if (!L || !L.length) return; let n = 0; for (const [id, c] of L) { const rest = player.give(id, c, 0); n += c; if (rest) spawnDrop(player.x, player.y + 1, player.z, id, rest, 0); }
    setTimeout(() => { ui.dayBanner('宝を 持ち帰った！'); sfx('victory'); ui.flash(); ui.toast(L.map(q => itemName(q[0]) + '×' + q[1]).join('・'), 7); }, 400);
  },
  // 力つきた：宝ぶくろは 1つだけ のこる
  lost() { const a = player.ana; if (!a) return ''; const L = a.bag, k = L.length ? L[Math.floor(Math.random() * L.length)] : null; this.pay = k ? [k] : null; player.ana = null; this.st = ''; this.q = []; return 'ちか ' + a.f + '階で 力つきた。' + (k ? '宝ぶくろから「' + itemName(k[0]) + '×' + k[1] + '」だけ のこった' : ''); },
  pool(f) { return f < 3 ? ['zombi', 'zombi', 'shade'] : f < 5 ? ['zombi', 'shade', 'itohaki', 'gaikotsu'] : f < 9 ? ['gaikotsu', 'yumikage', 'oogumo', 'zombi', 'bakudake'] : f < 13 ? ['yakebone', 'yumikage', 'oogumo', 'magmadama', 'gaikotsu'] : ['hoshikage', 'yakebone', 'yumikage', 'magmadama', 'oogumo']; },
  hpK(f) { return 0.8 + f * 0.09; },
  // 飛び道具と はじける敵は 1つの むれに 少しだけ（広い部屋で いっせいに うたれると 装備の差が 意味を なくすため）
  one(P, C, f) { for (let i = 0; i < 9; i++) { const t = P[rnd(P.length)], mx = t === 'yumikage' ? (f < 10 ? 1 : 2) : t === 'bakudake' ? 1 : 99; if ((C[t] | 0) < mx) { C[t] = (C[t] | 0) + 1; return t; } } return P.includes('zombi') ? 'zombi' : 'yakebone'; },
  spawn(a, m) {
    this.wave++; const f = a.f, C = {}, P = this.pool(f), k = [0.7, 0.75, 1, 1.25][game.diff] * (1 + m * 0.6);
    if (f % 5 === 0) { this.q.push({ t: 10, type: ['zombi', 'oogumo', 'yakebone', 'hoshikage'][Math.min(3, f / 5 - 1)], big: 1 }); for (let i = 0; i < Math.round((1 + f / 5) * k); i++) this.q.push({ t: 60 + i * 40, type: this.one(P, C, f) }); return; }
    const c = clamp(Math.round((2 + f * 0.45) * k), 1, 12); for (let i = 0; i < c; i++) this.q.push({ t: 6 + i * 7, type: this.one(P, C, f) });
  },
  place(w, a, q) {
    for (let k = 0; k < 30; k++) {
      const g = Math.random() * 6.283, r = 3 + Math.random() * 8, x = this.cx(a) + Math.cos(g) * r, z = this.cz(a) + Math.sin(g) * r, X = Math.floor(x), Z = Math.floor(z); if (Math.hypot(x - player.x, z - player.z) < 5 || w.getBlock(X, ANA_Y + 1, Z) || w.getBlock(X, ANA_Y + 2, Z) || !SOLID[w.getBlock(X, ANA_Y, Z)]) continue;
      const e = spawnMob(q.type, X + 0.5, ANA_Y + 1.02, Z + 0.5), h = this.hpK(a.f) * (1 + 0.3 * this.n('yoku')) * (q.big ? 6 : 1); e.hp = e.maxHp = Math.round(e.hp * h); e.awake = true; if (q.type === 'oogumo') e.mad = 9999; if (q.big) { e.big = 1; e.maxHp = e.hp; } fxPuff(X + 0.5, ANA_Y + 1.8, Z + 0.5, q.big ? 50 : 18, 0.6, 0.2, 0.85, { glow: true, speed: q.big ? 5 : 2, life: 0.9, size: 0.1, up: 2, grav: 1 }); sfxAt('summon', x, ANA_Y + 1, z); return;
    }
  },
  foes() { let n = 0; for (const e of ents) if (e.kind === 'mob' && MOBS[e.type].hostile && !e.dead && e.hp > 0) n++; if (net.on) for (const p of net.peers.values()) if (p.dim === 3 && p.ents) for (const e of p.ents.values()) if (e.kind === 'mob' && !ents.includes(e) && e.hp > 0 && !e.dead) n++; return n; },
  tick(w) {
    if (w.dim !== 3) return; const a = player.ana; if (player.dead) return;
    if (!a) { game.travel(0, 'home'); return; }
    if (this.st === '') { this.enter(); return; }   // とちゅうで やめて もどってきた：その階の はじめから
    if (this.st === 'wait') { if (!w.isLoaded(Math.floor(player.x), Math.floor(player.z)) || !w.isLoaded(Math.floor(this.cx(a) - 14), Math.floor(this.cz(a) - 14)) || !w.isLoaded(Math.floor(this.cx(a) + 14), Math.floor(this.cz(a) - 14))) { player.y = ANA_Y + 1.02; player.vy = 0; return; } if (++this.t > 45) { this.st = 'fight'; this.t = 0; } return; }
    if (this.n('hay')) player.fx.speed = Math.max(player.fx.speed | 0, 30);
    if (this.st === 'done') { if (this.menu && game.state === 'playing' && ++this.t > 12) { this.t = 0; this.choose(); } return; }   // Esc で 閉じても えらぶ画面に もどる
    const M = this.mates(), H = this.host(M);
    for (let i = this.q.length - 1; i >= 0; i--) { const q = this.q[i]; if (--q.t <= 0) { this.q.splice(i, 1); this.place(w, a, q); } }
    if (w.tick % 5) return;
    // まとめ役は 1人（番号が 小さい人）。合図が とどかなかった時や、まとめ役が 先に終わった時に 取り残されないよう、敵のいない時間が 6秒つづいたら 自分で 進める
    if (!H) { this.idle = !this.q.length && !this.foes() ? (this.idle | 0) + 1 : 0; if (this.idle < 24) return; this.idle = 0; this.t = 5; }
    if (!this.q.length && !this.foes()) { if (++this.t < 5) return; this.t = 0;
      if (this.wave >= this.waves(a.f)) { this.tell(M, a, 'clear'); this.clear(); } else { this.spawn(a, M.length); this.tell(M, a, 'wave'); if (this.waves(a.f) > 1) ui.dayBanner(this.wave === this.waves(a.f) ? 'さいごの むれ' : '第' + this.wave + 'の むれ'); } } else this.t = 0;
  },
  tell(M, a, s) { for (const p of M) net.dm(p.pid, { t: 'ana', d: a.d, fl: a.f, w: this.wave, s }); },
  recv(m) { const a = player.ana; if (!a || this.st !== 'fight' || a.d !== m.d || a.f !== m.fl) return; this.wave = Math.max(this.wave, m.w | 0); this.t = 0; if (m.s === 'clear') this.clear(); else if (this.waves(a.f) > 1) ui.dayBanner('第' + this.wave + 'の むれ'); },
  // 宝：深いほど 良い物が 出る
  loot(f) {
    const L = [[I.iron_ingot, 2, 4, 10, 0], [I.arrow, 6, 12, 7, 0], [I.jade, 2, 4, 9, 0], [I.bread, 2, 4, 5, 0], [I.glow_dust, 3, 6, 7, 1], [I.gold_ingot, 2, 4, 8, 2], [I.kessho_kakera, 3, 6, 5, 2], [I.potion_heal, 1, 1, 5, 3], [I.shadow_shard, 2, 4, 5, 3], [I.diamond, 1, 2, 6, 4], [I.golden_apple, 1, 1, 3, 5], [I.homura_powder, 2, 4, 4, 6], [I.diamond, 2, 4, 6, 8], [I.star_feather, 1, 2, 4, 9], [I.golden_apple, 2, 3, 4, 12]].filter(q => q[0] && f >= q[4] && (f < 10 || q[4] > 0)), out = [];
    const k = (1 + 0.4 * this.n('tak')) * (1 + this.n('yoku')), c = 2 + Math.floor(f / 4) + (f % 5 === 0 ? 2 : 0); let S = 0; for (const q of L) S += q[3] + q[4] * 0.6;
    for (let i = 0; i < c; i++) { let v = Math.random() * S; for (const q of L) if ((v -= q[3] + q[4] * 0.6) <= 0) { out.push([q[0], Math.max(1, Math.round((q[1] + rnd(q[2] - q[1] + 1)) * k))]); break; } }
    return out.filter((q, i) => { const j = out.findIndex(o => o[0] === q[0]); if (j < i) { out[j][1] += q[1]; return false; } return true; });
  },
  clear() {
    const a = player.ana; this.st = 'done'; const L = this.loot(a.f), f = a.f; if (f > (player.anaB | 0)) { player.anaB = f; const w = ANA_FIRST[f]; if (w) L.unshift([I[w], 1]); } for (const [id, n] of L) { const o = a.bag.find(q => q[0] === id); if (o) o[1] += n; else a.bag.push([id, n]); }
    player.addXp(6 + f * 3); game.hitStop(0.12); game.shake = Math.max(game.shake, 0.25); sfx('treasure'); ui.flash(); ui.dayBanner('ちか ' + f + '階 とっぱ！'); for (let i = 0; i < 4; i++) fxPuff(this.cx(a), ANA_Y + 2 + i * 0.7, this.cz(a), 20, 1, 0.85, 0.35, { glow: true, speed: 5, life: 1.2, size: 0.1, up: 3, grav: 5 });
    game.unlock('ana1'); if (f >= 5) game.unlock('ana5'); if (f >= 10) game.unlock('ana10'); this.got = L; this.pick = this.deal(f); setTimeout(() => this.choose(), 1100);
  },
  deal(f) { const K = Object.keys(ANA_BO).filter(k => k !== 'yoku'), o = []; while (o.length < 3) { const k = K[rnd(K.length)]; if (!o.includes(k)) o.push(k); } if (f % 3 === 2) o[2] = 'yoku'; return o; },
  choose() {
    const a = player.ana; if (!a || this.st !== 'done' || player.dead || !game.world || game.world.dim !== 3 || (game.state !== 'playing' && game.state !== 'paused')) return; if (game.state === 'paused' && !this.menu) { setTimeout(() => this.choose(), 500); return; }
    const ic = (q, c) => '<span class="anai' + (c || '') + '"><i style="background-image:url(' + ICON_URL[q[0]] + ')"></i>' + q[1] + '</span>';
    this.show('ちか ' + a.f + '階 とっぱ！', '<p>手に入れた宝</p><div class="anar">' + this.got.map((q, i) => ic(q, ' n')).join('') + '</div><p class="anaq">札を 1まい えらんで <b>もっと深く</b> 下りる</p><div class="anac">' + this.pick.map(k => { const b = ANA_BO[k]; return '<button type="button" class="btn' + (b[3] ? ' bad' : '') + '" data-a="' + k + '"><i style="background-image:url(' + ICON_URL[I[b[2]]] + ')"></i><strong>' + b[0] + '</strong><small>' + b[1] + '</small></button>'; }).join('') + '</div><p>宝ぶくろ（力つきると なくなる）</p><div class="anar">' + a.bag.map(q => ic(q)).join('') + '</div>', [['back', '宝を 持って もどる', 1]]);
  },
  // ---- 札と 武器の 効き目 ----
  atk(e, dmg, crit, tool) {
    dmg *= 1 + 0.25 * this.n('atk'); if (crit) dmg *= 1 + this.n('kai'); return dmg;
  },
  hit(e, dmg, tool) {   // 当たった後
    if (this.n('den') && ++this.hits % 5 === 0) { sfxAt('spark', e.x, e.y, e.z); for (const o of ents.slice()) if (o !== e && o.kind === 'mob' && MOBS[o.type].hostile && o.hp > 0 && !o.dead && Math.hypot(o.x - e.x, o.z - e.z) < 6) { o.pk = 1; hurtMob(o, 5 * this.n('den'), e.x, e.z, 2); for (let i = 0; i < 6; i++) fxPuff(lerp(e.x, o.x, i / 6), e.y + 1 + Math.random() * 0.5, lerp(e.z, o.z, i / 6), 2, 0.6, 0.9, 1, { glow: true, speed: 0.6, life: 0.3, size: 0.07, up: 0, grav: 0 }); } }
    if (!tool) return;
    if (tool.slam) { game.shake = Math.max(game.shake, 0.4); game.hitStop(0.13); sfx('boom', 0.5); fxPuff(e.x, e.y + 0.2, e.z, 30, 0.7, 0.62, 0.5, { speed: 5, life: 0.6, size: 0.12, up: 2, grav: 12, spread: 1 }); for (const o of ents.slice()) if (o !== e && o.kind === 'mob' && MOBS[o.type].hostile && o.hp > 0 && !o.dead && Math.hypot(o.x - e.x, o.y - e.y, o.z - e.z) < 3.2) { o.pk = 1; hurtMob(o, dmg * 0.6, this.x || player.x, player.z, 9); } }
    if (tool.quick && !e.remote) e.hurt = Math.min(e.hurt, 3);
  },
  kill(e) { const s = this.n('sui'), t = player.heldTool(), g = t && t.drain && !player.dead ? 2 : 0; if (s || g) { player.hp = Math.min(player.maxHp(), player.hp + s + g); ui.bumpHearts(); fxPuff(player.x, player.y + 1, player.z, 8, 1, 0.35, 0.5, { glow: true, speed: 1, life: 0.7, size: 0.08, up: 1.5, grav: 0 }); } },
  view() { const a = player.ana; if (!a || !game.world || game.world.dim !== 3 || !this.st) return null; const b = ents.find(e => e.big && !e.dead && e.hp > 0), n = this.foes() + this.q.length; return { nm: b ? MOBS[b.type].name + 'の ぬし' : 'ちか ' + a.f + '階　' + (this.st === 'fight' ? (this.wave ? 'のこり ' + n : 'もうすぐ 来る…') : ''), p: b ? b.hp / b.maxHp : this.st === 'done' ? 0 : 1 }; }
};
