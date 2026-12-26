// 重すぎる 形を かるくする（見た目の ちがいが 1mm いかの はんいで 三角形を へらす）。 node simp.mjs yonakiの場所 node_modulesの場所
// world.glb・items.glb を 作り直した時（gltf-transform の あと）に 1回だけ（もう1度 かけると さらに 荒くなる）
import {createRequire} from 'module';import {pathToFileURL} from 'url';const [D,NM]=process.argv.slice(2);const R=createRequire(NM+'/x.js');const im=async n=>import(pathToFileURL(R.resolve(n)));
const {NodeIO}=await im('@gltf-transform/core'),{ALL_EXTENSIONS}=await im('@gltf-transform/extensions'),{weldPrimitive,simplifyPrimitive,prune}=await im('@gltf-transform/functions'),{MeshoptDecoder,MeshoptEncoder,MeshoptSimplifier}=await im('meshoptimizer');
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready,MeshoptSimplifier.ready]);const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
// 材質か 物の 名前 → [のこす 割合, ずれの 上限 m]
const T={world:[[/potted_plant_0\d_pot/,.10,.0012],[/potted_plant_0\d_leaves/,.30,.002],[/cardboard_box|plastic_crate|plastic_container/,.15,.0012],[/tea_set|metal_jug|CashRegister|exterior_aircon|planter|utility_box|manhole|cleaner|bleach/,.25,.0008],[/trashbag/,.4,.002],[/^dwood|^beam/,.5,.0005]],
 items:[/* ねぎの 輪が つぶれ、紅しょうがの 色が うすく なったので 具は ほとんど へらさない */[/^p_(kiku|menma)/,.6,.0003]],street:[]};
const len=(p)=>{const a=p.getAttribute('POSITION'),mn=a.getMinNormalized([]),mx=a.getMaxNormalized([]);return Math.max(...mx.map((v,i)=>v-mn[i]))};
for(const f of['world','items']){const d=await io.read(`${D}/${f}.glb`);let a=0,b=0;const L=[];
 const seen=new Set();for(const n of d.getRoot().listNodes()){const m=n.getMesh();if(!m||seen.has(m))continue;seen.add(m);let up=n,nm=n.getName();while(up.getParentNode&&up.getParentNode()){up=up.getParentNode();nm=up.getName()+'/'+nm}const sc=Math.max(...n.getWorldScale().map(Math.abs));
  for(const p of m.listPrimitives()){const c=p.getIndices()?.getCount()/3||0;a+=c;const mt=p.getMaterial()?.getName()||'';const r=T[f].find(q=>q[0].test(mt)||f==='items'&&nm.split('/').some(x=>q[0].test(x)));if(r&&c>1500){weldPrimitive(p);simplifyPrimitive(p,{simplifier:MeshoptSimplifier,ratio:r[1],error:r[2]/(len(p)*sc)});const e=p.getIndices().getCount()/3;L.push(`${mt} ${nm.slice(-24)} ${c}→${e}`);b+=e}else b+=c}}
 await d.transform(prune({keepAttributes:true,keepLeaves:true,keepExtras:true}));await io.write(`${D}/${f}.glb`,d);console.log(f,a,'→',b,'\n '+L.join('\n '))}
