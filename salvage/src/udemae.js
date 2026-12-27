// 腕だめし：自分で きつい条件を えらぶ めあて（強さは かわらない。REC.u={番号:1}）。ならび順は 変えない（保存の 番号）
// x：ok＝1回目から 3回 こえた／d 段（夜通しは 0）／s 自分の点／a 4人の点／t 合計／q ノルマの 合計／c 自分の 数（sp 必殺 bm ボム nr かわした mx 必殺1回の数）／bs ぬしを しずめた／R 記録
const n7 = R => new Set(Object.keys(R.clear).filter(k => R.clear[k] > 0 && k[0] === 'L' && +k.slice(1).split('_')[0] >= 7).map(k => k.split('_')[1])).size;
export const UDE = [
  ['かわし名人', '1回の 出港で 大きな攻撃を 6回 かわす', x => x.c.nr >= 6], ['ひと網', '必殺 1回で 15ひき たおす', x => x.c.mx >= 15], ['大物とり', '1回の 出港で 自分が 大物を 25ひき', x => x.s.b >= 25], ['炉の あるじ', '1回の 出港で 自分が 45こ 納める', x => x.s.d >= 45], ['助け舟', '1回の 出港で 仲間を 5回 助ける', x => x.s.r >= 5],
  ['必殺いらず', '4段から上を 必殺なしで', x => x.ok && x.d >= 4 && !x.c.sp], ['ボムいらず', '4段から上を ボムなしで', x => x.ok && x.d >= 4 && !x.c.bm], ['着のみ着のまま', '5段から上を 必殺も ボムも なしで', x => x.ok && x.d >= 5 && !x.c.sp && !x.c.bm], ['四人 そろって', '4段から上を だれも 倒れずに', x => x.ok && x.d >= 4 && x.a.every(s => !s.dn)], ['大漁', '5段から上で ノルマの 2倍 納める', x => x.ok && x.d >= 5 && x.t >= x.q * 2],
  ['ひとしずくも', '7段から上を 1度も 倒れずに', x => x.ok && x.d >= 7 && !x.s.dn], ['三つの 荒海', '3つの場所の 7段を ぜんぶ こえる', x => n7(x.R) >= 3], ['荒海の ぬし', '7段から上で ぬしを しずめる', x => x.d >= 7 && x.bs], ['夜明け', '夜通しで 9回 のりきる', x => Math.max(0, ...Object.keys(x.R.best).filter(k => /^M?N\d$/.test(k)).map(k => x.R.best[k])) >= 9], ['海の 申し子', '激ムズを 1度も 倒れずに', x => x.ok && x.d >= 11 && !x.s.dn]];
// いまの 途中：[番号, いま, めあて]。まだ できていなくて、この出港で まだ のぞみが ある物だけ、近い順に 3つ（中断の画面に 出す）
const PG = [x => [x.c.nr, 6], x => [x.c.mx, 15], x => [x.s.b, 25], x => [x.s.d, 45], x => [x.s.r, 5], x => x.f && x.d >= 4 && !x.c.sp, x => x.f && x.d >= 4 && !x.c.bm, x => x.f && x.d >= 5 && !x.c.sp && !x.c.bm, x => x.f && x.d >= 4 && x.a.every(s => !s.dn), x => x.f && x.d >= 5 && x.q > 0 && [x.t, x.q * 2], x => x.f && x.d >= 7 && !x.s.dn, 0, 0, x => !x.d && x.w > 0 && [x.w, 9], x => x.f && x.d >= 11 && !x.s.dn];
export const udg = (R, x) => PG.map((f, i) => { if (!f || (R.u || {})[i]) return 0; const v = f(x); return v === true ? [i, 0, 0, .55] : v && v[0] > 0 && v[0] < v[1] ? [i, v[0], v[1], v[0] / v[1]] : 0; }).filter(Boolean).sort((a, b) => b[3] - a[3]).slice(0, 3);
// 夜明け：夜通しの 9回目・19回目…を こえた 数。場所ごとに 見た 夜明け（1人・みんな どちらでも）
export const DWN = 100, dwn = n => Math.floor(((n | 0) + 1) / 10), dwp = (R, j) => Math.max(dwn(R.best['N' + j]), dwn(R.best['MN' + j]));
export const udn = R => Object.keys(R.u || {}).length;
// 新しく できた物の 番号
export function ude(R, x) { const o = []; UDE.forEach((q, i) => { if (!(R.u || {})[i] && q[2]({ ...x, R })) { R.u = { ...(R.u || {}), [i]: 1 }; o.push(i); } }); return o; }
