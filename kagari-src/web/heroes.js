// 人ごとの 骨組みの数字と 動き（ポーズの列）
import * as igusa from '../art/igusa.js';
const ei=t=>t*t*t,eo=t=>1-Math.pow(1-t,3);
export const HERO={};
const reg=(k,m,o)=>{HERO[k]={P:m.P,REST:m.REST,...o}};
const base=(P)=>({
 atk:(a,o)=>[{d:.11,p:P.wind,x:-26,ex:'fight',e:eo},{d:.075,p:P.hit,x:(o.dx??300)*.86,ex:'atk',e:ei},{d:.17,p:P.hit2||P.hit,x:o.dx??300,ex:'atk',e:eo},{d:.24,p:{},x:0,ex:'fight'}],
 re:(a,o)=>[{d:.055,p:P.wind2||P.wind,x:(o.dx??300)*.8,ex:'atk'},{d:.06,p:P.hit,x:o.dx??300,ex:'atk',e:ei},{d:.13,p:P.hit2||P.hit,x:(o.dx??300)*1.02,ex:'atk',e:eo},{d:.24,p:{},x:0,ex:'fight'}],
 cast:()=>[{d:.10,p:P.cast0||{hip:[0,12],lean:0},ex:'fight',e:eo},{d:.12,p:P.cast,ex:'fight',e:eo},{d:.22,p:P.cast,ex:'fight'},{d:.26,p:{}}],
 guard:()=>[{d:.09,p:P.guard,x:-18,ex:'fight',e:eo},{d:.30,p:P.guard,x:-18,ex:'fight'},{d:.24,p:{}}],
 power:()=>[{d:.16,p:P.cast0||{hip:[0,20],lean:10},ex:'fight',e:eo},{d:.14,p:P.power||P.cast,ex:'atk',e:ei},{d:.42,p:P.power||P.cast,ex:'atk'},{d:.3,p:{}}],
 hurt:()=>[{d:.05,p:P.hurt,x:-46,ex:'hurt',e:eo},{d:.16,p:P.hurt,x:-34,ex:'hurt'},{d:.22,p:{},ex:'hurt'}],
 win:()=>[{d:.2,p:P.power||P.cast,ex:'smile',e:eo},{d:1.6,p:P.power||P.cast,ex:'joy'},{d:.4,p:{},ex:'smile'}],
 throw:()=>[{d:.12,p:{lean:-8,ub:60,fb:-90,g2:null},ex:'fight',e:eo},{d:.09,p:{lean:14,ub:-96,fb:-12,g2:null},x:20,ex:'fight',e:ei},{d:.2,p:{lean:12,ub:-90,fb:-14,g2:null},x:14,ex:'fight'},{d:.24,p:{}}],
});
{const P={wind:{lean:-16,head:6,ua:96,fa:-84,wa:-52,g2:-130,tn:24,sn:4,tf:-14,sf:22,hip:[-14,14]},hit:{lean:24,head:-16,ua:-74,fa:-18,wa:104,g2:-130,tn:40,sn:6,tf:-52,sf:40,hip:[26,46]},hit2:{lean:28,head:-18,ua:-58,fa:-10,wa:128,g2:-130,tn:42,sn:6,tf:-54,sf:42,hip:[30,50]},wind2:{lean:4,ua:-120,fa:-50,wa:20,g2:-130,tn:38,sn:4,tf:-48,sf:38,hip:[18,40]},
 guard:{lean:-6,head:2,ua:-24,fa:-64,wa:4,g2:-150,tn:24,sn:6,tf:-34,sf:34,hip:[-8,34]},cast0:{lean:10,hip:[0,26],ua:30,fa:-60,wa:46,g2:-150,tn:24,sn:8,tf:-30,sf:36},cast:{lean:-6,head:-6,ua:-116,fa:-26,wa:16,g2:null,ub:26,fb:-40,tn:18,tf:-26,sf:18,hip:[0,0]},power:{lean:-8,head:-8,ua:-150,fa:-14,wa:4,g2:null,ub:34,fb:-50,tn:20,tf:-28,sf:20,hip:[0,-4]},hurt:{lean:-20,head:-14,ua:40,fa:-40,wa:60,g2:-130,tn:22,sn:10,tf:-16,sf:20,hip:[-10,20]}};
 reg('igusa',igusa,{ANIM:base(P),POSES:P,hgt:548,DOWN:{lean:46,head:34,ua:-6,fa:-24,wa:74,g2:null,ub:-20,fb:-30,tn:-58,sn:128,tf:-86,sf:112,hip:[0,214]}})}
