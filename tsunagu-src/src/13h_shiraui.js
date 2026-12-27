// ===== 重い・動かない 時：何が 起きているかを この機械の中で しらべて、どうすれば よいかを 1つ 出す（どこにも 送らない） =====
Object.assign(UI, {
  shira() {
    const f = Lane.fps(), S = Lane.sec, G = String(Gfx.gpu || '').replace(/^ANGLE \((.*)\)$/, '$1').slice(0, 90), pa = Lane.pa, mx = pa.reduce((a, p) => Math.max(a, p[1]), 0), q = { lite: 'とても 軽い', low: '軽い', mid: 'ふつう', high: '高い' }[Gfx.q], sz = Gfx.r.getDrawingBufferSize(new T.Vector2()), b = Lane.bad, s1 = v => v < 10 ? v.toFixed(1) : Math.round(v); let a, d;
    if (Gfx.soft) { a = '絵を 描く 装置（GPU）が 使われていません'; d = 'これが いちばんの 原因です。ブラウザの 設定で「グラフィック アクセラレーション」（ハードウェア アクセラレーション）を オンに して、ブラウザを 閉じて 開き直してください。'; }
    else if (b && b.low) { a = `いちばん 軽い 絵でも「${LANE[b.s]}」で 止まりました`; d = 'ほかの タブや アプリを 閉じてから、もう一度 ためしてください。'; }
    else if (!f) { a = 'まだ 速さを 測れていません'; d = '何秒か 動かしてから、もう一度 ここを 開いてください。'; }
    else if (f < 24 && Gfx.q === 'lite') { a = `いちばん 軽い 絵でも 毎秒 ${f < 10 ? f.toFixed(1) : Math.round(f)}コマです`; d = 'この 機械には まだ 重すぎます。ほかの タブや アプリを 閉じると、少し 軽くなる ことが あります。'; }
    else if (f < 40) { a = `毎秒 ${f < 10 ? f.toFixed(1) : Math.round(f)}コマで、重めです`; d = UI.set.gfx === 'auto' ? '自動で 軽くしている 途中です。すぐ 軽くしたい 時は、下の ボタンを おしてください。' : '画質を 自分で えらんでいます。下の ボタンで 軽く できます。'; }
    else if (pa.length > 2 || mx > 1) { a = 'ふだんは 動いていますが、ときどき 止まっています'; d = `いちばん 長くて ${mx.toFixed(1)}秒。はじめて 出る 物を 用意する 時に 起きやすく、2回目からは へります。`; }
    else { a = Game.on ? 'いまは 問題なく 動いています' : '題名では 問題なく 動いています'; d = Game.on ? '重くなった 時に、もう一度 ここを 開いてください。' : '島に 入って 重くなったら、設定の「重い・動かない 時」を 開いてください。'; }
    const L = [['いまの 速さ', f ? `毎秒 ${f < 10 ? f.toFixed(1) : Math.round(f)}コマ` : 'まだ 測れていない'], ['いまの 画質', `${q}（${sz.x}×${sz.y}）${UI.set.gfx === 'auto' ? '・自動' : '・自分で えらんだ'}`], ['描く 装置', G || 'わからない'], ['機械', `${navigator.hardwareConcurrency || '?'}コア${navigator.deviceMemory ? `・記憶 ${navigator.deviceMemory}GB${navigator.deviceMemory >= 8 ? '以上' : ''}` : ''}・画面 ${innerWidth}×${innerHeight}${COARSE ? '・タッチ' : ''}${WEAK ? '・小さい 絵' : ''}`], ['始まるまで', `読みこみ ${S.load === undefined ? '—' : s1(S.load) + '秒'}・絵の したく ${S.prep === undefined ? '—' : s1(S.prep) + '秒'}${S.go !== undefined ? `・島へ ${s1(S.go)}秒` : ''}`]];
    if (Game.on) L.push(['止まった 回数', pa.length ? `${pa.length}回（いちばん 長くて ${mx.toFixed(1)}秒）` : 'なし']); if (b) L.push(['前に 止まった 所', LANE[b.s] + (b.n > 1 ? `（続けて ${b.n}回）` : '')]); if (store.get('lost', 0)) L.push(['描く 力が 足りなくなった', store.get('lost', 0) + '回']); if (Lane.er.length) L.push(['うまく いかなかった 所', Lane.er.join(' ／ ')]); return { a, d, L };
  },
  v_shira() { const r = this.shira(); return `<div class="box shi"><h2>${esc(r.a)}</h2><p>${esc(r.d)}</p><dl>${r.L.map(l => `<dt>${esc(l[0])}</dt><dd>${esc(l[1])}</dd>`).join('')}</dl><p class="em">ここの 中身は どこにも 送られません。作った人に 見せる 時は、この 画面を 写すか「文字を コピー」を おしてください。</p><div class="btns"><button class="f go" data-a="sback">もどる</button><button class="f" data-a="slite">いちばん 軽くして 開き直す</button><button class="f" data-a="scopy">文字を コピー</button></div></div>`; },
  async shiraAct(a) {
    if (a === 'shira') this.show('shira'); else if (a === 'sback') this.show(Game.on ? 'set' : 'title');
    else if (a === 'slite') { Game.save(); this.set.gfx = 'auto'; this.save(); store.set('gfxat', { i: 0, cap: 0 }); location.reload(); }
    else { const r = this.shira(), t = ['ツナグ島　' + r.a, ...r.L.map(l => l[0] + '：' + l[1])].join('\n'); try { await navigator.clipboard.writeText(t); this.toast('文字を コピーした'); Au.play('ok'); } catch (e) { this.toast('コピー できなかった。画面を 写してください'); } }
  }
});
