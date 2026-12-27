// 弱い 機械の ための 光の 式。ざらざらの 面（草・土・木・布）では 見た目が ほとんど かわらない 計算だけを はぶく：
// てかり（粗さ .55 より 上は なし）・映りこみ（粗さ .45 より 上は まわりの 明るさで すます）・ついて いない 灯り
const Karu = {
  on: 0,
  init() { if (!KARU) return; const C = T.ShaderChunk, R = (k, a, b) => { if (!C[k].includes(a)) { console.warn('karu', k); return; } C[k] = C[k].replace(a, b); }; this.on = 1;
    R('lights_physical_pars_fragment', 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\tvec3 irradiance = dotNL * directLight.color;', 'float dotNL=saturate(dot(geometryNormal,directLight.direction));vec3 irradiance=dotNL*directLight.color;if(irradiance.x+irradiance.y+irradiance.z<=0.)return;');
    R('lights_physical_pars_fragment', 'reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', 'if(material.roughness<.55)reflectedLight.directSpecular+=irradiance*BRDF_GGX(directLight.direction,geometryViewDir,geometryNormal,material)*smoothstep(.55,.4,material.roughness);');
    R('lights_fragment_maps', 'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );', 'if(material.roughness<.45)radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);else radiance+=iblIrradiance*RECIPROCAL_PI;');
  },
};
// 消えて いる 灯りと、とどかない 所の 灯りの 計算を とばす（どの 機械でも。絵は 1点も 変わらない）。前は 昼でも 灯り 4つぶんを 画面の 全部の 点で 計算して いた
Karu.akari = () => { const C = T.ShaderChunk, k = 'lights_fragment_begin', s = C[k], a = s.indexOf('getPointLightInfo( pointLight'), e = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );', b = s.indexOf(e, a); if (a < 0 || b < 0) { console.warn('karu akari'); return; } C[k] = s.slice(0, a) + 'if(pointLight.color.r+pointLight.color.g+pointLight.color.b>0.&&(pointLight.distance<=0.||distance(pointLight.position,geometryPosition)<pointLight.distance)){\n' + s.slice(a, b + e.length) + '}' + s.slice(b + e.length); };
// 面の 向きが 0 に なっても 計算が こわれない ように（こわれた 1点が にじみで 広がり、白や 黒の かたまりに なる）
{ const C = T.ShaderChunk, k = 'normal_fragment_begin', a = 'vec3 normal = normalize( vNormal );'; if (!C[k].includes(a)) console.warn('karu normal'); C[k] = C[k].replace(a, 'vec3 normal=normalize(vNormal+vec3(0.,0.,1e-6));'); }
// 影：GPU に もとから ある「影の 読み方」（1回で となりの 4点を くらべて ならす）を 使う。前は 4色に 分けて しまった 深さを 1点に 4〜25回 読んで 数字に もどして いた。ぼかしの 重みは three.js の PCFSoft と 同じ
Karu.D = (() => { const d = new T.DepthTexture(4, 4, T.UnsignedIntType); d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter; d.clone = () => d; for (const k of ['standard', 'physical']) T.ShaderLib[k].uniforms.uSm = { value: d }; return d; })();
Karu.kage = () => { const C = T.ShaderChunk, k = 'shadowmap_pars_fragment', s = C[k], q = 'float getShadow(', c = s.indexOf(q), a = s.indexOf('vec2 texelSize', s.indexOf('SHADOWMAP_TYPE_PCF_SOFT', c)), b = s.indexOf('#elif', a); if (c < 0 || a < 0 || b < 0) { console.warn('karu kage'); return; } C[k] = s.slice(0, c) + 'uniform highp sampler2DShadow uSm;\n' + s.slice(c, a) + (KARU ? 'shadow=texture(uSm,shadowCoord.xyz);\n' : 'vec2 f=fract(shadowCoord.xy*shadowMapSize+.5),b0=shadowCoord.xy*shadowMapSize-f,w0=2.-f,w1=1.+f,p0=(b0-1.+1./w0)/shadowMapSize,p1=(b0+1.+f/w1)/shadowMapSize;shadow=(w0.x*w0.y*texture(uSm,vec3(p0,shadowCoord.z))+w1.x*w0.y*texture(uSm,vec3(p1.x,p0.y,shadowCoord.z))+w0.x*w1.y*texture(uSm,vec3(p0.x,p1.y,shadowCoord.z))+w1.x*w1.y*texture(uSm,vec3(p1,shadowCoord.z)))/9.;\n') + s.slice(b); };
// 影の 絵の 入れ物（大きさを 変える たびに 作る）
Karu.map = (L, r) => { const w = L.shadow, z = w.mapSize; if (w.map) w.map.dispose(); w.map = new T.WebGLRenderTarget(z.x, z.y, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, format: T.RGBAFormat, depthTexture: Karu.D }); w.map.texture.name = 'sun.shadowMap'; w.camera.updateProjectionMatrix(); const t = r.getRenderTarget(); r.setRenderTarget(w.map); r.clear(); r.setRenderTarget(t); /* 白紙に して おく：1度も 描いて いない 影の 絵を 読むと、GPUに 断られて 何も 描かれない */ };
// 色の 仕上げ：累乗を 平方根の 組み合わせで（ちがいは 256段の うち 0.02段より 小さい）
Karu.iro = () => { const C = T.ShaderChunk, R = (k, a, b) => { if (!C[k].includes(a)) { console.warn('karu iro', k); return; } C[k] = C[k].replace(a, b); };
  R('tonemapping_pars_fragment', 'color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );\n\tcolor = LINEAR_REC2020', 'color=max(color,vec3(0.));{vec3 s_=sqrt(color);color*=color*(1.07914955*sqrt(s_)-.17345422*s_+.07722315+.01708129*color);}\n\tcolor = LINEAR_REC2020');
  R('colorspace_pars_fragment', 'return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb', 'vec3 s_=sqrt(max(value.rgb,vec3(0.))),q_=sqrt(s_);return vec4( mix( .64452958*s_+.70998565*q_-.33606019*sqrt(q_)-.01848632*value.rgb, value.rgb'); };
Karu.init(); Karu.akari(); Karu.kage(); Karu.iro();
