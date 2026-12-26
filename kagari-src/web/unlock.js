// 塔を登るほど 増える：点がたまると 次のたばが開く。強さそのものは 変わらない（えらべる物が ふえるだけ）
import {C} from './cards.js';import {R} from './relics.js';import {PROF,saveProf} from './save.js';
export const PACK=[
 {n:'火消しの新しい技',c:['ig_mikezuri','ig_haikagura','ig_taema']},{n:'塔の落とし物',r:['hotaru','nata','kagemusha']},
 {n:'薬師の新しい技',c:['sk_u1','sk_u2','sk_u3']},{n:'札使いの新しい技',c:['tb_u1','tb_u2','tb_u3']},
 {n:'門番の新しい技',c:['iw_u1','iw_u2','iw_u3']},{n:'古い祠の供え物',r:['nuno','kanzashi','kozuchi']},
 {n:'旅人の札',c:['mu_u1','mu_u2','mu_u3']},{n:'火消しの奥の手',c:['ig_hakunetsu','ig_oomatoi','ig_sougakari']},
 {n:'薬師の奥の手',c:['sk_u4','sk_u5','sk_u6']},{n:'札使いの奥の手',c:['tb_u4','tb_u5','tb_u6']},{n:'門番の奥の手',c:['iw_u4','iw_u5','iw_u6']},{n:'主の宝',r:['jaku','tensei','nami']},
];
export const NEED=i=>120+i*45;
export const locked=()=>PACK.slice(PROF.un).flatMap(p=>[...(p.c||[]),...(p.r||[])]);
export const points=S=>{const f=S.floor*6+S.stat.elite*18+S.stat.boss*60+(S.ph==='win'?120:0);return Math.round(f*(1+.08*S.asc))};
export function gain(n){const out=[];PROF.pt+=n;while(PROF.un<PACK.length&&PROF.pt>=NEED(PROF.un)){PROF.pt-=NEED(PROF.un);out.push(PACK[PROF.un]);PROF.un++}saveProf();return out}
export const has=p=>[...(p.c||[]).filter(x=>C[x]),...(p.r||[]).filter(x=>R[x])];
