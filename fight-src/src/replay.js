/* リプレイ：試合は 整数の計算だけで進むので、2人の入力だけ おぼえておけば 1コマも ちがわずに 作りなおせる。
   ver＝計算の中身の しるし。技の数字や計算を変えた版では 前のリプレイは 再生できない（ちがう試合になってしまうため）→ 一覧で「前の版」と出す */
import*as S from'./sim.js';import{LS}from'./audio.js';
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)};
/* 画面では sim.js 全部（注釈を のぞく）から 作った しるし __SV__（build.mjs）。前は step の 文字だけ 見ていて、act や read を 変えても 版が 同じだった */
export const ver=typeof __SV__==='string'?__SV__:hash(JSON.stringify(S.CH)+String(S.step)+String(S.newMatch)+S.OPEN+S.WALL);
const MD=20; // 操作の種類（途中で変えられる）も 入力の上のほうに のせる
export const recd={on:0,r:null,start(G,info){this.on=1;this.r={v:ver,c:G.cs.slice(),md:G.md.slice(),n:G.need,...info,d:[],f:0}},push(G,a,b){if(!this.on)return;a|=G.md[0]<<MD;b|=G.md[1]<<MD;const d=this.r.d,k=d.length;this.r.f++;if(k&&d[k-3]===a&&d[k-2]===b)d[k-1]++;else d.push(a,b,1)},
  end(G){if(!this.on)return null;this.on=0;const r=this.r;r.w=G.champ;r.win=G.win.slice();const l=list();l.unshift({...r,d:r.d.map(x=>x.toString(36)).join(',')});while(l.length>8)l.pop();for(;l.length;l.pop())try{LS.set('fg_rep',JSON.stringify(l));if(LS.get('fg_rep'))break}catch(e){}return r},stop(){this.on=0}};
export const list=()=>{try{return JSON.parse(LS.get('fg_rep')||'[]')}catch(e){return[]}};
export function player(r){const d=typeof r.d==='string'?r.d.split(',').map(x=>parseInt(x,36)):r.d;const P={r,t:0,G:null,a:0,b:0,k:0,m:0,take:-1,mark:0,speed:1,pause:0,end:0,
  reset(){P.G=S.newMatch(r.c[0],r.c[1],r.n,0,r.md,r.o||null);P.t=P.k=P.m=0;P.end=0;return P.G},
  next(){if(P.k>=d.length){P.end=1;return[0,0]}const a=d[P.k],b=d[P.k+1];if(++P.m>=d[P.k+2]){P.m=0;P.k+=3}P.t++;P.G.md=[a>>MD&1,b>>MD&1];const q=(1<<MD)-1;return[a&q,b&q]},
  seek(t){P.reset();t=Math.max(0,Math.min(r.f-1,t));while(P.t<t&&!P.end){const[a,b]=P.next();S.step(P.G,a,b)}return P.G}};P.reset();return P}
