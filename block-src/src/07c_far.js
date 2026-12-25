// ===== 07c_far.js : 遠景（読みこんだ区画の 外がわの 山や森を えがく） =====
const FAR = { tiles: new Map(), wait: 0, token: 0, world: null, prog: null, mask: null, maskD: new Uint8Array(64 * 64), n: 0, quads: 0 };
const VS_FAR = `#version 300 es
precision highp float; precision highp int;
${G_FRAME}
layout(location=0) in vec4 a_p; layout(location=1) in vec4 a_c;
uniform vec3 u_off; uniform vec2 u_ch;
out vec3 v_p; flat out vec4 v_c; flat out vec3 v_n; out vec2 v_ch;
void main(){
  int f = int(a_p.w); v_n = f == 0 ? vec3(1,0,0) : f == 1 ? vec3(-1,0,0) : f == 4 ? vec3(0,0,1) : f == 5 ? vec3(0,0,-1) : vec3(0,1,0);
  vec3 p = a_p.xyz / 8.0; v_p = p + u_off; v_c = a_c; v_ch = u_ch + (p.xz - v_n.xz * 0.6) / 16.0;
  gl_Position = vp * vec4(v_p, 1.0);
}`;
const FS_FAR = `#version 300 es
#define LV 1
precision highp float; precision highp int; precision highp sampler2DShadow;
in vec3 v_p;
${G_FRAME}
${G_SKY}
${G_SHADOW}
${G_LIGHT}
uniform sampler2D u_mask; uniform vec3 u_tint[32];
flat in vec4 v_c; flat in vec3 v_n; in vec2 v_ch; out vec4 o_c;
void main(){
  if (texelFetch(u_mask, ivec2(floor(v_ch)) & 63, 0).r > 0.5) discard;   // 本物がある所には えがかない
  float d = length(v_p); vec3 v = v_p / d, al = pow(v_c.rgb, vec3(2.2)); { int ti = int(v_c.a * 255.0 + 0.5); ti = ti == 20 ? 24 : ti >= 96 && ti <= 160 && ti % 16 == 0 ? 19 + ti / 16 : 0; al *= u_tint[ti] * u_tint[ti]; } { float lm = dot(al, vec3(0.2126, 0.7152, 0.0722)); al = mix(vec3(lm), al, 0.93 - 0.17 * smoothstep(0.0, 0.25, al.g - max(al.r, al.b))) * 0.86; }
  vec3 w = floor(v_p + vec3(cam.x, cam.y, cam.z) - v_n * 0.1);             // 1マスごとの 色のむら
  float h = fract(sin(dot(w, vec3(12.98, 78.23, 37.72))) * 43758.5); al *= mix(0.82 + 0.36 * h, 1.0, smoothstep(120.0, 420.0, d));
  if (v_c.a > 0.3 && v_c.a < 0.8) { vec3 q = floor(w / 4.0); al *= 0.68 + 0.42 * fract(sin(dot(q.xz, vec2(41.3, 17.9))) * 9631.7); }   // 木ごとの 明るさのちがい
  float nl = max(dot(v_n, sunD.xyz), 0.0), cs = cloudSh(v_p);
  if (v_c.a > 0.3 && v_c.a < 0.8) nl = nl * 0.75 + 0.2;                     // 葉
  vec3 sun = sunC.rgb * sunD.w * cs, L = skyLight(1.0, v_n) * (v_n.y > 0.5 ? 1.0 : 0.72) + sun * nl + vec3(fogC.a) + sun * 0.05;
  vec3 c = al * L;
  if (v_c.a > 0.8) { float fr = 0.03 + 0.97 * pow(1.0 - max(-v.y, 0.0), 5.0); vec3 r = vec3(v.x, abs(v.y) + 0.02, v.z); c = mix(c, skyCol(normalize(r)), fr * 0.85); }
  o_c = vec4(fogMix(c, v_p, 1.0), 1.0);
}`;
let FAR_COL = null;
function farColors() {
  const avg = (k, f) => { const d = TEX_DATA[TEX[k]]; let r = 0, g = 0, b = 0, n = 0; if (d) for (let i = 0; i < 1024; i += 4) if (d[i + 3] > 100) { r += d[i] * d[i]; g += d[i + 1] * d[i + 1]; b += d[i + 2] * d[i + 2]; n++; } n = n || 1; return [Math.sqrt(r / n) * f, Math.sqrt(g / n) * f, Math.sqrt(b / n) * f, 0]; };
  const C = FAR_COL = []; for (let i = 0; i < 8; i++) C[i] = avg('grass_top_' + i, 1);
  C[8] = avg('sand', 1); C[9] = avg('stone', 1); C[10] = avg('snow', 1); C[11] = [22, 62, 88, 255]; C[12] = avg('red_sand', 1); C[13] = avg('mycelium_top', 1); C[14] = avg('ice', 1); C[15] = avg('dirt', 1);
  ['oak', 'birch', 'spruce', 'cherry', 'mahog', 'acacia', 'walnut'].forEach((k, i) => { C[16 + i] = avg('leaves_' + k, 0.88); C[16 + i][3] = [96, 112, 160, 144, 190, 190, 128][i]; });
  for (const i of [0, 1, 2, 6, 7]) C[i][3] = 20;
}
function farBuild(t, r) {
  if (!FAR_COL) farColors();
  const M = FAR_N + 2, h = r.h, k = r.kd, g0 = r.g, st = FAR_C, V = []; let lo = 999, hi = 0, n = 0;
  const Q = (p, f, c) => { for (let i = 0; i < 4; i++) V.push(p[i * 3] * 8, p[i * 3 + 1] * 8, p[i * 3 + 2] * 8, f, c); n++; };
  for (let j = 1; j <= FAR_N; j++) for (let i = 1; i <= FAR_N; i++) {
    const o = j * M + i, x = (i - 1) * st, z = (j - 1) * st, X = x + st, Z = z + st, c = k[o], wtr = c === 11, y = wtr ? SEA + 0.88 : h[o] + 1; if (y < lo) lo = y; if (y > hi) hi = y;
    Q([x, y, Z, X, y, Z, X, y, z, x, y, z], 2, c);
    if (wtr) continue;
    const sc = c >= 16 ? c : c === 10 ? 10 : c === 8 || c === 12 || c === 9 ? c : 15;
    // 横の面。区画（16マス）の さかい目では、本物の地面との すき間が あかないよう 下まで のばす
    const side = (q, f, edge, p) => { let b = h[q] + (k[q] === 11 ? 0.88 : 1); if (edge) b = Math.min(b, Math.min(g0[o], g0[q]) - 8); if (b >= y) return; Q(p(b), f, sc); };
    side(o + 1, 0, (i & 3) === 0, b => [X, b, Z, X, b, z, X, y, z, X, y, Z]); side(o - 1, 1, (i & 3) === 1, b => [x, b, z, x, b, Z, x, y, Z, x, y, z]);
    side(o + M, 4, (j & 3) === 0, b => [x, b, Z, X, b, Z, X, y, Z, x, y, Z]); side(o - M, 5, (j & 3) === 1, b => [X, b, z, x, b, z, x, y, z, X, y, z]);
  }
  const buf = new ArrayBuffer(n * 4 * 12), a = new Int16Array(buf), b = new Uint8Array(buf);
  for (let i = 0, m = 0; i < V.length; i += 5, m++) { a[m * 6] = V[i]; a[m * 6 + 1] = V[i + 1]; a[m * 6 + 2] = V[i + 2]; a[m * 6 + 3] = V[i + 3]; const c = FAR_COL[V[i + 4]], o = m * 12 + 8; b[o] = c[0]; b[o + 1] = c[1]; b[o + 2] = c[2]; b[o + 3] = c[3]; }
  t.vao = gl.createVertexArray(); gl.bindVertexArray(t.vao); t.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, t.vb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.SHORT, false, 12, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 12, 8);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, R.quadIdx); gl.bindVertexArray(null); t.n = n; t.y0 = lo - 10; t.y1 = hi;
}
function farFree(t) { if (t.vao) { gl.deleteVertexArray(t.vao); gl.deleteBuffer(t.vb); t.vao = null; } }
function farReset() { for (const t of FAR.tiles.values()) farFree(t); FAR.tiles.clear(); FAR.wait = 0; FAR.token++; }
// 作業スレッドからの返事
function farGot(m) { if (m.id !== FAR.token) return; FAR.wait = Math.max(0, FAR.wait - 1); const t = FAR.tiles.get(m.k); if (t && !t.vao) t.r = m; }
// その場所の 地形の版（調べるだけ。まだ決まっていない区画の版を ここで決めてしまわない）
function farGv(w, tx, tz) { if (w.net) return w.net.gvMap.get(w.dim + '_' + tx + '_' + tz) || genNew(w.gv0); return (w.rgv && w.rgv.get(w.pre + tx + ',' + tz)) || (w.rgv ? genNew(w.gv0) : w.gv0); }
function farUpdate(world, cam) {
  const on = GFX.lv > 0 && settings.farView && !world.dim && genWorkers.length > 0; R.farOn = on; R.farR = GFX.lv > 1 ? 480 : 336;
  if (FAR.world !== world) { farReset(); FAR.world = world; }
  if (!on) { if (FAR.tiles.size) farReset(); return; }
  const cx = Math.floor(cam.x / FAR_T), cz = Math.floor(cam.z / FAR_T), Rn = Math.ceil(R.farR / FAR_T), ord = spiralOrder(Rn); let built = 0;
  for (let n = 0; n < ord.length; n += 2) {
    if (ord[n] * ord[n] + ord[n + 1] * ord[n + 1] > (Rn + 0.5) * (Rn + 0.5)) continue;
    const tx = cx + ord[n], tz = cz + ord[n + 1], k = tx + ',' + tz; let t = FAR.tiles.get(k);
    if (!t) { if (FAR.wait >= genWorkers.length * 2 || world.inflight > genWorkers.length) continue; t = { tx, tz, vao: null, r: null, n: 0 }; FAR.tiles.set(k, t); FAR.wait++; genWorkers[(_genRR++) % genWorkers.length].postMessage({ t: 'far', id: FAR.token, k, tx, tz, gv: farGv(world, tx, tz) }); }
    else if (t.r && built < 3) { farBuild(t, t.r); t.r = null; built++; }
  }
  if (GFX.frame % 60 === 0) for (const [k, t] of FAR.tiles) if (Math.abs(t.tx - cx) > Rn + 2 || Math.abs(t.tz - cz) > Rn + 2) { if (!t.vao && !t.r) FAR.wait = Math.max(0, FAR.wait - 1); farFree(t); FAR.tiles.delete(k); }
}
function farDraw(world, cam, viewR) {
  if (!R.farOn) return;
  if (!FAR.prog) {
    try { FAR.prog = gfxProg('far', VS_FAR, FS_FAR, ['u_off', 'u_ch', 'u_mask', 'u_tint']); } catch (e) { console.warn('far', e); settings.farView = false; return; }
    gl.useProgram(FAR.prog.p); gl.uniform1i(FAR.prog.u.u_mask, 8);
    FAR.mask = gl.createTexture(); gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, FAR.mask); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 64, 64, 0, gl.RED, gl.UNSIGNED_BYTE, null); texNear();
  }
  // 本物の区画が できている所の しるし
  const D = FAR.maskD, pcx = Math.floor(cam.x / 16), pcz = Math.floor(cam.z / 16); D.fill(0);
  for (let dz = -viewR; dz <= viewR; dz++) for (let dx = -viewR; dx <= viewR; dx++) { const c = world.getChunk(pcx + dx, pcz + dz); if (c && c.meshed && c.meshes) D[((pcz + dz) & 63) * 64 + ((pcx + dx) & 63)] = 255; }
  gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, FAR.mask); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 64, 64, gl.RED, gl.UNSIGNED_BYTE, D); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  const pr = FAR.prog; gl.useProgram(pr.p); gl.uniform3fv(pr.u.u_tint, R.tintArr); gl.enable(gl.CULL_FACE); FAR.n = 0; FAR.quads = 0;
  for (const t of FAR.tiles.values()) {
    if (!t.vao) continue; const ox = t.tx * FAR_T - cam.x, oz = t.tz * FAR_T - cam.z; if (!boxVisible(R.planes, ox, t.y0 - cam.y, oz, ox + FAR_T, t.y1 - cam.y, oz + FAR_T)) continue;
    const near = Math.max(Math.abs(ox + FAR_T / 2), Math.abs(oz + FAR_T / 2)) + FAR_T / 2; if (near < (viewR - 1) * 16) { let all = true; for (let a = 0; a < 16 && all; a++) if (!D[((t.tz * 4 + (a >> 2)) & 63) * 64 + ((t.tx * 4 + (a & 3)) & 63)]) all = false; if (all) continue; }
    gl.uniform3f(pr.u.u_off, ox, -cam.y, oz); gl.uniform2f(pr.u.u_ch, (t.tx * 4) & 63, (t.tz * 4) & 63); gl.bindVertexArray(t.vao); gl.drawElements(gl.TRIANGLES, t.n * 6, gl.UNSIGNED_INT, 0); FAR.n++; FAR.quads += t.n;
  }
  gl.disable(gl.CULL_FACE); gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
}
