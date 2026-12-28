// コンボ練習の 課題と お手本を作る：node gake/tools/combos.mjs（技の数字を変えたら 必ず 作り直す。つながらなくなった課題は NG と出る）
import {find} from './combo_find.mjs';import {zip} from '../js/train.js';import {Match,NOIN} from '../js/sim.js';import fs from 'fs';
const W={
 kurogane:[['よわ2連',0,'n1 n2'],['打ち上げ 突進',0,'u F'],['打ち上げ 火柱',0,'u Up'],['空中で たたき落とす',50,'u fa F'],['空へ 運ぶ',50,'u ua Up']],
 shigure:[['よわ3連',0,'n1 n2 n3'],['突きから 走りぬけ',0,'s F'],['3連から 燕',0,'n1 n2 n3 Up'],['足もとから 走りぬけ',50,'dn na F'],['3連 抜き打ち 走りぬけ',50,'n1 n2 n3 na F']],
 hibana:[['よわ3連',0,'n1 n2 n3'],['足もとから 煙玉',0,'dn B'],['打ち上げ 尺玉',50,'u na F'],['3連から 火矢',0,'n1 n2 n3 N'],['火の輪から 打ちあげ',50,'dn na Up']],
 nagi:[['よわ5連',0,'n1 n2 n4 n5 n3'],['横蹴り 2段から 飛び蹴り',0,'s s2 F'],['2段蹴りから 急降下',0,'s s2 da fa F'],['急降下で はねる',50,'dn da ba F'],['とび上がって 鷹から 横蹴り',0,'u B s na Up']],
 misaki:[['よわ3連',0,'n1 n2 n3'],['3連から 棹とび',0,'n1 n2 n3 F'],['引きよせて 打ち上げ',50,'n1 n2 n3 N u ua Up'],['引きよせて 空中2連',50,'n1 n2 n3 N na na'],['3連から 引きよせ',50,'n1 n2 n3 N u Up']],
 amane:[['3連から 車傘',0,'n1 n2 n3 F'],['突きから 雨はなち',0,'s N'],['風車から 車傘',0,'s F'],['傘の先で 3回 はねる',50,'dn da da da'],['水ぐるまから 車傘',0,'dn F']],
 iwao:[['突っ張り 3連',0,'n1 n2 n3'],['張り手から 猫だまし 3連',0,'s N n1 n2 n3'],['3連から 猫だまし',0,'n1 n2 n3 N'],['持ち上げて 天つき',0,'u N u Up'],['腹うけから 猫だまし',0,'u na N n1 n2 n3 N']],
 tsuzumi:[['4連打ち',0,'n1 n2 n4 n3'],['4連から 獅子がみ',0,'n1 n2 n4 n3 F'],['打ち上げて 打ち鳴らし',0,'u na N'],['打ち上げて たたき落とす',50,'u fa F'],['足もとから 空へ 獅子がみ',50,'dn da u fa F']],
 yosuga:[['3連',0,'n1 n2 n3'],['3連から 鎖すべり',0,'n1 n2 n3 F'],['つないで 引いて 空へ',50,'N n1 n2 n3 N2 u na F'],['引いて 断ち切る',50,'N n1 n2 n3 N2 u B2'],['引いて 足がらめ',0,'n1 n2 n3 N N2 dn Up']],
 touma:[['3連',0,'n1 n2 n3'],['3連から かがり突き',0,'n1 n2 n3 F'],['打ち上げて かがり突き',0,'u F'],['足もとから のぼり灯',50,'dn da u ua Up'],['足もとから 空へ',50,'dn da u fa F']]};
const only=process.argv[2];const f=new URL('../js/combos.js',import.meta.url).pathname;let old={};try{old=(await import(f)).COMBOS;}catch(e){}
const out={};for(const k in W){if(only&&k!==only){if(old[k])out[k]=old[k];continue;}if(!W[k].length)continue;out[k]=[];const C={};for(const [n,h,q] of W[k]){const s=q.split(' ');const L=C[h]||(C[h]=find(k,h,8,999,0,'shigure',W[k].filter(w=>w[1]===h).map(w=>w[2].split(' '))));const v=L.filter(v=>v.n.join()===s.join()).sort((a,b)=>a.inp.length-b.inp.length)[0];if(!v){console.log('NG',k,n,q);continue;}
  const M=new Match([{key:k},{key:'shigure'}],{train:true,seed:1,stage:2});const a=M.f[0],e=M.f[1];a.x=-1;e.x=.2;a.dir=1;e.dir=-1;e.hibi=h;let ok=0;for(let t=0;t<v.inp.length+20;t++){M.step([v.inp[t]||NOIN,NOIN]);if(e.cl.join()===s.join())ok=1;}console.log(ok?'OK':'NG',k,n,q,v.d.toFixed(0)+'%');if(ok)out[k].push({n,h,q:s,d:Math.round(v.d),i:zip(v.inp)});}}
fs.writeFileSync(f,'// 自動で作った物（gake/tools/combos.mjs）。n 名前・h はじめの ひび・q 技の順・d ひびの合計・i お手本の入力\nexport const COMBOS='+JSON.stringify(out).replace(/\},\{/g,'},\n {')+';\n');
