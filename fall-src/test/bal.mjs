// COM同士。 node bal.mjs 試合数 まる/ブロックの組(pp|pt|tt) 強さ1 強さ2 [mode] [秒] [種のはじめ（分けて 同時に 走らせる時）]
import{createRequire}from'module';const rq=createRequire(import.meta.url);const C=rq('../../fall/js/core.js'),M=rq('../../fall/js/com.js');
if(process.env.LV)for(const s of process.env.LV.split(',')){const[l,k,v]=s.split(':');M.LV[+l][k]=+v;}// LV=1:tt:.44 で 数字を かえて ためせる
if(process.env.TT)C.TUNE.tt=process.env.TT.split(',').map(Number);// TT=60,20,.5 ブロック同士の 強くなり方
if(process.env.SC)C.TUNE.sc=process.env.SC.split(',').map(Number);// SC=10.5,.6,8 スコア方式の まるの 得点
const[n='20',mt='pt',a='1',b='1',mode='vs',time='90',s0='0']=process.argv.slice(2);const DT=1/60;let T=0;const os=[];
const win=[0,0,0],st=[0,1].map(()=>({chain:[],atk:0,sc:0,tetra:0,off:0,why:{},combo:0,crash:0,it:0}));let len=0,maxms=0;C.setRule({mode,time:+time});
C.H.t=()=>T;C.H.send=(o,x)=>{const t=os[1-os.indexOf(o)];x=C.conv(x,o.f.md,t.f.md);if(o.f.md==='t'&&t.f.md==='p')t.wait.push({n:x,t:1});else C.receive(t,x);};C.H.die=()=>{};C.H.item=(o,k)=>C.hitItem(os[1-os.indexOf(o)],k);C.H.ev=(o,k,v)=>{const s=st[os.indexOf(o)];if(!s)return;if(k==='chainend')s.chain[v.n]=(s.chain[v.n]||0)+1;if(k==='crash')s.crash++;};
for(let g=0;g<+n;g++){T=0;const sd=1000+(+s0+g)*77;os.length=0;[mt[0],mt[1]].forEach((m,i)=>os.push(C.newOwner('c'+i,m,sd,mode)));const ai=[{lv:+a},{lv:+b}];let sw=0;
  while(T<400&&os[0].al&&os[1].al){T+=DT;if(mode==='score'&&T>=+time)break;if(mode==='swap'&&Math.floor(T/C.SWAP_T)>sw){sw++;os.forEach(C.swap);}
    os.forEach((o,i)=>{if(!o.al)return;const op=os[1-i];const t0=performance.now();const inp=M.input(o,ai[i],DT,{md:op.f.md,h:C.stackH(op.f)/(op.f.md==='t'?20:12)});maxms=Math.max(maxms,performance.now()-t0);if(inp.hard||inp.soft)st[i].why[ai[i].why]=(st[i].why[ai[i].why]||0)+1;C.step(o,inp,DT);});}
  len+=T;const w=mode==='score'?(os[0].score>os[1].score?0:1):os[0].al&&os[1].al?2:os[0].al?0:1;win[w]++;os.forEach((o,i)=>{const s=st[i];s.atk+=o.st.atk;s.off+=o.st.off;s.tetra+=o.st.tetra;s.sc+=o.score;s.combo=Math.max(s.combo,o.st.combo);s.it+=o.st.it;});}
console.log(`${mt} ${a}-${b} ${mode} 勝ち ${win.join('/')} 平均${(len/n).toFixed(0)}秒 最長計算${maxms.toFixed(0)}ms`);
st.forEach((s,i)=>console.log(' ',i,mt[i],'連鎖',s.chain.slice(1).map((v,k)=>(k+1)+':'+(v||0)).join(' '),'こうげき/試合',(s.atk/n).toFixed(0),'返し',(s.off/n).toFixed(0),'テトラ',(s.tetra/n).toFixed(1),'得点',(s.sc/n).toFixed(0),'やり直し',(s.crash/n).toFixed(1),'品',(s.it/n).toFixed(1)));
