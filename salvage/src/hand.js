// 道具の 配り方。出港ごとに 4つ 決まり、1回ごとに 4人へ 1つずつ 来る。どの順で 来るかは ひみつ（2026-12-26 ユーザー要望。1回ごとに 4つとも 入れかえたのは 取りちがえだった）。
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
// ふつう（たねが 奇数）：近くの道具と 遠くの道具が かならず 1つずつ 入る。8回の 出港に 1回は 4つとも「？」＝全部の中から くじ・特注品も 出る
export const qw = (s, w) => !!s && !mystery(s) && rng(mix(s, 1700 + (w >> 2)))(8) === 0;
// その出港の 必殺4つ（ならべて 見せる順）と、だれが どれを 持つか（ひみつ）
const SS = s => { const r = rng(mix(s, 900)); return sh([...Array(NS).keys()], r).slice(0, 4); }, PM = (s, n) => sh([0, 1, 2, 3], rng(mix(s, n)));
// 自分で えらんだ道具を 入れる。ほかの人と かぶったら とりかえっこ
export const own = (L, i, w) => { if (!(w >= 0) || L[i] === w) return L; L = [...L]; const j = L.indexOf(w); if (j >= 0) L[j] = L[i]; L[i] = w; return L; };
// 出港の 道具4つ。b＝何組めか（夜通しは 4回ごとに つぎの組）。cs＝自分で きめた物（枠ごと。-1 は くじ）
const CB = new Map(); const base = (s, b) => { const k = s + ',' + b; let v = CB.get(k); if (!v) { if (CB.size > 2000) CB.clear(); CB.set(k, v = base_(s, b)); } return [...v]; };
function base_(s, b) { const pv = b > 0 ? base(s, b - 1) : [], r = rng(mix(s, 500 + b * 4)); for (let t = 0; ; t++) { const S = sh([...Array(NW).keys()], r).slice(0, 4); if ((t > 300 || !S.some(x => pv.includes(x))) && S.some(x => NEAR.includes(x)) && S.some(x => FAR.includes(x))) return S; } }
const over = (L, cs) => { for (let k = 0; k < 4; k++) if (cs && cs[k] >= 0) L = own(L, k, cs[k]); return L; };
export const set4 = (s, b, cs) => over(base(s, b), cs), sps = (s, cs) => over(SS(s), cs);
// 4人へ：4回で 4つとも 1度ずつ 持つ。だれに いつ どれが 来るかは たねだけが 知っている
export function deal4(s, w, cs) { if (mystery(s) || qw(s, w)) return lot(s, w); const b = w >> 2, L = set4(s, b, cs), p = PM(s, 600 + b * 2), q = PM(s, 601 + b * 2); return [0, 1, 2, 3].map(i => L[(p[i] + q[w & 3]) % 4]); }
export const dealt = (s, w) => deal4(s, w);
export function sp4(s, cs) { const L = sps(s, cs), p = PM(s, 950); return [0, 1, 2, 3].map(i => L[p[i]]); }
export const spOf = s => sp4(s);
// くじ：1人ずつ 14こから。同じ人に 続けて 同じ物は 来ない。まれに 特注品
function lot(s, w) { const z = spec(s, w), zr = rng(mix(s, 1500 + w)), q = rng(mix(s, 700)); let L = [-1, -1, -1, -1]; for (let u = 0; u <= w; u++) L = L.map(b => { let v = q(b >= 0 ? NW - 1 : NW); if (b >= 0 && v >= b) v++; return v; }); return L.map((v, i) => { const u = zr(SPB.length); return z[i] ? SPB[u] : v; }); }
// 新しい たね：さいきん 5回の 自分の 必殺は 出ない・前の出港の 4つと かぶるのは 1つまで・前の さいごの 道具からは 始まらない（くじの まま、続けて 同じ物だけ さける）。h＝前の出港の たね（新しい順）、c＝自分の 番号、md＝1 なら「ランダム」
export function fresh(h = [], c = 0, md = 0) { const ps = h.slice(0, 5).map(s => sp4(s)[c]), p = h[0], P4 = p && !mystery(p) ? set4(p, 0) : [], l = p ? dealt(p, 2)[c] : -1; let s; for (let t = 0; t < 200; t++) { s = (Math.random() * 1e9 | 0) * 2 + (md ? 2 : 1); if (!ps.includes(sp4(s)[c]) && dealt(s, 0)[c] !== l && (md || set4(s, 0).filter(x => P4.includes(x)).length < 2)) break; } return s; }
