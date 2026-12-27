// 配信（8795番）が 止まっていたら 起こす。試験の はじめに よぶ（止まったまま 全部 落ちたことが 3回 あった）
const http=require('http'),{spawn}=require('child_process'),path=require('path');
const ok=()=>new Promise(r=>{const q=http.get({host:'127.0.0.1',port:8795,path:'/uranone.html'},a=>{a.resume();r(a.statusCode===200)});q.on('error',()=>r(false));q.setTimeout(3000,()=>{q.destroy();r(false)})});
module.exports=async()=>{for(let i=0;i<20;i++){if(await ok())return;if(i===0)spawn('python3',['-m','http.server','8795','--bind','127.0.0.1'],{cwd:path.join(__dirname,'../..'),detached:true,stdio:'ignore'}).unref();await new Promise(r=>setTimeout(r,400))}throw Error('配信が 起きない')};
