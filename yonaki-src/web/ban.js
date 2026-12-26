// 番付：5日で ひと場所。はじめの朝に 勝負の札を 1枚 えらび、終わりに 順位が 動く。決まりだけ（画面は hud.js の ban）
// めあての 数は 前の 5日の 自分の 成績から 決める（作り手の 都合で 決めない）
export const LEN=5,FROM=6;
export const BOARD=[
 {n:'横丁番付',r:['三日月亭','狐火食堂','どてら屋','猫またぎ','千鳥足','湯気の松','朝寝坊']},
 {n:'町内番付',r:['二丁目の河童','鉄鍋の寅','お化け煙突','うたた寝軒','鬼瓦','一番風呂','豆だぬき']},
 {n:'都番付',r:['十三夜','竜の腹','雷門の裏','夜光虫','百鬼夜食','水晶玉','月光仮眠']},
 {n:'全国番付',r:['雪女の窯','北の灯台','砂丘の舟','島唄食堂','火の国太鼓','鯛の八郎','雲海の仙人']}];
export const CARD={
 kai:{n:'ていねい 週間',d:'いつもの 店のまま、一杯ずつ ていねいに',s:1,m:'pf',t:h=>Math.max(5,Math.ceil(h.pf*4.3))},
 kata:{n:'かため 党',d:'かための 麺の 注文ばかり 来る。ゆですぎに 注意',s:1,E:{pf:[5,5,1,0]},m:'pf',t:h=>Math.max(5,Math.ceil(h.pf*4.1))},
 oomori:{n:'わがまま歓迎',d:'具の 増し・ぬき・追加が どっと 増える',s:1,E:{nm:1,ex:1.8},m:'avg',t:h=>Math.max(55,Math.round(h.avg-1.6))},
 hayai:{n:'せっかちな 町',d:'客が 待ってくれる 時間が 4分の3に',s:2,E:{pat:.75},m:'lost',t:h=>Math.max(2,Math.round(h.n*.06))},
 narabi:{n:'大行列',d:'客が 4割 ふえる',s:2,E:{f:1.4},m:'n',t:h=>Math.ceil(h.n*5*1.07)},
 yasu:{n:'大安売り',d:'値段を 2割 さげる。客は 5割 ふえる',s:2,E:{f:1.5,price:.8},m:'sales',t:h=>Math.round(h.sales*5*1.0/500)*500},
 takai:{n:'不作の 週',d:'仕入れの 値段が 2倍',s:2,E:{cost:2},m:'profit',t:h=>Math.max(10000,Math.round(h.profit*5*.96/500)*500)},
 samui:{n:'寒波',d:'丼が どんどん 冷める。熱々を 急いで',s:2,E:{cool:2,s:2},m:'avg',t:h=>Math.max(55,Math.round(h.avg-1))},
 nerai:{n:'会心 つづけ',d:'つづけて 会心を 出す。1度の 失敗で 数え直し',s:2,m:'mx',t:h=>Math.max(4,h.mx+1)},
 kakaku:{n:'高級店の つもり',d:'値段を 3割 あげる。そのぶん 客の 目が きびしい',s:3,E:{price:1.3,strict:.22},m:'avg',t:h=>Math.max(52,Math.round(h.avg-1.5))},
 oboe:{n:'覚えて 作る',d:'伝票の 字が 7秒で 消える。客を 見れば、もう1度 わかる',s:3,E:{memo:1},m:'avg',t:h=>Math.max(55,Math.round(h.avg-1))},
 tenyawa:{n:'てんてこまい',d:'客が 3割 ふえて、しかも せっかち',s:3,E:{f:1.3,pat:.76},m:'pf',t:h=>Math.max(6,Math.ceil(h.pf*5.2))}};
export const ME={pf:['会心の一杯','杯'],avg:['満足度の 平均','点'],lost:['帰ってしまう客','人'],n:['お客さん','人'],sales:['売上','円'],profit:['もうけ','円'],mx:['会心の つづいた数','連']};
const PRIZE=[0,4000,9000,16000];
export const prize=(k,g)=>Math.round(PRIZE[CARD[k].s]*(1+.5*g));
// 1日ぶんの 平均（前の版の 記録に 無い 数は ひかえめに 決める）
const base=s=>{const L=s.hist.slice(-LEN),a=k=>L.reduce((q,h)=>q+(h[k]??0),0)/Math.max(1,L.length);return {pf:a('pf')||Math.max(1,(a('avg')-55)*.25),avg:a('avg'),n:a('n'),sales:a('sales'),profit:a('profit'),mx:Math.max(2,...L.map(h=>h.mx||0))}};
export const due=s=>s.day>=FROM&&(s.day-1)%LEN===0&&s.ban?.d0!==s.day;
export const on=s=>!!s.ban&&s.day>=s.ban.d0&&s.day<s.ban.d0+LEN;
// 今朝の 3枚：星1・2・3から 1枚ずつ。前の場所と 同じ札は 出さない
export function deal(s){let h=(s.day*7349^(s.seed0??=s.seed))>>>0;const out=[];for(let q=1;q<4;q++){const L=Object.keys(CARD).filter(k=>CARD[k].s===q&&k!==s.ban?.k);h=(Math.imul(h^h>>>13,0x5bd1e995)+q*977)>>>0;const k=L[h%L.length];out.push({k,t:CARD[k].t(base(s))})}return out}
export function pick(s,k){const c=k?deal(s).find(q=>q.k===k):null;if(k&&!c)return 0;const b=s.ban||{g:0,r:8,w:0,df:0};s.ban={...b,d0:s.day,k:c?k:'',t:c?c.t:0,v:null};return 1}
export const met=b=>{const c=CARD[b.k];if(!c||b.v==null)return 0;return c.m==='lost'?b.v<=b.t:b.v>=b.t};
// 札と 格の ぶん、その日の ようすを かえる
export function env(s,E){const o={...E},m=(a,k)=>{for(const q in a){if(typeof a[q]==='number'&&!['nm','memo','strict'].includes(q))o[q]=(o[q]??1)*a[q];else o[q]=a[q]}};const g=s.ban?.g||0;if(on(s)&&s.ban.k)m(CARD[s.ban.k].E||{});o.strict=(o.strict||0)+g*.05;o.f*=1+g*.05;return o}
export const rentUp=s=>(s.ban?.g||0)*4000;
// 1日の 終わりに 足す。5日目なら 順位を 動かして 中身を 返す
export function close(s,D){if(!on(s))return null;const b=s.ban,L=s.hist.filter(h=>h.d>=b.d0),c=CARD[b.k],day=s.day-b.d0+1;if(c){const k=c.m,q=L.map(h=>h[k]||0),nn=L.reduce((a,h)=>a+h.n,0);b.v=k==='avg'?Math.round(L.reduce((a,h)=>a+h.avg*h.n,0)/Math.max(1,nn)):k==='mx'?Math.max(0,...q):q.reduce((a,v)=>a+v,0)}
 if(day<LEN)return {day};const ok=met(b)?1:0,R={day,k:b.k,t:b.t,v:b.v,ok,g:b.g,r0:b.r,r1:b.r,up:0,yen:0};
 if(c){if(ok){R.yen=prize(b.k,b.g);b.w++;const top=b.g===BOARD.length-1;if(b.r-c.s<1&&!top&&b.r===1){R.up=1;b.g++;b.r=8;R.r1=1;R.yen+=20000*b.g}else{if(b.r===1){b.df++;R.df=b.df}b.r=Math.max(1,b.r-c.s);R.r1=b.r}}else{if(c.s===3)b.r=Math.min(8,b.r+1);b.df=0;R.r1=b.r}s.money+=R.yen}
 b.L=[...(b.L||[]),[s.day,b.k,ok,R.r1,R.g]].slice(-30);return R}
export const table=(g,r)=>{const L=[...BOARD[g].r];L.splice(r-1,0,0);return L};
export const memo=s=>on(s)&&!!CARD[s.ban.k]?.E?.memo;
