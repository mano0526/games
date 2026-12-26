// 店の きまり：客の数・待つ長さ・泥棒・火事を、店ごとに いつでも（営業の 合間に）変えられる。決まりだけ
// 「やさしい／むずかしい」とは 呼ばない。1つずつ べつに 変えられ、記録や めあては そのまま。s.rl＝{f,p,d,h}、無ければ ぜんぶ ふつう
export const RL={
 f:{n:'お客さんの 数',v:['少ない','少なめ','ふつう','多め'],x:[.5,.75,1,1.3],def:2,d:'少ないほど 1杯ずつ ゆっくり 作れる。売上も そのぶん 少ない。'},
 p:{n:'待ってくれる 長さ',v:['帰らない','長い','ふつう','短い'],x:[1.6,1.4,1,.8],def:2,d:'「帰らない」なら 席に ついた人は 待っていてくれる。でも 待たせると 点は 下がる。'},
 d:{n:'泥棒',v:['来ない','来る'],def:1,d:'夜の 金庫を ねらう。追いはらえば 取られない。'},
 h:{n:'火事',v:['おきない','おきる'],def:1,d:'寸胴や 鍋の 火。消火器で 消せる。'}};
export const get=(s,k)=>{const v=s.rl?.[k];return Number.isInteger(v)&&v>=0&&v<RL[k].v.length?v:RL[k].def};
export const ok=(k,v)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(RL,k)&&Number.isInteger(v)&&v>=0&&v<RL[k].v.length;
export const num=(s,k)=>RL[k].x[get(s,k)];
export const stay=s=>get(s,'p')===0;            // 怒って 帰る 人が いない
export const set=(s,k,v)=>{s.rl={...s.rl,[k]:v}};
export const plain=s=>Object.keys(RL).every(k=>get(s,k)===RL[k].def);
