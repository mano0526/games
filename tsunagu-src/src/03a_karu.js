// 弱い 機械の ための 光の 式。ざらざらの 面（草・土・木・布）では 見た目が ほとんど かわらない 計算だけを はぶく：
// てかり（粗さ .55 より 上は なし）・映りこみ（粗さ .45 より 上は まわりの 明るさで すます）・ついて いない 灯り・影の ふちの ならし（9回→4回 読む）
const Karu = {
  on: 0,
  init() { if (!KARU) return; const C = T.ShaderChunk, R = (k, a, b) => { if (!C[k].includes(a)) { console.warn('karu', k); return; } C[k] = C[k].replace(a, b); }; this.on = 1;
    R('lights_physical_pars_fragment', 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\tvec3 irradiance = dotNL * directLight.color;', 'float dotNL=saturate(dot(geometryNormal,directLight.direction));vec3 irradiance=dotNL*directLight.color;if(irradiance.x+irradiance.y+irradiance.z<=0.)return;');
    R('lights_physical_pars_fragment', 'reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', 'if(material.roughness<.55)reflectedLight.directSpecular+=irradiance*BRDF_GGX(directLight.direction,geometryViewDir,geometryNormal,material)*smoothstep(.55,.4,material.roughness);');
    R('lights_fragment_maps', 'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );', 'if(material.roughness<.45)radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);else radiance+=iblIrradiance*RECIPROCAL_PI;');
    const k = 'shadowmap_pars_fragment', s = C[k], a = s.indexOf('shadow = (', s.indexOf('SHADOWMAP_TYPE_PCF_SOFT')), b = s.indexOf('#elif', a); if (a < 0 || b < 0) console.warn('karu shadow'); else C[k] = s.slice(0, a) + 'shadow=mix(mix(texture2DCompare(shadowMap,uv,shadowCoord.z),texture2DCompare(shadowMap,uv+vec2(dx,0.),shadowCoord.z),f.x),mix(texture2DCompare(shadowMap,uv+vec2(0.,dy),shadowCoord.z),texture2DCompare(shadowMap,uv+texelSize,shadowCoord.z),f.x),f.y);\n' + s.slice(b);
  },
};
// 消えて いる 灯りと、とどかない 所の 灯りの 計算を とばす（どの 機械でも。絵は 1点も 変わらない）。前は 昼でも 灯り 4つぶんを 画面の 全部の 点で 計算して いた
Karu.akari = () => { const C = T.ShaderChunk, k = 'lights_fragment_begin', s = C[k], a = s.indexOf('getPointLightInfo( pointLight'), e = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );', b = s.indexOf(e, a); if (a < 0 || b < 0) { console.warn('karu akari'); return; } C[k] = s.slice(0, a) + 'if(pointLight.color.r+pointLight.color.g+pointLight.color.b>0.&&(pointLight.distance<=0.||distance(pointLight.position,geometryPosition)<pointLight.distance)){\n' + s.slice(a, b + e.length) + '}' + s.slice(b + e.length); };
// 面の 向きが 0 に なっても 計算が こわれない ように（こわれた 1点が にじみで 広がり、白や 黒の かたまりに なる）
{ const C = T.ShaderChunk, k = 'normal_fragment_begin', a = 'vec3 normal = normalize( vNormal );'; if (!C[k].includes(a)) console.warn('karu normal'); C[k] = C[k].replace(a, 'vec3 normal=normalize(vNormal+vec3(0.,0.,1e-6));'); }
Karu.init(); Karu.akari();
