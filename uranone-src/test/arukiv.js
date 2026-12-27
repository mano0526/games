// 主人公の 歩く姿と 会話の 顔（GPTの 絵）を 実際の 画面で：歩きの コマ・向き・町の人との ならび・会話の 顔の 場所・持ち物の 画面
module.exports=async({U,shot})=>{
 const go=(id,x,y,d,ch,P,F)=>U(async([id,x,y,d,ch,P,F])=>{const{G,WO,FL}=__u;G.modal=null;G.s=FL.fresh();Object.assign(G.s.f,F||{});G.s.ch=ch;G.s.party=P;await WO.enter(id,x,y,d,{});G.fade=0;G.lock=1;await T.raw(.4)},[id,x,y,d,ch,P,F]);
 const say=(w,e,s,n)=>U(async([w,e,s,n])=>{__u.UI.say(w,e,s);await T.raw(n)},[w,e,s,n]),off=()=>U(async()=>{for(let i=0;i<4;i++){__u.K.press('a');await T.raw(.12)}});
 const P3=['naru','hibiki','shizu'],V={c1:1,back:1,c2:1};
 await go('market',300,290,'r',1,P3,{});
 for(const[d,i]of[['r',1],['d',1],['u',4],['l',4]]){await U(async([d,i])=>{for(const a of __u.WO.R.party){a.dir=d;a.fr=i;a.free=1}const q=__u.WO.R.party;q.forEach((a,k)=>{a.x=250+k*50;a.y=300});await T.raw(.1)},[d,i]);await shot('a'+d)}
 for(const[w,e,s]of[['naru','n','……うん。'],['hibiki','laugh','あはは！ なに それ、 {gへんなの}！'],['shizu','soft','ぜんまいが すこし 軽く なりました。'],['naru','cry','……ごめん。'],['hibiki','mad','ちょっと！ 聞いてる？'],['shizu','shy','……そう 見えますか。']]){await say(w,e,s,2.5);await shot('s_'+w+'_'+e);await off()}
 await go('street',420,300,'d',2,['naru','hibiki'],V);await shot('street');
 await go('home',300,280,'d',1,['naru'],{});await shot('home');
 await go('market',300,290,'r',1,P3,{});await U(async()=>{__u.G.lock=0;__u.G.ptab=1;__u.FL.pause();await T.raw(.3);__u.K.press('a');await T.raw(.3)});await shot('nakama');
 await U(async()=>{__u.K.press('m');await T.raw(.3);__u.FL.saveMenu();await T.raw(.5);__u.K.press('a');await T.raw(.3)});await shot('kiroku');
};
