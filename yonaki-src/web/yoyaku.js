// 奥の間の 予約：朝に 電話が 来る。受けるか 断るかは 自分で 決める。受けたら 夜に その人数が いちどに 来て、
// 1杯めから 決まった秒の うちに 全員ぶん そろうと お祝い金。注文は 2種類まで（幹事が まとめてくれる）。決まりだけ
import {CREW,TOWN} from './dan.js';
// n＝人数 at＝夜の 何割の 時に 来るか p＝お祝い金 sd＝全員が たのむ ついでの品 av＝平均が この点より 上で 満額
export const KD={
 uchi:{n:'印刷所の 打ち上げ',by:'大河内社長',n_:8,at:.40,p:9000,v:'「刷り上がったら みんなで 行くからさ」'},
 yori:{n:'商店街の 寄り合い',by:'電器屋の 田中さん',n_:6,at:.30,p:6000,sd:'beer',v:'「まずは ビール。話は それからだ」'},
 iwai:{n:'還暦の お祝い',by:'花屋の 巴さん',n_:6,at:.34,p:12000,av:75,v:'「キヨさんの お祝い、ここで できませんか」'},
 yakyu:{n:'草野球の 帰り',by:'肉屋の まつ田さん',n_:8,at:.26,p:8000,big:1,v:'「ぜんぶ 大盛りで。勝っても 負けても」'}};
export const GT=n=>Math.round(26+7.5*n);  // 6人 71秒・8人 86秒（自動の人：上手 .9 は ほぼ全部、下手 .3 は 7割）
const rnd=(a,b)=>{let r=(a*48271^b*8191)>>>0;r=(Math.imul(r^r>>>15,0x2c1b3c6d)+0x6d2b79f5)>>>0;r=Math.imul(r^r>>>13,0x297a2d39)>>>0;return (r^r>>>16)>>>0};
// その日の 電話（部屋主だけ。日で 決まるので 読みこみ直しても 同じ）。およそ 3日に 1度
export function lay(s){if(!s.up.oku||s.yk?.d===s.day)return;const last=s.yk?.d||0;if(s.yk&&s.day-last<2)return;const r=rnd(s.day,s.seed);if(s.yk&&s.day-last<4&&r%100>=45)return;
 const K=Object.keys(KD).filter(k=>k!==s.yk?.k&&(!KD[k].sd||s.up[KD[k].sd])),k=K[(r>>>8)%K.length],M=s.menu.slice(),t=[M.splice((r>>>12)%M.length,1)[0]];if(M.length)t.push(M[(r>>>16)%M.length]);s.yk={d:s.day,k,t,ok:0,r:0}}
export const now=s=>s.yk&&s.yk.d===s.day&&KD[s.yk.k]?s.yk:null;
export const ask=s=>{const y=now(s);return y&&!y.ok?y:null};
export const due=s=>{const y=now(s);return y&&y.ok===1&&!y.r?y:null};         // 受けて、まだ 終わっていない
export const num=y=>KD[y.k].n_;
export const clock=y=>{const h=18+5*KD[y.k].at;return `${h|0}:${String(Math.round((h%1)*60/10)*10).padStart(2,'0')}`.replace(':60',':50')};
export function answer(s,v){const y=ask(s);if(!y)return 'no';s.yk={...y,ok:v?1:-1};return 0}
export function plan(S,L,k,len){const y=due(S.s);if(!y||k!=='night')return 0;L.push({who:'okouchi',grp:2,at:len*KD[y.k].at});return 1}
// 来る 少し前から 奥の間を 空けておく
export const hold=S=>{const V=S.svc,y=due(S.s);return !!(y&&V&&V.k==='night'&&!y.in&&V.t>V.len*KD[y.k].at-55)};
export function come(S,q){const V=S.svc,y=due(S.s);if(!y||y.in)return;const k=KD[y.k],F=S.seats.filter(s=>s.i>=16&&!s.c&&!s.dish),W=(y.k==='uchi'?[...Object.keys(CREW),...S.free9()]:y.k==='yakyu'?['gouda','isao','tokuda','kenta','nagi','jinnai','makoto',...S.free9(),...Object.keys(CREW)]:y.k==='iwai'?['mitsuko','kiyo','tomoe','ryoko',...S.free9(),...Object.keys(CREW)]:[...Object.keys(TOWN),...S.free9(),...Object.keys(CREW)]).filter((w,i,a)=>a.indexOf(w)===i).filter(w=>!S.cs.some(c=>c.who===w));
 if(F.length<8||W.length<k.n_){if(V.t<V.len*.80){q.at=V.t+3;V.list.push(q);V.list.sort((a,b)=>a.at-b.at);if(!q.tr){q.tr=1;S.e('yk',{w:'wait'})}}else end(S,0);return}
 S.s.yk={...y,in:1};let a=null;for(let i=0;i<k.n_;i++){const c=S.spawn(W[i]);delete c.o.om;a??=c;c.gp=a.id;c.gn=k.n_;c.yk=1;c.sp=1.22;c.x=a.x+Math.sign(a.x)*.55*i;c.z=a.z+(i%2?.42:0);c.pat=230;const s=F[i];c.seat=s;s.c=c;const o=c.o;o.t=y.t[i%y.t.length];o.f=2;o.s=k.big?2:1;o.m={};o.ex={};o.usual=0;o.sd=k.sd&&S.s.up[k.sd]?k.sd:null}
 S.day.dng=(S.day.dng||0)+1;S.e('grpin',{c:a,n:k.n_,yk:1})}
// 全員に そろったか（dan.js の end から）
export function done(S,M,ok){const y=due(S.s);if(!y)return null;const k=KD[y.k];if(!ok){end(S,0);return {p:0,full:0}}const av=M.reduce((a,m)=>a+(m.res?.s||0),0)/M.length,full=!k.av||av>=k.av,p=full?k.p:k.p/2;S.s.money+=p;S.day.tips+=p;S.day.yk=p;S.rep(.14);S.s.yk={...y,r:full?2:1,p,av:Math.floor(av)};S.s.ykn=(S.s.ykn||0)+1;return {p,full}}
function end(S,ok){const y=due(S.s);if(!y)return;S.s.yk={...y,r:-1,p:0};S.rep(-.12);S.e('yk',{w:'miss'})}
export const close=S=>{const y=due(S.s);if(y&&S.svc?.k==='night')end(S,0)};
