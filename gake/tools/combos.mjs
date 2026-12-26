// コンボ練習の 課題と お手本を作る：node gake/tools/combos.mjs（技の数字を変えたら 必ず 作り直す。つながらなくなった課題は NG と出る）
import {find} from './combo_find.mjs';import {zip} from '../js/train.js';import {Match,NOIN} from '../js/sim.js';import fs from 'fs';
const W={
 kurogane:[['よわ2連',0,'n1 n2'],['打ち上げ 突進',0,'u F'],['打ち上げ 火柱',0,'u Up'],['空中で はさむ',50,'u na F'],['空へ 運ぶ',50,'u ua Up']],
 shigure:[['よわ3連',0,'n1 n2 n3'],['突きから 走りぬけ',0,'s F'],['3連から 燕',0,'n1 n2 n3 Up'],['空中から 居合',50,'u na N'],['3連 空中 走りぬけ',50,'n1 n2 n3 fa F']],
 hibana:[['よわ3連',0,'n1 n2 n3'],['3連から 尺玉',0,'n1 n2 n3 F'],['打ち上げ 煙玉',50,'u na B'],['上へ 撃って 尺玉',50,'u ua F'],['火花の 5連',0,'n1 n2 n3 na B']],
 nagi:[['3連から 飛び蹴り',0,'n1 n2 n3 F'],['横蹴りから 落とし鷹',0,'s na B'],['足ばらいから 鷹',0,'dn B s'],['鷹で 2回 落とす',0,'dn B s B u F'],['空で 回って 鷹',30,'s na B u ba F']],
 misaki:[['よわ3連',0,'n1 n2 n3'],['打ち上げて 銛うち',0,'u N Up'],['引きよせて 棹とび',0,'u N n1 F'],['足もとから 引きよせ',50,'dn N n1 n2 F'],['3連から 引きよせ',50,'n1 n2 n3 N u Up']],
 amane:[['3連から 車傘',0,'n1 n2 n3 F'],['突きから 雨はなち',0,'s N'],['空で 回して 車傘',30,'n1 n2 n3 na F'],['傘の先で 3回 はねる',50,'dn da da da'],['足もとから 回して 車傘',50,'dn na F']],
 iwao:[['突っ張り 3連',0,'n1 n2 n3'],['猫だまし から 張り手',0,'N s'],['3連から 猫だまし',0,'n1 n2 n3 N'],['持ち上げて 天つき',0,'u N u na Up'],['持ち上げ 尻もち 猫だまし',50,'u da na N s']],
 tsuzumi:[['3連打ち',0,'n1 n2 n3'],['3連から 獅子がみ',0,'n1 n2 n3 F'],['打ち上げて 打ち鳴らし',0,'u na N'],['3連から 追って 舞い',0,'n1 n2 n3 da Up'],['足もとから 空へ 獅子がみ',50,'dn da u fa F']],
 yosuga:[['3連',0,'n1 n2 n3'],['3連から 鎖すべり',0,'n1 n2 n3 F'],['つないで 引いて 3連',0,'s N N2 n1 n2 n3'],['打ち上げて つなぐ',0,'u N u na N2'],['引いて 足もとから',50,'N s N2 dn F']],
 touma:[['3連',0,'n1 n2 n3'],['3連から かがり突き',0,'n1 n2 n3 F'],['打ち上げて かがり突き',0,'u F'],['3連から のぼり灯',0,'n1 n2 Up'],['足もとから 空へ',50,'dn da u fa F']]};
const only=process.argv[2];const f=new URL('../js/combos.js',import.meta.url).pathname;let old={};try{old=(await import(f)).COMBOS;}catch(e){}
const out={};for(const k in W){if(only&&k!==only){if(old[k])out[k]=old[k];continue;}if(!W[k].length)continue;out[k]=[];const C={};for(const [n,h,q] of W[k]){const s=q.split(' ');const L=C[h]||(C[h]=find(k,h,6,60));const v=L.filter(v=>v.n.join()===s.join()).sort((a,b)=>a.inp.length-b.inp.length)[0];if(!v){console.log('NG',k,n,q);continue;}
  const M=new Match([{key:k},{key:'shigure'}],{train:true,seed:1,stage:2});const a=M.f[0],e=M.f[1];a.x=-1;e.x=.2;a.dir=1;e.dir=-1;e.hibi=h;let ok=0;for(let t=0;t<v.inp.length+20;t++){M.step([v.inp[t]||NOIN,NOIN]);if(e.cl.join()===s.join())ok=1;}console.log(ok?'OK':'NG',k,n,q,v.d.toFixed(0)+'%');if(ok)out[k].push({n,h,q:s,d:Math.round(v.d),i:zip(v.inp)});}}
fs.writeFileSync(f,'// 自動で作った物（gake/tools/combos.mjs）。n 名前・h はじめの ひび・q 技の順・d ひびの合計・i お手本の入力\nexport const COMBOS='+JSON.stringify(out).replace(/\},\{/g,'},\n {')+';\n');
