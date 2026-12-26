// 団体さん：大きな卓（up.tbl）に 3〜4人で すわる。1杯めを 出してから 決まった秒の うちに 全員ぶん そろうと「乾杯」。
// 決まりだけ（画面も 通信も 知らない）。先に ならべて 作っておくほど そろえやすいが、待たせると 冷める・帰る
export const CREW={
 okouchi:{n:'大河内社長',k:'印刷所の みなさん',x:1,pat:120,eat:30,w:[1,1.2,1,1],v:'太',tip:100,pf:[1,2,3,3],ps:[2,4,1]},
 hamaguchi:{n:'浜口さん',k:'印刷所の みなさん',x:1,pat:120,eat:29,w:[1,1,1.1,1],v:'女',tip:0,pf:[1,3,4,1],ps:[4,4,0]},
 jinnai:{n:'陣内さん',k:'印刷所の みなさん',x:1,pat:120,eat:24,w:[1,1.2,1,.9],v:'男',tip:0,pf:[3,4,2,0],ps:[0,2,4]},
 misaki:{n:'美咲さん',k:'印刷所の みなさん',x:1,pat:120,eat:28,w:[1,.9,1.3,1],v:'娘',tip:0,pf:[1,3,4,1],ps:[2,4,1]}};
// 商店街で はたらく 8人：予約の席と、常連だけでは 足りないほど 混んだ時に 来る（帳面の「常連」には 数えない）
export const TOWN={
 tomoe:{n:'巴さん',k:'花屋の 娘さん',x:1,pat:92,eat:27,w:[1,.9,1.2,1],v:'女',tip:0,pf:[1,3,4,1]},
 senba:{n:'田中さん',k:'電器屋の 主人',x:1,pat:112,eat:32,w:[1,1.2,.8,1.2],v:'爺',tip:0,pf:[1,2,3,3],ps:[3,4,0]},
 tokuda:{n:'高木さん',k:'床屋の 主人',x:1,pat:96,eat:26,w:[1,1.1,1.1,.9],v:'渋',tip:50,pf:[1,4,3,1]},
 nagi:{n:'凪さん',k:'銭湯の 番台さん',x:1,pat:84,eat:23,w:[1,1,1.2,.9],v:'娘',tip:0,pf:[2,4,2,0],ps:[1,3,3]},
 isao:{n:'まつ田さん',k:'肉屋の 主人',x:1,pat:72,eat:18,w:[.9,1.1,1.5,.8],v:'太',tip:50,pf:[3,4,1,0],ps:[0,1,5]},
 kiyo:{n:'キヨさん',k:'ふとん屋の おかみさん',x:1,pat:118,eat:38,w:[1,1,.9,1.3],v:'婆',tip:0,pf:[0,0,3,5],ps:[5,3,0]},
 ryoko:{n:'良子さん',k:'薬剤師',x:1,pat:88,eat:27,w:[1,1,1,1.2],v:'静',tip:0,pf:[0,2,4,2],ps:[3,4,0]},
 makoto:{n:'誠先生',k:'そろばん塾の 先生',x:1,pat:78,eat:22,w:[1.1,1,.9,1],v:'男',tip:0,pf:[2,4,2,0]}};
const TRIO=[['haruka','rin','kenta'],['gouda','kenta','mori'],['mitsuko','tadokoro','haruka'],['saeki','rin','mori'],['senba','isao','tokuda'],['tomoe','ryoko','nagi'],['kiyo','mitsuko','ryoko'],['makoto','isao','nagi','tokuda']];
import * as YK from './yoyaku.js';
export const GT=(n,yk)=>yk?YK.GT(n):18+11*(n-2);                                             // そろえる 秒（3人 29・4人 40）
export const BONUS=n=>n*150;
export const mem=(S,c)=>c.gp?S.cs.filter(q=>q.gp===c.gp):[];
// 空いている 卓（4席とも 空き）。奥の間 → 店の中の卓の 順
const free=S=>{const U=S.s.up;for(const a of[...(U.oku&&!YK.hold(S)?[16,20]:[]),...(U.tbl?[12]:[])]){const L=S.seats.filter(s=>s.i>=a&&s.i<a+4&&!s.c&&!s.dish);if(L.length===4)return L}return []};
// 夜は 1組（人手が 多いと 2組）、昼は ときどき。名前の 順番ではなく 時刻で まぜる
export function plan(S,L,k,len){const s=S.s;if(!(s.up.tbl||s.up.oku)||s.day<2)return;if(YK.plan(S,L,k,len)){L.sort((a,b)=>a.at-b.at);return}const n=(k==='night'?(S.hc()>=3?2:S.R()<.85?1:0):S.R()<.4?1:0)+(s.up.oku&&S.R()<(k==='night'?.75:.35)?1:0);for(let i=0;i<n;i++)L.push({who:'okouchi',grp:1,at:len*((n>1?.14+.38*i:.2)+.26*S.R())});L.sort((a,b)=>a.at-b.at)}
// 来た時。卓が 空いていなければ 少し待って もう1度、だめなら あきらめる
export function come(S,q){if(q.grp===2)return YK.come(S,q);const V=S.svc,F=free(S);if(F.length<4){if(V.t<V.len*.8&&(q.tr=(q.tr||0)+1)<12){q.at=V.t+5;V.list.push(q);V.list.sort((a,b)=>a.at-b.at)}return}
 const T=TRIO.filter(t=>t.every(w=>!S.cs.some(c=>c.who===w))),A=Object.keys(CREW);let W=S.R()<.62||!T.length?(S.R()<.6?A:A.filter((_,i)=>i!==1+(S.R()*3|0))):T[S.R()*T.length|0];if(W.some(w=>S.cs.some(c=>c.who===w)))return;
 let a=null;const sp=1.18;W.forEach((w,i)=>{const c=S.spawn(w);delete c.o.om;a??=c;c.gp=a.id;c.gn=W.length;c.sp=sp;c.x=a.x+Math.sign(a.x)*.55*i;c.z=a.z+(i%2?.42:0);c.pat=Math.max(c.pat,100)*1.12;c.seat=F[i];F[i].c=c;if(i&&S.R()<.45){c.o.t=a.o.t;c.o.f=a.o.f;c.o.m={};c.o.ex={};c.o.usual=0}});S.day.dng=(S.day.dng||0)+1;S.e('grpin',{c:a,n:W.length})}
// 1杯 出した時：全員 そろったか、間に合わなかったか
export function served(S,c){if(!c.gp||c.dq)return;const M=mem(S,c),t0=Math.min(...M.map(m=>m.sv??1e9));const all=M.length===c.gn&&M.every(m=>m.sv!==undefined&&m.res),late=S.t-t0>GT(c.gn,c.yk);if(late)return end(S,M,0);if(all)end(S,M,1)}
export function tick(S){if(S.svc&&!S.svc.yk&&YK.hold(S)){S.svc.yk=1;S.e('yk',{w:'soon'})}for(const c of S.cs)if(c.gp&&!c.dq&&c.sv!==undefined&&S.t-c.sv>GT(c.gn,c.yk))end(S,mem(S,c),0)}
export const lose=(S,c)=>end(S,mem(S,c),0);
function end(S,M,ok){for(const m of M){m.dq=ok?1:-1;if(m.res&&m.st==='eat')m.res.s=Math.max(0,Math.min(100,m.res.s+(ok?6:-3)))}const s=S.s,a=M[0];if(!a)return;if(a.yk){const r=YK.done(S,M,ok);S.e('grp',{c:a,ok:ok?1:0,b:r?.p||0,yk:1,full:r?.full?1:0,ids:M.map(m=>m.id)});if(ok){s.dn=(s.dn||0)+1;S.day.dan=(S.day.dan||0)+1}return}if(ok){const b=BONUS(a.gn);s.money+=b;S.day.tips+=b;S.rep(.06);s.dn=(s.dn||0)+1;S.day.dan=(S.day.dan||0)+1;const bz=s.dn%3===0;if(bz)s.buzz=Math.max(s.buzz||0,2);S.e('grp',{c:a,ok:1,b,bz:bz?1:0,ids:M.map(m=>m.id)})}else S.e('grp',{c:a,ok:0,ids:M.map(m=>m.id)})}
// のこりの秒（画面用）：いちばん はじめに 食べだした人の 時間から
export const left=(S,c)=>{const M=mem(S,c),e=M.filter(m=>m.st==='eat'||m.st==='pay');return {n:c.gn-e.length,s:e.length?Math.max(0,GT(c.gn,c.yk)-Math.max(...e.map(m=>m.t))):null}};
