// 記録と 設定（この端末だけ）
const rd=(k,d)=>{try{return {...d,...JSON.parse(localStorage.getItem(k)||'{}')}}catch(e){return {...d}}};
export const SET=rd('tsr_set',{v:.8,m:.7,s:.9,o:.9,vv:1,q:-1,sens:1,inv:0,auto:1,shake:1,sub:1,who:[{t:'any',ch:0,lv:1},{t:'com',ch:1,lv:1},{t:'no',ch:2,lv:1},{t:'no',ch:3,lv:1}],chain:1,len:5.4});
export const REC=rd('tsr_rec',{best:0,runs:0,tops:0,falls:0,bell:{},time:{},sec:0,seen:{}});
export const put=()=>{try{localStorage.setItem('tsr_set',JSON.stringify(SET));localStorage.setItem('tsr_rec',JSON.stringify(REC))}catch(e){}};
