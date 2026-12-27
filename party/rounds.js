// 何本勝負：すぐ 決着する ミニゲームを「先に N本」か「何回かの 合計」に する（1本 30秒〜1分に そろえる）。
//  もとの MGS.名.create は さわらず 外から 包む。中の g の 値は そのまま 見える（time・ai・actors など）
var MGR=0; // いま 何本め（0から）。ピタリ10びょう が お題を かえるのに 使う
// tie:1＝ひきわけの時だけ もう1回（短い「さいごの 勝負」）
const MGR_T={jump:{need:1,max:2,tie:1},tiles:{need:1,max:2,tie:1},rock:{need:1,max:2,tie:1},volley:{need:1,max:2,tie:1},snow:{need:1,max:2,tie:1},raid:{need:1,max:2,tie:1},hockey:{need:1,max:2,tie:1,sec:6},pushball:{need:1,max:2,tie:1},sumo:{need:2,max:4,team:{need:3,max:5}},balloon:{need:2,max:5},mash:{need:2,max:4},dodge:{need:2,max:4},tug:{need:2,max:3},tag:{need:2,max:3},hammer:{need:2,max:3},boat:{need:3,max:5},stop10:{need:2,max:3},count:{sum:2,val:g=>g.scores().map(v=>-v),low:1,u:'こ ちがい'}};
function mgRounds(key,o0){const def=MGS[key],make=def.create,desc=def.desc;def.rounds=o0;const oo=m=>o0.team&&m!=='ffa'?o0.team:o0;if(!o0.tie)def.desc=m=>{const o=oo(m);return desc(m)+(o.sum?`${o.sum}回の ごうけいで 勝負！`:`先に ${o.need}本 とったら 勝ち！`)};
 def.create=(mode,teams)=>{const o=oo(mode),PL=PLs(teams),own=mode==='ffa'||mode==='1v1'?PL.map(i=>[i]):teams.groups,win=own.map(()=>0),sum=[0,0,0,0],N=o.sum||o.max;let n=0,gap=-1,last=null,lastK=-1,fin=false,W_=[],tot=null;const born=()=>{MGR=n;const g=make(mode,teams);MGR=0;if(o.tie&&n){if(typeof g.time==='number')g.time=Math.min(g.time,o.sec||20);if(typeof g.dur==='number')g.dur=Math.min(g.dur,20)}return g};let g=born();
  const close=()=>{last=g.winners();n++;if(o.sum){const v=o.val(g);PL.forEach(i=>sum[i]+=v[i]);tot=sum.map((v,i)=>PL.includes(i)?v:null);lastK=-1;if(n>=N){const m=(o.low?Math.min:Math.max)(...PL.map(i=>sum[i]));W_=PL.filter(i=>sum[i]===m);fin=true}}
   else{lastK=-1;if(last.length)own.forEach((q,k)=>{if(q.some(i=>last.includes(i))){win[k]++;lastK=k}});const m=Math.max(...win);if(m>=o.need||n>=N){fin=true;W_=m>0?own.filter((q,k)=>win[k]===m).flat():[]}}
   if(!fin){gap=o.sum?1.49:0;sfx(last.length?'star':'blip')}};
  const own_={update(dt){if(fin)return;if(gap>=0){const a=gap;gap+=dt;if(a<1.5&&gap>=1.5){g=born();FX.parts=[];FX.floats=[];g.practice=own_.practice;sfx('beep')}if(gap>=2.5){gap=-1;sfx('go')}return}g.update(dt);if(g.done)close()},
   get done(){return fin},get gapAt(){return gap},get time(){return gap>=0&&!fin?null:g.time},winners:()=>fin?W_.slice():g.winners(),scores:()=>[0,1,2,3].map(i=>{if(!PL.includes(i))return-1e9;if(o.sum)return o.low?-sum[i]:sum[i];return win[own.findIndex(q=>q.includes(i))]}),
   resultVals:()=>[0,1,2,3].map(i=>!PL.includes(i)?null:o.sum?sum[i]+o.u:win[own.findIndex(q=>q.includes(i))]+'本'),
   draw(c){g.draw(c);if(!o.tie)pips(c);if(gap>=0)between(c)}};
  if(o.tie){delete own_.scores;delete own_.resultVals}
  const pips=c=>{c.font=`400 20px ${FD}`;let x=22+c.measureText(def.name).width+52;if(o.sum){hudPill(c,x,22,96,40,'rgba(43,33,64,.94)');txt(c,`${Math.min(n+1,N)}`,x+30,43,{s:23,f:FD,w:400,col:C.gold});txt(c,`/ ${N}回`,x+62,43,{s:15,col:'#fff'});return}
   const w=36+o.need*19;own.forEach((q,k)=>{const col=mode==='ffa'||mode==='1v1'?CHARS[P(q[0]).ci].col:teams.colors[k];hudPill(c,x,23,w,38,mixc(col,'#1a1030',.30));if(q.length===1)drawChar(c,P(q[0]).ci,x+18,41,14,{noShadow:true});else{circ(c,x+18,42,9);c.fillStyle=col;c.fill();c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke()}
    for(let j=0;j<o.need;j++){const on=j<win[k],pop=on&&k===lastK&&j===win[k]-1&&gap>=0?1+.9*Math.max(0,1-gap*3):1;drawStar(c,x+41+j*19,42,8*pop,0,on?C.gold:'rgba(255,255,255,.28)',0)}x+=w+7})};
  const between=c=>{if(gap<1.5){const a=Math.min(1,gap*5),k=easeBack(Math.min(1,gap*3.4));c.fillStyle=`rgba(20,10,40,${.5*a})`;c.fillRect(0,H/2-112,W,224);const L=last,m=L.length;if(m)L.forEach((i,j)=>drawChar(c,P(i).ci,W/2+(j-(m-1)/2)*112-(m<2?200:m<3?250:330),H/2+18,54*k,{noShadow:true,mood:'win'}));
     const tx=m?(lastK>=0?`${win[lastK]}本め ゲット！`:''):'ひきわけ！';txt(c,tx,W/2+(m?(m<2?60:m<3?110:190):0),H/2,{s:62*k,f:FD,w:400,col:m?C.gold:'#fff',st:C.ink,sw:12});}
    else{const k=easeBack(Math.min(1,(gap-1.5)*4)),lastG=o.sum?n===N-1:own.length===2?win.every(v=>v===o.need-1):n===N-1;c.fillStyle='rgba(20,10,40,.28)';c.fillRect(0,0,W,H);txt(c,lastG?'さいごの 勝負！':`${n+1}${o.sum?'回':'本'}め`,W/2,H/2,{s:96*k,f:FD,w:400,col:lastG?C.gold:'#fff',st:C.ink,sw:15})}};
  return new Proxy(own_,{get:(t,k)=>k in t?t[k]:g[k],set:(t,k,v)=>{if(k==='practice'){t.practice=v;g.practice=v}else g[k]=v;return true},has:(t,k)=>k in t||k in g})}}
for(const k in MGR_T)mgRounds(k,MGR_T[k]);
