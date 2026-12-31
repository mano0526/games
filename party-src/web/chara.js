// 登場する14ひきの 体・塗り（アニメ調）・動き
import * as T from 'three';
import { drawFace, FR } from './face.js';
export const IDS = ['frog', 'rabbit', 'bear', 'penguin', 'cat', 'sheep', 'fox', 'mouse', 'panda', 'seal', 'hedge', 'dragon', 'otter', 'owl', 'toto', 'koro']; // toto 案内役・koro ころころ屋の 店主
const J = [[0, .17, 0], [0, .28, 0], [0, .42, 0], [-.2, .85, 0], [.2, .85, 0], [-.145, .375, 0], [-.225, .305, 0], [.145, .375, 0], [.225, .305, 0], [-.088, .17, 0], [-.095, .075, 0], [.088, .17, 0], [.095, .075, 0], [0, .17, -.14], [.03, .19, -.28], [0, 0, 0]];
const PA = [-1, 0, 1, 2, 2, 1, 5, 1, 7, 0, 9, 0, 11, 0, 13, 0];
const SKIN = { frog: '#6cc552', rabbit: '#ffb3cf', bear: '#c98246', penguin: '#ffffff', cat: '#ffc93f', sheep: '#b79be8', fox: '#f4703a', mouse: '#aab6d6', panda: '#40424f', seal: '#86cdec', hedge: '#ffd3ad', dragon: '#2fb8a8', otter: '#9a6a4a', owl: '#fff4e2', toto: '#ffffff', koro: '#6b4632' };
export const U = { uL: { value: new T.Vector3(-.45, .75, .55).normalize() }, uKey: { value: new T.Color(1, 1, 1) }, uShade: { value: new T.Color(.70, .62, .86) }, uRim: { value: .28 }, uRes: { value: new T.Vector2(1280, 720) } };
const VS = `
attribute vec4 reg; attribute float pid; attribute float ao;
varying vec4 vR; varying vec3 vN; varying vec3 vB; varying vec3 vV; varying float vA; varying vec3 vBN; flat varying int vP;
#include <common>
#include <skinning_pars_vertex>
#ifdef LINE
uniform float uW; uniform vec2 uRes;
#endif
void main(){
 vR=reg; vP=int(pid+.5); vB=position; vA=ao; vBN=normal;
 vec3 objectNormal=normal;
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 vec3 transformed=position;
 #include <skinning_vertex>
 vec3 n=normalize(normalMatrix*objectNormal); vN=n;
 vec4 mv=modelViewMatrix*vec4(transformed,1.); vV=-mv.xyz;
 gl_Position=projectionMatrix*mv;
 #ifdef LINE
 vec2 d=normalize((projectionMatrix*vec4(n,0.)).xy+1e-5); float w=uW*(vP==9?0.:1.);
 gl_Position.xy+=d*w*2./uRes*gl_Position.w; gl_Position.z+=.0006*gl_Position.w;
 #endif
}`;
const FS = `
precision highp float;
uniform vec3 pal[60]; uniform sampler2D tF; uniform vec3 uL,uKey,uShade; uniform float uRim,uFl,uAl; uniform vec3 uFlC; uniform vec4 uFR;
varying vec4 vR; varying vec3 vN; varying vec3 vB; varying vec3 vV; varying float vA; varying vec3 vBN; flat varying int vP;
void main(){
 int k=vP*5; vec3 c=pal[k];
 vec4 fw=max(fwidth(vR)*.7,vec4(.012)); vec4 m=smoothstep(-fw,fw,vR);
 c=mix(c,pal[k+1],m.x); c=mix(c,pal[k+2],m.y); c=mix(c,pal[k+3],m.z); c=mix(c,pal[k+4],m.w);
 #ifdef LINE
 gl_FragColor=vec4(mix(c*vec3(.30,.20,.30),vec3(.055,.03,.075),.45)*mix(vec3(1.),uKey,.5),uAl);
 #else
 if(vP==0){ vec2 uv=(vB.xy-uFR.xy)/uFR.z; if(vBN.z>.02&&vB.z>.03&&uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){ vec4 f=texture2D(tF,uv); c=mix(c,f.rgb,f.a*smoothstep(.02,.14,vBN.z)); } }
 vec3 n=normalize(vN), v=normalize(vV); if(!gl_FrontFacing) n=-n;
 float d=dot(n,uL);
 float lit=smoothstep(-.14,.20,d-vA*.55);            // やわらかい 2段の影
 float hi=smoothstep(.55,.95,d)*.07;
 vec3 sh=c*uShade; sh=mix(vec3(dot(sh,vec3(.3,.6,.1))),sh,1.18);
 vec3 o=mix(sh,c,lit)*uKey; o+=c*hi*uKey;
 o*=1.-vA*.16;
 float r=pow(1.-max(dot(n,v),0.),3.); o+=uRim*r*(.35+.65*smoothstep(-.2,.5,n.y))*mix(c,vec3(1.),.5)*uKey;
 o=mix(o,uFlC,uFl);
 gl_FragColor=vec4(o,uAl);
 #endif
 #include <colorspace_fragment>
}`;
const GEO = {}, WAIT = {};
export function load(id) { return WAIT[id] || (WAIT[id] = (async () => {
  const r = await fetch(`party/c/${id}.bin.gz?v=${load.v}`); const ab = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const jl = new DataView(ab).getUint32(0, true), M = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, jl))), B = 4 + jl;
  let nv = 0, ni = 0; for (const p of M.parts) { nv += p.nv; ni += p.ni; }
  const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4), reg = new Int8Array(nv * 4), pid = new Uint8Array(nv), ao = new Uint8Array(nv), idx = new Uint32Array(ni); let v0 = 0, i0 = 0; const pal = [];
  M.parts.forEach((p, k) => { const q = new Int16Array(ab, B + p.o[0], p.nv * 3); for (let i = 0; i < q.length; i++)pos[v0 * 3 + i] = q[i] / 20000; const n = new Int8Array(ab, B + p.o[1], p.nv * 4); for (let i = 0; i < p.nv; i++) { nor[(v0 + i) * 4] = n[i * 4]; nor[(v0 + i) * 4 + 1] = n[i * 4 + 1]; nor[(v0 + i) * 4 + 2] = n[i * 4 + 2]; ao[v0 + i] = n[i * 4 + 3] * 2; }
    si.set(new Uint8Array(ab, B + p.o[2], p.nv * 4), v0 * 4); sw.set(new Uint8Array(ab, B + p.o[3], p.nv * 4), v0 * 4); reg.set(new Int8Array(ab, B + p.o[4], p.nv * 4), v0 * 4); pid.fill(k, v0, v0 + p.nv);
    const ix = p.w32 ? new Uint32Array(ab, B + p.o[5], p.ni) : new Uint16Array(ab, B + p.o[5], p.ni); for (let i = 0; i < p.ni; i++)idx[i0 + i] = ix[i] + v0; v0 += p.nv; i0 += p.ni;
    for (let j = 0; j < 5; j++)pal[k * 5 + j] = new T.Color(p.pal[j] || p.pal[0]); });
  while (pal.length < 60) pal.push(new T.Color());
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 4, true)); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true)); g.setAttribute('reg', new T.BufferAttribute(reg, 4, true)); g.setAttribute('pid', new T.BufferAttribute(pid, 1)); g.setAttribute('ao', new T.BufferAttribute(ao, 1, true)); g.setIndex(new T.BufferAttribute(idx, 1));
  g.boundingSphere = new T.Sphere(new T.Vector3(0, .6, 0), 1.2); g.boundingBox = new T.Box3(new T.Vector3(-.7, -.1, -.7), new T.Vector3(.7, 1.5, .6));
  return GEO[id] = { g, pal, j: M.j || J }; })()); }
load.v = 2;
export const ready = id => !!GEO[id];
const FT = {}; export function faceTex(id, ex, talk) { const k = id + ex + (talk ? 1 : 0); if (FT[k]) return FT[k]; const t = new T.CanvasTexture(drawFace(id, ex, { skin: SKIN[id], talk })); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; return FT[k] = t; }

const E3 = () => [0, 0, 0];
const KEYS = ['b', 'c', 'h', 'eL', 'eR', 'aL', 'fL', 'aR', 'fR', 'lL', 'kL', 'lR', 'kR', 't', 't2'];
// 姿の目標：各関節の角度（ラジアン）。aL/aR＝[前へふる, 上げる, ひねる]（左右で同じ向きの意味）
function blankPose() { const p = { y: 0, sq: 0, x: 0, z: 0, ry: 0, rx: 0, rz: 0 }; for (const k of KEYS) p[k] = E3(); p.aL[1] = p.aR[1] = -.42; return p; }
export const ANIM = {
  idle(p, t, s) { const b = Math.sin(t * 2.3 + s); p.y = b * .004; p.sq = b * .012; p.c[0] = b * .02; p.h[0] = -b * .022; p.h[2] = Math.sin(t * .9 + s) * .035; p.aL[1] = -.40 + b * .05; p.aR[1] = -.40 + b * .05; p.t[1] = Math.sin(t * 2.6 + s) * .35; p.t2[1] = Math.sin(t * 2.6 + s - .7) * .35; p.eL[2] = Math.sin(t * 1.3 + s) * .03; p.eR[2] = -p.eL[2]; },
  walk(p, t, s, k = 1) { const a = t * 11, q = Math.sin(a), r = Math.cos(a); p.y = Math.abs(r) * .035 * k; p.sq = (Math.abs(r) - .5) * .06; p.lL[0] = -q * .75 * k; p.lR[0] = q * .75 * k; p.kL[0] = Math.max(0, r) * .55; p.kR[0] = Math.max(0, -r) * .55; p.aL[0] = q * .7 * k; p.aR[0] = -q * .7 * k; p.aL[1] = p.aR[1] = -.25; p.b[2] = q * .05; p.b[1] = q * .10; p.c[1] = -q * .16; p.h[1] = q * .06; p.b[0] = .08; p.h[0] = -.04; p.t[1] = q * .4; p.eL[0] = p.eR[0] = -r * .12; },
  run(p, t, s) { ANIM.walk(p, t * 1.45, s, 1.35); p.b[0] = .26; p.h[0] = -.18; p.fL[2] = p.fR[2] = 0; p.aL[1] = p.aR[1] = .02; p.eL[0] = p.eR[0] = -.35; },
  hop(p, t, s, k) { const u = Math.sin(Math.PI * k); p.sq = (k < .12 ? -1 + k / .06 : k > .88 ? -(k - .88) / .12 : 1) * .10; p.lL[0] = -.75 * u; p.lR[0] = .45 * u; p.kL[0] = .6 * u; p.kR[0] = .7 * u; p.aL[1] = p.aR[1] = -.3 + 1.05 * u; p.aL[0] = -.3 * u; p.aR[0] = .3 * u; p.b[0] = .10 * u; p.eL[0] = p.eR[0] = -.45 * Math.cos(Math.PI * k); p.t[0] = .5 * Math.cos(Math.PI * k); },
  hit(p, t, s, k) { const u = k < .25 ? -k / .25 : 1 - Math.max(0, (k - .5) / .5); p.y = Math.max(0, u) * .02; p.sq = k < .25 ? -.13 : .13 * u; p.aR[1] = k < .25 ? -.8 : 2.15 * u - .3 * (1 - u); p.aR[0] = .2; p.aL[1] = -.7; p.h[0] = -.42 * Math.max(0, u); p.b[0] = -.08 * u; p.lL[0] = .3 * Math.max(0, u); p.lR[0] = -.25 * Math.max(0, u); p.eL[0] = p.eR[0] = .3 * u; },
  happy(p, t, s) { const q = Math.abs(Math.sin(t * 7.5)); p.y = q * .11; p.sq = (q - .45) * .16; p.aL[1] = p.aR[1] = 1.35 + Math.sin(t * 15) * .16; p.h[2] = Math.sin(t * 3.75) * .13; p.h[0] = -.12; p.lL[0] = -.25 * q; p.lR[0] = .25 * q; p.eL[0] = p.eR[0] = -.3 + q * .5; p.t[1] = Math.sin(t * 14) * .6; },
  sad(p, t, s) { const b = Math.sin(t * 1.6 + s); p.b[0] = .16; p.c[0] = .14; p.h[0] = .34 + b * .03; p.aL[1] = p.aR[1] = -.72; p.aL[0] = p.aR[0] = .35; p.sq = -.05; p.eL[2] = .45; p.eR[2] = -.45; p.t[0] = .4; },
  cry(p, t, s) { const b = Math.sin(t * 17); p.b[0] = .05; p.h[0] = -.22 + b * .03; p.h[2] = Math.sin(t * 3) * .1; p.aL[0] = p.aR[0] = 1.0; p.aL[1] = p.aR[1] = .25; p.fL[1] = p.fR[1] = 1.5; p.sq = b * .012; p.eL[2] = .4; p.eR[2] = -.4; },
  dizzy(p, t, s) { const q = t * 4.4; p.b[2] = Math.sin(q) * .13; p.b[0] = Math.cos(q) * .10; p.h[2] = Math.sin(q - .8) * .22; p.h[0] = Math.cos(q - .8) * .18; p.aL[1] = p.aR[1] = .05; p.aL[0] = Math.sin(q) * .4; p.aR[0] = -Math.sin(q) * .4; },
  angry(p, t, s) { const b = Math.sin(t * 20); p.b[0] = .12; p.h[0] = .10; p.aL[1] = p.aR[1] = -.55; p.aL[0] = p.aR[0] = .3; p.x = b * .004; p.sq = -.03; p.eL[0] = p.eR[0] = -.3; },
  shock(p, t, s) { const k = Math.min(1, t * 6); p.y = Math.sin(Math.min(1, t * 3) * Math.PI) * .10; p.sq = .08 * (1 - k * .5); p.aL[1] = p.aR[1] = 1.0; p.aL[0] = p.aR[0] = .3; p.h[0] = -.18; p.b[0] = -.14; p.eL[0] = p.eR[0] = .3; p.lL[0] = -.2; p.lR[0] = -.2; },
  think(p, t, s) { p.aR[0] = 1.15; p.aR[1] = -.35; p.fR[1] = 1.75; p.aL[0] = .55; p.fL[1] = 1.0; p.h[2] = .16; p.h[0] = .05; p.h[1] = Math.sin(t * 1.2) * .15; },
  wave(p, t, s) { ANIM.idle(p, t, s); p.aR[1] = 1.55; p.fR[1] = .35 + Math.sin(t * 11) * .42; p.h[2] = -.12; },
  hold(p, t, s) { ANIM.idle(p, t, s); p.aL[1] = p.aR[1] = 1.72; p.aL[0] = p.aR[0] = .12; p.fL[1] = p.fR[1] = .25; p.h[0] = -.22; const q = Math.abs(Math.sin(t * 4)); p.y = q * .035; p.sq = (q - .5) * .05; },
  throw(p, t, s, k) { const u = k < .35 ? k / .35 : 1, w = k < .35 ? 0 : Math.min(1, (k - .35) / .2); p.aR[1] = .6 * u; p.aR[0] = -1.4 * u * (1 - w) + 1.7 * w; p.c[1] = .5 * u * (1 - w) - .5 * w; p.b[0] = -.12 * u * (1 - w) + .25 * w; p.aL[0] = .8 * u * (1 - w) - .4 * w; p.lR[0] = .3 * w; p.lL[0] = -.4 * w; },
  push(p, t, s) { const q = Math.sin(t * 9); p.b[0] = .42; p.h[0] = -.3; p.aL[0] = p.aR[0] = 1.35; p.aL[1] = p.aR[1] = -.1; p.lL[0] = q * .6; p.lR[0] = -q * .6; p.y = Math.abs(q) * .01; },
  pull(p, t, s, k = .5) { p.b[0] = -.30 - k * .15; p.h[0] = .16; p.aL[0] = p.aR[0] = 1.3; p.aL[1] = p.aR[1] = -.45; p.lL[0] = -.55; p.lR[0] = -.30; p.sq = -.04; },
  mash(p, t, s) { const q = Math.sin(t * 34); p.b[0] = .22; p.h[0] = -.05; p.aL[0] = 1.0 + q * .4; p.aR[0] = 1.0 - q * .4; p.aL[1] = p.aR[1] = -.2; p.y = Math.abs(q) * .008; },
  float(p, t, s) { p.y = .04 + Math.sin(t * 2.2 + s) * .03; p.lL[0] = .25 + Math.sin(t * 3) * .2; p.lR[0] = .1 - Math.sin(t * 3) * .2; p.aL[1] = p.aR[1] = .35 + Math.sin(t * 2.2) * .15; p.b[0] = .12; p.h[0] = -.1; },
  down(p, t, s) { p.rx = -1.45; p.y = .13; p.aL[1] = p.aR[1] = .7; p.lL[1] = -.25; p.lR[1] = .25; p.h[2] = .1; },
};
// 勝ったときの ポーズ（1ぴきずつ ちがう）
const WIN = {
  frog(p, t) { const q = Math.abs(Math.sin(t * 4.2)); p.y = q * .30; p.sq = (q - .35) * .22; p.aL[1] = p.aR[1] = .4 + q; p.lL[0] = p.lR[0] = -.8 * q; p.kL[0] = p.kR[0] = 1. * q; },
  rabbit(p, t) { ANIM.happy(p, t, 0); p.ry = Math.sin(t * 2) * .5; p.aL[1] = 1.8; p.aR[1] = .1; p.fR[1] = 1.4; },
  bear(p, t) { const q = Math.sin(t * 5); p.aL[1] = p.aR[1] = .15; p.fL[1] = p.fR[1] = 1.9; p.sq = q * .04; p.b[2] = q * .1; p.h[2] = -q * .1; p.y = Math.abs(q) * .02; },
  penguin(p, t) { const q = Math.sin(t * 9); p.b[2] = q * .2; p.h[2] = -q * .12; p.aL[1] = .5 + q * .5; p.aR[1] = .5 - q * .5; p.lL[0] = q * .3; p.lR[0] = -q * .3; },
  cat(p, t) { const q = Math.sin(t * 5); p.aR[1] = 1.35; p.aR[0] = .3; p.fR[0] = 1.0 + q * .5; p.aL[1] = -.4; p.h[2] = -.2; p.b[2] = .06; p.y = Math.abs(q) * .02; p.t[1] = q * .5; },
  sheep(p, t) { p.ry = t * 5; const q = Math.abs(Math.sin(t * 5)); p.y = q * .08; p.aL[1] = p.aR[1] = .7; p.sq = (q - .5) * .1; },
  fox(p, t) { const q = Math.sin(t * 3); p.aL[1] = -.15; p.fL[1] = 1.8; p.aR[1] = 1.7; p.aR[0] = .2; p.b[2] = -.1; p.h[2] = .14; p.h[1] = .15; p.y = Math.abs(q) * .012; p.t[1] = q * .8; p.t2[1] = q * .6; },
  mouse(p, t) { const q = Math.abs(Math.sin(t * 10)); p.y = q * .10; p.aL[1] = p.aR[1] = 1.5; p.aL[0] = p.aR[0] = .3; p.ry = Math.sin(t * 3) * .6; p.sq = (q - .5) * .14; },
  panda(p, t) { const k = (t * .9) % 1; const u = Math.min(1, k * 5); p.aR[0] = 1.5 * u; p.aR[1] = -.1; p.aL[0] = .4; p.fL[1] = 1.7; p.b[1] = -.35 * u; p.lL[0] = -.5 * u; p.lR[0] = .35 * u; p.sq = -.05; },
  seal(p, t) { const q = Math.sin(t * 12); p.aL[0] = p.aR[0] = 1.2; p.aL[1] = p.aR[1] = -.3 + q * .25; p.h[0] = -.25; p.b[2] = Math.sin(t * 4) * .1; p.y = Math.abs(Math.sin(t * 6)) * .04; },
  hedge(p, t) { p.aR[1] = 1.9; p.fR[1] = .2; p.aL[1] = -.1; p.fL[1] = 1.8; p.lR[1] = .2; p.h[0] = -.15; const q = Math.abs(Math.sin(t * 6)); p.y = q * .05; },
  dragon(p, t) { const q = Math.sin(t * 6); p.aL[1] = p.aR[1] = .9; p.fL[1] = p.fR[1] = 1.2; p.h[0] = -.35 + q * .06; p.b[0] = -.12; p.sq = .05 + q * .03; p.t[0] = -.4; p.y = Math.abs(q) * .03; },
  otter(p, t) { p.ry = Math.sin(t * 2.5) * .4; const q = Math.sin(t * 5); p.aL[0] = p.aR[0] = .9; p.fL[1] = p.fR[1] = 1.5 + q * .2; p.b[2] = q * .14; p.h[2] = -q * .1; p.y = Math.abs(q) * .03; },
  owl(p, t) { const q = Math.sin(t * 14); p.aL[1] = p.aR[1] = .9 + q * .6; p.y = .10 + Math.sin(t * 4) * .03; p.lL[0] = p.lR[0] = -.3; p.h[2] = Math.sin(t * 4) * .15; },
  toto(p, t) { const q = Math.sin(t * 13); p.aL[1] = p.aR[1] = 1. + q * .5; p.y = .07 + Math.sin(t * 5) * .03; p.lL[0] = .3; p.lR[0] = -.2; p.h[2] = Math.sin(t * 5) * .1; },
  koro(p, t) { const q = Math.abs(Math.sin(t * 6)); p.aR[1] = 1.6; p.fR[1] = .3 + Math.sin(t * 12) * .3; p.aL[1] = .2; p.fL[1] = 1.8; p.y = q * .05; p.b[2] = Math.sin(t * 6) * .08; },
};
const tq = new T.Quaternion(), te = new T.Euler();
export class Chara {
  constructor(id) {
    const { g, pal, j: J } = GEO[id]; /* 骨の場所：体つきが ちがう子（ハリー）は 自分の表 */ this.id = id; this.seed = IDS.indexOf(id) * 1.7; this.g = new T.Group(); this.root = new T.Group(); this.g.add(this.root);
    this.bn = J.map((j, i) => { const b = new T.Bone(); const pr = PA[i] < 0 ? [0, 0, 0] : J[PA[i]]; b.position.set(j[0] - pr[0], j[1] - pr[1], j[2] - pr[2]); b.userData.p = b.position.clone(); return b; }); this.bn.forEach((b, i) => PA[i] < 0 ? this.root.add(b) : this.bn[PA[i]].add(b));
    const inv = J.map(j => new T.Matrix4().makeTranslation(-j[0], -j[1], -j[2])); this.sk = new T.Skeleton(this.bn, inv);
    this.u = { pal: { value: pal }, tF: { value: faceTex(id, 'n') }, ...U, uFl: { value: 0 }, uFlC: { value: new T.Color(1, 1, 1) }, uAl: { value: 1 }, uFR: { value: new T.Vector4(FR.x0, FR.y0, FR.s, 0) }, uW: { value: 1.6 } };
    this.mat = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: this.u }); this.line = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: this.u, side: T.BackSide, defines: { LINE: 1 } });
    this.m = new T.SkinnedMesh(g, this.mat); this.l = new T.SkinnedMesh(g, this.line); for (const m of [this.m, this.l]) { m.bind(this.sk, new T.Matrix4()); m.frustumCulled = false; this.root.add(m); } this.m.castShadow = true;
    this.p = blankPose(); this.v = blankPose(); for (const k of KEYS) this.v[k] = E3(); for (const k of ['y', 'sq', 'x', 'z', 'ry', 'rx', 'rz']) this.v[k] = 0; this.ex = 'n'; this.t = 0; this.first = 1;
  }
  face(ex, talk) { const k = ex + (talk ? 1 : 0); if (k !== this.fk) { this.fk = k; this.u.tF.value = faceTex(this.id, ex, talk); } }
  // a 動きの名前、dt、k 進みぐあい(0〜1)
  pose(a, dt, o = {}) {
    this.t += dt; const q = blankPose(), t = o.t ?? this.t; if (a === 'win') WIN[this.id](q, t); else (ANIM[a] || ANIM.idle)(q, t, this.seed, o.k ?? .5);
    if (this.id === 'hedge') q.h[0] = (q.h[0] > 0 ? q.h[0] * .3 : q.h[0]) - .09; /* ゴーグルで 目が かくれないように うつむきは 浅く */ if (o.hx) q.h[1] += o.hx; if (o.hy) q.h[0] += o.hy;
    // ばね：手足は はやく、耳と しっぽは おくれて ついてくる
    const st = this.first || !dt ? 0 : 1; this.first = 0; const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n;
    for (const k of KEYS) { const soft = k[0] === 'e' || k[0] === 't', K = soft ? 150 : 520, D = soft ? 9 : 34; for (let i = 0; i < 3; i++) { if (!st) { this.p[k][i] = q[k][i]; this.v[k][i] = 0; continue; } let x = this.p[k][i], v = this.v[k][i]; for (let j = 0; j < n; j++) { v += ((q[k][i] - x) * K - v * D) * h; x += v * h; } this.p[k][i] = x; this.v[k][i] = v; } }
    for (const k of ['y', 'sq', 'x', 'rx', 'rz']) { if (!st) { this.p[k] = q[k]; continue; } this.p[k] += (q[k] - this.p[k]) * Math.min(1, dt * 26); }
    this.p.ry = q.ry; const p = this.p, B = this.bn, set = (i, r) => B[i].rotation.set(r[0], r[1], r[2]);
    set(0, p.b); set(1, p.c); set(2, p.h); set(3, p.eL); set(4, p.eR); B[5].rotation.set(-p.aL[0], p.aL[2], -p.aL[1]); B[7].rotation.set(-p.aR[0], -p.aR[2], p.aR[1]); B[6].rotation.set(-p.fL[0], p.fL[2] + p.fL[1] * .9, -p.fL[1] * .35); B[8].rotation.set(-p.fR[0], -p.fR[2] - p.fR[1] * .9, p.fR[1] * .35);
    B[9].rotation.set(p.lL[0], 0, p.lL[1]); B[11].rotation.set(p.lR[0], 0, p.lR[1]); set(10, p.kL); set(12, p.kR); set(13, p.t); set(14, p.t2);
    const s = 1 + p.sq; this.root.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); this.root.position.set(p.x, p.y, 0); this.root.rotation.set(p.rx, p.ry, p.rz);
  }
  free() { this.mat.dispose(); this.line.dispose(); this.sk.dispose(); }
}
export const exOf = { idle: 'n', walk: 'n', run: 'a', happy: 'h', win: 'g', sad: 's', cry: 'c', dizzy: 'd', angry: 'a', shock: 'o', think: 'u' };
