// 人の まね：輪の ゆれ（dstage.js と 同じ 式）を 見て はなす。 node dman.mjs いちばん小さい時の ゆれ 運のぶれ
import {where,spot,best,SG_} from '../web/darts.js';const M=+process.argv[2]||6.5,J=+process.argv[3]||3.2,nr=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random());
const pos=(t,w)=>[(Math.sin(t*2.3)*.62+Math.sin(t*3.9+1.3)*.38)*w,(Math.cos(t*1.9+.6)*.60+Math.sin(t*4.4)*.40)*w];
const wob=h=>h<.75?26+(M-38)*(h/.75)**.6:h<2.3?M:Math.min(30,M+(h-2.3)*13);
function thr(kind,c){const sd=Math.random()*99,e=[nr()*(kind==='下手'?9:4),nr()*(kind==='下手'?9:4)];let h=kind==='下手'?.4+Math.random()*.9:.9+Math.random()*.4;if(kind==='上手'){for(;h<2.2;h+=.03){const [x,y]=pos(sd+h,wob(h));if(Math.hypot(x+e[0],y+e[1])<M*.35){h+=.17+Math.random()*.08;break}}}const [x,y]=pos(sd+h,wob(h));return where(c[0]+x+e[0]+nr()*J,c[1]+y+e[1]+nr()*J).s}
for(const k of['下手','ふつう','上手'])for(const [n,c]of[['T20',spot(20,3)],['まん中',[0,0]]]){let s=0;for(let i=0;i<60000;i++)s+=thr(k,c);console.log(M,J,k,n,'3本で',(s/20000).toFixed(0))}
