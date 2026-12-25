// ===== 10i_goal.js : めあて（画面の左上に出る「つぎに やること」。絵・いる物・持っている数） =====
// はじめの12こは 自動で進む。そのあとは 開拓ノートで 押した目標を 出す。設定で 消せる
const GOAL_SEQ = ['wood', 'planks', 'table', 'wpick', 'stone', 'spick', 'furnace', 'torch', 'food', 'bed', 'iron', 'ipick'];
// 作る物が決まっている目標：いる物と数は レシピから 読む（2つめは できたあとに すること）
const GOAL_MAKE = {
  planks: [B.planks_oak], table: [B.crafting_table, '地面に 置こう'], wpick: [I.wood_pick], spick: [I.stone_pick], furnace: [B.furnace, '置いて 使おう'], torch: [B.torch], bed: [B.bed, '夜に 置いて 使おう'], ipick: [I.iron_pick], bread: [I.bread],
  farm: [I.wood_hoe, '土に むけて 使おう'], fish: [I.rod, '水に むけて 使おう'], tomo: [B.tomoshibi, '家のそばに 置こう'], suwaru: [B.isu, '置いて 使おう'], kazaru: [B.tana, 'かべに つけて、物を持って 使おう'], shoiko: [I.shoiko, '手に持って 使おう'], ana1: [B.ooana, '置いて 使おう'], ryouri: [B.nabe, '置いて、材料を 3つ 入れよう'],
  hachi: [B.subako, '花と 畑の そばに 置こう'], jidou: [B.tsumitori, '作物の列に 顔を むけて 置こう'], michi: [B.michi, '拠点と 遠い所に 置こう'], shashin: [I.utsushi, '手に持って 使おう'], sashi: [I.sashigane, '同じブロックを 持って、かべや床に 使おう'], boat: [I.boat, '水に むけて 使おう'], cart: [I.cart, 'レールの上に 置こう'], bow: [I.bow], shield: [I.shield, '持ち物の「盾」のマスへ'], boom: [B.hajike_box, '置いて 火打ち金で 火をつけよう'], ench: [B.ench_table, '置いて 使おう'], dpick: [I.diamond_pick], altar: [B.altar, '置いて 使おう'], flint: [I.flint_steel], eye: [I.hoshi_eye],
};
const GOAL = {
  t: 0, key: '', okT: 0, okId: '', cur: '', recOf(id) { return RECIPES.find(r => r.out === id); },
  id() {
    if (player.mode !== 0 || game.isDemo || !settings.goal || !game.world || game.world.dim === 3) return '';
    if (player.goal && !game.ach[player.goal]) return player.goal;
    for (const k of GOAL_SEQ) if (!game.ach[k]) return k;
    return '';
  },
  // 開拓ノートの目標を 押した：めあてにする／やめる
  pick(id) { if (game.ach[id] || player.mode !== 0) { sfx('deny', 0.3); return; } player.goal = player.goal === id ? '' : id; settings.goal = true; saveSettings(); sfx('pick', 0.5); this.key = ''; ui.openNotes(); },
  // 画面のカードの中身：いる物があれば「絵 持っている数/いる数」、なければ 一言
  body(id) {
    const a = ACHS.find(o => o.id === id); if (!a) return null; const m = GOAL_MAKE[id];
    if (m) {
      const have = player.countSpec(m[0]); if (have > 0 && m[1]) return { a, line: m[1], ready: true };
      const r = this.recOf(m[0]);
      if (r) { const need = r.need.map(([spec, n]) => ({ id: typeof spec === 'number' ? spec : TAGS[spec][0], n, have: Math.min(n, player.countSpec(spec)) })), all = need.every(q => q.have >= q.n); return { a, need, ready: all, line: all ? '作れる！ ' + (r.table ? '作業台を 使おう' : (touchSt.touchUsed ? '持ち物を ひらこう' : '「' + keyName(settings.keys.inv) + '」で 持ち物を ひらこう')) : '' }; }
    }
    return { a, line: this.way(id) || a.hint };
  },
  // さがす目標は 方向と きょりを出す
  way(id) {
    const w = game.world, at = (o) => { const dx = o.x - player.x, dz = o.z - player.z; return compass8(dx, dz) + 'へ 約' + Math.round(Math.hypot(dx, dz) / 10) * 10 + 'ブロック'; };
    if (id === 'village' && !w.dim) { const V = game.villageNear(player.x, player.z); return V ? at(V) : ''; }
    if (id === 'iseki' && !w.dim) { const S = sites.near(); return S ? G5_KIND[S.k] + '：' + at(S) : ''; }
    if ((id === 'haikou' || id === 'oyakata') && !w.dim) { if (this._mw !== w || !(this._mt > performance.now())) { this._mw = w; this._mt = performance.now() + 4000; this._m = sites.nearMine(); } return this._m ? at(this._m) : ''; }
    if (id === 'fort' && w.dim === 1) { const f = nearestFort(w.seed, player.x, player.z); return f ? at(f) : ''; }
    return '';
  },
  done(id) { if (id !== this.cur) return; this.okId = id; this.okT = 1.6; this.key = ''; },
  frame(dt) {
    if ((this.t -= dt) > 0) return; this.t = 0.2; const el = $('goal');
    if (this.okT > 0) { this.okT -= 0.2; if (this.okT <= 0) this.key = ''; }
    const id = this.okT > 0 ? this.okId : this.id(), b = id && this.body(id), ok = this.okT > 0;
    if (!b) { if (!el.hidden) el.hidden = true; this.key = this.cur = ''; return; }
    const key = id + ok + b.line + (b.need || []).map(q => q.have).join(); if (key === this.key) return; const nw = id !== this.cur; this.key = key; this.cur = id;
    el.hidden = false; el.className = (ok ? 'ok' : '') + (b.ready && !ok ? ' ready' : '');
    el.innerHTML = '<i class="gi" style="background-image:url(' + ICON_URL[b.a.icon] + ')"></i><div><b>' + esc(b.a.title) + '</b>' + (ok ? '<span>できた！</span>' : (b.need && !(b.ready && !b.need.length) ? '<div class="gn">' + b.need.map(q => '<em class="' + (q.have >= q.n ? 'y' : '') + '"><i style="background-image:url(' + ICON_URL[q.id] + ')"></i>' + q.have + '/' + q.n + '</em>').join('') + '</div>' : '') + (b.line ? '<span>' + esc(b.line) + '</span>' : '')) + '</div>';
    if (nw && !ok) { el.classList.add('in'); }
  },
};
