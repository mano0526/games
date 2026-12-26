// あぶり：本物のページで、キーを おして 焼き色が つくか・点・こげ・2度目・友だちの 画面。 node abu.js [2＝友だちと]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--in-process-gpu']});const p=await b.newPage({viewport:{width:480,height:270}});const er=[];p.on('pageerror',e=>er.push(e.stack.slice(0,300)));p.on('response',r=>r.status()===404&&!/favicon/.test(r.url())&&er.push('404 '+r.url()));
await p.goto('http://127.0.0.1:8779/yonaki.html?test=1&q=0&np=local');await p.waitForFunction('window.__ready',null,{timeout:70000});
console.log((await p.evaluate(async()=>{const y=__y,out=[],ok=(n,v,x='')=>out.push((v?'○ ':'× ')+n+' '+JSON.stringify(x));y.g.frame=function(dt){this.time+=dt;this.fr++};y.newGame(0);const S=y.sim;S.svc=null;S.s.day=4;S.s.money=50000;y.hud.shut();const D=1/30,T=n=>{for(let i=0;i<n;i++)y.step(D)},K=d=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:'Space'})),th=k=>y.t.things().find(t=>t.k===k);
 T(2);ok('買う前は 無い',!y.kit.tc.o.visible&&!th('abu'));ok('買える',!y.do('up','abu')&&S.s.money===38000,S.s.money);T(2);ok('買うと 台に 出る',y.kit.tc.o.visible);
 S.open('night');y.hud.shut();S.s.stock.chashu=30;S.flow=()=>{};S.svc.list.forEach((q,i)=>q.at=150+i*9);S.cs.length=0;y.P.x=0;y.P.z=-1.1;T(3);
 const mk=(t,i=0)=>{const b=S.newBowl('shoyu');b.amt=.55;b.soup=1;b.temp=.8;b.nd={t:12,wet:0,f:2};for(const k of t)S.top(k,b);T(8);return b};
 const n0=mk(['menma']);ok('チャーシューが 無いと 断る',th('abu')?.nf===1&&y.do('abu',n0.id,.8)==='no',th('abu')?.t);S.trash(n0);const b=mk(['chashu']);
 const go=async(sec)=>{const t=th('abu');K(1);T(2);y.t.go(t);T(Math.round(sec*30));K(0);T(24)};
 await go(1.0);const v1=b.ab;ok('すぐ 離すと まだ',v1>0&&v1<.42,v1);await go(1.9);ok('つづきから 香ばしい',b.ab>=.72&&b.ab<=.96,b.ab);ok('焼き色が 絵に 出る',y.kit.view(b).sp.ch===b.ab,y.kit.view(b).sp.ch);ok('バーナーが 台に もどる',!y.kit.tc.on&&Math.abs(y.kit.tc.o.position.x-.572)<.01&&y.g.U.uFi.value.w===0);ok('香ばしい 丼は もう あぶらない',!th('abu').b);
 const c=S.spawn('mori');c.seat=S.seats[2];S.seats[2].c=c;c.path=[];c.sit=1;const J=ab=>{c.st='wait';c.res=null;c.o={t:'shoyu',f:2,s:1,m:{},ex:{}};c.wait=5;S.az.kz=0;S.seats[2].mess=0;const q=S.bowls[3]={id:'z'+ab,i:3,type:'shoyu',amt:.5,soup:1,q:30,temp:.7,nd:{t:40,wet:0},tops:{chashu:1},cid:c.id,n:0,ab};S.serve(q,c);const v=c.res.s;c.bowl=null;return v};
 const a=J(0),d=J(.8),e=J(1.1),f=J(.5);ok('点：なし・うすい +2・香ばしい +6・こげ −8',Math.abs(d-a-6)<.01&&Math.abs(e-a+8)<.01&&Math.abs(f-a-2)<.01,[a,f,d,e].map(v=>+v.toFixed(1)));
 c.who='gouda';const g2=J(.8),g3=J(1.1),g0=J(0);c.who='mori';ok('あぶり好きは さらに +5、こげは 同じ',Math.abs(g2-g0-11)<.01&&Math.abs(g3-g0+8)<.01,[g0,g2,g3].map(v=>+v.toFixed(1)));
 S.trash(b);S.cs.length=0;const h=mk(['chashu','chashu']);await go(4.5);ok('ねばると こげて 自分で 止まる',h.ab===1.25&&!y.get().act,h.ab);ok('こげた丼は もう だめ',y.do('abu',h.id,.8)==='no');ok('変な 値',y.do('abu',h.id,'x')==='bad'||y.do('abu',h.id,NaN)==='bad');
 const g=mk(['chashu']);K(1);T(2);y.t.go(th('abu'));T(30);S.trash(g);T(30);K(0);T(20);ok('とちゅうで 丼が 消えても 止まらない',!y.get().act&&!y.kit.tc.on);
 return out})).join('\n'));console.log(er.join('\n')||'○ エラーなし');await b.close()})();
