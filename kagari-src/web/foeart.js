import {FOES as a} from '../art/foes1.js';import {FOES as b} from '../art/foes1b.js';
import {FOES as c} from '../art/foes2.js';import {FOES as d} from '../art/foes2b.js';import {FOES as e} from '../art/foes3.js';import {FOES as f} from '../art/foes3b.js';import {FOES as h} from '../art/foes4.js';
import {FOES as n} from '../art/foesn.js';
export const FOES={...a,...b,...c,...d,...e,...f,...h,...n};
const Z={susu:.62,koke:.62,cho:.62,jou:.60,rou:.52,hebi:.60,kan:.56,gar:.56,shoku:.60,gousa:.66,shimi:.60,sumi:.58,hon:.62,shisho:.54,tako:.60,fude:.56,maki:.60,suzuri:.60,kagami:.56,nagare:.64,fuku:.60,kane:.58,ga:.60,kage:.54,usagi:.58,haguma:.62,tengu:.56,shiro:.58,kuro:.58,kihei:.54,oboro:.68,bonbori:.59,tsuzuri:.66,hinata:.60,tsukuyo:.60};for(const k in Z)FOES[k].z=Z[k];Object.assign(FOES.cho,{h:700,fly:1});
