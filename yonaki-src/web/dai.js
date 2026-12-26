// 代がわり：夕凪まつりを 開いた 店の のれんを、つぎの代が つぐ。別の 記録で 空の 厨房から。決まりだけ（画面は hud.js の dai）
// 時代（遊び方が 変わる）を 3つから 1つ、家伝（いいこと）を 1つ。家伝は 代を かさねるほど たまる
export const ERA={
 boom:{n:'ラーメン ブーム',d:'客が 3割5分 ふえる。目も きびしくなる',E:{f:1.35,strict:.16}},
 fukei:{n:'不景気',d:'値段は 2割 安く、仕入れも 3割 安い',E:{price:.8,cost:.7}},
 yoru:{n:'夜ふかしの 町',d:'昼は 半分、夜は 3割 多い。ビールと 餃子が よく 出る',E:{lun:.5,ngt:1.3,side:1.6}},
 isogi:{n:'せわしない 世の中',d:'客が 待つ時間は 4分の3。そのかわり 値段は 2割 高い',E:{pat:.75,price:1.2}},
 fuyu:{n:'長い 冬',d:'丼が 早く 冷める。味噌が よく 出て、客は ゆっくり 待つ',E:{cool:1.6,pat:1.15,t:{miso:2}}}};
export const KD={
 tare:{n:'秘伝の たれ',d:'どの一杯も 満足度 ＋3',E:{sc:3}},
 kao:{n:'先代の 顔',d:'評判 2つ星から 始まる。上がり方も 2割 早い',E:{gain:1.2},rep:2},
 meki:{n:'市場の つて',d:'仕入れが いつも 1割5分 安い',E:{cost:.85}},
 hana:{n:'話し上手',d:'客が 1割5分 長く 待ってくれる',E:{pat:1.15}},
 kura:{n:'へそくり',d:'元手が 3倍',m:3},
 deshi:{n:'古い 手伝い',d:'ミナさんが はじめから いる。日給は 3割 安い',E:{wk:.7},arb:'a1'}};
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
export const gen=s=>s.dai?.n||1,can=s=>s.end===2;
export const NM=n=>['初代','二代目','三代目','四代目','五代目','六代目','七代目'][n-1]||n+'代目';
// 今回の 3つの 時代：いまの 時代は 出さない。店ごとに 決まっている（開き直しても 変わらない）
export function eras(s){const L=Object.keys(ERA).filter(k=>k!==s.dai?.er);let h=((s.st0||1)*7919+gen(s)*104729+(s.seed0||1))>>>0;while(L.length>3){h=Math.imul(h^h>>>15,0x2c1b3c6d)>>>0;L.splice(h%L.length,1)}return L}
export const kdLeft=s=>Object.keys(KD).filter(k=>!(s.dai?.kd||[]).includes(k));
// 新しい 代の 記録を つくる。f＝空の店（fresh0）
export function make(s,f,er,k){if(!can(s)||!has(ERA,er)||k&&!has(KD,k))return null;const kd=[...(s.dai?.kd||[]),...(k?[k]:[])],o={...f,rl:s.rl,dai:{n:gen(s)+1,er,kd,d:(s.dai?.d||0)+s.day-1}};for(const q of kd){if(KD[q].m)o.money*=KD[q].m;if(KD[q].rep)o.rep=KD[q].rep;if(KD[q].arb)o.arb=[KD[q].arb]}
 // 筆の のれん・自家の 一杯・器は ゆずりうける
 for(const q of['art','own','own2','own3','uw','dg'])if(s[q])o[q]=JSON.parse(JSON.stringify(s[q]));return o}
export function env(s,E){const D=s.dai;if(!D)return E;const o={...E},m=a=>{for(const q in a||{}){if(q==='t'){o.t={...o.t};for(const x in a.t)o.t[x]=(o.t[x]||1)*a.t[x]}else if(q==='strict'||q==='sc')o[q]=(o[q]||0)+a[q];else o[q]=(o[q]??1)*a[q]}};m(ERA[D.er]?.E);for(const k of D.kd||[])m(KD[k]?.E);o.strict=(o.strict||0)+Math.min(.25,.05*(D.n-2));o.f*=1+Math.min(.3,.06*(D.n-1));return o}
