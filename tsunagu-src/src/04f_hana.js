// ===== 野の 花：花びら 1まいずつ 形の ある 花。かたまって 咲く =====
// 置き方は 草むら（04c_blade.js）と 同じ 地図 uH を 使う。草の ある 所の、むらの こい 所だけ
const HN = {
  lite: { s: .8, r: 6 }, low: { s: .62, r: 8.5 }, mid: { s: .34, r: 15 }, high: { s: .31, r: 19 },
  // 島ごと：3種の 花びらの 色、こさ（0＝咲かない）、大きさ
  t: { 0: { c: ['#f6f2e4', '#f4c22a', '#b08fe0'], d: 1, k: 1 }, 1: { c: ['#f2efe6', '#7d93ea', '#e9e2b0'], d: .75, k: .9 }, 5: { c: ['#f3b2d6', '#f7f1ea', '#a48cf0'], d: 1.1, k: 1.1 } }
};
const Hana = {
  m: null, q: '', u: { uS: { value: new T.Vector2(1, 1) }, uC3: { value: [new T.Color(), new T.Color(), new T.Color()] }, uD: { value: new T.Vector2(1, 1) } },
  // aP：[0 茎 | 1 しべ | 2 花びら, 花びらの 根元→先 0〜1]
  geo() {
    const P = [], A = [], X = [], v = (x, y, z, k, t) => { P.push(x, y, z); A.push(k, t); return P.length / 3 - 1; };
    for (const [x, y] of [[-1, 0], [1, 0], [-1, .55], [1, .55], [-1, 1], [1, 1]]) v(x, y, 0, 0, y); X.push(0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4);
    const c = v(0, .34, 0, 1, 1); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; v(Math.cos(a) * .27, .1, Math.sin(a) * .27, 1, 0); } for (let i = 0; i < 6; i++) X.push(c, c + 1 + (i + 1) % 6, c + 1 + i);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, C = Math.cos(a), Z = Math.sin(a), q = (r, w, y, t) => v(C * r - Z * w, y, Z * r + C * w, 2, t), y = i % 2 * .03, b = q(.16, -.07, y, 0); q(.16, .07, y, 0); q(.62, -.19, y + .05, .55); q(.62, .19, y + .05, .55); q(1, 0, y, 1); X.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4); }
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(P.length), 3)); g.setAttribute('aP', new T.Float32BufferAttribute(A, 2)); g.setIndex(X); return g;
  },
  mat() {
    const m = new T.MeshStandardMaterial({ roughness: .7, side: T.DoubleSide }); m.customProgramCacheKey = () => 'hana'; m.onBeforeCompile = s => {
      const B = Blade.u; Object.assign(s.uniforms, { uC: B.uC, uH: B.uH, uY: B.uY, uRg: B.uRg, uFt: B.uFt, uWn: B.uWn, uWk: B.uWk, uG: B.uG, uSun: Land.sunV }, this.u);
      s.vertexShader = `attribute vec2 iO,aP;uniform vec3 uC,uG,uC3[3];uniform vec2 uS,uD;uniform sampler2D uH;uniform float uY,uWn,uWk;uniform vec4 uRg[4],uFt[5];varying vec3 vK;varying float vTr;
        vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
        float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h3(i).x,h3(i+vec2(1,0)).x,f.x),mix(h3(i+vec2(0,1)).x,h3(i+1.).x,f.x),f.y);}
        ` + s.vertexShader.replace('#include <beginnormal_vertex>', `
        float S_=uS.x*uS.y;vec2 b_=(iO+.5)*uS.x,w_=uC.xz+mod(b_-uC.xz+S_*.5,S_)-S_*.5,id_=floor(w_/uS.x);vec3 r_=h3(id_+211.),e_=h3(id_*1.3+47.);w_+=(r_.xy-.5)*uS.x*1.5;
        vec4 g_=texture2D(uH,w_/${(BL.CN * BL.CE).toFixed(2)});float D_=distance(w_,uC.xz),R_=S_*.5,pt_=n2(w_*.13+3.)*.7+n2(w_*.41)*.3;
        float on_=step(r_.z,uD.x*(smoothstep(.46,.62,pt_)*.95+.03))*smoothstep(.35,.6,g_.g)*(1.-smoothstep(R_*.68,R_*.97,D_));
        for(int i=0;i<4;i++)on_*=1.-uRg[i].w*(1.-smoothstep(uRg[i].z,uRg[i].z+.4,distance(w_,uRg[i].xy)));
        float sp_=n2(w_*.09+31.)+(e_.x-.5)*.5;int kd_=sp_<.42?0:sp_<.6?1:2;
        float hh_=(.24+.2*e_.y)*(.8+.4*g_.b)*uD.y,hr_=(kd_==0?.064:kd_==1?.05:.056)*(.8+.4*e_.z)*uD.y*(1.+D_*.04);
        float pr_=0.;vec2 ps_=vec2(0.);for(int i=0;i<5;i++){vec2 q_=w_-uFt[i].xy;float l_=length(q_),k_=uFt[i].w*(1.-smoothstep(uFt[i].z*.35,uFt[i].z,l_));ps_+=q_/max(l_,.02)*k_;pr_=max(pr_,k_);}
        float a_=e_.x*6.283;vec2 bn_=(vec2(cos(a_),sin(a_))*.22+vec2(.8,.6)*(.55+.45*sin(uWn*1.1+w_.x*.16+w_.y*.21))*(.6+.4*sin(uWn*2.6+w_.x*.9+w_.y*.7))*.4*uWk)*(1.-pr_)+ps_*.95;
        float bl_=min(length(bn_),1.05);vec3 tp_=vec3(bn_.x*hh_*.7,hh_*(1.-.42*bl_*bl_),bn_.y*hh_*.7),up_=normalize(vec3(bn_.x*.8+(e_.y-.5)*.7,1.,bn_.y*.8+(e_.z-.5)*.7)),sx_=normalize(cross(up_,vec3(.13,.1,1.))),sz_=cross(sx_,up_);
        vec3 bp_,objectNormal;vec3 pc_=uC3[kd_];
        if(aP.x<.5){float t_=position.y;vec2 tc_=normalize(cameraPosition.xz-w_);bp_=vec3(bn_.x*hh_*.7*t_*t_,tp_.y*t_,bn_.y*hh_*.7*t_*t_);bp_.xz+=vec2(-tc_.y,tc_.x)*position.x*(.0028+D_*.0004);objectNormal=normalize(vec3(tc_.x*.5,1.,tc_.y*.5));vK=uG*mix(.7,1.25,t_);vTr=.3;}
        else{vec3 l_=position;float cu_=kd_==0?.12:kd_==1?.62:.4;if(aP.x>1.5)l_.y+=aP.y*aP.y*cu_-(kd_==0?.1*aP.y*e_.x:0.);l_.xz*=aP.x>1.5?1.-cu_*.3*aP.y:(kd_==0?1.:.7);
          bp_=tp_+(sx_*l_.x+up_*l_.y+sz_*l_.z)*hr_;objectNormal=aP.x>1.5?normalize(up_-(sx_*l_.x+sz_*l_.z)*(cu_-.1)*1.2):normalize(up_+(sx_*l_.x+sz_*l_.z)*2.);
          vK=aP.x>1.5?pc_*mix(.62,1.,smoothstep(0.,.6,aP.y))*(.88+.2*e_.y):(kd_==2?vec3(.75,.68,.3):vec3(.72,.4,.03))*(.7+.5*aP.y);vTr=aP.x>1.5?1.:.2;}
        bp_=on_<.05?vec3(w_.x,uY-60.,w_.y):vec3(w_.x,uY+g_.r-.01,w_.y)+bp_*on_;`)
        .replace('#include <begin_vertex>', 'vec3 transformed=bp_;');
      s.fragmentShader = 'uniform vec3 uSun;varying vec3 vK;varying float vTr;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=vK;').replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=.4;')
        .replace('#include <opaque_fragment>', 'float bl=pow(max(0.,dot(-normalize(vViewPosition),uSun)),3.);\n#if NUM_DIR_LIGHTS > 0\noutgoingLight+=vK*directLight.color*(.02+.16*bl)*vTr;\n#endif\n#include <opaque_fragment>');
    }; return m;
  },
  build(q) {
    this.q = q; const o = HN[q]; if (this.m) { W.scene.remove(this.m); this.m.geometry.dispose(); } const M = Math.ceil(o.r * 2 / o.s), g = this.geo(), io = new Float32Array(M * M * 2); for (let i = 0; i < M * M; i++) { io[i * 2] = i % M; io[i * 2 + 1] = i / M | 0; } g.setAttribute('iO', new T.InstancedBufferAttribute(io, 2)); g.instanceCount = M * M;
    this.mt = this.mt || this.mat(); const m = this.m = new T.Mesh(g, this.mt); m.frustumCulled = false; m.receiveShadow = true; m.userData.blade = 1; W.scene.add(m); this.u.uS.value.set(o.s, M);
  },
  tick(I) {
    const t = I && HN.t[I.id]; if (!t || this.off) { if (this.m) this.m.visible = false; return; } if (Gfx.q !== this.q) this.build(Gfx.q); this.m.visible = true; t.c.forEach((c, i) => this.u.uC3.value[i].set(c)); this.u.uD.value.set(t.d, t.k);
  }
};
