// 手すきの人の 仕事：呼びこみ（つぎの 客を 早く 呼ぶ。呼びすぎると 厨房が あふれる）と お茶（待っている 客を なだめる）。決まりだけ
import {bump} from './aima.js';
export const COOL=4,EXTRA=h=>Math.ceil(h),SOOTHE=14;
// 空いている 席の数（来る途中・外で 待っている 人の ぶんは 引く）
export const room=S=>S.seatsOn().filter(x=>!x.c&&!x.dish).length-S.cs.filter(c=>c.st==='line'||c.st==='come'&&!c.gp).length;
export function yobu(S){const V=S.svc;if(!V)return 'no';if(V.closed||S.s.stock.noodle<=0)return 'yclose';if(room(S)<=0)return 'yfull';if(V.yb!==undefined&&V.t-V.yb<COOL)return 'ysoon';if(!V.list)return 0;V.yb=V.t;
 // つぎの客を いま 呼ぶ。早めた ぶん、多めに 来てくれる（1回の 営業で きまった数まで）
 const i=V.list.findIndex(q=>!q.grp&&!q.duo),a=V.list[i];let who=a?.who;if(a){V.list.splice(i,1);a.at=V.t;V.list.unshift(a)}
 if((V.yx||0)<EXTRA(S.hc())&&V.t<V.len-25){V.yx=(V.yx||0)+1;V.n++;const P=['mori','haruka','kenta','gouda','mitsuko','rin','saeki'],w=P[S.R()*P.length|0],at=a?V.t+12+S.R()*Math.max(1,V.len-V.t-34):V.t;V.list.push({who:w,at});V.list.sort((p,q)=>p.at-q.at);who??=w}
 if(!who)return 'yclose';S.day.yb=(S.day.yb||0)+1;S.e('yobu',{});return 0}
export const canOcha=c=>c.st==='wait'&&!c.oc&&!c.kaeo&&c.wait>4;
export function ocha(S,c){if(!c)return 'gone';if(!canOcha(c))return 'no';c.oc=1;c.wait=Math.max(0,c.wait-SOOTHE);c.warn=0;S.day.oc=(S.day.oc||0)+1;S.e('ocha',{c});bump(S);return 0}
