// 道具の 配り方。出港ごとに 4つの道具が 決まり、1回ごとに 4人へ 1つずつ 配られる。同じ人に 同じ道具は（ひとまわりするまで）来ない。
// たねの数字だけで 決まるので、オンラインでも 通信は いらない。？の出港では 毎回 ぜんぶの中から くじびき
// 0 ポンプ銃 1 ローラー 2 モリ撃ち 3 桶 4 どん筒 5 手まわし銃 6 石弓 7 デッキブラシ
// 8 長筒 9 放水ホース 10 くさり錨 11 二丁ポンプ
export const NW = 12, NEAR = [1, 7], FAR = [2, 5, 6, 8];
// 必殺は 出港ごとに 11から 4つ、4人に 1つずつ。その出港の間は かわらない（道具が かわっても そのまま）。1人 SPX 回まで、はじめから つかえる（夜通しは 4回ごとに もどる）
// 0 ボムあらし 1 なみおとし 2 大モリ光 3 大渦 4 三本のろし 5 守り灯 6 はやて突き 7 大漁の鈴 8 墨の雨 9 大玉 10 夕凪
export const NS = 11, SPX = 2, sk = s => s.sk;
const rng = a => k => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % k; };
const sh = (L, r) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = r(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const mix = (s, n) => Math.imul((s | 0) + n * 7919 + 1, 2654435761) ^ 0x3c6e;
export const mystery = s => rng(mix(s, 99))(6) === 0;
// g=何組めか（夜通しは 4回ごとに 道具が 総入れかえ）。近くの道具と 遠くの道具が かならず 1つずつ 入る
export function setOf(s, g = 0) { const r = rng(mix(s, g)); for (;;) { const S = sh([...Array(NW).keys()], r).slice(0, 4); if (S.some(x => NEAR.includes(x)) && S.some(x => FAR.includes(x))) return S; } }
export const spOf = s => { const r = rng(mix(s, 900)); return sh([...Array(NS).keys()], r).slice(0, 4); };
// 自分で えらんだ道具を 入れる。ほかの人と かぶったら とりかえっこ
export const own = (L, i, w) => { if (!(w >= 0) || L[i] === w) return L; L = [...L]; const j = L.indexOf(w); if (j >= 0) L[j] = L[i]; L[i] = w; return L; };
export function dealt(s, w) {
  const g = w >> 2, r = rng(mix(s, 500 + g)), p = sh([0, 1, 2, 3], r), o = sh([0, 1, 2, 3], r); let S = setOf(s, g), k = 4;
  if (mystery(s)) { S = sh([...Array(NW).keys()], r); k = 8; if (w & 1) return p.map(i => S[4 + (i + o[w & 3]) % 4]); return p.map(i => S[(i + o[w & 3]) % 4]); }
  return p.map(i => S[(i + o[w & 3]) % k]);
}
