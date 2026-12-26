// 道具の 配り方。出港ごとに 4つの道具が 決まり、1回ごとに 4人へ 1つずつ 配られる。同じ人に 同じ道具は（ひとまわりするまで）来ない。
// たねの数字だけで 決まるので、オンラインでも 通信は いらない。たねが 偶数＝「くじ」の出港：1回ごとに 1人ずつ 全部の中から 引く（仲間と かぶることも ある）。まれに 特注品（spec）
// 0 ポンプ銃 1 ローラー 2 モリ撃ち 3 桶 4 どん筒 5 手まわし銃 6 石弓 7 デッキブラシ
// 8 長筒 9 放水ホース 10 くさり錨 11 二丁ポンプ 12 大出刃 13 番傘
export const NW = 14, NEAR = [1, 7, 12], FAR = [2, 5, 6, 8];
// 必殺は 出港ごとに 11から 4つ、4人に 1つずつ。その出港の間は かわらない（道具が かわっても そのまま）。1人 SPX 回まで、はじめから つかえる（夜通しは 4回ごとに もどる）
// 0 ボムあらし 1 なみおとし 2 大モリ光 3 大渦 4 三本のろし 5 守り灯 6 はやて突き 7 大漁の鈴 8 墨の雨 9 大玉 10 夕凪
export const NS = 11, SPX = 2, sk = s => s.sk;
const rng = a => k => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % k; };
const sh = (L, r) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = r(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const mix = (s, n) => Math.imul((s | 0) + n * 7919 + 1, 2654435761) ^ 0x3c6e;
export const mystery = s => !!s && !(s & 1);
// 特注品：くじの出港だけ、1人1回ごとに 1/14。もとの道具 SPB の どれかを つぶして 作りかえた物（形も 使い方も べつ。強いが くせが ある）
export const SPB = [4, 3, 6, 2];
export const spec = (s, w) => { if (!mystery(s)) return [0, 0, 0, 0]; const r = rng(mix(s, 1300 + w)); return [0, 1, 2, 3].map(() => r(14) === 0 ? 1 : 0); };
// g=何組めか（夜通しは 4回ごとに 道具が 総入れかえ）。近くの道具と 遠くの道具が かならず 1つずつ 入る
export function setOf(s, g = 0) { const r = rng(mix(s, g)); for (;;) { const S = sh([...Array(NW).keys()], r).slice(0, 4); if (S.some(x => NEAR.includes(x)) && S.some(x => FAR.includes(x))) return S; } }
export const spOf = s => { const r = rng(mix(s, 900)); return sh([...Array(NS).keys()], r).slice(0, 4); };
// 自分で えらんだ道具を 入れる。ほかの人と かぶったら とりかえっこ
export const own = (L, i, w) => { if (!(w >= 0) || L[i] === w) return L; L = [...L]; const j = L.indexOf(w); if (j >= 0) L[j] = L[i]; L[i] = w; return L; };
// 出港の 4つ：L4＝自分が 1〜4回目に 持つ順の 4つ。hw（自分で きめた物。-1 は くじ）を 入れ、くじの物と かぶったら とりかえっこ
export function four(s, i, hw, g = 0) { const B = [0, 1, 2, 3].map(w => dealt(s, g * 4 + w)[i]), F = B.map((b, w) => hw && hw[w] >= 0 ? hw[w] : -1), R = B.filter(b => !F.includes(b)), O = F.map((v, w) => v >= 0 ? v : F.includes(B[w]) ? -1 : B[w]); const L = R.filter(b => !O.includes(b)); return O.map(v => v >= 0 ? v : L.length ? L.shift() : B[0]); }
// 4人ぶんの 道具（自分で きめた 4つを みんなで まわす）。同じ物を 何度も えらんだ時、仲間は もとの くじの物を 持つ
export function deal4(s, w, i, hw) { const L = dealt(s, w); if (!hw || !hw.some(v => v >= 0)) return L; if (mystery(s)) return own(L, i, hw[w & 3] ?? -1); const g = w >> 2, B = [0, 1, 2, 3].map(q => dealt(s, g * 4 + q)[i]), F = four(s, i, hw, g), one = F.every((v, k) => F.indexOf(v) === k); return own(one ? L.map(t => F[B.indexOf(t)] ?? t) : L, i, F[w & 3]); }
// 必殺 4つ。hs[0]＝自分、[1..3]＝となりの 仲間から 順に
export function sp4(s, i, hs) { let q = spOf(s); const h = Array.isArray(hs) ? hs : [hs ?? -1]; for (const k of [1, 2, 3, 0]) if (h[k] >= 0) q = own(q, (i + k) % 4, h[k]); return q; }
export function dealt(s, w) {
  const g = w >> 2, r = rng(mix(s, 500 + g)), p = sh([0, 1, 2, 3], r), o = sh([0, 1, 2, 3], r); const S = setOf(s, g), k = 4;
  if (mystery(s)) { const z = spec(s, w), zr = rng(mix(s, 1500 + w)), q = rng(mix(s, 700)); let L = [-1, -1, -1, -1]; for (let u = 0; u <= w; u++) L = L.map(b => { let v = q(NW - 1); if (b >= 0 && v >= b) v++; return v; }); return L.map((v, i) => { const u = zr(SPB.length); return z[i] ? SPB[u] : v; }); }
  return p.map(i => S[(i + o[w & 3]) % k]);
}
