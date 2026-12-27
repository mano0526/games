// 記録： ベストタイム・カップ・段位（この端末）
const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||d;}catch(e){return d;}},W=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
export const REC=Object.assign({r:0,w:0,p:0,cup:{},dan:0,peak:0,gpw:0,bw:0,on:0,onw:0,st:{}},J('tkgp_rec',{}));
export const saveRec=()=>W('tkgp_rec',REC);
export const bests=()=>J('tkgp_best2',{});
export const ghost=c=>J('tkgp_ghost2_'+c,null);
export function putTA(c,k,rec){const b=bests(),nb=!b[c]||k.ftime<b[c];if(nb){b[c]=k.ftime;W('tkgp_best2',b);W('tkgp_ghost2_'+c,{c:k.charIdx,f:k.frame,d:rec});}return nb;}
const D=['見習い','10級','9級','8級','7級','6級','5級','4級','3級','2級','1級','初段','二段','三段','四段','五段','六段','七段','八段','九段','名人'];export const DSTEP=60;
export const danName=(p=REC.dan)=>D[Math.min(D.length-1,Math.floor(p/DSTEP))];export const danFrac=(p=REC.dan)=>(p%DSTEP)/DSTEP;export const DMAX=(D.length-1)*DSTEP;
// 1レースの 結果で 段位を 動かす。lv=相手の強さ 0〜2（3=オンラインの 人）
export function raceDone(rank,n,lv,o={}){REC.r++;if(rank===0)REC.w++;if(rank<3)REC.p++;if(o.on){REC.on++;if(rank===0)REC.onw++;}const a=REC.dan,cap=[7,14,20,20][lv]*DSTEP,k=n>1?1-2*rank/(n-1):0;let d=Math.round((k>0?k*[16,22,28,34][lv]:k*8)+(rank===0?6:0));if(d>0&&a>=cap)d=0;REC.dan=Math.max(0,Math.min(DMAX,a+d));REC.peak=Math.max(REC.peak,REC.dan);saveRec();return[a,REC.dan];}
export function cupDone(cup,cc,rank){const k=cup+'_'+cc,o=REC.cup[k];if(rank<3&&(o==null||rank<o))REC.cup[k]=rank;if(rank===0)REC.gpw++;saveRec();}
