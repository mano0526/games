// ===== 道しるべ（いま なにを すると 楽しいか） =====
const QUESTS = [
  { t: 'イトマルに 綱を なげる', h: 'rope', on: 'catch', n: 1, rw: { rope1: 5, berry: 5 }, tip: 'つかれている時に 引き、あばれたら ゆるめる' },
  { t: '木を たたいて 木材を あつめる', h: 'atk', inv: 'wood', n: 12, rw: { fiber: 6 } }, { t: 'キャンプの旗を 立てる', h: 'build', on: 'build', k: 'camp', n: 1, rw: { wood: 15, stone: 8 }, tip: '「たてる」から えらぶ' },
  { t: '作業台を つくる', h: 'build', on: 'build', k: 'bench', n: 1, rw: { rope1: 4, fiber: 10 } }, { t: '仲間を 3匹に する', h: 'rope', dex: 3, n: 3, rw: { wood: 20, stone: 15, med: 2 } }, { t: '仲間を 拠点で はたらかせる', h: 'menu', on: 'work', n: 1, rw: { wood: 15, stone: 15 }, tip: 'メニューの「なかま」から' },
  { t: 'まき割り場を つくる', h: 'build', on: 'build', k: 'chopyard', n: 1, rw: { rope1: 5 }, tip: 'きこりの できる ハガマ・カケジカが はたらく' }, { t: '石の 武器を つくる', on: 'weap', n: 1, rw: { rope1: 5, berry: 8 }, tip: '作業台で 強くする' }, { t: '鳥居に ふれて、行き来できるように する', on: 'tower', n: 1, rw: { med: 3 } },
  { t: '仲間を 6種 あつめる', h: 'rope', dex: 6, n: 6, rw: { rope1: 10, fur: 6 } }, { t: 'カケジカに のる', h: 'use', on: 'ride', n: 1, rw: { berry: 10, thread: 4 }, tip: '作業台で くらを つくる' }, { t: 'ソヨギ島の ヌシ ドテカブトを しずめる', on: 'boss', k: 0, n: 1, rw: { rope1: 10, thread: 10 }, tip: '地図の しるしの 場所。レベル7くらいから' },
  { t: 'まきあげ台を つくり、モリモリ島を 引きよせる', on: 'isle', k: 1, n: 1, rw: { rope1: 10, g_fire: 3 } }, { t: '石の炉で 鉄を つくる', on: 'craft', k: 'iron', n: 1, rw: { iron: 5 } }, { t: '森の ヌシ モリカメを しずめる', on: 'boss', k: 1, n: 1, rw: { rope2: 10 } }, { t: 'カラカラ島を 引きよせる', on: 'isle', k: 2, n: 1, rw: { rope2: 10 } }, { t: '砂の ヌシ オオハサミを しずめる', on: 'boss', k: 2, n: 1, rw: { rope3: 8 } }, { t: 'シンシン島を 引きよせる', on: 'isle', k: 3, n: 1, rw: { stew: 4 } }, { t: '雪の ヌシ ユキオロシを しずめる', on: 'boss', k: 3, n: 1, rw: { rope3: 10 } },
  { t: 'グラグラ島を 引きよせる', on: 'isle', k: 4, n: 1, rw: { stew: 4 } }, { t: '火の ヌシ フンカザンを しずめる', on: 'boss', k: 4, n: 1, rw: { rope3: 15 } }, { t: 'ソラノ島を 引きよせる', on: 'isle', k: 5, n: 1, rw: { rope4: 6 } }, { t: '綱の神 ツナガミの もつれを ほどく', on: 'boss', k: 5, n: 1, rw: { star: 20 } }, { t: '図鑑を ぜんぶ うめる', dex: 39, n: 39, rw: { rope4: 20 } }
];
const Quest = {
  get q() { return QUESTS[Game.s.q]; }, prog() { const q = this.q; return !q ? 0 : q.inv ? Math.min(q.n, Game.s.inv[q.inv] || 0) : q.dex ? Math.min(q.n, Object.keys(Game.s.dex).length) : Game.s.qn; },
  on(t, k) { const s = Game.s, key = t + (k === undefined ? '' : ':' + k); s.did[key] = 1; const q = this.q; if (q && q.on === t && (q.k === undefined || q.k === k)) s.qn++; },
  tick(dt) { const q = this.q; if (!q || Game.cine || Catch.on) return; const s = Game.s; if (q.on && q.on !== 'catch' && s.did[q.on + (q.k === undefined ? '' : ':' + q.k)] && s.qn < q.n && (q.k !== undefined || /^(weap|cave)/.test(q.on))) s.qn = q.n; if (this.prog() < q.n) { this.w = 0; return; } this.w = (this.w || 0) + dt; if (this.w < .9) return; this.w = 0; s.q++; s.qn = 0; for (const k in q.rw) Game.give(k, q.rw[k], 1); Game.xp(18 + s.q * 9 + s.lv * 6); UI.questDone(q); Au.play('fan'); Game.save(); }
};
