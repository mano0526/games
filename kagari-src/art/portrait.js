// 顔の絵（えらぶ画面・仲間の印）
import {hero} from './cards.js';import {glowAt} from './fxp.js';import {ell} from './paint.js';
const L={igusa:['#ff8a3a','fight'],shikimi:['#8ad050','smile'],tobari:['#a08af0','smile'],iwane:['#70b0e8','fight']};
export async function jobs(){return Object.keys(L).filter(k=>globalThis.__has?.includes(k)??true).map(id=>({id,out:'u/pt_'+id+'.webp',q:.92}))}
export async function draw(j){const c=new OffscreenCanvas(320,340),g=c.getContext('2d');glowAt(g,160,170,170,L[j.id][0],.5);await hero(g,j.id,150,470,.86,{head:-4,lean:2,g2:null,ua:10,fa:-10,ub:-14,fb:-14},L[j.id][1]);return c}
