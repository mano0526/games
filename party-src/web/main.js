// party.html と つなぐ 入口（window.G3）
import { Board3 } from './board.js'; import { Sprites, CELL } from './sprite.js'; import { IDS, load, ready } from './chara.js';
const G3 = window.G3 = { ok: false, on: false, IDS };
let B = null, S = null, want = null, busy = null;
const small = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) || (navigator.deviceMemory && navigator.deviceMemory <= 4);
G3.init = cv => { try { S = new Sprites(); B = new Board3(cv); G3.B = B; G3.S = S; G3.ok = true; } catch (e) { console.warn('3Dが 使えないので 2Dで 動かします', e); G3.ok = false; } return G3.ok; };
G3.chars = () => Promise.all(IDS.map(load)); G3.ready = ready;
G3.board = id => { want = id; if (!B) return Promise.resolve(false); if (B.id === id) return Promise.resolve(true); if (busy) return busy.then(() => G3.board(id)); return busy = B.load(id, small).then(() => true, e => { console.warn(e); return false; }).finally(() => { busy = null; }); };
G3.has = id => !!B && B.id === id && want === id;
G3.size = (w, h) => B && B.size(w, h);
G3.nodes = (...a) => B.setNodes(...a); G3.nh = i => B.nh(i); G3.hAt = (x, y) => B.hAt(x, y); G3.cam = (...a) => B.camSet(...a); G3.proj = (x, y, h) => B.proj(x, y, h); G3.frame = (s, dt) => B.frame(s, dt);
G3.CELL = CELL; G3.sprite = (id, px, o, live) => S ? S.ask(id, px, o, live) : null; G3.sheet = () => S.cv; G3.end = dt => S && S.end(dt);
