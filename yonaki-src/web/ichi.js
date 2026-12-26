// 朝市の「とっておき」：その日だけの 食材。毎朝 3つ ならび、買えるのは 1つ。
// 高い。でも うまく出せた 一杯ごとに 上乗せが 入り、満足度も 上がる。客が 少ない日・腕が 落ちた日は 損をする
export const FROM_=5,GOOD=75;
// t＝効く品（なければ 全部） w＝その品の 出やすさ up＝1杯の 上乗せ sc＝満足度 q＝値段の きつさ E＝その日の ようす
export const IT={
 jidori:{n:'地鶏の ガラ',d:'だしの 香りが ひと味 ちがう',up:200,sc:4,q:.52},
 kurobuta:{n:'黒豚の 肩ロース',d:'厚切りの チャーシューに',up:280,sc:3,q:.55},
 shimo:{n:'霜降りねぎ',d:'甘い。どの一杯にも 合う',up:90,sc:5,q:.62},
 ichiban:{n:'一番づみの のり',d:'ふたを 開けた 瞬間に 香る',up:120,sc:3,q:.5},
 yuzu:{n:'初もぎの ゆず',d:'香りが 店に 満ちて、客が ゆっくり 待ってくれる',up:70,sc:2,q:.6,E:{pat:1.3}},
 oke:{n:'木桶の 醤油',d:'杉の 桶で 二度の 夏を こした',t:'shoyu',w:2.4,up:330,sc:5,q:.5},
 suji:{n:'和牛の すじ',d:'醤油に とろりと 溶ける',t:'shoyu',w:2,up:620,sc:6,q:.6},
 sannen:{n:'三年みそ',d:'蔵で 三年。色も こくも 濃い',t:'miso',w:2.4,up:340,sc:5,q:.5},
 kani:{n:'越前の かに',d:'味噌に まるごと 1ぱい',t:'miso',w:2.2,up:780,sc:7,q:.62},
 tenpi:{n:'天日干しの 塩',d:'角が なくて、あとに 甘みが のこる',t:'shio',w:2.6,up:340,sc:5,q:.5},
 sakura:{n:'桜えび',d:'塩の 上で 花が 咲く',t:'shio',w:2.4,up:600,sc:7,q:.6},
 seabura:{n:'あぐー豚の 背脂',d:'豚骨が もっと 濃くなる',t:'tonkotsu',w:2.4,up:460,sc:6,q:.56},
 matsu:{n:'まつたけ',d:'うわさに なる。評判が よく動く',up:320,sc:5,q:.95,E:{rep:1.9}},
 ise:{n:'伊勢えび',d:'朝から 行列。客が 3割 ふえる',up:260,sc:4,q:.95,E:{f:1.3}}};
export const fit=(k,o)=>!!IT[k]&&(!IT[k].t||IT[k].t===o.t);
const share=(s,k)=>{const c=IT[k];return c.t?c.w/(c.w+s.menu.length-1):1};
export const need=(k,p)=>Math.ceil(p/IT[k].up);
// 今朝の 3つ（部屋主だけが 決める。記録に 残るので 読みこみ直しても 同じ）
export function lay(s){if(s.day<FROM_||s.ic?.d===s.day)return;const h=s.hist.slice(-3),n=Math.max(10,h.reduce((a,q)=>a+q.n,0)/Math.max(1,h.length));let r=(s.day*48271^s.seed*31)>>>0;const R=()=>{r=(Math.imul(r^r>>>15,0x2c1b3c6d)+0x6d2b79f5)>>>0;return r/4294967296};R();const old=s.ic?.L?.map(q=>q[0])||[],P=Object.keys(IT).filter(k=>(!IT[k].t||s.menu.includes(IT[k].t))&&!old.includes(k)),L=[];while(L.length<3&&P.length){const k=P.splice(R()*P.length|0,1)[0],c=IT[k];L.push([k,Math.max(1000,Math.round(c.up*n*share(s,k)*c.q*(.9+R()*.2)/100)*100)])}s.ic={d:s.day,L,k:'',p:0,n:0,y:0}}
export const now=s=>s.ic&&s.ic.d===s.day&&s.ic.k&&IT[s.ic.k]?s.ic.k:'';
export function env(s,E){const k=now(s);if(!k)return E;const c=IT[k],o={...E};if(c.E)for(const q in c.E)o[q]=(o[q]??1)*c.E[q];if(c.t)o.t={...o.t,[c.t]:(o.t?.[c.t]||1)*c.w};return o}
export function buy(s,k){const q=s.ic;if(!q||q.d!==s.day||q.k)return 'no';const e=q.L.find(e=>e[0]===k);if(!e)return 'no';if(s.money<e[1])return 'poor';s.money-=e[1];s.ic={...q,k,p:e[1]};s.icd={...s.icd,[k]:(s.icd?.[k]||0)+1};return e[1]}
