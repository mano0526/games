// 道具の 配り方。1回ごとに 4つの道具が 新しく 決まり、4人へ 1つずつ 配られる（2026-12-26 ユーザー要望。前は 出港ごとに 同じ4つを まわしていた）。
// たねの数字だけで 決まるので、オンラインでも 通信は いらない。たねが 偶数＝「くじ」の出港：1回ごとに 1人ずつ 全部の中から 引く（仲間と かぶることも ある）。まれに 特注品（spec）
// 0 ポンプ銃 1 ローラー 2 モリ撃ち 3 桶 4 どん筒 5 手まわし銃 6 石弓 7 デッキブラシ
// 8 長筒 9 放水ホース 10 くさり錨 11 二丁ポンプ 12 大出刃 13 番傘
export const NW = 14, NEAR = [1, 7, 12, 13], FAR = [2, 5, 6, 8];
// 必殺は 出港ごとに 11から 4つ、4人に 1つずつ。その出港の間は かわらない（道具が かわっても そのまま）。1人 SPX 回まで、はじめから つかえる（夜通しは 4回ごとに もどる）
// 0 ボムあらし 1 なみおとし 2 大モリ光 3 大渦 4 三本のろし 5 守り灯 6 はやて突き 7 大漁の鈴 8 墨の雨 9 大玉 10 夕凪
export const NS = 11, SPX = 2, sk = s => s.sk;
const rng = a => k => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % k; };
const sh = (L, r) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = r(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const mix = (s, n) => Math.imul((s | 0) + n * 7919 + 1, 2654435761) ^ 0x3c6e;
export const mystery = s => !!s && !(s & 1);
// 特注品：くじの出港だけ、1人1回ごとに 1/14。もとの道具 SPB の どれかを つぶして 作りかえた物（形も 使い方も べつ。強いが くせが ある）
export const SPB = [4, 3, 6, 2];
export const spec = (s, w) => { if (!mystery(s) && !qw(s, w)) return [0, 0, 0, 0]; const r = rng(mix(s, 1300 + w)); return [0, 1, 2, 3].map(() => r(14) === 0 ? 1 : 0); };
// おまかせ（たねが 奇数）：1回ごとに 4つとも 入れかわる（前の回の 物は 来ない）。近くの道具と 遠くの道具が かならず 1つずつ 入る。たまに（8回に1回）4つとも「？」＝全部の中から くじ・特注品も 出る
export const qw = (s, w) => !!s && !mystery(s) && rng(mix(s, 1700 + w))(8) === 0;
export const spOf = s => { const r = rng(mix(s, 900)); return sh([...Array(NS).keys()], r).slice(0, 4); };
// 自分で えらんだ道具を 入れる。ほかの人と かぶったら とりかえっこ
export const own = (L, i, w) => { if (!(w >= 0) || L[i] === w) return L; L = [...L]; const j = L.indexOf(w); if (j >= 0) L[j] = L[i]; L[i] = w; return L; };
// 4人ぶんの 道具。hw＝自分が その回に 持つ物（-1 は くじ）。くじの物と かぶったら とりかえっこ
export const deal4 = (s, w, i, hw) => own(dealt(s, w), i, hw ? hw[w & 3] ?? -1 : -1);
// 必殺 4つ。hs[0]＝自分、[1..3]＝となりの 仲間から 順に
export function sp4(s, i, hs) { let q = spOf(s); const h = Array.isArray(hs) ? hs : [hs ?? -1]; for (const k of [1, 2, 3, 0]) if (h[k] >= 0) q = own(q, (i + k) % 4, h[k]); return q; }
const DM = new Map(); // 前の2回も 見るので おぼえておく（夜通しで 計算が ふくらまないように）
export function dealt(s, w) { const k = s + ',' + w; let v = DM.get(k); if (!v) { if (DM.size > 4000) DM.clear(); DM.set(k, v = deal_(s, w)); } return [...v]; }
function deal_(s, w) {
  if (mystery(s)) { const z = spec(s, w), zr = rng(mix(s, 1500 + w)), q = rng(mix(s, 700)); let L = [-1, -1, -1, -1]; for (let u = 0; u <= w; u++) L = L.map(b => { let v = q(NW - 1); if (b >= 0 && v >= b) v++; return v; }); return L.map((v, i) => { const u = zr(SPB.length); return z[i] ? SPB[u] : v; }); }
  const pv = w > 0 ? dealt(s, w - 1) : [], p2 = w > 1 ? dealt(s, w - 2) : []; if (qw(s, w)) { const z = spec(s, w), q = rng(mix(s, 1900 + w)); return [0, 1, 2, 3].map(i => { if (z[i]) return SPB[q(SPB.length)]; let v; do v = q(NW); while (v === pv[i]); return v; }); }
  const r = rng(mix(s, 500 + w)); for (let t = 0; ; t++) { const S = sh([...Array(NW).keys()], r).slice(0, 4); if (!(t < 300 ? S.some((x, i) => pv.includes(x) || x === p2[i]) : S.some((x, i) => x === pv[i])) && S.some(x => NEAR.includes(x)) && S.some(x => FAR.includes(x))) return S; }
}
