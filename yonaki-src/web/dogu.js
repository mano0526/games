// 名人の道具：手さばきが かわる 高い 道具。1か所に 2本ずつ、性格が ちがう。店を 閉めている間に 持ちかえる（決まりだけ）
// s.dg＝{own:[…], z:湯切り, t:玉じゃくし, h:箸}（ない所は ふつうの 道具）
export const SLOT_={z:'湯切り',t:'玉じゃくし',h:'盛り箸'};
export const DG={
 hira:{s:'z',n:'平ざる「一閃」',p:68000,d:'ふり下ろした 瞬間に はなすと、1回で 水が 切れて 満足 +3',w:'はずすと 水が のこる',tint:[1.25,.86,.42]},
 fuka:{s:'z',n:'深てぼ「二連」',p:42000,d:'1回 ふれば ほとんど 切れる。らくで 早い',w:'重みで 麺が 少し やわらかくなる',tint:[.62,.68,.78]},
 pita:{s:'t',n:'合い口の 玉「ぴたり」',p:46000,d:'おしたままで、ちょうどの 線で 止まる',w:'そそぐのは ゆっくり',tint:[.62,.68,.78]},
 oodama:{s:'t',n:'大玉「滝」',p:58000,d:'そそぐ 早さ 2倍。ちょうどに 止めると 満足 +2',w:'すぐ あふれる',tint:[1.25,.62,.40]},
 taba:{s:'h',n:'束ね箸',p:52000,d:'1回で、注文の 数だけ まとめて のせる',w:'盛りが 少し 荒い。満足 −2',tint:0},
 kiwami:{s:'h',n:'盛り師の 箸',p:76000,d:'注文どおりに のせると 満足 +4',w:'1つずつ ていねいに。のせるのは おそい',tint:0}};
const has=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
export const isDg=k=>has(DG,k),own=(s,k)=>!!s.dg?.own?.includes(k),use=(s,k)=>s.dg?.[DG[k].s]===k;
// 買う・持つ・もどす を 1つの 操作で
export function tap(s,k){const q=DG[k],o=s.dg||{own:[]};if(own(s,k)){s.dg={...o,[q.s]:use(s,k)?'':k};return 0}if(s.money<q.p)return 'poor';s.money-=q.p;s.dg={...o,own:[...o.own,k],[q.s]:k};return q.p}
// ふり下ろした 所＝ゲージの 右はしの わく（.80〜1）
export const LINE=.80,SPEED=8;
// 満足度への 足し引き
export function pts(s,b,exact){let p=0;const d=s.dg;if(!d)return 0;if(d.z==='hira'&&b.nd.wet<=.001)p+=3;if(d.t==='oodama'&&b.soup>=.95&&b.soup<=1.07)p+=2;if(d.h==='kiwami'&&exact)p+=4;if(d.h==='taba')p-=2;return p}
