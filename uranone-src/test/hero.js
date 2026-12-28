// 味方の 姿：題名・立つ・全部の 姿（POSES=1枚に）
module.exports=async({U,shot})=>{await U(()=>{__u.FL.scene(()=>__u.FL.title())});await U(()=>T.raw(1.5));await shot('title');
await U(async()=>{const{G,WO,FL,BT}=__u;G.title=0;G.modal=null;G.lock=0;G.s=FL.fresh();G.s.party=['naru','hibiki','shizu'];await WO.enter('market',300,290,'r',{});G.fade=0;const D=__u.DATA;FL.scene(()=>BT.battle({foes:['gabyo','hazure','hokori'].map(k=>D[k])}));await T.until(()=>__u.B&&__u.B.menu,60);await T.raw(1)});await shot('idle');
for(const p of['wind','hit','guard','hurt','cast','win','down']){await U(async p=>{for(const h of __u.B.h){h.to=p;h.hp=p==='down'?0:p==='hurt'?20:h.mx}await T.raw(.03);for(const h of __u.B.h)h.to=p;__u.draw()},p);await shot(p)}};
