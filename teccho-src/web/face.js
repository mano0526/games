// 人の 顔：3Dの 体から 撮った 写真（tripo/portrait.py → teccho/h/名前_f.webp）。前の 2Dの 絵は ユーザーの 指示で やめた（もどさない）
import {HERO} from './hero.js';import {MV_} from './model.js';
const src=i=>`teccho/h/${(HERO[i]||HERO[0]).k}_f.webp${MV_}`;
export const faceLoad=()=>HERO.map((_,i)=>{const m=new Image();m.src=src(i);return m});   // 先に 読む（試合の 途中で 白く ならない）
// i＝人の番号、ex＝ようす（l たおれた・p いたい。色で 見せる）、o.v＝見せる 範囲（写真は 400×400）
export const face=(i,ex='n',o={})=>`<svg class="fc_ x-${ex}" viewBox="${o.v||'40 20 320 320'}" preserveAspectRatio="xMidYMid slice"><image href="${src(i)}" width="400" height="400"/></svg>`;
