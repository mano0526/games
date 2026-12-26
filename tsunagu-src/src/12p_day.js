// ===== きょうの 頼み：4つの 頼みが すんだ 島の人から、日ごとに 1つずつ =====
// 中身は 日にちと 人だけで 決まる（同じ 日なら 同じ）。数えるのは その日の 分だけ。のがしても 損は ない（次の 日に べつの 頼み）
// ev＝できごと（Quest.on の 名前）n＝回数／give＝わたす。i＝その 人しか たのまない
const DAYQ = [
  { ev: 'fish', c: 3, ic: ['fish', 'musubidai'], n: '魚を つる', t: ['夕ごはんが さみしいねえ。魚を 3びき つって きて おくれ。', '客が 来る。魚が 3びき いる。'], y: 'いい 魚だ。ごちそうに なるよ。' },
  { ev: 'pearl', c: 2, ic: ['it', 'pearl'], n: '海で 真珠を とる', t: ['海の 底の 真珠が 見たい。2つで いい。', '真珠の 粉が 入り用でね。2つ とって きて くれるかい。'], y: 'これは きれいだ。海の 中は どんな 色だった？' },
  { ev: 'beat', c: 6, ic: ['sp', 'hagama'], n: 'あばれる シマモノを しずめる', t: ['もつれた やつらが さわいで いる。6ぴき しずめて くれ。', '夜 眠れない。6ぴき ほど おとなしく させて ほしい。'], y: '静かに なった。よく やって くれた。' },
  { ev: 'catch', c: 3, ic: ['it', 'rope1'], n: '綱で 仲間に する', t: ['あの 綱さばきを もう 一度 見たい。3びき 仲間に して おいで。', '島が さみしい。3びき 仲間を ふやして くれ。'], y: '引く 時と ゆるめる 時。わかって きたね。' },
  { ev: 'cave', c: 3, ic: ['it', 'echo'], n: '綱の洞を おりる', t: ['洞の 風が 変わった。3階ぶん 見て きて くれ。', '洞から 音が する。3階 おりて、たしかめて おくれ。'], y: '無事で よかった。中の 話を 聞かせて くれ。' },
  { ev: 'kake', c: 12, ic: ['it', 'rope3'], n: '綱で とびうつる', t: ['木から 木へ 飛ぶ すがたは 気もちが いい。12回 飛んで 見せて。', '足が なまって いないか？ 12回 とびうつって こい。'], y: '鳥みたい だった！' },
  { ev: 'sos', c: 1, ic: ['sp', 'itomaru'], n: 'しばられた 子を 助ける', t: ['しばられた 子の 声が する。助けて やって くれ。', 'どこかで ないて いる。見つけて あげて。'], y: 'ありがとう。あの子も ほっと したろう。' },
  { ev: 'gather', c: 15, ic: ['it', 'wood'], n: '木や 石を とる', t: ['冬の したくだ。木でも 石でも、15回 とって きて くれ。', '小屋を なおしたい。材料を 15回ぶん たのむ。'], y: '助かるよ。これで 直せる。' },
  { give: 'berry', c: 15, t: ['きのみで 酒を しこむ。15 わけて くれ。', 'おやつが 切れた。きのみを 15 ちょうだい。'], y: 'いい 色だ。うまく できたら のませて やる。' },
  { give: 'egg', c: 4, t: ['たまごが 4つ あると うれしいんだが。', 'きょうは たまごを 焼きたい。4つ くれないか。'], y: 'つぶれて ない。上手に 運んだね。' },
  { give: 'milk', c: 3, t: ['ミルクを 3つ。おなかの 弱い 子が いるんだ。'], y: 'あの子も よろこぶよ。' },
  { give: 'fur', c: 8, t: ['夜が 寒い。毛皮を 8つ たのむ。', '寝床を こしらえる。毛皮が 8つ いる。'], y: 'ふかふかだ。よく 眠れそうだ。' },
  { give: 'iron', c: 6, t: ['鉄が 6つ あれば、道具が 直せる。'], y: 'いい 鉄だ。だいじに つかう。' },
  { give: 'glass', c: 4, t: ['ガラスを 4つ。窓が 割れて しまってね。'], y: '風が 入らなく なった。ありがとう。' },
  { give: 'med', c: 2, t: ['けがを した 子が いる。きずぐすりを 2つ くれないか。'], y: 'これで なおる。恩に きるよ。' }
];
const DAYR = [ // お礼：島ごとに 1つ
  [{ rope2: 6 }, { knot: 5 }, { omelet: 3 }], [{ iron: 5 }, { g_leaf: 4 }, { cake: 1 }], [{ glass: 5 }, { rope3: 4 }, { g_earth: 4 }], [{ crystal: 4 }, { stew: 3 }, { g_ice: 4 }], [{ steel: 5 }, { g_fire: 4 }, { crystal: 4 }], [{ star: 2 }, { rope4: 4 }, { echo: 10 }]
];
const Day = {
  st() { const s = Game.s; if (!s.dy || s.dy.d !== W.day) s.dy = { d: W.day, n: {}, ok: [], t: s.dy ? s.dy.t : 0 }; return s.dy; },
  // その 遊びが もう できる 人にだけ たのむ
  can(q) { const s = Game.s; return q.ev === 'pearl' ? !!(s.dive && s.dive.n) : q.ev === 'cave' ? !!(s.cave && s.cave.best) : q.ev === 'fish' ? Object.keys(s.fish || {}).length > 0 : q.ev === 'kake' ? !!s.did.kake : q.ev === 'sos' ? !!s.did.sos && !!Sos.o && !Sos.o.end : q.give ? (q.give in s.inv) : true; },
  get(i) { const o = this.st(); if (Folk.step(i) < 4 || o.ok.includes(i)) return null; o.q = o.q || {}; if (o.q[i] === undefined) { const R = mulberry(W.day * 977 + i * 131 + 5), A = DAYQ.map((q, k) => k).filter(k => this.can(DAYQ[k]) && (DAYQ[k].i === undefined || DAYQ[k].i === i)), L = A.filter(k => !Object.values(o.q).includes(k)); for (let k = 0; k < 3; k++) R(); const L2 = L.length ? L : A; o.q[i] = L2[Math.floor(R() * L2.length)]; } const k = o.q[i], q = DAYQ[k], a = (W.day + i) % 3; return { day: 1, k, ev: q.ev, give: q.give, c: q.c, ic: q.ic, nm: q.n, t: q.t[(W.day + i) % q.t.length], y: q.y, rw: Object.assign({ echo: 3 }, DAYR[i][a], DAYR[i][a].echo ? { echo: 13 } : {}) }; },
  prog(q) { return [Math.min(q.c, this.st().n[q.ev] || 0), q.c, q.ic[0], q.ic[1], q.nm + '（きょう）']; },
  done(i) { const o = this.st(); o.ok.push(i); o.t = (o.t || 0) + 1; return o.t % 10 === 0; }
};
{ const on = Quest.on; Quest.on = function (t, k) { const n = Day.st().n; n[t] = (n[t] || 0) + 1; return on.call(this, t, k); };
  const rq = Folk.rq, pr = Folk.prog, gv = Folk.give; Folk.rq = function (i) { return rq.call(this, i) || Day.get(i); }; Folk.prog = function (q) { return q.day && q.ev ? Day.prog(q) : pr.call(this, q); };
  Folk.give = function () {
    const i = this.cur, q = this.rq(i); if (!q || !q.day) return gv.call(this); if (!this.ok(i)) return; if (q.give) Game.take(q.give, q.c); const big = Day.done(i); if (big) { q.rw = Object.assign({}, q.rw, { star: (q.rw.star || 0) + 3 }); Game.pts(1); } for (const k in q.rw) Game.give(k, q.rw[k], 1); Game.xp(40 + i * 50 + Game.s.lv * 4); this.done = { q, i, big }; const f = this.list.find(f => f.i === i); if (f) { f.joy = 2.2; f.bk = ''; const x = f.pos.x - P.pos.x, z = f.pos.z - P.pos.z, L = Math.hypot(x, z) || 1; Fx.burst(f.pos.x + x / L * 2.6, f.pos.y + 1.2, f.pos.z + z / L * 2.6, ['#ffd23d', '#fff', FOLK[i].dye[1]], 30, 5); } Au.play('caught'); Au.play('fan'); UI.redraw(); Game.save();
  };
}
