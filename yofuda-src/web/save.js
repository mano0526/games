// 記録：遊びごとの 所持チップ（bk）・戦績・最大の勝ち額・段位。この端末の localStorage（yofuda1）だけ。お金とは つながらない
const KEY='yofuda1'+(new URLSearchParams(globalThis.location?.search||'').get('sv')||'');export const START=5000,REFILL=3000,LOW=1000;
export const DAN=[[0,'通りがかり'],[40,'顔なじみ'],[100,'札ききの見習い'],[180,'札きき'],[290,'夜歩き'],[430,'勝負師'],[600,'名うての勝負師'],[820,'卓の主'],[1100,'夜の番人'],[1500,'月の博徒']];
export const RATE=[{n:'小さな卓',buy:1000,ante:10},{n:'常連の卓',buy:5000,ante:50},{n:'奥の卓',buy:20000,ante:200},{n:'月の卓',buy:100000,ante:1000}];
export const KINDS=['poker','hold','ind','chin','yacht','mahjong','bj','roul','kb','dt','iro','slot','pachi'];
const fresh=()=>({v:2,bk:Object.fromEntries(KINDS.map(k=>[k,START])),hk:'',held:0,pt:0,top:0,best:-1,games:0,first:0,hands:0,won:0,max:START,refill:0,pk:{g:0,w:0},ch:{g:0,w:0,pin:0},ya:{g:0,w:0,five:0,hi:0},mj:{g:0,w:0,hi:0,ag:0},bj:{g:0,w:0,nat:0,five:0,sev:0},in:{g:0,w:0},ho:{g:0,w:0,b:-1},ro:{g:0,w:0,num:0,moon:0},kb:{g:0,w:0,hi:0},dt:{g:0,w:0,hi:0,bull:0},sl:{g:0,hi:0,moon:0,c:0,ms:0},pa:{g:0,j:0,hi:0,r:0},ir:{g:0,w:0,hi:0,ct:0,bo:0},riv:{},rooms:{},goal:{},last:'',streak:0,bs:0});
export class Save{constructor(){let d={};try{d=JSON.parse(localStorage[KEY]||'{}')||{}}catch(e){}const f=fresh();for(const k in f)if(typeof d[k]===typeof f[k])f[k]=f[k]&&typeof f[k]==='object'?{...f[k],...d[k]}:Number.isFinite(d[k])||typeof d[k]==='string'?d[k]:f[k];f.v=2;for(const k of KINDS)if(!Number.isFinite(f.bk[k])||f.bk[k]<0)f.bk[k]=START;/* 前の版（チップが 1つだけ）：その時の 枚数を どの遊びにも 入れる。へる人は いない */if(d.bk===undefined&&Number.isFinite(d.bank))for(const k of KINDS)f.bk[k]=Math.max(START,d.bank+(d.held>0?d.held:0));else if(f.held>0&&KINDS.includes(f.hk))f.bk[f.hk]+=f.held;f.held=0;f.hk='';this.d=f;this.put() // 試合の とちゅうで 閉じた：卓の チップを もどす
 }
 put(){try{localStorage[KEY]=JSON.stringify(this.d)}catch(e){}}
 total(k){return this.d.bk[k]+(this.d.hk===k?this.d.held:0)}
 get banks(){return Object.fromEntries(KINDS.map(k=>[k,this.total(k)]))}
 dan(p=this.d.pt){let i=0;while(i<DAN.length-1&&p>=DAN[i+1][0])i++;const a=DAN[i][0],b=DAN[i+1]?.[0];return {i,n:DAN[i][1],k:b?(p-a)/(b-a):1,next:b?DAN[i+1][1]:'',left:b?b-p:0}}
 sit(buy,k){this.up();const b=Math.min(buy,this.d.bk[k]);this.d.bk[k]-=b;this.d.hk=k;this.d.held=b;this.put();return b}
 hold(v){this.d.held=v;this.d.max=Math.max(this.d.max,this.total(this.d.hk));this.put()}
 // 席を 立つ：卓の チップを その遊びの 分へ もどす
 up(){const d=this.d;if(d.hk)d.bk[d.hk]+=d.held;d.held=0;d.hk='';this.put()}
 // 1回の 勝負（1局）が 終わった
 hand(net,cat){const d=this.d;d.hands++;if(net>0)d.won++;const nt=net>d.top;if(nt)d.top=net;const nb=cat>d.best;if(nb)d.best=cat;this.put();return {top:nt&&net>0,best:nb&&cat>0}}
 // 試合の おわり：順位・相手の強さ・もうけから 段位の点
 match(k,rank,n,net,buy,lv,rivals){const d=this.d,o=this.dan();this.up();d.games++;const q=d[{chin:'ch',yacht:'ya',mahjong:'mj',bj:'bj',ind:'in',roul:'ro',hold:'ho',kb:'kb',dt:'dt',iro:'ir'}[k]||'pk'];q.g++;const w=rank===0;if(w){d.first++;q.w++;d.streak++;d.bs=Math.max(d.bs,d.streak)}else d.streak=0;const pos=n>1?1-rank/(n-1):1,str=[.6,1,1.5][lv]??1.2;let p=Math.round((pos*16-6+Math.max(-4,Math.min(8,net/buy*6)))*str);if(p<0)p=Math.round(p*.7);const floor=DAN[o.i][0];d.pt=Math.max(floor,d.pt+p);for(const r of rivals){const v=d.riv[r.ch]??={g:0,w:0};v.g++;if(r.net<net)v.w++}this.put();const e=this.dan();return {pt:p,from:o,to:e,up:e.i>o.i,rank:w}}
 canRefill(k){return this.total(k)<LOW}
 refill(k){if(!this.canRefill(k))return 0;const v=REFILL-this.total(k);this.d.bk[k]+=v;this.d.refill++;this.put();return v}
}
// 次に 遊ぶ わけ：めあて。kind ごとに 記録から 出来たかを 見る
export const GOAL=[['はじめて卓で1位になる',d=>d.first>=1],['5枚ポーカーで フラッシュ以上を作る',d=>d.best>=5],['チンチロで ピンゾロを出す',d=>d.ch.pin>=1],['1局で 3000枚 勝つ',d=>d.top>=3000],['3つの部屋 すべてで遊ぶ',d=>Object.keys(d.rooms).length>=3],['3回 続けて1位',d=>d.bs>=3],['8人 全員に勝つ',d=>Object.values(d.riv).filter(r=>r.w>0).length>=8],['どれかの 遊びで 30000枚 ためる',d=>d.max>=30000],['5枚ポーカーで フォーカード以上を作る',d=>d.best>=7],['どれかの 遊びで 200000枚 ためる',d=>d.max>=200000],['ヨットで 同じ目5つを 出す',d=>d.ya.five>=1],['麻雀で 和了る',d=>d.mj.ag>=1],['麻雀で 満貫以上を 和了る',d=>d.mj.hi>=8000],['ブラックジャックを 出す',d=>d.bj.nat>=1],['5枚 引いて 21以下',d=>d.bj.five>=1],['スリーセブンを 出す',d=>d.bj.sev>=1],['インディアンポーカーで 1位',d=>d.in.w>=1],['ルーレットで 数字 1つを 当てる',d=>d.ro.num>=1],['月の目で 配当を もらう',d=>d.ro.moon>=1],['ホールデムで 1位',d=>d.ho.w>=1],['ホールデムで フルハウス以上を作る',d=>d.ho.b>=6],['いろふだで 1位',d=>d.ir.w>=1],['いろふだで 言い忘れを 3回 見つける',d=>d.ir.ct>=3],['スロットで 1度に 1000枚 当てる',d=>d.sl.hi>=1000],['スロットで 月を 3つ そろえる',d=>d.sl.moon>=1],['いろふだで 強気の 局に 勝つ',d=>d.ir.bo>=1]];
