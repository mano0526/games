// 店の 記録：3つ。いまの店は 自動で 書く。画面は hud.js の books()
const K=n=>'yonaki_s'+n,B=n=>'yonaki_b'+n,CUR='yonaki_cur',OLD='yonaki1';export const N=3;
const rd=k=>{try{const o=JSON.parse(localStorage.getItem(k));return o&&o.s&&o.s.day>=1&&o.s.pots?o:null}catch(e){return null}};
// お金が 数字で なくなった 記録を 直す（2026-12-26 の「おまかせ」の 不具合。JSON では null に なる）：1日前の 控えの お金か、なければ 30,000円
const num=v=>typeof v==='number'&&isFinite(v);
export const heal=(o,b)=>{if(!o)return o;const s=o.s;if(!num(s.money))s.money=num(b?.s?.money)?b.s.money:30000;(s.hist||[]).forEach((h,i,H)=>{for(const k in h)if(h[k]===null)h[k]=num(H[i-1]?.[k])?H[i-1][k]:0});if(o.mid){const m=o.mid;if('money'in m&&!num(m.money))m.money=0;for(const k in m.day||{})if(m.day[k]===null)m.day[k]=0}return o};
export class Save{
 constructor(){this.n=+localStorage.getItem(CUR)||0;this.pic='';this.last='';
  // 記録が 1つだった ころの店を 1番へ（元の物は 消さない）
  try{const o=localStorage.getItem(OLD);if(o&&!localStorage.getItem(K(1))&&!localStorage.getItem('yonaki_mv')){const s=JSON.parse(o);if(s&&s.pots)localStorage.setItem(K(1),JSON.stringify({s,at:Date.now(),mid:null,pic:''}));localStorage.setItem('yonaki_mv','1')}}catch(e){}
  if(!this.get(this.n))this.n=this.list().filter(q=>q.d).sort((a,b)=>b.d.at-a.d.at)[0]?.n||0}
 // こわれていたら 1日前の 控えを 使う
 get(n){return n?heal(rd(K(n))||rd(B(n)),rd(B(n))):null}
 list(){return Array.from({length:N},(_,i)=>({n:i+1,d:this.get(i+1)}))}
 free(){return this.list().find(q=>!q.d)?.n||0}
 use(n){this.n=n;this.pic=this.get(n)?.pic||'';this.last='';try{localStorage.setItem(CUR,n)}catch(e){}}
 // 書けたら 1、変わりが なければ 2、書けなければ 0
 put(s,mid){if(!this.n)return 0;if(num(s.money))this.gm=s.money;else s.money=this.gm??30000;const t=JSON.stringify([s,mid]);if(t===this.last)return 2;try{const k=K(this.n),o=rd(k);if(o&&o.s.day<s.day)localStorage.setItem(B(this.n),JSON.stringify(o));localStorage.setItem(k,JSON.stringify({s,mid,at:Date.now(),pic:this.pic}));this.last=t;return 1}catch(e){return 0}}
 copy(a,b){const o=this.get(a);if(!o)return 0;try{localStorage.setItem(K(b),JSON.stringify(o));localStorage.removeItem(B(b));return 1}catch(e){return 0}}
 del(n){localStorage.removeItem(K(n));localStorage.removeItem(B(n));if(this.n===n)this.n=this.list().find(q=>q.d)?.n||0}
}
// 営業していない 時の 店の ようす（中休み・閉店後の つづきから 始めるため）
export const midOf=S=>S.svc||S.done?null:{ph:S.phase,day:S.day,dirty:S.dirty+S.seats.filter(x=>x.dish).length,spots:S.spots,combo:S.combo,sm:S.sm,tb:S.tb?{n:S.tb.n,sum:S.tb.sum}:null,hour:S.hour,money:S.seats.reduce((a,x)=>a+(x.money||0),0),mess:S.seats.map(x=>x.mess||0)};
export const putMid=(S,m)=>{if(!m||!['prep','break','close'].includes(m.ph))return;S.phase=m.ph;Object.assign(S.day,m.day);S.dirty=m.dirty|0;S.spots=m.spots||[];S.combo=m.combo||0;if(m.sm!=null)S.sm=m.sm;if(m.tb)S.tb=m.tb;S.hour=m.hour??S.hour;m.mess?.forEach((v,i)=>{if(S.seats[i])S.seats[i].mess=v});S.s.money+=m.money||0};
