// 海の荒れぐあい：10段階。ノルマ q・敵の数 n・敵の強さ p・特別な海 e を べつべつに 1〜10 で持つ（文字にすると "4,4,4,4"）
export const LV = ['べたなぎ', 'さざ波', 'おだやか', 'ふつう', '波あり', 'うねり', 'しけ', '大しけ', '大あらし', '海神の夜'];
const QT = [[6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [17, 23, 29], [19, 25, 31], [21, 26, 34], [23, 29, 37], [25, 31, 40], [27, 34, 44]];
const T = { // 1 … 10
  rate: [.65, .8, .9, 1, 1.1, 1.2, 1.3, 1.42, 1.55, 1.7], cap: [10, 14, 18, 22, 25, 28, 30, 34, 37, 40], big: [4, 5, 5, 6, 6, 6, 7, 8, 9, 10], call: [3, 4, 4, 5, 5, 6, 6, 6, 7, 8],
  hp: [.75, .85, .93, 1, 1.04, 1.08, 1.12, 1.2, 1.3, 1.4], dmg: [.35, .5, .65, .8, .9, 1, 1.1, 1.25, 1.4, 1.6], self: [7, 9, 12, 16, 19, 22, 24, 28, 32, 40], wait: [1, 2, 2, 3, 3, 4, 4, 4, 5, 6], gun: [.024, .020, .018, .017, .017, .016, .016, .016, .015, .015], rope: [1, 1, 1, 1, 1, 1, 0, 0, 0, 0],
};
export const SEA = [[0, 0], [0, .12], [0, .2], [0, .3], [0, .42], [.15, .5], [.3, .6], [.5, .75], [.7, .9], [1, 1]]; // 1回目／2・3回目に 特別な海が 来る割合
const SK = [.6, .7, .85, 1, 1.08, 1.16, 1.25, 1.3, 1.35, 1.4]; export const COMP = [.45, .38, .32, .29, .26, .26, .25, .31, .34, .40];
export const mix = v => { const a = (Array.isArray(v) ? v : String(v ?? 4).split(',')).map(x => Math.min(10, Math.max(1, Math.round(+x) || 4))); return [0, 1, 2, 3].map(i => a[i] ?? a[0]); };
export const lvOf = v => { const a = mix(v); return Math.min(a[0], a[1], a[2]); }; // 記録に のこる段（ノルマ・数・強さの いちばん低い段）
export const even = v => mix(v).every((x, i, a) => x === a[0]);
export function mkD(v) { const [q, n, p, e] = mix(v), m = Math.round((q + n + p) / 3) - 1, P = p - 1, N = n - 1; return { v: [q, n, p, e], q: QT[q - 1], rate: T.rate[N], cap: T.cap[N], big: T.big[N], call: T.call[N], hp: T.hp[P], dmg: T.dmg[P], self: T.self[P], wait: T.wait[P], gun: T.gun[P], rope: T.rope[P], sea: SEA[e - 1], skill: SK[m], com: COMP[m], m }; }
export const ROW = [['ノルマ', v => QT[v - 1].join('・') + 'こ'], ['敵の数', v => `ふつうの ${Math.round(T.cap[v - 1] / T.cap[3] * 100)}％`], ['敵の強さ', v => `体力 ${Math.round(T.hp[v - 1] * 100)}％・痛さ ${Math.round(T.dmg[v - 1] / T.dmg[3] * 100)}％`], ['特別な海', v => v === 1 ? '来ない' : v === 10 ? '毎回 来る' : `${v < 6 ? '2・3回目に ' : ''}${Math.round(SEA[v - 1][1] * 100)}％`]];
