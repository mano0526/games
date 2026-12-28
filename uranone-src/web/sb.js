// 装備の 性能表（数字と 効き目は ぜんぶ ここ。セーブに 入った 古い 数字は 読む時に ここの 数字へ 直す＝naosu）
// 1人に 2つ：「道具」（その人 専用）と「お守り」（だれでも。1つの 物は 1人だけ）。平らに 強く しない：どれも 得意と 弱みを 変える
// tp0 はじめの 余韻／turn 毎回の 余韻／reg 毎回の 回復（わりあい、team で 全員）／rad かすりの 広さ＋／gz かすりの 余韻／inv 当たった 後の 無敵／mood なごみ／hot 体力 半分以下の 攻撃
// gtp・ghp 守る時の 余韻・回復／hit ぴったりの 攻撃の 余韻／mag 魔法の 余韻／rec 自分が うける 回復／give 自分が する 回復／gold 音符玉／dmg うける いたみ／fun 1度だけ ふんばる／tpm ふえる 余韻 ぜんぶ／nuk 敵の 守りを ぬく
import{G}from'./core.js';
export const SB={
'赤い糸の リボン':{k:'naru',df:2,rad:9,t:'かする 広さが ふえる'},
'金の クリップ':{k:'naru',atk:1,df:4,mood:1.12,t:'行動の なごみ 1.12倍'},
'水夫の 笛':{k:'naru',atk:6,df:2,gtp:10,t:'守ると 余韻 さらに＋10'},
'銀の 時計ぐさり':{k:'naru',atk:3,df:9,inv:1.6,t:'当たった 後の 無敵 1.6倍'},
'発表会の カフス':{k:'naru',atk:5,df:6,mood:1.3,t:'行動の なごみ 1.3倍'},
'よれよれの 応援ハチマキ':{k:'hibiki',atk:3,hot:1.5,t:'体力 半分以下で 攻撃 1.5倍'},
'補修テープの たすき':{k:'hibiki',atk:2,df:4,ghp:14,t:'守ると 体力＋14'},
'つな引きの 軍手':{k:'hibiki',atk:7,df:0,hit:9,t:'ぴったり 攻撃で 余韻＋9'},
'歯車の うでわ':{k:'hibiki',atk:15,df:-4,nuk:1,t:'敵の 守りを ぬく。 守りは 下がる'},
'金の ピック':{k:'hibiki',atk:9,df:5,mag:.7,t:'自分の 魔法の 余韻 3割引き'},
'上等な ねじ油':{k:'shizu',atk:1,df:2,turn:3,t:'毎回 余韻＋3'},
'小さな ルーペ':{k:'shizu',atk:3,df:2,give:1.35,t:'自分が する 回復 1.35倍'},
'小さな 羅針盤':{k:'shizu',atk:4,df:4,mag:.75,t:'自分の 魔法の 余韻 25%引き'},
'新しい ぜんまい':{k:'shizu',atk:4,df:9,reg:.12,t:'毎回 自分の 体力 12%回復'},
'銀の 音叉':{k:'shizu',atk:12,df:4,mood:1.3,t:'子守唄などの なごみ 1.3倍'},
// お守り：店の 物
'小さな 鈴':{o:1,df:1,rad:11,t:'かする 広さが とても ふえる'},
'四つ葉の しおり':{o:1,gold:1.4,t:'もらう 音符玉 1.4倍'},
'消しゴムの かけら':{o:1,df:2,inv:1.5,t:'当たった 後の 無敵 1.5倍'},
'とげの ブローチ':{o:1,atk:11,reg:-.06,t:'毎回 自分の 体力が 6% へる'},
'いかりの ピン':{o:1,df:3,gtp:12,t:'守ると 余韻 さらに＋12'},
'貝がらの 耳かざり':{o:1,df:3,rec:1.5,t:'自分が うける 回復 1.5倍'},
'さかさまの 砂時計':{o:1,atk:2,tpm:1.4,dmg:1.35,t:'余韻 1.4倍。 うける いたみ 1.35倍'},
'はくしゅの 箱':{o:1,df:4,moodA:1.12,t:'みんなの なごみ 1.12倍'},
// お守り：裏ボスの 品
'白い 名札':{o:1,atk:3,df:3,tp0:14,t:'余韻＋14で はじまる'},
'締め切りの 万年筆':{o:1,atk:6,df:2,gz:1.8,rad:4,t:'かすりの 余韻 1.8倍'},
'発表会の リボン':{o:1,atk:3,df:8,fun:1,t:'たおれる 時 1度だけ ふんばる'},
'とまらない 懐中時計':{o:1,atk:6,df:6,turn:7,t:'毎回 余韻＋7'},
'アンコールの 花':{o:1,atk:5,df:7,reg:.07,team:1,t:'毎回 みんなの 体力 7%回復'}};
const s=()=>G.s,wo=k=>[s()?.gear?.[k],s()?.omo?.[k]].filter(Boolean).map(g=>({...SB[g.n],lv:g.lv||0,n:g.n,...(SB[g.n]?{}:g)}));
export const plus=(k,q)=>wo(k).reduce((a,g)=>a+(g[q]||0)+(q==='atk'||q==='df'?g.lv:0),0),mul=(k,q)=>wo(k).reduce((a,g)=>a*(g[q]??1),1),all=(P,q)=>P.reduce((a,k)=>a+plus(k,q),0),allm=(P,q)=>P.reduce((a,k)=>a*mul(k,q),1);
export const teamreg=P=>P.reduce((a,k)=>a+wo(k).reduce((x,g)=>x+(g.team?g.reg:0),0),0),selfreg=k=>wo(k).reduce((x,g)=>x+(g.team?0:g.reg||0),0);
export const isO=n=>!!SB[n]?.o,koka=n=>SB[n]?.t||'';
const sg=(t,v)=>v?`${t}${v>0?'＋':'－'}${Math.abs(v)}`:'';
export const st=(g,k)=>{const b=SB[g.n]||g,l=g.lv||0;return(b[k]||0)+l};
export const suji=g=>[sg('攻撃',st(g,'atk')),sg('守り',st(g,'df'))].filter(Boolean).join('　')||'数字は 上がらない';
export const dare=n=>Object.keys(s().omo||{}).find(k=>s().omo[k]?.n===n);
export function hazusu(n){for(const c of['gear','omo'])for(const k in s()[c]||{})if(s()[c][k]?.n===n){const q={...s()[c]};delete q[k];s()[c]=q}}
// 前の セーブ：裏ボスの 品は「道具」から「お守り」へ、数字は 表へ
export function naosu(q){q.own??={};q.omo??={};q.gear??={};const O=q.own.omo??=[];const fix=g=>({n:g.n,atk:SB[g.n]?.atk||0,df:SB[g.n]?.df||0,...(g.lv?{lv:g.lv}:{})});
  for(const k of['naru','hibiki','shizu']){const g=q.gear[k];if(g&&isO(g.n)){const a={...q.gear};delete a[k];q.gear=a;if(!q.omo[k])q.omo={...q.omo,[k]:fix(g)};if(!O.some(z=>z.n===g.n))O.push(fix(g))}else if(g&&SB[g.n])q.gear={...q.gear,[k]:fix(g)};
    if(q.own[k]){for(const z of q.own[k])if(isO(z.n)&&!O.some(a=>a.n===z.n))O.push(fix(z));q.own[k]=q.own[k].filter(z=>!isO(z.n)).map(z=>SB[z.n]?fix(z):z)}
    if(!q.f.sb1&&!q.gear[k]&&q.own[k]?.length)q.gear={...q.gear,[k]:{...q.own[k][q.own[k].length-1]}}}q.f.sb1=1;return q}
