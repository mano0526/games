// いろふだ：色か 数字を 合わせて 出して、手札を 先に なくす。決まりと 相手の 考えだけ。画面は 知らない
// 札 0〜107。色 k＝0 月（青）1 花（赤）2 竹（緑）3 灯（黄）4 黒。数 v＝0〜9、10 とばし 11 逆まわり 12 2枚引き 13 色がえ 14 色がえ＋4枚引き
import {rng} from './rng.js';import {STYLE} from './ai.js';
const V25=[0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12];
export const KO=c=>c>=100?4:c/25|0,VA=c=>c>=104?14:c>=100?13:V25[c%25];
export const KN_=['月','花','竹','灯'],VN=['0','1','2','3','4','5','6','7','8','9','とばし','逆まわり','2枚引き','色がえ','4枚引き'];
export const inm=c=>KO(c)>3?VN[VA(c)]:`${KN_[KO(c)]}の${VN[VA(c)]}`;
// のこった 札の 重さ（払う 数）
export const ipt=c=>{const v=VA(c);return v<10?1:v<13?2:4};
const srt=h=>h.sort((a,b)=>KO(a)-KO(b)||VA(a)-VA(b)||a-b);
export const WIN_=3.2;
export class Iro{
 constructor(seats,o={}){this.o={min:10,hands:4,n:1,st:1,call:1,bold:1,...o};this.rnd=rng(o.seed??1);this.k='iro';this.P=seats.map(s=>({...s,start:s.chips,h:[],out:false,bold:0,lk:[]}));this.dl=this.rnd.int(seats.length)-1;this.hand=0;this.ph='wait';this.turn=-1;this.ev=[];this.over=false;this.disc=[];this.deck=[];this.pend=0;this.dir=1;this.col=0}
 get hands(){return this.o.hands}
 emit(...a){this.ev.push(a)}
 live(){return this.P.map((p,i)=>i).filter(i=>!this.P[i].out)}
 nx(i,d=this.dir){const n=this.P.length;do i=(i+d+n)%n;while(this.P[i].out);return i}
 get top(){return this.disc[this.disc.length-1]}
 ok(c){const v=VA(c),k=KO(c),t=VA(this.top);if(this.pend)return !!this.o.st&&v===t;return k===4||k===this.col||v===t&&KO(this.top)<4}
 can(i){return this.P[i].h.filter(c=>this.ok(c))}
 // n枚 引く。山札が 尽きたら 捨て札を 切って もどす
 pull(i,n,why){const p=this.P[i],L=[];while(L.length<n){if(!this.deck.length){if(this.disc.length<2)break;const t=this.disc.pop();this.deck=this.rnd.mix(this.disc);this.disc=[t];this.emit('imix')}L.push(this.deck.pop())}p.h.push(...L);srt(p.h);this.emit('idrw',i,L.length,why);return L}
 step(){if(this.over)return;switch(this.ph){
  case 'wait':{if(this.hand>=this.hands||this.P.filter(p=>p.chips>0).length<2){this.over=true;this.ph='over';this.emit('over');return}this.hand++;for(const p of this.P){p.out=p.chips<=0;p.h=[];p.bold=0;p.lk=[]}this.res=null;this.dl=this.nx((this.dl+this.P.length)%this.P.length,1);this.turn=-1;this.dir=1;this.pend=0;this.skip=0;this.tn=0;this.nw=-1;this.sub=-1;this.disc=[];this.deck=this.rnd.mix([...Array(108).keys()]);const n=[5,7,10][this.o.n]??7;for(let r=0;r<n;r++)for(const i of this.live())this.P[i].h.push(this.deck.pop());for(const p of this.P)srt(p.h);this.emit('ihand',this.hand,this.dl);this.emit('ideal',this.live(),n);this.ph='flip';return}
  case 'flip':{let j=this.deck.length-1;while(VA(this.deck[j])>9)j--;const c=this.deck.splice(j,1)[0];this.disc=[c];this.col=KO(c);this.last=this.dl;this.emit('iflip',c);this.ph='go';return}
  case 'call':this.sub=-1;this.ph='go';return this.step();
  case 'go':{if(++this.tn>500)return this.fin(this.live().sort((a,b)=>this.sum(a)-this.sum(b))[0]);let i=this.nx(this.last);if(this.skip){this.skip=0;this.emit('iskip',i);this.last=i;i=this.nx(i)}if(this.pend&&!this.can(i).length){const n=this.pend;this.pend=0;this.pull(i,n,1);this.last=i;return}this.turn=i;this.ph='play';this.emit('turn',i);return}
  case 'win':{if(this.pend){const i=this.nx(this.last);this.pull(i,this.pend,1);this.pend=0;return}return this.fin(this.last)}
  case 'end':this.ph='wait'}}
 waiting(){return this.ph==='play'||this.ph==='more'?[this.turn]:this.ph==='call'?this.live():[]}
 canBold(i){const p=this.P[i];return !!this.o.bold&&this.ph==='play'&&i===this.turn&&!p.bold&&(p.h.length===2||p.h.length===3)}
 act(i,a){const p=this.P[i];if(!p||!a||p.out)return 'わからない 操作';
  if(this.ph==='call'){if(a.t==='say'&&i===this.sub){this.emit('isay',i);this.sub=-1;this.ph='go';return ''}if(a.t==='catch'&&i!==this.sub){const s=this.sub;this.emit('icatch',s,i);this.sub=-1;this.pull(s,2,2);this.ph='go';return ''}return 'いまは できない'}
  if(i!==this.turn||this.ph!=='play'&&this.ph!=='more')return 'あなたの番では ない';
  if(a.t==='bold'){if(!this.canBold(i))return 'いまは 強気に できない';p.bold=1;this.emit('ibold',i);return ''}
  if(a.t==='pass'){if(this.ph!=='more')return '先に 1枚 引く';this.nw=-1;return this.end(i)}
  if(a.t==='draw'){if(this.ph!=='play')return 'もう 引いた';if(this.pend){const n=this.pend;this.pend=0;this.pull(i,n,1);return this.end(i)}if(!p.lk.includes(this.col))p.lk.push(this.col);const [c]=this.pull(i,1,0);if(c!==undefined&&this.ok(c)){this.nw=c;this.ph='more';return ''}return this.end(i)}
  if(a.t!=='put')return '出すか 引くか えらぶ番';const c=a.c,x=p.h.indexOf(c);if(typeof c!=='number'||x<0)return 'その札は 持っていない';if(this.ph==='more'&&c!==this.nw)return 'いま 引いた札だけ 出せる';if(!this.ok(c))return 'その札は 出せない';const v=VA(c),k=KO(c);if(k===4&&!(Number.isInteger(a.k)&&a.k>=0&&a.k<4))return '色を えらんで ください';
  p.h.splice(x,1);this.disc.push(c);this.col=k===4?a.k:k;p.lk=p.lk.filter(q=>q!==this.col);this.nw=-1;if(v===12)this.pend+=2;if(v===14)this.pend+=4;const two=this.live().length===2;if(v===11&&!two)this.dir=-this.dir;if(v===10||v===11&&two)this.skip=1;this.emit('iput',i,c,this.col,p.h.length,x,this.dir,this.pend);
  if(!p.h.length){this.last=i;this.turn=-1;this.ph='win';return ''}if(p.h.length===1){if(!this.o.call||a.say===1)this.emit('isay',i);else{this.last=i;this.turn=-1;this.sub=i;this.ph='call';this.emit('iforget',i);return ''}}return this.end(i)}
 end(i){this.last=i;this.turn=-1;this.ph='go';return ''}
 sum(i){return this.P[i].h.reduce((a,c)=>a+ipt(c),0)}
 // 精算：のこった 札の 重さ × 単位。強気は 勝っても 負けても 2倍
 fin(w){const net=this.P.map(()=>0),L=this.live().filter(i=>i!==w),D=[],W=this.P[w];for(const i of L){const p=this.P[i],s=this.sum(i),m=(W.bold?2:1)*(p.bold?2:1),v=Math.min(p.chips,s*m*this.o.min);p.chips-=v;W.chips+=v;net[i]-=v;net[w]+=v;D.push([i,s,m,v])}this.turn=-1;this.res={w,net,D};this.emit('iend',w,this.P.map(p=>p.h.slice()),net,D);this.ph='end'}
 view(i){const end=this.ph==='end'||this.ph==='over',me=this.turn===i;return {k:'iro',ph:this.ph,hand:this.hand,hands:this.hands,turn:this.turn,over:this.over,min:this.o.min,st:this.o.st,cl:this.o.call,bo:this.o.bold,oya:-1,top:this.top??-1,col:this.col,dir:this.dir,pend:this.pend,left:this.deck.length,sub:this.sub,nw:me?this.nw:-1,cb:i>=0&&this.canBold(i),can:me&&(this.ph==='play'||this.ph==='more')?(this.ph==='more'?[this.nw]:this.can(i)):[],res:end?this.res:null,wait:this.waiting(),P:this.P.map((p,j)=>({id:p.id,name:p.name,ch:p.ch,cpu:p.cpu|0,chips:p.chips,start:p.start,bet:0,out:!!p.out,n:p.h.length,bold:p.bold,h:j===i||end?p.h.slice():null}))}}
}
// ---------------------------------------------------------------- 相手の 考え
const FG=[.34,.16,.07]; // 「あと1枚」を 言い忘れる 割合
export function iroAI(g,i,R){const p=g.P[i],lv=p.lv??1,S=STYLE[p.ch]||STYLE.towa,h=p.h,o=g.nx(i),nn=g.P[o].h.length,mn=Math.min(...g.live().filter(j=>j!==i).map(j=>g.P[j].h.length));
 if(g.ph==='call')return i===g.sub?{t:'say'}:{t:'catch'};
 const best=x=>{const n=[0,0,0,0];for(const c of h)if(c!==x&&KO(c)<4)n[KO(c)]+=1+(lv>1?.2*ipt(c):0);if(lv===0&&R()<.4)return R.int(4);if(lv>1)for(const k of g.P[o].lk)n[k]+=1.6;return n.indexOf(Math.max(...n))};
 const put=c=>({t:'put',c,...(KO(c)===4?{k:best(c)}:{}),say:h.length===2&&R()>=FG[lv]?1:0});
 const L=g.ph==='more'?[g.nw]:g.can(i);if(g.ph==='more'){if(lv>1&&KO(g.nw)===4&&h.length>4&&mn>3)return {t:'pass'};return put(g.nw)}
 if(!L.length)return {t:'draw'};
 if(g.canBold(i)&&!g.pend){const r=h.filter(c=>KO(c)===4).length,ch=L.length&&h.length===2?h.some(c=>L.includes(c)&&h.some(d=>d!==c&&(KO(d)===4||KO(d)===KO(c)||VA(d)===VA(c)))):r>0&&L.length>1;if(lv===0?R()<.06:lv===1?mn>=3&&(ch?R()<.5+S.ag*.3:R()<.08):mn>=3&&ch&&g.sum(i)<=mn*1.4+2)return {t:'bold'}}
 if(lv===0)return put(L[R.int(L.length)]);
 const sc=c=>{const v=VA(c),k=KO(c),rs=h.filter(d=>d!==c);let s=R()*(lv===1?1.6:.3);const nk=k===4?best(c):k;s+=rs.filter(d=>KO(d)===nk).length*.55+rs.filter(d=>VA(d)===v&&k<4).length*.3;
  if(k===4)s-=mn<=2?0:h.length>3?5:2.4;else s+=ipt(c)*.35;if(mn<=2)s+=ipt(c)*(lv>1?1.1:.5);
  if(v===12||v===14)s+=nn<=2?5:lv>1?.8:.4;if(v===10)s+=nn<=2?4:.4;if(v===11&&g.live().length>2){const pv=g.P[g.nx(i,-g.dir)].h.length;s+=nn<=2&&pv>nn?3.4:pv<nn&&pv<=2?-3:.2}
  if(lv>1){if(g.P[o].lk.includes(nk))s+=1.7;if(rs.length===1){const d=rs[0];s+=KO(d)===4?5:KO(d)===nk||VA(d)===v?3:0}if(rs.length===2&&rs.some(d=>KO(d)===4))s+=1}return s};
 return put(L.map(c=>[sc(c),c]).sort((a,b)=>b[0]-a[0])[0][1])}
