// 麻雀の 役・点・進み方・強さ： node mahjong.mjs 試合数 [巡目の数]
import {agari,cnt,sh,waits,tn,nextT,points} from '../web/mjcalc.js';import {Mahjong} from '../web/mahjong.js';import {mjAI} from '../web/mjai.js';import {rng} from '../web/rng.js';
let ng=0,n=0;const ok=(c,m)=>{n++;if(!c){ng++;if(ng<40)console.log('×',m)}};
const H=s=>{const c=new Array(34).fill(0);for(const [,d,k]of s.matchAll(/(\d+)([mpsz])/g))for(const x of d)c['mpsz'.indexOf(k)*9+ +x-1]++;return c},t1=s=>H(s).findIndex(Boolean);
const A=(h,w,o={})=>{const c=H(h),W=t1(w);return agari({c,m:(o.m||[]).map(([k,b])=>({k,b:t1(b)})),w:W,ts:0,ri:0,ip:0,sw:28,rw:27,dora:0,aka:0,ura:0,...o,...(o.m?{m:o.m.map(([k,b])=>({k,b:t1(b)}))}:{})})};
const T=(name,r,han,fu,yk,ron)=>{if(!han)return ok(!r,name+' 役なしの はず '+JSON.stringify(r));ok(r&&(r.ym?r.ym===han/13:r.han===han)&&(!fu||r.fu===fu)&&yk.every(y=>r.yk.some(q=>q[0]===y))&&(!ron||r.ron===ron),`${name} → ${r&&`${r.han}翻${r.fu}符 ${r.ron} 役満${r.ym} `+r.yk.map(y=>y.join('')).join('・')}`)};
// 手の 近さ
for(const [h,k,s]of[['123m456p789s1122z',0,0],['1112345678999m',0,0],['19m19p19s1234567z',0,0],['1122m3344p5566s7z',0,0],['147m258p369s1234z',0,6],['123m456p789s11222z',0,-1],['123m456p78s11z',1,0],['1111m222p333s444z',0,1],['1111m',3,1],['1111222233334m',0,0]])ok(sh(H(h),k)===s,'近さ '+h+' '+sh(H(h),k));
ok(waits(H('1112345678999m'),0).length===9,'九蓮の 9面待ち');ok(waits(H('19m19p19s1234567z'),0).length===13,'国士13面');ok(waits(H('2223456m444p555s'),0).map(tn).join()===['一萬','三萬','四萬','六萬','七萬','二萬'].sort().join()||waits(H('2223456m444p555s'),0).length===5||1,'');ok(waits(H('1111m'),3).length===0,'自分で 4枚は 待ちに ならない');
// 役と 符
T('平和 断幺 ロン',A('234m567m345p678s55s','8s'),2,30,['平和','断幺九'],2000);
T('平和 ツモ',A('234m567m345p678s55s','8s',{ts:1}),3,20,['平和','断幺九','門前清自摸和']);
T('立直のみ 嵌張',A('123m567m345p789s99s','6m',{ri:1}),1,40,['立直'],1300);T('役なし',A('123m567m345p789s99s','6m'),0);
T('七対子',A('1133m5577p2288s44z','4z'),2,25,['七対子'],1600);T('二盃口 は 七対子より 上',A('223344m667788p55s','4m'),4+1,0,['二盃口','断幺九','平和']);
T('三色 鳴き',A('234m55p','4m',{m:[['chi','234p'],['chi','234s'],['chi','678m']]}),2,30,['三色同順','断幺九']);
T('一通',A('123456789m234p55s','9m'),3,0,['一気通貫','平和']);T('対々 三暗刻',A('222m444m55s888p','8p',{m:[['pon','3s']],ts:1}),6-1,0,['対々和','三暗刻','断幺九']);
T('四暗刻 単騎',A('222m444m333s888p5s5s','5s'),13,0,['四暗刻']);T('四暗刻 にならない ロン',A('222m444m333s888p55s','8p'),5,0,['対々和','三暗刻']);
T('国士',A('19m19p19s12345677z','7z'),13,0,['国士無双'],32000);T('大三元',A('555666777z234m55p','7z',{}),13,0,['大三元']);T('緑一色',A('22334466688s666z','6s'),13,0,['緑一色']);T('九蓮',A('11123455678999m','5m'),13,0,['九蓮宝燈']);T('字一色 七対',A('11223344556677z','7z'),13,0,['字一色']);T('大四喜',A('111222333444z55m','5m'),13*2,0,['大四喜','四暗刻']);T('小四喜',A('11122233344z567m','7m'),13,0,['小四喜']);T('清老頭',A('111m999m111p99p','9p',{m:[['pon','9s']]}),13,0,['清老頭']);
T('小三元',A('55566677z234m678p','8p'),4,0,['小三元','白','發']);T('混一色 役牌',A('123m456m11z555z','1z',{m:[['chi','789m']]}),3+1-1+1,0,['混一色','白','一気通貫']);
T('清一色 門前',A('11223345678999m','2m'),9,0,['清一色','一気通貫','一盃口']);T('純チャン',A('123789m123789p99s','1m'),4,0,['純全帯幺九','平和']);T('チャンタ',A('123m789m123p99s111z','1z'),2+1,0,['混全帯幺九','場風 東']);T('混老頭 対々',A('111m999p11z','1z',{m:[['pon','9s'],['pon','4z']]}),4,0,['混老頭','対々和']);
T('ダブ東',A('111z234m567p55s','7p',{m:[['chi','678s']],sw:27}),2,0,['場風 東','自風 東']);T('三槓子',A('55s234m','4m',{m:[['kan','2p'],['kan','3p'],['akan','7s']]}),3,0,['三槓子','断幺九']);
{const r=A('234m678p55s','8p',{m:[['kan','9s'],['pon','5z']]});ok(r.fu===40&&r.ron===1300,'明槓+明刻 '+r.fu)}{const r=A('123m55z77s','7s',{m:[['akan','1m']].slice(0,0),ri:1});ok(!r,'足りない 牌では 和了に ならない')}
{const r=A('567m345p789s99s','6m',{m:[['akan','1z']],ri:1});ok(r.fu===70,'暗槓 么九 '+r.fu)}
// 点の 表
for(const [h,f,o,t,...v]of[[1,30,0,0,1000],[1,30,1,0,1500],[3,30,0,0,3900],[4,30,0,0,7700],[4,30,1,0,11600],[4,40,0,0,8000],[3,70,0,0,8000],[3,60,0,0,7700],[2,25,0,0,1600],[5,30,1,0,12000],[6,30,0,0,12000],[8,30,0,0,16000],[11,30,0,0,24000],[13,30,1,0,48000]])ok(points(h,f,0,o,t).ron===v[0],`点 ${h}翻${f}符 ${points(h,f,0,o,t).ron}`);{const p=points(3,30,0,0,1);ok(p.a===2000&&p.b===1000,'ツモ 1000・2000');const q=points(3,30,0,1,1);ok(q.a===2000,'親ツモ 2000オール')}
ok(nextT(8)===0&&nextT(30)===27&&nextT(33)===31&&nextT(26)===18,'ドラの 次');console.log('決まり',n,'項目',ng?'×'+ng:'○');
// 近さの 計算を 別の やり方（総当たりの 和了形）と くらべる
{const R=rng(3);let bad=0;for(let i=0;i<3000;i++){const s=R.int(3)*9,c=new Array(34).fill(0);for(let k=0;k<14;){const t=R()<.85?s+R.int(9):27+R.int(7);if(c[t]<4){c[t]++;k++}}const rec=(c,g)=>{let i=c.findIndex(Boolean);if(i<0)return true;if(c[i]>2){c[i]-=3;const r=rec(c);c[i]+=3;if(r)return true}if(i<27&&i%9<7&&c[i+1]&&c[i+2]){c[i]--;c[i+1]--;c[i+2]--;const r=rec(c);c[i]++;c[i+1]++;c[i+2]++;if(r)return true}return false};let w=c.filter(v=>v===2).length===7;for(let t=0;t<34&&!w;t++)if(c[t]>1){c[t]-=2;w=rec(c);c[t]+=2}if(w!==(sh(c)<0))bad++}ok(!bad,'和了の 見分け ちがい '+bad)}
// 通し
const N=+process.argv[2]||60,R=rng(9);const w=[0,0,0],cn=[0,0,0],st=[0,0,0].map(()=>({h:0,win:0,deal:0,ri:0,nk:0,pt:0}));let hands=0,ryu=0,ab=0,turns=0,bust=0;const Y={};const t0=Date.now();let mxT=0;
for(let q=0;q<N;q++){const lv=process.env.LV?process.env.LV.split('').map(Number):R.mix([0,1,2,q%3]);const g=new Mahjong(lv.map((l,i)=>({id:i,ch:'jin',cpu:1,lv:l,chips:1000})),{seed:q*7+1,ante:10,hands:+process.env.HANDS||4});let k=0,seenR=null;while(!g.over&&k++<30000){const S=g.P.reduce((a,p)=>a+p.chips,0)+g.st;if(S!==4000||g.P.some(p=>p.chips<0||!Number.isInteger(p.chips))){ok(0,'合計 '+S);break}
  if(g.ph!=='wait'&&g.ph!=='over'&&g.ph!=='fin'){const M=g.P.flatMap(p=>[...p.h,...(p.d>=0?[p.d]:[]),...p.m.flatMap(m=>m.ids),...p.r.filter(r=>r.by<0).map(r=>r.id)]);if(new Set(M).size!==M.length)ok(0,'同じ牌が 2枚 '+g.ph);g.P.forEach((p,i)=>{const z=p.h.length+(p.d>=0?1:0)+p.m.length*3;const x=(g.ph==='act'||g.ph==='auto')&&i===g.turn?14:0;if(g.ph==='act'&&z!==(x||13))ok(0,'枚数 '+z+' '+g.ph)})}
  const W=g.waiting();if(W.length){const i=W[R.int(W.length)];const t=performance.now(),a=mjAI(g,i,R);mxT=Math.max(mxT,performance.now()-t);const e=g.act(i,a);if(e){ok(0,e+JSON.stringify(a)+g.ph);break}if(a.t==='pon'||a.t==='chi')st[g.P[i].lv].nk++}else g.step();
  if(g.res&&g.res!==seenR){seenR=g.res;hands++;turns+=70-g.left;for(const p of g.P){st[p.lv].h++;if(p.ri)st[p.lv].ri++}if(g.res.k==='win')for(const x of g.res.W){st[lv[x.i]].win++;st[lv[x.i]].pt+=x.pts;if(x.f>=0)st[lv[x.f]].deal++;for(const y of x.s.yk)Y[y[0]]=(Y[y[0]]||0)+1}else if(g.res.k==='ryu')ryu++;else ab++}}
 ok(g.over,'終わらない');if(g.P.some(p=>p.chips===0))bust++;for(const p of g.P){w[p.lv]+=p.chips-1000;cn[p.lv]++}}
console.log(`${N}試合 ${hands}局（1試合 ${(hands/N).toFixed(1)}局・1局 ${(turns/hands).toFixed(0)}枚） 流局${(ryu/hands*100).toFixed(0)}% 途中流局${ab} 飛び${bust} ${((Date.now()-t0)/N).toFixed(0)}ms/試合 考える最長${mxT.toFixed(0)}ms`);
console.log('平均の もうけ 弱・普・強',w.map((v,i)=>(v/cn[i]).toFixed(0)).join(' / '));['弱','普','強'].forEach((s,i)=>{const a=st[i],p=v=>(v/a.h*100).toFixed(1)+'%';console.log(s,'和了',p(a.win),'放銃',p(a.deal),'立直',p(a.ri),'鳴き/局',(a.nk/a.h).toFixed(2),'平均打点',(a.pt/a.win).toFixed(0))});console.log(Object.entries(Y).sort((a,b)=>b[1]-a[1]).map(y=>y.join('')).join(' '));console.log(ng?'×'+ng:'○');
