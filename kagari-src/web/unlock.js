// 塔を登るほど 増える：点がたまると 次のたばが開く。強さそのものは 変わらない（えらべる物が ふえるだけ）
import {C} from './cards.js';import {R} from './relics.js';import {PROF,saveProf} from './save.js';
export const PACK=[
 {n:'火消しの新しい技',c:['ig_mikezuri','ig_haikagura','ig_taema']},{n:'塔の落とし物',r:['hotaru','nata','kagemusha']},
 {n:'薬師の新しい技',c:['sk_yaiba','sk_haya','sk_koromo']},{n:'札使いの新しい技',c:['tb_ato','tb_soko','tb_sute']},
 {n:'門番の新しい技',c:['iw_ten','iw_hane','iw_fudou']},{n:'古い祠の供え物',r:['nuno','kanzashi','kozuchi']},
 {n:'旅人の札',c:['mu_kane','mu_akari','mu_tama']},{n:'火消しの奥の手',c:['ig_hakunetsu','ig_oomatoi','ig_sougakari']},
 {n:'薬師の奥の手',c:['sk_kiss','sk_gokui','sk_yume']},{n:'札使いの奥の手',c:['tb_dairen','tb_utsushi','tb_toko']},{n:'門番の奥の手',c:['iw_furaku','iw_ikari','iw_inga']},{n:'主の宝',r:['jaku','tensei','nami']},
];
export const NEED=i=>120+i*45;
export const locked=()=>PACK.slice(PROF.un).flatMap(p=>[...(p.c||[]),...(p.r||[])]);
export const points=S=>{const f=S.floor*6+S.stat.elite*18+S.stat.boss*60+(S.ph==='win'?120:0);return Math.round(f*(1+.08*S.asc))};
export function gain(n){const out=[];PROF.pt+=n;while(PROF.un<PACK.length&&PROF.pt>=NEED(PROF.un)){PROF.pt-=NEED(PROF.un);out.push(PACK[PROF.un]);PROF.un++}saveProf();return out}
export const has=p=>[...(p.c||[]).filter(x=>C[x]),...(p.r||[]).filter(x=>R[x])];
