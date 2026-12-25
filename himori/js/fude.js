// 筆の字：大きな題は himori/img/fude.webp（himori-src/fude.py で作る升目の表）から 1字ずつ切り出す。
// 字を足す時は CH の「最後」に足して fude.py を回す（並びが そのまま升目の番号）
export const CH='灯守見切り〇一二三四五六七八九十百本つめの第波終巻裏連光弾射返斬崩れとど闇討ち火だるま谷へはねた下じき太鼓を破っ早い遅ぴばん消えひ休み分身陣抜刀吹雪影型輪騎試し帰道誉玉新記録鬼面将白業浪人忍び僧兵双子盾持矢大車長突夜練稽古場倒力尽ら完雨村月竹林峠炎貫刃ずか走藍朱苔墨金明け閃鉄音酒樽く匹おふぎわ割海もがやむ絶取勝ぶ剣客士習章地蔵声教護札すあそ設定離せ写絵操作キーて技装難さ事深息幹な鞘軽足重残心響燕喰狐風砕雷血判油商奥義書最後ゆ先代居合今日氷池槍弓群衆列',C=12,R=Math.ceil([...CH].length/C),miss=new Set();
const ix=new Map([...CH].map((c,i)=>[c,i]));
// 1字＝1枚。文字そのものも残す（読み上げと試験のため）。--i は書かれる順番
export function fd(s,i0=0){let i=i0;return[...String(s)].map(c=>{if(c===' '||c==='　')return'<em class="fs"></em>';const n=ix.get(c);if(n===undefined){miss.add(c);return`<em class="fn" style="--i:${i++}">${c}</em>`}return`<em class="fd${/[\u3041-\u30ff]/.test(c)?' ka':''}" style="--c:${n%C};--r:${n/C|0};--i:${i++}">${c}</em>`}).join('')}
document.documentElement.style.setProperty('--fR',R);
// 絵が読めた時だけ 筆の字にする（読めない時は ふつうの字のまま＝四角い塗りつぶしにしない）
Promise.all(['fude','t1','t2','sumi','seal'].map(n=>new Promise((ok,ng)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>(i.decode?i.decode().then(ok,ok):ok());i.onerror=ng;i.src=`himori/img/${n}.webp`}))).then(()=>document.documentElement.classList.add('fdok'),()=>{});
