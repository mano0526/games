// ===== 10o_michi.js : みちしるべの石（石から石へ 飛ぶ） =====
// 自分の足で行って さわった石だけが 行き先になる（player.michi＝[{x, y, z, d 世界, n 名前}]）。石の前でしか 使えず、遠いほど おなかが へる。敵が近いと 使えない（にげ道には しない）
// 名前は 看板と同じ入れ物 {t:'sign', s}。だから 保存も みんなの世界も、近づくと 名前が 出るのも 今までのしくみのまま
const MICHI_MAX = 24;
const MICHI = {
  at: null,
  load(a) { return Array.isArray(a) ? a.filter(p => p && Math.abs(+p.x) < 3e7 && Math.abs(+p.z) < 3e7 && +p.y >= 0 && +p.y < CH).slice(0, MICHI_MAX).map(p => ({ x: Math.floor(+p.x), y: Math.floor(+p.y), z: Math.floor(+p.z), d: p.d | 0, n: String(p.n || '').slice(0, 14) || 'みちしるべ' })) : []; },
  name0(x, z) { const w = game.world; return w.dim ? DIM_NAMES[w.dim] : BIOME_NAMES[w.biomeAt(x, z)] || 'みちしるべ'; },
  find(x, y, z) { const d = game.world.dim; return player.michi.find(p => p.x === x && p.y === y && p.z === z && p.d === d); },
  cost(p) { return player.mode === 1 ? 0 : clamp(Math.ceil(Math.hypot(p.x - player.x, p.z - player.z) / 150), 1, 10); },
  // さわった石を おぼえる。名前も いまの物に
  learn(x, y, z) {
    const w = game.world, e = w.getEnt(x, y, z), n = String(e && e.s || '').split('\n')[0].slice(0, 14) || this.name0(x, z); let p = this.find(x, y, z); if (e && !e.s) { e.s = n; w.touch(x, y, z); } if (p) { p.n = n; return p; }
    if (player.michi.length >= MICHI_MAX) { ui.toast('おぼえられる みちしるべは ' + MICHI_MAX + 'こまで。いちばん 古い物を わすれた', 3); player.michi.shift(); }
    p = { x, y, z, d: w.dim, n }; player.michi.push(p); map.dirty = true; sfxAt('treasure', x, y, z); ui.toast('みちしるべ「' + n + '」を おぼえた', 3); this.glow(x, y, z, 26); return p;
  },
  glow(x, y, z, n) { for (let i = 0; i < n; i++) { const a = i / n * 6.283; fxPuff(x + 0.5 + Math.cos(a) * 0.9, y + 0.2 + (i % 5) * 0.3, z + 0.5 + Math.sin(a) * 0.9, 1, 0.5, 1, 0.9, { glow: true, speed: 0.3, life: 1.1, size: 0.05, up: 1.8, grav: 0 }); } },
  open(t) {
    if (game.state !== 'playing') return; if (game.world.dim === 3) { ui.toast('ここでは つかえない'); sfx('deny', 0.4); return; }
    if (ui.screen) ui.close(true); this.learn(t.x, t.y, t.z); this.at = { x: t.x, y: t.y, z: t.z }; if (document.pointerLockElement) { ui.expectUnlock = true; document.exitPointerLock(); }
    ui.screen = 'michi'; sfx('click'); $('michiScr').classList.add('on'); $('app').classList.add('uiopen'); this.paint();
  },
  close(silent) { if (ui.screen !== 'michi') return; this.at = null; ui.screen = null; $('michiScr').classList.remove('on'); $('app').classList.remove('uiopen'); if (!silent && game.state === 'playing') requestLock(true); },
  paint() {
    const w = game.world, q = this.at, here = this.find(q.x, q.y, q.z); player.michi = player.michi.filter(p => p.d !== w.dim || !w.areaLoaded(p.x, p.z, 0, 2) || w.getBlock(p.x, p.y, p.z) === B.michi);   // 近くで こわされた石は 一覧から けす
    const L = player.michi.filter(p => p.d === w.dim && p !== here).map(p => ({ p, m: Math.hypot(p.x - q.x, p.z - q.z), c: this.cost(p) })).sort((a, b) => a.m - b.m);
    $('michiTitle').textContent = here ? here.n : 'みちしるべ'; $('michiHint').textContent = L.length ? '行き先を えらぶ。遠いほど おなかが へる' : 'ここを おぼえた。もう1つ 遠くに 置いて さわると、行き来できる';
    $('michiList').innerHTML = L.map((o, i) => { const a = Math.round(Math.atan2(o.p.x - q.x, q.z - o.p.z) / 0.7854 + 8) & 7, no = o.c > player.food && player.mode === 0; return '<button type="button" class="btn mi" data-i="' + player.michi.indexOf(o.p) + '"' + (no ? ' disabled' : '') + '><span class="ar" aria-hidden="true">' + '↑↗→↘↓↙←↖'[a] + '</span><b>' + esc(o.p.n) + '</b><small>' + Math.round(o.m) + 'm' + (o.c ? '　おなか −' + o.c / 2 + (no ? '（たりない）' : '') : '') + '</small></button>'; }).join('');
  },
  foe() { return player.mode === 0 && ents.some(e => e.kind === 'mob' && MOBS[e.type].hostile && !e.dead && e.hp > 0 && Math.hypot(e.x - player.x, e.y - player.y, e.z - player.z) < 10); },
  go(p) {
    const w = game.world, c = this.cost(p); if (!p || p.d !== w.dim || game.arrive || player.dead) return;
    if (this.foe()) { ui.toast('近くに 敵がいて 飛べない'); sfx('deny', 0.4); return; } if (c > player.food) { ui.toast('おなかが すいて 飛べない'); sfx('deny', 0.4); return; }
    ui.close(true); if (game.inBed) game.wake(); game.save();
    // いっしょに 行く物：乗っていたウマと、ついてきている 自分のイヌ
    const was = new Set(ents), pals = []; if (player.ride) player.dismount();
    for (const e of ents) { if (e.kind !== 'mob' || e.dead || e.remote || e.hp <= 0) continue; if (e.type === 'horse' ? !was.has(e) : (e.type === 'dog' || e.type === 'neko') && e.tamer === meId() && !e.sit && !(e.nap > 0) && Math.hypot(e.x - player.x, e.z - player.z) < 16) pals.push(e); }
    if (pals.length) ents = ents.filter(e => !pals.includes(e));
    sfx('warp'); ui.flash(); player.food -= c; player.x = p.x + 0.5; player.y = p.y + 1.4; player.z = p.z + 0.5; player.vx = player.vy = player.vz = 0; player.fallDist = 0; player.brk = null; player.gateWait = true; game.needSafeSpot = 0;
    game.arrive = { kind: 'michi', m: p, from: w.dim, done: false, pals, c }; game.state = 'loading'; game.loadT = 0; game.acc = 0; game.isNew = false;
    $('loadTitle').textContent = p.n + ' へ…'; $('loadFill').style.width = '0%'; $('loadNote').textContent = ''; ui.showMenu('mLoading', true); $('hud').classList.add('off');
  },
  // 着いた先の 読みこみが おわった時：石のまわりの 立てる所へ
  land(w, a) {
    const p = a.m; a.ok = w.getBlock(p.x, p.y, p.z) === B.michi; player.fallDist = 0;
    for (const [dx, dz] of [[0, 2], [2, 0], [0, -2], [-2, 0], [0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const x = p.x + dx, z = p.z + dz, y = findFloor(w, x, p.y + 1, z); if (y === null || Math.abs(y - p.y) > 1.6) continue; player.x = x + 0.5; player.z = z + 0.5; player.y = y + 0.01; player.yaw = Math.atan2(dx, dz); player.pitch = -0.05; return; }
    if (a.ok && !SOLID[w.getBlock(p.x, p.y + 2, p.z)]) return;
    const O = spiralOrder(8); for (let i = 0; i < O.length; i += 2) { const x = p.x + O[i], z = p.z + O[i + 1], y = findFloor(w, x, p.y + 4, z); if (y === null || FLUID[w.getBlock(x, y - 1, z)]) continue; player.x = x + 0.5; player.z = z + 0.5; player.y = y + 0.01; return; }   // 石が なくなっていて 足場もない：まわりの 地面へ
    game.needSafeSpot = w.dim === 1 ? 2 : 1;
  },
  arrived(a) {
    const p = a.m; for (const e of a.pals) { e.x = player.x + Math.cos(player.yaw) * 0.9; e.z = player.z - Math.sin(player.yaw) * 0.9; if (SOLID[game.world.getBlock(Math.floor(e.x), Math.floor(player.y + 0.5), Math.floor(e.z))]) { e.x = player.x; e.z = player.z; } e.y = player.y + 0.05; e.vx = e.vy = e.vz = 0; e.px = e.x; e.py = e.y; e.pz = e.z; e._ns = ''; ents.push(e); }
    if (!a.ok) { player.michi = player.michi.filter(q => q !== p); player.food = Math.min(20, player.food + a.c); ui.toast('みちしるべ「' + p.n + '」は なくなっていた。おなかは もどした', 5); sfx('deny', 0.4); return; }
    this.glow(p.x, p.y, p.z, 40); sfx('levelup', 0.6); game.shake = Math.max(game.shake, 0.12); if (player.mode === 0) game.unlock('michi');
  },
  bind() {
    $('michiClose').addEventListener('click', () => { sfx('click'); ui.close(); }); $('michiList').addEventListener('click', (e) => { const b = e.target.closest('.mi'); if (b && !b.disabled) this.go(player.michi[+b.dataset.i]); });
    $('michiName').addEventListener('click', () => { const q = this.at; if (!q) return; sfx('click'); ui.close(true); ui.editSign(q.x, q.y, q.z); });
  },
};
