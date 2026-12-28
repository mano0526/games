// 地図の 落書き。決まり（S）には まぜない＝見た目だけ。1本＝{id:'席.番号', p:[x,y,…]}（地図の中の 点）
import {$,$$,el,pt,A,toast} from './ui.js';import {CH} from './cards.js';
const COL={igusa:'#e0401c',shikimi:'#17803c',tobari:'#7030b8',iwane:'#1c58b0'};
const LS='kg_ink',okid=s=>typeof s==='string'&&/^[0-3]\.[a-z0-9]{1,8}$/.test(s),okp=L=>Array.isArray(L)&&L.length>1&&L.length<=600&&L.length%2===0&&L.every(v=>Number.isInteger(v)&&v>-200&&v<2400);
export const INK={seed:null,a:{},/* 階層→{id:[点]} */
 load(seed){if(this.seed===seed)return;this.seed=seed;this.a={};try{const o=JSON.parse(localStorage.getItem(LS));if(o&&o.seed===seed)this.put(o.a)}catch{}},
 save(){try{localStorage.setItem(LS,JSON.stringify({seed:this.seed,a:this.a}))}catch{}},
 put(a){this.a={};if(a&&typeof a==='object')for(const k of['0','1','2'])if(a[k]&&typeof a[k]==='object')for(const id of Object.keys(a[k]).slice(0,900)){const L=a[k][id];if(okid(id)&&Array.isArray(L))for(let i=0;i<L.length&&i<8000;i+=600)this.op(['p',+k,id,L.slice(i,i+600)])}},
 // 1つの 動き。seat を わたすと「自分の線か」を たしかめる（よその端末から来た物）
 op(o,seat){if(!Array.isArray(o)||![0,1,2].includes(o[1]))return false;const M=this.a[o[1]]??={};const mine=id=>okid(id)&&(seat==null||+id[0]===seat);
  if(o[0]==='p'){if(!mine(o[2])||!okp(o[3]))return false;const L=M[o[2]];if(!L&&Object.keys(M).length>900||L&&L.length>8000)return false;M[o[2]]=(L||[]).concat(o[3]);return true}
  if(o[0]==='e'){if(!Array.isArray(o[2])||o[2].length>200||!o[2].every(mine))return false;for(const id of o[2])delete M[id];return true}
  if(o[0]==='c'){if(!Number.isInteger(o[2])||seat!=null&&o[2]!==seat)return false;for(const id in M)if(+id[0]===o[2])delete M[id];return true}return false},
 // 席の色：そのキャラの色。同じキャラが いたら あいている色
 col(S){const L=Object.values(COL),u=new Set(),o=[];for(const q of S.ps){let c=COL[q.ch]||L[0];if(u.has(c))c=L.find(x=>!u.has(x))||c;u.add(c);o.push(c)}return o},
 path(L){let d=`M${L[0]} ${L[1]}`;if(L.length<5)return d+`L${L[L.length-2]} ${L[L.length-1]}`;for(let i=2;i<L.length-2;i+=2)d+=`Q${L[i]} ${L[i+1]} ${(L[i]+L[i+2])/2} ${(L[i+1]+L[i+3])/2}`;return d+`L${L[L.length-2]} ${L[L.length-1]}`},
 /* 地図の画面に つなぐ。o={mi 中身, v わく, S, me, off(), send(o)} */
 bind(o){this.o=o;this.pen=0;const s=this.svg=$('.ink',o.mi);this.C=this.col(o.S);s.innerHTML='';this.all();return this},
 all(){const o=this.o;if(!o||!o.mi.isConnected)return;const M=this.a[o.S.map&&o.S.act]||{};const s=this.svg;for(const e of $$('path',s))if(!M[e.dataset.id])e.remove();const H={};for(const e of $$('path',s))H[e.dataset.id]=e;for(const id in M){let e=H[id];if(!e){e=document.createElementNS('http://www.w3.org/2000/svg','path');e.dataset.id=id;e.setAttribute('stroke',this.C[+id[0]]||this.C[0]);s.append(e)}if(e._n!==M[id].length){e._n=M[id].length;e.setAttribute('d',this.path(M[id]))}}const b=$('[data-ink="c"]');if(b)b.classList.toggle('no',!Object.keys(M).some(id=>+id[0]===o.me))},
 at(x,y){return[Math.round(x-410),Math.round(y+this.o.off())]},
 begin(x,y,er){this.er=er;const[a,b]=this.at(x,y);this.l=[a,b];if(er){this.rub(a,b);return}this.id=this.o.me+'.'+Math.floor(Math.random()*2e12).toString(36).slice(0,8);this.buf=[a,b,a,b];this.t=0;this.flush(1);A.s('draw',{v:.35,r:.8})},
 to(x,y){const[a,b]=this.at(x,y),L=this.l;if(!L)return;if(Math.hypot(a-L[0],b-L[1])<5)return;if(this.er){const n=Math.ceil(Math.hypot(a-L[0],b-L[1])/16);for(let i=1;i<=n;i++)this.rub(L[0]+(a-L[0])*i/n,L[1]+(b-L[1])*i/n)}else{this.buf.push(a,b);this.flush()}this.l=[a,b]},
 end(){if(!this.l)return;if(!this.er)this.flush(1);this.l=null;this.save()},
 // 自分の画面は すぐ、友だちへは 0.1秒ごとに まとめて
 flush(f){const n=performance.now();if(!this.buf.length)return;if(!f&&n-this.t<100&&this.buf.length<400){const M=this.a[this.o.S.act]||{};const e=$(`path[data-id="${this.id}"]`,this.svg);if(e&&M[this.id])e.setAttribute('d',this.path(M[this.id].concat(this.buf)));return}this.t=n;const o=['p',this.o.S.act,this.id,this.buf];this.buf=[];this.op(o);this.o.send(o);this.all()},
 rub(x,y){const M=this.a[this.o.S.act]||{},R=[];for(const id in M){if(+id[0]!==this.o.me)continue;const L=M[id];for(let i=0;i<L.length-3;i+=2){const ax=L[i],ay=L[i+1],bx=L[i+2]-ax,by=L[i+3]-ay;const t=Math.max(0,Math.min(1,((x-ax)*bx+(y-ay)*by)/(bx*bx+by*by||1)));if(Math.hypot(ax+bx*t-x,ay+by*t-y)<22){R.push(id);break}}}if(R.length){const o=['e',this.o.S.act,R];this.op(o);this.o.send(o);this.all();A.s('tick',{v:.8})}},
 clear(){const o=['c',this.o.S.act,this.o.me];this.op(o);this.o.send(o);this.all();this.save();A.s('back')},
 mode(n){this.pen=this.pen===n?0:n;for(const b of $$('[data-ink]'))b.classList.toggle('on',+b.dataset.ink===this.pen&&this.pen>0);this.o.v.classList.toggle('pn1',this.pen===1);this.o.v.classList.toggle('pn2',this.pen===2)}
};
const IC={1:'<path d="M5 27l2-8L21 5l6 6-14 14z" fill="#f0d8a8"/><path d="M19 7l6 6" /><path d="M5 27l2-8 6 6z" fill="#e0401c"/>',2:'<path d="M4 20L17 6l11 9-12 13H11z" fill="#f0b8b0"/><path d="M11 12l11 10"/>',c:'<path d="M7 10h18l-2 18H9z" fill="#b8a8c0"/><path d="M4 9h24M12 9V5h8v4M13 14l1 10M19 14l-1 10"/>'};
export const inkBar=()=>`<div class="ikb">${[[1,'描く'],[2,'消しゴム'],['c','全部消す']].map(([k,n])=>`<button data-ink="${k}"><svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="#1a0d1a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${IC[k]}</svg>${n}</button>`).join('')}</div>`;
