// 速さを 測る：決まった 6か所を 見て回り（約30秒）、毎秒のコマ数と おすすめの 画質を 出す。ここは 数と 判断だけ（画面は main.js）
export const WARM=.8,HOLD=3.6;   // 場所ごとに はじめの .8秒は 数えない（絵の 用意で ひっかかるため）
export const stat=a=>{const s=[...a].sort((x,y)=>y-x),n=Math.max(1,Math.round(s.length*.01));const m=v=>v.reduce((p,q)=>p+q,0)/v.length;return {f:1000/m(a),l:1000/m(s.slice(0,n)),n:a.length}};
// f＝平均 l＝遅い方の1% x＝細かさを 上げた時の 平均（測っていなければ 0） q＝いまの画質 0〜3 soft＝グラフィックボードが 使われていない
export function judge({f,l,x,q,soft}){
 if(soft)return {q:0,w:'絵を 描く 専用の 部品（グラフィックボード）が 使われていない。ブラウザーの 設定で「ハードウェア アクセラレーション」を オンにすると、大きく 変わることが ある。'};
 if(f>=56){if(l<30)return {q:q?q-1:0,w:q?'ふだんは なめらか。でも ときどき 大きく ひっかかる。1段 下げると 減るかも しれない。':'ふだんは なめらか。でも ときどき ひっかかる。ほかの ページや アプリを 閉じると 減ることが ある。'};if(x>=56&&q<3)return {q:q+1,w:'まだ 余裕が ある。1段 きれいにしても 毎秒 60コマ 近くを 保てそう。'};return {q,w:'いまの 画質が ちょうど いい。'}}
 if(!q)return {q:0,w:f<40?'いちばん 軽い 画質でも 重い。ほかの ページや アプリを 閉じるか、窓を 小さくすると 速くなる。':'だいたい 動いている。「速さを優先」を 入れておくと、重い時だけ 自動で 粗くなる。'};
 return {q:Math.max(0,q-(f<28?2:1)),w:f<40?'重い。画質を 下げた方が、ずっと ねらいやすくなる。':'少し 重い。1段 下げると なめらかになる。'}}
export class Bench{
 constructor(spots,q,soft){this.S=spots;this.q=q;this.soft=soft;this.i=0;this.t=0;this.a=[];this.all=[];this.by=[];this.ex=0;this.done=null}
 // 1コマごと：raw＝前のコマからの ミリ秒。返り値 'ex'＝細かさを 上げて 余裕を 見る番、'done'＝おわり
 tick(raw){if(this.done)return '';this.t+=raw/1000;if(this.t>WARM&&raw<1500)this.a.push(raw);if(this.t<WARM+HOLD||this.a.length<4)return '';const s=stat(this.a);if(this.ex)return this.end(s.f);this.by.push(s.f);this.all.push(...this.a);this.a=[];this.t=0;if(++this.i<this.S.length)return 'next';this.r=stat(this.all);if(this.r.f>=56&&this.r.l>=30&&this.q<3&&!this.soft){this.ex=1;this.i=this.by.indexOf(Math.min(...this.by));return 'ex'}return this.end(0)}
 end(x){this.done={...this.r,x,q:this.q,by:this.by,...{j:judge({...this.r,x,q:this.q,soft:this.soft})}};return 'done'}
 get pos(){const s=this.S[this.i],k=this.t/(WARM+HOLD);return [s.x+s.dx*(k-.5)*2.4,s.y+1.6,s.z+s.dz*(k-.5)*2.4,(s.a+(k-.5)*.7)*180/Math.PI,-2,78]}
 get pct(){const n=this.S.length+1;return Math.min(.99,((this.ex?this.S.length:this.i)+this.t/(WARM+HOLD))/n)}
}
// 見晴らしの いい 所を 6つ（いつも 同じ）：遠くまで 見える＝描く物が 多い
export function spots(nav,ph,n=6){const N=nav.N.filter(q=>q.ok&&!q.out&&q.y<2),L=[];for(let i=0;i<N.length;i+=Math.max(1,N.length/160|0)){const q=N[i];let b=0,ba=0;for(let k=0;k<16;k++){const a=k*Math.PI/8;let s=0;for(const o of[-.35,0,.35])s+=ph.ray(q.x,q.y+1.6,q.z,q.x-Math.sin(a+o)*50,q.y+1.6,q.z-Math.cos(a+o)*50);if(s>b){b=s;ba=a}}L.push({x:q.x,y:q.y,z:q.z,a:ba,s:b})}L.sort((a,b)=>b.s-a.s);const R=[];for(const q of L){if(R.length>=n)break;if(R.every(r=>Math.hypot(r.x-q.x,r.z-q.z)>9)){const c=Math.cos(q.a),s=-Math.sin(q.a),w=ph.ray(q.x-c*1.6,q.y+1.2,q.z-s*1.6,q.x+c*1.6,q.y+1.2,q.z+s*1.6);q.dx=w>=1?c:0;q.dz=w>=1?s:0;R.push(q)}}return R}
