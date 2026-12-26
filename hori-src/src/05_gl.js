// ===== 描画（WebGL2） =====
const rgba = (r, g, b, a = 255) => ((a & 255) << 24 | (b & 255) << 16 | (g & 255) << 8 | (r & 255)) >>> 0;
const WHITE = 0xffffffff;
const R = { cam: { x: 0, y: 0 }, vw: 640, vh: 360, zoom: 2, W: 0, H: 0, zoomSet: 1, quads: 0 };
const VS = `#version 300 es
layout(location=0) in vec2 aP; layout(location=1) in vec2 aU; layout(location=2) in vec4 aC; layout(location=3) in vec4 aM;
uniform vec2 uCam,uView; uniform float uT,uWind; out vec2 vU,vW; out vec4 vC; flat out vec4 vM;
void main(){ vec2 p=aP; if(aM.y>0.){ float s=aM.y*10.; p.x+=s*(sin(uT*1.6+aP.x*.035)*.55+sin(uT*2.9+aP.x*.08)*.25)*(.4+abs(uWind))+s*uWind*.9; }
 vU=aU/2048.; vC=aC; vM=aM; vW=p; vec2 q=(p-uCam)/uView*2.-1.; gl_Position=vec4(q.x,-q.y,0,1); }`;
const FS = `#version 300 es
precision highp float; in vec2 vU,vW; in vec4 vC; flat in vec4 vM; uniform sampler2D uTex,uLight; uniform vec2 uLo,uLs; uniform float uT; uniform int uMode; out vec4 o;
vec3 L(vec2 w){ vec3 c=texture(uLight,(w/16.-uLo)/uLs).rgb; return c*sqrt(c)*1.8; }
vec3 N(vec2 d){ vec2 p=vU*2048.,b=floor(p/64.)*64.; return texture(uTex,(b+clamp(p-b+d,.5,63.5))/2048.).rgb; }
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
void main(){
 if(uMode==2){ vec2 p=floor(vW); vec3 l=L(vW);
  if(vM.w>.5){ float n=ns(p*vec2(.05,.075)+vec2(uT*.13,uT*.09))*.6+ns(p*.13-vec2(uT*.2,0.))*.4; vec3 c=mix(vec3(.72,.12,.05),vec3(1.,.42,.08),smoothstep(.3,.56,n)); c=mix(c,vec3(1.,.8,.3),smoothstep(.6,.76,n)); if(n<.27) c=vec3(.3,.06,.07); c+=vM.x*vec3(.5,.4,.2); o=vec4(c,1.)*vC.a; return; }
  float a=ns(p*vec2(.07,.11)+vec2(uT*.5,uT*.13)), b=ns(p*vec2(.09,.1)-vec2(uT*.4,-uT*.2)); float k=smoothstep(.055,.0,abs(a-b)); vec3 c=vC.rgb+k*vec3(.16,.24,.24); c+=vM.x*vec3(.45,.5,.5); float al=vC.a+vM.x*.35+k*.08; o=vec4(c*(l+.012)*al,al); return; }
 vec4 c=texture(uTex,vU); c.a*=vC.a; if(c.a<.004) discard; vec3 col=c.rgb*vC.rgb; vec3 l=L(vW);
 if(uMode==1){ float hx=dot(N(vec2(1,0))-N(vec2(-1,0)),vec3(.4)), hy=dot(N(vec2(0,1))-N(vec2(0,-1)),vec3(.4));
  vec2 g=vec2(dot(L(vW+vec2(12,0))-L(vW-vec2(12,0)),vec3(.33)),dot(L(vW+vec2(0,12))-L(vW-vec2(0,12)),vec3(.33))); float gl=length(g); g=gl>.001?g/gl*min(1.,gl*3.5):vec2(0); l*=clamp(1.+dot(-vec2(hx,hy),g)*2.4,.45,1.9); }
 col*=mix(l,vec3(1),vM.x); col=mix(col,vec3(1),vM.z); o=vec4(col*c.a,c.a*(1.-vM.w)); }`;
const VS2 = `#version 300 es
layout(location=0) in vec2 aP; out vec2 v; void main(){ v=aP*.5+.5; gl_Position=vec4(aP,0,1); }`;
const FS_SKY = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec3 uA,uB,uC; uniform vec2 uRes,uSun; uniform float uT,uStar,uAur,uZ,uScroll,uGlow; uniform vec3 uSunC;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void main(){ vec2 p=floor(vec2(v.x,1.-v.y)*uRes/uZ); float y=p.y/(uRes.y/uZ); float d=(mod(p.x+p.y,2.)-.5)*.012; vec3 c=mix(uA,uB,smoothstep(0.,.62,y+d)); c=mix(c,uC,smoothstep(.45,1.,y+d));
 vec2 s=uSun-p; float r=length(s); c+=uSunC*uGlow*(exp(-r*.012)*.3+exp(-r*.05)*.3);
 if(uStar>0.){ vec2 q=p+vec2(floor(uScroll),0.); vec2 g=floor(q/13.); float k=h(g); if(k>.62){ vec2 f=floor(vec2(h(g+3.1),h(g+7.7))*12.); vec2 e=abs(q-g*13.-f); float tw=.55+.45*sin(uT*(1.+k*3.)+k*60.); float b=(e.x+e.y<.5)?1.:(k>.93&&e.x+e.y<1.5)?.45:0.; c+=b*tw*uStar*mix(vec3(.75,.85,1.),vec3(1.,.9,.7),h(g+1.))*(1.-y*.7); }
  float mw=exp(-pow((y-.32-.22*sin(q.x*.0045+1.))*6.,2.)); c+=mw*uStar*.055*vec3(.6,.6,1.); }
 if(uAur>0.){ float a=0.; for(int i=0;i<3;i++){ float f=float(i); float w=.17+.06*f+.05*sin(p.x*.011+uT*.17+f*2.)+.025*sin(p.x*.031-uT*.23+f); float q=y-w; a+=smoothstep(.02,0.,-q)*exp(-max(q,0.)*13.)*(.5+.5*sin(p.x*.13+sin(p.x*.02+uT*.3)*5.+f)); } c+=uAur*a*mix(vec3(.12,.6,.42),vec3(.42,.2,.7),y*2.2); }
 o=vec4(c,1); }`;
const FS_BG = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uTex,uLight; uniform highp sampler2D uSurf; uniform vec2 uRes,uOff,uSize,uCam,uLo,uLs; uniform float uZ,uA,uFogA,uLit; uniform vec3 uTint,uFog;
void main(){ vec2 s=vec2(v.x,1.-v.y)*uRes/uZ; vec2 p=s+uOff; if(uLit<.5&&p.y<0.) discard; vec2 uv=p/uSize; if(uLit<.5) uv.y=min(uv.y,.995); vec4 c=texture(uTex,uv); if(c.a<.02) discard; vec3 k=c.rgb*uTint; 
 if(uLit>.5){ vec3 l=texture(uLight,((s+uCam)/16.-uLo)/uLs).rgb; l=l*sqrt(l)*1.65; k=c.rgb*(l*.34+uTint*.75); vec2 w=s+uCam; float sy=texelFetch(uSurf,ivec2(clamp(int(w.x/16.),0,1399),0),0).r+9.; float e=smoothstep(-.5,2.,w.y/16.-sy); if(e<=0.) discard; o=vec4(k,1)*(uA*c.a*e); return; } else k=mix(k,uFog,clamp(uFogA+max(0.,p.y-70.)*.0032,0.,.96)); o=vec4(k,1)*(uA*c.a); }`;
const FS_DOWN = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uTex; uniform vec2 uPx; uniform float uTh;
void main(){ vec3 c=(texture(uTex,v+uPx*vec2(-1,-1)).rgb+texture(uTex,v+uPx*vec2(1,-1)).rgb+texture(uTex,v+uPx*vec2(-1,1)).rgb+texture(uTex,v+uPx*vec2(1,1)).rgb)*.25; float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b)); float w=smoothstep(uTh,1.,m)*(.35+.65*smoothstep(.05,.5,m-n)); o=vec4(c*w,1); }`;
const FS_BLUR = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uTex; uniform vec2 uPx;
void main(){ vec3 c=texture(uTex,v).rgb*.2; c+=(texture(uTex,v+uPx*1.4).rgb+texture(uTex,v-uPx*1.4).rgb)*.18; c+=(texture(uTex,v+uPx*3.3).rgb+texture(uTex,v-uPx*3.3).rgb)*.13; c+=(texture(uTex,v+uPx*5.4).rgb+texture(uTex,v-uPx*5.4).rgb)*.08; o=vec4(c,1); }`;
const FS_POST = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uTex,uBloom; uniform vec2 uRes,uFoc; uniform float uT,uDark,uHurt,uWet,uHeat,uFlash,uBl,uZ,uLow; uniform vec3 uGrade;
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
void main(){ vec2 u=v; if(uWet>0.) u+=uWet*vec2(sin(v.y*28.+uT*2.4),cos(v.x*22.+uT*2.))*.0016; if(uHeat>0.) u.x+=uHeat*sin(v.y*70.+uT*5.)*.0009*(1.-v.y);
 vec3 c=texture(uTex,u).rgb; c+=texture(uBloom,u).rgb*uBl; float a=uRes.x/uRes.y; vec2 d=(v-.5)*vec2(a,1.); float r=length(d);
 c*=1.-smoothstep(.45,1.15,r)*.42; c=mix(c,c*c*(3.-2.*c),.22); float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,1.1)*uGrade;
 if(uDark>0.){ vec2 q=(v-uFoc)*vec2(a,1.); float an=atan(q.y,q.x); float n=ns(vec2(an*3.,uT*.35))*.5+ns(vec2(an*9.+uT*.4,length(q)*7.-uT*.8))*.5; n=mix(n,ns(q*9.+uT*.3),.35); float e=length(q)+n*.34*uDark; float k=smoothstep(mix(1.5,.2,uDark),mix(1.05,.62,uDark)+.35*(1.-uDark),e); c=mix(c,vec3(.012,.006,.03),k*min(1.,uDark*1.25)); }
 float e2=smoothstep(.35,.95,r+.05*sin(uT*7.)*uLow); c=mix(c,vec3(.75,.05,.07),e2*max(uHurt,uLow*.42)); c=mix(c,vec3(1.),uFlash); if(uWet>0.) c=mix(c,c*vec3(.6,.86,1.12),uWet*.7); o=vec4(c,1); }`;
let gl; const MAXQ = 16000; const vb = new ArrayBuffer(MAXQ * 4 * 24), vf = new Float32Array(vb), vi = new Uint32Array(vb); let qn = 0;
function initGL(cv) {
  gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) return false;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pg = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
  R.P = pg(VS, FS); R.Psky = pg(VS2, FS_SKY); R.Pbg = pg(VS2, FS_BG); R.Pdn = pg(VS2, FS_DOWN); R.Pbl = pg(VS2, FS_BLUR); R.Ppo = pg(VS2, FS_POST);
  const idx = new Uint16Array(MAXQ * 6); for (let i = 0; i < MAXQ; i++) { const q = i * 4; idx.set([q, q + 1, q + 2, q, q + 2, q + 3], i * 6); } R.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, R.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  R.mkVao = (dyn) => { const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); if (dyn) gl.bufferData(gl.ARRAY_BUFFER, vb.byteLength, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, R.ib); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 8); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 24, 16); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 24, 20); gl.bindVertexArray(null); return { vao, b, n: 0 }; };
  R.dyn = []; for (let i = 0; i < 4; i++) R.dyn.push(R.mkVao(true)); R.di = 0;
  R.fs = gl.createVertexArray(); gl.bindVertexArray(R.fs); const fb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, fb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  R.mkTex = (src, rep, lin) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); const f = lin ? gl.LINEAR : gl.NEAREST; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, rep === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE); return t; };
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); R.tTile = R.mkTex(tileCv); R.tSpr = R.mkTex(atlasCv); ART.dirty = false; R.tLight = R.mkTex(null, 0, 1);
  R.bg = {}; for (const k in BG) { const g = BG[k], cv2 = document.createElement('canvas'); cv2.width = g.w; cv2.height = g.h; cv2.getContext('2d').putImageData(new ImageData(g.d, g.w, g.h), 0, 0); R.bg[k] = { t: R.mkTex(cv2, k.startsWith('cave') ? 2 : 1), h: g.h }; delete BG[k]; }
  R.tgt = null; gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST); return true;
}
function mkTarget(w, h, lin) { const t = R.mkTex(null, 0, lin); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
function resizeGL(cv) { const q = SET.gfx === 0 ? 720 : SET.gfx === 1 ? 1080 : 1600; const dpr = window.devicePixelRatio || 1; let W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr); const k = Math.min(1, q / Math.min(W, H)); W = Math.max(320, Math.round(W * k)); H = Math.max(200, Math.round(H * k)); cv.width = R.W = W; cv.height = R.H = H; if (R.tgt) for (const t of [R.tgt, R.b1, R.b2]) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); } R.tgt = mkTarget(W, H, 1); R.b1 = mkTarget(W >> 2, H >> 2, 1); R.b2 = mkTarget(W >> 2, H >> 2, 1); calcView(); }
function calcView() { const want = [340, 420, 520][SET.zoom]; let z = Math.min(R.H / want, R.W / (want * 1.32)); z = Math.max(1, Math.round(z * 2) / 2); R.zoom = z; R.vw = R.W / z; R.vh = R.H / z; }
// --- 四角を ためて まとめて 描く ---
let curTex = 0, curMode = 0;
R.flush = () => { if (!qn) return; const d = R.dyn[R.di = (R.di + 1) & 3]; gl.bindVertexArray(d.vao); gl.bindBuffer(gl.ARRAY_BUFFER, d.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(vb, 0, qn * 96)); bindMain(curTex, curMode); gl.drawElements(gl.TRIANGLES, qn * 6, gl.UNSIGNED_SHORT, 0); R.quads += qn; qn = 0; };
R.mode = m => { if (m !== curMode) { R.flush(); curMode = m; } };
let lastTex = -1, lastMode = -1;
function bindMain(tex, mode) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex === 1 ? R.tTile : R.tSpr); if (lastMode !== mode) { gl.uniform1i(R.P.u.uMode, mode); lastMode = mode; } }
const vput = (i, x, y, u, v, c, m) => { vf[i] = x; vf[i + 1] = y; vf[i + 2] = u; vf[i + 3] = v; vi[i + 4] = c; vi[i + 5] = m; };
const mis = (em = 0, sw = 0, fl = 0, ad = 0) => ((ad * 255 & 255) << 24 | (fl * 255 & 255) << 16 | (sw * 255 & 255) << 8 | (em * 255 & 255)) >>> 0;
// まっすぐな 絵。x,y＝左上
R.q = (s, x, y, w, h, flip, c = WHITE, m = 0, m2) => { if (qn >= MAXQ - 1) R.flush(); let u0 = s.u, u1 = s.u + s.w; const v0 = s.v, v1 = s.v + s.h; if (flip) { const t = u0; u0 = u1; u1 = t; } const i = qn * 24, b = m2 === undefined ? m : m2; vput(i, x, y, u0, v0, c, m); vput(i + 6, x + w, y, u1, v0, c, m); vput(i + 12, x + w, y + h, u1, v1, c, b); vput(i + 18, x, y + h, u0, v1, c, b); qn++; };
R.s = (n, x, y, flip, c, m) => { const s = SPR[n]; if (!s) { if (!R.miss) R.miss = {}; if (!R.miss[n]) { R.miss[n] = 1; console.warn('絵がない', n); } return; } R.q(s, x, y, s.w, s.h, flip, c, m); };
// まわす 絵。x,y＝じくの 場所、ox,oy＝絵の中の じく
R.r = (n, x, y, ox, oy, ang, sx = 1, sy = 1, c = WHITE, m = 0) => { const s = typeof n === 'string' ? SPR[n] : n; if (!s) return; if (qn >= MAXQ - 1) R.flush(); const ca = Math.cos(ang), sa = Math.sin(ang); const i = qn * 24; let k = 0; for (const [px, py, u, v] of [[0, 0, s.u, s.v], [s.w, 0, s.u + s.w, s.v], [s.w, s.h, s.u + s.w, s.v + s.h], [0, s.h, s.u, s.v + s.h]]) { const a = (px - ox) * sx, b = (py - oy) * sy; vput(i + k, x + a * ca - b * sa, y + a * sa + b * ca, u, v, c, m); k += 6; } qn++; };
R.glow = (x, y, r, cr, cg, cb, a) => R.q(SPR.glow, x - r, y - r, r * 2, r * 2, false, rgba(cr, cg, cb, a * 255), GLOWM); const GLOWM = mis(1, 0, 0, 1);
R.line = (x0, y0, x1, y1, w, c, m = 0) => { const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); R.r(SPR.px, x0, y0, 0, 2, a, l / 4, w / 4, c, m); };
// うかぶ文字：数字は 小さな絵、ほかの字は 1字ずつ その場で 絵に する（はじめて使う字は つぎの コマから 出る）
let _gc = null; function glyph(ch) { if (!_gc) { const c = document.createElement('canvas'); c.width = c.height = 18; _gc = c.getContext('2d', { willReadFrequently: true }); _gc.textAlign = 'center'; _gc.textBaseline = 'middle'; } _gc.clearRect(0, 0, 18, 18); _gc.font = '16px DotGothic16,"Hiragino Kaku Gothic ProN","Yu Gothic",monospace'; _gc.fillStyle = '#fff'; _gc.fillText(ch, 9, 9.5); const d = _gc.getImageData(0, 0, 18, 18).data, o = new Px(18, 18); for (let i = 0; i < 324; i++) if (d[i * 4 + 3] > 105) o.set(i % 18, i / 18 | 0, [255, 255, 255]); return addSpr('n' + ch, o.outline([0, 0, 0])); }
const gw = (ch, j) => { const s = SPR['n' + ch]; return s && s.w < 10 ? j ? 7.5 : 5 : /[ -~]/.test(ch) ? 6.5 : 11.5; };
R.num = (str, x, y, z, c) => { const zk = Math.max(1, Math.round(z * .75 * R.zoom)) / R.zoom; const jp = /[^ -~]/.test(str); if (jp) { z = zk / .75; str = str.replace(/！/g, '!').replace(/？/g, '?'); } let W0 = 0; for (const ch of str) W0 += gw(ch, jp); let X = x - W0 * z / 2; for (const ch of str) { const w = gw(ch, jp); if (ch !== ' ') { const s = SPR['n' + ch] || glyph(ch), sm = s.w < 10, q = sm ? jp ? z * 1.5 : z : z * .75; R.q(s, X + (w * z - s.w * q) / 2, y + (sm ? jp ? -2.6 * z : 0 : -3 * z), s.w * q, s.h * q, false, c, EMI); } X += w * z; } }; const EMI = mis(1);
R.uploadArt = () => { if (ART.dirty) { gl.bindTexture(gl.TEXTURE_2D, R.tSpr); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCv); ART.dirty = false; } };
R.beginMain = (t, wind) => { const P = R.P; gl.useProgram(P.p); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform2f(P.u.uCam, R.cam.x, R.cam.y); gl.uniform2f(P.u.uView, R.vw, R.vh); gl.uniform1f(P.u.uT, t); gl.uniform1f(P.u.uWind, wind); gl.uniform1i(P.u.uTex, 0); gl.uniform1i(P.u.uLight, 1); gl.uniform2f(P.u.uLo, LI.x0, LI.y0); gl.uniform2f(P.u.uLs, LI.w, LI.h); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.tLight); lastMode = -1; curMode = 0; curTex = 0; };
R.pass = (P, tgt, set) => { gl.bindFramebuffer(gl.FRAMEBUFFER, tgt ? tgt.f : null); gl.viewport(0, 0, tgt ? tgt.w : R.W, tgt ? tgt.h : R.H); gl.useProgram(P.p); gl.bindVertexArray(R.fs); set(P.u); gl.drawArrays(gl.TRIANGLES, 0, 3); };
R.post = (o) => { gl.disable(gl.BLEND); const tx = (n, t) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); }; if (SET.gfx) { R.pass(R.Pdn, R.b1, u => { tx(0, R.tgt.t); gl.uniform1i(u.uTex, 0); gl.uniform2f(u.uPx, 1 / R.W, 1 / R.H); gl.uniform1f(u.uTh, .62); }); for (let i = 0; i < 2; i++) { const k = 1 + i * 1.4; R.pass(R.Pbl, R.b2, u => { tx(0, R.b1.t); gl.uniform1i(u.uTex, 0); gl.uniform2f(u.uPx, k / R.b1.w, 0); }); R.pass(R.Pbl, R.b1, u => { tx(0, R.b2.t); gl.uniform1i(u.uTex, 0); gl.uniform2f(u.uPx, 0, k / R.b1.h); }); } }
  R.pass(R.Ppo, null, u => { tx(0, R.tgt.t); tx(1, R.b1.t); gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uBloom, 1); gl.uniform2f(u.uRes, R.W, R.H); gl.uniform1f(u.uT, o.t); gl.uniform1f(u.uDark, o.dark); gl.uniform1f(u.uHurt, o.hurt); gl.uniform1f(u.uWet, o.wet); gl.uniform1f(u.uHeat, o.heat); gl.uniform1f(u.uFlash, o.flash); gl.uniform1f(u.uBl, SET.gfx ? .75 : 0); gl.uniform1f(u.uLow, o.low); gl.uniform2f(u.uFoc, o.fx, o.fy); gl.uniform3fv(u.uGrade, o.grade); }); gl.enable(gl.BLEND); };
