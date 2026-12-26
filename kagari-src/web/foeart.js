import {FOES as a} from '../art/foes1.js';import {FOES as b} from '../art/foes1b.js';
export const FOES={...a,...b};
const Z={susu:.62,koke:.62,cho:.62,jou:.60,rou:.52,hebi:.60,kan:.56,gar:.56,shoku:.60,gousa:.66};for(const k in Z)FOES[k].z=Z[k];Object.assign(FOES.cho,{h:700,fly:1});
