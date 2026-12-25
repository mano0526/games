// ===== 島の人と 話す 画面 =====
Object.assign(UI, {
  v_folk() {
    const i = Folk.cur, D = FOLK[i], d = Folk.done, q = Folk.rq(i), n = Folk.step(i), rw = o => Object.keys(o).map(k => `<span>${this.img('it', k)}${ITEMS[k].n} <b>+${o[k]}</b></span>`).join(''), dots = `<span class="fdt">${[0, 1, 2, 3].map(k => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</span>`; let B, act = '';
    if (d) { B = `<p class="fsay">「${d.q.y}」</p><div class="gr res dup">${rw(d.q.rw)}${d.fin ? `<span><i class="fdy" style="background:${D.dye[1]}"></i>${D.dye[0]}の 染め粉 <b>服の 色が 変わった</b></span><span>スキルポイント <b>+2</b></span>` : ''}</div>`; if (q) act = '<button class="f go" data-a="fonext">つぎの 頼みを きく</button>'; }
    else if (q) { const p = Folk.prog(q), ok = p[0] >= p[1]; B = `<p class="fsay">「${n ? '' : D.hi + ' '}${q.t}」</p><div class="frq ${ok ? 'ok' : ''}">${this.img(p[2], p[3])}<div><b>${p[4]}</b><div class="bar"><i style="width:${p[0] / p[1] * 100}%"></i></div></div><em>${p[0]} / ${p[1]}</em></div><p class="em">お礼</p><div class="gr res">${rw(q.rw)}${n === 3 ? `<span><i class="fdy" style="background:${D.dye[1]}"></i>${D.dye[0]}の 染め粉</span>` : ''}</div>`; act = ok ? `<button class="f go" data-a="fogive">${q.give ? 'わたす' : 'つたえる'}</button>` : ''; }
    else B = `<p class="fsay">「${D.end}」</p><p class="em">服の 色を そめる</p><div class="btns">${Folk.dyes().map(o => `<button class="f ${o.has ? '' : 'dis2'}" data-a="${o.has ? 'fodye:' + o.i : 'no:その 島の 人の 頼みを ぜんぶ きくと そめられる'}"><i class="fdy" style="background:${o.has ? o.d[1] : '#2a3334'}"></i>${o.has ? o.d[0] : '？'}</button>`).join('')}</div>`;
    return `<div class="box sm cvb"><h2>${D.n}<small class="fw">${D.w}</small>${dots}</h2>${B}<div class="btns">${act}<button class="f sub" data-a="close">またね</button></div></div>`;
  },
  folkAct(a, x) { if (a === 'fogive') Folk.give(); else if (a === 'fonext') { Folk.done = null; Au.play('folk', FOLK[Folk.cur].sc); this.redraw(); } else if (a === 'fodye') { Folk.wear(+x); Au.play('ok'); Game.save(); this.toast('服の 色を そめた'); } }
});
