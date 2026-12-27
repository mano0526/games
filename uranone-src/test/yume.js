// はじめの 夢（音符を 受けとる・曲は なし）と 第1章の さいごの 夜（ベッドで 寝ているか）
module.exports=async({U,shot})=>{await U(async()=>{const{G,FL,S}=__u;G.modal=null;G.s=FL.fresh();G.title=0;G.fade=0;S.S.log=[];FL.dream();});for(let i=0;i<4;i++){await U(async()=>{await T.raw(6)});await shot('yume'+i)}console.log(await U(()=>[__u.S.S.name,__u.S.S.log.filter(q=>/^k\d/.test(q)).join(' '),__u.B&&__u.B.got]));
 };
