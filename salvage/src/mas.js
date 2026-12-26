// 道具の 使いこなし：その道具を 持って 自分で たおした 大物の数で、金具が 銅→銀→金に かわる（強さは 同じ）。REC.m={道具:数}
export const MAT = [5, 20, 60], MAN = ['', '銅', '銀', '金'], mal = n => MAT.reduce((a, x) => a + (n >= x ? 1 : 0), 0), man = (R, w) => (R.m || {})[w] || 0;
export const mct = (R, l) => { let k = 0; for (const w in R.m || {}) if (mal(R.m[w]) >= l) k++; return k; }; // l段 いじょうの 道具の数
export const mnx = n => { const l = mal(n), a = l ? MAT[l - 1] : 0; return l > 2 ? { l, k: 1, t: '使いこなした' } : { l, k: (n - a) / (MAT[l] - a), t: `${MAN[l + 1]}まで ${MAT[l] - n}` }; };
