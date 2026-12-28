// 待合の スロット：決まりだけ。胴は 1本 12こま、どの こまも 同じ 見こみ（＝見えている 胴の とおり）。止める 早さは 出目に 関係ない
// 絵 0 月 1 七 2 鈴 3 灯 4 花 5 竹
export const SY=['月','七','鈴','灯','花','竹'],STRIP=[[0,4,5,2,4,3,5,1,4,2,5,3],[0,5,4,3,5,2,4,1,5,3,4,2],[0,4,3,5,2,4,5,1,3,4,2,5]],BETS=[10,50,100],HOLDP=.34,DMAX=5;
export const PAY3=[200,77,20,12,7,5],MOON=[0,1,8];
// 出目（こまの 番号 3つ）→ [倍率, 言葉, 当たった 胴]
export function judge(s){const a=s.map((k,i)=>STRIP[i][k]);if(a[0]===a[1]&&a[1]===a[2])return [PAY3[a[0]],SY[a[0]]+' 3つ',[0,1,2]];const m=a.map((v,i)=>v===0?i:-1).filter(i=>i>=0);if(m.length)return [MOON[m.length],m.length>1?'月 2つ':'月 1つ',m];return [0,'',[]]}
export const spin=(R,keep=[],s=[0,0,0])=>s.map((k,i)=>keep[i]?k:R.int(12));
// 「のこす」が 出た時の いちばん 得な のこし方（ヒントは 出さない。もどる 平均を 測る ため）
export function bestHold(s){let b=[0,[0,0,0]];for(let m=0;m<7;m++){const k=[m&1,m>>1&1,m>>2&1];let e=0,n=0;const L=[0,1,2].map(i=>k[i]?[s[i]]:[...Array(12).keys()]);for(const x of L[0])for(const y of L[1])for(const z of L[2]){e+=judge([x,y,z])[0];n++}e/=n;if(e>b[0])b=[e,k]}return b}
