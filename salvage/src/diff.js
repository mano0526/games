// 海の荒れぐあい：10段階。ノルマ q・敵の数 n・敵の強さ p・特別な海 e を べつべつに 1〜10 で持つ（文字にすると "4,4,4,4"）
export const LV = ['べたなぎ', 'さざ波', 'おだやか', 'ふつう', '波あり', 'うねり', 'しけ', '大しけ', '大あらし', '海神の夜', '激ムズ'];
const QT = [[6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [17, 23, 29], [19, 25, 31], [21, 26, 34], [23, 29, 37], [25, 31, 40], [27, 34, 44], [28, 36, 46]];
const T = { // 1 … 10
  rate: [.65, .8, .9, 1, 1.1, 1.2, 1.3, 1.42, 1.55, 1.7, 1.45 /* 激ムズは 2ひき組で 来るので 間隔は ひろく。せまいと 大物が 11ぴき たまって 立て直せなかった */], cap: [10, 14, 18, 22, 25, 28, 30, 34, 37, 40, 35], big: [4, 5, 5, 6, 6, 6, 7, 8, 9, 10, 8], call: [3, 4, 4, 5, 5, 6, 6, 6, 7, 8, 8],
  hp: [.75, .85, .93, 1, 1.04, 1.08, 1.12, 1.2, 1.3, 1.4, 1.45], dmg: [.35, .5, .65, .8, .9, 1, 1.1, 1.2, 1.25, 1.3, 1.3], self: [7, 9, 12, 16, 19, 22, 24, 28, 32, 40, 44], wait: [1, 2, 2, 3, 3, 4, 4, 4, 5, 6, 6], gun: [.024, .020, .018, .017, .017, .016, .016, .016, .015, .015, .015], rope: [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0],
  act: [.9, .94, .97, 1, 1.02, 1.04, 1.06, 1.09, 1.12, 1.15, 1.19], // 大物と 雑魚の 速さ（歩き・ための短さ・次の攻撃まで。ぬしは 半分だけ）
  ex: [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2], // 9段から 手が ふえる（突進 2回・トビの弾・カマドの弾）
  fl: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3], ar: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1.1, 1.3], // トビの 浮き玉の数／はじける物と モグリの 広さ
};
export const SEA = [[0, 0], [0, .16], [0, .3], [.08, .42], [.12, .52], [.2, .58], [.32, .65], [.5, .75], [.7, .9], [1, 1], [1, 1]]; // 1回目／2・3回目に 特別な海が 来る割合
const SK = [.6, .7, .85, 1, 1.08, 1.16, 1.25, 1.3, 1.35, 1.4, 1.45]; export const COMP = [.45, .38, .32, .29, .26, .26, .25, .33, .41, .50, .59];
// 激ムズ（11段目）：10段を こえると 開く。大物が 2ひき組で 来て、特別な海は 毎回、ぬしも 必ず 来る。4つ とも 11の時だけ（こまかく 決める画面には 出さない）
export const TOP = 11;
export const mix = v => { const a = (Array.isArray(v) ? v : String(v ?? 4).split(',')).map(x => Math.min(TOP, Math.max(1, Math.round(+x) || 4))), r = [0, 1, 2, 3].map(i => a[i] ?? a[0]); return r.every(x => x === TOP) ? r : r.map(x => Math.min(10, x)); };
export const lvOf = v => { const a = mix(v); return Math.min(a[0], a[1], a[2]); }; // 記録に のこる段（ノルマ・数・強さの いちばん低い段）
export const even = v => mix(v).every((x, i, a) => x === a[0]);
// 荒れ ◯%：成功で 上がる 数字。ふつう 0〜300（22%で 1段、198%で 10段、300%は その少し先）→ 300%で 激ムズが 開き、激ムズも 0〜300%（0%＝11段、300%は ずっと きつい）。
// 5つ目の数として 持つ。激ムズは XZ（1000）を 足した数。段の あいだも なめらかに つなぐ
export const HZ = 300, XZ = 1000, isX = p => p >= XZ, pv = p => isX(p) ? p - XZ : p, HT_ = [0, 22, 44, 66, 88, 110, 132, 154, 176, 198, 300]; const hl = p => { let i = 9; while (i && p < HT_[i]) i--; return [i, (p - HT_[i]) / (HT_[i + 1] - HT_[i]) * (i === 9 ? .6 : 1)]; };
const ck = p => { p = Math.round(p); return isX(p) ? Math.min(XZ + HZ, p) : Math.min(HZ, Math.max(0, p)); };
export const pctOf = v => { const a = Array.isArray(v) ? v : String(v ?? '').split(','), p = Math.round(+a[4]); return a.length > 4 && p >= 0 ? ck(p) : null; };
export const hz = p => { p = ck(p); const l = isX(p) ? TOP : hl(p)[0] + 1; return [l, l, l, l, p]; };
export const pTx = p => (isX(p) ? '激ムズ ' : '') + pv(p) + '%';
export const lvN = v => { const p = pctOf(v), a = mix(v); return p !== null ? pTx(p) : even(a) ? a[0] > 10 ? '激ムズ' : String(a[0]) : '自分で'; };
// 1回の 出港で 動く数：成功は 低いほど 大きく 上がる（ノルマの 1.5倍 納めると ＋2）。失敗は 1回目 −6・2回目 −3・3回目 0。最高より 40 は 下がらない
export const hzUp = (p, more, ws = 1) => (isX(p) ? 8 : p < 88 ? 12 : p < 198 ? 8 : 5) + (more ? 2 : 0) + wsUp(ws), wsUp = ws => Math.min(6, Math.max(0, ws - 1)) * 3 /* 続けて 成功：2連で ＋3、3連で ＋6 … 7連から ＋18 */, HZK = 6 /* ぬしを しずめた */, hzDn = (p, w, ls = 1) => Math.max(isX(p) ? XZ : 0, p - (isX(p) ? [8, 6, 4][Math.min(2, w)] /* 激ムズは 下がり方を ゆるく（登りきれるように） */ : [15, 10, 5][Math.min(2, w)] + Math.min(4, Math.max(0, ls - 1)) * 3)) /* 続けて 失敗すると 早く 下がる＝合う荒れへ すぐ もどる */;
// 雑魚の 内わけ：om＝大きい雑魚（オモリ）の 割合、tn＝小さい雑魚だけの 群れの 割合。荒れるほど 大きい方へ
export function mkD(v) { const a = mkP(v), P = pctOf(v), u = P === null ? a.m / 10 * 1.15 : isX(P) ? 1.1 + .4 * pv(P) / HZ : P / HZ; a.om = .04 + .24 * u; a.tn = Math.max(.12, .58 - .34 * u); return a; }
function mkP(v) { const P = pctOf(v); if (P === null) return mkI(v); if (isX(P)) { const a = mkI([TOP, TOP, TOP, TOP]), g = pv(P) / HZ; a.q = a.q.map(x => Math.round(x * (1 + .22 * g))); a.cap = Math.round(a.cap + 3 * g); a.big += Math.round(g); a.hp *= 1 + .18 * g; a.dmg *= 1 + .1 * g; a.act *= 1 + .06 * g; a.ar *= 1 + .1 * g; a.com *= 1 + .18 * g; /* はじめ 体力1.45倍・痛さ1.3倍に していたら、自動の人で 150%すら 0/6 だった */ return a; } /* 激ムズの 中でも 0〜300%で きつくなる */ const [i, u] = hl(P), a = mkI([i + 1, i + 1, i + 1, i + 1]), b = mkI([i + 2, i + 2, i + 2, i + 2]), t = (k, R) => { const x = a[k] + (b[k] - a[k]) * u; return R ? Math.round(x) : x; }; for (const k of ['rate', 'hp', 'dmg', 'self', 'gun', 'act', 'ar', 'skill', 'com']) a[k] = t(k); for (const k of ['cap', 'big', 'call', 'wait']) a[k] = t(k, 1); a.q = a.q.map((x, j) => Math.round(x + (b.q[j] - x) * u)); a.sea = a.sea.map((x, j) => x + (b.sea[j] - x) * u); return a; }
function mkI(v) { const [q, n, p, e] = mix(v), m = Math.round((q + n + p) / 3) - 1, P = p - 1, N = n - 1; return { v: [q, n, p, e], q: QT[q - 1], rate: T.rate[N], cap: T.cap[N], big: T.big[N], call: T.call[N], hp: T.hp[P], dmg: T.dmg[P], self: T.self[P], wait: T.wait[P], gun: T.gun[P], rope: T.rope[P], act: T.act[P], ex: T.ex[P], fl: T.fl[P], ar: T.ar[P], sea: SEA[e - 1], skill: SK[m], com: COMP[m], m, tw: p === TOP ? 1 : 0 }; }
export const ROW = [['ノルマ', v => QT[v - 1].join('・') + 'こ'], ['敵の数', v => `ふつうの ${Math.round(T.cap[v - 1] / T.cap[3] * 100)}％`], ['敵の強さ', v => `体力 ${Math.round(T.hp[v - 1] * 100)}％・痛さ ${Math.round(T.dmg[v - 1] / T.dmg[3] * 100)}％・大物の 速さ ${Math.round(T.act[v - 1] * 100)}％${v > 8 ? '・攻撃が ふえる' : ''}`], ['特別な海', v => v === 1 ? '来ない' : v >= 10 ? '毎回 来る' : `${v < 6 ? '2・3回目に ' : ''}${Math.round(SEA[v - 1][1] * 100)}％ から`]];
