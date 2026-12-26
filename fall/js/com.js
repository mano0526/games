// コンピューターの考え：連鎖を 組む・危ない所を 掘る・相手の こうげきに 合わせて 返す
// 計算は 少しずつ（ジェネレーター）。1コマに 使う時間を かぎって、画面を 止めない。
(function(root){'use strict';
const C=root.Core||require('./core.js');const{TW,TH,PW,PHH,POFF,OJ,ROT,PK,CHAIN_P,COLOR_B,GROUP_B,OJ_LINE}=C;const N=PW*PHH;
const LV=[{think:.85,key:.17,noise:14,want:2,beam:0,tn:1.6,tt:.6},{think:.42,key:.095,noise:2.5,want:4,beam:6,tn:1,tt:.45},{think:.16,key:.048,noise:.3,want:6,beam:12,tn:.1,tt:.27}];
// 相手ごとの くせ ai.P（tabi.js）：LV の数字の 上書き＋ cnt 1＝こちらが うつまで ためて 返す／one 1＝ブロックで 1列ずつ コンボ（テトラを ねらわない）
const LX=ai=>ai.P?(ai.L=ai.L||Object.assign({},LV[ai.lv],ai.P)):C.RULE.mode==='score'&&ai.lv===1?SC1:LV[ai.lv];
// スコア方式の 普通：つぶされる 心配が ないので 1つ 長い れんさを ねらう（ブロックと 五分に するため）
const SC1=Object.assign({},LV[1],{want:5,think:.36});
// ---------- まる ----------
const _st=new Int16Array(N),_sn=new Uint8Array(N);
function settle(g){for(let x=0;x<PW;x++){let w=N-PW+x;for(let i=w;i>=0;i-=PW){const v=g[i];if(!v)continue;if(w!==i){g[w]=v;g[i]=0;}w-=PW;}}}
function sim(g){let chain=0,score=0,dug=0;for(;;){settle(g);_sn.fill(0);let n=0,gb=0,cm=0;let any=false;
    for(let i=PW;i<N;i++){const v=g[i];if(!v||v===OJ||_sn[i])continue;let h=0,t=0;_st[t++]=i;_sn[i]=1;while(h<t){const c=_st[h++],x=c%PW;let k;if(x<PW-1&&g[k=c+1]===v&&!_sn[k]){_sn[k]=1;_st[t++]=k;}if(x>0&&g[k=c-1]===v&&!_sn[k]){_sn[k]=1;_st[t++]=k;}if((k=c+PW)<N&&g[k]===v&&!_sn[k]){_sn[k]=1;_st[t++]=k;}if((k=c-PW)>=PW&&g[k]===v&&!_sn[k]){_sn[k]=1;_st[t++]=k;}}
      if(t>=4){any=true;n+=t;gb+=GROUP_B(t);cm|=1<<v;for(let q=0;q<t;q++){const c=_st[q],x=c%PW;g[c]=0;if(x<PW-1&&g[c+1]===OJ){g[c+1]=0;dug++;}if(x>0&&g[c-1]===OJ){g[c-1]=0;dug++;}if(c+PW<N&&g[c+PW]===OJ){g[c+PW]=0;dug++;}if(c-PW>=PW&&g[c-PW]===OJ){g[c-PW]=0;dug++;}}}}
    if(!any)break;chain++;let cc=0;for(let b=1;b<6;b++)if(cm>>b&1)cc++;score+=10*n*Math.max(1,CHAIN_P[Math.min(18,chain-1)]+COLOR_B[cc]+gb);}
  return{g,chain,score,dug};}
function heights(g,hs){for(let x=0;x<PW;x++){let y=0;while(y<PHH&&!g[y*PW+x])y++;hs[x]=PHH-y;}return hs;}
function place(g,x,r,a,b){const o=POFF[r],top=c=>{let y=PHH-1;while(y>=0&&g[y*PW+c])y--;return y;};const x2=x+o[0];if(x2<0||x2>=PW)return null;const ng=g.slice();
  if(!o[0]){const t=top(x);if(t<1)return null;ng[t*PW+x]=r===2?b:a;ng[(t-1)*PW+x]=r===2?a:b;}else{const t1=top(x),t2=top(x2);if(t1<1||t2<1)return null;ng[t1*PW+x]=a;ng[t2*PW+x2]=b;}return ng;}
function reach(hs,x,r){for(let q=Math.min(2,x);q<=Math.max(2,x+(POFF[r][0]>0?1:0));q++)if(hs[q]>=12)return false;return true;}
const PL=[];for(let r=0;r<4;r++)for(let x=0;x<PW;x++)if(x+POFF[r][0]>=0&&x+POFF[r][0]<PW)PL.push([x,r]);
const _h=new Int8Array(PW);
// 連鎖の のびしろ：どこかに 1〜2こ 足したら 何連鎖に なるか
function potential(g,cols){let best=0,sc=0;heights(g,_h);const hs=Array.from(_h);for(let x=0;x<PW;x++){if(hs[x]>=11)continue;const i=(PHH-1-hs[x])*PW+x;for(const c of cols){
      // となりに 同じ色が ない所は 発火点に ならない
      if(!((x>0&&g[i-1]===c)||(x<PW-1&&g[i+1]===c)||(i+PW<N&&g[i+PW]===c)))continue;const ng=g.slice();ng[i]=c;if(i-PW>=PW)ng[i-PW]=c;const r=sim(ng);if(r.chain>best||r.chain===best&&r.score>sc){best=r.chain;sc=r.score;}}}return best+Math.min(.9,sc/40000);}
function evalP(g,lv,cols,dig){heights(g,_h);let s=0,oj=0,tot=0;for(let x=0;x<PW;x++){const h=_h[x];tot+=h;if(h>=11)s-=(h-10)*14;}
  if(_h[2]>=8)s-=(_h[2]-7)*16;if(_h[3]>=10)s-=12;const av=tot/PW;for(let x=0;x<PW;x++){const w=av+(x===0||x===5?1.2:x===1||x===4?.2:-.7);s-=Math.abs(_h[x]-w)*(lv?1.5:.8);}
  let conn=0;for(let i=PW;i<N;i++){const v=g[i];if(!v)continue;if(v===OJ){oj++;continue;}const x=i%PW;if(x<PW-1&&g[i+1]===v)conn++;if(i+PW<N&&g[i+PW]===v)conn++;}
  s+=conn*(lv===2?1.6:1.9)-oj*(dig?3.2:1.4);if(lv>0)s+=potential(g,cols)*(dig?6:lv===2?11:8);return s;}
function*planP(o,ai,opp){const f=o.f,lv=ai.lv,L=LX(ai),c=f.cur,g0=Uint8Array.from(f.g),hs=Array.from(heights(g0,new Int8Array(PW)));
  const pend=o.pend+o.wait.reduce((a,w)=>a+w.n,0);let ojN=0,cells=0;for(const v of g0){if(v)cells++;if(v===OJ)ojN++;}
  const danger=hs[2]>=9||Math.max(...hs)>=11||cells>=52,dig=ojN>=5;const mg=C.margin();const fires=[],keep=[];
  for(const[x,r]of PL){if(!reach(hs,x,r))continue;const ng=place(g0,x,r,c.a,c.b);if(!ng)continue;const res=sim(ng);const nz=(Math.random()-.5)*L.noise;
    if(res.chain){const e=evalP(res.g,Math.min(lv,1),f.cols,dig);fires.push({x,r,chain:res.chain,oj:Math.floor((res.score+f.carry)/70*mg)+(f.acb?30:0),dug:res.dug,e:e+nz,g:res.g});}
    else keep.push({x,r,s:evalP(res.g,lv,f.cols,dig)+nz,g:res.g});}
  yield;keep.sort((a,b)=>b.s-a.s);
  // 先読み：つぎ・つぎのつぎまで 置いてみて、いちばん のびる 置き方へ
  let look=0;
  if(L.beam){let beam=keep.slice(0,L.beam*2).map(k=>({root:k,g:k.g,s:k.s}));const q=lv===2?f.q.slice(0,2):f.q.slice(0,1);
    for(const[a,b]of q){const nx=[];for(const n of beam){const h2=Array.from(heights(n.g,_h));for(const[x,r]of PL){if(!reach(h2,x,r))continue;const ng=place(n.g,x,r,a,b);if(!ng)continue;const res=sim(ng);if(res.chain){const oj=res.score/70;if(res.chain>=2){const k={root:n.root,s:n.s,oj,chain:res.chain,x,r};n.root.fut=n.root.fut&&n.root.fut.oj>oj?n.root.fut:k;look=Math.max(look,oj);}if(dig&&res.dug)nx.push({root:n.root,g:res.g,s:evalP(res.g,1,f.cols,dig)+res.dug*4});continue;}
          nx.push({root:n.root,g:res.g,s:0,w:res});}yield;}
      // まず かるい目安で しぼってから 連鎖の のびしろを 見る
      for(const n of nx)if(!n.s)n.p=evalP(n.g,0,f.cols,dig);nx.sort((p,q)=>(q.p||q.s)-(p.p||p.s));const cut=nx.slice(0,L.beam*4);for(let i=0;i<cut.length;i++){const n=cut[i];if(n.p!=null){n.s=n.p+potential(n.g,f.cols)*(dig?6:11);n.p=null;}if(i%6===5)yield;}
      cut.sort((p,q)=>q.s-p.s);beam=cut.slice(0,L.beam);if(!beam.length)break;}
    for(const k of keep)k.d=-1e9;for(const n of beam)if(n.root.d<n.s)n.root.d=n.s;for(const k of keep)k.s=(k.d>-1e8?k.d:k.s-60)+(k.fut?Math.min(40,k.fut.oj*.4):0);keep.sort((a,b)=>b.s-a.s);}
  const big=fires.slice().sort((a,b)=>b.oj-a.oj)[0];const oppH=opp&&opp.md?opp.h:0;let pick=null,why='組む';
  if(big){
    if(danger){pick=big;why='にげる';}
    else if(pend>=(lv===0?1:lv===1?4:6)&&big.oj>0){// 返し：受けきれる いちばん 小さい 連鎖。足りなければ 大きいのを うつ
      const en=fires.filter(k=>k.oj>=pend).sort((a,b)=>a.oj-b.oj)[0];const later=lv===2&&look>big.oj*1.8&&pend<18;if(en){pick=en;why='返す';}else if(!later&&(pend>=12||big.oj>=pend*.5||lv===0)){pick=big;why='返す';}}
    if(!pick&&!(L.cnt&&cells<44)&&big.chain>=L.want&&big.oj>look*(lv===2?.8:.5)){pick=big;why='うつ';}
    if(!pick&&cells>=(lv===2?48:42)&&big.chain>=Math.max(2,L.want-2)){pick=big;why='うつ';}
    if(!pick&&!L.cnt&&oppH>=.62&&big.oj>=10&&lv>0){pick=big;why='たたみかける';}
    if(!pick&&dig){const d=fires.filter(k=>k.dug>0).sort((a,b)=>(b.dug*4+b.e)-(a.dug*4+a.e))[0];if(d&&(!keep[0]||d.e+d.dug*5>keep[0].s-(L.beam?24:6))){pick=d;why='掘る';}}
    if(!pick&&lv===0&&big.chain>=2){pick=big;why='うつ';}
    if(!pick&&lv===0&&Math.random()<.35){pick=big;why='うつ';}}
  if(!pick)pick=keep[0]||big;if(pick&&why==='組む'&&dig)why='掘る';ai.why=why;return pick||{x:2,r:0};}
// ---------- ブロック ----------
function tPlace(g,k,r,x){if(!C.tFits(null,k,r,x,0,g))return null;let y=0;while(C.tFits(null,k,r,x,y+1,g))y++;const ng=g.slice();const id=PK.indexOf(k)+1;let top=99;for(const[a,b]of ROT[k][r]){const Y=y+b;if(Y<0)return null;ng[Y*TW+x+a]=id;top=Math.min(top,Y);}
  let lines=0,w=TH-1,dug=0;const out=new Int8Array(TW*TH);for(let yy=TH-1;yy>=0;yy--){let q=true,gb=false;for(let xx=0;xx<TW;xx++){const v=ng[yy*TW+xx];if(!v){q=false;break;}if(v===8)gb=true;}if(q){lines++;if(gb)dug++;continue;}for(let xx=0;xx<TW;xx++)out[w*TW+xx]=ng[yy*TW+xx];w--;}
  return{g:out,lines,dug,land:TH-top};}
const ATK=[0,0,1,2,4];
function evalT(res,m,lv){const g=res.g;let agg=0,holes=0,cover=0,bump=0,maxH=0,wells=0,rt=0;const hs=[];
  for(let x=0;x<TW;x++){let y=0;while(y<TH&&!g[y*TW+x])y++;const h=TH-y;hs.push(h);agg+=h;if(h>maxH)maxH=h;for(let q=y+1;q<TH;q++)if(!g[q*TW+x]){holes++;cover+=Math.min(4,q-y);}}
  for(let y=0;y<TH;y++){let p=1;for(let x=0;x<TW;x++){const v=g[y*TW+x]?1:0;if(v!==p)rt++;p=v;}if(!p)rt++;}
  const wc=m.well?TW-1:TW;for(let x=0;x<wc-1;x++)bump+=Math.abs(hs[x]-hs[x+1]);for(let x=0;x<wc;x++){const l=x?hs[x-1]:20,r=x<wc-1?hs[x+1]:(m.well?hs[x]+2:20),d=Math.min(l,r)-hs[x];if(d>=3)wells+=d-2;}
  let s=-holes*7.5-cover*.9-bump*.75-wells*2.2-rt*.35-res.land*.35-Math.max(0,maxH-12)*3;
  if(m.dig)s+=res.lines*6+res.dug*7;else if(m.counter)s+=ATK[res.lines]*9+res.lines*3;else if(m.well){s+=res.lines===4?70:-res.lines*7;if(hs[TW-1]>0)s-=hs[TW-1]*3.4;}else s+=res.lines*3.5+(res.lines===4?14:0);
  return s;}
function*planT(o,ai){const f=o.f,lv=ai.lv,L=LX(ai),g=f.g,H=C.stackH(f);const pend=o.pend+o.wait.reduce((a,w)=>a+w.n,0);let gr=0;for(let y=0;y<TH;y++)if(g[y*TW]===8||g[y*TW+1]===8)gr++;
  const m={dig:H>=(lv===2?13:11)||(gr>=4&&H>=7),counter:pend>=OJ_LINE*(lv===2?2:1)||f.combo>=1,well:lv>=1&&H<12&&!L.one};if(m.dig||m.counter)m.well=false;ai.why=m.dig?'掘る':pend>=OJ_LINE&&m.counter?'返す':'組む';
  const opts=[[f.cur.k,false]],hk=f.hold||f.q[0];if(!f.held&&hk&&hk!==f.cur.k)opts.push([hk,true]);let L1=[];
  for(const[k,useH]of opts)for(let r=0;r<(k==='O'?1:4);r++)for(let x=-2;x<TW;x++){const res=tPlace(g,k,r,x);if(res)L1.push({k,r,x,useH,res,s:evalT(res,m,lv)+(Math.random()-.5)*L.tn*6-(useH?.4:0)});}
  L1.sort((a,b)=>b.s-a.s);yield;if(!L1.length)return null;
  if(lv>0){const nx=(u)=>u&&!f.hold?f.q[1]:f.q[0];const top=L1.slice(0,lv===2?14:6);for(const a of top){let b=-1e9;const k=nx(a.useH);if(k)for(let r=0;r<(k==='O'?1:4);r++)for(let x=-2;x<TW;x++){const q=tPlace(a.res.g,k,r,x);if(q){const s=evalT(q,m,lv);if(s>b)b=s;}}a.s=b+(a.res.lines===4&&m.well?70:m.dig?a.res.lines*6+a.res.dug*7:m.counter?ATK[a.res.lines]*9:0)+(Math.random()-.5)*L.tn*2;yield;}top.sort((a,b)=>b.s-a.s);L1=top;}
  return L1[0];}
// ---------- 手を 動かす ----------
function input(o,ai,dt,opp,budget){const f=o.f,inp={x:0},L=LX(ai);
  if(o.item&&o.item.s.length&&f.ph==='play'&&f.cur){ai.it=(ai.it||0)+dt;const k=o.item.s[0],h=C.stackH(f)/(f.md==='t'?20:12),pend=o.pend;const good=k==='broom'?h>.45:k==='shield'?pend>0||h>.5||ai.it>9:k==='bomb'?(opp&&opp.h>.4)||ai.it>5:ai.it>3;if(ai.it>[3,1.2,.5][ai.lv]&&good){ai.it=0;ai.cur=null;return{x:0,item:true};}}
  if(!f.cur||f.ph!=='play')return inp;
  if(ai.cur!==f.cur.id||ai.md!==f){ai.cur=f.cur.id;ai.md=f;ai.gen=f.md==='t'?planT(o,ai):planP(o,ai,opp);ai.plan=null;ai.t=(f.md==='t'?L.tt:L.think)*(.7+Math.random()*.6);ai.tries=0;}
  ai.t-=dt;
  if(ai.gen){const t0=budget?performance.now():0;for(;;){const r=ai.gen.next();if(r.done){ai.plan=r.value;ai.gen=null;break;}if(budget&&performance.now()-t0>budget)return inp;}}
  if(ai.t>0||!ai.plan)return inp;const pl=ai.plan,c=f.cur;
  if(f.md==='p'&&ai.fall){if(c.x===pl.x&&c.r===pl.r)return{x:0,soft:true};ai.fall=false;}
  ai.t=L.key*(.8+Math.random()*.4);f.dasDir=0;
  if(pl.useH&&!ai.usedH){ai.usedH=true;inp.hold=true;ai.gen=null;ai.keep=pl;setTimeout0(ai,f);return inp;}
  if(ai.tries++>16){if(f.md==='t')inp.hard=true;else return{x:0,soft:true};return inp;}
  if(c.r!==pl.r){if((pl.r-c.r+4)%4===3)inp.ccw=true;else inp.cw=true;if(c.x!==pl.x&&ai.lv===2)inp.x=Math.sign(pl.x-c.x);return inp;}
  if(c.x!==pl.x){inp.x=Math.sign(pl.x-c.x);return inp;}
  if(f.md==='t'){ai.usedH=false;inp.hard=true;return inp;}ai.fall=true;return{x:0,soft:true};}
// ホールドの あとは 同じ計画の つづき（考え直さない）
function setTimeout0(ai,f){ai.cur=(f.pid||0)+1;ai.plan=ai.keep;}
root.Com={input,LV,sim};if(typeof module!=='undefined')module.exports=root.Com;
})(typeof window!=='undefined'?window:globalThis);
