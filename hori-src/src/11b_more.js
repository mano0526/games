// 置き物の 絵に かさねる物
const XD = {
  warp(o, x, y) { const f = SPR['fl_i' + ((S.tick >> 3) + o.x) % 3], w = Math.sin(S.tick * .05 + o.x) * 1.5; R.glow(x + 16, y + 6, 54 + w * 3, 90, 170, 255, .55); R.r(f, x + 16, y + 14, 7, 17, 0, 1.5, 1.4, WHITE, EMI); if (S.tick % 9 === 0) FX.fire(x + 16 + rnd(-6, 6), y + 4, [140, 210, 255]); },
};
// ===== 快適さ：近くの箱へ まとめて しまう =====
const FLY = [];
function stashAll() {
  if (P.dead) return; const ch = UI.nearChests(); if (!ch.length) { sfx('no'); toast('近くに 自分の 箱が ない（宝箱を 置いて 物を 入れておくと、同じ物を まとめて しまえる）'); return; }
  let n = 0, kinds = 0; for (let i = 10; i < 40; i++) { const s = P.inv[i]; if (!s) continue; const n0 = s.n; let to = null; for (const c of ch) { if (!s.n || !c.inv.some(q => q && q.k === s.k)) continue; for (const q of c.inv) if (s.n && q && q.k === s.k && q.n < I[s.k].max) { const m = Math.min(s.n, I[s.k].max - q.n); q.n += m; s.n -= m; to = c; } while (s.n) { const j = c.inv.indexOf(null); if (j < 0) break; c.inv[j] = { k: s.k, n: s.n }; s.n = 0; to = c; } } if (to) { n += n0 - s.n; for (let q = 0; q < 3; q++) FLY.push({ k: s.k, x: P.x + 10, y: P.y + 16, o: to, t: -kinds * 4 - q * 3 }); kinds++; if (!s.n) P.inv[i] = null; } }
  if (n) { sfx('chest'); toast(kinds + '種類・' + n + 'こを 箱へ しまった'); } else { sfx('no'); toast('箱の 中に 同じ物が ない（1つ 入れておくと、つぎから まとめて しまえる）'); } UI.grab = null; UI.dirty = true; }
function stepFly() { for (let i = FLY.length - 1; i >= 0; i--) { const f = FLY[i]; if (++f.t >= 26) { FLY.splice(i, 1); if (f.me) { sfx('pickup'); FX.spark(P.x + 10, P.y + 16, 6); continue; } f.o._sh = 8; sfx('pickup', f.o.x * 16, f.o.y * 16, .5, 1.3); FX.spark(f.o.x * 16 + 16, f.o.y * 16 + 10, 3); } } }
function drawFly() { for (const f of FLY) { if (f.t < 0) continue; const t = smooth(f.t / 26), s = SPR['i_' + f.k] || SPR[f.k]; if (!s) continue; const x = lerp(f.x, f.me ? P.x + 10 : f.o.x * 16 + 16, t), y = lerp(f.y, f.me ? P.y + 16 : f.o.y * 16 + 14, t) - Math.sin(t * PI) * 46, z = (f.big ? 26 : 15) / Math.max(s.w, s.h) * (1.2 - t * .4); R.r(s, x, y, s.w / 2, s.h / 2, t * 5, z, z, WHITE, mis(.5)); } }
// ===== みちしるべ灯：灯から 灯へ わたる =====
const warps = () => [{ n: '大灯籠', x: S.spawn[0], y: S.spawn[1], k: 'altar' }, ...[...S.objs].filter(o => o.k === 'beacon' && !o.off || o.k === 'warp' && (!o.nat || S.flags.moon)).sort((a, b) => a.x - b.x).map(o => ({ n: o.k === 'beacon' ? 'くずれた灯台' : o.nat ? '月の島' : 'みちしるべ灯', x: o.x + 1, y: o.y + 2, o }))].map(w => { const x = clamp(w.x, 0, WW - 1), d = w.y - S.surf[x]; w.p = BN[S.bio[x]] + (d > 8 ? '・地下 ' + d + 'm' : d < -30 ? '・空' : ''); return w; });
function warpTo(w) { if (G.boss) { sfx('no'); toast('たたかいの さいちゅうは わたれない'); return; } UI.close(); sfx('flame'); for (let i = 0; i < 30; i++) FX.fire(P.x + rnd(20), P.y + rnd(42), [140, 210, 255]); G.fade(() => { P.x = w.x * 16 - 2; P.y = w.y * 16 - 26; P.vx = P.vy = 0; P.hook = null; unstick(); P.px = P.x; P.py = P.y; P.fallY = P.y; G.snapCam = 1; G.snapBG = 1; G.refS = 1; P.inv2 = 60; for (let i = 0; i < 30; i++) FX.fire(P.x + rnd(20), P.y + rnd(42), [140, 210, 255]); FX.ring(P.x + 10, P.y + 20, 8, [150, 215, 255]); }); }
// 1コマごとの 足した分
function stepMore() { stepFly(); stepFish(); stepTown(); stepAch(); stepCard(); stepWorld(); stepTower(); stepFarm(); stepPets(); stepRaid(); stepUnder(); stepSea(); stepWild(); stepMori(); stepIwa(); stepWisp(); }
function drawMore(al) { if (G.demo) return; drawFishing(al); drawFly(); drawMeteor(al); drawTower(al); drawPet(al); drawUnder(); drawWild(al); drawForest(); }
