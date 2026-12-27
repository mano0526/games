// 記録と 段位（この端末だけに 残る）
const K='bb_rec';export const RANKS=[['火花見習い',0],['導火線',60],['火薬番',150],['花火師',280],['爆師',450],['大爆師',660],['名人',920],['爆炎王',1250]];
const D={g:0,w:0,st:0,bst:0,k:0,rp:0,ch:{},on:[0,0],lv:[[0,0],[0,0],[0,0]]};
export const REC=Object.assign(JSON.parse(JSON.stringify(D)),(()=>{try{const v=JSON.parse(localStorage.getItem(K)||'{}');for(const k of['g','w','st','bst','k','rp'])if(!Number.isFinite(v[k]))delete v[k];return v}catch(e){return{}}})());
export const rankOf=p=>{let i=0;while(i<RANKS.length-1&&p>=RANKS[i+1][1])i++;return i};
// 1試合：win 勝ったか, kind 0〜2 COMの強さ | 3 オンライン, n 人数, kills, ch キャラ。COMの 強さごとに 上がる 上限が ある
export function record(o){const r0=REC.rp,k0=rankOf(r0);REC.g++;REC.k+=o.kills||0;const c=REC.ch[o.ch]||(REC.ch[o.ch]=[0,0]);c[0]++;if(o.kind<3)REC.lv[o.kind][0]++;else REC.on[0]++;
  let d;if(o.win){REC.w++;c[1]++;if(o.kind<3)REC.lv[o.kind][1]++;else REC.on[1]++;REC.st++;REC.bst=Math.max(REC.bst,REC.st);d=[12,20,30,34][o.kind]+(o.n-2)*4+Math.min(10,(REC.st-1)*3);const cap=[150,450,1e9,1e9][o.kind];if(REC.rp+d>cap)d=Math.max(REC.rp<cap?cap-REC.rp:2,0)}
  else{REC.st=0;d=-Math.min(REC.rp,[8,10,8,12][o.kind]);const fl=RANKS[k0][1];if(REC.rp+d<fl&&k0<3)d=fl-REC.rp}
  REC.rp+=d;try{localStorage.setItem(K,JSON.stringify(REC))}catch(e){}return{d,from:r0,to:REC.rp,k0,k1:rankOf(REC.rp),st:REC.st}}
