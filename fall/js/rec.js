// 記録と 段位（この端末だけに 保存）
(function(root){'use strict';
const KEY='fb_rec';let D={n:0,w:0,l:0,d:0,st:0,bst:0,ch:0,cb:0,rp:0,top:0,by:{},md:{},cw:{},sc:0,ti:[],off:0};try{Object.assign(D,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D));}catch(e){}};
const KAN=['十','九','八','七','六','五','四','三','二','一'],DAN=['初段','二段','三段','四段','五段','六段','七段','八段','九段','十段'];
const TIER=[];for(let i=0;i<10;i++)TIER.push([i*50,KAN[i]+'級','#8fb8d8']);for(let i=0;i<10;i++)TIER.push([500+i*100,DAN[i],i<5?'#f0b84a':'#f0705a']);TIER.push([1500,'名人','#c07aff']);
function rank(rp){let i=0;while(i<TIER.length-1&&rp>=TIER[i+1][0])i++;const a=TIER[i][0],b=TIER[i+1]?TIER[i+1][0]:null;return{i,n:TIER[i][1],c:TIER[i][2],next:b?TIER[i+1][1]:null,left:b?b-rp:0,k:b?(rp-a)/(b-a):1,floor:a};}
// 相手ごとの 上がり方。COMだけでは 上がれる段に かぎりがある
const G={0:[8,3,200],1:[16,6,500],2:[28,8,1000],net:[26,10,99999]};
const TITLES=[['first','はじめの一勝','1回 勝つ',d=>d.w>=1],['ch4','れんさ名人のたまご','4連鎖を 決める',d=>d.ch>=4],['ch6','れんさ職人','6連鎖を 決める',d=>d.ch>=6],['ch8','れんさの神さま','8連鎖を 決める',d=>d.ch>=8],['cb6','コンボ走者','6コンボを つなぐ',d=>d.cb>=6],['st3','絶好調','3連勝',d=>d.bst>=3],['st7','止まらない','7連勝',d=>d.bst>=7],['hard','つよい相手に 勝った','COM「強い」に 勝つ',d=>(d.by[2]||[0])[0]>=1],['off','返し上手','こうげきを 合計300 返す',d=>d.off>=300],['modes','なんでも屋','4つの あそび方 全部で 勝つ',d=>['vs','swap','item','score'].every(m=>(d.md[m]||[0])[0]>=1)],['both','二刀流','まると ブロックの 両方で 勝つ',d=>(d.cw.p||0)>0&&(d.cw.t||0)>0],['od10','お題の 生徒','お題を 10問 とく',d=>(d.od||0)>=10],['od20','お題の 先生','お題を 20問 とく',d=>(d.od||0)>=20],['od25','階段の 達人','階段づみまで ぜんぶ とく',d=>(d.od||0)>=25],['td10','すきまの 目','ブロックの お題を 10問 とく',d=>(d.odt||0)>=10],['td20','Tスピン名人','ブロックの お題を ぜんぶ とく',d=>(d.odt||0)>=20],['tb5','道場めぐり','10番勝負で 5ひきに 勝つ',d=>(d.tb||0)>=5],['tb10','10番 勝ちぬき','10番勝負を ぜんぶ 勝つ',d=>(d.tb||0)>=10],['tbs','ひとりで 立つ','10番勝負を ぜんぶ 自力で 勝つ',d=>(d.tbs||0)>=10],['fifty','常連さん','50試合 あそぶ',d=>d.n>=50]];
const tit=news=>{for(const[k,n,,f]of TITLES)if(!D.ti.includes(k)&&f(D)){D.ti.push(k);news.push('称号「'+n+'」');}return news;};
// 10番勝負：段位と 連勝は うごかさない
function tabi(r){D.n++;D[r.w?'w':'l']++;D.tb=Math.max(D.tb||0,r.n);D.tbs=Math.max(D.tbs||0,r.self);if(r.chain>D.ch)D.ch=r.chain;if(r.combo>D.cb)D.cb=r.combo;const o=tit([]);save();return o;}
function odai(n,md){const k=md==='t'?'odt':'od';D[k]=Math.max(D[k]||0,n);const r=tit([]);save();return r;}
// r={win:1勝ち 0負け -1分け, foe:0|1|2|'net', mode, md, chain, combo, off, score}
function add(r){const b=rank(D.rp),o={before:D.rp,rb:b,news:[]};D.n++;const g=G[r.foe]||G[1];
  // ハンデありの 試合：勝ち負けの 数と 最大連鎖は のこし、段位・連勝・「強いに 勝った」は うごかさない
  if(r.hc){D[r.win===1?'w':r.win===0?'l':'d']++;o.hc=1;if(r.chain>D.ch)D.ch=r.chain;if(r.combo>D.cb)D.cb=r.combo;o.after=D.rp;o.ra=b;o.up=false;tit(o.news);save();return o;}
  if(r.win===1){D.w++;D.st++;if(D.st>D.bst){D.bst=D.st;if(D.st>1)o.news.push('連勝の 新記録 '+D.st);}const up=Math.max(D.rp>=g[2]?0:g[0]+Math.min(10,Math.max(0,D.st-1)*2),0);D.rp=Math.max(D.rp,Math.min(g[2],D.rp+up));o.capped=up===0||D.rp===g[2];(D.cw[r.md]=(D.cw[r.md]||0)+1);}
  else if(r.win===0){D.l++;D.st=0;D.rp=Math.max(b.floor,D.rp-g[1]);}else D.d++;
  const y=D.by[r.foe]=D.by[r.foe]||[0,0],m=D.md[r.mode]=D.md[r.mode]||[0,0];if(r.win===1){y[0]++;m[0]++;}else if(r.win===0){y[1]++;m[1]++;}
  if(r.chain>D.ch){D.ch=r.chain;if(r.chain>1)o.news.push('最大連鎖の 新記録 '+r.chain);}if(r.combo>D.cb){D.cb=r.combo;if(r.combo>1)o.news.push('コンボの 新記録 '+r.combo);}if(r.score>D.sc){D.sc=r.score;o.news.push('スコアの 新記録 '+r.score.toLocaleString());}D.off+=r.off||0;D.top=Math.max(D.top,D.rp);
  tit(o.news);
  o.after=D.rp;o.ra=rank(D.rp);o.up=o.ra.i>b.i;save();return o;}
root.REC={get d(){return D;},rank,add,odai,tabi,TITLES,TIER};
})(window);
