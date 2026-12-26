// 称号と 闘士ごとの記録。人が 1人だけ 参加した試合・試練・組手で 数える（localStorage gk_feat）
// k 印／n 名／d どうすれば／t(b) その記録で 達成か（数で 見せる物は [今,目標]）
export const FEATS=[
 ['ko1','はじめの ひと押し','相手を 1回 場外へ',b=>[b.ko,1]],['ko50','崖の あるじ','合わせて 50回 場外へ',b=>[b.ko,50]],['ko300','落とし尽くし','合わせて 300回 場外へ',b=>[b.ko,300]],
 ['edge20','紙一重','崖ぎわの力で 20回 場外へ',b=>[b.edge,20]],['par10','見切り上手','見切りを 10回',b=>[b.parry,10]],['uk10','七転び八起き','受け身を 10回',b=>[b.uke||0,10]],['ev20','風のように','攻撃を 20回 かわす',b=>[b.evade,20]],
 ['cb5','つなぎの心得','5連を 決める',b=>[b.best,5]],['cb7','止まらない','7連を 決める',b=>[b.best,7]],['thr30','投げの達人','30回 投げる',b=>[b.thr,30]],
 ['sup10','覚悟の一撃','奥義で 10回 場外へ',b=>[b.sup,10]],['bell10','鐘つき','大鐘を 10回 鳴らす',b=>[b.bell,10]],['taunt10','余裕の笑み','挑発を 10回 やりきる',b=>[b.taunt,10]],
 ['clean','無傷の勝利','1回も 落とされずに 勝つ',b=>[b.clean,1]],['all5','全員の つかい手','10人 全員で 勝つ',b=>[Object.values(b.f).filter(q=>q.w>0).length,10]],['win30','歴戦','30勝',b=>[Object.values(b.f).reduce((s,q)=>s+q.w,0),30]],
 ['ladder','のぼりつめた者','勝ち抜きで 6連勝',b=>[b.arc,6]],
 ['co1','火しずめ','主退治で 炉の主を しずめる',b=>[b.co?1:0,1]],['co5','炉を 消した者','つよさ ★5の 主を しずめる',b=>[b.co,5]],
 ['far1','沖の あわ','沖とばしで 200m',b=>[Math.floor(b.far),200]],['far2','水平線','沖とばしで 700m',b=>[Math.floor(b.far),700]]];
export const blank=()=>({ko:0,edge:0,parry:0,evade:0,best:0,thr:0,sup:0,bell:0,taunt:0,clean:0,arc:0,co:0,far:0,f:{},got:{}});
export class Feats{
 constructor(b){this.b=Object.assign(blank(),b||{});this.last={};}
 ev(e,M,me){const b=this.b;if(e.k==='hit'&&e.f===me){this.last[e.o]={edge:e.edge,id:e.id};if(e.cn>b.best)b.best=e.cn;}
  else if(e.k==='ko'&&e.by===me&&e.f!==me){b.ko++;const q=this.last[e.f];if(q){if(q.edge>.25)b.edge++;if(q.id==='X')b.sup++;}const F=this.f(M.f[me].key);F.k++;}
  else if(e.k==='parry'&&e.f===me)b.parry++;else if(e.k==='uke'&&e.f===me)b.uke=(b.uke||0)+1;else if(e.k==='evade'&&e.f===me)b.evade++;else if(e.k==='swing'&&e.f===me&&/^t[fbud]$/.test(e.m))b.thr++;else if(e.k==='bell'&&e.f===me)b.bell++;else if(e.k==='taunt'&&e.f===me&&e.ok)b.taunt++;else return[];return this.check();}
 f(k){return this.b.f[k]||(this.b.f[k]={p:0,w:0,k:0});}
 end(M,me,arc){const p=M.f[me],L=p.sq||[p.key];/* 三人衆は 3人とも 数える */for(const k of L)this.f(k).p++;const w=M.f.find(f=>f.rank===1),win=w&&(w===p||M.opt.team&&w.team===p.team);if(win){for(const k of L)this.f(k).w++;if(!p.falls)this.b.clean++;}if(arc>this.b.arc)this.b.arc=arc;return this.check();}
 check(){const L=[];for(const [k,n,d,t] of FEATS)if(!this.b.got[k]){const [a,z]=t(this.b);if(a>=z){this.b.got[k]=1;L.push(n);}}return L;}
}
