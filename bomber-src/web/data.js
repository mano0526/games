// 盤の決まりと 表（どの端末でも 同じ）
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
export function rng(seed){let s=seed>>>0||1;return()=>{s+=0x6D2B79F5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
// ============ データ ============
export const W=15,H=13,TICK=20,FUSE=125,FLAME=24,KSTEP=4,SD_STEP=9;
export let ROUND_S=120,SD_S=80,ROUND_TK=ROUND_S*1000/TICK,SD_TK=SD_S*1000/TICK;
export function setTime(min){ROUND_S=(min||2)*60;SD_S=ROUND_S-40;ROUND_TK=ROUND_S*1000/TICK;SD_TK=SD_S*1000/TICK;}
export const T_HARD=1,T_SOFT=2,T_PRESS=3,T_BURN=4;
export const DX=[0,0,1,0,-1],DY=[0,-1,0,1,0];// 1上 2右 3下 4左
export const IT={fire:1,bomb:2,speed:3,kick:4,pierce:5,max:6,glove:7,remote:8,line:9,skull:10,wall:11};
export const IT_NAME={1:'ひのこ（火力＋1）',2:'ボム（ボム＋1）',3:'くつ（はやく）',4:'キック',5:'つらぬきボム',6:'フルパワー',7:'グローブ（もちあげて なげる・パンチ）',8:'リモコン',9:'ラインボム',10:'ドクロ',11:'かべぬけ'};
export const ITBG={1:'#ff9d4a',2:'#5a6cff',3:'#3ec1d3',4:'#7ad04c',5:'#d0457f',6:'#ffcf3a',7:'#f2b84b',8:'#3d8be0',9:'#9a6ae0',10:'#5a5368',11:'#c0603c'};
export const CURSE=['足が おそくなる','足が はやすぎる','ボムが かってに出る','ボムが 置けない','操作が さかさま','火力が 1になる'];
export const CHARS=[{name:'ポンタ',c:'#e0793a'},{name:'ミミ',c:'#ff8fae'},{name:'ケロ',c:'#57c262'},{name:'ペン',c:'#3d4d8c'},{name:'モグ',c:'#8a6fc0'},{name:'コン',c:'#ff9a3c'},{name:'ヒノ',c:'#d8322f'},{name:'ガオ',c:'#2fc4bc'}];
export const PCOL=['#e2483b','#2f7fe0','#2aa55a','#e9a21b','#9b59d0','#6d6d6d'];
export const SPAWN=[[1,1],[13,11],[13,1],[1,11]];
// ステージ：見た目（床・かたいブロック・こわせるブロック）と、配置のちがい
// ステージ：配置のちがいと しかけ。look＝見た目（舞台の絵の番号）
export const STAGES=[
  {name:'はらっぱ',desc:'しかけなし。きほんの 広場',look:1,song:1,dens:.72},
  {name:'まんなか広場',desc:'まんなかが ひらけた 市場',look:2,song:2,dens:.74,open:[5,4,9,8]},
  {name:'ワープ通路',desc:'光の輪で 反対がわへ とぶ',look:3,song:3,dens:.7,warps:[[3,6,11,6],[7,1,7,11]]},
  {name:'ゆきのとりで',desc:'氷の上は すべる',look:4,song:4,dens:.62,walls:[[4,3],[10,3],[4,9],[10,9]],ice:[[3,3,11,9]]},
  {name:'ボムまつり',desc:'さいしょから 火力3・ボム3',look:5,song:5,dens:.5,rich:1},
  {name:'からくり工場',desc:'ベルトコンベアで 流される。ときどき 逆回り',look:6,song:6,dens:.62,belts:1}];
export const ITEM_W=[[IT.fire,30],[IT.bomb,30],[IT.speed,20],[IT.kick,9],[IT.pierce,5],[IT.max,4],[IT.glove,8],[IT.remote,4],[IT.line,5],[IT.skull,5],[IT.wall,4]];
export function spiralCells(){const out=[];let x0=1,y0=1,x1=W-2,y1=H-2;while(x0<=x1&&y0<=y1){for(let x=x0;x<=x1;x++)out.push(y0*W+x);for(let y=y0+1;y<=y1;y++)out.push(y*W+x1);if(y1>y0)for(let x=x1-1;x>=x0;x--)out.push(y1*W+x);if(x1>x0)for(let y=y1-1;y>y0;y--)out.push(y*W+x0);x0++;y0++;x1--;y1--;}return out;}
// まん中 7×5 は 石が ふらない。そこで 決着を つける
export const SPIRAL=spiralCells().filter(c=>{const x=c%W,y=c/W|0;return Math.min(x-1,W-2-x,y-1,H-2-y)<3});
// ベルト：内がわの輪は 時計回り、外の 上下は 横へ
export const BELTS=(()=>{const a=[];for(let x=3;x<11;x++)a.push([x,3,2]);for(let y=3;y<9;y++)a.push([11,y,3]);for(let x=11;x>3;x--)a.push([x,9,4]);for(let y=9;y>3;y--)a.push([3,y,1]);return a})();
export const BELT_TK=26,BELT_REV=800;// コマ数：1マス すすむ／むきが かわる
export const beltDir=(k,t)=>!k?0:Math.floor(Math.max(0,t)/BELT_REV)%2?[0,3,4,1,2][k]:k;
export function buildMap(si,seed){const st=STAGES[si]||STAGES[0];const R=rng(seed);const g=new Uint8Array(W*H),it=new Uint8Array(W*H);const keep=new Uint8Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=y*W+x;if(x===0||y===0||x===W-1||y===H-1||(x%2===0&&y%2===0))g[c]=T_HARD;}
  const ice=new Uint8Array(W*H),belt=new Uint8Array(W*H);if(st.ice)for(const[a,b,c2,e]of st.ice)for(let y=b;y<=e;y++)for(let x=a;x<=c2;x++)ice[y*W+x]=1;
  if(st.belts)for(const[x,y,k]of BELTS)belt[y*W+x]=k;
  if(st.walls)for(const[x,y]of st.walls)g[y*W+x]=T_HARD;
  for(const[sx,sy]of SPAWN){for(const[dx,dy]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]]){const x=sx+dx,y=sy+dy;if(x>0&&y>0&&x<W-1&&y<H-1&&(Math.abs(dx)+Math.abs(dy)<2||R()<.0))keep[y*W+x]=1;}}
  if(st.open){const[a,b,c2,d]=st.open;for(let y=b;y<=d;y++)for(let x=a;x<=c2;x++)keep[y*W+x]=1;}
  if(st.belts)for(const[x,y]of BELTS)if(!g[y*W+x]&&R()<.45)keep[y*W+x]=1;
  if(st.warps)for(const w of st.warps){keep[w[1]*W+w[0]]=1;keep[w[3]*W+w[2]]=1;for(const k of[1,2,3,4]){keep[(w[1]+DY[k])*W+w[0]+DX[k]]=1;keep[(w[3]+DY[k])*W+w[2]+DX[k]]=1;}}
  const tot=ITEM_W.reduce((a,b)=>a+b[1],0);
  for(let c=0;c<W*H;c++){if(g[c]||keep[c])continue;if(R()<st.dens){g[c]=T_SOFT;if(R()<.5){let r=R()*tot;for(const[k,w]of ITEM_W){r-=w;if(r<=0){it[c]=k;break;}}}}else R(),R();}
  // 端末ごとの g と it を同じにするため、乱数の使い方は固定
  for(let c=0;c<W*H;c++)if(g[c]===T_HARD)ice[c]=belt[c]=0;
  return{g,it,ice,belt,warps:st.warps||[]};}