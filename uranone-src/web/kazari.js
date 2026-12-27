// 文に 出てくる 物を 絵に 出す：部屋の 絵の 上に かさねる 小物。物語の 進み具合で 変わる 物は 全部 ここ（文を 足したら ここにも。見るのは test/eto.js）
import{G,IMG,e}from'./core.js';import{R,light,hook}from'./world.js';
const K={},f=()=>G.s.f,ch=()=>G.s.ch||1,night=()=>ch()===1?!!f().back:!!f()['c'+ch()+'n'];
let g;const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)},INK='#140b28';
// y0＝前後の 順（部屋の 物の 足もとの y）
const at=(y0,fn,o={})=>R.fx.push({x:0,y:y0,y0,...o,draw(c,cx,cy){g=c;c.save();c.translate(-cx,-cy);fn(cx,cy);c.restore()}});
const box=(c,x,y,w,h,o=INK)=>{r(o,x-1,y-1,w+2,h+2);r(c,x,y,w,h)};
const lines=(x,y,w,n,gap=5,c='#4a3f6a')=>{for(let i=0;i<n;i++)r(c,x,y+i*gap,w*[1,.8,.92,.6,.86,.7][i%6],1)};
const el=(c,x,y,a,b)=>{for(let j=-b;j<=b;j++){const w=Math.round(a*Math.sqrt(1-(j*j)/((b+.4)*(b+.4))));r(c,x-w,y+j,w*2+1,1)}};
const ln=(c,x0,y0,x1,y1,s=1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0||1;for(let i=0;i<=n;i++)r(c,Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),s,s)};
const TX={};function tx(s,x,y,c='#1b1433'){const k=s+c;let q=TX[k];if(!q){q=document.createElement('canvas');q.width=s.length*16+2;q.height=18;const a=q.getContext('2d');a.font='16px "DotGothic16"';a.textBaseline='alphabetic';a.fillStyle=c;a.fillText(s,0,14);const d=a.getImageData(0,0,q.width,18);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]>110?255:0;a.putImageData(d,0,0);TX[k]=q}g.drawImage(q,x|0,y|0)}
const star=(x,y,c='#ffd84a')=>{r(c,x,y-2,1,5);r(c,x-2,y,5,1);r(c,x-1,y-1,3,3)};
const hide=fn=>{const p=R.hide;R.hide=o=>(p&&p(o))||fn(o)},is=(o,x,y)=>o[0]===x&&o[1]===y;
const obj=(id,o,dx=0,dy=0,sy=0)=>g.drawImage(IMG[`r/${id}_o.png`],o[4],o[5]+sy,o[2],o[3]-sy,o[0]+dx,o[1]+dy+sy,o[2],o[3]-sy);
const lock=(x,y)=>{r(INK,x-4,y-6,9,7);r('#b8c0d8',x-3,y-5,7,2);r('#b8c0d8',x-3,y-5,2,5);r('#b8c0d8',x+2,y-5,2,5);box('#e0b050',x-5,y,11,8);r('#fff0a8',x-5,y,11,2);r(INK,x,y+3,1,3)};
const plate=(x,y,k)=>{if(!k)return;el('#8a5a44',x,y+2,12,4);el('#a8a0c0',x,y+1,11,4);el('#ffffff',x,y,11,4);el('#dcd6ea',x,y,8,2);if(k===2){el('#fff6e0',x-3,y-1,5,2);el('#c07828',x+3,y-1,5,2);r('#e8803a',x+2,y-2,2,1);r('#f0d060',x+5,y-1,2,1)}if(k===4){el('#fff6e0',x-3,y-1,5,2);el('#c07828',x+3,y-1,5,2);r('#e8803a',x+2,y-2,2,1);g.globalAlpha=.34;el('#8fc4f0',x,y-1,13,5);g.globalAlpha=1;r('#ffffff',x-8,y-4,6,1);r('#ffffff',x-9,y-3,2,2);r('#ffffff',x+3,y-5,5,1);r('#c8e4ff',x-11,y+2,3,1);r('#c8e4ff',x+8,y+2,3,1)}if(k===3){el('#8892b0',x,y-2,10,4);el('#c8d0e8',x,y-3,9,3);r('#f0f4ff',x-4,y-5,4,1);r('#707aa0',x-1,y-8,3,2)}};
const can=(x,y)=>{box('#f0a030',x,y,6,9);r('#fff0c0',x,y+3,6,3);r('#c8ccd8',x,y,6,1)};
const girl=(x,y,h,c,o='#5a4870')=>{r(h,x-2,y-5,5,4);r('#ffe0c8',x-1,y-3,3,2);r(c,x-2,y-1,5,4);r(o,x-1,y+3,1,2);r(o,x+1,y+3,1,2)};
// ================= 家
// 電子ピアノ：布を めくると 出る。R.nuno＝めくれぐあい 0〜1（第1〜2章は 右に よせた 布が のこる）
K.naru=s=>{R.nuno=f().played||ch()>1?1:0;hide(o=>is(o,411,103)&&R.nuno>0);R.fx.push({x:0,y:172,y0:170,draw:(c,cx,cy)=>{if(!R.nuno)return;g=c;const X=412-cx,Y=104-cy,q=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(X+x,Y+y,w,h)};q(0,8,136,60,'#20141c');q(2,10,132,20,'#4a3a5c');q(2,10,132,3,'#7a68a0');q(44,-3,48,22,'#20141c');q(46,-1,44,18,'#fff6dc');for(let i=0;i<4;i++)q(50,3+i*4,36,1,'#a898b0');q(8,15,24,8,'#20141c');q(10,17,3,3,'#7fe6d2');q(16,17,3,3,'#ffd87a');q(2,30,132,17,'#f6f2ff');q(2,43,132,4,'#c4bcd8');for(let i=1;i<26;i++){q(2+i*5,30,1,17,'#a49cbc');if(![2,6].includes(i%7))q(i*5,30,3,10,'#241a34')}q(128,40,5,5,'#ffd15a');q(2,47,132,5,'#35283f');q(6,52,7,20,'#35283f');q(123,52,7,20,'#35283f');q(28,64,84,8,'#20141c');q(30,60,80,8,'#b03850');q(30,60,80,2,'#e06a78');q(34,68,4,8,'#20141c');q(102,68,4,8,'#20141c');if(f().fin5||ch()===5&&!f().c5n&&!f().new5){const k=G.t%2.4;if(k<.5){q(130,36-k*16|0,2,2,'#fff');q(133,30-k*20|0,1,1,'#ffe9a8')}};const o=R.j.obj.find(o=>is(o,411,103)),k=R.nuno;if(ch()<3){for(const x of[416,427])star(x-cx,150-cy,'#ffd15a');const w=Math.round(141*(1-.74*k)),b=Math.round(Math.sin(k*Math.PI)*14);g.drawImage(IMG['r/naru_o.png'],o[4],o[5]+12,141,44,552-w-cx,115-b-cy,w,44+Math.round(k*8));g.fillStyle='rgba(60,16,40,.35)';for(let i=1;i<4;i++)g.fillRect(552-cx-Math.round(w*i/4),118-b-cy,2,40)}}});if(ch()<5)at(331,()=>{const one=ch()>=3;for(const[x,y]of one?[[37,281]]:[[35,281],[63,284]]){box('#3f8f7c',x,y,8,16);r('#7fd0b8',x,y,8,2);r(INK,x+5,y-8,1,8);r('#e2394a',x+5,y-9,1,2);for(let i=0;i<3;i++)r('#1f4a44',x+1,y+4+i*2,5,1);r('#ffd84a',x+2,y+11,2,2)}});
  if(ch()===2&&night())at(1,()=>{if((G.t*.7%1)<.7){r('#ffe9a8',314,91,2,1);r('#ffe9a8',319,91,1,1)}})};
K.home=s=>{const c=ch(),n=night(),F=f();
  at(1,()=>{ // 写真
    r('#a8d4e8',610,24,40,16);r('#3f78a8',610,38,40,7);r('#e8d0a0',610,45,40,9);const kl=F.kill2&&(c>2||n);const back=c>=4&&(c>4||n)&&!F.kill4&&!F.kill2;const x=kl?[619,628,637]:[614,622,630];const P=(X,h,col,b,sk='#ffe0c8')=>{r(h,X-2,52-b,6,5);r(sk,X-1,54-b,4,3);r(col,X-2,57-b,6,b-3>8?9:b-5)};P(x[0],'#3a4a78','#5078b0',17);P(x[1],'#5a4870','#e0907a',15);P(x[2],'#6a4a3a','#8fb4ff',11);
    if(back)P(641,'#4a3a68','#bfe8ff',14);else if(!kl&&c>1){r('#0a0612',637,31,11,22);r('#0a0612',635,35,15,14);if(n||c>2)r('#ffe0c8',633,42,4,2)}
    r('#6a4432',608,54,44,2)});
  at(1,()=>{const red=c===5&&!F.kill4,cc=red?'#e2394a':'#3a3258';if(c===5&&F.kill4)return;if(red){for(let i=0;i<6;i++){const a=i*Math.PI/3;el(cc,Math.round(476+Math.cos(a)*7),Math.round(51+Math.sin(a)*7),3,3)}el('#ffd84a',476,51,3,3);return}r(cc,461,49,7,1);r(cc,461,56,7,1);r(cc,460,50,1,6);r(cc,468,50,1,6);if(c>1)lines(471,53,14,2,3,'#8a3a4a')});
  at(1,()=>{if(c===2&&!n)for(let i=0;i<5;i++)r('#0a0612',532,63+i*12,8,5);if(c>1&&F.kill2&&(n||c>2)||c===5&&F.kill4)r('#7f5a4c',533,62,5,60);if(c===5&&!F.kill4&&!F.kill2){r('#ffd84a',526,122,11,2);r('#2a1a22',524,122,2,2);r('#ff9ab0',537,122,2,2)}});
  at(179,()=>{if(c===2){r('#0a0612',255,104,5,3);if(!n){r('#0a0612',267,105,6,3);r('#0a0612',256,131,8,3)}}else if(c===3){r('#3a6bd8',254,100,8,8);r('#fff',256,103,4,1)}});
  at(171,()=>{const X=576,Y=88,W=64,H=37;const bar=()=>{r('#b03048',X,Y+28,W,9);lines(X+4,Y+31,50,2,3,'#fff')};if(c===2&&n||c===3&&n){r('#101426',X,Y,W,H);if(c===2){r('#1e2846',X+20,Y+12,8,25);r('#1e2846',X+38,Y+16,7,21)}return}
    if(c<3){r('#e8b890',X,Y,W,28);r('#4a6a4a',X,Y+22,W,6);r('#4a3340',X+12,Y+11,40,13);r('#5078a0',X+9,Y+7,46,5);for(let i=0;i<5;i++)r('#ffe9a8',X+15+i*8,Y+14,4,4);if(c===1||1){ln('#e0a030',X+54,Y+25,X+60,Y+4,2);ln('#e0a030',X+60,Y+4,X+46,Y+2,2);el('#3a3048',X+45,Y+7,3,3)}bar()}
    else if(c===3){r('#0c1838',X,Y,W,28);r('#1b3a68',X,Y+16,W,12);for(let i=0;i<5;i++){const b=(G.t*2+i)%2<1.3;if(b)el('#9ff0e0',X+10+i*11,Y+12+(i%2)*4,2,1)}bar()}
    else if(c===4&&!n){r('#5a78b0',X,Y,W,28);r('#3a3258',X+24,Y+4,16,8);r('#ffe0c8',X+26,Y+8,12,9);r(INK,X+28,Y+11,2,2);r(INK,X+34,Y+11,2,2);el('#8a2a3a',X+32,Y+15,2,1);r('#2f3f78',X+20,Y+18,24,10);r('#fff',X+30,Y+18,4,6);bar()}
    else{r('#8fc8f0',X,Y,W,24);r('#3f78a8',X,Y+24,W,13);el('#ffd84a',X+16,Y+12,6,6);for(let i=0;i<8;i++)r('#ffe9a8',Math.round(X+16+Math.cos(i*.785)*9),Math.round(Y+12+Math.sin(i*.785)*9),1,1);const q=Math.sin(G.t*2)*2|0;for(let i=0;i<6;i++)r('#cfe8ff',X+4+i*10+q,Y+29+(i%2)*4,6,1);r('#fff',X+38,Y+6,20,10);lines(X+40,Y+9,16,2,4)}});
  R.dish=c===5&&!n&&F.mom5&&F.yk5?[1,1,1,1,1]:null;if(c===1&&!n&&F.mom1)R.dish=F.plate===2?[1,1,1]:[1,1,1,1];
  at(275,()=>{const d=R.dish;if(d){const P=[[364,217],[432,217],[350,238],[446,238],[398,240]];d.forEach((k,i)=>plate(P[i][0],P[i][1],k))}})};
// ================= 町
K.street=s=>{const c=ch(),n=night(),F=f();
  // カモメ理容の 札
  at(2,()=>{if(c>2)return;box('#f4efe2',1108,188,18,19);if(c===2&&!n)r('#0a0612',1111,192,12,11);else tx('休',1109,189,'#b03048')});
  at(247,()=>{ // 掲示板
    if(c===1){box('#fff6e0',1429,191,18,22);r('#e2394a',1429,191,18,4);lines(1431,198,14,2,3);r('#ffffff',1431,205,14,5);r('#c8b890',1431,204,14,1);r('#c8b890',1431,210,14,1)}
    if(c===2&&!n){for(const[x,y,w]of[[1392,196,10],[1396,203,8],[1418,199,12],[1424,206,9],[1432,197,9],[1430,204,7],[1417,217,8]])r('#0a0612',x,y,w,4)}
    if(c===4&&!n){box('#e8dfd0',1430,176,16,14);ln('#a89a88',1430,190,1446,190);lines(1432,180,11,2,4)}
    if(c===5){box('#fff6e0',1428,190,20,24);r('#4fc0a8',1428,190,20,4);r('#ffd84a',1436,197,3,3);lines(1430,204,15,2,4)}});
  at(242,()=>{ // 自動販売機
    if(c===1){r('#e2394a',361,206,4,2);r('#e2394a',361,213,4,2)}if(c===2&&!n)for(let j=0;j<3;j++)for(let i=0;i<5;i++)r('#0a0612',360+i*3.6,198+j*7,3,5);
    if(c===4&&!n||c===5&&R.can){can(367,230);if(c===5)r('#ffd84a',364,223,10,3)}});
  if(c===4&&!n)R.lights.push([370,234,34,'#ffb050',.9]);
  // いちょうの ほり文字
  at(407,()=>{const a=(L,x,y)=>L.forEach((q,j)=>[...q].forEach((v,i)=>v==='#'&&r('#e8c89a',x+i,y+j,1,1)));a(['#..#','##.#','#.##','#..#','#..#'],565,379);a(['.#.','###','.#.'],565,386);if(c===2&&!n)r('#0a0612',563,390,9,9);else a(['#..#','#..#','#..#','#..#','.##.'],565,391)});
  if(c===1&&n)at(2,()=>{ // 店じまい
    box('#f4efe2',540,196,20,19);tx('閉',541,196,'#7a3040')});
  if(c<=2&&n)at(2,()=>{r(INK,647,184,184,52);for(let y=186;y<236;y+=5){r('#8f96ac',648,y,182,4);r('#b8bfd4',648,y,182,1)}r('#5a6078',648,232,182,4);r('#3a4058',734,228,10,3)});
  if(c===2)at(2,()=>{ // 調査中の ひも と、はり紙
    for(const y of[196,212])for(let i=0;i<14;i++){const x=1512+i*10,d=Math.round(Math.sin(i/13*Math.PI)*4);r('#ffd84a',x,y+d,10,4);r(INK,x+(i%2)*3,y+d,4,4)}box('#fff',1556,194,52,20);tx('調査中',1558,195,'#b03048');if(!n){box('#fff6e0',1294,206,15,18);lines(1296,210,11,3,4)}});
  if(c===2&&!n)at(2,()=>{for(let i=0;i<4;i++){r('#fff',398+i*30,228,16,5);r('#0a0612',400+i*30,229,9,3)}})};
K.gate=()=>{let B=null;hide(o=>{if(is(o,329,251)){B=o;return true}return false});
  at(318,()=>{if(!B)B=R.j.obj.find(o=>is(o,329,251));obj('gate',B,0,0,28);const a='#8f97b0',b='#5f6784',h='#c4cade';r(INK,344,268,32,12);r(a,345,269,30,11);r(b,362,269,13,11);r(h,345,269,12,2);r(INK,353,262,14,8);r(a,354,262,12,8);r(b,361,262,5,8);r(INK,349,240,22,24);r(a,350,241,20,22);r(b,362,241,8,22);r(INK,346,238,28,9);r(h,347,239,26,5);r(a,347,243,26,3);r(INK,346,244,5,12);r(a,347,245,3,10);r(INK,369,244,5,12);r(b,370,245,3,10);r('#3a4058',354,250,4,2);r('#3a4058',363,250,4,2);r(b,359,251,3,5);r('#3a4058',356,259,8,1);r('#6a6270',340,292,40,13);r('#c8c0c8',341,293,38,11);lines(344,296,32,2,4,'#4a4458')});
  at(1,()=>{el('#f4f0fa',500,103,11,11);const h=night()?7+40/60:5+5/60,m=night()?40:5,A=k=>k*Math.PI*2-Math.PI/2;ln(INK,500,103,500+Math.cos(A(h/12))*7,103+Math.sin(A(h/12))*7,2);ln(INK,500,103,500+Math.cos(A(m/60))*11,103+Math.sin(A(m/60))*11)});
  at(331,()=>{const N=40;for(let i=0;i<=N;i++){const k=i/N;r(INK,Math.round(676-(676-575)*k),Math.round(170+34*k+Math.sin(k*Math.PI)*9),2,1)}r('#5a4a58',571,200,6,8)})};
// ================= 旧音楽棟
K.hall=()=>{at(163,()=>{box('#fff6e0',386,126,8,6);r('#2f3f78',387,128,6,1);r('#2f3f78',387,130,4,1);r('#c8b890',360,126,3,6);r('#c8b890',363,128,2,2)});at(163,()=>{const c='#fff0a8';ln(c,932,150,936,144);ln(c,936,144,939,149);ln(c,939,149,943,143);ln(c,943,143,946,150);ln(c,932,150,946,150);lines(931,154,18,2,3,c)})};
K.music=()=>{hide(o=>is(o,489,179)||is(o,235,333)&&R.hole?.r>30||R.pb&&is(o,187,165));if(f().back&&f().kill1&&!R.after)R.pb=1;
  at(1,()=>{ // 四人目だけ うしろむき
    r('#7f5a4e',446,30,34,42);r('#c0c6da',451,34,23,20);r('#9098b4',451,50,23,5);r('#c0c6da',453,32,19,3);r('#9098b4',457,36,2,17);r('#9098b4',463,36,2,18);r('#9098b4',469,37,2,15);r('#ecd2b4',458,55,9,4);r('#241c30',450,59,25,13);r('#3a3048',462,59,1,13);r('#3a3048',450,59,25,1)});
  at(220,()=>{ // ひとつだけ ピアノの ほうを むいた いす（横むき）
    r('rgba(20,10,30,.4)',486,219,34,3);r(INK,509,178,8,43);r('#c98f5e',510,179,5,26);r('#b07a4e',513,179,3,26);r(INK,490,199,26,8);r('#c98f5e',491,200,24,3);r('#a06a44',491,203,24,3);r('#5f6784',492,206,3,14);r('#5f6784',511,206,3,14);r(INK,495,212,16,1)});
  at(318.5,(CX,CY)=>{if(R.pb){const o=R.j.obj.find(q=>is(q,187,165));g.save();g.translate(300,322);g.rotate(-.13);g.translate(-300,-322);obj('music',o,0,10);g.restore();for(let i=0;i<9;i++){const x=214+i*22,y=208-(i%3)*10;let px=x,py=y;for(let k=0;k<16;k++){const X=x+Math.sin(k*.7+i+G.t*1.4)*5+k*.7*(i%2?1:-1),Y=y-k*2.2;ln('#e8dcb0',px,py,X,Y);px=X;py=Y}}r(INK,214,336,28,8);r('#2a2440',215,337,26,6);r('#e0b050',237,337,4,6);return}
    const lk=R.lid?1:R.lk||0;if(!lk){if(!R.unl)for(const x of[216,262,308])lock(x,273);return}
    if(lk<1){const h=Math.round(15*(1-lk)),o=Math.round(lk*12);r(INK,196,263,134,15);r('#fff3c0',198,265,130,12);e.fillStyle='#ffd88a';e.globalAlpha=Math.min(1,lk*2);e.fillRect(198-CX,262-CY,130,16);e.globalAlpha=1;r(INK,192,263-o,142,h+2);r('#2e2850',193,264-o,140,h);r('#5d5490',193,264-o,140,1);return}
    r(INK,196,252,134,12);r('#2e2850',197,253,132,10);r('#5d5490',197,253,132,1);r('#e0b050',244,257,38,2);if(R.lk){e.fillStyle='#ffd88a';e.globalAlpha=.55+.2*Math.sin(G.t*9);e.fillRect(198-CX,264-CY,130,13);e.globalAlpha=1}r(INK,196,263,134,15);r('#f7f1ff',198,268,130,8);for(let i=0;i<=26;i++)r('#a098b8',198+i*5,268,1,8);for(let i=0;i<26;i++)if([0,1,3,4,5].includes(i%7))r(INK,201+i*5,268,3,5);r('#e0b050',198,264,130,1)});
  at(326,()=>{if(!(R.hole?.r>30)&&(f().back&&!f().kill1||R.unl))for(const[x,y]of[[214,322],[232,327],[322,324]])lock(x,y)});
  R.lid=f().back?1:0;
  R.under=()=>{};const u=(c,cx,cy)=>{const h=R.hole;if(!h||h.r<=0)return;g=c;c.save();c.translate(-cx,-cy);const a=h.r,b=h.r*.46,N=26,J=i=>1+.1*Math.sin(i*7.3)+.06*Math.sin(i*3.1);const P=(k,dy)=>{c.beginPath();for(let i=0;i<=N;i++){const t=i%N/N*Math.PI*2;c.lineTo(Math.round(h.x+Math.cos(t)*a*k*J(i%N)),Math.round(h.y+dy+Math.sin(t)*b*k*J(i%N)))}c.closePath();c.fill()};
    c.fillStyle='#2a1a22';P(1.07,0);c.fillStyle='#5a3a34';P(1.03,2);c.fillStyle='#05030e';P(.97,5);c.save();c.beginPath();c.ellipse(h.x,h.y+5,a*.86,b*.86,0,0,7);c.clip();c.fillStyle='#120a34';c.beginPath();c.ellipse(h.x,h.y+12,a*.72,b*.7,0,0,7);c.fill();c.fillStyle='#2a1a6a';c.beginPath();c.ellipse(h.x,h.y+18,a*.46,b*.44,0,0,7);c.fill();for(let i=0;i<14;i++){const k=(G.t*.7+i*.37)%1,t=i*2.4;r(i%3?'#8f7bff':'#7fe6d2',h.x+Math.cos(t)*a*.7*(1-k),h.y+12+Math.sin(t)*b*.7*(1-k),k<.5?2:1,k<.5?2:1)}c.restore();
    for(let i=0;i<9;i++){const k=(G.t*1.1+i*.31)%1,t=i*2.1;const X=h.x+Math.cos(t)*a*(1-k*.7),Y=h.y+Math.sin(t)*b*(1-k*.7)+k*10;c.save();c.translate(X,Y);c.rotate(t+k*4);c.globalAlpha=1-k;r('#8a5f48',-7*(1-k*.6),-2,14*(1-k*.6),4);c.restore()}c.restore()};R.under=u};
// ================= 第1章の 闇の 世界
K.d2=null;
K.market=()=>{at(323,()=>{r(INK,546,294,24,28);r('#6a3a5a',547,295,22,27);r('#8a5078',547,295,22,2);r('#ffd84a',564,309,2,3);const n=['fork1','fork2','fork3'].filter(k=>f()[k]).length;for(let i=0;i<3;i++){const x=550+i*5,c=i<n?'#7fe6d2':'#2a1430';r(c,x,300,1,4);r(c,x+2,300,1,4);r(c,x,303,3,1);r(c,x+1,304,1,3)}});
  if(Object.keys(G.s.klk||{}).length&&!Object.keys(G.s.spk||{}).length)at(290,()=>{for(let i=0;i<5;i++){const x=196+i*13,y=282+(i%2)*5;r('#3f9a6a',x,y,1,7);r(['#ffb0c8','#fff','#c8b8ff'][i%3],x-2,y-3,5,4);r('#ffd84a',x,y-2,1,1)}})};
K.tuner=()=>{if(f().midwin&&!f().midsp)at(262,()=>{for(let i=0;i<7;i++){let px=556+i*9,py=250+(i*7)%22;for(let k=0;k<10;k++){const X=px+4,Y=py+Math.sin(k*1.1+i)*3;ln('#c8d8f4',px,py,X,Y);px=X;py=Y}}r('#ffd84a',586,256,8,8);r('#0c2a88',588,258,4,4);r('#c8ecff',588,258,2,2);ln('#ffd84a',594,264,602,268)})};
const ledger=(x,y)=>{r(INK,x-15,y-9,31,17);r('#7a3a2a',x-14,y-8,29,15);r('#fff6e0',x-12,y-8,12,12);r('#fff6e0',x+1,y-8,12,12);r('#c8b890',x,y-8,1,13);lines(x-10,y-5,8,3,3,'#8a80a8')};
K.secret=()=>at(300,()=>{if(R.led)ledger(360,268+Math.round(Math.sin(G.t*2)*2));else if(f().banwin&&!f().bansp)ledger(360,268)});
// ================= 第2章
const leaf=(x,y)=>{r('#ffd84a',x-3,y-3,7,3);r('#ffd84a',x-2,y,5,1);r('#e0a030',x,y-3,1,5)};
K.plaza=()=>{at(345,()=>{leaf(674,330);if(ch()===5)leaf(686,330)});if(ch()<5)at(293,()=>{for(const[a,b]of[[266,274],[274,266]])ln('#c8ccd8',331,a,354,b,2)});
  else at(399,(cx,cy)=>{g.globalAlpha=.8;el('#4f9ad0',500,388,53,16);g.globalAlpha=1;for(let i=0;i<7;i++)r('#ffd84a',466+i*10,386+(i*5)%9,3,1);for(let i=0;i<64;i++){const k=(G.t*.9+i/64)%1,d=i%2?1:-1,w=14+(i*7)%22;r(i%3?'#cfeeff':'#fff',500+d*w*k,322-Math.sin(k*2.2)*26+k*k*66,2,2)}['#ff8a8a','#ffd84a','#8affa8','#8ab4ff'].forEach((c,j)=>{g.globalAlpha=.6;for(let a=.35;a<1.5;a+=.03)r(c,500+Math.cos(a)*(46-j*2),362-Math.sin(a)*(46-j*2),2,2);g.globalAlpha=1})})};
const openBook=(x,y,c='#8a4a5a')=>{r(INK,x-13,y-6,27,13);r(c,x-12,y-5,25,11);r('#fff6e0',x-11,y-5,11,9);r('#f0e4cc',x+1,y-5,11,9);lines(x-9,y-3,8,3,3,'#8a80a8');lines(x+3,y-3,7,3,3,'#8a80a8')};
K.lib=()=>{for(const[x,y,b]of[[699,259,300],[779,305,346]])at(b+.5,()=>{r('#c89868',x+10,y+8,64,9);r('#a87848',x+2,y+12,82,1);openBook(x+26,y+13,b===300?'#8a4a5a':'#3f6a8a');r('#e2394a',x+50,y+10,6,6);r('#fff',x+50,y+9,6,1);r('#fff',x+50,y+16,6,1);ln('#e2394a',x+50,y+13,x+30,y+17);ln('#dfe6f4',x+62,y+16,x+70,y+9)});at(215,()=>star(752,205))};
K.e1=()=>{at(213,()=>lines(758,141,42,6,5,'#5a4a78'));at(353,()=>{box('#ffe27a',240,268,14,11);lines(242,271,10,2,4)});at(330,()=>{for(const[y,c]of[[284,'#e2394a'],[297,'#4f9ad0'],[312,'#ffd84a']]){r(INK,726,y-1,12,6);r(c,726,y,11,4)}})};
K.e5=()=>at(151,()=>'一二三四五'.split('').forEach((c,i)=>{box('#fff6e0',225+i*108,45,18,17);tx(c,226+i*108,44)}));
K.inn=()=>{for(const x of[462,492,522,552])at(242,()=>{el('#8f7ab0',x,243,13,4);r(INK,x-2,230,5,13);r('#8a5a3a',x-1,230,3,12);el(INK,x,229,13,6);el('#c98f5e',x,228,12,5);el('#e0b080',x,227,10,3);r('#fff',x-3,225,6,3);r('#dcd6ea',x-2,226,4,1)});at(403,()=>{r('#0a0612',776,393,43,9);r('#2a2440',776,393,43,2);r('#8f88a8',783,396,33,1);r('#8f88a8',783,399,33,1)});};
// ================= 第3章
const plush=(x,y,c,d,k)=>{r(INK,x-7,y-9,15,16);if(k===1){r(INK,x-6,y-19,5,11);r(INK,x+2,y-19,5,11);r(c,x-5,y-18,3,10);r(c,x+3,y-18,3,10)}else{r(INK,x-7,y-12,5,5);r(INK,x+3,y-12,5,5);r(c,x-6,y-11,3,4);r(c,x+4,y-11,3,4)}r(c,x-6,y-8,13,14);r(d,x-3,y-2,7,5);r(INK,x-3,y-4,2,2);r(INK,x+3,y-4,2,2);r(INK,x,y-1,1,2)};
const table=(id,x,y,a,b,fn)=>{hide(o=>is(o,x,y));at(y+44,()=>{r('rgba(60,20,20,.35)',x+4,y+38,92,7);for(const q of[5,80]){r(INK,x+q,y+30,9,15);r('#7a4028',x+q+1,y+30,7,14)}r(INK,x,y+3,94,31);for(let j=0;j<2;j++)for(let i=0;i<13;i++)r((i+j)%2?a:'#fff',x+1+i*7,y+21+j*6,i===12?8:7,6);r(b,x+1,y+30,92,3);r('#fffaf0',x+1,y+4,92,17);r(a,x+1,y+4,92,1);r(a,x+1,y+20,92,1);fn(x,y+12)})};
K.s1=()=>{at(213,()=>lines(1176,158,44,6,5,'#5a4a78'));at(269,()=>{plush(150,232,'#b07a4e','#e8c89a');plush(186,230,'#fff','#ffd0d8',1);plush(222,232,'#8f97b0','#dfe6f4');for(const[y,w,o]of[[236,116,0],[239,113,2]])r(y===236?'#ff6a3a':'#ebe8ea',128+o,y,w,3)});
  at(223,()=>{const Q=[['#ffb0b8',702,74],['#a8d8f0',720,78],['#ffe27a',736,72],['#b8f0c8',706,94],['#ffd0a0',728,98],['#c8b8ff',712,112],['#ffd0a0',776,76],['#b8f0c8',796,82],['#ffb0b8',814,74],['#ffe27a',782,100],['#a8d8f0',804,104]];for(const[c,x,y]of Q){r(c,x,y,13,13);for(let i=0;i<13;i+=3){r('#6a5a88',x+i,y,1,1);r('#6a5a88',x+i,y+12,1,1);r('#6a5a88',x,y+i,1,1);r('#6a5a88',x+12,y+i,1,1)}}});
  at(236,()=>{r(INK,29,212,4,24);r('#8a4a2a',30,212,2,23);box('#fff6e0',14,196,34,18);lines(17,200,28,3,4);ln('#e2394a',18,211,44,199)});at(197,()=>{box('#fff6e0',486,176,18,17);tx('満',487,176,'#b03048')})};
K.s3=()=>{table('s3',609,246,'#ff6a3a','#c83020',(x,y)=>{for(let i=0;i<4;i++){plate(x+14+i*22,y,1);if(i<3){r('#c07828',x+11+i*22,y-1,4,1);r('#7a4a20',x+15+i*22,y,2,1)}}});table('s3',759,226,'#5aa8e8','#2f68b8',(x,y)=>{box('#e8e0d0',x+22,y-7,48,15);r(INK,x+25,y-5,42,2);r('#8f97b0',x+25,y-1,15,7);lines(x+43,y-1,23,3,3)});table('s3',299,306,'#ff6a3a','#c83020',(x,y)=>{box('#fff',x+30,y-8,34,16);girl(x+42,y,'#6a4a3a','#8fb4ff');const u=x+53;r('#b0a8c8',u-2,y-5,5,1);r('#b0a8c8',u-2,y-5,1,4);r('#b0a8c8',u+2,y-5,1,4);r('#b0a8c8',u-2,y-1,5,1);r('#b0a8c8',u-2,y-1,1,4);r('#b0a8c8',u+2,y-1,1,4);r('#b0a8c8',u-2,y+3,5,1);r('#6a4a3a',x+45,y+1,5,1);r('#e2394a',x+72,y-3,10,2);r('#4f9ad0',x+70,y+2,10,2)})};
K.s4=()=>at(218,()=>lines(215,170,48,6,5,'#5a4a78'));
K.s5=()=>{if(f().mhwin&&!f().mhsp)at(292,()=>{for(const[x,y,w]of[[534,284,9],[548,278,6],[556,288,10],[544,292,5],[568,281,5]]){r(INK,x-1,y-1,w+2,6);r('#c8f0ff',x,y,w,4);r('#fff',x,y,w/2,1)}})};
K.s6=()=>{at(203,()=>{for(const x of[206,215]){r(INK,x-1,195,8,7);r('#e2394a',x,196,6,5);r('#ffb0b8',x,196,6,1)}});at(195,()=>{box('#fff6e0',597,164,17,14);lines(599,167,13,3,3,'#e07a2a')})};
// ================= 第4章
K.yagura=()=>at(253,()=>{for(const[x,c]of[[632,'#8fb4ff'],[641,'#ffb0c8']]){r(INK,x-1,210,8,8);r(c,x,211,6,6);r('#fff',x,211,6,1)}});
K.t1=()=>at(216,()=>lines(1106,167,44,6,5,'#5a4a78'));
K.t2=()=>at(195,()=>{for(const[x,y]of[[156,118],[164,140],[179,120],[176,136],[160,130]]){r('#c8a070',x,y,3,2);r('#7a5030',x,y,1,1)}box('#fff6e0',520,158,32,20);ln('#e2394a',525,165,546,165);ln('#e2394a',546,165,542,161);ln('#e2394a',525,172,546,172);ln('#e2394a',525,172,529,176);box('#7a4028',1096,157,70,20);r('#a05a38',1096,157,70,2);tx('はとの宿',1099,159,'#ffe9a8')});
K.t3=()=>{table('t3',179,256,'#5aa8e8','#2f68b8',(x,y)=>{plate(x+22,y,1);for(let i=0;i<8;i++)r('#c89040',x+15+(i*5)%14,y-2+(i%3),2,2);box('#fff',x+44,y-7,34,14);for(let i=0;i<4;i++)r('#8f88a8',x+46,y-5+i*3,30,1);r(INK,x+54,y-1,3,3);r(INK,x+56,y-6,1,6);r(INK,x+66,y-4,3,3);r(INK,x+68,y-7,1,4)});table('t3',719,256,'#ff6a3a','#c83020',(x,y)=>{for(let i=0;i<5;i++){const X=x+10+i*16;if(i<4){box('#fff',X,y-6,11,14);r(['#e2394a','#4f9ad0','#e0a030','#3f9a6a'][i],X+4,y-2,4,4);r(INK,X+7,y-6,1,6)}else{box('#7a3aa0',X,y-6,11,14);r('#c8a8ff',X+2,y-4,7,10);r('#7a3aa0',X+4,y-1,3,4)}}})};
// ================= 第5章
K.u1=()=>at(289,()=>{lines(200,242,34,3,5,'#5a4a78');r('#8a80a8',205,262,26,1);r('#8a80a8',205,265,18,1)});
K.u2=()=>at(201,()=>{box('#fff6e0',988,150,74,34);tx('しずかに',993,151);for(let i=0;i<9;i++)for(let j=0;j<3;j++)if((i*5+j*3)%4)r('#4a3f6a',995+i*7+(j%2)*2,172+j*3,1,1)});
const dress=(x,y,h,w)=>{r(INK,x-4,y-1,9,h*.4+2);r('#2a3a90',x-3,y,7,h*.4);for(let j=0;j<h*.6;j++){const q=Math.round(4+w*j/(h*.6));r(INK,x-q-1,y+h*.4+j,q*2+3,1);r('#2a3a90',x-q,y+h*.4+j,q*2+1,1)}r('#5a70d8',x-3,y,2,h*.4);r('#ff9ab0',x-3,y+h*.4-1,7,2);star(x-5,y+h*.7);star(x+4,y+h*.8);star(x,y+h*.55)};
K.u3=()=>{hide(o=>is(o,59,175));at(236,()=>{r('rgba(60,20,10,.4)',62,232,88,4);for(const x of[60,147]){r(INK,x-1,176,5,58);r('#9aa6c0',x,177,3,56)}r(INK,58,175,94,5);r('#c0cade',59,176,92,3);for(const x of[88,124])r('#9aa6c0',x,179,1,4);dress(88,183,44,11);dress(124,183,28,7)});at(221,()=>{box('#fff6e0',922,142,17,14);r('#a8d4e8',923,143,15,8);r('#a06a44',923,151,15,4);girl(928,149,'#4a3a68','#2a3a90');girl(934,150,'#6a4a3a','#2a3a90')});at(433,()=>{box('#fff6e0',198,403,28,14);lines(200,406,23,3,4,'#b03048')})};
K.u4=()=>{at(209,()=>{box('#7a4a28',428,97,144,56);r('#1f4a40',431,100,138,50);r('#2a5a4c',431,100,138,2);tx('本番まで',436,104,'#eaf4ea');tx('あと',452,125,'#eaf4ea');tx('分',538,125,'#eaf4ea');for(let i=0;i<26;i++){g.globalAlpha=.28;r('#eaf4ea',488+(i*17)%42,124+(i*7)%20,9,2)}g.globalAlpha=1;r('#e0a030',430,152,140,2)});
  for(const[x,k]of[[243,0],[705,1]])at(406,()=>{for(let i=0;i<34;i++){const X=x+5+i,Y=349-Math.round(i*.25)-7;r(i===17?'#c8b890':'#fff6e0',X,Y,1,15);if(i!==17&&i%2)for(let j=0;j<3;j++)r('#8f88a8',X,Y+3+j*4,1,1)}if(k){ln('#e2394a',x+24,346,x+36,342);ln('#e2394a',x+24,350,x+34,347)}else{for(let i=18;i<34;i++){const X=x+5+i,Y=342-Math.round(i*.25);r('#cd7226',X,Y,1,15);if(i%3===0)r('#fff6e0',X-(i<21?1:0),Y+(i*5)%14,1,2)}}})};
K.u5=()=>{at(401,()=>{for(const x of[738,770]){box('#fff',x-1,373,15,10);r('#e2394a',x-1,373,15,3);lines(x+1,378,10,2,3)}});at(209,()=>{for(let i=0;i<3;i++){const x=1062+i*21,y=184,c='#3a2f68';r(c,x,y,9,8);for(let q=0;q<4;q++)r(c,x+q*2+(q>1?1:0),y-7+(q===0||q===3?2:0),2,8);r(c,x-3,y+1,3,4)}})};
hook(id=>{R.unl=R.lid=R.pb=R.hole=R.led=R.lk=R.unl=0;const k=K[id];if(k)k(G.s)});
