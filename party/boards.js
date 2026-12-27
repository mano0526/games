'use strict';
/* あとから 足した ボード：みなと（海と港）・うちゅう。仕掛けの 決まりも ここ */
(()=>{
 Object.assign(SPC,{ship:['#2f7fd8','#17478a'],hole:['#7a4be0','#3c1f8c'],shell:['#2fb8d8','#12728e']});
 Object.assign(SP_LEG,{ship:'ていき船（ほかの みなとへ）',hole:'ワープホール（どこかの 穴へ）',shell:'大漁の浜 コイン +6（大波に ちゅうい）'});
 const B0=BOARDS.slice();const g=id=>B0.find(b=>b.id===id);
 const sea={id:'sea',name:'かもめの みなと町',sub:'浜は 大漁で もうかる！ でも 大波が くると コインを おとす 港の島',bg:SEA,gate:'さんばし',gateShort:'さんばし',v3:1,
  wp:[[270,400],[430,215],[760,175],[1080,250],[1400,190],[1640,370],[1600,640],[1430,850],[1130,790],[870,880],[620,1020],[330,950],[205,700]],
  J:[760,175],M:[870,880],bc:[[850,360],[800,540],[840,720]],
  LP:'BBBRBBHBBIBBBXBRBBHBCBBBIBBRBBHBBDBBPBBIBBRBBHBCBBB',BP:'HBRBBCBHBRB',
  sc:[.12,.30,.48,.66,.90],shops:[.21,.74],spec:'ship',specPts:[[1080,250],[1600,640],[330,950]],specBranch:[]};
 const space={id:'space',name:'ころころ うちゅうステーション',sub:'3ターンごとに 無重力！ サイコロが 1こ ふえる 星の海',bg:'#141a3c',gate:'ほしの レール',gateShort:'レール',v3:1,
  wp:[[920,170],[1260,190],[1560,340],[1650,620],[1500,890],[1180,970],[900,850],[640,980],[330,900],[195,640],[280,350],[590,215]],
  J:[1260,190],M:[640,980],bc:[[1130,420],[930,540],[740,740]],
  LP:'BBBRBBIBBHBBXBBBRBBHBCBBBIBBRBBHBBDBBPBBIBBBRBBHBBCB',BP:'BRBBHBCBRBB',
  sc:[.10,.29,.47,.66,.86],shops:[.18,.62],spec:'hole',specPts:[[280,350],[1560,340],[1180,970]],specBranch:[4]};
 BOARDS.splice(0,BOARDS.length,g('castle'),sea,g('snow'),g('island'),space,g('park'),g('desert'),g('sky'));
 // ---- 浜の マス（みなとの 南がわ）
 const bb=buildBoard;buildBoard=function(){bb();for(const n of BOARD.nodes)n.shore=BD.id==='sea'&&n.y>800&&!n.branch};
 const et=effType;effType=function(n){const t=et(n);return t==='blue'&&n.shore&&n.type!=='start'?'shell':t};
 const rb=renderBoardBG;renderBoardBG=function(){if(BD.id==='space')return renderSkyBG();return rb()};
 buildBoard();
})();
const lowG=()=>BD.id==='space'&&G.turn%3===0;
const SPEV={
 async shell(p){p.color='blue';changeCoins(p,6*G.coinMul);p.happy=1.2;sfx('ok');await wait(.8)},
 async ship(p){const L=BOARD.spec.filter(i=>i!==p.node).sort((a,b)=>a-b);if(!L.length)return;sfx('whistle');const free=L.find(i=>i>p.node)??L[0],near=L.slice().sort((a,b)=>stepsToStar(a)-stepsToStar(b))[0],FEE=8,here=stepsToStar(p.node);
  const d=i=>{const k=stepsToStar(i);return k<99?`★まで ${k}`:''};const O=[`つぎの みなとへ・ただ（${d(free)}）`],T=[free];if(near!==free){O.push(`★に ちかい みなとへ・${FEE}コイン（${d(near)}）`);T.push(near)}O.push(`のらない（★まで ${here}）`);T.push(-1);
  const pay=q=>q===near&&near!==free;let k;for(;;){k=await choose('ていき船が 出るよ！ どこへ いく？',O,{owner:p.i,cancel:true,cpu:()=>{const s=T.map(q=>q<0?here:stepsToStar(q)+(pay(q)?(p.coins<FEE?999:p.coins-FEE<SP()?6:1):0));return s.indexOf(Math.min(...s))}});if(k<0)k=O.length-1;if(pay(T[k])&&p.coins<FEE){sfx('back');await say('コインが たりないよ！',{owner:p.i});continue}break}
  const to=T[k];if(to<0){await say('こんかいは のらなかった。',{owner:p.i});return}if(pay(to))changeCoins(p,-FEE);await ride(p,to,'ship');await say('みなとに とうちゃく！',{owner:p.i});p.happy=1},
 async hole(p){const L=BOARD.spec.filter(i=>i!==p.node);if(!L.length)return;sfx('evil');await say('ワープホールに すいこまれる〜！',{owner:p.i});const to=NODE(pick(L));p.spin=1;burst(p.wx,p.wy-20,26,['#b18cff','#6ad0ff','#fff'],{world:true,max:260,up:60,g:0});
  let t=0;await until(()=>{t+=DT;p.alpha=clamp(1-t/.5,0,1);return t>=.5});p.node=to.id;p.wx=to.x;p.wy=to.y;followPlayer(p);await wait(.7);sfx('star');burst(p.wx,p.wy-20,30,['#b18cff','#6ad0ff','#ffe27a'],{world:true,max:300,up:80,g:0});t=0;await until(()=>{t+=DT;p.alpha=clamp(t/.3,0,1);return t>=.3});p.alpha=1;p.spin=0;
  const d=stepsToStar(p.node);await say(d<99?`出たところは… スターまで あと ${d}マス！`:'べつの 場所に 出てきた！',{owner:p.i})}};
// のりもので はこばれる（船）
// 内海を まわる 道。まん中の さんばしは とびこえる（前は 輪の 外を まわり、北では 町と 森の 上を 通って 船が 見えなかった）
const SEAWAY={'14-26':[[1125,395],[1345,392],[1475,490],[1490,600]],'26-47':[[1490,605],[1385,655],[1130,665],[940,600],[700,590],[520,700],[415,850]],'14-47':[[1125,395],[1090,540],[940,600],[700,590],[520,700],[415,850]]};
async function ride(p,to,kind){const a=NODE(p.node),b=NODE(to),h0=v3()?G3.nh(a.id):0,h1=v3()?G3.nh(b.id):0;const lo=Math.min(a.id,b.id),W_=SEAWAY[lo+'-'+Math.max(a.id,b.id)]||[[(a.x+b.x)/2,(a.y+b.y)/2]],pts=[[a.x,a.y],...(a.id===lo?W_:[...W_].reverse()),[b.x,b.y]];
 const den=[];for(let i=0;i<pts.length-1;i++){const P_=k=>pts[clamp(k,0,pts.length-1)];for(let k=0;k<12;k++)den.push(crPt(P_(i-1),P_(i),P_(i+1),P_(i+2),k/12))}den.push(pts[pts.length-1]);const inf=polyInfo(den,false),T=clamp(inf.L/520,1.9,3.0);let up=0;
 const f=p.fly={x:a.x,y:a.y,h:h0,yaw:0,t:0,kind};sfx('roll');let sp=0;await until(()=>{f.t=Math.min(1,f.t+DT/T);const e=f.t<.5?2*f.t*f.t:1-Math.pow(-2*f.t+2,2)/2,s=e*inf.L,q=polyAt(inf,s),r=polyAt(inf,Math.min(inf.L,s+12));if(r[0]!==q[0]||r[1]!==q[1])f.yaw=Math.atan2(r[0]-q[0],r[1]-q[1]);f.x=q[0];f.y=q[1];const m=Math.min(s,inf.L-s),j=clamp(m/110,0,1);f.h=lerp(e<.5?h0:h1,14+Math.sin(NOW*4)*2,j)+Math.sin(j*Math.PI)*70*(j<1?1:0);{const u=clamp((f.x-735)/185,0,1),J=Math.sin(u*Math.PI)*(Math.abs(f.y-595)<60?1:0);f.h+=J*120;f.jump=J;if(J>.05&&!up){up=1;sfx('hop');burst(f.x,f.y,26,['#fff','#cdf3ff','#6fd0f2'],{world:true,max:260,up:230,g:620})}else if(J<.05&&up===1&&u*(1-u)<.01){up=2;sfx('hit');G.shake=.5;burst(f.x,f.y,34,['#fff','#cdf3ff','#6fd0f2'],{world:true,max:300,up:260,g:620})}}f.on=j>=.98;p.wx=f.x;p.wy=f.y;cam.tz=.86;sp-=DT;if(f.on&&f.jump<.05&&sp<=0){sp=.05;burst(f.x,f.y,2,['#fff','#cdf3ff'],{world:true,max:70,up:30})}return f.t>=1});
 p.fly=null;p.node=to;p.wx=b.x;p.wy=b.y;followPlayer(p);sfx('hit');await wait(.3)}
async function waveEvent(p){STATS.wave=(STATS.wave||0)+1;await panTo(900,990,.72,.7);sfx('boom');G.shake=.5;await banner('大波だ！',{col:'#1c6fb0',dur:.9});
 {let t=0,hit=0;G.wave=.001;await until(()=>{t+=DT;G.wave=clamp(t/2.5,.001,1);if(G.wave<.5)G.shake=Math.max(G.shake||0,.12+G.wave*.5);if(!hit&&G.wave>=.56){hit=1;sfx('boom');G.shake=1.6;for(let k=0;k<9;k++)burst(230+k*165,960-Math.abs(k-4)*8,20,['#fff','#cdf3ff','#7fd4f4'],{world:true,up:420,max:330,g:760,life:1.4})}return t>=1.75});until(()=>{t+=DT;G.wave=clamp(t/2.5,.001,1);if(t>=2.5){G.wave=0;return true}return false})}
 const L=G.players.filter(q=>NODE(q.node).shore);let pot=0;for(const q of L){const v=Math.min(8,q.coins);if(v>0){changeCoins(q,-v);if(q!==p)pot+=v}q.sad=1.6;if(window.talkEmo)0}
 if(!L.length){await say('浜には だれも いなかった。 ほっ…',{owner:p.i})}else{await say(`浜に いた ${L.map(pname).join('、')}が 波を かぶって コインを 8まい おとした！`,{owner:p.i});if(pot>0){changeCoins(p,pot);p.happy=1.5;await say(`${pname(p)}の ところに ${pot}コイン ながれついた！`,{owner:p.i})}}
 followPlayer(p);await wait(.3)}
async function meteorEvent(p){if(window.meteorShow&&window.v3&&v3())return meteorShow(p);STATS.meteor=(STATS.meteor||0)+1;overview();sfx('star');await banner('りゅうせいぐん！',{col:'#5a3fd0',dur:1.2});for(let k=0;k<8;k++)burst(rand(200,1650),rand(180,950),8,[C.gold,'#fff','#9ad8ff'],{world:true,sh:'s',up:200,max:160,g:400,life:1.3});
 for(const q of G.players)changeCoins(q,randi(3,7));await wait(.9);const rk=ranking();if(rk[0].rank!==rk[1].rank){const q=P(rk[0].i),v=Math.min(10,q.coins);await panTo(q.wx,q.wy,1,.5);V3.flash=.6;sfx('boom');G.shake=1.2;burst(q.wx,q.wy-20,30,['#ff8a3c','#ffd36b','#8d8fa0'],{world:true,max:320,up:160});if(v>0)changeCoins(q,-v);q.sad=2;await say(`1位の ${pname(q)}に 大いんせきが ちょくげき！ ${v}コイン おとした！`,{owner:p.i})}
 followPlayer(p);await wait(.3)}
(()=>{const bh=boardHappening;boardHappening=async function(p){if(BD.id==='sea'){await say('ハプニング！ 沖の ほうから ゴゴゴ… 音が する！',{owner:p.i});return waveEvent(p)}if(BD.id==='space'){await say('ハプニング！ 空が キラキラ 光りだした！',{owner:p.i});return meteorEvent(p)}return bh(p)};
 const th=boardTurnHook;boardTurnHook=async function(){await th();if(lowG()){overview();sfx('star');await banner('むじゅうりょく！',{col:'#5a3fd0',dur:1.3,sub:'この ターンは サイコロが 1こ ふえる'})}}})();
window.SPEV_=t=>SPEV[t];window.lowG_=lowG;
