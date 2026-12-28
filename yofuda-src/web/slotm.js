// 待合の スロット：決まりだけ。レバーを 引くと 灯りが「狙う 絵」を 知らせ、自分で 止めて そろえる（目押し）
// 灯りは くじ、取れるかは 腕。狙う 絵は 少しだけ すべって 引きこむ（速いほど すべらない）。月は 灯りと 関係なく いつでも 腕だけで 取れる
// 絵 0 月 1 七 2 鈴 3 灯 4 花 5 竹
export const SY=['月','七','鈴','灯','花','竹'],STRIP=[[5,3,4,2,5,0,4,3,5,2,4,1],[4,2,5,3,4,1,5,2,4,3,5,0],[5,2,4,0,5,3,4,2,5,1,4,3]],BETS=[10,50,100],DMAX=5;
export const PAY3=[1,50,9,4,2,1],SLIP=[[0,1,1,1,3,3],[0,1,1,1,3,3],[0,1,1,1,2,2]],EARLY=.4;
// 速さ：1秒に 通る こま・配当の 倍率
export const SPD=[{n:'ゆっくり',v:7.5,k:.8},{n:'ふつう',v:11,k:1.1},{n:'はやい',v:14.5,k:1.6}];
// 灯りの くじ（1000分の いくつ）。七は 取れるまで 消えない
export const LAMP=[[5,190],[4,100],[3,75],[2,38],[1,5]];
export const lamp=R=>{let r=R.int(1000);for(const [k,p]of LAMP){if(r<p)return k;r-=p}return -1};
export const slipOf=(k,sp=0,miss=0)=>k<0?0:k===1?Math.min(11,1+(miss>>1)):SLIP[sp][k];
// 止める：x＝いま まん中を 通っている 所（こま）、on＝もう 止まった 胴の こま（まだ なら −1）→ 止まる こま（x より 大きい 通しの 数）
export function stopAt(j,x,on,k,sp=0,miss=0){const L=STRIP[j],b=Math.ceil(x-EARLY),at=n=>L[(n%12+12)%12],o=on.map((s,i)=>s<0||i===j?-1:STRIP[i][s]).filter(v=>v>=0);
 if(k>=0&&o.every(v=>v===k))for(let i=0;i<=slipOf(k,sp,miss);i++)if(at(b+i)===k)return b+i;
 // 灯りの ない 絵は そろわない（月は べつ）
 let n=b;while(o.length===2&&o[0]===o[1]&&at(n)===o[0]&&o[0]!==0&&o[0]!==k)n++;return n}
// 出目（こまの 番号 3つ）→ [倍率, 言葉, 当たった 胴]
export function judge(s){const a=s.map((k,i)=>STRIP[i][k]);if(a[0]===a[1]&&a[1]===a[2])return [PAY3[a[0]],SY[a[0]]+' 3つ',[0,1,2],a[0]];return [0,'',[],-1]}
export const win=(s,bet,sp)=>Math.round(judge(s)[0]*bet*SPD[sp].k);
