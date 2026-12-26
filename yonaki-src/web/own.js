// 自家の 一杯：スープの 素材3つ・たれ・香味油・具・値段を きめる。決まりだけ（画面は hud.js の own）
// うま味は「昆布・野菜・みその うま味」と「肉・魚の うま味」「きのこの うま味」が 出会うと 何倍にも なる（だしの 相乗効果）
// gl グルタミン酸 / no イノシン酸・グアニル酸 / ko こく / ka 香り / c 1杯の 材料代
export const ING={
 tori:{n:'鶏ガラ',gl:1,no:2.6,ko:2,ka:1,c:30},genko:{n:'げんこつ',gl:.8,no:2.4,ko:4,ka:.3,c:42},nibo:{n:'煮干し',gl:.4,no:4,ko:.8,ka:3.2,c:28},kombu:{n:'昆布',gl:5,no:0,ko:.4,ka:.8,c:36},
 katsuo:{n:'かつお節',gl:.4,no:4,ko:0,ka:4,c:40},shii:{n:'干し椎茸',gl:1.8,no:3,ko:.8,ka:3,c:34},yasai:{n:'香味野菜',gl:2.4,no:0,ko:.4,ka:2,c:16},abura:{n:'背脂',gl:0,no:.3,ko:5.5,ka:.6,c:20}};
export const TARE_={shoyu:{n:'醤油',gl:2,ko:.4,ka:1},miso:{n:'味噌',gl:2.6,ko:2.2,ka:1.4},shio:{n:'塩',gl:.8,ko:0,ka:.2}};
export const OIL={none:{n:'なし',ko:0,ka:0,c:0},negi:{n:'ねぎ油',ko:.8,ka:2.2,c:12},ma:{n:'マー油',ko:1.4,ka:3,c:18},ra:{n:'ラー油',ko:.8,ka:2.4,c:14}};
export const NAMES=['路地裏そば','灯りそば','月見坂そば','雨宿りそば','始発そば','看板そば','夜風そば','二番星そば','大将そば','提灯そば'],PRICE=[780,880,980,1180];
export const DEF=()=>({b:['tori','yasai','abura'],t:'shoyu',o:'none',tp:['chashu','negi'],p:880,n:0,bw:1,fame:.35,ok:0});
// 自分の 品は 3つまで。2つめ・3つめは、前の 品が 売れたら お金で ひらく。中身は s.own・s.own2・s.own3（味見の 記録 kn は s.own に まとめる）
export const JK=['jika','jika2','jika3'],isJ=t=>JK.includes(t),of=(s,t)=>s[t==='jika'?'own':t==='jika2'?'own2':'own3'];
export const NEXT=[null,{need:30,p:8000},{need:40,p:16000}];
export const count=s=>JK.filter(t=>of(s,t)).length;
export const first=(s,i)=>{const n=NAMES.findIndex((_,k)=>!JK.some(t=>of(s,t)?.n===k));return {...DEF(),n,b:[['tori','yasai','abura'],['nibo','kombu','yasai'],['genko','shii','abura']][i],t:['shoyu','shio','miso'][i],bw:[1,2,3][i]}};
// 品が ふえると 1つずつの 注文は 少し へる（自分の 品ばかりに ならないように）
export const share=s=>[1,1,.8,.7][count(s)];
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sat=(x,k)=>1-Math.exp(-x*k);
export function taste(o){const L=o.b.map(k=>ING[k]),t=TARE_[o.t],i=OIL[o.o],sum=k=>L.reduce((a,q)=>a+q[k],0);const g=sum('gl')+t.gl,n=sum('no'),ko=sum('ko')+t.ko+i.ko,ka=sum('ka')+t.ka+i.ka;
 const fish=o.b.filter(k=>k==='nibo'||k==='katsuo').length,egu=fish===2&&!o.b.includes('kombu')?.18:0;   // 魚だけを 重ねると えぐみが 出る
 return {um:cl(sat(g*.6+n*.6+g*n*.75,.036)-egu),ka:cl(sat(ka,.17)),ko:cl(sat(ko,.17)),egu,c:Math.round(sum('c')+i.c)}}
// 人ごとの 好きな こってり（0 あっさり〜1 こってり）
export const LIKE={tadokoro:.36,mitsuko:.28,haruka:.44,saeki:.48,rin:.52,mori:.56,kuga:.60,hyo:.58,haya:.36,ooyama:.80,gouda:.76,kenta:.84};
export const fit=(o,who,T=taste(o))=>cl(1.12-Math.abs(T.ko-(LIKE[who]??.5))*1.7);
// 注文の 出やすさ：評判と 値段と 好み
export const pull=(o,who)=>{const T=taste(o);return cl((.35+o.fame*1.9)*(.45+.75*fit(o,who,T))*(1.2-(o.p-780)/400*(.62-.45*o.fame)),.08,2.6)};
// 食べた 人の 点 → 人気
export const learn=(o,s)=>{o.fame+=(cl((s-45)/48)-o.fame)*.045};
// 味見の ひとこと。足りない 所を 1つだけ 教える
export function word(o){const T=taste(o);if(T.egu)return '魚が けんかして えぐい。昆布が ほしい';if(T.um<.45)return '味が うすい。うま味の 種類が ちがう 素材を 合わせてみよう';if(T.ka<.45)return 'うまいが、香りが さびしい';if(T.um>.8&&T.ka>.68)return T.ko>.7?'こってりで 香りも 立つ。若い客が 飛びつく':T.ko<.42?'澄んでいるのに 深い。年かさの客が 喜ぶ':'文句なし。だれにでも すすめられる';return T.ko>.75?'がつんと 来る。もう少し 深みが あれば':T.ko<.35?'さっぱり。もう少し 深みが あれば':'わるくない。素材を 1つ かえて みよう'}
// スープの 色：[吸う光, はね返す光, にごり, 油]
export function look(o){const S={shoyu:[[13,46,130],[.20,.075,.018],.03],miso:[[70,130,300],[.50,.255,.075],.80],shio:[[4,8,24],[.55,.44,.22],.05]}[o.t],h=k=>o.b.includes(k)?1:0;const m=(a,b,k)=>a+(b-a)*k,k=.55*h('genko')+.30*h('abura')+.10*h('tori');const ab=S[0].map((v,i)=>m(v,[90,105,145][i],k*.55)*(1+.35*h('nibo')+.2*h('shii'))),ss=S[1].map((v,i)=>m(v,[.72,.58,.40][i],k*(o.t==='shio'?.8:.5))*(1-.15*h('nibo'))*(o.o==='ma'?[.60,.52,.46]:o.o==='ra'?[1.12,.66,.42]:[1,1,1])[i]);return {ab,ss,cl:cl(m(S[2],.95,k)+.12*h('nibo')),oil:cl(.40+.22*h('abura')+(o.o!=='none'?.18:0)+.08*h('tori')),oc:o.o==='ma'?[.10,.07,.05]:o.o==='ra'?[.95,.16,.03]:[.82,.52,.16]}}
