// 起きる 場面（はじめと 各章の 朝）と 夜の 寝姿。ベッドの 中から 起きるか
module.exports=async({U,shot})=>{for(const[n,ch,o]of[['a',1,{intro:1}],['b',2,{wake:1}],['c',3,{wake:1}],['d',4,{wake:1}],['e',5,{wake:1}]].filter(q=>!process.env.CH||q[1]==process.env.CH)){
 await U(async([ch,o])=>{const{G,WO,FL}=__u;G.modal=null;G.s=FL.fresh();const f=G.s.f;G.s.ch=ch;if(ch>1){f.back=1;f.ch1=1}for(let c=2;c<=ch;c++){f['c'+c]=1;f['c'+c+'n']=0;if(c<ch)f['ch'+c]=1}G.s.party=['naru'];G.lock=0;G.fade=1;WO.enter('naru',160,250,'d',o);await T.raw(1)},[ch,o]);
 for(let i=0;i<8;i++){await U(async()=>{await T.raw(1.1)});if(i%2||ch===1)await shot(n+i);await U(async()=>{if(__u.D){__u.K.press('a');await T.raw(.1);if(__u.D)__u.K.press('a')}})}}};
