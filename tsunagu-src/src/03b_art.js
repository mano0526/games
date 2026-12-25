// ===== 質感：毛・うろこ・岩・木目・濡れ。のっぺりした 面を なくす =====
const GLN = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb3(vec3 p){return vn(p)*.5+vn(p*2.03+7.1)*.27+vn(p*4.1+3.7)*.15+vn(p*8.3)*.08;}
vec2 wor(vec3 p){vec3 b=floor(p-.5),f=p-b;vec2 d=vec2(9.);for(int i=0;i<8;i++){vec3 g=vec3(i&1,(i>>1)&1,(i>>2)&1);vec3 o=g+.5+(vec3(h31(b+g),h31(b+g+17.3),h31(b+g+41.7))-.5)*.75-f;float l=dot(o,o);if(l<d.x){d.y=d.x;d.x=l;}else if(l<d.y)d.y=l;}return sqrt(d);}
vec3 scSl=vec3(0.);vec3 slopeN(vec3 vp,vec3 N,vec3 q,vec3 g){vec3 sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,N),r2=cross(N,sx);float d=dot(sx,r1);return normalize(abs(d)*N-sign(d)*(dot(g,dFdx(q))*r1+dot(g,dFdy(q))*r2));}
vec3 bumpN(vec3 vp,vec3 N,float h){vec3 sx=dFdx(vp),sy=dFdy(vp);vec3 r1=cross(sy,N),r2=cross(N,sx);float d=dot(sx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g);}
`;
// 面の種類：0 なめらか 1 毛の 地はだ 2 うろこ・皮 3 岩 4 木 5 ぬめり（濡れ） 6 殻・金ぞく 7 布 8 糸
const SURF_GL = {
  0: 'k=fb3(q*9.);float pz=vn(q*130.),bl=smoothstep(.42,.75,fb3(q*5.+3.));bh=fb3(q*38.)*.006+pz*.0016;ro=.66+k*.24;al=(.7+k*.42)*(1.-bl*.3)*(.9+pz*.2);', 1: 'k=fb3(q*7.);bh=vn(q*vec3(90.,30.,90.))*.004;ro=.88;al=.72+k*.4;',
  2: 'vec2 wo=wor(q*24.);float ed=wo.y-wo.x;k=wo.x;bh=smoothstep(0.,.28,ed)*.010+fb3(q*11.)*.012;ro=.40+.35*fb3(q*8.);al=(.62+.42*smoothstep(0.,.22,ed))*(.75+.5*fb3(q*4.));', 3: 'k=fb3(q*3.4);float e=abs(vn(q*5.)-.5);bh=k*.09+vn(q*42.)*.009-smoothstep(.05,.0,e)*.03;ro=.86-k*.12;al=.62+k*.75;',
  4: 'vec3 g=q*vec3(26.,3.,26.);k=fb3(g);bh=k*.018;ro=.78;al=.55+k*.85;', 5: 'k=fb3(q*12.);vec2 wa=wor(q*30.);float wt_=smoothstep(.42,.08,wa.x),sp=smoothstep(.5,.62,fb3(q*6.+9.));bh=fb3(q*24.)*.006+wt_*.006;ro=.24+k*.26;al=(.6+k*.5)*(1.-sp*.45)*(.86+wt_*.24);', 6: 'k=fb3(q*6.);bh=fb3(q*30.)*.004;ro=.24+k*.28;al=.68+k*.6;', 7: 'k=fb3(q*8.);float fo=vn(vec3(q.x*9.+q.y*3.,q.y*4.,q.z*9.));bh=fo*.005+vn(q*vec3(300.,70.,300.))*.0006+vn(q*vec3(70.,300.,70.))*.0006;ro=.93;al=.84+k*.2+fo*.1;', 8: 'float tw=sin((q.y*1.6+q.x*.7+q.z*.7)*95.);k=vn(q*vec3(60.));bh=tw*.006+k*.004;ro=.9;al=.74+tw*.13+k*.25;'
};
// 木と 石の スキャンを 3方向から はる。色の あざやかさで 板か 石かを えらぶ
const SCANGL = `{vec3 ow=abs(normalize(cross(dFdx(q),dFdy(q))));ow=pow(ow,vec3(6.));ow/=ow.x+ow.y+ow.z;float mxc=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),sat=(mxc-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))/(mxc+.001);float ly=sat>.36?7.:2.;vec3 av=sat>.36?vec3(.117,.072,.041):vec3(.227,.14,.08);float sc=sat>.36?.62:.5;vec2 ux=ly>6.5?q.yz:q.zy,uy=q.xz,uz=ly>6.5?q.yx:q.xy;vec3 tx=texture(gD,vec3(ux*sc,ly)).rgb*ow.x+texture(gD,vec3(uy*sc,ly)).rgb*ow.y+texture(gD,vec3(uz*sc,ly)).rgb*ow.z;float dl=dot(tx,vec3(.33))/dot(av,vec3(.33));vec3 dc=mix(vec3(dl),tx/av,.45);diffuseColor.rgb*=mix(vec3(1.),clamp(dc,.18,1.9),.88);vec3 n1=texture(gN,vec3(ux*sc,ly)).xyz,n2=texture(gN,vec3(uy*sc,ly)).xyz,n3=texture(gN,vec3(uz*sc,ly)).xyz;ro=mix(ro,n1.z*ow.x+n2.z*ow.y+n3.z*ow.z,.7);vec2 e1=(n1.xy*2.-1.)*vec2(-1.,1.)*ow.x,e2=(n2.xy*2.-1.)*vec2(-1.,1.)*ow.y,e3=(n3.xy*2.-1.)*vec2(-1.,1.)*ow.z;scSl=ly>6.5?vec3(e2.x+e3.y,e1.x+e3.x,e1.y+e2.y):vec3(e2.x+e3.x,e1.y+e3.y,e1.x+e2.y);bh=bh*.3;}`;
let MATID = 0;
function rmat(kind, o = {}) {
  const m = new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 1, metalness: 0 }, o.p)); const u = m.userData.u = { uFl: { value: 0 }, uWet: Art.wet, uMoss: { value: o.moss || 0 }, uWind: Art.wind, uGlow: Art.glow }; m.customProgramCacheKey = () => 'r' + kind + (o.scale || '') + 's' + (o.sway || '') + (o.world ? 'w' : '') + (o.bld ? 'b' : '') + (o.key || '');
  m.onBeforeCompile = s => { if (kind === 3 || kind === 4) Object.assign(s.uniforms, Land.u); Object.assign(s.uniforms, u); s.vertexShader = (o.bld ? 'attribute vec3 aQ;varying float vMt;' : '') + 'attribute vec2 aK;varying vec3 vQ;varying vec3 vWN;varying float vGl;uniform float uWind;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    vQ=${o.bld ? 'aQ' : 'position'}*${(o.scale || 1).toFixed(3)};${o.bld ? 'vMt=aK.x;' : ''}vGl=${o.noK ? '0.' : 'aK.y'};vec3 wn_=objectNormal;
    #ifdef USE_INSTANCING
    wn_=mat3(instanceMatrix)*wn_;vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);vQ+=ip.xyz*.37;
    #endif
    vWN=mat3(modelMatrix)*wn_;${o.sway ? `
    #ifdef USE_INSTANCING
    float sw=max(0.,position.y-.8)*${o.sway};transformed.x+=sin(uWind*1.3+ip.x*.4+position.y*.8)*sw;transformed.z+=cos(uWind*1.1+ip.z*.4+position.x)*sw*.7;
    #endif` : ''}`);
    s.fragmentShader = (o.bld ? 'varying float vMt;uniform float uGlow,uWind;' : '') + 'varying vec3 vQ;varying vec3 vWN;varying float vGl;uniform float uFl,uWet,uMoss;' + (kind === 3 || kind === 4 ? 'uniform sampler2DArray gD,gN;' : '') + '\n' + GLN + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q=vQ;float k=0.,bh=0.,ro=.8,al=1.;{${SURF_GL[kind]}}${o.bld ? 'int mt=int(vMt*16.+.5);vec3 c0_=diffuseColor.rgb;' + SCANGL + 'if(vMt>.03){diffuseColor.rgb=c0_;' + BLDGL + '}' : ''} if(vGl>.5){bh=0.;ro=.06;al=1.;}
      diffuseColor.rgb*=al;${o.extra || ''}${!o.bld && (kind === 3 || kind === 4) ? SCANGL : ''}vec3 wn=normalize(vWN);float grime=smoothstep(.55,-.4,wn.y)*.28*(1.-vGl);diffuseColor.rgb*=1.-grime;
      float mo=smoothstep(.48,.62,wn.y*.42+fb3(q*3.1+5.)*.62)*uMoss*(1.-vGl);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.035,.06,.012),vec3(.13,.19,.04),vn(q*60.)),mo);bh+=mo*vn(q*70.)*.02;ro=mix(ro,.97,mo);
      float wt=uWet*(1.-mo)*(1.-vGl);diffuseColor.rgb*=1.-wt*.35;ro=mix(ro,max(.12,ro*.35),wt);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=ro;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n float fdq=length(fwidth(vQ));normal=bumpN(-vViewPosition,normal,bh*smoothstep(.09,.01,fdq));if(dot(scSl,scSl)>.00001)normal=slopeN(-vViewPosition,normal,vQ,scSl*' + (.9 / (o.scale || 1)).toFixed(3) + ');').replace('#include <opaque_fragment>', (o.bld ? 'if(mt==8)outgoingLight=diffuseColor.rgb*2.6;else if(mt==9){float fr_=abs(dot(normalize(vViewPosition),normal));outgoingLight=mix(outgoingLight+diffuseColor.rgb*.12,diffuseColor.rgb*vec3(1.,.3,.075)*mix(.6,2.1,fr_*fr_),uGlow);}' : '') + 'outgoingLight=mix(outgoingLight,vec3(1.6),uFl);\n#include <opaque_fragment>'); };
  return m;
}
// 毛：うすい 皮を なん枚も 重ね、粒ごとに 切りぬく（シェル方式）
function furMat(len, o = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 }); const u = m.userData.u = { uFl: { value: 0 }, uLen: { value: len }, uWind: Art.wind, uMv: { value: new T.Vector3() }, uDen: { value: (o.den || 52) * 4.4 }, uWet: Art.wet, sunV: Land.sunV }; m.customProgramCacheKey = () => 'fur5';
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = 'attribute float aS;attribute float aL;varying vec3 vB;varying float vS;varying vec3 vWN;varying vec3 vTg;uniform float uLen,uWind;uniform vec3 uMv;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    vB=position;vS=aS;float L=uLen*aL;vec3 lie=vec3(0.,-.55,-.6)+uMv+vec3(sin(uWind*1.9+position.y*5.),0.,cos(uWind*1.5+position.x*5.))*.14;lie-=normal*dot(lie,normal);float ll=length(lie);lie*=1./max(.42,ll);transformed+=normal*L*aS*(1.-.36*min(1.,ll*2.))+lie*L*aS*1.15;vWN=mat3(modelMatrix)*objectNormal;vec3 tg_=normal*.6+lie*1.15;
    #ifdef USE_SKINNING
    tg_=(skinMatrix*vec4(tg_,0.)).xyz;
    #endif
    vTg=normalMatrix*tg_;`);
    s.fragmentShader = 'varying vec3 vB;varying float vS;varying vec3 vWN;varying vec3 vTg;uniform float uFl,uDen,uWet;uniform vec3 sunV;\n' + GLN + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float fw=length(fwidth(vB))*uDen*1.15,oc=exp2(-ceil(max(0.,log2(max(fw,.001)))));vec3 c=vB*uDen*oc,ci=floor(c),cf=fract(c)-.5;float r0=h31(ci),cl=vn(vB*13.),lk=vn(vB*46.);vec3 of=(vec3(h31(ci+1.7),h31(ci+4.1),h31(ci+9.3))-.5)*.5;float rd=length(cf-of),tip=(.42+.58*r0)*mix(.62,1.15,lk)*mix(.8,1.1,cl);if(vS>0.&&(vS>tip||rd>.62*(1.-vS/tip*.78)))discard;
      float rt=mix(.24,1.2,pow(vS,.85));diffuseColor.rgb*=rt*(.7+.6*r0)*(.66+.5*cl)*(.78+.44*lk);diffuseColor.rgb*=1.-.25*smoothstep(.3,-.6,normalize(vWN).y);diffuseColor.rgb*=1.-uWet*.35;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.95,.6,vS)*(1.-uWet*.45);').replace('#include <opaque_fragment>', 'float ig=dot(reflectedLight.indirectDiffuse,vec3(.3,.5,.2))/max(.01,dot(diffuseColor.rgb,vec3(.3,.5,.2)));outgoingLight+=(diffuseColor.rgb*ig-reflectedLight.indirectDiffuse)*.7;vec3 tk=normalize(vTg+of*.7),vk=normalize(vViewPosition),lk_=sunV;float tl=dot(tk,normalize(lk_+vk)),sn=sqrt(max(0.,1.-tl*tl)),sq=sn*sn,s1=sq*sq,s2=max(0.,1.-(tl+.16)*(tl+.16));s1*=s1;s1*=s1;s1*=s1;s1*=s1;s2*=s2;s2*=s2;s2*=s2;float lit=dot(reflectedLight.directDiffuse,vec3(.33))/max(.02,dot(diffuseColor.rgb,vec3(.33)));outgoingLight+=(vec3(1.)*s1*.055+diffuseColor.rgb*s2*.34)*lit*smoothstep(.25,1.,vS)*(.4+1.2*r0);float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);outgoingLight+=diffuseColor.rgb*rim*vS*reflectedLight.directDiffuse*2.;outgoingLight=mix(outgoingLight,vec3(1.6),uFl);\n#include <opaque_fragment>'); };
  return m;
}
// 体に つける 本物の 葉（骨の 名前と 葉の 板）
const DRESS = {
  morikame() { const R = mulberry(5), L = []; for (const [x, y, z, r] of [[0, 1.95, -.08, .42], [.34, 1.75, -.02, .28], [-.34, 1.76, -.1, .3], [.06, 1.72, .26, .26], [-.05, 1.74, -.4, .28]]) for (let i = 0; i < 26 * r / .3; i++) { const a = R() * TAU, u = R() * 2 - .8, s = Math.sqrt(Math.max(0, 1 - u * u)) || .3; L.push(['leaf', x + Math.sin(a) * s * r * .95, y + u * r * .8, z + Math.cos(a) * s * r * .95, .34 + R() * .16, .34 + R() * .16, [R() - .5, R() * TAU, R() * TAU], [0, 1.7, -.08, .5], null]); } for (let i = 0; i < 16; i++) { const a = i * 2.4, q = .2 + R() * .3; L.push(['fern', Math.sin(a) * q, 1.05 - q * .25, -.04 + Math.cos(a) * q, .24, .1, [R() * .6, a, 0], [0, .6, 0], null, .5, .1]); } return [['body', L]]; }
};
// 毛の長さ・面の種類
const SURF = { itomaru: [8, .05, 60], kokedori: [1, .075, 46], hagama: [1, .07], hibachiri: [1, .05], tarukero: [5], gorota: [3, 0, 0, .55], kakejika: [1, .06, 60], kinobou: [0], hotabi: [6], kumade: [1, .11, 44], fukurowa: [1, .075, 44], nenrin: [4, 0, 0, .45], kasagumo: [1, .05, 60], saborou: [0], sunazame: [2], koburaku: [1, .075], eribiri: [2], tsubodako: [5], kamadori: [1, .06], kamakurau: [1, .055, 58], tsuraragi: [1, .07], kooris: [1, .08], yukiwashi: [1, .085, 42], kenagou: [1, .135, 40], danroton: [1, .045], magumogu: [1, .06], haganeko: [1, .05, 62], raitatsu: [2], yugeushi: [1, .1], sumikoumori: [1, .06], kumokujira: [5], hoshiusagi: [1, .085], nijidori: [1, .075], dotekabuto: [2, 0, 0, .6], morikame: [4, 0, 0, .8], oohasami: [6], yukioroshi: [1, .13, 38], funkazan: [3], tsunagami: [2], motsure: [8, .09, 40] };
// Blenderで 1つの 体に とかし合わせた 形（blender/sculpt.py が つくる body.bin）
const Body = {
  f: {},
  async load() { await Promise.all(['body', 'hero'].map(async k => { const res = await fetch('tsunagu-assets/' + k + '.gz'); if (!res.ok) throw new Error(k); const buf = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(buf).getUint32(0, true); this.f[k] = { buf, head: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base: 4 + n }; }).concat(['skin', 'hair', 'coat', 'coatn', 'pant', 'pantn', 'eye', 'lash'].map(k => new Promise((ok, ng) => { const i = new Image(); i.onload = () => { const t = this.tx[k] = new T.Texture(i); if (!/.n$/.test(k) || k === 'skin') t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; ok(); }; i.onerror = () => ng(new Error('h_' + k)); i.src = 'tsunagu-assets/h_' + k + '.webp'; })))); },
  tx: {},
  geo(k, file = 'body') {
    const F = this.f[file], h = F && F.head[k]; if (!h) return null; const n = h.n, b = F.buf, o0 = F.base + h.o; let o = o0; const i16 = new Int16Array(b, o, n * 3); o += n * 6; const idx = new Uint16Array(b, o, h.f * 3); o += h.f * 6; o += -(o - o0) & 3; const nr = new Int8Array(b, o, n * 3); o += n * 3; const cl = new Uint8Array(b, o, n * 3); o += n * 3; const ak = new Uint8Array(b, o, n * 2); o += n * 2; const si = new Uint8Array(b, o, n * 4); o += n * 4; const sw = new Uint8Array(b, o, n * 4);
    const P = new Float32Array(n * 3), C = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n * 2), W = new Float32Array(n * 4); for (let i = 0; i < n * 3; i++) { P[i] = i16[i] / 32767 * h.s; const c = cl[i] / 255; C[i] = c * c; N[i] = nr[i] / 127; } for (let i = 0; i < n * 2; i++) K[i] = ak[i] / 255; for (let i = 0; i < n * 4; i++) W[i] = sw[i] / 255;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('aK', new T.BufferAttribute(K, 2)); g.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(si), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4)); g.setIndex(new T.BufferAttribute(new Uint16Array(idx), 1)); if (h.u) g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(b, o0 + h.u, n * 2), 2, true)); g.computeBoundingSphere(); return g;
  }
};
const Art = {
  wet: { value: 0 }, wind: { value: 0 }, glow: { value: 0 }, layers: COARSE ? 6 : 14, cache: {}, props: {},
  model(k) { let e = this.cache[k]; if (!e) { const b = MODEL[k](); e = this.cache[k] = { m: new Model(b, k), s: SURF[k] || [0] }; } return e; },
  shell(e, n) { const key = 'sh' + n; if (e[key] !== undefined) return e[key]; const g = e.m.geo, A = g.attributes, I = g.index.array, F = A.aK.array, mp = new Map(), vs = [], ix = []; for (let i = 0; i < I.length; i += 3) { if (F[I[i] * 2] < .5 || F[I[i + 1] * 2] < .5 || F[I[i + 2] * 2] < .5) continue; for (let k = 0; k < 3; k++) { const v = I[i + k]; if (!mp.has(v)) { mp.set(v, vs.length); vs.push(v); } ix.push(mp.get(v)); } } if (!ix.length) return e[key] = null;
    const V = vs.length, o = new T.BufferGeometry(), N = V * n; for (const a of ['position', 'normal', 'color', 'skinIndex', 'skinWeight']) { const s = A[a], z = s.itemSize, arr = new s.array.constructor(N * z); for (let l = 0; l < n; l++) for (let i = 0; i < V; i++) for (let c = 0; c < z; c++) arr[(l * V + i) * z + c] = s.array[vs[i] * z + c]; o.setAttribute(a, new T.BufferAttribute(arr, z)); } const LN = new Float32Array(V), PS = A.position, E = [], s_ = e.s[1], sz = e.m.bb.max.distanceTo(e.m.bb.min) * .5; for (let i = 0; i < PS.count; i += 3) if (F[i * 2 + 1] > .5) E.push(PS.getX(i), PS.getY(i), PS.getZ(i)); const lg = e.m.bones.map(o => /^l\d/.test(o.n) ? 1 : 0), hd = e.m.bones.map(o => /^(body|root|l\d)/.test(o.n) ? 0 : /^(tail|w\d)/.test(o.n) ? .35 : 1); // 目・鼻の まわりと 足は 毛を みじかく
    for (let i = 0; i < V; i++) { const v = vs[i], x = PS.getX(v), y = PS.getY(v), z = PS.getZ(v); let d = 9; for (let k = 0; k < E.length; k += 3) { const q = (x - E[k]) ** 2 + (y - E[k + 1]) ** 2 + (z - E[k + 2]) ** 2; if (q < d) d = q; } const f = clamp((Math.sqrt(d) - .02) / (.2 * Math.min(1, sz)), 0, 1); let L = 0, H_ = 0; for (let c = 0; c < 4; c++) { H_ += A.skinWeight.array[v * 4 + c] * hd[A.skinIndex.array[v * 4 + c]]; L += A.skinWeight.array[v * 4 + c] * lg[A.skinIndex.array[v * 4 + c]]; } H_ /= A.skinWeight.normalized ? 255 : 1; LN[i] = lerp(1, .6 - clamp(s_ - .1, 0, .1) * 3, Math.min(1, H_)) * lerp(.1, 1, f * f * (3 - 2 * f)) * lerp(1, lerp(.28, .7, clamp(y / (sz * .7), 0, 1)), Math.min(1, L / (A.skinWeight.normalized ? 255 : 1))); }
    const aS = new Float32Array(N), aL = new Float32Array(N); for (let l = 0; l < n; l++) for (let i = 0; i < V; i++) { aS[l * V + i] = (l + 1) / n; aL[l * V + i] = LN[i]; } o.setAttribute('aS', new T.BufferAttribute(aS, 1)); o.setAttribute('aL', new T.BufferAttribute(aL, 1)); const id = new Uint32Array(ix.length * n); for (let l = 0; l < n; l++) for (let i = 0; i < ix.length; i++) id[l * ix.length + i] = ix[i] + l * V; o.setIndex(new T.BufferAttribute(id, 1)); return e[key] = o; },
  creature(k, shiny) {
    const e = this.model(k), s = e.s, mat = rmat(s[0], { moss: s[3] || 0 }), a = e.m.inst(mat), sk = a.mesh.skeleton; let fm = null, near = null, far = null; if (shiny) mat.color.setRGB(1.35, 1.05, .55);
    if (s[1] && this.layers) { const mk = n => { const g = this.shell(e, n); if (!g) return null; const m = new T.SkinnedMesh(g, fm); m.bind(sk, new T.Matrix4()); m.frustumCulled = false; m.receiveShadow = true; m.userData.shell = 1; a.g.add(m); return m; }; fm = furMat(s[1], { den: s[2] }); if (shiny) fm.color.copy(mat.color); near = mk(this.layers); far = mk(Math.max(3, this.layers >> 2)); }
    if (DRESS[k] && Land.cards) for (const [bn, L] of DRESS[k]()) { const key = 'dr' + k + bn, B = e.m.bones.find(o => o.n === bn), g = Art.cache[key] || (Art.cache[key] = Land.cardGeo(L).translate(-B.x, -B.y, -B.z)), m = new T.InstancedMesh(g, Land.leafMat({ body: 1 }), 1); m.setMatrixAt(0, new T.Matrix4()); m.customDepthMaterial = m.material.userData.depth; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; a.b[bn].add(m); }
    a.mesh.receiveShadow = true; const mv = fm && fm.userData.u.uMv.value; a.flash = v => { mat.userData.u.uFl.value = v ? .75 : 0; if (fm) fm.userData.u.uFl.value = v ? .75 : 0; }; a.lod = q => { if (near) { near.visible = q < 11; far.visible = q >= 11 && q < 34; } a.mesh.castShadow = q < 45; }; a.free = () => { sk.dispose(); mat.dispose(); fm && fm.dispose(); }; a.mv = mv; a.lod(0); return a;
  },
  hero() {
    const c = Game.s.look || {}, F = Body.f.hero.head, X = Body.tx, bs = F.bones.map(q => { const o = new T.Bone(); o.name = q[0]; return o; }), map = {}; F.bones.forEach((q, i) => { const p = q[1] < 0 ? [0, 0, 0, 0, 0] : F.bones[q[1]]; if (q[1] >= 0) bs[q[1]].add(bs[i]); bs[i].position.set(q[2] - p[2], q[3] - p[3], q[4] - p[4]); map[q[0]] = bs[i]; bs[i].userData.r = bs[i].position.clone(); });
    const g = new T.Group(), sk = new T.Skeleton(bs), ms = [], D2 = T.DoubleSide, hem = F.dim.hem; g.add(bs[0]); g.updateMatrixWorld(true); sk.calculateInverses();
    // 背中の 紋・すその 白い 線・色あせ
    const crest = `vec2 cq=vec2(q.x+(vn(q*60.)-.5)*.004,q.y-1.225);float cr=length(cq),ck=q.z<0.?step(.045,cr)*step(cr,.067)+step(.094,cr)*step(cr,.113):0.;ck+=step(${(hem + .045).toFixed(3)},q.y)*step(q.y,${(hem + .061).toFixed(3)})*step(abs(q.x),.24);if((vMapUv.x>.572&&vMapUv.x<.632)||vMapUv.y>.95)diffuseColor.rgb*=.34;float wr=smoothstep(.62,.8,fb3(q*16.));diffuseColor.rgb=mix(diffuseColor.rgb*(1.+wr*.7),vec3(.56,.52,.44)*(.55+.55*k),clamp(ck,0.,1.)*(.95-wr*.45));`;
    const nm = (t, s) => ({ normalMap: t, normalScale: new T.Vector2(s, s) });
    const mk = { skin: rmat(0, { key: 'sk', extra: 'al=1.;bh*=.14;ro=.52+k*.16;', p: { map: X.skin } }), eye: rmat(0, { key: 'ey', extra: 'bh=0.;ro=.07;', p: { map: X.eye } }), lash: rmat(0, { key: 'ls', extra: 'bh=0.;', p: { map: X.lash, transparent: true, depthWrite: false, side: D2 } }), cloth: rmat(7, { key: 'hc', p: { side: D2 } }), pant: rmat(7, { key: 'pt', p: { map: X.pant, side: D2, color: '#a99a80', ...nm(X.pantn, 1.6) } }), coat: rmat(7, { key: 'coat', extra: crest, p: { map: X.coat, side: D2, color: c.coat || '#1c2a3e', ...nm(X.coatn, 1.8) } }), rope: rmat(1, { key: 'rp' }), hair: rmat(0, { key: 'hr', extra: 'bh=0.;ro=.68;', p: { map: X.hair, alphaTest: .4, side: D2 } }) };
    const SG = Body.geo('skin', 'hero'); { const PV = SG.attributes.position, EL_ = F.bones.filter(q => q[0] === 'e0' || q[0] === 'e1'), hid = v => EL_.some(q => Math.hypot(PV.getX(v) - q[2], PV.getY(v) - q[3], PV.getZ(v) - q[4]) < .085), X_ = SG.index.array, O = []; for (let i = 0; i < X_.length; i += 3) if (!(hid(X_[i]) && hid(X_[i + 1]) && hid(X_[i + 2]))) O.push(X_[i], X_[i + 1], X_[i + 2]); SG.setIndex(O); } // そでの 下に かくれる ひじの 肌は えがかない（曲げると つきぬけるため）
    for (const k in mk) { const m = new T.SkinnedMesh(k === 'skin' ? SG : Body.geo(k, 'hero'), mk[k]); m.bind(sk, new T.Matrix4()); m.castShadow = k !== 'lash' && k !== 'eye'; m.receiveShadow = true; m.frustumCulled = false; g.add(m); ms.push(m); }
    const fx = Object.fromEntries(Object.entries(F.ax).map(([k, v]) => [k, new T.Vector3(...v)]));
    return { g, b: map, fax: fx, mesh: ms[0], ms, h: 1.76, dim: F.dim, list: bs, flash: v => { for (const m of ms) m.material.userData.u.uFl.value = v ? .5 : 0; }, free() { sk.dispose(); },
      // 指を まげる（i＝0 左手・1 右手、v＝0 ひらく〜1 にぎる）
      grip(i, v, th = v) { for (let f = 1; f < 6; f++) for (let j = 1; j < 4; j++) map['g' + i + f + j].quaternion.setFromAxisAngle(fx['g' + i + f], f === 1 ? th * [.35, .5, .6][j - 1] : v * [1.15, 1.45, 1][j - 1] + (f - 3) * .05 * (1 - v)); },
      // まぶた（0 あく〜1 とじる）と 目線
      face(bl, x, y) { for (let i = 0; i < 2; i++) { map['u' + i].rotation.x = bl * .62 + y * .35; map['w' + i].rotation.x = -bl * .16 + y * .15; map['y' + i].rotation.set(y, x, 0); } } };
  },
  weaponGeo(k, t) { const c = 'w' + k + t; return this.cache[c] || (this.cache[c] = weaponModel(k, t).geo()); },
  weapon(k, t) { const m = new T.Mesh(this.weaponGeo(k, t), t >= 2 ? MAT.metal : MAT.wood); m.castShadow = true; return m; },
  get propMat() { return MAT.wood; },
  // 動く部品つきの 置物（建物・宝箱）
  thing(key, f, mat) { let m = this.props[key]; if (!m) { const b = new Bld(key.length); f(b); m = this.props[key] = new Model(b); } const a = m.inst(mat || MAT.bld); a.mesh.receiveShadow = true; return a; }
};
const MAT = {
  toon: rmat(4, { moss: .25, scale: 1.2 }), lam: rmat(3, { moss: .3 }), wood: rmat(4), metal: rmat(6, { p: { metalness: .55 } }), rock: rmat(3, { moss: .75, scale: .8 }), item: rmat(0),
  ghost: new T.MeshBasicMaterial({ color: 0x59d98a, transparent: true, opacity: .5, depthWrite: false })
};
class Model { // 骨つきの ひな形。inst() で 1匹ぶん つくる
  constructor(b, k) { this.geo = (k && Body.geo(k)) || b.geo(true); this.bones = b.bones; this.geo.computeBoundingBox(); this.bb = this.geo.boundingBox; this.h = this.bb.max.y; }
  inst(mat) {
    const bs = this.bones.map(o => { const b = new T.Bone(); b.name = o.n; return b; }), map = {}, root = bs[0];
    this.bones.forEach((o, i) => { const p = this.bones[o.p]; if (i) { bs[o.p].add(bs[i]); bs[i].position.set(o.x - p.x, o.y - p.y, o.z - p.z); } map[o.n] = bs[i]; bs[i].userData.r = bs[i].position.clone(); });
    const g = new T.Group(); g.add(root); g.updateMatrixWorld(true); const sk = new T.Skeleton(bs), m = new T.SkinnedMesh(this.geo, mat || MAT.toon); m.bind(sk, new T.Matrix4()); m.castShadow = true; m.frustumCulled = false; g.add(m);
    return { g, b: map, mesh: m, h: this.h, list: bs, free() { sk.dispose(); } };
  }
}
