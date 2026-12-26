// 合間の 仕事：手が あいた時に する こと。しなくても 店は 回るが、すると つぎの一杯・つぎの客に 効く。
// つづけて すると「いい流れ」＝しばらく 客が 気長になり、心づけが ふえる。決まりだけ
export const LEN=26,NEED=h=>3+Math.ceil(h),KMAX=s=>s.up.knife?8:5,KPT=5,TIP=30;
export const NMAX=4,NPT=3,MMAX=4,MPT=3;
export const AZ=()=>({n:0,kz:0,nk:0,mm:0,t:0});
// 1つ すんだ
export function bump(S){const V=S.svc,z=S.az;if(!V)return;S.day.az=(S.day.az||0)+1;if(z.t>0){z.t=Math.min(LEN,z.t+4);return}if(++z.n>=NEED(S.hc())){z.n=0;z.t=LEN;S.day.ng=(S.day.ng||0)+1;S.e('naga',{on:1})}}
export function tick(S,dt){const z=S.az;if(!(z.t>0))return;z.t=S.svc?z.t-dt:0;for(const c of S.cs)if(c.st==='wait'||c.st==='ask')c.wait=Math.max(0,c.wait-dt*.35);if(z.t<=0){z.t=0;S.e('naga',{on:0})}}
// 客が 帰った あと：ゆかが よごれる・台に 輪が のこる（1人の時は 少なめ）
export function spot(S){const h=S.hc(),V=S.svc;if(!V||V.closed||S.spots.length>=2+Math.ceil(h)||S.R()>(h>1?.36:.16))return;S.az.id=(S.az.id||0)+1;S.spots.push({id:'v'+S.s.day+V.k[0]+S.az.id,x:-1.7+S.R()*3.2,z:2.1+S.R()*2.0,r:.10+S.R()*.08,a:1,k:S.R()*3|0})}
export const ring=S=>S.svc&&S.R()<(S.hc()>1?.75:.4)?.35:0;
export const dirtyS=x=>x.mess>0&&!x.c&&!x.dish&&!x.money;
export function fuku(S,x){if(!x||!dirtyS(x))return 'no';x.mess=-.5;S.e('fuku',{st:x});bump(S);return 0}
// チャーシューを 切る：切りたての うちは 点が 上がる
export function kiza(S){if(!S.svc||!S.s.up.jar)return 'no';if(S.s.stock.chashu<=0)return 'none';const z=S.az,m=KMAX(S.s);if(z.kz>=m)return 'kfull';z.kz++;S.e('kiza',{n:z.kz});if(z.kz===m)bump(S);return 0}
// 息ぴったり：だれかが 汁を そそいだ すぐ あとに、べつの 人が 麺を 入れる（2人で 厨房に いる 時だけの 得）
export const IKW=2.6,IKP=4;
export function iki(S,p,b){if(!b||!b.nd||b.iki||!b.pw||b.pw===p||!(S.t-b.pt<IKW))return;b.iki=1;S.e('iki',{b,n:(S.day.iki=(S.day.iki||0)+1)});bump(S)}
// 丼を 湯で あたためる：つぎに 使う 丼から 冷めにくい
export const nmax=S=>Math.min(NMAX,S.clean());
export function nuku(S){if(!S.svc)return 'no';const z=S.az;if(z.nk>=nmax(S))return S.clean()<=0?'nobowl':'nfull';z.nk++;S.e('nuku',{n:z.nk});if(z.nk===NMAX)bump(S);return 0}
// 麺を 手もみ：つぎに ゆでる 麺が ちぢれて、汁が よく からむ
export const mmax=S=>Math.min(MMAX,S.s.stock.noodle|0);
export function momi(S){if(!S.svc)return 'no';const z=S.az;if((z.mm||0)>=mmax(S))return S.s.stock.noodle<=0?'none':'mfull';z.mm=(z.mm||0)+1;S.e('momi',{n:z.mm});if(z.mm===MMAX)bump(S);return 0}
// いま できる こと（画面の 案内と 仲間が 使う）。w＝k 厨房／h 客席
export function list(S){const L=[],s=S.s,V=S.svc;if(!V)return L;const n=S.seatsOn().filter(dirtyS).length;if(n)L.push({k:'fuku',w:'h',t:'席を ふく',n});if(S.spots.length)L.push({k:'spot',w:'h',t:'ゆかを ふく',n:S.spots.length});if(!V.closed&&S.az.kz<=KMAX(s)-3&&s.stock.chashu>0)L.push({k:'kiza',w:'k',t:'チャーシューを 切る',n:0});if(!V.closed&&S.az.nk<=1&&S.clean()>2)L.push({k:'nuku',w:'k',t:'丼を あたためる',n:0});if(!V.closed&&(S.az.mm||0)<=1&&s.stock.noodle>2)L.push({k:'momi',w:'k',t:'麺を 手もみする',n:0});if(s.pots[0].sc>.3)L.push({k:'skim',w:'k',t:'寸胴の あくを とる',n:0});return L}
