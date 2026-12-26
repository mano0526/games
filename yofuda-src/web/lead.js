// 首位の 重み：先に 大勝ちした人が、あとは 降りるだけで 1位に なるのを ふせぐ
// ポーカー3つ＝首位の人は 局の はじめに 手もちの 一部を 山へ 足す（だれが 取っても よい）／賭ける 遊び＝首位の人の いちばん 少ない 賭けが 上がる
export const LEAD={poker:.05,hold:.02,ind:.05,chin:.15,bj:.20,roul:.05,kb:.05},OVER=1.2;
// 首位＝ただ 1人 いちばん 多く、はじめの 1.2倍を こえている
export const top=(P,i)=>P[i].chips>P[i].start*OVER&&P.every((q,j)=>j===i||q.chips<P[i].chips);
export const topOf=P=>P.findIndex((p,i)=>top(P,i));
// unit の きざみで いくらか
export const fee=(g,i,unit)=>g.o.lead===0||!top(g.P,i)?0:Math.max(unit,Math.round(g.P[i].chips*(g.o.lk??LEAD[g.k])/unit)*unit);
