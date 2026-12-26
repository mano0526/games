// あぶり：のせた チャーシューに バーナーで 焼き色を つける。早く 離すと うすい、ねばると 香ばしい、欲ばると こげる。
// しなくても 損は しない（決まりだけ。画面も 通信も 知らない）
export const Z=[.42,.72,.96,1.25],RATE=.34,PT=[0,2,6,-8],TIP=50;
// 0 まだ・1 うすい・2 香ばしい・3 こげ
export const deg=v=>!(v>=Z[0])?0:v<Z[1]?1:v<=Z[2]?2:3;
const can=b=>!!(b&&b.nd&&b.tops.chashu>0&&deg(b.ab)<2);
// あぶれる 丼：えらんだ丼 → 注文の チャーシューが そろった丼
export const pick=S=>{if(!S.s.up.abu)return null;if(S.sel&&S.bowls.includes(S.sel)&&can(S.sel))return S.sel;const L=S.bowls.filter(can),full=b=>b.tops.chashu>=(S.needB(b).chashu||1);return L.find(b=>full(b)&&S.target(b))||L.find(full)||L[0]||null};
export function burn(S,b,v){if(!S.s.up.abu)return 'no';if(!b||!S.bowls.includes(b))return 'gone';if(!can(b))return 'no';b.ab=Math.max(b.ab||0,Math.min(Z[3],+v||0));b.temp=Math.min(1,b.temp+.03);const q=deg(b.ab);S.e('abu',{b,q,by:S.by});return 0}
export const LINE={2:['この 焼き目、香ばしいねえ','脂が とけて たまらない'],3:'チャーシューが こげてるよ…'};
// 焼き目に 目が ない人：香ばしいと さらに +5・心づけ 3倍。伝票と 帳面に 印（バーナーを 買ってから）
export const LKPT=5,LIKE={kenta:'焼いた 肉の におい、反則っす！',gouda:'おう、この 焼き目よ！ 酒が ほしくなる！',okouchi:'香ばしい。こういう ひと手間が 商売じゃ。',isao:'脂の 焼き方、分かってるねえ！',jinnai:'…焼き目、しみます。',senba:'火の 入れ方が きれいだ。いい 腕だよ。'};
export const likes=(s,c)=>!!(s.up.abu&&LIKE[c.who]);
