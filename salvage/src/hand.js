// 道具の 配り方。出港ごとに 4つの道具が 決まり、1回ごとに 4人へ 1つずつ 配られる。同じ人に 同じ道具は（ひとまわりするまで）来ない。
// たねの数字だけで 決まるので、オンラインでも 通信は いらない。？の出港では 毎回 8つから くじびき
// 0 ポンプ銃 1 ローラー 2 モリ撃ち 3 桶 4 どん筒 5 手まわし銃 6 石弓 7 デッキブラシ
export const NW = 8, NEAR = [1, 7], FAR = [2, 5, 6];
// 道具 → 必殺（0 ボムあらし・1 なみおとし・2 大モリ光・3 大渦）
export const SPW = [0, 1, 2, 3, 1, 0, 2, 3], sk = s => SPW[s.w];
const rng = a => k => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % k; };
const sh = (L, r) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = r(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const mix = (s, n) => Math.imul((s | 0) + n * 7919 + 1, 2654435761) ^ 0x3c6e;
export const mystery = s => rng(mix(s, 99))(6) === 0;
// g=何組めか（夜通しは 4回ごとに 道具が 総入れかえ）。近くの道具と 遠くの道具が かならず 1つずつ 入る
export function setOf(s, g = 0) { const r = rng(mix(s, g)); for (;;) { const S = sh([...Array(NW).keys()], r).slice(0, 4); if (S.some(x => NEAR.includes(x)) && S.some(x => FAR.includes(x))) return S; } }
export function dealt(s, w) {
  const g = w >> 2, r = rng(mix(s, 500 + g)), p = sh([0, 1, 2, 3], r), o = sh([0, 1, 2, 3], r); let S = setOf(s, g), k = 4;
  if (mystery(s)) { S = sh([...Array(NW).keys()], r); k = 8; if (w & 1) return p.map(i => S[4 + (i + o[w & 3]) % 4]); return p.map(i => S[(i + o[w & 3]) % 4]); }
  return p.map(i => S[(i + o[w & 3]) % k]);
}
