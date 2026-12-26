// みんなで 使う 入れ物。S＝部屋と 通信、G＝試合、HK＝できごとの 知らせ先、UI＝画面の 切りかえ
const NetDB=globalThis.NetDB;
export const DEV=(()=>{let p='';try{p=sessionStorage.getItem('bb_dev')||''}catch(e){}if(!p){p='d'+Math.random().toString(36).slice(2,8);try{sessionStorage.setItem('bb_dev',p)}catch(e){}}return p})();
export const S={db:null,code:'',online:false,host:false,meta:null,players:{},states:{},buf:{},L:[],seenMeta:false,name:NetDB?.name.get()||'プレイヤー'+(100+Math.floor(Math.random()*900)),err:'',local:{},rooms:[]};
export const G={active:false,n:-1,map:null,sim:null,EV:[],EVID:new Set(),snaps:[],me:{},seq:0,parts:[],boomed:new Set(),dead:{},fx:[],menu:false,res:null,shake:0};
export const HK={ev(){},me(){},sfx(){},wake(){}};
export const UI={scr:'title'};
