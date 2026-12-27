// 戦いの 画面：下の 板・余韻の 柱・えらぶ 画面を 絵で。長い 文は 3行ずつの ページに なるか。出力_01cmd ほか
module.exports=async({U,shot})=>{
 const K=async(k,w=.2)=>U(async([k,w])=>{__u.K.press(k);await T.raw(w)},[k,w]);
 await U(async()=>{const{G,FL,BT}=__u;G.s=FL.fresh();G.s.party=['naru','hibiki','shizu'];G.s.items=['cro','ramune','candy','tea','melon','cro','soda'];await __u.WO.enter('market',300,290,'r',{});G.fade=0;G.lock=0;G.s.hp.naru=30;FL.pause();await T.raw(.2)});await K('a');await K('r');await shot('09pause');await K('l');await K('a');await K('r');await shot('10who');await K('m');console.log('とじた',await U(()=>!__u.G.modal))
 await U(async()=>{const{G,WO,FL,BT}=__u;G.lock=0;G.s=FL.fresh();G.s.party=['naru','hibiki','shizu'];G.s.items=['cro','ramune','candy','tea','melon','cro','soda'].filter(k=>__u.ITEM?__u.ITEM[k]:1).slice(0,7);await WO.enter('market',300,290,'r',{});G.fade=0;const D=__u.DATA;FL.scene(()=>BT.battle({foes:['gabyo','hazure','hokori'].map(k=>D[k])}));await T.until(()=>__u.B&&__u.B.menu,60);__u.B.fl='ながい 文の ためし。 '.repeat(16);await T.raw(1.2)});await shot('01cmd');
 await K('r');await K('a');await K('d');await shot('02tg');await K('a',.5);await shot('03act');await K('b');await K('b');await K('r');await K('r');await K('a',.4);await shot('04item');await K('b');await K('r');await K('r');await K('a',.12);await shot('05guard');
 await U(async()=>{const B=__u.B;B.tp=64;await T.raw(.8);B.menu.i=2;__u.K.press('a');await T.raw(.3)});await shot('06mag');await K('b');
 await U(async()=>{T.st='mix';T.dodge0=T.dodge;await T.fight({stop:B=>B.ph==='en'&&B.b.length>4&&B.ht?.gz>.5});});await shot('07en');
 const r=await U(async()=>{const B=__u.B;const P=__u.BT.pages('あいうえお かきくけこ 、'.repeat(30));B.menu=null;B.ph='act';B.b=[];B.gen=[];B.box.a=0;B.ht=null;B.msg=P[0];B.mn=999;B.ml=1;await __u.T0?.();return P.map(q=>q.split('\n').length)});console.log('ページ',r);await U(()=>{__u.redraw&&__u.redraw()});await shot('08msg');
};
