// ===== 07b_gfx.js : きれいな描き方（影・光・水の反射・立体の雲・光の筋・にじみ） =====
// 段階 GFX.lv：0＝かるい（07_render.js の もとの描き方）／1＝きれい（影・水・にじみ）／2＝とてもきれい（さらに 質感のでこぼこ・映りこみ・光の筋・すみの影）
// 色の計算は「光の強さに比例した値」（リニア）で行い、さいごの compose で 画面の色にもどす。
// どのブロックが どんな質感かは MAT（絵の層ごとの表）で決める。面データ（06_mesher）の形は 変えていない。
const GFX = {
  lv: 0, ok: false, ready: 0, w: 0, h: 0, hdr: false, frame: 0, expo: 1, held: [0, 0, 0, 0], sunIdx: 0,
  prog: {}, fb: {}, tex: {}, sh: [null, null], ubo: null, ub: new Float32Array(172), cloud: null, mat: null, bloom: [], err: '', stats: {}
};
const lin = (c) => Math.pow(c, 2.2), lin3 = (c) => [lin(c[0]), lin(c[1]), lin(c[2])];
const SHR = [26, 112];   // 影の地図が受けもつ はんい（ブロック）：近く／遠く

// ---- 質感の表：r つや・g 自分で光る強さ・b でこぼこの強さ・a 種類（1葉 2草花 3水 4すきとおる物 5金属 6溶岩） ----
function buildMat() {
  const n = TEX_DATA.length, d = new Uint8Array(n * 4);
  for (const k in TEX) {
    let gl = 0.04, em = 0, bp = 0.5, ty = 0;
    if (/^leaves/.test(k)) { ty = 1; bp = 0.55; gl = 0.1; }
    else if (/^(tallgrass|flower|fern|deadbush|sapling|mushroom_|umikusa|konbu|wheat|carrot|potato|stem_|vine|aobi_sprout)/.test(k)) { ty = 2; bp = 0; }
    else if (/^water/.test(k)) { ty = 3; }
    else if (/^lava/.test(k)) { ty = 6; em = 1; bp = 0; }
    else if (/^(ice|glass|glass_tint)$/.test(k)) { ty = 4; gl = 0.95; bp = 0.1; }
    else if (/^packed_ice/.test(k)) { gl = 0.8; bp = 0.25; }
    else if (/^(iron_block|gold_block|iron_bars|rail|lantern)/.test(k)) { ty = 5; gl = 0.75; bp = 0.35; }
    else if (/^(diamond_block|obsidian|hoshi|crystal)/.test(k)) { gl = 0.85; bp = 0.5; }
    else if (/^(stone$|cobble|mossy|granite|diorite|andesite|bricks|stone_bricks|cracked|chiseled|ore_|bedrock|soraishi|sora_bricks|yake|kuro)/.test(k)) { gl = 0.16; bp = 1; }
    else if (/(smooth|quartz|concrete)/.test(k)) { gl = 0.4; bp = 0.25; }
    else if (/^(planks|log_|table|chest|door|trapdoor|bed_)/.test(k)) { gl = 0.1; bp = 0.75; }
    else if (/^(sand|red_sand|snow)$/.test(k)) { gl = 0.12; bp = 0.35; }
    else if (/^wool|carpet/.test(k)) { gl = 0; bp = 0.6; }
    if (/^(torch|glow_block|chochin_side|crystal_lamp|fire_|gate_|magma|aobi_lamp|hoshi_crystal|furnace_front_lit|ench_top|crown)/.test(k)) em = /^(fire_|glow_block|chochin|crystal_lamp)/.test(k) ? 1 : 0.8;
    if (/^(kessho|hikari_)/.test(k)) { em = k === 'kessho_block' ? 0.3 : 0.55; gl = 0.8; if (k !== 'kessho_block') bp = 0; }
    if (/^hikari_tsuru/.test(k)) ty = 2;
    if (/^ore_(glow)/.test(k)) em = 0.45;
    if (/^ore_/.test(k)) gl = 0.55;
    const i = TEX[k] * 4; d[i] = gl * 255; d[i + 1] = em * 255; d[i + 2] = bp * 255; d[i + 3] = ty * 16;
  }
  GFX.mat = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, GFX.mat);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); texNear(); gl.activeTexture(gl.TEXTURE0);
}
function texNear(lin) {
  const f = lin ? gl.LINEAR : gl.NEAREST;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

// ---- どのシェーダーでも使う 毎フレームの値 ----
const G_FRAME = `
layout(std140) uniform Frame {
  mat4 vp; mat4 inv; mat4 sh0; mat4 sh1;
  vec4 cam;      // カメラの場所（4096 で くり返し）、時刻
  vec4 sunD;     // 光の来る向き、直接の光の強さ（0 なら 影の計算をしない）
  vec4 sunC;     // 直接の光の色、影の細かさ（1まいの点の数）
  vec4 ambU;     // 上からの まわりの光、光の筋の こさ
  vec4 ambD;     // 下からの照り返し、しめりぐあい（雨）
  vec4 zen;      // 空の上の色、昼 0〜1
  vec4 hor;      // 空のすその色、夜 0〜1
  vec4 glow;     // 太陽のまわりの色、オーロラ
  vec4 disc;     // 空の太陽の向き、月の みちかけ 0〜8
  vec4 fog;      // きりの始まり・終わり、水中など 0/1/2、べつの世界
  vec4 fogC;     // 水中・ホムラの底の きりの色、最低の明るさ
  vec4 held;     // 手に持った明かりの色、強さ（マス）
  vec4 res;      // 画面の大きさ、近い面・遠い面
  vec4 ext;      // カメラの所に 空の光がとどいている割合、（あき）
};`;
const G_SKY = `
float h13(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h12(i), h12(i + vec2(1, 0)), f.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), f.x), f.y); }
// 空の色（太陽・月・星は ふくまない）。きりの色と 水の映りこみにも使うので、空と地面の さかい目が なじむ
vec3 skyCol(vec3 d){
  if (fog.z > 0.5 || fog.w > 0.5 && fog.w < 1.5) return fogC.rgb;
  float t = max(d.y, 0.0);
  vec3 c = mix(hor.rgb, zen.rgb, 1.0 - exp(-t * 3.4));
  float sd = max(dot(d, disc.xyz), 0.0), low = exp(-t * 2.6);
  c += glow.rgb * (pow(sd, 4.0) * 0.45 + pow(sd, 24.0) * 0.9) * (0.35 + 0.65 * low);
  float hs = max(dot(normalize(d.xz + 1e-4), normalize(disc.xz + 1e-4)), 0.0);
  c += glow.rgb * hs * hs * exp(-abs(d.y) * 7.0) * 0.55;
  if (d.y < 0.0) c = mix(c, c * 0.7, clamp(-d.y * 2.5, 0.0, 1.0));
  return c;
}`;
const G_SHADOW = `
uniform highp sampler2DShadow u_sh0; uniform highp sampler2DShadow u_sh1; uniform sampler2D u_cloud;
// 光がとどいている割合（0〜1）。p はカメラからの位置、n は面の向き、out1 は 地図の外の時の値
float shadowAt(vec3 p, vec3 n, float out1, float dither){
  if (sunD.w <= 0.0) return 0.0;
  float d = length(p), s = out1;
  vec4 q = sh0 * vec4(p + n * 0.035 + sunD.xyz * 0.02, 1.0);
  vec3 a = abs(q.xyz);
  float px = 1.0 / sunC.w;
  if (max(a.x, a.y) < 0.94) {
    vec3 c = q.xyz * 0.5 + 0.5; c.z -= 0.0004; float r = 0.0;
    #if LV >= 2
    float an = dither * 6.2831853; mat2 m = mat2(cos(an), sin(an), -sin(an), cos(an));
    for (int i = 0; i < 8; i++) { float fi = float(i) + 0.5, rr = sqrt(fi / 8.0) * 1.9, th = fi * 2.39996; r += texture(u_sh0, c + vec3(m * vec2(cos(th), sin(th)) * rr * px, 0.0)); }
    s = r / 8.0;
    #else
    r = texture(u_sh0, c + vec3(-0.5, -0.5, 0.0) * px) + texture(u_sh0, c + vec3(0.7, -0.4, 0.0) * px) + texture(u_sh0, c + vec3(-0.4, 0.7, 0.0) * px) + texture(u_sh0, c + vec3(0.6, 0.6, 0.0) * px);
    s = r * 0.25;
    #endif
  } else {
    q = sh1 * vec4(p + n * 0.14 + sunD.xyz * 0.06, 1.0); a = abs(q.xyz);
    float e = max(a.x, a.y);
    if (e < 0.98) {
      vec3 c = q.xyz * 0.5 + 0.5; c.z -= 0.0009;
      float r = texture(u_sh1, c + vec3(-0.5, -0.5, 0.0) * px) + texture(u_sh1, c + vec3(0.7, -0.4, 0.0) * px) + texture(u_sh1, c + vec3(-0.4, 0.7, 0.0) * px) + texture(u_sh1, c + vec3(0.6, 0.6, 0.0) * px);
      s = mix(r * 0.25, out1, smoothstep(0.85, 0.98, e));
    }
  }
  return s;
}
// 雲の影（ゆっくり流れる）
float cloudSh(vec3 p){
  if (fog.w > 0.5 || sunD.y < 0.08) return 1.0;
  vec2 w = p.xz + cam.xz + sunD.xz / sunD.y * (134.0 - p.y - cam.y);
  w = (w + vec2(cam.w * 0.9, 0.0)) / 1536.0; float e = 0.35 / 128.0;
  float c = texture(u_cloud, w + vec2(e, 0)).r + texture(u_cloud, w - vec2(e, 0)).r + texture(u_cloud, w + vec2(0, e)).r + texture(u_cloud, w - vec2(0, e)).r;
  return 1.0 - 0.34 * c * 0.25;
}`;
// 光のあて方。al＝もとの色、n＝でこぼこ入りの向き、ng＝面の向き、sky/blk＝明るさ 0〜1、sh＝影、thin＝すける物
const G_LIGHT = `
// 空の下の 海や湖の中に カメラがある時：深さだけで ゆっくり暗くなる 明るさ（それ以外は -1）
float seaK(){ return fog.z > 1.1 && fog.z < 1.5 ? exp(min(v_p.y + cam.y - 49.0, 0.0) * 0.055) : -1.0; }
float flick(){ return 1.0 + 0.05 * sin(cam.w * 9.0) * sin(cam.w * 5.3 + 1.0) + 0.03 * sin(cam.w * 23.0); }
vec3 blockLight(float b, vec3 p, vec3 n){
  float h = held.w > 0.0 ? max(0.0, held.w - length(p - vec3(0.0, -0.3, 0.0)) * 1.05) / 15.0 * (0.62 + 0.38 * max(0.0, dot(n, normalize(-p)))) : 0.0;
  float f = pow(0.8, 15.0 - b * 15.0) - 0.0352, g = max(pow(0.8, 15.0 - h * 15.0) - 0.0352, 0.0) * step(0.001, h);
  f = max(f, 0.0);
  return (mix(vec3(1.0, 0.42, 0.14), vec3(1.0, 0.8, 0.58), f) * f * f * 1.15 + vec3(1.0, 0.64, 0.38) * f * 0.55 + held.rgb * (g * g + g * 0.55)) * 2.1 * flick();
}
vec3 skyLight(float s, vec3 n){
  float f = pow(0.8, 15.0 - s * 15.0); f = pow(f, 1.6);
  f = max(f, seaK() * 1.05);
  return mix(ambD.rgb, ambU.rgb, 0.5 + 0.5 * n.y) * f;
}
vec3 fogMix(vec3 c, vec3 p, float s){   // s＝その場所に 空の光がとどいているか。洞くつの奥は 空の色ではなく やみに とける
  float d = length(p); vec3 v = p / max(d, 0.001);
  if (fog.z > 0.5) { float f = 1.0 - exp(-d / fog.y * (fog.z > 1.5 ? 5.0 : 2.6)); return mix(c, fogC.rgb, clamp(f, 0.0, 1.0)); }
  float f = clamp((d - fog.x) / (fog.y - fog.x), 0.0, 1.0); f = f * f * (3.0 - 2.0 * f);
  float hz = 1.0 - exp(-d * d * 0.0000062 * (1.0 + ambD.w * 3.0));   // 遠くほど 空の色に なじむ
  return mix(c, skyCol(v) * max(ext.x, s), max(f, fog.w > 0.5 ? 0.0 : hz * 0.75));
}`;
const VS_G_TERRAIN = (shadow) => `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec3 a_pos; layout(location=1) in float a_layer; layout(location=2) in vec2 a_uv; layout(location=3) in vec2 a_light; layout(location=4) in vec4 a_misc;
${G_FRAME}
uniform vec3 u_off; uniform vec3 u_tint[32]; uniform sampler2D u_mat; uniform mat4 u_svp;
out vec3 v_uvl; ${shadow ? '' : 'out vec3 v_p; out vec3 v_l; flat out vec3 v_tint; flat out float v_gr; flat out vec4 v_mat;'}
void main(){
  vec3 p = a_pos / 16.0 + u_off, w = p + cam.xyz;
  float fl = a_misc.y, t = cam.w;
  vec4 mt = texelFetch(u_mat, ivec2(int(a_layer + 0.5), 0), 0); float ty = floor(mt.a * 255.0 / 16.0 + 0.5);
  float gust = 0.55 + 0.45 * sin(t * 0.45 + (w.x + w.z) * 0.035) + ambD.w * 0.9;
  if (mod(fl, 2.0) > 0.5) {
    p.x += (sin(t * 1.9 + w.x * 0.8 + w.z * 0.55) * 0.075 + 0.05 * sin(t * 4.1 + w.z * 1.7) + 0.05) * gust;
    p.z += (cos(t * 1.5 + w.z * 0.75 - w.x * 0.4) * 0.065 + 0.03 * sin(t * 3.7 + w.x * 1.9)) * gust;
  } else if (ty == 1.0) {
    p += vec3(sin(t * 1.3 + w.y * 1.1 + w.z * 0.9), sin(t * 1.7 + w.x * 0.9 + w.z * 0.6) * 0.6, cos(t * 1.2 + w.x * 0.8 + w.y * 0.7)) * 0.022 * gust;
  } else if (ty == 3.0 && fl < 0.5 && a_misc.x > 0.9 * 255.0) {
    p.y += (sin(t * 1.4 + w.x * 0.9 + w.z * 0.5) + sin(t * 1.1 - w.x * 0.4 + w.z * 0.8)) * 0.018 - 0.01;
  }
  float layer = a_layer;
  if (a_misc.z > 0.5) { float sp = mod(floor(fl / 2.0), 2.0) > 0.5 ? 1.6 : 5.0; layer += mod(floor(t * sp), a_misc.z); }
  v_uvl = vec3(a_uv / 16.0, layer);
  ${shadow ? 'gl_Position = u_svp * vec4(p, 1.0);' : `v_p = p; v_l = vec3(a_light / 240.0, a_misc.x / 255.0); v_tint = u_tint[int(a_misc.w + 0.5)]; v_gr = a_misc.w > 23.5 && a_misc.w < 24.5 ? 1.0 : 0.0; v_mat = vec4(mt.rgb, ty);
  gl_Position = vp * vec4(p, 1.0);`}
}`;
const FS_G_SHADOW = (cut) => `#version 300 es
precision mediump float; precision mediump sampler2DArray; uniform sampler2DArray u_tex; in highp vec3 v_uvl;
void main(){ ${cut ? 'if (textureLod(u_tex, v_uvl, 0.0).a < 0.5) discard;' : ''} }`;

// 地形。mode 0 すき間なし／1 切り抜き／2 すきとおる物（水・氷・色ガラス・門）
const FS_G_TERRAIN = (mode, LV) => `#version 300 es
#define LV ${LV}
precision highp float; precision highp int; precision mediump sampler2DArray;
${G_FRAME}
uniform sampler2DArray u_tex; ${mode === 2 ? 'uniform sampler2D u_scene; uniform highp sampler2D u_depth;' : ''}
in vec3 v_uvl; in vec3 v_p; in vec3 v_l; flat in vec3 v_tint; flat in float v_gr; flat in vec4 v_mat; layout(location=0) out vec4 o;
${G_SKY}${G_SHADOW}${G_LIGHT}
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float lum(vec3 c){ return dot(c, vec3(0.3, 0.59, 0.11)); }
${mode === 2 ? `
vec3 scenePos(vec2 uv){ float z = texture(u_depth, uv).r; vec4 q = inv * vec4(uv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0); return q.xyz / q.w; }
// 水面の波の向き
vec3 waveN(vec2 w, float d){
  float t = cam.w; vec2 g = vec2(0.0); float a = 1.0, f = 0.55;
  mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    vec2 q = w * f + vec2(t * 0.55, t * 0.35) * (0.6 + 0.25 * float(i));
    float e = 0.08, c = vn2(q);
    g += vec2(vn2(q + vec2(e, 0)) - c, vn2(q + vec2(0, e)) - c) / e * a;
    w = r * w; a *= 0.62; f *= 1.9;
  }
  float k = (0.075 + 0.06 * ambD.w) / (1.0 + d * 0.022);
  return normalize(vec3(-g.x * k, 1.0, -g.y * k));
}
vec3 waterCol(vec3 ng, float sh){
  float d = length(v_p); vec3 v = v_p / d; vec2 uv = gl_FragCoord.xy / res.xy; bool under = fog.z > 0.5;
  vec3 wp = v_p + cam.xyz; bool top = abs(ng.y) > 0.5;
  vec3 n = top ? waveN(wp.xz, d) : normalize(ng + 0.12 * vec3(vn2(wp.xz * 3.0 + vec2(0, wp.y * 1.5 + cam.w * 4.0)) - 0.5, 0.0, vn2(wp.zx * 3.0 + vec2(wp.y * 1.5 + cam.w * 4.0, 7.0)) - 0.5));
  if (dot(n, v) > 0.0) n = -n;
  vec3 bp = scenePos(uv); float th = max(length(bp) - d, 0.0);
  vec2 off = n.xz * (top ? 1.0 : 0.4) * clamp(th, 0.0, 2.0) * 0.5 / (1.0 + d * 0.12) * 0.16;
  vec2 ruv = clamp(uv + off, 0.001, 0.999); vec3 rp = scenePos(ruv);
  if (length(rp) < d) { ruv = uv; rp = bp; }
  float tr = max(length(rp) - d, 0.0);
  vec3 refr = texture(u_scene, ruv).rgb;
  float s = v_l.x, skyF = pow(pow(0.8, 15.0 - s * 15.0), 1.6);
  if (under) {   // 水の中から 水面を見上げる：上の けしきが 丸く見え、はしは 水の色が映る
    float c = abs(dot(n, v)); float win = smoothstep(0.55, 0.78, c);
    vec3 up = mix(fogC.rgb * 1.6, refr * vec3(0.75, 0.95, 1.0) + sunC.rgb * pow(max(dot(normalize(v + n * 0.35), sunD.xyz), 0.0), 60.0) * 3.0 * sunD.w, win);
    return fogMix(up, v_p, 1.0);
  }
  // 底の ゆらめく光の あみ目
  vec3 bw = rp + cam.xyz; float dep = max(wp.y - bw.y, 0.0);
  if (sunD.w > 0.0) {
    vec2 q = bw.xz * 0.9 + sunD.xz * dep; float t = cam.w * 0.6;
    float c1 = abs(vn2(q + vec2(t, 0.0)) - 0.5), c2 = abs(vn2(q * 1.3 + vec2(-t * 0.8, t * 0.5)) - 0.5);
    float ca = pow(1.0 - min(c1 + c2, 1.0), 9.0) * 1.5 * exp(-dep * 0.25) * smoothstep(0.0, 0.6, dep);
    refr *= 1.0 + ca * sh * sunD.w * skyF;
  }
  vec3 ab = exp(-tr * vec3(0.42, 0.13, 0.085));
  vec3 deep = (vec3(0.012, 0.085, 0.115) * (ambU.rgb * 1.3 + sunC.rgb * sunD.w * 0.32 * mix(0.5, 1.0, sh))) * skyF + vec3(0.02, 0.05, 0.06) * blockLight(v_l.y, v_p, n) * 0.4;
  vec3 c = mix(deep, refr, ab);
  // 映りこみ
  float fr = 0.02 + 0.98 * pow(1.0 - clamp(dot(n, -v), 0.0, 1.0), 5.0);
  vec3 R = reflect(v, n); if (top) R.y = abs(R.y) + 0.001; R = normalize(R);
  vec3 rc = skyCol(R) * skyF;
  #if LV >= 2
  if (top) {
    float st = 0.35, tt = 0.2 + 0.5 * ign(gl_FragCoord.xy) * st; vec3 hit = vec3(0.0); float hk = 0.0;
    for (int i = 0; i < 22; i++) {
      vec3 q = v_p + R * tt; vec4 cp = vp * vec4(q, 1.0); if (cp.w <= 0.0) break; vec2 su = cp.xy / cp.w * 0.5 + 0.5;
      if (su.x < 0.0 || su.x > 1.0 || su.y < 0.0 || su.y > 1.0) break;
      float z = texture(u_depth, su).r; float zl = 2.0 * res.z * res.w / (res.w + res.z - (z * 2.0 - 1.0) * (res.w - res.z)); float df = cp.w - zl;
      if (df > 0.0) {
        if (df < st * 2.2 + 0.4 && z < 0.99999) {
          float a = tt - st, b = tt;
          for (int j = 0; j < 4; j++) { float m = (a + b) * 0.5; vec4 mp = vp * vec4(v_p + R * m, 1.0); vec2 mu = mp.xy / mp.w * 0.5 + 0.5; float mz = texture(u_depth, mu).r; float ml = 2.0 * res.z * res.w / (res.w + res.z - (mz * 2.0 - 1.0) * (res.w - res.z)); if (mp.w > ml) { b = m; su = mu; } else a = m; }
          vec2 eg = smoothstep(vec2(0.0), vec2(0.08), su) * smoothstep(vec2(0.0), vec2(0.08), 1.0 - su);
          hit = texture(u_scene, su).rgb; hk = eg.x * eg.y; }
        break;
      }
      tt += st; st *= 1.32;
    }
    rc = mix(rc, hit, hk);
  }
  #endif
  c = mix(c, rc, clamp(fr, 0.0, 1.0));
  // 太陽・月の きらめき
  float sp = pow(max(dot(R, sunD.xyz), 0.0), 520.0) * 26.0 + pow(max(dot(R, sunD.xyz), 0.0), 90.0) * 0.9;
  c += sunC.rgb * sp * sh * sunD.w * smoothstep(0.02, 0.2, sunD.y);
  // 岸の あわ（ドットの大きさに そろえる）
  if (top) {
    vec2 g = floor(wp.xz * 16.0) / 16.0; float vt = max(wp.y - (bp.y + cam.y), 0.0);
    float edge = 1.0 - smoothstep(0.0, 0.42, vt), nz = vn2(g * 2.3 + vec2(cam.w * 0.3, -cam.w * 0.22)) + 0.35 * h12(g * 16.0);
    float fm = step(1.02 - edge * 0.62, nz) * step(0.02, edge);
    c = mix(c, vec3(0.8, 0.9, 0.95) * (skyLight(s, vec3(0, 1, 0)) + sunC.rgb * sunD.w * 0.35 * sh + blockLight(v_l.y, v_p, n) * 0.3), fm * 0.55);
  } else {
    // 落ちる水：白い すじが 流れおちる
    vec2 g = vec2(floor((wp.x + wp.z) * 16.0) / 16.0, floor((wp.y + cam.w * 5.0) * 8.0) / 8.0);
    float nz = vn2(vec2(g.x * 5.5, g.y * 0.55)) * 0.7 + vn2(vec2(g.x * 13.0, g.y * 1.6)) * 0.45, fm = smoothstep(0.42, 0.82, nz);
    c = mix(c, vec3(0.8, 0.92, 0.98) * (skyLight(s, vec3(0, 1, 0)) + sunC.rgb * sunD.w * 0.4 * sh + blockLight(v_l.y, v_p, n) * 0.3), fm * 0.72);
  }
  return fogMix(c, v_p, smoothstep(0.0, 0.7, s));
}` : ''}
void main(){
  vec4 c = ${mode === 1 ? 'textureLod(u_tex, v_uvl, 0.0); if (c.a < 0.5) discard' : 'texture(u_tex, v_uvl)'};
  vec3 dp1 = dFdx(v_p), dp2 = dFdy(v_p), ng = normalize(cross(dp1, dp2)); if (dot(ng, v_p) > 0.0) ng = -ng;
  float dither = ign(gl_FragCoord.xy), ty = v_mat.a, d = length(v_p);
  float lit = smoothstep(0.8, 0.97, v_l.x);   // 影の地図の外では「空がよく見えるか」で代わりにする
  ${mode === 2 ? `
  if (ty == 3.0) { float sw = shadowAt(v_p, vec3(0, 1, 0), lit, dither) * cloudSh(v_p); o = vec4(waterCol(ng, sw), 1.0); return; }` : ''}
  vec3 tn = v_gr > 0.5 && (c.g <= c.r * 1.03 || c.g <= c.b * 1.12) ? vec3(1.0) : v_tint;
  vec3 al = pow(c.rgb, vec3(2.2)) * tn * tn; al = mix(vec3(lum(al)), al, 0.95 - 0.15 * smoothstep(0.0, 0.25, al.g - max(al.r, al.b)));   // 絵の色を 少し おちつかせる（とくに あざやかな緑）
  bool plant = ty == 2.0;
  float fs = plant ? 0.92 : (ng.y > 0.5 ? 1.0 : ng.y < -0.5 ? 0.5 : abs(ng.z) > 0.5 ? 0.83 : 0.66), ao = clamp(v_l.z / fs, 0.0, 1.0); ao = mix(ao, ao * ao, 0.55);
  vec3 n = ng;
  #if LV >= 2
  if (v_mat.b > 0.02 && d < 40.0) {   // 絵の明るさを 高さとみなして、ドットごとの でこぼこを作る
    ivec3 q = ivec3(clamp(v_uvl.xy * 16.0, 0.0, 15.99), v_uvl.z + 0.5);
    float hl = lum(texelFetch(u_tex, ivec3(max(q.x - 1, 0), q.y, q.z), 0).rgb), hr = lum(texelFetch(u_tex, ivec3(min(q.x + 1, 15), q.y, q.z), 0).rgb);
    float hu = lum(texelFetch(u_tex, ivec3(q.x, max(q.y - 1, 0), q.z), 0).rgb), hd = lum(texelFetch(u_tex, ivec3(q.x, min(q.y + 1, 15), q.z), 0).rgb);
    vec2 d1 = dFdx(v_uvl.xy), d2 = dFdy(v_uvl.xy); float dt = d1.x * d2.y - d1.y * d2.x;
    vec3 T = (dp1 * d2.y - dp2 * d1.y) * sign(dt), Bt = (dp2 * d1.x - dp1 * d2.x) * sign(dt);
    T = T / max(length(T), 1e-6); Bt = Bt / max(length(Bt), 1e-6);
    n = normalize(ng - (T * (hr - hl) + Bt * (hd - hu)) * v_mat.b * 2.6 * (1.0 - smoothstep(22.0, 40.0, d)));
  }
  #endif
  if (plant) n = vec3(0.0, 1.0, 0.0);
  float sh = shadowAt(v_p, plant ? vec3(0.0) : ng, lit, dither) * max(smoothstep(0.0, 0.2, v_l.x), seaK() * 0.85), cs = cloudSh(v_p);
  float nl = max(dot(n, sunD.xyz), 0.0);
  vec3 v = v_p / d;
  if (ty == 1.0) nl = max(nl, 0.0) * 0.72 + 0.28 + pow(max(dot(v, sunD.xyz), 0.0), 3.0) * 0.8;      // 葉は 光をすかす
  else if (plant) nl = 0.55 * nl + 0.25 + pow(max(dot(v, sunD.xyz), 0.0), 3.0) * 0.7;
  float wet = ambD.w * smoothstep(0.88, 0.98, v_l.x) * step(0.5, ng.y) * (plant || ty == 1.0 ? 0.0 : 1.0);
  al *= 1.0 - 0.38 * wet;
  vec3 sun = sunC.rgb * sunD.w * sh * cs;
  vec3 L = skyLight(v_l.x, n) * ao + sun * nl * mix(ao, 1.0, 0.7) + vec3(fogC.a) * ao;
  L += sunC.rgb * sunD.w * pow(v_l.x, 6.0) * 0.07 * cs * (0.6 - 0.4 * n.y);   // 地面からの 照り返し
  vec3 bn = n;
  float bk = 1.0;
  #if LV >= 2
  { float b1 = dFdx(v_l.y), b2 = dFdy(v_l.y); vec3 gr = cross(dp2, ng) * b1 + cross(ng, dp1) * b2; float gl2 = length(gr);
    if (gl2 > 1e-9 && !plant) { vec3 ld = normalize(gr / gl2 * 0.75 * sign(dot(cross(dp1, dp2), ng)) + ng * 0.8); bk = clamp(dot(n, ld) / max(dot(ng, ld), 0.3), 0.45, 1.7); } }
  #endif
  vec3 bl = blockLight(v_l.y, v_p, n); L += bl * ao * bk;
  if (fog.z > 0.5 && fog.z < 1.5) {   // 水の中：ゆらめく光の あみ目と、深さで青くなる色
    vec2 q = (v_p.xz + cam.xz) * 0.9 + sunD.xz * 3.0; float t2 = cam.w * 0.6, c1 = abs(vn2(q + vec2(t2, 0.0)) - 0.5), c2 = abs(vn2(q * 1.3 + vec2(-t2 * 0.8, t2 * 0.5)) - 0.5);
    L += sun * max(ng.y, 0.15) * pow(1.0 - min(c1 + c2, 1.0), 8.0) * 1.6; L *= mix(vec3(1.0), vec3(0.42, 0.85, 0.95), fog.z > 1.1 ? 0.5 : 0.8);
  }
  vec3 col = al * L;
  // つや
  float gs = max(v_mat.r, wet * 0.75);
  if (gs > 0.08 && d < 70.0) {
    vec3 H = normalize(sunD.xyz - v); float e = mix(12.0, 220.0, gs * gs);
    float fr = 0.04 + 0.96 * pow(1.0 - clamp(dot(ng, -v), 0.0, 1.0), 5.0);
    vec3 F = ty == 5.0 ? al * 1.4 : vec3(mix(0.05, 0.5, fr));
    col += F * sun * pow(max(dot(n, H), 0.0), e) * (e * 0.045) * gs;
    if (gs > 0.35) col += (ty == 5.0 ? al : vec3(1.0)) * skyCol(normalize(reflect(v, n) * vec3(1.0, 1.0, 1.0) + vec3(0.0, 0.05, 0.0))) * pow(v_l.x, 4.0) * (ty == 5.0 ? 0.5 : fr * 0.8 + 0.03) * gs;
    col += F * bl * pow(max(dot(n, -v), 0.0), 18.0) * 0.55 * gs;
  }
  if (v_mat.g > 0.01) { float m = max(c.r, max(c.g, c.b)); col += al * v_mat.g * smoothstep(0.45, 0.95, m) * (ty == 6.0 ? 3.4 : 5.0) * flick(); }
  col = fogMix(col, v_p, smoothstep(0.0, 0.7, v_l.x));
  o = vec4(col, ${mode === 2 ? 'ty == 4.0 ? min(1.0, c.a + 0.25 * pow(1.0 - abs(dot(ng, v)), 3.0)) : c.a' : '1.0'});
}`;

// 動く物（生き物・落とし物・手・粒）。a_sky＝その明るさのうち 空からの分
const VS_G_DYN = `#version 300 es
precision highp float;
layout(location=0) in vec3 a_pos; layout(location=1) in vec2 a_uv; layout(location=2) in float a_layer; layout(location=3) in vec4 a_color; layout(location=4) in float a_sky;
uniform mat4 u_vp; out vec2 v_uv; out float v_layer; out vec4 v_color; out vec3 v_p; out float v_sky;
void main(){ v_uv = a_uv; v_layer = a_layer; v_color = a_color; v_p = a_pos; v_sky = a_sky; gl_Position = u_vp * vec4(a_pos, 1.0); }`;
const FS_G_DYN = (LV) => `#version 300 es
#define LV ${LV}
precision highp float; precision mediump sampler2DArray;
${G_FRAME}
uniform sampler2DArray u_tex; uniform sampler2D u_tex2; uniform int u_mode; uniform vec4 u_opt; uniform vec3 u_inv;   // u_opt：x 光る倍率（>0 なら 光を計算しない）、y 手、z 空の明るさの逆数、w きり
in vec2 v_uv; in float v_layer; in vec4 v_color; in vec3 v_p; in float v_sky; out vec4 o;
${G_SKY}${G_SHADOW}${G_LIGHT}
void main(){
  vec4 c = v_color;
  if (u_mode == 1) c *= textureLod(u_tex, vec3(v_uv, v_layer), 0.0); else if (u_mode == 2) c *= texture(u_tex2, v_uv);
  if (c.a < 0.05) discard;
  vec3 col = pow(max(c.rgb, 0.0), vec3(2.2));
  if (u_opt.x > 0.0) col *= u_opt.x;
  else {
    bool hand = u_opt.y > 0.5;
    vec3 n = normalize(cross(dFdx(v_p), dFdy(v_p))); if (dot(n, v_p) > 0.0) n = -n;
    vec3 p = hand ? vec3(0.0, -0.25, 0.0) : v_p;
    if (hand) n = normalize((vec4(n, 0.0) * mat4(1.0)).xyz);
    float sh = shadowAt(p, hand ? vec3(0.0) : n, 0.6, 0.3) * cloudSh(p), nl = hand ? 0.35 + 0.5 * max(n.y, 0.0) + 0.3 * max(-n.x, 0.0) : max(dot(n, sunD.xyz), 0.0) * 0.8 + 0.1;
    vec3 S = (mix(ambD.rgb, ambU.rgb, 0.5 + 0.5 * n.y) + sunC.rgb * sunD.w * sh * nl) * u_inv;
    float hl = max(0.0, held.w - length(p)) / 15.0; vec3 H = hand ? held.rgb * step(0.5, held.w) * 0.5 : held.rgb * hl * hl;
    col = col * mix(vec3(2.1 * flick()), S, v_sky) + col * H;
  }
  if (u_opt.w > 0.5) col = fogMix(col, v_p, 1.0);
  o = vec4(col, c.a);
}`;
const FS_G_DYNSH = `#version 300 es
precision mediump float; precision mediump sampler2DArray; uniform sampler2DArray u_tex; uniform sampler2D u_tex2; uniform int u_mode; in highp vec2 v_uv; in highp float v_layer; in highp vec4 v_color;
void main(){ float a = v_color.a; if (u_mode == 1) a *= textureLod(u_tex, vec3(v_uv, v_layer), 0.0).a; else if (u_mode == 2) a *= texture(u_tex2, v_uv).a; if (a < 0.5) discard; }`;

const VS_G_FS = `#version 300 es
layout(location=0) in vec2 a_pos; out vec2 v_uv; void main(){ v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.99999, 1.0); }`;
const FS_G_SKY = (LV) => `#version 300 es
#define LV ${LV}
precision highp float; precision mediump sampler2DArray;
${G_FRAME}${G_SKY}
uniform float u_dim; in vec2 v_uv; out vec4 o;
void main(){
  vec4 q = inv * vec4(v_uv * 2.0 - 1.0, 1.0, 1.0); vec3 d = normalize(q.xyz / q.w), c = skyCol(d);
  if (fog.z > 0.5 || (fog.w > 0.5 && fog.w < 1.5)) { o = vec4(c, 1.0); return; }
  vec3 S = disc.xyz, X = normalize(cross(S, vec3(0.0, 0.0, 1.0))), Y = cross(X, S);   // 太陽といっしょに回る向き
  float up = smoothstep(0.0, 0.22, d.y);
  if (hor.w > 0.02 && d.y > 0.0) {
    vec3 r = vec3(dot(d, X), dot(d, Y), dot(d, S)), g = floor(r * 190.0); float h = h13(g);
    float tw = 0.6 + 0.4 * sin(cam.w * (1.5 + h * 3.0) + h * 900.0), big = step(0.9995, h);
    vec3 sc = mix(vec3(0.65, 0.78, 1.0), vec3(1.0, 0.85, 0.65), h13(g + 7.0));
    c += sc * step(0.9978, h) * tw * hor.w * up * u_dim * (0.55 + big * 2.2);
    // 天の川
    float b = dot(r, normalize(vec3(0.55, 0.75, 0.35))), mw = exp(-b * b * 26.0); vec2 mq = vec2(atan(r.x, r.z) * 5.0, b * 9.0);
    mw *= 0.35 + 0.9 * vn2(mq * 1.3) * vn2(mq * 3.7 + 4.0);
    c += vec3(0.055, 0.06, 0.1) * mw * hor.w * up * u_dim;
    c += vec3(0.8, 0.85, 1.0) * step(0.9972, h13(floor(r * 330.0))) * mw * hor.w * 0.55 * up * u_dim;
    // 流れ星（ときどき）
    float k = floor(cam.w / 6.0), f = fract(cam.w / 6.0) * 6.0; 
    if (h12(vec2(k, 3.0)) > 0.45 && f < 0.7) { vec3 a = normalize(vec3(h12(vec2(k, 1.0)) - 0.5, 0.35 + 0.4 * h12(vec2(k, 2.0)), h12(vec2(k, 5.0)) - 0.5)), m = normalize(vec3(h12(vec2(k, 7.0)) - 0.5, -0.35, h12(vec2(k, 8.0)) - 0.5));
      vec3 e = a + m * f * 0.7; float al2 = dot(d - e, m), ds = length(d - e - m * al2); c += vec3(0.9, 0.95, 1.0) * step(al2, 0.0) * exp(al2 * 9.0) * smoothstep(0.004, 0.0015, ds) * (1.0 - f / 0.7) * 1.6 * hor.w * u_dim; }
    // オーロラ
    if (glow.a > 0.01) { float a = 0.0, j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); for (int i = 0; i < 12; i++) { float q2 = (float(i) + j) * 0.583; vec3 z = d * ((9.0 + q2 * 0.75) / max(d.y, 0.08)); float w = vn2(z.xz * 0.16 + vec2(cam.w * 0.03, 0.0)); float l = pow(1.0 - abs(w - 0.5) * 2.0, 14.0) * vn2(z.xz * 0.9 + cam.w * 0.12); a += l * (1.0 - q2 / 8.0) * 0.583; }
      c += mix(vec3(0.05, 0.85, 0.42), vec3(0.45, 0.2, 0.9), smoothstep(0.25, 0.8, d.y)) * a * 0.22 * glow.a * smoothstep(0.08, 0.3, d.y) * hor.w * u_dim; }
  }
  float sd = dot(d, S);
  if (d.y > -0.04) {
    float vis = smoothstep(-0.04, 0.0, d.y) * u_dim;
    if (sd > 0.5) { vec2 p = vec2(dot(d, X), dot(d, Y)) / sd / 0.085; float m = max(abs(p.x), abs(p.y));   // 四角い太陽
      float px = max(abs(floor(p.x * 8.0) + 0.5), abs(floor(p.y * 8.0) + 0.5)) / 8.0;
      vec3 sc = mix(vec3(1.0, 0.95, 0.8), vec3(1.0, 0.5, 0.18), clamp(1.0 - S.y * 3.0, 0.0, 1.0));
      if (px < 1.0) c = mix(c, sc * mix(7.0, 3.6, smoothstep(0.45, 1.0, px)), vis); }
    else if (sd < -0.5) { vec2 p = vec2(dot(d, X), dot(d, Y)) / -sd / 0.075, g = floor(p * 8.0) + 0.5; 
      if (max(abs(g.x), abs(g.y)) < 8.0) { float ph = disc.w; float r2 = length(g) / 8.4;
        float cr = 0.72 + 0.28 * h12(floor((g + 40.0) / 2.0)) - 0.2 * step(0.72, h12(floor((g + 91.0) / 3.0)));
        float tt = cos(ph / 8.0 * 6.2831853), xs = g.x / 8.0 * (ph <= 4.0 ? 1.0 : -1.0), wd = sqrt(max(0.0, 1.0 - g.y * g.y / 72.0));
        float litm = step(-xs, tt * wd + 0.02);
        if (r2 < 1.0) c = mix(c, vec3(0.75, 0.85, 1.0) * cr * mix(0.05, 2.1, litm) * mix(vec3(1.0), vec3(1.5, 0.25, 0.12), ext.y), vis * (0.25 + 0.75 * hor.w)); } }
  }
  o = vec4(max(c, 0.0), 1.0);
}`;
const VS_G_CLOUD = `#version 300 es
precision highp float;
layout(location=0) in vec4 a_pos; ${G_FRAME} uniform vec3 u_off; out vec3 v_p; flat out float v_f;
void main(){ v_p = a_pos.xyz + u_off; v_f = a_pos.w; gl_Position = vp * vec4(v_p, 1.0); }`;
const FS_G_CLOUD = `#version 300 es
precision highp float; ${G_FRAME}${G_SKY}
uniform vec3 u_col; in vec3 v_p; flat in float v_f; out vec4 o;
void main(){
  float d = length(v_p.xz); vec3 v = normalize(v_p);
  float s = v_f < 0.5 ? 1.0 : v_f < 1.5 ? 0.6 : 0.82;
  vec3 c = (ambU.rgb * 0.9 * s + sunC.rgb * sunD.w * (v_f < 0.5 ? 0.42 : v_f < 1.5 ? 0.1 : 0.24 + 0.1 * dot(vec3(v_f < 2.5 ? 1.0 : v_f < 3.5 ? -1.0 : 0.0, 0.0, v_f > 4.5 ? -1.0 : v_f > 3.5 ? 1.0 : 0.0), sunD.xyz))) * u_col;
  c += sunC.rgb * sunD.w * pow(max(dot(v, sunD.xyz), 0.0), 8.0) * 0.35 * u_col;
  float f = smoothstep(180.0, 620.0, d); o = vec4(mix(c, skyCol(v), f * 0.85), 0.86 * (1.0 - smoothstep(420.0, 690.0, d)));
}`;
// すみの影（AO）と 光の筋：半分の大きさで計算する。rgb＝足す光、a＝かける明るさ
const FS_G_RAYS = `#version 300 es
#define LV 1
precision highp float; ${G_FRAME}${G_SKY}${G_SHADOW}
uniform highp sampler2D u_depth; in vec2 v_uv; out vec4 o;
vec3 posAt(vec2 uv){ float z = textureLod(u_depth, uv, 0.0).r; vec4 q = inv * vec4(uv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0); return q.xyz / q.w; }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main(){
  vec3 p = posAt(v_uv); float d = length(p), dn = ign(gl_FragCoord.xy); vec3 v = p / max(d, 0.001);
  float ao = 1.0;
  if (d < 60.0) {
    vec2 px = 2.0 / res.xy; vec3 a = posAt(v_uv + vec2(px.x, 0)), b = posAt(v_uv - vec2(px.x, 0)), e = posAt(v_uv + vec2(0, px.y)), f = posAt(v_uv - vec2(0, px.y));
    vec3 dx = abs(length(a) - d) < abs(length(b) - d) ? a - p : p - b, dy = abs(length(e) - d) < abs(length(f) - d) ? e - p : p - f;
    vec3 n = normalize(cross(dx, dy)); if (dot(n, v) > 0.0) n = -n;
    float R = 0.85, oc = 0.0, sr = min(R / max(d, 0.4) * 0.6, 0.16);
    for (int i = 0; i < 9; i++) {
      float fi = float(i) + 0.5, r = sqrt(fi / 9.0) * sr, th = fi * 2.39996 + dn * 6.2831853; vec2 su = v_uv + vec2(cos(th) * res.y / res.x, sin(th)) * r;
      vec3 s = posAt(su) - p; float l = length(s); oc += max(0.0, dot(s / max(l, 1e-4), n) - 0.12) * (1.0 - smoothstep(R * 0.6, R * 1.7, l));
    }
    ao = clamp(1.0 - oc / 9.0 * 2.0, 0.0, 1.0); ao = mix(ao, 1.0, smoothstep(30.0, 60.0, d));
  }
  vec3 sc = vec3(0.0);
  if (ambU.a > 0.0 && sunD.w > 0.0) {
    float mx = min(d, 72.0), st = mx / 14.0, acc = 0.0; bool uw = fog.z > 0.5;
    for (int i = 0; i < 14; i++) {
      vec3 q = v * (float(i) + dn) * st; vec4 k = sh0 * vec4(q, 1.0); float s;
      if (max(abs(k.x), abs(k.y)) < 0.97) s = texture(u_sh0, k.xyz * 0.5 + 0.5); else { k = sh1 * vec4(q, 1.0); s = texture(u_sh1, k.xyz * 0.5 + 0.5); }
      float h = clamp(1.25 - (q.y + cam.y - 50.0) * 0.028, 0.25, 1.6); acc += s * h * st * (uw ? exp(-length(q) * 0.12) : 1.0);
    }
    float mu = dot(v, sunD.xyz), g = 0.62, ph = 0.4 + 0.7 * (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * mu, 1.5);
    sc = (uw ? vec3(0.25, 0.75, 0.9) * 4.0 : vec3(1.0)) * sunC.rgb * sunD.w * acc * ambU.a * ph;
  }
  o = vec4(sc, ao);
}`;
const FS_G_APPLY = `#version 300 es
precision highp float; ${G_FRAME} uniform sampler2D u_rays; uniform highp sampler2D u_depth; in vec2 v_uv; out vec4 o;
float ld(vec2 uv){ float z = textureLod(u_depth, uv, 0.0).r; return 2.0 * res.z * res.w / (res.w + res.z - (z * 2.0 - 1.0) * (res.w - res.z)); }
void main(){
  float d = ld(v_uv), ws = 0.0; vec4 a = vec4(0.0); vec2 px = 2.0 / res.xy;
  for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) { vec2 u = (floor(v_uv / px - 0.5) + vec2(x, y) + 0.5) * px; float w = 1.0 / (0.02 + abs(ld(u) - d) / d * 8.0); a += textureLod(u_rays, u, 0.0) * w; ws += w; }
  a /= ws; o = vec4(a.rgb, mix(1.0, a.a, 0.85));
}`;
const FS_G_DOWN = `#version 300 es
precision highp float; uniform sampler2D u_src; uniform vec2 u_px; uniform float u_th; in vec2 v_uv; out vec4 o;
void main(){
  vec3 c = texture(u_src, v_uv + u_px * vec2(-1, -1)).rgb + texture(u_src, v_uv + u_px * vec2(1, -1)).rgb + texture(u_src, v_uv + u_px * vec2(-1, 1)).rgb + texture(u_src, v_uv + u_px * vec2(1, 1)).rgb; c *= 0.25;
  if (u_th > 0.0) { float m = max(c.r, max(c.g, c.b)); c *= max(m - u_th, 0.0) / max(m, 1e-4); c = min(c, vec3(24.0)); }
  o = vec4(c, 1.0);
}`;
const FS_G_UP = `#version 300 es
precision highp float; uniform sampler2D u_src; uniform vec2 u_px; in vec2 v_uv; out vec4 o;
void main(){
  vec3 c = texture(u_src, v_uv).rgb * 4.0; for (int i = 0; i < 4; i++) { vec2 e = i == 0 ? vec2(1, 0) : i == 1 ? vec2(-1, 0) : i == 2 ? vec2(0, 1) : vec2(0, -1); c += texture(u_src, v_uv + e * u_px).rgb * 2.0; vec2 f = i == 0 ? vec2(1, 1) : i == 1 ? vec2(-1, 1) : i == 2 ? vec2(1, -1) : vec2(-1, -1); c += texture(u_src, v_uv + f * u_px).rgb; }
  o = vec4(c / 16.0, 1.0);
}`;
const FS_G_COMP = `#version 300 es
precision highp float; ${G_FRAME} uniform sampler2D u_scene; uniform sampler2D u_bloom; uniform vec4 u_post; in vec2 v_uv; out vec4 o;   // u_post：露出・にじみ・あざやかさ・周辺を暗く
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(){
  vec2 uv = v_uv; if (fog.z > 0.5) uv += vec2(sin(uv.y * 22.0 + cam.w * 1.8), cos(uv.x * 18.0 + cam.w * 1.5)) * 0.0022;
  vec3 c = texture(u_scene, uv).rgb + texture(u_bloom, uv).rgb * u_post.y;
  c *= u_post.x; vec2 q = v_uv - 0.5; c *= 1.0 - dot(q, q) * u_post.w;
  { float l0 = dot(c, vec3(0.25, 0.6, 0.15)); c = mix(c, vec3(l0), 0.06); }
  c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);   // 明るすぎる所を なめらかに おさえる
  c = clamp(c, 0.0, 1.0); float l = dot(c, vec3(0.3, 0.59, 0.11)); c = max(mix(vec3(l), c, u_post.z), 0.0);
  c = pow(c, vec3(1.0 / 2.2)); c += (h12(gl_FragCoord.xy + fract(cam.w) * 61.0) - 0.5) / 255.0;
  o = vec4(c, dot(c, vec3(0.3, 0.59, 0.11)));
}`;
const FS_G_FXAA = `#version 300 es
precision highp float; uniform sampler2D u_src; uniform vec2 u_px; in vec2 v_uv; out vec4 o;
void main(){
  vec4 m = texture(u_src, v_uv); float n = texture(u_src, v_uv + vec2(0, u_px.y)).a, s = texture(u_src, v_uv - vec2(0, u_px.y)).a, e = texture(u_src, v_uv + vec2(u_px.x, 0)).a, w = texture(u_src, v_uv - vec2(u_px.x, 0)).a;
  float mx = max(m.a, max(max(n, s), max(e, w))), mn = min(m.a, min(min(n, s), min(e, w))), rg = mx - mn;
  if (rg < max(0.06, mx * 0.16)) { o = vec4(m.rgb, 1.0); return; }
  float ne = texture(u_src, v_uv + u_px).a, sw = texture(u_src, v_uv - u_px).a, nw = texture(u_src, v_uv + u_px * vec2(-1, 1)).a, se = texture(u_src, v_uv + u_px * vec2(1, -1)).a;
  vec2 d = vec2((sw + se) - (nw + ne), (nw + sw) - (ne + se)); d = vec2(d.x, d.y);
  float rm = 1.0 / (min(abs(d.x), abs(d.y)) + max((ne + nw + se + sw) * 0.03, 0.008)); d = clamp(d * rm, -6.0, 6.0) * u_px;
  vec3 a = 0.5 * (texture(u_src, v_uv + d * (1.0 / 3.0 - 0.5)).rgb + texture(u_src, v_uv + d * (2.0 / 3.0 - 0.5)).rgb);
  vec3 b = a * 0.5 + 0.25 * (texture(u_src, v_uv - d * 0.5).rgb + texture(u_src, v_uv + d * 0.5).rgb); float lb = dot(b, vec3(0.3, 0.59, 0.11));
  o = vec4(lb < mn || lb > mx ? a : b, 1.0);
}`;

// ---------------- 準備 ----------------
function gfxProg(name, vs, fs, names) {
  const pr = compileProg(vs, fs, names), bi = gl.getUniformBlockIndex(pr.p, 'Frame');
  if (bi !== gl.INVALID_INDEX) gl.uniformBlockBinding(pr.p, bi, 0);
  gl.useProgram(pr.p);
  // 絵の差しこみ口の番号は 固定
  const S = { u_tex: 0, u_tex2: 1, u_cloud: 2, u_mat: 3, u_sh0: 4, u_sh1: 5, u_scene: 6, u_depth: 7, u_rays: 8, u_bloom: 8, u_src: 8 };
  for (const k in S) { const l = gl.getUniformLocation(pr.p, k); if (l) gl.uniform1i(l, S[k]); }
  GFX.prog[name] = pr; return pr;
}
// 段階を変える。作れなかったら 1つ下へ
function gfxSet(lv) {
  if (!gl) return;
  if (lv > 0 && !GFX.ok) {
    GFX.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    if (!GFX.hdr) { GFX.err = 'この端末は きれいな描き方に対応していません'; lv = 0; }
  }
  if (lv > 0 && !GFX.prog['t0_' + lv]) {
    try {
      const T = ['u_off', 'u_tint'], P = GFX.prog;
      if (!GFX.ok) {
        buildMat();
        gfxProg('sO', VS_G_TERRAIN(true), FS_G_SHADOW(false), ['u_off', 'u_svp']); gfxProg('sC', VS_G_TERRAIN(true), FS_G_SHADOW(true), ['u_off', 'u_svp']);
        gfxProg('sD', VS_G_DYN, FS_G_DYNSH, ['u_vp', 'u_mode']);
        gfxProg('cloud', VS_G_CLOUD, FS_G_CLOUD, ['u_off', 'u_col']);
        gfxProg('down', VS_G_FS, FS_G_DOWN, ['u_px', 'u_th']); gfxProg('up', VS_G_FS, FS_G_UP, ['u_px']);
        gfxProg('comp', VS_G_FS, FS_G_COMP, ['u_post']); gfxProg('fxaa', VS_G_FS, FS_G_FXAA, ['u_px']);
        GFX.ubo = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, GFX.ubo); gl.bufferData(gl.UNIFORM_BUFFER, GFX.ub.byteLength, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, GFX.ubo);
        GFX.none = gl.createTexture(); buildCloudMesh(); GFX.ok = true;
      }
      for (let m = 0; m < 3; m++) gfxProg('t' + m + '_' + lv, VS_G_TERRAIN(false), FS_G_TERRAIN(m, lv), T);
      gfxProg('dyn_' + lv, VS_G_DYN, FS_G_DYN(lv), ['u_vp', 'u_mode', 'u_opt', 'u_inv']); gfxProg('sky_' + lv, VS_G_FS, FS_G_SKY(lv), ['u_dim']);
      if (lv > 1) { gfxProg('rays', VS_G_FS, FS_G_RAYS, []); gfxProg('apply', VS_G_FS, FS_G_APPLY, []); }
    } catch (e) { console.warn('gfx', lv, e); GFX.err = String(e && e.message || e); gfxSet(lv - 1); return; }
  }
  if (lv !== GFX.lv) { GFX.lv = lv; gfxFree(); }
  // 動く物の 面ごとの明るさ：きれいな描き方では 光の向きから計算するので、もとの差を 弱くする
  const F = lv ? [0.93, 0.93, 1, 0.86, 0.97, 0.97] : [0.66, 0.66, 1, 0.5, 0.83, 0.83]; for (let i = 0; i < 6; i++) FACE_SHADE[i] = F[i];
}
function gfxFree() {
  for (const k in GFX.fb) gl.deleteFramebuffer(GFX.fb[k]); for (const k in GFX.tex) gl.deleteTexture(GFX.tex[k]);
  GFX.fb = {}; GFX.tex = {}; GFX.bloom = []; GFX.w = GFX.h = 0; GFX.sh = [null, null];
}
function gfxTex(name, w, h, ifmt, fmt, type, linear) {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, null); texNear(linear); GFX.tex[name] = t; return t;
}
function gfxFb(name, color, depth) {
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  if (color) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0); else { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
  if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  const s = gl.checkFramebufferStatus(gl.FRAMEBUFFER); if (s !== gl.FRAMEBUFFER_COMPLETE) throw new Error('描く場所を作れませんでした ' + name + ' ' + s);
  GFX.fb[name] = f; return f;
}
function gfxTargets(w, h) {
  if (GFX.w === w && GFX.h === h) return;
  gfxFree(); GFX.w = w; GFX.h = h;
  const H = [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT], D = [gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT];
  gfxFb('main', gfxTex('main', w, h, ...H, true), gfxTex('mainD', w, h, ...D)); gfxFb('copy', gfxTex('copy', w, h, ...H, true), gfxTex('copyD', w, h, ...D));
  gfxFb('ldr', gfxTex('ldr', w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, true), null);
  const hw = Math.max(2, w >> 1), hh = Math.max(2, h >> 1);
  if (GFX.lv > 1) gfxFb('rays', gfxTex('rays', hw, hh, ...H), null);
  let bw = hw, bh = hh;
  for (let i = 0; i < 6 && bw > 8 && bh > 8; i++) { gfxFb('b' + i, gfxTex('b' + i, bw, bh, ...H, true), null); GFX.bloom.push([bw, bh]); bw >>= 1; bh >>= 1; }
  const S = GFX.shN = GFX.lv > 1 ? 2048 : 1536;
  for (let i = 0; i < 2; i++) {
    const t = gfxTex('sh' + i, S, S, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    gfxFb('sh' + i, null, t);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
// 立体の雲：もとの雲の模様（128×128）を 箱の集まりにする
function buildCloudMesh() {
  const N = 128, S = 12, T = 5, d = R.cloudData, v = [], on = (x, z) => d[((z + N) % N) * N + ((x + N) % N)] > 0, q = (f, ...p) => { for (let k = 0; k < 4; k++) v.push(p[k * 3], p[k * 3 + 1], p[k * 3 + 2], f); };
  for (let z = 0; z < N; z++) {
    for (let x = 0; x < N; x++) {
      if (!on(x, z)) continue; let e = x + 1; while (e < N && on(e, z)) e++;   // 横に つながった分は 1まいに
      const a = x * S, b = e * S, c = z * S, g = c + S;
      q(0, a, T, g, b, T, g, b, T, c, a, T, c); q(1, a, 0, c, b, 0, c, b, 0, g, a, 0, g);
      if (!on(e, z)) q(2, b, 0, g, b, 0, c, b, T, c, b, T, g); if (!on(x - 1, z)) q(3, a, 0, c, a, 0, g, a, T, g, a, T, c);
      x = e - 1;
    }
    for (const [dz, f] of [[1, 4], [-1, 5]]) for (let x = 0; x < N; x++) {
      if (!on(x, z) || on(x, z + dz)) continue; let e = x + 1; while (e < N && on(e, z) && !on(e, z + dz)) e++;
      const a = x * S, b = e * S, g = dz > 0 ? (z + 1) * S : z * S;
      if (dz > 0) q(f, a, 0, g, b, 0, g, b, T, g, a, T, g); else q(f, b, 0, g, a, 0, g, a, T, g, b, T, g);
      x = e - 1;
    }
  }
  const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, R.quadIdx); gl.bindVertexArray(null);
  GFX.cloud = { vao, n: Math.min(v.length / 16, R.maxQuads) };
}

// ---------------- 空と光の色 ----------------
// 太陽の高さ s から、空・直接の光・まわりの光を決める（すべて リニア）
function gfxSkyVals(world) {
  const sk = R.sky, o = GFX.sky || (GFX.sky = {}), wa = R.wx || 0, st = R.wxStorm || 0, fl = R.flash || 0;
  o.aur = 0; o.haze = 0;
  if (world.dim === 1) { Object.assign(o, { zen: lin3([0.3, 0.08, 0.05]), hor: lin3([0.3, 0.08, 0.05]), glow: [0, 0, 0], sunC: [0, 0, 0], sunK: 0, ambU: [0.13, 0.055, 0.045], ambD: [0.34, 0.12, 0.05], dir: [0, 1, 0], disc: [0, -1, 0], day: 0, night: 0, phase: 0, minL: 0.055 }); return o; }
  if (world.dim >= 2) { const l = Math.hypot(0.42, 0.75, 0.5); Object.assign(o, { zen: [0.004, 0.002, 0.014], hor: [0.022, 0.01, 0.055], glow: [0.05, 0.02, 0.1], sunC: [0.62, 0.5, 1], sunK: 0.6, ambU: [0.2, 0.16, 0.36], ambD: [0.12, 0.08, 0.2], dir: [0.42 / l, 0.75 / l, 0.5 / l], disc: [-0.42 / l, -0.75 / l, -0.5 / l], day: 0, night: 1, phase: 0, minL: 0.012, haze: 0.0009, aur: 0.8 }); return o; }
  const ang = world.time / 24000 * Math.PI * 2, s = Math.sin(ang), z = 0.4, l = Math.hypot(Math.cos(ang), s, z), D = [Math.cos(ang) / l, s / l, z / l], day = smoothstep(-0.12, 0.28, s), dusk = Math.max(0, 1 - Math.abs(s - 0.03) / 0.34), nite = 1 - smoothstep(-0.3, 0.0, s);
  o.day = day; o.night = nite; o.disc = D;
  let zen = lerp3([0.0028, 0.0045, 0.0155], [0.075, 0.24, 0.78], day), hor = lerp3([0.0085, 0.0145, 0.04], [0.42, 0.68, 1.0], day);
  hor = lerp3(hor, [0.92, 0.36, 0.14], dusk * 0.62 * smoothstep(-0.3, 0.02, s)); zen = lerp3(zen, [0.11, 0.12, 0.33], dusk * 0.5 * smoothstep(-0.35, 0.05, s));
  const g = dusk * smoothstep(-0.28, 0.0, s); o.glow = [0.12 * day + 0.8 * g, 0.11 * day + 0.24 * g, 0.09 * day + 0.045 * g];
  if (s > -0.02) { const k = smoothstep(-0.02, 0.14, s), w = smoothstep(0.02, 0.5, s); o.dir = D; o.sunC = [1.0, lerp(0.42, 0.91, w), lerp(0.13, 0.74, w)]; o.sunK = 2.9 * k; }
  else { const k = smoothstep(0.06, 0.24, -s); o.dir = [-D[0], -D[1], -D[2]]; o.sunC = [0.42, 0.6, 1]; o.sunK = 0.36 * k * (0.5 + 0.5 * Math.abs(4 - (world.day | 0) % 8) / 4); }
  o.phase = (world.day | 0) % 8;
  o.ambU = lerp3([0.03, 0.045, 0.098], [0.42, 0.56, 0.84], day); o.ambD = lerp3([0.018, 0.026, 0.05], [0.27, 0.27, 0.24], day);
  o.ambU = lerp3(o.ambU, [0.42, 0.33, 0.42], dusk * 0.4 * day);
  o.haze = lerp(0.0011, 0.0008, smoothstep(0.1, 0.6, Math.abs(s))) * (1 + wa) * (s > 0 ? 1 : 1.6);
  if (wa > 0) {
    const gy = lerp3([0.006, 0.0085, 0.015], [0.25, 0.29, 0.35], day), k = wa * 0.92, dk = 1 - 0.45 * st;
    zen = lerp3(zen, gy.map(v => v * 0.6 * dk), k); hor = lerp3(hor, gy.map(v => v * dk), k); o.glow = o.glow.map(v => v * (1 - wa * 0.95)); o.sunK *= 1 - wa * 0.93;
    o.ambU = lerp3(o.ambU, lerp3([0.02, 0.027, 0.05], [0.42, 0.47, 0.54], day).map(v => v * (1 - 0.35 * st)), k);
    if (fl > 0) { zen = lerp3(zen, [0.7, 0.75, 1], fl * 0.6); hor = lerp3(hor, [0.8, 0.85, 1], fl * 0.6); o.ambU = o.ambU.map(v => v + fl * 1.1); }
  }
  const moon = R.moonRed || 0;   // 赤い月の夜
  if (moon > 0 && nite > 0) { const k = moon * nite; zen = lerp3(zen, [0.03, 0.003, 0.006], k * 0.8); hor = lerp3(hor, [0.12, 0.012, 0.012], k * 0.8); o.ambU = lerp3(o.ambU, [0.075, 0.022, 0.028], k); if (s <= -0.02) { o.sunC = lerp3(o.sunC, [1, 0.2, 0.13], k); o.sunK *= 1 + k * 0.6; } }
  if (nite > 0.5 && R.aurora) o.aur = R.aurora * (1 - wa);
  o.zen = zen; o.hor = hor; o.minL = 0;
  return o;
}
// 影の地図：光の向きから見た 四角いはんい。点の大きさに そろえて動かす（ちらつき防止）
function shadowCam(i, cam, dir) {
  const S = GFX.sh[i] || (GFX.sh[i] = { m: m4(), pl: new Float32Array(24) }), r = SHR[i], N = GFX.shN;
  let X = [dir[2], 0, -dir[0]], l = Math.hypot(X[0], X[2]); if (l < 1e-3) X = [1, 0, 0]; else X = [X[0] / l, 0, X[2] / l];
  const Y = [dir[1] * X[2] - dir[2] * X[1], dir[2] * X[0] - dir[0] * X[2], dir[0] * X[1] - dir[1] * X[0]];
  const fw = i ? 0 : r * 0.55, cx = cam.x - Math.sin(cam.yaw) * Math.cos(cam.pitch) * fw, cy = cam.y + Math.sin(cam.pitch) * fw, cz = cam.z - Math.cos(cam.yaw) * Math.cos(cam.pitch) * fw, t = 2 * r / N;
  S.X = X; S.Y = Y; S.D = dir; S.cx = Math.round((cx * X[0] + cy * X[1] + cz * X[2]) / t) * t; S.cy = Math.round((cx * Y[0] + cy * Y[1] + cz * Y[2]) / t) * t; S.cz = cx * dir[0] + cy * dir[1] + cz * dir[2]; S.r = r;
  return S;
}
function shadowMat(S, cam) {   // カメラからの位置 → 影の地図の場所（-1〜1）
  const m = S.m, k = 1 / S.r, Zr = 190, X = S.X, Y = S.Y, D = S.D, dot = (a) => cam.x * a[0] + cam.y * a[1] + cam.z * a[2];
  m[0] = X[0] * k; m[4] = X[1] * k; m[8] = X[2] * k; m[12] = (dot(X) - S.cx) * k; m[1] = Y[0] * k; m[5] = Y[1] * k; m[9] = Y[2] * k; m[13] = (dot(Y) - S.cy) * k;
  m[2] = -D[0] / Zr; m[6] = -D[1] / Zr; m[10] = -D[2] / Zr; m[14] = -(dot(D) - S.cz) / Zr; m[3] = m[7] = m[11] = 0; m[15] = 1; return m;
}

// ---------------- 1コマ描く ----------------
const FULL = () => { gl.bindVertexArray(R.fsVao); gl.drawArrays(gl.TRIANGLES, 0, 3); };
const bindT = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };
function gfxFrame(world, cam, viewR, under, drawHand) {
  const lv = GFX.lv, P = GFX.prog, V = gfxSkyVals(world), wa = R.wx || 0, U = GFX.ub;
  gfxTargets(R.w, R.h); GFX.frame++; farUpdate(world, cam);
  // 目のなれ：暗い所では 少し明るく見える
  { const L = world.getLightRaw(Math.floor(cam.x), clamp(Math.floor(cam.y), 0, CH - 1), Math.floor(cam.z)), s = Math.max(Math.pow(0.8, 15 - (L >> 4)), R.openW ? 0.75 : 0), out = s * (0.12 + 0.88 * V.day), b = Math.pow(0.8, 15 - (L & 15)) * 0.5, want = world.dim ? 1.25 : lerp(1.7, 0.86, Math.min(1, Math.max(out, b) * 1.15)); GFX.expo += (want - GFX.expo) * Math.min(1, (GFX.dt || 0.016) * (want < GFX.expo ? 2.2 : 0.7)); if (GFX.frame < 3 || GFX.snap) { GFX.expo = want; GFX.snap = false; } }
  { let m = 0; for (const [a, b] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) { const y = clamp(Math.floor(cam.y), 0, CH - 1); m = Math.max(m, world.getLightRaw(Math.floor(cam.x) + a, y, Math.floor(cam.z) + b) >> 4); } const w = world.dim ? 1 : smoothstep(0, 9, m); GFX.eyeS = GFX.eyeS === undefined || GFX.frame < 3 ? w : GFX.eyeS + (w - GFX.eyeS) * Math.min(1, (GFX.dt || 0.016) * 2.5); }
  const far = viewR * 16; let f0 = far * 0.6, f1 = far - 5;
  if (R.farOn && !under && !world.dim) { f0 = R.farR * 0.35; f1 = R.farR * 0.97; }
  if (wa > 0 && !under) { f0 *= 1 - 0.55 * wa; f1 *= 1 - 0.25 * wa; }
  if (world.dim === 1) { f0 = Math.min(f0, 10); f1 = Math.min(f1, 86); }
  let fogC = under === 1 ? [0.004 + 0.012 * V.day, 0.014 + 0.115 * V.day, 0.03 + 0.17 * V.day] : under === 2 ? [1.6, 0.32, 0.02] : V.hor;
  const openW = R.openW > 0;
  if (openW) { f0 = 0; f1 = 62; const k = Math.max(0.3, Math.exp((cam.y - 49) * 0.045)); fogC = [0.008 + 0.014 * V.day, 0.022 + 0.15 * V.day, 0.04 + 0.23 * V.day].map(v => v * k); }
  else if (under === 1) { f0 = 0; f1 = 34; const sl = world.getLightRaw(Math.floor(cam.x), clamp(Math.floor(cam.y), 0, CH - 1), Math.floor(cam.z)) >> 4, k = 0.25 + 0.75 * Math.pow(0.86, 15 - sl); fogC = fogC.map(v => v * k); } else if (under === 2) { f0 = 0; f1 = 2; }
  const sunOn = V.sunK > 0.004 && under !== 2;
  if (sunOn) {
    // 影の動きが 細かく ふるえないよう、光の向きは 少しずつ まとめて動かす
    const tk = Math.floor(world.time / 6), key = tk + '|' + world.dim + '|' + (V.dir[1] * 1000 | 0) * 0; if (GFX.dirKey !== key || !GFX.dir) { GFX.dirKey = key; GFX.dir = V.dir.slice(); if (GFX.dir[1] < 0.12) { const h = Math.hypot(GFX.dir[0], GFX.dir[2]), kk = Math.sqrt(1 - 0.0144) / h; GFX.dir = [GFX.dir[0] * kk, 0.12, GFX.dir[2] * kk]; } }
    const farDue = !GFX.sh[1] || GFX.frame % (lv > 1 ? 3 : 4) === 0 || GFX.farDim !== world.dim || GFX.lastDir !== GFX.dirKey && GFX.frame % 2 === 0 || Math.hypot(cam.x - GFX.fx, cam.y - GFX.fy, cam.z - GFX.fz) > 8;
    shadowCam(0, cam, GFX.dir); if (farDue) { shadowCam(1, cam, GFX.dir); GFX.farDim = world.dim; GFX.lastDir = GFX.dirKey; GFX.fx = cam.x; GFX.fy = cam.y; GFX.fz = cam.z; }
    GFX.due = [true, farDue];
  } else GFX.due = [false, false];
  const m0 = GFX.sh[0] ? shadowMat(GFX.sh[0], cam) : R.vp, m1 = GFX.sh[1] ? shadowMat(GFX.sh[1], cam) : R.vp, md = (v, m) => ((v % m) + m) % m;
  const dir = sunOn ? GFX.dir : [0, 1, 0], minL = Math.pow(Math.max(0, R.minLight - (world.dim === 1 ? 0.27 : world.dim === 2 ? 0.07 : world.dim === 3 ? -0.03 : 0)), 1.9) * 0.55 + V.minL;
  U.set(R.vp, 0); U.set(R.invVP, 16); U.set(m0, 32); U.set(m1, 48);
  const S4 = (o, a, b, c, d) => { U[o] = a; U[o + 1] = b; U[o + 2] = c; U[o + 3] = d; };
  S4(64, md(cam.x, 1536), cam.y, md(cam.z, 1536), R.time % 7200); S4(68, dir[0], dir[1], dir[2], sunOn ? V.sunK : 0); S4(72, V.sunC[0], V.sunC[1], V.sunC[2], GFX.shN);
  S4(76, V.ambU[0], V.ambU[1], V.ambU[2], lv > 1 ? V.haze * (R.openW ? 2.5 : under === 1 ? 6 : world.dim ? 1 : GFX.eyeS * GFX.eyeS) : 0); S4(80, V.ambD[0], V.ambD[1], V.ambD[2], WX.snowy ? 0 : wa); S4(84, V.zen[0], V.zen[1], V.zen[2], V.day); S4(88, V.hor[0], V.hor[1], V.hor[2], V.night);
  S4(92, V.glow[0], V.glow[1], V.glow[2], V.aur); S4(96, V.disc[0], V.disc[1], V.disc[2], V.phase); S4(100, f0, f1, openW ? 1.3 : under, world.dim); S4(104, fogC[0], fogC[1], fogC[2], minL); S4(108, ...GFX.held); S4(112, R.w, R.h, 0.06, 900); S4(116, GFX.eyeS, R.moonRed || 0, 0, 0);
  gl.bindBuffer(gl.UNIFORM_BUFFER, GFX.ubo); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, U); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, GFX.ubo);
  if (!R.tintArr) { R.tintArr = new Float32Array(96).fill(1); TINT_RGB.forEach((c, i) => { R.tintArr[i * 3] = c[0]; R.tintArr[i * 3 + 1] = c[1]; R.tintArr[i * 3 + 2] = c[2]; }); }
  bindT(3, GFX.mat); bindT(2, R.texCloud); bindT(1, R.texMob); bindT(4, null); bindT(5, null); bindT(6, null); bindT(7, null); bindT(8, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, R.texArr);
  const list = R.drawList;
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND);
  for (const b of [dynEnt, dynTex, dynCol]) b.upload();
  // ---- 影の地図 ----
  if (sunOn) for (let i = 0; i < 2; i++) {
    if (!GFX.due[i]) continue; const S = GFX.sh[i], m = S.m; extractPlanes(m, S.pl);
    gl.bindFramebuffer(gl.FRAMEBUFFER, GFX.fb['sh' + i]); gl.viewport(0, 0, GFX.shN, GFX.shN); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.4, 3);
    const L = GFX.shList || (GFX.shList = []); let n = 0, vr = Math.min(viewR, Math.ceil(S.r * 1.5 / 16) + 1);
    const pcx = Math.floor(cam.x / 16), pcz = Math.floor(cam.z / 16), cOk = CULL.ok;
    for (let dz = -vr; dz <= vr; dz++) for (let dx = -vr; dx <= vr; dx++) {
      const c = world.getChunk(pcx + dx, pcz + dz); if (!c || !c.meshes) continue; const ox = c.cx * 16 - cam.x, oz = c.cz * 16 - cam.z, cb = cOk ? ((dz + viewR) * CULL.W + dx + viewR) * NSEC : 0;
      for (let s = 0; s < NSEC; s++) { const me = c.meshes[s]; if (!me || cOk && !CULL.seen[cb + s]) continue; const oy = s * 16 - cam.y; if (!boxVisible(S.pl, ox, oy, oz, ox + 16, oy + 16, oz + 16)) continue; const e = L[n] || (L[n] = {}); e.m = me; e.ox = ox; e.oy = oy; e.oz = oz; n++; }
    }
    let pr = P.sO; gl.useProgram(pr.p); gl.uniformMatrix4fv(pr.u.u_svp, false, m);
    for (let k = 0; k < n; k++) { const e = L[k]; if (!e.m.nO) continue; gl.uniform3f(pr.u.u_off, e.ox, e.oy, e.oz); gl.bindVertexArray(e.m.vao); gl.drawElements(gl.TRIANGLES, (e.m.nO >> 2) * 6, gl.UNSIGNED_INT, 0); }
    pr = P.sC; gl.useProgram(pr.p); gl.uniformMatrix4fv(pr.u.u_svp, false, m); gl.disable(gl.CULL_FACE);
    for (let k = 0; k < n; k++) { const e = L[k], q = e.m.nC + (i ? 0 : e.m.nD); if (!q) continue; gl.uniform3f(pr.u.u_off, e.ox, e.oy, e.oz); gl.bindVertexArray(e.m.vao); gl.drawElements(gl.TRIANGLES, (q >> 2) * 6, gl.UNSIGNED_INT, (e.m.nO >> 2) * 24); }
    if (i === 0) { pr = P.sD; gl.useProgram(pr.p); gl.uniformMatrix4fv(pr.u.u_vp, false, m); gl.uniform1i(pr.u.u_mode, 2); dynEnt.quads(); gl.uniform1i(pr.u.u_mode, 1); dynTex.quads(); gl.uniform1i(pr.u.u_mode, 0); dynCol.quads(); }
    gl.disable(gl.POLYGON_OFFSET_FILL); GFX.stats['sh' + i] = n;
  }
  // ---- 本番 ----
  gl.bindFramebuffer(gl.FRAMEBUFFER, GFX.fb.main); gl.viewport(0, 0, R.w, R.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  bindT(4, GFX.tex.sh0); bindT(5, GFX.tex.sh1); gl.activeTexture(gl.TEXTURE0);
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
  let pr = P['sky_' + lv]; gl.useProgram(pr.p); gl.uniform1f(pr.u.u_dim, 1 - wa * 0.95); FULL();
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
  const terr = (mode) => { const q = P['t' + mode + '_' + lv]; gl.useProgram(q.p); gl.uniform3fv(q.u.u_tint, R.tintArr); return q; };
  pr = terr(0);
  for (let i = 0; i < list.length; i++) { const e = list[i]; if (!e.m.nO) continue; gl.uniform3f(pr.u.u_off, e.ox, e.oy, e.oz); gl.bindVertexArray(e.m.vao); gl.drawElements(gl.TRIANGLES, (e.m.nO >> 2) * 6, gl.UNSIGNED_INT, 0); }
  pr = terr(1);
  for (let i = 0; i < list.length; i++) { const e = list[i]; if (!e.m.nC) continue; gl.uniform3f(pr.u.u_off, e.ox, e.oy, e.oz); gl.bindVertexArray(e.m.vao); gl.drawElements(gl.TRIANGLES, (e.m.nC >> 2) * 6, gl.UNSIGNED_INT, (e.m.nO >> 2) * 24); }
  gl.disable(gl.CULL_FACE);
  for (let i = 0; i < list.length; i++) { const e = list[i]; if (!e.m.nD) continue; gl.uniform3f(pr.u.u_off, e.ox, e.oy, e.oz); gl.bindVertexArray(e.m.vao); gl.drawElements(gl.TRIANGLES, (e.m.nD >> 2) * 6, gl.UNSIGNED_INT, ((e.m.nO + e.m.nC) >> 2) * 24); }
  if (!under && !world.dim) farDraw(world, cam, viewR);
  const sL = R.sky.light, inv = sL.map(v => 1 / Math.max(1e-3, lin(v)));
  const dyn = (vp, mode, glowK, hand, fog) => { const q = P['dyn_' + lv]; gl.useProgram(q.p); gl.uniformMatrix4fv(q.u.u_vp, false, vp); gl.uniform1i(q.u.u_mode, mode); gl.uniform4f(q.u.u_opt, glowK, hand, 0, fog); gl.uniform3fv(q.u.u_inv, inv); };
  const own = R.ownMark;   // 自分の目線のとき、自分の体は 影だけに使う
  dyn(R.vp, 2, 0, 0, 1); dynEnt.quads(own && own[0]); dyn(R.vp, 1, 0, 0, 1); dynTex.quads(own && own[1]); dyn(R.vp, 0, 0, 0, 1); dynCol.quads(own && own[2]);
  gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE);
  if (dynCrack.n) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2); dyn(R.vp, 1, 0.35, 0, 0); dynCrack.drawQuads(); gl.disable(gl.POLYGON_OFFSET_FILL); }
  if (dynLine.n) { dyn(R.vp, 0, 1, 0, 0); dynLine.drawLines(); }
  // 雲
  if (R.clouds && !under && !world.dim && GFX.cloud) {
    pr = P.cloud; gl.useProgram(pr.p); const cc = 1 - 0.55 * wa * (0.6 + 0.4 * (R.wxStorm || 0)); gl.uniform3f(pr.u.u_col, cc, cc, cc); gl.enable(gl.CULL_FACE); gl.bindVertexArray(GFX.cloud.vao);
    const T = 1536, bx = -md(cam.x + (R.time % 7200) * 0.9, T), bz = -md(cam.z, T), y = 131 - cam.y;
    for (let pass = 0; pass < 2; pass++) {
      gl.colorMask(!!pass, !!pass, !!pass, false);
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const ex = bx + a * T, ez = bz + b * T; if (ex > 700 || ez > 700 || ex + T < -700 || ez + T < -700) continue; if (!boxVisible(R.planes, ex, y, ez, ex + T, y + 5, ez + T)) continue; gl.uniform3f(pr.u.u_off, ex, y, ez); gl.drawElements(gl.TRIANGLES, GFX.cloud.n * 6, gl.UNSIGNED_INT, 0); }
    }
    gl.colorMask(true, true, true, true); gl.disable(gl.CULL_FACE);
  }
  // ここまでの絵を 写しておく（水のすきとおり・映りこみ・光の筋で使う）
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, GFX.fb.main); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, GFX.fb.copy); gl.blitFramebuffer(0, 0, R.w, R.h, 0, 0, R.w, R.h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, GFX.fb.main); bindT(6, GFX.tex.copy); bindT(7, GFX.tex.copyD); gl.activeTexture(gl.TEXTURE0);
  gl.enable(gl.CULL_FACE); pr = terr(2);
  for (let i = list.length - 1; i >= 0; i--) { const e = list[i]; if (!e.m.nT) continue; gl.uniform3f(pr.u.u_off, e.ox, e.oy, e.oz); gl.bindVertexArray(e.m.vao); gl.drawElements(gl.TRIANGLES, (e.m.nT >> 2) * 6, gl.UNSIGNED_INT, ((e.m.nO + e.m.nC + e.m.nD) >> 2) * 24); }
  gl.disable(gl.CULL_FACE);
  if (dynGlow.n) { gl.depthMask(false); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); dyn(R.vp, 0, 2.2, 0, 0); dynGlow.drawQuads(); gl.depthMask(true); }
  // 光の筋・すみの影
  if (lv > 1) {
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, GFX.fb.rays); gl.viewport(0, 0, R.w >> 1, R.h >> 1); gl.useProgram(P.rays.p); FULL();
    gl.bindFramebuffer(gl.FRAMEBUFFER, GFX.fb.main); gl.viewport(0, 0, R.w, R.h); bindT(8, GFX.tex.rays); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.SRC_ALPHA); gl.useProgram(P.apply.p); FULL(); gl.activeTexture(gl.TEXTURE0);
  }
  gl.disable(gl.BLEND);
  // 手
  if (drawHand && (handTex.n || handCol.n)) {
    gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); m4Perspective(R.tmpA, 70 * Math.PI / 180, R.w / R.h, 0.05, 20);
    dyn(R.tmpA, 1, R.handGlow || 0, 1, 0); handTex.drawQuads(); dyn(R.tmpA, 0, 0, 1, 0); handCol.drawQuads();
  }
  // ---- 仕上げ ----
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); let src = GFX.tex.main, sw = R.w, sh = R.h; const B = GFX.bloom;
  gl.useProgram(P.down.p);
  for (let i = 0; i < B.length; i++) { gl.bindFramebuffer(gl.FRAMEBUFFER, GFX.fb['b' + i]); gl.viewport(0, 0, B[i][0], B[i][1]); bindT(8, src); gl.uniform2f(P.down.u.u_px, 0.5 / sw, 0.5 / sh); gl.uniform1f(P.down.u.u_th, i ? 0 : 1.15 / GFX.expo); FULL(); src = GFX.tex['b' + i]; sw = B[i][0]; sh = B[i][1]; }
  gl.useProgram(P.up.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  for (let i = B.length - 2; i >= 0; i--) { gl.bindFramebuffer(gl.FRAMEBUFFER, GFX.fb['b' + i]); gl.viewport(0, 0, B[i][0], B[i][1]); bindT(8, GFX.tex['b' + (i + 1)]); gl.uniform2f(P.up.u.u_px, 1 / B[i + 1][0], 1 / B[i + 1][1]); FULL(); }
  gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, GFX.fb.ldr); gl.viewport(0, 0, R.w, R.h); bindT(6, GFX.tex.main); bindT(8, GFX.tex.b0 || GFX.none); gl.useProgram(P.comp.p); gl.uniform4f(P.comp.u.u_post, GFX.expo * 0.62 * (0.88 + settings.bright * 0.04), 0.11, 1.04, 0.42); FULL();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, R.w, R.h); bindT(8, GFX.tex.ldr); gl.useProgram(P.fxaa.p); gl.uniform2f(P.fxaa.u.u_px, 1 / R.w, 1 / R.h); FULL();
  bindT(6, null); bindT(7, null); bindT(8, null); gl.activeTexture(gl.TEXTURE0);
}
// 「自動」のとき：はじめは PC＝とてもきれい、スマホ＝きれい。動きが重ければ 1つずつ下げて、この端末で おぼえておく
function gfxDefault() {
  let v = -1; try { v = parseInt(localStorage.getItem('blk_gfx_auto') || '-1', 10); } catch (e) { }
  if (v >= 0 && v <= 2) return v;
  const mob = matchMedia('(pointer: coarse)').matches; return mob ? 1 : 2;
}
// 毎フレーム：2秒ずつ見て、2回つづけて 1秒38コマより少なければ 1つ下げる（読みこみ直後の重さは 数えない）
function gfxAuto(dt) {
  GFX.dt = Math.min(dt, 0.1);
  if (settings.gfx >= 0 || GFX.lv === 0 || document.hidden || R.skip) { GFX.aT = 0; GFX.aN = 0; return; }
  GFX.warm = (GFX.warm || 0) + Math.min(dt, 0.25); if (GFX.warm < 6) return;
  GFX.aT = (GFX.aT || 0) + Math.min(dt, 1); GFX.aN = (GFX.aN || 0) + 1; if (GFX.aT < 2) return;
  const fps = GFX.aN / GFX.aT; GFX.aT = GFX.aN = 0; const lim = settings.fpsCap === 30 ? 22 : 38;
  if (fps < lim) { if (++GFX.bad >= 2) { GFX.bad = 0; GFX.warm = 2; const lv = GFX.lv - 1; try { localStorage.setItem('blk_gfx_auto', String(lv)); } catch (e) { } gfxSet(lv); ui.toast('なめらかに動くように、絵のきれいさを「' + ['かるい', 'きれい'][lv] + '」にしました（設定で変えられます）', 5); } } else GFX.bad = 0;
}
GFX.bad = 0;
