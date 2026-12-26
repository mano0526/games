/* 試合の ふりかえり：なぜ体力が へったかを「連続技の きっかけ」ごとに 数えて、いちばん痛かった原因を 1つだけ 教える。
   良かった点も 1つだけ。文を ならべても 読まれないので ふやさない。試合の計算には さわらない（見るだけ） */
import*as S from'./sim.js';
export const newReview=me=>({me,mv:{},ms:'',dmg:{},n:{},cur:'',good:{},best:0,bd:0,op:0,seen:0,lv:0,al:0});
const add=(o,k,v=1)=>o[k]=(o[k]||0)+v;
/* 出来事 e（自分が うけた1発目）の 原因 */
function cause(G,e,r){const o=G.f[1-r.me],b=e.base||'';if(e.thr&&!e.sp)return'throw';if(b==='bomb')return'';if(b==='im')return'im';if(r.pc)return'punish';if(e.sa)return'super';if(/^j/.test(b)||r.air)return'jump';const m=S.CH[o.c].mv[b];if(m?.proj)return'shot';if(m?.ct)return'ct';if(r.wk<14&&!e.thr)return'oki';if(m?.gr||e.thr)return'grab';if(m?.lv==='l'&&r.gs)return'low';if(m?.lv==='o'&&r.gc)return'over';return'mid'}
export function see(r,G,a){const p=G.f[r.me],o=G.f[1-r.me],bw=p.f>0?S.L:S.R;
  for(const e of G.ev){
    if(e.k==='hit'&&e.i===r.me){if(e.cmb<=1||!r.cur){r.pc=!!e.pc&&r.big;r.cur=cause(G,e,r)||'mid';add(r.n,r.cur);r.ms=e.thr&&!e.sp?'th':(e.base||'').replace(/_.*/,'')}add(r.dmg,r.cur,e.dmg);add(r.mv[r.cur]||={},r.ms,e.dmg)}
    else if(e.k==='hit'&&e.i===1-r.me){if(e.cmb<=1){r.bd=0;if(e.pc&&r.op)add(r.good,'punish');if(r.oair&&/^d/.test(e.base||'')&&e.sp)add(r.good,'aa');if(e.thr&&!e.sp)add(r.good,'throw');if(e.base==='im')add(r.good,'im')}r.bd+=e.dmg;if(e.cmb>1&&!e.cs)r.best=Math.max(r.best,r.bd);if(e.sa)add(r.good,'sa')}
    else if(e.k==='tech'&&r.was==='thrown')add(r.good,'tech');
    else if(e.k==='parry'&&e.i===r.me&&e.just)add(r.good,'just');
    else if(e.k==='burn'&&e.i===r.me)add(r.n,'burn');
    else if(e.k==='ko'&&e.perfect&&e.w===r.me)add(r.good,'perfect')}
  if(p.st!=='hit'&&p.st!=='fly'&&p.st!=='flip'&&p.st!=='down'&&p.st!=='thrown'&&p.st!=='splat'&&p.st!=='crumple'&&p.st!=='break')r.cur='';
  // つぎのコマの ための おぼえ書き：大技を ふせがれた後か・ガードの向き・相手が空中か
  const m=p.st==='atk'?S.CH[p.c].mv[p.mv]:null,om=o.st==='atk'?S.CH[o.c].mv[o.mv]:null;r.big=!!m&&(m.sp||m.dmg>=700||p.mv==='im');r.gs=!!(a&bw)&&!(a&S.D);r.gc=!!(a&bw)&&!!(a&S.D);r.air=o.st==='jump'||!!om?.air;r.oair=o.y>200&&(o.st==='jump'||!!om?.air);r.op=!!om&&(om.sp||om.dmg>=700);r.was=p.st;r.wk=p.st==='up'||p.st==='down'?0:(r.wk??99)+1;r.sg=G.sg[r.me]}
/* 直す点：痛かった順。d＝入門道場の 課題の番号 */
const FIX={
 jump:['とびこみ','とんできたら 上への必殺技で おとす',7],throw:['投げ','つかまれた瞬間に 投げボタンで ふりほどく',14],low:['足もとへの攻撃','← ではなく ↙ を おして しゃがみガード',3],
 over:['中段','しゃがみガードは くずされる。大きく ふりかぶったら 立ってガード',2],im:['インパクト','光って 突っこんできたら こちらも インパクトで かえす',10],
 punish:['大技の スキ','ふせがれると 反撃される。強い技は 当たる時だけ ふろう',11],shot:['飛び道具','前へ とびこすか パリィで 受け流す',8],
 ct:['当て身','手を開いて待つ構えには なぐらず 投げか 足ばらい',17],oki:['起き上がり','たおれている間から ↙ を おしておく',16],
 super:['超必殺技','相手の ゲージが たまったら むやみに 技を出さず ガード',2],grab:['つかみ技','ガードできない。近づかれたら とぶか 後ろステップ',4],mid:['なぐり合い','相手が出している時は ← で ガード。終わりぎわに 反撃',15]};
const GOOD=[['perfect',1,n=>'無傷で 勝った ラウンドがある'],['just',1,n=>`ジャストパリィ ${n}回`],['aa',2,n=>`とびこみを ${n}回 おとした`],['tech',1,n=>`投げを ${n}回 ふりほどいた`],['punish',2,n=>`相手の スキに ${n}回 反撃した`],['sa',1,n=>'超必殺技を しっかり 当てた'],['im',1,n=>`インパクトを ${n}回 当てた`],['throw',2,n=>`投げで ${n}回 くずした`]];
export function verdict(r){let g='';for(const[k,n,f]of GOOD)if((r.good[k]||0)>=n){g=f(r.good[k]);break}if(!g&&r.best>=1500)g=`いちばん大きい 連続技 ${r.best.toLocaleString()}ダメージ`;
  let k='',tot=0;for(const q in r.dmg){tot+=r.dmg[q];if(q!=='mid'&&(!k||r.dmg[q]>r.dmg[k]))k=q}if(k&&r.dmg[k]<tot*.18)k='';   // どれも 小さければ なぐり合いで へっている
  let fix=null;if(tot>=2500){k=k||'mid';fix={k,n:r.n[k],d:r.dmg[k],per:Math.round(r.dmg[k]/tot*100),mv:Object.entries(r.mv[k]||{}).sort((a,b)=>b[1]-a[1])[0]?.[0]||'',name:FIX[k][0],how:FIX[k][1],go:FIX[k][2]}}
  else if(r.n.burn>=2)fix={k:'burn',n:r.n.burn,d:0,per:0,name:'息切れ',how:'気力ゲージが 0になると ピンチ。強化技と ラッシュを 使いすぎない',go:13};
  if(!g&&tot<2500)g='ほとんど 体力を へらされなかった';return{good:g,fix}}
