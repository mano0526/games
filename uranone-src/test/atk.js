// 敵の 攻撃を 1つずつ：絵と 当たった回数。W=番号の組（0〜3）、N=回数、LAG・ERR＝腕前
const ALL=[
 [['valley',['hazure'],{kn:1}],['valley',['hokori'],{kn:1}],['valley',['kyufu'],{kn:1}],['valley',['gabyo'],{kn:1}],['valley',['hebi'],{kn:1}],['tuner',['harigane'],{kn:1}],['throne',['KURO'],{kz0:1},0],['throne',['KURO'],{kz1:1},1]],
 [['e1',['shiori'],{kn:1}],['e2',['goji'],{kn:1}],['e3',['shimi'],{kn:1}],['e4',['oriru'],{kn:1}],['e5',['hanko'],{kn:1}],['e7',['NURI'],{kz0:1},0],['e7',['NURI'],{kz1:1},1]],
 [...[0,1,2,3].map(n=>['secret',['BAN'],{pz:0,n:n-1}]),...[0,1,2].map(n=>['secret',['BAN'],{pz:1,n:n-1}]),...[0,1,2].map(n=>['secret',['BAN'],{pz:2,n:n-1}]),['secret',['BAN'],{pz:2,fin:1}]],
 [...[0,1,2].flatMap(p=>[0,1,2].map(n=>['secret',['SHIME'],{pz:p,n:n-1}])),['secret',['SHIME'],{pz:2,fin:1}]],
 ['kamome','hasamin','douzo','terasuke'].flatMap(k=>[0,1,2].map(n=>['s1',[k],{n:n-1}])),
 [...[0,1,2,3].map(n=>['s5',['mihari'],{n:n-1}]),...[4,4,2].flatMap((c,p)=>[...Array(c).keys()].map(n=>['s7',['MUTEKI'],{n:n-1},p]))],
 [...[3,3,2].flatMap((c,p)=>[...Array(c).keys()].map(n=>['s6',['MAIGO'],{pz:p,n:n-1}])),['s6',['MAIGO'],{pz:2,fin:1}]],
 ['poppo','kamiawa','sarasa','nejimaki'].flatMap(k=>[0,1,2].map(n=>['t1',[k],{n:n-1}])),
 [...[0,1,2,3].map(n=>['t5',['chotan'],{n:n-1}]),['t5',['chotan'],{s:2,n:-1}],...[4,4,2].flatMap((c,p)=>[...Array(c).keys()].map(n=>['t7',['TOKIMORI'],{n:n-1},p]))],
 [...[3,3,2].flatMap((c,p)=>[...Array(c).keys()].map(n=>['t6',['JUSAN'],{pz:p,n:n-1}])),['t6',['JUSAN'],{pz:2,fin:1}]],
 [...['pachi','kata','shi'].flatMap(k=>[0,1,2].map(n=>['u1',[k],{n:n-1}])),...[0,1,2,3].map(n=>['u4',['shikibo'],{n:n-1}])],
 [4,4,2].flatMap((c,p)=>[...Array(c).keys()].map(n=>['u6',['SAIGO'],{n:n-1},p])),
 [...[3,3,3].flatMap((c,p)=>[...Array(c).keys()].map(n=>['u5',['ENCORE'],{pz:p,n:n-1}])),['u5',['ENCORE'],{pz:2,fin:1}]]];
module.exports=async({U,shot})=>{const w=+(process.env.W||0),n=+(process.env.N||1),o={lag:+(process.env.LAG??10),err:+(process.env.ERR??.05),gap:5};let i=0;const only=process.env.ONLY?.split(',').map(Number);
 for(const[r,F,st,ph]of ALL[w]){const id=`${w}_${++i}`;if(only&&!only.includes(i))continue;const out=[];let hint='';for(let k=0;k<n;k++){
  await U(async([r,F,st,ph,o])=>{const{G,WO,FL,BT}=__u;G.lock=0;G.set.diff=1;G.s=FL.fresh();G.s.party=['naru','hibiki','shizu'];G.s.items=['cro'];Object.assign(T,o,{lq:[]});await WO.enter(r,300,290,'r',{});G.fade=0;FL.scene(()=>BT.battle({foes:F.map(k=>__u.DATA[k]||{NURI:__u.NURI,SHIME:__u.SHIME}[k]||__u.FOE2?.[k])}));await T.until(()=>__u.B&&__u.B.menu,60);const B=__u.B,f=B.f[0];Object.assign(f.st,st);if(ph!=null)f.s.ph=ph;B.h.forEach(h=>h.hp=h.mx=9999)},[r,F,st,ph,o]);
  await U(async st=>{const B=__u.B;B.hits=0;B.hl=[];await T.fight({st:'mix',act:()=>0,stop:B=>{if(B.ph!=='en')Object.assign(B.f[0].st,st);return B.ph==='en'&&B.ht&&B.b.length>3&&(T.sw=(T.sw||0)+1)>90}});T.sw=0},st);
  if(!k){hint=await U(()=>__u.B.hint);await shot(id)}
  const q=await U(async()=>{const B=__u.B,t0=__u.G.t;await T.fight({stop:B=>B.ph!=='en'});const r=[B.hits,+(__u.G.t-t0).toFixed(1),Math.round(B.tp),(B.hl||[]).join(' ')];__u.BT.quit();__u.S.play(null,{fade:.01});return r});out.push(q)}
 console.log(id,F[0],JSON.stringify(st),ph??'','当たり',out.map(q=>q[0]).join(' '),'秒',out[0][1],'余韻',out[0][2],hint.slice(0,14),'｜',out.map(q=>q[3]).join('／'))}};
