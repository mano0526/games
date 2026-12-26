// 試合の記録：種と 全員の入力だけを 残し、見る時は もう一度 計算する。5秒ごとの控えから 巻きもどす
import {Match,NOIN} from './sim.js';
import {zip,unz} from './train.js';
export class Tape{
 constructor(run,st,ver){this.h={v:ver,st,opt:{...run.opt},pl:run.pl.map(p=>({key:p.key,col:p.col||0,cpu:p.cpu||0,handi:p.handi||0,...(p.boss?{boss:1}:{}),...(p.sq?{sq:p.sq}:{}),...(p.stocks?{stocks:p.stocks}:{}),...(p.team!=null?{team:p.team}:{}),...(p.start?{start:p.start}:{}),...(p.px?{px:p.px}:{})})),mode:run.mode};this.L=run.pl.map(()=>[]);this.ko=[];}
 push(inp,M){inp.forEach((v,i)=>this.L[i].push(v));for(const e of M.ev)if(e.k==='ko')this.ko.push([this.L[0].length,e.f]);}
 out(M){return{...this.h,n:this.L[0].length,ko:this.ko,win:M.f.find(f=>f.rank===1)?.i??0,at:Date.now(),i:this.L.map(zip)};}
}
export class Player{
 constructor(d){this.d=d;this.L=d.i.map(unz);this.n=d.n;this.t=0;this.sp=1;this.hold=0;this.S=[];this.M=new Match(d.pl,d.opt);this.keep();}
 keep(){const k=this.t/300|0;if(this.t%300===0&&!this.S[k])this.S[k]={s:this.M.snap(),o:this.M.over};}
 input(){return this.L.map(l=>l[this.t]||NOIN);}
 // 1コマ進める。おわりまで来たら false
 step(){if(this.t>=this.n)return false;this.M.step(this.input());this.t++;this.keep();return true;}
 seek(t){t=Math.max(0,Math.min(this.n,Math.round(t)));let k=Math.min(t/300|0,this.S.length-1);if(t<this.t||k*300>this.t){this.M.load(this.S[k].s);this.M.over=this.S[k].o;this.t=k*300;}while(this.t<t){this.step();this.M.ev.length=0;}}
 get end(){return this.t>=this.n;}
}
