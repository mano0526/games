// きょうの海：日づけだけで 決まる（通信は いらない）。s=場所 m=回ごとの 特別な海 w=回ごとの 自分の道具
// 3回目は ぬしが 出るので 大潮(6)と 大ガニ(8)は 来ない
export function dayPlan(now = new Date()) {
  const y = now.getFullYear(), mo = now.getMonth() + 1, d = now.getDate(), n = Math.round(Date.UTC(y, mo - 1, d) / 864e5); let a = Math.imul(n, 2654435761) ^ 0x5a17;
  const r = k => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % k; }, sh = L => { for (let i = L.length - 1; i > 0; i--) { const j = r(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const m = sh(n >= 20815 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 3); if (r(2)) m[0] = 0; const b = q => q === 6 || q === 8; if (b(m[2])) { const i = b(m[1]) ? 0 : 1; [m[i], m[2]] = [m[2], m[i]]; if (b(m[2])) m[2] = 7; } const w = sh(n >= 20815 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, 3); return { d: `${y}-${mo}-${d}`, t: `${mo}月${d}日`, s: n >= 20815 ? n % 5 : n % 3, q: n, m, w, b: r(3) === 0 ? 1 : 0 };
}
