(()=>{var kd=Object.defineProperty;var zd=(n,t)=>{for(var e in t)kd(n,e,{get:t[e],enumerable:!0})};var Xt=(n,t,e)=>n<t?t:n>e?e:n,cn=(n,t,e)=>n+(t-n)*e;function $l(n){let t=n>>>0||1;return()=>{t+=1831565813;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var $=15,It=13,Ye=20,Gs=125,ii=24,Ra=4,ki=9,fs=120,Pr=88,Zl=fs*1e3/Ye,hn=Pr*1e3/Ye;function qh(n){fs=(n||2)*60,Pr=fs-32,Zl=fs*1e3/Ye,hn=Pr*1e3/Ye}var ni=1,Mn=2,xi=3,Ws=4,ce=[0,0,1,0,-1],fe=[0,-1,0,1,0],ee={fire:1,bomb:2,speed:3,kick:4,pierce:5,max:6,glove:7,remote:8,line:9,skull:10,wall:11};var Jl={1:"#ff9d4a",2:"#5a6cff",3:"#3ec1d3",4:"#7ad04c",5:"#d0457f",6:"#ffcf3a",7:"#f2b84b",8:"#3d8be0",9:"#9a6ae0",10:"#5a5368",11:"#c0603c"},Kl=["\u8DB3\u304C \u304A\u305D\u304F\u306A\u308B","\u8DB3\u304C \u306F\u3084\u3059\u304E\u308B","\u30DC\u30E0\u304C \u304B\u3063\u3066\u306B\u51FA\u308B","\u30DC\u30E0\u304C \u7F6E\u3051\u306A\u3044","\u64CD\u4F5C\u304C \u3055\u304B\u3055\u307E","\u706B\u529B\u304C 1\u306B\u306A\u308B"],si=[{name:"\u30DD\u30F3\u30BF",c:"#e0793a"},{name:"\u30DF\u30DF",c:"#ff8fae"},{name:"\u30B1\u30ED",c:"#57c262"},{name:"\u30DA\u30F3",c:"#3d4d8c"},{name:"\u30E2\u30B0",c:"#8a6fc0"},{name:"\u30B3\u30F3",c:"#ff9a3c"},{name:"\u30D2\u30CE",c:"#d8322f"},{name:"\u30AC\u30AA",c:"#2fc4bc"}],Lr=["#e2483b","#2f7fe0","#2aa55a","#e9a21b","#9b59d0","#6d6d6d"],Ia=[[1,1],[13,11],[13,1],[1,11]],en=[{name:"\u306F\u3089\u3063\u3071",desc:"\u3057\u304B\u3051\u306A\u3057\u3002\u304D\u307B\u3093\u306E \u5E83\u5834",look:1,dens:.72},{name:"\u307E\u3093\u306A\u304B\u5E83\u5834",desc:"\u307E\u3093\u306A\u304B\u304C \u3072\u3089\u3051\u305F \u5E02\u5834",look:2,dens:.74,open:[5,4,9,8]},{name:"\u30EF\u30FC\u30D7\u901A\u8DEF",desc:"\u5149\u306E\u8F2A\u3067 \u53CD\u5BFE\u304C\u308F\u3078 \u3068\u3076",look:3,dens:.7,warps:[[3,6,11,6],[7,1,7,11]]},{name:"\u3086\u304D\u306E\u3068\u308A\u3067",desc:"\u6C37\u306E\u4E0A\u306F \u3059\u3079\u308B",look:4,dens:.62,walls:[[4,3],[10,3],[4,9],[10,9]],ice:[[3,3,11,9]]},{name:"\u30DC\u30E0\u307E\u3064\u308A",desc:"\u3055\u3044\u3057\u3087\u304B\u3089 \u706B\u529B3\u30FB\u30DC\u30E03",look:5,dens:.5,rich:1},{name:"\u304B\u3089\u304F\u308A\u5DE5\u5834",desc:"\u30D9\u30EB\u30C8\u30B3\u30F3\u30D9\u30A2\u3067 \u6D41\u3055\u308C\u308B\u3002\u3068\u304D\u3069\u304D \u9006\u56DE\u308A",look:6,dens:.62,belts:1}],Wh=[[ee.fire,30],[ee.bomb,30],[ee.speed,20],[ee.kick,9],[ee.pierce,5],[ee.max,4],[ee.glove,8],[ee.remote,4],[ee.line,5],[ee.skull,5],[ee.wall,4]];function Vd(){let n=[],t=1,e=1,i=$-2,s=It-2;for(;t<=i&&e<=s;){for(let r=t;r<=i;r++)n.push(e*$+r);for(let r=e+1;r<=s;r++)n.push(r*$+i);if(s>e)for(let r=i-1;r>=t;r--)n.push(s*$+r);if(i>t)for(let r=s-1;r>e;r--)n.push(r*$+t);t++,e++,i--,s--}return n}var zi=Vd(),Xh=(()=>{let n=[];for(let t=3;t<11;t++)n.push([t,3,2]);for(let t=3;t<9;t++)n.push([11,t,3]);for(let t=11;t>3;t--)n.push([t,9,4]);for(let t=9;t>3;t--)n.push([3,t,1]);return n})(),jl=26,Hd=800,Yh=(n,t)=>n?Math.floor(Math.max(0,t)/Hd)%2?[0,3,4,1,2][n]:n:0;function $h(n,t){let e=en[n]||en[0],i=$l(t),s=new Uint8Array($*It),r=new Uint8Array($*It),a=new Uint8Array($*It);for(let u=0;u<It;u++)for(let h=0;h<$;h++){let f=u*$+h;(h===0||u===0||h===$-1||u===It-1||h%2===0&&u%2===0)&&(s[f]=ni)}let o=new Uint8Array($*It),l=new Uint8Array($*It);if(e.ice)for(let[u,h,f,d]of e.ice)for(let g=h;g<=d;g++)for(let x=u;x<=f;x++)o[g*$+x]=1;if(e.belts)for(let[u,h,f]of Xh)l[h*$+u]=f;if(e.walls)for(let[u,h]of e.walls)s[h*$+u]=ni;for(let[u,h]of Ia)for(let[f,d]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]]){let g=u+f,x=h+d;g>0&&x>0&&g<$-1&&x<It-1&&(Math.abs(f)+Math.abs(d)<2||i()<0)&&(a[x*$+g]=1)}if(e.open){let[u,h,f,d]=e.open;for(let g=h;g<=d;g++)for(let x=u;x<=f;x++)a[g*$+x]=1}if(e.belts)for(let[u,h]of Xh)!s[h*$+u]&&i()<.45&&(a[h*$+u]=1);if(e.warps)for(let u of e.warps){a[u[1]*$+u[0]]=1,a[u[3]*$+u[2]]=1;for(let h of[1,2,3,4])a[(u[1]+fe[h])*$+u[0]+ce[h]]=1,a[(u[3]+fe[h])*$+u[2]+ce[h]]=1}let c=Wh.reduce((u,h)=>u+h[1],0);for(let u=0;u<$*It;u++)if(!(s[u]||a[u]))if(i()<e.dens){if(s[u]=Mn,i()<.5){let h=i()*c;for(let[f,d]of Wh)if(h-=d,h<=0){r[u]=f;break}}}else i(),i();for(let u=0;u<$*It;u++)s[u]===ni&&(o[u]=l[u]=0);return{g:s,it:r,ice:o,belt:l,warps:e.warps||[]}}var Gd=globalThis.NetDB,Dr=(()=>{let n="";try{n=sessionStorage.getItem("bb_dev")||""}catch{}if(!n){n="d"+Math.random().toString(36).slice(2,8);try{sessionStorage.setItem("bb_dev",n)}catch{}}return n})(),R={db:null,code:"",online:!1,host:!1,meta:null,players:{},states:{},buf:{},L:[],seenMeta:!1,name:Gd?.name.get()||"\u30D7\u30EC\u30A4\u30E4\u30FC"+(100+Math.floor(Math.random()*900)),err:"",local:{},rooms:[]},L={active:!1,n:-1,map:null,sim:null,EV:[],EVID:new Set,snaps:[],me:{},seq:0,parts:[],boomed:new Set,dead:{},fx:[],menu:!1,res:null,shake:0},Vt={ev(){},me(){},sfx(){},wake(){}},q={scr:"title"};function jh(n){return{tick:0,g:n.g.slice(),it:n.it.slice(),fl:new Int32Array($*It).fill(-1),fo:new Int8Array($*It).fill(-1),burn:new Int32Array($*It),bombs:[],ei:0}}function sc(n){return{tick:n.tick,g:n.g.slice(),it:n.it.slice(),fl:n.fl.slice(),fo:n.fo.slice(),burn:n.burn.slice(),bombs:n.bombs.map(t=>Object.assign({},t)),ei:n.ei}}function Wd(n){return{tick:n.tick,g:n.g.slice(),it:n.it.slice(),fl:n.fl.slice(),fo:n.fo.slice(),burn:n.burn.slice(),bombs:n.bombs.map(t=>Object.assign({},t)),ei:n.ei}}function Xd(n,t){return n.tk-t.tk||(n.id<t.id?-1:n.id>t.id?1:0)}function qs(n){if(L.EVID.has(n.id))return;if(L.EVID.add(n.id),n.k==="v"){delete L.dead[n.pid],Vt.ev("revive",{pid:n.pid});return}if(n.k==="d"){if(!L.dead[n.pid]){L.dead[n.pid]={tk:n.tk,by:n.by||""},Vt.ev("dead",{pid:n.pid,by:n.by||"",x:n.x,y:n.y});let i=L.me[n.by];i&&i.gh&&R.meta&&R.meta.ghost&&R.meta.rd&&R.meta.rd.ph==="play"&&n.x!=null&&setTimeout(()=>Jd(n.by,i,n.x,n.y),0)}return}let t=L.EV.length;for(;t>0&&Xd(L.EV[t-1],n)>0;)t--;L.EV.splice(t,0,n);let e=L.sim;if(n.tk<e.tick){let i=L.snaps[0];for(let o of L.snaps)o.tick<=n.tk&&(i=o);let s=e.tick,r=Wd(i),a=0;for(;a<L.EV.length&&L.EV[a].tk<r.tick;)a++;for(r.ei=a,L.sim=r,L.replay=!0;L.sim.tick<s;)rc(L.sim);L.replay=!1,L.snaps=L.snaps.filter(o=>o.tick<=i.tick)}else t<e.ei&&e.ei++}function nn(n,t){for(let e of n.bombs)if(!e.air&&e.y*$+e.x===t)return e;return null}var tc=n=>1+((n-1)%($-2)+($-2))%($-2),ec=n=>1+((n-1)%(It-2)+(It-2))%(It-2);function Pa(n,t){let e=0;for(let i of n.bombs)i.pid===t&&!i.gh&&e++;return e}function Zh(n,t,e){if(t<0||e<0||t>=$||e>=It)return!0;let i=e*$+t;return n.g[i]!==0||n.it[i]&&n.g[i]===0||!!nn(n,i)}function qd(n,t,e){let i=t.y*$+t.x;if(t.k==="b"||t.k==="t"){if(t.x<1||t.y<1||t.x>$-2||t.y>It-2||n.g[i]!==0||nn(n,i)||t.k==="b"&&Pa(n,t.pid)>=(t.cap||1))return;let s=L.oidx[t.pid]!=null?L.oidx[t.pid]:-1;n.bombs.push({id:t.id,pid:t.pid,x:t.x,y:t.y,px:t.x,py:t.y,f:t.f||2,pc:t.pc?1:0,tk:e+(t.k==="t"?Gs-25:t.rc?500:Gs),rc:t.rc?1:0,mv:0,mt:e,oi:s,gh:t.k==="t"?1:0,born:e,air:0}),n.it[i]&&(n.it[i]=0)}else if(t.k==="k"){let s=n.bombs.find(r=>r.id===t.bid);s&&!s.air&&!s.mv&&s.x===t.x&&s.y===t.y&&(s.mv=t.dir,s.mt=e,s.kp=t.pid)}else if(t.k==="s"){let s=n.bombs.find(r=>r.id===t.bid);s&&s.mv&&s.kp===t.pid&&(s.mv=0,s.mt=e)}else if(t.k==="r"){let s=n.bombs.find(r=>r.id===t.bid);s&&s.pid===t.pid&&s.rc&&!s.air&&s.tk>e&&(s.tk=e)}else if(t.k==="p"){let s=n.bombs.find(r=>r.id===t.bid);s&&!s.air&&s.x===t.x&&s.y===t.y&&(s.fx=s.x,s.fy=s.y,s.x=tc(s.x+ce[t.dir]*3),s.y=ec(s.y+fe[t.dir]*3),s.pdir=t.dir,s.mv=0,s.at0=e,s.air=e+20,s.thr=0,s.tk<e+45&&(s.tk=e+45))}else if(t.k==="h"){let s=n.bombs.find(r=>r.id===t.bid);s&&!s.air&&s.x===t.x&&s.y===t.y&&(s.held=t.pid,s.left=Math.max(30,s.tk-e),s.air=1e9,s.tk=1e9,s.mv=0,s.ht=e)}else if(t.k==="q"){let s=n.bombs.find(r=>r.id===t.bid);s&&s.held&&(s.held="",s.fx=t.x,s.fy=t.y,s.x=tc(t.x+ce[t.dir]*t.n),s.y=ec(t.y+fe[t.dir]*t.n),s.pdir=t.dir||3,s.at0=e,s.air=e+(t.n?24:8),s.thr=1,s.tk=e+Math.max(s.left,s.air-e+26))}else if(t.k==="x"){let s=$l(t.sd||1),r=[];for(let a=1;a<It-1;a++)for(let o=1;o<$-1;o++){let l=a*$+o;n.g[l]===0&&!n.it[l]&&!nn(n,l)&&n.fl[l]<=e&&r.push(l)}for(let a of t.its||[]){if(!r.length)break;let o=Math.floor(s()*r.length);n.it[r[o]]=a,r.splice(o,1)}}else t.k==="g"&&n.g[i]===0&&n.it[i]&&(n.it[i]=0)}function Xs(n,t,e,i){n.fl[t]<e+ii&&(n.fl[t]=e+ii),n.fo[t]=i}function Yd(n,t,e){let i=n.bombs.indexOf(t);i>=0&&n.bombs.splice(i,1);let s=t.y*$+t.x;Xs(n,s,e,t.oi);let r=[s],a=[0,0,0,0,0];for(let o=1;o<=4;o++)for(let l=1;l<=t.f;l++){let c=t.x+ce[o]*l,u=t.y+fe[o]*l;if(c<0||u<0||c>=$||u>=It)break;let h=u*$+c,f=n.g[h];if(f===ni||f===xi)break;if(a[o]=l,f===Mn){if(n.g[h]=Ws,n.burn[h]=e+ii,Xs(n,h,e,t.oi),r.push(h),t.pc)continue;break}if(f===Ws){if(Xs(n,h,e,t.oi),r.push(h),t.pc)continue;break}let d=nn(n,h);if(d){d.tk>e+1&&(d.tk=e+1),Xs(n,h,e,t.oi),r.push(h);break}if(n.it[h]){let g=n.it[h];n.it[h]=0,Xs(n,h,e,t.oi),r.push(h),L.replay||Vt.ev("burnit",{c:h,k:g});break}Xs(n,h,e,t.oi),r.push(h)}if(!L.replay&&!L.boomed.has(t.id)){L.boomed.add(t.id),Vt.ev("boom",{b:t,cells:r,t:e,arms:a});for(let o of r)n.g[o]===Ws&&n.burn[o]===e+ii&&Vt.ev("blk",{c:o})}}var Qh=(n,t,e)=>L.map.belt[t]?Yh(L.map.belt[t],e):0;function rc(n){let t=n.tick;for(;n.ei<L.EV.length&&L.EV[n.ei].tk<=t;)qd(n,L.EV[n.ei],t),n.ei++;for(let i of n.bombs){if(!i.mv||t-i.mt<Ra)continue;let s=i.x+ce[i.mv],r=i.y+fe[i.mv];if(i.px=i.x,i.py=i.y,Zh(n,s,r)){i.mv=0,i.mt=t;continue}i.x=s,i.y=r,i.mt=t}if(L.map.hasBelt)for(let i of n.bombs){if(i.mv||i.air)continue;let s=Qh(n,i.y*$+i.x,t);if(!s){i.bt=0;continue}if(!i.bt){i.bt=t,i.px=i.x,i.py=i.y;continue}if(t-i.bt<jl)continue;i.bt=t,i.px=i.x,i.py=i.y;let r=i.x+ce[s],a=i.y+fe[s];Zh(n,r,a)||(i.x=r,i.y=a)}for(let i=n.bombs.length-1;i>=0;i--){let s=n.bombs[i];s.held&&t-s.ht>400&&n.bombs.splice(i,1)}for(let i of n.bombs){if(!i.air||t<i.air)continue;let s=i.y*$+i.x;n.g[s]!==0||nn(n,s)?(i.fx=i.x,i.fy=i.y,i.x=tc(i.x+ce[i.pdir]),i.y=ec(i.y+fe[i.pdir]),i.at0=t,i.air=t+6,i.tk<t+12&&(i.tk=t+12)):(i.air=0,n.it[s]&&(n.it[s]=0),L.replay||Vt.ev("landb",{x:i.x,y:i.y,id:i.id}))}for(let i of n.bombs){if(i.air)continue;let s=i.y*$+i.x;n.fl[s]>t&&i.tk>t&&(i.tk=t)}let e=n.bombs.filter(i=>!i.air&&i.tk<=t).sort((i,s)=>i.id<s.id?-1:1);for(let i of e)Yd(n,i,t);for(let i=0;i<$*It;i++)n.g[i]===Ws&&n.burn[i]<=t&&(n.g[i]=0);if(t>=hn&&(t-hn)%ki===0){let i=(t-hn)/ki;if(i<zi.length){let s=zi[i];n.g[s]!==ni&&(n.g[s]=xi,n.it[s]=0,n.fl[s]=-1,n.bombs=n.bombs.filter(r=>r.y*$+r.x!==s),L.replay||Vt.ev("press",{c:s}))}}n.tick=t+1,n.tick%25===0&&(L.snaps.push(sc(n)),L.snaps.length>40&&L.snaps.splice(1,1))}var nc=(n,t,e)=>t<0||e<0||t>=$||e>=It||n.g[e*$+t]!==0;function Ql(n,t,e,i){if(nc(n,e,i)&&!(t.wall&&e>0&&i>0&&e<$-1&&i<It-1&&n.g[i*$+e]===Mn))return!0;let s=nn(n,i*$+e);return!!(s&&!t.pass.has(s.id))}function ic(n){if(n.curse){if(n.curse.k===0)return 2;if(n.curse.k===1)return 7.5}return 3.4+n.spd*.55}function La(n){return{x:Math.round(n.x),y:Math.round(n.y)}}function Vi(n,t,e,i,s,r){let a=e==="x"?"y":"x",o=Math.round(t[e]),l=Math.round(t[a]),c=t[a]-l,u=e==="x"?o+i:l,h=e==="x"?l:o+i,f=Ql(n,t,u,h);if(!f||(t[e]-o)*i<-.02){if(Math.abs(c)>.001){let g=Math.min(Math.abs(c),s);if(t[a]-=Math.sign(c)*g,Math.abs(c)>.3)return!0}let d=t[e]+i*s;return f&&(d=i>0?Math.min(d,o):Math.max(d,o)),t[e]=d,!0}if(Math.abs(c)>.12){let d=Math.sign(c),g=e==="x"?o+i:l+d,x=e==="x"?l+d:o+i,m=e==="x"?o:l+d,p=e==="x"?l+d:o;if(!Ql(n,t,g,x)&&!Ql(n,t,m,p))return t[a]+=d*Math.min(s,Math.abs(d-c)),!0}if(t.kick&&!t.drift&&Math.abs(t[e]-o)<.12){let d=nn(n,h*$+u);d&&!d.mv&&!d.kickSent&&(d.kickSent=1,un({k:"k",bid:d.id,dir:e==="x"?i>0?2:4:i>0?3:1,x:d.x,y:d.y}),Vt.me("kick",r))}return t[e]=i>0?Math.min(t[e],o):Math.max(t[e],o),!1}function tu(n,t,e,i){let s=L.sim;if(!t.al)return;t.inv>0&&(t.inv-=i),t.curse&&(t.curse.t-=i,t.curse.t<=0?t.curse=null:t.curse.k===4&&(e={x:-e.x,y:-e.y,pref:e.pref,bomb:e.bomb,b:e.b}));let r=ic(t)*i;for(let v of s.bombs)Math.abs(t.x-v.x)<.9&&Math.abs(t.y-v.y)<.9&&t.pass.add(v.id);for(let v of[...t.pass]){let _=s.bombs.find(y=>y.id===v);(!_||Math.abs(t.x-_.x)>=.9||Math.abs(t.y-_.y)>=.9)&&t.pass.delete(v)}t.kb&&(e={...e,x:0,y:0});let a=La(t),o=a.y*$+a.x,l=L.map.ice[o]&&!nc(s,a.x,a.y);if(L.map.hasBelt){let v=Qh(s,o,s.tick);if(v){t.drift=1;let _=1e3/Ye/jl*i;ce[v]?Vi(s,t,"x",ce[v],_,n):Vi(s,t,"y",fe[v],_,n),t.drift=0,t.bd=v}else t.bd=0}let c=!1,u=e.x,h=e.y;if(t.slip=0,l){t.sl||(t.sl={x:0,y:0,m:0});let v=t.sl,_=u&&h?e.pref==="x"?u:0:u,y=u&&h&&e.pref==="x"?0:h;if(_||y?_===v.x&&y===v.y||v.m<=.02?(v.x=_,v.y=y,v.m=Math.min(1.12,v.m+i*4.2)):_===-v.x&&y===-v.y?(v.m-=i*3.4,t.slip=1,v.m<=0&&(v.x=_,v.y=y,v.m=.05)):(v.x?Math.abs(t.y-a.y)+Math.abs(t.x-a.x):Math.abs(t.x-a.x)+Math.abs(t.y-a.y))<.14||v.m<.3?(v.x=_,v.y=y,v.m=Math.max(.45,v.m*.75)):t.slip=1:(v.m-=i*.95,t.slip=v.m>.1?1:0),v.m>.02){let T=r*v.m,E=v.x?Vi(s,t,"x",v.x,T,n):Vi(s,t,"y",v.y,T,n);E||(v.m=0),c=E,t.dir=v.x?v.x>0?2:4:v.y>0?3:1,(_||y)&&(t.dir=_?_>0?2:4:y>0?3:1)}else v.m=0;!c&&(_||y)&&(t.dir=_?_>0?2:4:y>0?3:1,v.m<=0&&(v.x=_,v.y=y)),u=h=0,t.mvIce=1}else t.mvIce=0,t.sl&&(t.sl.m>.3&&!u&&!h?(u=t.sl.x,h=t.sl.y,t.sl.m-=i*5):t.sl.m=0);if(u||h){let v=u&&h?e.pref==="x"?"x":"y":u?"x":"y";v==="x"?(c=Vi(s,t,"x",u,r,n),!c&&h&&(c=Vi(s,t,"y",h,r,n))):(c=Vi(s,t,"y",h,r,n),!c&&u&&(c=Vi(s,t,"x",u,r,n))),t.dir=v==="x"?u>0?2:4:h>0?3:1,c||(t.dir=u&&!h?u>0?2:4:h&&!u?h>0?3:1:t.dir)}t.mv=c,c&&(t.an+=i*ic(t)),t.x=Xt(t.x,1,$-2),t.y=Xt(t.y,1,It-2);let f=La(t),d=f.y*$+f.x;if(t.wcd>0)L.map.warps.some(v=>v[0]===f.x&&v[1]===f.y||v[2]===f.x&&v[3]===f.y)||(t.wcd=0);else for(let v of L.map.warps){let _=null;if(v[0]===f.x&&v[1]===f.y&&Math.abs(t.x-f.x)<.2&&Math.abs(t.y-f.y)<.2?_=[v[2],v[3]]:v[2]===f.x&&v[3]===f.y&&Math.abs(t.x-f.x)<.2&&Math.abs(t.y-f.y)<.2&&(_=[v[0],v[1]]),_&&!nn(s,_[1]*$+_[0])){t.x=_[0],t.y=_[1],t.wcd=1,Vt.ev("warp",{pid:n,x0:f.x,y0:f.y,x1:_[0],y1:_[1]});break}}if(s.g[d]===0&&s.it[d]){let v=s.it[d];s.it[d]=0,un({k:"g",x:f.x,y:f.y}),$d(t,v),Vt.ev("get",{pid:n,k:v,x:f.x,y:f.y})}let g=t.curse?t.curse.k:-1,x=g===5?1:t.fire;if(g===2&&(e.bomb=!0),g===3&&(e.bomb=!1),e.bomb){let v=nn(s,d);if(v&&v.pid===n&&t.line&&!t.cpu){let _=t.cap-Pa(s,n)-(L.pendB[n]||0),y=f.x,T=f.y,E=0;for(;_>0;){y+=ce[t.dir],T+=fe[t.dir];let C=T*$+y;if(nc(s,y,T)||nn(s,C)||s.it[C])break;un({k:"b",x:y,y:T,f:x,pc:t.pc,cap:t.cap,rc:t.remote?1:0},n),_--,E++}E&&Vt.me("place",n)}else s.g[d]===0&&!v&&Pa(s,n)<t.cap&&s.fl[d]<=s.tick?(un({k:"b",x:f.x,y:f.y,f:x,pc:t.pc,cap:t.cap,rc:t.remote&&!t.cpu?1:0},n),t.pass.add(eu),Vt.me("place",n)):!t.cpu&&e.press&&Vt.me("no",n)}if(t.carry=s.bombs.some(v=>v.held===n)?1:0,e.b){let v=s.bombs.find(_=>_.held===n);if(v)s.tick-v.ht>8&&(un({k:"q",bid:v.id,x:f.x,y:f.y,dir:t.dir,n:4},n),Vt.me("throw",n),t.carry=0);else{let _=f.x+ce[t.dir],y=f.y+fe[t.dir],T=t.glove?nn(s,d):null,E=t.glove?nn(s,y*$+_):null,C=s.bombs.filter(U=>U.pid===n&&U.rc&&!U.air).sort((U,w)=>U.born-w.born);if(T&&!T.mv)un({k:"h",bid:T.id,x:T.x,y:T.y},n),Vt.me("lift",n),t.carry=1;else if(E&&!E.mv)un({k:"p",bid:E.id,dir:t.dir,x:E.x,y:E.y},n),Vt.me("punch",n);else if(C.length)un({k:"r",bid:C[0].id},n),Vt.me("remote",n);else{let U=s.bombs.find(w=>w.mv&&w.kp===n);U?(un({k:"s",bid:U.id},n),Vt.me("stop",n)):t.cpu||Vt.me("no",n)}}}let m=s.fl[d]>s.tick-1,p=s.g[d]===xi;if(m&&!(t.inv>0)||p){let v=s.fo[d],_=m&&v>=0&&L.order[v]||"";Zd(n,t,_)}}function $d(n,t){if(t===ee.skull){n.curse={k:Math.floor(Math.random()*Kl.length),t:10},n.msg={t:Kl[n.curse.k],a:2};return}t===ee.glove?n.glove=1:t===ee.wall?n.wall=1:t===ee.remote?n.cpu||(n.remote=1):t===ee.line?n.line=1:t===ee.fire?n.fire=Math.min(8,n.fire+1):t===ee.bomb?n.cap=Math.min(8,n.cap+1):t===ee.speed?n.spd=Math.min(5,n.spd+1):t===ee.kick?n.kick=1:t===ee.pierce?n.pc=1:t===ee.max&&(n.fire=8)}var eu="";L.pendB={};function un(n,t){let e=L.sim,i=t||n.pid||L.curPid;n.pid=i,n.tk=Math.max(e.tick,ri()+1);let s=i.replace(/[^A-Za-z0-9-]/g,"")+"_"+L.seq+++Math.random().toString(36).slice(2,5);(n.k==="b"||n.k==="t")&&(eu=s);let r=Object.assign({},n);R.db.set(kt("e/"+L.n+"/"+s),r),n.id=s,qs(n)}function Zd(n,t,e){if(!t.al)return;t.al=0,t.dt=performance.now();let i=La(t),s=[];for(let a=t.base;a<t.fire&&a<8;a++)s.push(ee.fire);for(let a=t.bcap;a<t.cap;a++)s.push(ee.bomb);for(let a=0;a<t.spd;a++)s.push(ee.speed);t.kick&&s.push(ee.kick),t.pc&&s.push(ee.pierce),t.glove&&s.push(ee.glove),t.remote&&s.push(ee.remote),t.line&&s.push(ee.line),t.wall&&s.push(ee.wall),s.length&&un({k:"x",its:s.slice(0,10),sd:Math.floor(Math.random()*1e9)},n);let r=L.sim.bombs.find(a=>a.held===n);r&&un({k:"q",bid:r.id,x:i.x,y:i.y,dir:t.dir,n:0},n),un({k:"d",by:e===n?"":e,x:i.x,y:i.y},n),L.dead[n]={tk:L.sim.tick,by:e},R.meta&&R.meta.ghost&&(t.gh=1,t.gp=Kd(t),t.gcd=2.5)}function Jd(n,t,e,i){t.al||!t.gh||(t.al=1,t.gh=0,t.x=e,t.y=i,t.fire=t.base,t.cap=t.bcap,t.spd=0,t.kick=t.pc=t.glove=t.remote=t.line=t.wall=0,t.carry=0,t.curse=null,t.inv=2,t.pass=new Set,un({k:"v"},n),t.msg={t:"\u3075\u3063\u304B\u3064\uFF01",a:2})}var Xn=(()=>{let n=[];for(let t=1;t<$-1;t++)n.push([t,0,3]);for(let t=1;t<It-1;t++)n.push([$-1,t,4]);for(let t=$-2;t>=1;t--)n.push([t,It-1,1]);for(let t=It-2;t>=1;t--)n.push([0,t,2]);return n})();function Kd(n){let t=0,e=1e9;return Xn.forEach((i,s)=>{let r=Math.abs(i[0]-n.x)+Math.abs(i[1]-n.y);r<e&&(e=r,t=s)}),t}function Ys(n){let t=Xn.length,e=(n.gp%t+t)%t,i=Xn[Math.floor(e)],s=Xn[(Math.floor(e)+1)%t],r=e-Math.floor(e);return{x:cn(i[0],s[0],r),y:cn(i[1],s[1],r),d:i[2]}}function nu(n){let t=Ys(n),e=Math.round(t.x),i=Math.round(t.y),s=L.sim;for(let r=3;r<=6;r++){let a=e+ce[t.d]*r,o=i+fe[t.d]*r;if(a<1||o<1||a>$-2||o>It-2)break;let l=o*$+a;if(s.g[l]===0&&!nn(s,l))return{x:a,y:o}}return null}function iu(n,t,e,i){if(!t.gh)return;t.gcd-=i;let s=Xn.length,r=Ys(t),a=0;if(e.x||e.y){let o=Xn[Math.floor((t.gp%s+s)%s)],l=Xn[(Math.floor((t.gp%s+s)%s)+1)%s],c=l[0]-o[0],u=l[1]-o[1],h=c*e.x+u*e.y;a=h>0?1:h<0?-1:e.x||e.y}if(t.gp=(t.gp+a*i*5+s)%s,t.mv=!!a,a&&(t.an+=i*5),e.bomb&&t.gcd<=0){let o=nu(t);o&&(t.gcd=4,un({k:"t",x:o.x,y:o.y,f:2},n),Vt.ev("arc",{pid:n,x0:r.x,y0:r.y,x1:o.x,y1:o.y}))}}function Da(n,t){let e=new Int32Array($*It).fill(1e9),i=n.tick;for(let a=0;a<$*It;a++)n.fl[a]>=i&&(e[a]=i);let s=n.bombs.filter(a=>!a.held).map(a=>({x:a.x,y:a.y,f:a.f,pc:a.pc,tk:a.mv?i+8:a.rc?Math.min(a.tk,i+40):a.tk}));t&&s.push(t),s.sort((a,o)=>a.tk-o.tk);for(let a=0;a<s.length;a++){let o=s[a],l=o.tk,c=u=>{e[u]>l&&(e[u]=l)};c(o.y*$+o.x);for(let u=1;u<=4;u++)for(let h=1;h<=o.f;h++){let f=o.x+ce[u]*h,d=o.y+fe[u]*h,g=d*$+f,x=n.g[g];if(x===ni||x===xi)break;c(g);let m=s.findIndex((p,v)=>v>a&&p.x===f&&p.y===d);if(m>=0){s[m].tk>l+1&&(s[m].tk=l+1,s.sort((p,v)=>p.tk-v.tk));break}if((x===Mn||x===Ws)&&!o.pc)break}}let r=Math.max(0,Math.floor((i-hn)/ki));if(i>=hn-150)for(let a=r;a<Math.min(zi.length,r+14);a++){let o=hn+a*ki,l=zi[a];e[l]>o&&(e[l]=o)}return e}var su=0;function jd(n,t,e){return(n.g[t]===0||su&&n.g[t]===Mn&&t%$>0&&t%$<$-1&&t>=$&&t<$*(It-1))&&(!nn(n,t)||t===e)}function ds(n,t,e,i,s,r){let a=new Int32Array($*It).fill(-2),o=new Int32Array($*It).fill(1e9),l=[t];a[t]=-1,o[t]=0;let c=n.tick;for(let u=0;u<l.length;u++){let h=l[u];if(s(h,o[h]))return{c:h,prev:a,dist:o};let f=h%$,d=h/$|0;for(let g=1;g<=4;g++){let x=(d+fe[g])*$+f+ce[g];if(a[x]!==-2||!jd(n,x,t))continue;let m=c+(o[h]+1)*i;e[x]<1e9&&(r||m+i>=e[x]-2&&m<=e[x]+ii+2)||(a[x]=h,o[x]=o[h]+1,l.push(x))}}return null}function Jh(n){let t=[],e=n.c;for(;n.prev[e]>=0;)t.unshift(e),e=n.prev[e];return t}function ru(n){let t=[];for(let e of L.order){if(e===n||L.dead[e])continue;let i=_i(e);i&&!i.gh&&t.push(Math.round(i.y)*$+Math.round(i.x))}return t}function Kh(n,t,e,i,s){let r=s%$,a=s/$|0;if(r!==t&&a!==e)return!1;if(r===t&&a===e)return!0;let o=r===t?a>e?3:1:r>t?2:4;for(let l=1;l<=i;l++){let c=t+ce[o]*l,u=e+fe[o]*l;if(n.g[u*$+c]!==0)return!1;if(c===r&&u===a)return!0}return!1}function au(n,t,e){let i=L.sim,s=t.cpu,r=s.lv,a={x:0,y:0,bomb:!1,pref:"x"},o=Math.ceil(50/ic(t)),l=La(t),c=l.y*$+l.x;s.t-=e;let u=[.45,.22,.1][r];su=t.wall?1:0;let h=Da(i),f=h[c]<1e9;if(s.t<=0||f&&!s.esc||s.path&&!s.path.length)if(s.t=u*(.7+Math.random()*.6),s.esc=!1,f){let d=ds(i,c,h,o,g=>h[g]>=1e9,!1);s.path=d?Jh(d):null,s.esc=!0}else{s.path=null;let d=ru(n),g=()=>{let p=Da(i,{x:l.x,y:l.y,f:t.fire,pc:t.pc,tk:i.tick+Gs});return!!ds(i,c,p,o,v=>p[v]>=1e9,!1)},x=Pa(i,n)<t.cap&&!nn(i,c),m=!1;if(x){let p=[1,2,3,4].some(_=>{let y=(l.y+fe[_])*$+l.x+ce[_];return i.g[y]===Mn});(d.some(_=>Kh(i,l.x,l.y,t.fire,_))&&Math.random()<[.35,.75,.95][r]||p&&Math.random()<[.5,.8,.9][r])&&(m=!0)}if(m&&g())a.bomb=!0,s.t=.05;else{let p=ds(i,c,h,o,_=>_!==c&&i.it[_]&&i.g[_]===0&&i.it[_]!==0,!0);p&&p.dist[p.c]>[5,9,14][r]&&(p=null);let v=[.15,.4,.7][r];!p&&(Math.random()<v||!L.sim.g.some(_=>_===Mn))&&d.length&&(p=ds(i,c,h,o,_=>d.some(y=>Kh(i,_%$,_/$|0,Math.min(t.fire,3),y))&&_!==c,!0)),p||(p=ds(i,c,h,o,_=>_!==c&&[1,2,3,4].some(y=>i.g[_+fe[y]*$+ce[y]]===Mn),!0)),!p&&d.length&&(p=ds(i,c,h,o,_=>_!==c&&d.includes(_),!0)),p||(p=ds(i,c,h,o,(_,y)=>y>=2&&Math.random()<.3,!0)),s.path=p?Jh(p):null}}if(s.path&&s.path.length){let d=s.path[0],g=d%$,x=d/$|0;if(Math.abs(t.x-g)<.08&&Math.abs(t.y-x)<.08)s.path.shift();else{let m=g-t.x,p=x-t.y;Math.abs(m)>Math.abs(p)?(a.x=Math.sign(m),Math.abs(p)>.05&&(a.y=Math.sign(p)),a.pref="x"):(a.y=Math.sign(p),Math.abs(m)>.05&&(a.x=Math.sign(m)),a.pref="y"),!s.esc&&h[d]<1e9&&h[d]-i.tick<o*2+ii&&(a.x=0,a.y=0,s.path=null,s.t=0)}}return a}function ou(n,t,e){let i={x:0,y:0,bomb:!1};t.cpuT=(t.cpuT||0)-e,t.cpuT<=0&&(t.cpuT=.6+Math.random(),t.cmv=Math.random()<.5?1:-1);let s=Ys(t),r=nu(t),a=ru(n);r&&a.some(c=>Math.abs(c%$-r.x)+Math.abs((c/$|0)-r.y)<=2)&&Math.random()<.5&&(i.bomb=!0);let o=Xn[Math.floor(t.gp)%Xn.length],l=Xn[(Math.floor(t.gp)+1)%Xn.length];return i.x=(l[0]-o[0])*t.cmv,i.y=(l[1]-o[1])*t.cmv,i}var Fr={},Ur={},fn={},Dn={};addEventListener("keydown",n=>{n.target.tagName==="INPUT"&&n.target.offsetParent!==null||(Fr[n.code]=!0,n.repeat||(Ur[n.code]=!0),["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Tab"].includes(n.code)&&n.preventDefault(),Vt.wake())});addEventListener("keyup",n=>{Fr[n.code]=!1});addEventListener("blur",()=>{for(let n in Fr)Fr[n]=!1});addEventListener("pointerdown",()=>Vt.wake());var ac={kb1:{l:["KeyA"],r:["KeyD"],u:["KeyW"],d:["KeyS"],a:["Space"],b:["KeyF","ShiftLeft","KeyE"],st:["Escape","KeyP"]},kb2:{l:["ArrowLeft"],r:["ArrowRight"],u:["ArrowUp"],d:["ArrowDown"],a:["Enter","Slash","Numpad0"],b:["ShiftRight","Period","Numpad1"],st:["Backspace"]}};var dn={},lu={};function Qd(){return L.active&&!Object.values(R.local).some(n=>n.dev==="kb2")}function cu(){let n={},t=a=>a.some(o=>Fr[o]||Ur[o]),e=a=>a.some(o=>Ur[o]),i=Qd();for(let a in ac){let o=ac[a];if(a==="kb1"&&i){let l=ac.kb2;o={l:o.l.concat(l.l),r:o.r.concat(l.r),u:o.u.concat(l.u),d:o.d.concat(l.d),a:o.a.concat(l.a),b:o.b.concat(l.b),st:o.st.concat(l.st)}}n[a]={x:(t(o.r)?1:0)-(t(o.l)?1:0),y:(t(o.d)?1:0)-(t(o.u)?1:0),a:t(o.a),b:t(o.b),st:t(o.st),ha:e(o.a),hb:e(o.b),hst:e(o.st),lr:o}}let s=navigator.getGamepads?navigator.getGamepads():[];for(let a of s){if(!a||!a.connected)continue;let o=Math.abs(a.axes[0])>.4?a.axes[0]:0,l=Math.abs(a.axes[1])>.4?a.axes[1]:0,c=f=>a.buttons[f]&&a.buttons[f].pressed,u=Xt((c(15)?1:0)-(c(14)?1:0),-1,1),h=Xt((c(13)?1:0)-(c(12)?1:0),-1,1);!u&&!h&&(Math.abs(o)>Math.abs(l)?u=Math.sign(o):l&&(h=Math.sign(l))),n["gp"+a.index]={x:u,y:h,a:c(0),b:c(1)||c(2)||c(3),st:c(9)}}n.touch={x:(fn.r||Dn.r?1:0)-(fn.l||Dn.l?1:0),y:(fn.d||Dn.d?1:0)-(fn.u||Dn.u?1:0),a:!!(fn.a||Dn.a),ha:!!Dn.a,b:!!(fn.b||Dn.b),hb:!!Dn.b,st:!1};let r=Object.values(n);n.any={x:Xt(r.reduce((a,o)=>a+o.x,0),-1,1),y:Xt(r.reduce((a,o)=>a+o.y,0),-1,1),a:r.some(a=>a.a),b:r.some(a=>a.b),st:r.some(a=>a.st),ha:r.some(a=>a.ha),hb:r.some(a=>a.hb),hst:r.some(a=>a.hst)};for(let a in n){let o=n[a],l=lu[a]||{};o.ha&&l.a&&(l.a=!1),o.hb&&l.b&&(l.b=!1),o.hst&&l.st&&(l.st=!1),o.pa=o.a&&!l.a,o.pbb=!!o.b&&!l.b,o.pst=o.st&&!l.st,o.lx=o.x,o.ly=o.y,o.x&&o.y?o.pref=l.x!==o.x?"x":l.y!==o.y?"y":l.pref||"x":o.pref=o.x?"x":"y";let c=(u,h)=>{let f=l[u+"T"]||0;return h===0?(o[u+"T"]=0,0):Math.sign(h)!==Math.sign(l[u]||0)?(o[u+"T"]=.28,h):(o[u+"T"]=f-1/60,o[u+"T"]<=0?(o[u+"T"]=.07,h):0)};o.px=c("x",o.x),o.py=c("y",o.y)}for(let a in Ur)delete Ur[a];for(let a in Dn)delete Dn[a];return lu=n,dn=n,n}function Ua(n){let t=R.local[n];return t&&dn[t.dev]||null}var hu=globalThis.NetDB,kt=n=>"r/"+R.code+(n?"/"+n:"");function fu(n){return!!R.local[n]||R.host&&n[0]==="c"}function du(){for(let n of R.L)try{n()}catch{}R.L=[],L.evOff&&(L.evOff(),L.evOff=null)}function ps(n,t,e){du(),R.db=n,R.code=t,R.host=e,R.meta=null,R.players={},R.states={},R.buf={},R.local={},R.seenMeta=!1,R.online=n.kind!=="mem",L.n=-1,e&&(R.online&&hu.hub.report("bomber",t),n.set(kt("m"),{host:Dr,hostName:R.name,st:"lobby",stage:0,target:2,time:2,cpu:R.online?0:3,lv:1,ghost:0,wins:{},t:n.now()}),n.dis(kt("m")),n.dis(kt("e")),n.dis(kt("s")),R.online&&(R.pub=hu.lobby.publish("bomber",t,{host:R.name,n:0,st:"lobby"}))),R.L.push(n.on(kt("m"),"value",(s,r)=>tp(r))),R.L.push(n.on(kt("p"),"value",(s,r)=>{R.players=r||{},R.host&&R.pub&&R.pub.update({n:Object.values(R.players).filter(a=>!a.cpu).length}),q.scr==="lobby"&&q.lobby()}));let i=(s,r)=>{if(!r||fu(s))return;R.states[s]=r;let a=R.buf[s]||(R.buf[s]=[]);(!a.length||a[a.length-1].t<r.t)&&(a.push(r),a.length>20&&a.shift())};R.L.push(n.on(kt("s"),"child_added",i),n.on(kt("s"),"child_changed",i)),e||setTimeout(()=>{R.code===t&&!R.seenMeta&&q.scr==="lobby"&&yi("\u90E8\u5C4B\u300C"+t+"\u300D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002\u30B3\u30FC\u30C9\u3092\u78BA\u304B\u3081\u3066\u304F\u3060\u3055\u3044\u3002")},5e3),q.lobby()}function yi(n){let t=R.db;if(t&&R.code){for(let i in R.local)t.remove(kt("p/"+i)),t.remove(kt("s/"+i)),t.undis(kt("p/"+i));R.host&&t.remove(kt())}R.pub&&(R.pub.close(),R.pub=null),du();let e=R.online;R.code="",R.meta=null,R.local={},L.active=!1,L.menu=!1,R.err=n||"",L.res=null,Vt.ev("leave",{}),e?q.online():q.title()}function Fa(n){let t=R.db;if(!t||!R.meta||R.meta.st!=="lobby"||Object.values(R.players).filter(l=>!l.cpu).length>=4||Object.values(R.local).some(l=>l.dev===n))return;let i=0;for(;R.local[Dr+"-"+i];)i++;let s=Dr+"-"+i,r=new Set(Object.values(R.players).map(l=>l.char)),a=0;for(;r.has(a)&&a<si.length-1;)a++;R.local[s]={dev:n};let o=Object.keys(R.local).length;t.set(kt("p/"+s),{name:R.online&&o===1?R.name:R.online?R.name+o:"P"+(i+1),char:a,ok:!1,t:t.now(),dev:Dr}),t.dis(kt("p/"+s)),t.dis(kt("s/"+s)),Vt.sfx("ok")}function lc(n){let t=R.db;delete R.local[n],t.remove(kt("p/"+n)),t.undis(kt("p/"+n)),Vt.sfx("bad")}function tp(n){if(R.meta=n,n&&(R.seenMeta=!0),!n){R.seenMeta&&R.code&&yi("\u90E8\u5C4B\u304C\u306A\u304F\u306A\u308A\u307E\u3057\u305F\uFF08\u30DB\u30B9\u30C8\u304C\u9000\u51FA\u3057\u307E\u3057\u305F\uFF09");return}if(n.st==="lobby"){L.active=!1,q.lobby();return}if(n.st==="game"||n.st==="end"){if(!Object.keys(R.local).some(e=>(n.order||[]).includes(e))&&!R.host){q.lobby();return}n.rd&&n.rd.n!==L.n&&ep(n),L.active||(L.active=!0,q.game()),n.rd&&n.rd.ph==="res"&&(!L.res||L.res.n!==n.rd.n)&&(L.res={n:n.rd.n,w:n.rd.w,t:performance.now()},Vt.ev("res",{w:n.rd.w})),n.st==="end"&&q.scr!=="end"&&q.end()}}function ep(n){let t=n.rd;qh(n.time||2),L.n=t.n,L.t0=t.t0,L.seed=t.seed,L.map=$h(n.stage,t.seed),L.map.hasBelt=L.map.belt.some(i=>i),L.stage=n.stage,L.bg=null,L.res=null,L.EV=[],L.EVID=new Set,L.sim=jh(L.map),L.snaps=[sc(L.sim)],L.boomed=new Set,L.dead={},L.parts=[],L.fx=[],L.seq=0,L.cnt=-1,L.endAt=0,L.order=n.order.slice(),L.oidx={},n.order.forEach((i,s)=>L.oidx[i]=s),R.buf={},R.states={},L.me={};let e=en[n.stage]&&en[n.stage].rich;n.order.forEach((i,s)=>{if(!fu(i))return;let[r,a]=Ia[n.order.length===2&&s===1?1:s];L.me[i]={x:r,y:a,al:1,gh:0,base:e?3:2,bcap:e?3:1,fire:e?3:2,cap:e?3:1,spd:0,kick:0,pc:0,glove:0,remote:0,line:0,wall:0,carry:0,curse:null,inv:0,dir:3,an:0,mv:0,pass:new Set,wcd:0,sent:"",cpu:i[0]==="c"?{t:0,path:null,goal:null,lv:n.lv}:null,gp:0,gcd:0,kills:0}}),L.evOff&&L.evOff(),L.evOff=R.db.on(kt("e/"+t.n),"child_added",(i,s)=>{s&&!L.EVID.has(i)&&(s.id=i,qs(s))}),Vt.ev("round",{n:t.n}),R.host&&t.n>1&&R.db.remove(kt("e/"+(t.n-1)))}function ri(){return Math.floor((R.db.now()-L.t0)/Ye)}function uu(n,t){return Ia[t===2&&n===1?1:n]}function Na(){let n=R.db,t=R.meta,e=Object.entries(R.players).filter(([,c])=>!c.cpu).sort((c,u)=>(c[1].t||0)-(u[1].t||0)).slice(0,4),i=Xt(t.cpu,0,4-e.length),s=new Set(e.map(([,c])=>c.char)),r=e.map(([c])=>c);for(let c=0;c<i;c++){let u=0;for(;s.has(u);)u++;s.add(u);let h="c"+(c+1);n.set(kt("p/"+h),{name:"COM"+(c+1),char:u%si.length,ok:!0,cpu:!0,t:n.now()+c}),r.push(h)}let a={},o={};r.forEach(c=>{a[c]=0,o[c]=0}),n.remove(kt("e")),n.remove(kt("s"));let l=t.rand?Math.floor(Math.random()*en.length):t.stage;n.update(kt("m"),{st:"game",order:r,wins:a,kills:o,win:null,stage:l,rd:{n:1,ph:"play",seed:Math.floor(Math.random()*1e9),t0:n.now()+3500}}),R.pub&&R.pub.update({st:"game"})}function np(){let n=R.db,t=R.meta;if(!t||t.st!=="game"||!t.rd)return;let e=t.rd,i=n.now();if(e.ph==="play"){let s=ri();if(s<0||e.n!==L.n)return;for(let a of t.order)if(!(a[0]==="c"||L.dead[a])&&!R.players[a]){let o="x"+a.replace(/[^A-Za-z0-9-]/g,"");if(!L.EVID.has(o)){let l={k:"d",pid:a,by:"",tk:L.sim.tick};n.set(kt("e/"+L.n+"/"+o),l),l.id=o,qs(l)}}let r=t.order.filter(a=>!L.dead[a]);if(r.length<=1||s>=Zl){if(L.endAt||(L.endAt=i+1300),i>=L.endAt){let a=r.length===1?r[0]:null,o=Object.assign({},t.wins);a&&(o[a]=(o[a]||0)+1);let l=Object.assign({},t.kills||{});for(let c in L.dead){let u=L.dead[c].by;u&&u!==c&&l[u]!=null&&l[u]++}n.update(kt("m"),{wins:o,kills:l,rd:{n:e.n,ph:"res",w:a,seed:e.seed,t0:e.t0,t1:i}})}}else L.endAt=0}else if(e.ph==="res"&&i-e.t1>4200){let s=null;for(let r of t.order)(t.wins[r]||0)>=t.target&&(s=r);if(s){n.update(kt("m"),{st:"end",win:s}),R.pub&&R.pub.update({st:"end"});return}n.update(kt("m"),{rd:{n:e.n+1,ph:"play",seed:Math.floor(Math.random()*1e9),t0:i+3500}})}}var oc=0;function pu(n){let t=R.meta;if(!L.sim||!t||!t.rd)return;let e=R.db,i=ri(),s=0;for(;L.sim.tick<=i&&s<200;)rc(L.sim),s++;if(i<0){let o=Math.ceil(-i*Ye/1e3);o!==L.cnt&&o<=3&&(L.cnt=o,Vt.ev("count",{n:o}))}else L.cnt!==0&&(L.cnt=0,Vt.ev("go",{}));let r=i>=0&&t.rd.ph==="play"&&!L.menuBlock;oc+=n;let a=0;for(;oc>=1/120&&a<12;){oc-=1/120,a++;for(let o in L.me){let l=L.me[o];if(!r)continue;L.curPid=o;let c;if(window.__bAuto&&!l.cpu&&(l.cpu={t:0,path:null,lv:2,auto:1}),l.cpu)c=l.al?au(o,l,1/120):ou(o,l,1/120);else{let u=Ua(o);c=u&&!L.menu?{x:u.x,y:u.y,pref:u.pref,bomb:u.pa||l.bufA>0,b:u.pbb,press:u.pa}:{x:0,y:0,bomb:!1},u&&(u.pa=!1,u.pbb=!1)}l.al?tu(o,l,c,1/120):iu(o,l,c,1/120)}}if(L.sendT=(L.sendT||0)-n,L.sendT<=0){L.sendT=1/14;let o=l=>Math.round(l*100)/100;for(let l in L.me){let c=L.me[l],u=c.gh?Ys(c):c,h=o(u.x)+"|"+o(u.y)+"|"+c.al+"|"+c.gh+"|"+c.dir+"|"+(c.curse?1:0)+"|"+(c.inv>0?1:0)+"|"+c.fire+c.cap+c.spd+c.kick+c.glove+c.wall;h===c.sent&&!c.mv||(c.sent=h,e.set(kt("s/"+l),{n:L.n,t:e.now(),x:o(u.x),y:o(u.y),d:c.dir,m:c.mv?1:0,al:c.al,gh:c.gh?1:0,cu:c.curse?1:0,iv:c.inv>0?1:0,sl:c.slip?1:0,i:[c.fire,c.cap,c.spd+1,...[c.kick&&4,c.pc&&5,c.glove&&7,c.remote&&8,c.line&&9,c.wall&&11,c.curse&&10].filter(Boolean)]}))}}R.host&&np()}function Xe(n){let t=R.players[n];return t?(t.char||0)%si.length:0}function Hi(n){let t=L.oidx&&L.oidx[n]!=null?L.oidx[n]:(R.meta&&R.meta.order||[]).indexOf(n);return Lr[t<0?5:t]}function ms(n){let t=R.players[n];return t?t.name:"?"}function _i(n){let t=L.me[n];if(t){if(t.gh){let l=Ys(t);return{x:l.x,y:l.y,d:t.dir,m:t.mv,al:0,gh:1,an:t.an}}return{x:t.x,y:t.y,d:t.dir,m:t.mv,al:t.al,gh:0,an:t.an,cu:t.curse?1:0,iv:t.inv>0?1:0}}let e=R.buf[n];if(!e||!e.length){let l=L.oidx[n];if(l==null)return null;let c=uu(l,L.order.length);return{x:c[0],y:c[1],d:3,m:0,al:L.dead[n]?0:1,gh:0,an:0}}let i=R.db.now()-130,s=e[0],r=e[e.length-1];for(let l=0;l<e.length-1;l++)if(e[l].t<=i&&e[l+1].t>=i){s=e[l],r=e[l+1];break}if(r.n!==L.n){let l=L.oidx[n];if(l==null)return null;let c=uu(l,L.order.length);return{x:c[0],y:c[1],d:3,m:0,al:1,gh:0,an:0}}let a=r.t>s.t?Xt((i-s.t)/(r.t-s.t),0,1):1,o=Math.abs(s.x-r.x)+Math.abs(s.y-r.y)>2;return{x:o?r.x:cn(s.x,r.x,a),y:o?r.y:cn(s.y,r.y,a),d:r.d,m:r.m,cu:r.cu,iv:r.iv,al:L.dead[n]?0:r.al,gh:r.gh,an:r.m?R.db.now()/1e3*4:0}}var Uu=0,Bc=1,Fu=2;var kc=1,Nu=2,fi=3,Ai=0,We=1,vn=2,Pi=0,bs=1,zc=2,Vc=3,Hc=4,ns=5,li=100,Ou=101,Bu=102,ku=103,zu=104,Vu=200,di=201,Hu=202,Gu=203,so=204,Ki=205,Wu=206,Xu=207,qu=208,Yu=209,$u=210,Zu=211,Ju=212,Ku=213,ju=214,Eo=0,vr=1,Ao=2,Ms=3,Co=4,Ro=5,Io=6,Po=7,Gc=0,Qu=1,tf=2,Kn=0,ef=1,nf=2,sf=3,rf=4,af=5,of=6,lf=7;var Wc=300,As=301,Cs=302,Lo=303,Do=304,sa=306,cr=1e3,Ji=1001,ro=1002,Oe=1003,cf=1004;var ra=1005;var Ue=1006,Uo=1007;var kn=1008;var zn=1009,Xc=1010,qc=1011,xr=1012,Fo=1013,An=1014,jn=1015,pi=1016,No=1017,Oo=1018,_r=1020,Yc=35902,$c=35899,Zc=1021,Jc=1022,Vn=1023,hr=1026,yr=1027,Bo=1028,ko=1029,aa=1030,zo=1031;var Vo=1033,oa=33776,la=33777,ca=33778,ha=33779,Ho=35840,Go=35841,Wo=35842,Xo=35843,qo=36196,Yo=37492,$o=37496,Zo=37808,Jo=37809,Ko=37810,jo=37811,Qo=37812,tl=37813,el=37814,nl=37815,il=37816,sl=37817,rl=37818,al=37819,ol=37820,ll=37821,cl=36492,hl=36494,ul=36495,fl=36283,dl=36284,pl=36285,ml=36286;var Gr=2300,ao=2301,no=2302,Lc=2400,Dc=2401,Uc=2402;var hf=3200,uf=3201;var ff=0,df=1,Cn="",Tn="srgb",Ci="srgb-linear",Wr="linear",pe="srgb";var ys=7680;var Fc=519,pf=512,mf=513,gf=514,Rs=515,vf=516,xf=517,_f=518,yf=519,Nc=35044,br=35048;var Kc="300 es",Zn=2e3,Xr=2001;var Ri=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},$e=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var cc=Math.PI/180,oo=180/Math.PI;function ua(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return($e[n&255]+$e[n>>8&255]+$e[n>>16&255]+$e[n>>24&255]+"-"+$e[t&255]+$e[t>>8&255]+"-"+$e[t>>16&15|64]+$e[t>>24&255]+"-"+$e[e&63|128]+$e[e>>8&255]+"-"+$e[e>>16&255]+$e[e>>24&255]+$e[i&255]+$e[i>>8&255]+$e[i>>16&255]+$e[i>>24&255]).toLowerCase()}function ne(n,t,e){return Math.max(t,Math.min(e,n))}function ip(n,t){return(n%t+t)%t}function hc(n,t,e){return(1-e)*n+e*t}function Nr(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function pn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var Jt=class n{constructor(t=0,e=0){n.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ne(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(ne(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*s+t.x,this.y=r*s+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},gn=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,a,o){let l=i[s+0],c=i[s+1],u=i[s+2],h=i[s+3],f=r[a+0],d=r[a+1],g=r[a+2],x=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=u,t[e+3]=h;return}if(o===1){t[e+0]=f,t[e+1]=d,t[e+2]=g,t[e+3]=x;return}if(h!==x||l!==f||c!==d||u!==g){let m=1-o,p=l*f+c*d+u*g+h*x,v=p>=0?1:-1,_=1-p*p;if(_>Number.EPSILON){let T=Math.sqrt(_),E=Math.atan2(T,p*v);m=Math.sin(m*E)/T,o=Math.sin(o*E)/T}let y=o*v;if(l=l*m+f*y,c=c*m+d*y,u=u*m+g*y,h=h*m+x*y,m===1-o){let T=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=T,c*=T,u*=T,h*=T}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],u=i[s+3],h=r[a],f=r[a+1],d=r[a+2],g=r[a+3];return t[e]=o*g+u*h+l*d-c*f,t[e+1]=l*g+u*f+c*h-o*d,t[e+2]=c*g+u*d+o*f-l*h,t[e+3]=u*g-o*h-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),u=o(s/2),h=o(r/2),f=l(i/2),d=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=f*u*h+c*d*g,this._y=c*d*h-f*u*g,this._z=c*u*g+f*d*h,this._w=c*u*h-f*d*g;break;case"YXZ":this._x=f*u*h+c*d*g,this._y=c*d*h-f*u*g,this._z=c*u*g-f*d*h,this._w=c*u*h+f*d*g;break;case"ZXY":this._x=f*u*h-c*d*g,this._y=c*d*h+f*u*g,this._z=c*u*g+f*d*h,this._w=c*u*h-f*d*g;break;case"ZYX":this._x=f*u*h-c*d*g,this._y=c*d*h+f*u*g,this._z=c*u*g-f*d*h,this._w=c*u*h+f*d*g;break;case"YZX":this._x=f*u*h+c*d*g,this._y=c*d*h+f*u*g,this._z=c*u*g-f*d*h,this._w=c*u*h-f*d*g;break;case"XZY":this._x=f*u*h-c*d*g,this._y=c*d*h-f*u*g,this._z=c*u*g+f*d*h,this._w=c*u*h+f*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],u=e[6],h=e[10],f=i+o+h;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(u-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(i>o&&i>h){let d=2*Math.sqrt(1+i-o-h);this._w=(u-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>h){let d=2*Math.sqrt(1+o-i-h);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+u)/d}else{let d=2*Math.sqrt(1+h-i-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ne(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,u=e._w;return this._x=i*u+a*o+s*c-r*l,this._y=s*u+a*l+r*o-i*c,this._z=r*u+a*c+i*l-s*o,this._w=a*u-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let i=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+i*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=i,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let d=1-e;return this._w=d*a+e*this._w,this._x=d*i+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),u=Math.atan2(c,o),h=Math.sin((1-e)*u)/c,f=Math.sin(e*u)/c;return this._w=a*h+this._w*f,this._x=i*h+this._x*f,this._y=s*h+this._y*f,this._z=r*h+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},N=class n{constructor(t=0,e=0,i=0){n.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(mu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(mu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*i),u=2*(o*e-r*s),h=2*(r*i-a*e);return this.x=e+l*c+a*h-o*u,this.y=i+l*u+o*c-r*h,this.z=s+l*h+r*u-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this.z=ne(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this.z=ne(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ne(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return uc.copy(this).projectOnVector(t),this.sub(uc)}reflect(t){return this.sub(uc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(ne(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},uc=new N,mu=new gn,Gt=class n{constructor(t,e,i,s,r,a,o,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,l,c)}set(t,e,i,s,r,a,o,l,c){let u=this.elements;return u[0]=t,u[1]=s,u[2]=o,u[3]=e,u[4]=r,u[5]=l,u[6]=i,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],u=i[4],h=i[7],f=i[2],d=i[5],g=i[8],x=s[0],m=s[3],p=s[6],v=s[1],_=s[4],y=s[7],T=s[2],E=s[5],C=s[8];return r[0]=a*x+o*v+l*T,r[3]=a*m+o*_+l*E,r[6]=a*p+o*y+l*C,r[1]=c*x+u*v+h*T,r[4]=c*m+u*_+h*E,r[7]=c*p+u*y+h*C,r[2]=f*x+d*v+g*T,r[5]=f*m+d*_+g*E,r[8]=f*p+d*y+g*C,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8];return e*a*u-e*o*c-i*r*u+i*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8],h=u*a-o*c,f=o*l-u*r,d=c*r-a*l,g=e*h+i*f+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return t[0]=h*x,t[1]=(s*c-u*i)*x,t[2]=(o*i-s*a)*x,t[3]=f*x,t[4]=(u*e-s*l)*x,t[5]=(s*r-o*e)*x,t[6]=d*x,t[7]=(i*l-c*e)*x,t[8]=(a*e-i*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(fc.makeScale(t,e)),this}rotate(t){return this.premultiply(fc.makeRotation(-t)),this}translate(t,e){return this.premultiply(fc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},fc=new Gt;function jc(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function ur(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function bf(){let n=ur("canvas");return n.style.display="block",n}var gu={};function fr(n){n in gu||(gu[n]=!0,console.warn(n))}function Mf(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var vu=new Gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),xu=new Gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function sp(){let n={enabled:!0,workingColorSpace:Ci,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===pe&&(s.r=Ei(s.r),s.g=Ei(s.g),s.b=Ei(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===pe&&(s.r=lr(s.r),s.g=lr(s.g),s.b=lr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Cn?Wr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return fr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return fr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Ci]:{primaries:t,whitePoint:i,transfer:Wr,toXYZ:vu,fromXYZ:xu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Tn},outputColorSpaceConfig:{drawingBufferColorSpace:Tn}},[Tn]:{primaries:t,whitePoint:i,transfer:pe,toXYZ:vu,fromXYZ:xu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Tn}}}),n}var re=sp();function Ei(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function lr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var $s,lo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{$s===void 0&&($s=ur("canvas")),$s.width=t.width,$s.height=t.height;let s=$s.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=$s}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ur("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ei(r[a]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Ei(e[i]/255)*255):e[i]=Ei(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},rp=0,dr=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:rp++}),this.uuid=ua(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(dc(s[a].image)):r.push(dc(s[a]))}else r=dc(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function dc(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?lo.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var ap=0,pc=new N,Ke=class n extends Ri{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=Ji,s=Ji,r=Ue,a=kn,o=Vn,l=zn,c=n.DEFAULT_ANISOTROPY,u=Cn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ap++}),this.uuid=ua(),this.name="",this.source=new dr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Jt(0,0),this.repeat=new Jt(1,1),this.center=new Jt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Gt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(pc).x}get height(){return this.source.getSize(pc).y}get depth(){return this.source.getSize(pc).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Wc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case cr:t.x=t.x-Math.floor(t.x);break;case Ji:t.x=t.x<0?0:1;break;case ro:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case cr:t.y=t.y-Math.floor(t.y);break;case Ji:t.y=t.y<0?0:1;break;case ro:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ke.DEFAULT_IMAGE=null;Ke.DEFAULT_MAPPING=Wc;Ke.DEFAULT_ANISOTROPY=1;var ge=class n{constructor(t=0,e=0,i=0,s=1){n.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,l=t.elements,c=l[0],u=l[4],h=l[8],f=l[1],d=l[5],g=l[9],x=l[2],m=l[6],p=l[10];if(Math.abs(u-f)<.01&&Math.abs(h-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+x)<.1&&Math.abs(g+m)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(c+1)/2,y=(d+1)/2,T=(p+1)/2,E=(u+f)/4,C=(h+x)/4,U=(g+m)/4;return _>y&&_>T?_<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(_),s=E/i,r=C/i):y>T?y<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),i=E/s,r=U/s):T<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),i=C/r,s=U/r),this.set(i,s,r,e),this}let v=Math.sqrt((m-g)*(m-g)+(h-x)*(h-x)+(f-u)*(f-u));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(h-x)/v,this.z=(f-u)/v,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this.z=ne(this.z,t.z,e.z),this.w=ne(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this.z=ne(this.z,t,e),this.w=ne(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ne(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},co=class extends Ri{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ue,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new ge(0,0,t,e),this.scissorTest=!1,this.viewport=new ge(0,0,t,e);let s={width:t,height:e,depth:i.depth},r=new Ke(s);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(t={}){let e={minFilter:Ue,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new dr(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ge=class extends co{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},qr=class extends Ke{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Oe,this.minFilter=Oe,this.wrapR=Ji,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var pr=class extends Ke{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Oe,this.minFilter=Oe,this.wrapR=Ji,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Fn=class{constructor(t=new N(1/0,1/0,1/0),e=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(qn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(qn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=qn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,qn):qn.fromBufferAttribute(r,a),qn.applyMatrix4(t.matrixWorld),this.expandByPoint(qn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Oa.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Oa.copy(i.boundingBox)),Oa.applyMatrix4(t.matrixWorld),this.union(Oa)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,qn),qn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Or),Ba.subVectors(this.max,Or),Zs.subVectors(t.a,Or),Js.subVectors(t.b,Or),Ks.subVectors(t.c,Or),Gi.subVectors(Js,Zs),Wi.subVectors(Ks,Js),gs.subVectors(Zs,Ks);let e=[0,-Gi.z,Gi.y,0,-Wi.z,Wi.y,0,-gs.z,gs.y,Gi.z,0,-Gi.x,Wi.z,0,-Wi.x,gs.z,0,-gs.x,-Gi.y,Gi.x,0,-Wi.y,Wi.x,0,-gs.y,gs.x,0];return!mc(e,Zs,Js,Ks,Ba)||(e=[1,0,0,0,1,0,0,0,1],!mc(e,Zs,Js,Ks,Ba))?!1:(ka.crossVectors(Gi,Wi),e=[ka.x,ka.y,ka.z],mc(e,Zs,Js,Ks,Ba))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,qn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(qn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(bi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),bi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),bi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),bi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),bi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),bi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),bi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),bi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(bi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},bi=[new N,new N,new N,new N,new N,new N,new N,new N],qn=new N,Oa=new Fn,Zs=new N,Js=new N,Ks=new N,Gi=new N,Wi=new N,gs=new N,Or=new N,Ba=new N,ka=new N,vs=new N;function mc(n,t,e,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){vs.fromArray(n,r);let o=s.x*Math.abs(vs.x)+s.y*Math.abs(vs.y)+s.z*Math.abs(vs.z),l=t.dot(vs),c=e.dot(vs),u=i.dot(vs);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}var op=new Fn,Br=new N,gc=new N,ci=class{constructor(t=new N,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):op.setFromPoints(t).getCenter(i);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Br.subVectors(t,this.center);let e=Br.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(Br,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(gc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Br.copy(t.center).add(gc)),this.expandByPoint(Br.copy(t.center).sub(gc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Mi=new N,vc=new N,za=new N,Xi=new N,xc=new N,Va=new N,_c=new N,ho=class{constructor(t=new N,e=new N(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Mi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Mi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Mi.copy(this.origin).addScaledVector(this.direction,e),Mi.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){vc.copy(t).add(e).multiplyScalar(.5),za.copy(e).sub(t).normalize(),Xi.copy(this.origin).sub(vc);let r=t.distanceTo(e)*.5,a=-this.direction.dot(za),o=Xi.dot(this.direction),l=-Xi.dot(za),c=Xi.lengthSq(),u=Math.abs(1-a*a),h,f,d,g;if(u>0)if(h=a*l-o,f=a*o-l,g=r*u,h>=0)if(f>=-g)if(f<=g){let x=1/u;h*=x,f*=x,d=h*(h+a*f+2*o)+f*(a*h+f+2*l)+c}else f=r,h=Math.max(0,-(a*f+o)),d=-h*h+f*(f+2*l)+c;else f=-r,h=Math.max(0,-(a*f+o)),d=-h*h+f*(f+2*l)+c;else f<=-g?(h=Math.max(0,-(-a*r+o)),f=h>0?-r:Math.min(Math.max(-r,-l),r),d=-h*h+f*(f+2*l)+c):f<=g?(h=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(h=Math.max(0,-(a*r+o)),f=h>0?r:Math.min(Math.max(-r,-l),r),d=-h*h+f*(f+2*l)+c);else f=a>0?-r:r,h=Math.max(0,-(a*f+o)),d=-h*h+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(vc).addScaledVector(za,f),d}intersectSphere(t,e){Mi.subVectors(t.center,this.origin);let i=Mi.dot(this.direction),s=Mi.dot(Mi)-i*i,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,a,o,l,c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return c>=0?(i=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(i=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),u>=0?(r=(t.min.y-f.y)*u,a=(t.max.y-f.y)*u):(r=(t.max.y-f.y)*u,a=(t.min.y-f.y)*u),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(t.min.z-f.z)*h,l=(t.max.z-f.z)*h):(o=(t.max.z-f.z)*h,l=(t.min.z-f.z)*h),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Mi)!==null}intersectTriangle(t,e,i,s,r){xc.subVectors(e,t),Va.subVectors(i,t),_c.crossVectors(xc,Va);let a=this.direction.dot(_c),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Xi.subVectors(this.origin,t);let l=o*this.direction.dot(Va.crossVectors(Xi,Va));if(l<0)return null;let c=o*this.direction.dot(xc.cross(Xi));if(c<0||l+c>a)return null;let u=-o*Xi.dot(_c);return u<0?null:this.at(u/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},le=class n{constructor(t,e,i,s,r,a,o,l,c,u,h,f,d,g,x,m){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,l,c,u,h,f,d,g,x,m)}set(t,e,i,s,r,a,o,l,c,u,h,f,d,g,x,m){let p=this.elements;return p[0]=t,p[4]=e,p[8]=i,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=u,p[10]=h,p[14]=f,p[3]=d,p[7]=g,p[11]=x,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,i=t.elements,s=1/js.setFromMatrixColumn(t,0).length(),r=1/js.setFromMatrixColumn(t,1).length(),a=1/js.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let f=a*u,d=a*h,g=o*u,x=o*h;e[0]=l*u,e[4]=-l*h,e[8]=c,e[1]=d+g*c,e[5]=f-x*c,e[9]=-o*l,e[2]=x-f*c,e[6]=g+d*c,e[10]=a*l}else if(t.order==="YXZ"){let f=l*u,d=l*h,g=c*u,x=c*h;e[0]=f+x*o,e[4]=g*o-d,e[8]=a*c,e[1]=a*h,e[5]=a*u,e[9]=-o,e[2]=d*o-g,e[6]=x+f*o,e[10]=a*l}else if(t.order==="ZXY"){let f=l*u,d=l*h,g=c*u,x=c*h;e[0]=f-x*o,e[4]=-a*h,e[8]=g+d*o,e[1]=d+g*o,e[5]=a*u,e[9]=x-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let f=a*u,d=a*h,g=o*u,x=o*h;e[0]=l*u,e[4]=g*c-d,e[8]=f*c+x,e[1]=l*h,e[5]=x*c+f,e[9]=d*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let f=a*l,d=a*c,g=o*l,x=o*c;e[0]=l*u,e[4]=x-f*h,e[8]=g*h+d,e[1]=h,e[5]=a*u,e[9]=-o*u,e[2]=-c*u,e[6]=d*h+g,e[10]=f-x*h}else if(t.order==="XZY"){let f=a*l,d=a*c,g=o*l,x=o*c;e[0]=l*u,e[4]=-h,e[8]=c*u,e[1]=f*h+x,e[5]=a*u,e[9]=d*h-g,e[2]=g*h-d,e[6]=o*u,e[10]=x*h+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(lp,t,cp)}lookAt(t,e,i){let s=this.elements;return Sn.subVectors(t,e),Sn.lengthSq()===0&&(Sn.z=1),Sn.normalize(),qi.crossVectors(i,Sn),qi.lengthSq()===0&&(Math.abs(i.z)===1?Sn.x+=1e-4:Sn.z+=1e-4,Sn.normalize(),qi.crossVectors(i,Sn)),qi.normalize(),Ha.crossVectors(Sn,qi),s[0]=qi.x,s[4]=Ha.x,s[8]=Sn.x,s[1]=qi.y,s[5]=Ha.y,s[9]=Sn.y,s[2]=qi.z,s[6]=Ha.z,s[10]=Sn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],u=i[1],h=i[5],f=i[9],d=i[13],g=i[2],x=i[6],m=i[10],p=i[14],v=i[3],_=i[7],y=i[11],T=i[15],E=s[0],C=s[4],U=s[8],w=s[12],M=s[1],P=s[5],D=s[9],k=s[13],W=s[2],Y=s[6],X=s[10],Q=s[14],V=s[3],at=s[7],pt=s[11],St=s[15];return r[0]=a*E+o*M+l*W+c*V,r[4]=a*C+o*P+l*Y+c*at,r[8]=a*U+o*D+l*X+c*pt,r[12]=a*w+o*k+l*Q+c*St,r[1]=u*E+h*M+f*W+d*V,r[5]=u*C+h*P+f*Y+d*at,r[9]=u*U+h*D+f*X+d*pt,r[13]=u*w+h*k+f*Q+d*St,r[2]=g*E+x*M+m*W+p*V,r[6]=g*C+x*P+m*Y+p*at,r[10]=g*U+x*D+m*X+p*pt,r[14]=g*w+x*k+m*Q+p*St,r[3]=v*E+_*M+y*W+T*V,r[7]=v*C+_*P+y*Y+T*at,r[11]=v*U+_*D+y*X+T*pt,r[15]=v*w+_*k+y*Q+T*St,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],u=t[2],h=t[6],f=t[10],d=t[14],g=t[3],x=t[7],m=t[11],p=t[15];return g*(+r*l*h-s*c*h-r*o*f+i*c*f+s*o*d-i*l*d)+x*(+e*l*d-e*c*f+r*a*f-s*a*d+s*c*u-r*l*u)+m*(+e*c*h-e*o*d-r*a*h+i*a*d+r*o*u-i*c*u)+p*(-s*o*u-e*l*h+e*o*f+s*a*h-i*a*f+i*l*u)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8],h=t[9],f=t[10],d=t[11],g=t[12],x=t[13],m=t[14],p=t[15],v=h*m*c-x*f*c+x*l*d-o*m*d-h*l*p+o*f*p,_=g*f*c-u*m*c-g*l*d+a*m*d+u*l*p-a*f*p,y=u*x*c-g*h*c+g*o*d-a*x*d-u*o*p+a*h*p,T=g*h*l-u*x*l-g*o*f+a*x*f+u*o*m-a*h*m,E=e*v+i*_+s*y+r*T;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let C=1/E;return t[0]=v*C,t[1]=(x*f*r-h*m*r-x*s*d+i*m*d+h*s*p-i*f*p)*C,t[2]=(o*m*r-x*l*r+x*s*c-i*m*c-o*s*p+i*l*p)*C,t[3]=(h*l*r-o*f*r-h*s*c+i*f*c+o*s*d-i*l*d)*C,t[4]=_*C,t[5]=(u*m*r-g*f*r+g*s*d-e*m*d-u*s*p+e*f*p)*C,t[6]=(g*l*r-a*m*r-g*s*c+e*m*c+a*s*p-e*l*p)*C,t[7]=(a*f*r-u*l*r+u*s*c-e*f*c-a*s*d+e*l*d)*C,t[8]=y*C,t[9]=(g*h*r-u*x*r-g*i*d+e*x*d+u*i*p-e*h*p)*C,t[10]=(a*x*r-g*o*r+g*i*c-e*x*c-a*i*p+e*o*p)*C,t[11]=(u*o*r-a*h*r-u*i*c+e*h*c+a*i*d-e*o*d)*C,t[12]=T*C,t[13]=(u*x*s-g*h*s+g*i*f-e*x*f-u*i*m+e*h*m)*C,t[14]=(g*o*s-a*x*s-g*i*l+e*x*l+a*i*m-e*o*m)*C,t[15]=(a*h*s-u*o*s+u*i*l-e*h*l-a*i*f+e*o*f)*C,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,c=r*a,u=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,u*o+i,u*l-s*a,0,c*l-s*o,u*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,a){return this.set(1,i,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,u=a+a,h=o+o,f=r*c,d=r*u,g=r*h,x=a*u,m=a*h,p=o*h,v=l*c,_=l*u,y=l*h,T=i.x,E=i.y,C=i.z;return s[0]=(1-(x+p))*T,s[1]=(d+y)*T,s[2]=(g-_)*T,s[3]=0,s[4]=(d-y)*E,s[5]=(1-(f+p))*E,s[6]=(m+v)*E,s[7]=0,s[8]=(g+_)*C,s[9]=(m-v)*C,s[10]=(1-(f+x))*C,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements,r=js.set(s[0],s[1],s[2]).length(),a=js.set(s[4],s[5],s[6]).length(),o=js.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Yn.copy(this);let c=1/r,u=1/a,h=1/o;return Yn.elements[0]*=c,Yn.elements[1]*=c,Yn.elements[2]*=c,Yn.elements[4]*=u,Yn.elements[5]*=u,Yn.elements[6]*=u,Yn.elements[8]*=h,Yn.elements[9]*=h,Yn.elements[10]*=h,e.setFromRotationMatrix(Yn),i.x=r,i.y=a,i.z=o,this}makePerspective(t,e,i,s,r,a,o=Zn,l=!1){let c=this.elements,u=2*r/(e-t),h=2*r/(i-s),f=(e+t)/(e-t),d=(i+s)/(i-s),g,x;if(l)g=r/(a-r),x=a*r/(a-r);else if(o===Zn)g=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Xr)g=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=h,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,a,o=Zn,l=!1){let c=this.elements,u=2/(e-t),h=2/(i-s),f=-(e+t)/(e-t),d=-(i+s)/(i-s),g,x;if(l)g=1/(a-r),x=a/(a-r);else if(o===Zn)g=-2/(a-r),x=-(a+r)/(a-r);else if(o===Xr)g=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=h,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},js=new N,Yn=new le,lp=new N(0,0,0),cp=new N(1,1,1),qi=new N,Ha=new N,Sn=new N,_u=new le,yu=new gn,Nn=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],u=s[9],h=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(ne(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ne(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(ne(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ne(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ne(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-ne(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return _u.makeRotationFromQuaternion(t),this.setFromRotationMatrix(_u,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return yu.setFromEuler(this),this.setFromQuaternion(yu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Nn.DEFAULT_ORDER="XYZ";var Yr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},hp=0,bu=new N,Qs=new gn,Si=new le,Ga=new N,kr=new N,up=new N,fp=new gn,Mu=new N(1,0,0),Su=new N(0,1,0),wu=new N(0,0,1),Tu={type:"added"},dp={type:"removed"},tr={type:"childadded",child:null},yc={type:"childremoved",child:null},On=class n extends Ri{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:hp++}),this.uuid=ua(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new N,e=new Nn,i=new gn,s=new N(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new le},normalMatrix:{value:new Gt}}),this.matrix=new le,this.matrixWorld=new le,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Yr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Qs.setFromAxisAngle(t,e),this.quaternion.multiply(Qs),this}rotateOnWorldAxis(t,e){return Qs.setFromAxisAngle(t,e),this.quaternion.premultiply(Qs),this}rotateX(t){return this.rotateOnAxis(Mu,t)}rotateY(t){return this.rotateOnAxis(Su,t)}rotateZ(t){return this.rotateOnAxis(wu,t)}translateOnAxis(t,e){return bu.copy(t).applyQuaternion(this.quaternion),this.position.add(bu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Mu,t)}translateY(t){return this.translateOnAxis(Su,t)}translateZ(t){return this.translateOnAxis(wu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Si.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Ga.copy(t):Ga.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),kr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Si.lookAt(kr,Ga,this.up):Si.lookAt(Ga,kr,this.up),this.quaternion.setFromRotationMatrix(Si),s&&(Si.extractRotation(s.matrixWorld),Qs.setFromRotationMatrix(Si),this.quaternion.premultiply(Qs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Tu),tr.child=t,this.dispatchEvent(tr),tr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(dp),yc.child=t,this.dispatchEvent(yc),yc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Si.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Si.multiply(t.parent.matrixWorld)),t.applyMatrix4(Si),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Tu),tr.child=t,this.dispatchEvent(tr),tr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(kr,t,up),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(kr,fp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let h=l[c];r(t.shapes,h)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),u=a(t.images),h=a(t.shapes),f=a(t.skeletons),d=a(t.animations),g=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),h.length>0&&(i.shapes=h),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){let l=[];for(let c in o){let u=o[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}};On.DEFAULT_UP=new N(0,1,0);On.DEFAULT_MATRIX_AUTO_UPDATE=!0;On.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var $n=new N,wi=new N,bc=new N,Ti=new N,er=new N,nr=new N,Eu=new N,Mc=new N,Sc=new N,wc=new N,Tc=new ge,Ec=new ge,Ac=new ge,Zi=class n{constructor(t=new N,e=new N,i=new N){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),$n.subVectors(t,e),s.cross($n);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){$n.subVectors(s,e),wi.subVectors(i,e),bc.subVectors(t,e);let a=$n.dot($n),o=$n.dot(wi),l=$n.dot(bc),c=wi.dot(wi),u=wi.dot(bc),h=a*c-o*o;if(h===0)return r.set(0,0,0),null;let f=1/h,d=(c*l-o*u)*f,g=(a*u-o*l)*f;return r.set(1-d-g,g,d)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Ti)===null?!1:Ti.x>=0&&Ti.y>=0&&Ti.x+Ti.y<=1}static getInterpolation(t,e,i,s,r,a,o,l){return this.getBarycoord(t,e,i,s,Ti)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ti.x),l.addScaledVector(a,Ti.y),l.addScaledVector(o,Ti.z),l)}static getInterpolatedAttribute(t,e,i,s,r,a){return Tc.setScalar(0),Ec.setScalar(0),Ac.setScalar(0),Tc.fromBufferAttribute(t,e),Ec.fromBufferAttribute(t,i),Ac.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(Tc,r.x),a.addScaledVector(Ec,r.y),a.addScaledVector(Ac,r.z),a}static isFrontFacing(t,e,i,s){return $n.subVectors(i,e),wi.subVectors(t,e),$n.cross(wi).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return $n.subVectors(this.c,this.b),wi.subVectors(this.a,this.b),$n.cross(wi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,a,o;er.subVectors(s,i),nr.subVectors(r,i),Mc.subVectors(t,i);let l=er.dot(Mc),c=nr.dot(Mc);if(l<=0&&c<=0)return e.copy(i);Sc.subVectors(t,s);let u=er.dot(Sc),h=nr.dot(Sc);if(u>=0&&h<=u)return e.copy(s);let f=l*h-u*c;if(f<=0&&l>=0&&u<=0)return a=l/(l-u),e.copy(i).addScaledVector(er,a);wc.subVectors(t,r);let d=er.dot(wc),g=nr.dot(wc);if(g>=0&&d<=g)return e.copy(r);let x=d*c-l*g;if(x<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(i).addScaledVector(nr,o);let m=u*g-d*h;if(m<=0&&h-u>=0&&d-g>=0)return Eu.subVectors(r,s),o=(h-u)/(h-u+(d-g)),e.copy(s).addScaledVector(Eu,o);let p=1/(m+x+f);return a=x*p,o=f*p,e.copy(i).addScaledVector(er,a).addScaledVector(nr,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Sf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Yi={h:0,s:0,l:0},Wa={h:0,s:0,l:0};function Cc(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var $t=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Tn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,re.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=re.workingColorSpace){return this.r=t,this.g=e,this.b=i,re.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=re.workingColorSpace){if(t=ip(t,1),e=ne(e,0,1),i=ne(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=Cc(a,r,t+1/3),this.g=Cc(a,r,t),this.b=Cc(a,r,t-1/3)}return re.colorSpaceToWorking(this,s),this}setStyle(t,e=Tn){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Tn){let i=Sf[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ei(t.r),this.g=Ei(t.g),this.b=Ei(t.b),this}copyLinearToSRGB(t){return this.r=lr(t.r),this.g=lr(t.g),this.b=lr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Tn){return re.workingToColorSpace(Ze.copy(this),t),Math.round(ne(Ze.r*255,0,255))*65536+Math.round(ne(Ze.g*255,0,255))*256+Math.round(ne(Ze.b*255,0,255))}getHexString(t=Tn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=re.workingColorSpace){re.workingToColorSpace(Ze.copy(this),e);let i=Ze.r,s=Ze.g,r=Ze.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,u=(o+a)/2;if(o===a)l=0,c=0;else{let h=a-o;switch(c=u<=.5?h/(a+o):h/(2-a-o),a){case i:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-i)/h+2;break;case r:l=(i-s)/h+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=re.workingColorSpace){return re.workingToColorSpace(Ze.copy(this),e),t.r=Ze.r,t.g=Ze.g,t.b=Ze.b,t}getStyle(t=Tn){re.workingToColorSpace(Ze.copy(this),t);let e=Ze.r,i=Ze.g,s=Ze.b;return t!==Tn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(Yi),this.setHSL(Yi.h+t,Yi.s+e,Yi.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Yi),t.getHSL(Wa);let i=hc(Yi.h,Wa.h,e),s=hc(Yi.s,Wa.s,e),r=hc(Yi.l,Wa.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ze=new $t;$t.NAMES=Sf;var pp=0,Ss=class extends Ri{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:pp++}),this.uuid=ua(),this.name="",this.type="Material",this.blending=bs,this.side=Ai,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=so,this.blendDst=Ki,this.blendEquation=li,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $t(0,0,0),this.blendAlpha=0,this.depthFunc=Ms,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Fc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ys,this.stencilZFail=ys,this.stencilZPass=ys,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==bs&&(i.blending=this.blending),this.side!==Ai&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==so&&(i.blendSrc=this.blendSrc),this.blendDst!==Ki&&(i.blendDst=this.blendDst),this.blendEquation!==li&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Ms&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Fc&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ys&&(i.stencilFail=this.stencilFail),this.stencilZFail!==ys&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==ys&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},ws=class extends Ss{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new $t(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Nn,this.combine=Gc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Be=new N,Xa=new Jt,mp=0,ie=class{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:mp++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Nc,this.updateRanges=[],this.gpuType=jn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Xa.fromBufferAttribute(this,e),Xa.applyMatrix3(t),this.setXY(e,Xa.x,Xa.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.applyMatrix3(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.applyMatrix4(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.applyNormalMatrix(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.transformDirection(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Nr(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=pn(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Nr(e,this.array)),e}setX(t,e){return this.normalized&&(e=pn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Nr(e,this.array)),e}setY(t,e){return this.normalized&&(e=pn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Nr(e,this.array)),e}setZ(t,e){return this.normalized&&(e=pn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Nr(e,this.array)),e}setW(t,e){return this.normalized&&(e=pn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=pn(e,this.array),i=pn(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=pn(e,this.array),i=pn(i,this.array),s=pn(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=pn(e,this.array),i=pn(i,this.array),s=pn(s,this.array),r=pn(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Nc&&(t.usage=this.usage),t}};var $r=class extends ie{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Zr=class extends ie{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var oi=class extends ie{constructor(t,e,i){super(new Float32Array(t),e,i)}},gp=0,Un=new le,Rc=new On,ir=new N,wn=new Fn,zr=new Fn,He=new N,je=class n extends Ri{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:gp++}),this.uuid=ua(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(jc(t)?Zr:$r)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Gt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Un.makeRotationFromQuaternion(t),this.applyMatrix4(Un),this}rotateX(t){return Un.makeRotationX(t),this.applyMatrix4(Un),this}rotateY(t){return Un.makeRotationY(t),this.applyMatrix4(Un),this}rotateZ(t){return Un.makeRotationZ(t),this.applyMatrix4(Un),this}translate(t,e,i){return Un.makeTranslation(t,e,i),this.applyMatrix4(Un),this}scale(t,e,i){return Un.makeScale(t,e,i),this.applyMatrix4(Un),this}lookAt(t){return Rc.lookAt(t),Rc.updateMatrix(),this.applyMatrix4(Rc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ir).negate(),this.translate(ir.x,ir.y,ir.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new oi(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Fn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];wn.setFromBufferAttribute(r),this.morphTargetsRelative?(He.addVectors(this.boundingBox.min,wn.min),this.boundingBox.expandByPoint(He),He.addVectors(this.boundingBox.max,wn.max),this.boundingBox.expandByPoint(He)):(this.boundingBox.expandByPoint(wn.min),this.boundingBox.expandByPoint(wn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ci);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){let i=this.boundingSphere.center;if(wn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];zr.setFromBufferAttribute(o),this.morphTargetsRelative?(He.addVectors(wn.min,zr.min),wn.expandByPoint(He),He.addVectors(wn.max,zr.max),wn.expandByPoint(He)):(wn.expandByPoint(zr.min),wn.expandByPoint(zr.max))}wn.getCenter(i);let s=0;for(let r=0,a=t.count;r<a;r++)He.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(He));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)He.fromBufferAttribute(o,c),l&&(ir.fromBufferAttribute(t,c),He.add(ir)),s=Math.max(s,i.distanceToSquared(He))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ie(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let U=0;U<i.count;U++)o[U]=new N,l[U]=new N;let c=new N,u=new N,h=new N,f=new Jt,d=new Jt,g=new Jt,x=new N,m=new N;function p(U,w,M){c.fromBufferAttribute(i,U),u.fromBufferAttribute(i,w),h.fromBufferAttribute(i,M),f.fromBufferAttribute(r,U),d.fromBufferAttribute(r,w),g.fromBufferAttribute(r,M),u.sub(c),h.sub(c),d.sub(f),g.sub(f);let P=1/(d.x*g.y-g.x*d.y);isFinite(P)&&(x.copy(u).multiplyScalar(g.y).addScaledVector(h,-d.y).multiplyScalar(P),m.copy(h).multiplyScalar(d.x).addScaledVector(u,-g.x).multiplyScalar(P),o[U].add(x),o[w].add(x),o[M].add(x),l[U].add(m),l[w].add(m),l[M].add(m))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let U=0,w=v.length;U<w;++U){let M=v[U],P=M.start,D=M.count;for(let k=P,W=P+D;k<W;k+=3)p(t.getX(k+0),t.getX(k+1),t.getX(k+2))}let _=new N,y=new N,T=new N,E=new N;function C(U){T.fromBufferAttribute(s,U),E.copy(T);let w=o[U];_.copy(w),_.sub(T.multiplyScalar(T.dot(w))).normalize(),y.crossVectors(E,w);let P=y.dot(l[U])<0?-1:1;a.setXYZW(U,_.x,_.y,_.z,P)}for(let U=0,w=v.length;U<w;++U){let M=v[U],P=M.start,D=M.count;for(let k=P,W=P+D;k<W;k+=3)C(t.getX(k+0)),C(t.getX(k+1)),C(t.getX(k+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new ie(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let s=new N,r=new N,a=new N,o=new N,l=new N,c=new N,u=new N,h=new N;if(t)for(let f=0,d=t.count;f<d;f+=3){let g=t.getX(f+0),x=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,m),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,m),o.add(u),l.add(u),c.add(u),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),i.setXYZ(f+0,u.x,u.y,u.z),i.setXYZ(f+1,u.x,u.y,u.z),i.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)He.fromBufferAttribute(t,e),He.normalize(),t.setXYZ(e,He.x,He.y,He.z)}toNonIndexed(){function t(o,l){let c=o.array,u=o.itemSize,h=o.normalized,f=new c.constructor(l.length*u),d=0,g=0;for(let x=0,m=l.length;x<m;x++){o.isInterleavedBufferAttribute?d=l[x]*o.data.stride+o.offset:d=l[x]*u;for(let p=0;p<u;p++)f[g++]=c[d++]}return new ie(f,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,i);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let u=0,h=c.length;u<h;u++){let f=c[u],d=t(f,i);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let h=0,f=c.length;h<f;h++){let d=c[h];u.push(d.toJSON(t.data))}u.length>0&&(s[l]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(e))}let r=t.morphAttributes;for(let c in r){let u=[],h=r[c];for(let f=0,d=h.length;f<d;f++)u.push(h[f].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,u=a.length;c<u;c++){let h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Au=new le,xs=new ho,qa=new ci,Cu=new N,Ya=new N,$a=new N,Za=new N,Ic=new N,Ja=new N,Ru=new N,Ka=new N,he=class extends On{constructor(t=new je,e=new ws){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Ja.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let u=o[l],h=r[l];u!==0&&(Ic.fromBufferAttribute(h,t),a?Ja.addScaledVector(Ic,u):Ja.addScaledVector(Ic.sub(e),u))}e.add(Ja)}return e}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),qa.copy(i.boundingSphere),qa.applyMatrix4(r),xs.copy(t.ray).recast(t.near),!(qa.containsPoint(xs.origin)===!1&&(xs.intersectSphere(qa,Cu)===null||xs.origin.distanceToSquared(Cu)>(t.far-t.near)**2))&&(Au.copy(r).invert(),xs.copy(t.ray).applyMatrix4(Au),!(i.boundingBox!==null&&xs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,xs)))}_computeIntersections(t,e,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,x=f.length;g<x;g++){let m=f[g],p=a[m.materialIndex],v=Math.max(m.start,d.start),_=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let y=v,T=_;y<T;y+=3){let E=o.getX(y),C=o.getX(y+1),U=o.getX(y+2);s=ja(this,p,t,i,c,u,h,E,C,U),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let m=g,p=x;m<p;m+=3){let v=o.getX(m),_=o.getX(m+1),y=o.getX(m+2);s=ja(this,a,t,i,c,u,h,v,_,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,x=f.length;g<x;g++){let m=f[g],p=a[m.materialIndex],v=Math.max(m.start,d.start),_=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let y=v,T=_;y<T;y+=3){let E=y,C=y+1,U=y+2;s=ja(this,p,t,i,c,u,h,E,C,U),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let m=g,p=x;m<p;m+=3){let v=m,_=m+1,y=m+2;s=ja(this,a,t,i,c,u,h,v,_,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function vp(n,t,e,i,s,r,a,o){let l;if(t.side===We?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,t.side===Ai,o),l===null)return null;Ka.copy(o),Ka.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Ka);return c<e.near||c>e.far?null:{distance:c,point:Ka.clone(),object:n}}function ja(n,t,e,i,s,r,a,o,l,c){n.getVertexPosition(o,Ya),n.getVertexPosition(l,$a),n.getVertexPosition(c,Za);let u=vp(n,t,e,i,Ya,$a,Za,Ru);if(u){let h=new N;Zi.getBarycoord(Ru,Ya,$a,Za,h),s&&(u.uv=Zi.getInterpolatedAttribute(s,o,l,c,h,new Jt)),r&&(u.uv1=Zi.getInterpolatedAttribute(r,o,l,c,h,new Jt)),a&&(u.normal=Zi.getInterpolatedAttribute(a,o,l,c,h,new N),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new N,materialIndex:0};Zi.getNormal(Ya,$a,Za,f.normal),u.face=f,u.barycoord=h}return u}var ji=class n extends je{constructor(t=1,e=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],u=[],h=[],f=0,d=0;g("z","y","x",-1,-1,i,e,t,a,r,0),g("z","y","x",1,-1,i,e,-t,a,r,1),g("x","z","y",1,1,t,i,e,s,a,2),g("x","z","y",1,-1,t,i,-e,s,a,3),g("x","y","z",1,-1,t,e,i,s,r,4),g("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new oi(c,3)),this.setAttribute("normal",new oi(u,3)),this.setAttribute("uv",new oi(h,2));function g(x,m,p,v,_,y,T,E,C,U,w){let M=y/C,P=T/U,D=y/2,k=T/2,W=E/2,Y=C+1,X=U+1,Q=0,V=0,at=new N;for(let pt=0;pt<X;pt++){let St=pt*P-k;for(let qt=0;qt<Y;qt++){let Kt=qt*M-D;at[x]=Kt*v,at[m]=St*_,at[p]=W,c.push(at.x,at.y,at.z),at[x]=0,at[m]=0,at[p]=E>0?1:-1,u.push(at.x,at.y,at.z),h.push(qt/C),h.push(1-pt/U),Q+=1}}for(let pt=0;pt<U;pt++)for(let St=0;St<C;St++){let qt=f+St+Y*pt,Kt=f+St+Y*(pt+1),de=f+(St+1)+Y*(pt+1),te=f+(St+1)+Y*pt;l.push(qt,Kt,te),l.push(Kt,de,te),V+=6}o.addGroup(d,V,w),d+=V,f+=Q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Is(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function Qe(n){let t={};for(let e=0;e<n.length;e++){let i=Is(n[e]);for(let s in i)t[s]=i[s]}return t}function xp(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function Qc(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:re.workingColorSpace}var wf={clone:Is,merge:Qe},_p=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Le=class extends Ss{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_p,this.fragmentShader=yp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Is(t.uniforms),this.uniformsGroups=xp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}},Ts=class extends On{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new le,this.projectionMatrix=new le,this.projectionMatrixInverse=new le,this.coordinateSystem=Zn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},$i=new N,Iu=new Jt,Pu=new Jt,Je=class extends Ts{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=oo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(cc*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return oo*2*Math.atan(Math.tan(cc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){$i.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set($i.x,$i.y).multiplyScalar(-t/$i.z),$i.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set($i.x,$i.y).multiplyScalar(-t/$i.z)}getViewSize(t,e){return this.getViewBounds(t,Iu,Pu),e.subVectors(Pu,Iu)}setViewOffset(t,e,i,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(cc*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},sr=-90,rr=1,uo=class extends On{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Je(sr,rr,t,e);s.layers=this.layers,this.add(s);let r=new Je(sr,rr,t,e);r.layers=this.layers,this.add(r);let a=new Je(sr,rr,t,e);a.layers=this.layers,this.add(a);let o=new Je(sr,rr,t,e);o.layers=this.layers,this.add(o);let l=new Je(sr,rr,t,e);l.layers=this.layers,this.add(l);let c=new Je(sr,rr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Zn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Xr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,u]=this.children,h=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,a),t.setRenderTarget(i,2,s),t.render(e,o),t.setRenderTarget(i,3,s),t.render(e,l),t.setRenderTarget(i,4,s),t.render(e,c),i.texture.generateMipmaps=x,t.setRenderTarget(i,5,s),t.render(e,u),t.setRenderTarget(h,f,d),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},Jr=class extends Ke{constructor(t=[],e=As,i,s,r,a,o,l,c,u){super(t,e,i,s,r,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},fo=class extends Ge{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new Jr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new ji(5,5,5),r=new Le({name:"CubemapFromEquirect",uniforms:Is(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:We,blending:Pi});r.uniforms.tEquirect.value=e;let a=new he(s,r),o=e.minFilter;return e.minFilter===kn&&(e.minFilter=Ue),new uo(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,s);t.setRenderTarget(r)}},mn=class extends On{constructor(){super(),this.isGroup=!0,this.type="Group"}},bp={type:"move"},mr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new mn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new mn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new mn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let m=e.getJointPose(x,i),p=this._getHandJoint(c,x);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],f=u.position.distanceTo(h.position),d=.02,g=.005;c.inputState.pinching&&f>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(bp)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new mn;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}};var Jn=class extends On{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Nn,this.environmentIntensity=1,this.environmentRotation=new Nn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Ii=class extends Ke{constructor(t=null,e=1,i=1,s,r,a,o,l,c=Oe,u=Oe,h,f){super(null,a,o,l,c,u,s,r,h,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Bn=class extends ie{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},ar=new le,Lu=new le,Qa=[],Du=new Fn,Mp=new le,Vr=new he,Hr=new ci,Kr=class extends he{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Bn(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Mp)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Fn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,ar),Du.copy(t.boundingBox).applyMatrix4(ar),this.boundingBox.union(Du)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ci),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,ar),Hr.copy(t.boundingSphere).applyMatrix4(ar),this.boundingSphere.union(Hr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=t*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(t,e){let i=this.matrixWorld,s=this.count;if(Vr.geometry=this.geometry,Vr.material=this.material,Vr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Hr.copy(this.boundingSphere),Hr.applyMatrix4(i),t.ray.intersectsSphere(Hr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ar),Lu.multiplyMatrices(i,ar),Vr.matrixWorld=Lu,Vr.raycast(t,Qa);for(let a=0,o=Qa.length;a<o;a++){let l=Qa[a];l.instanceId=r,l.object=this,e.push(l)}Qa.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Bn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let i=e.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Ii(new Float32Array(s*this.count),s,this.count,Bo,jn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*t;r[l]=o,r.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Pc=new N,Sp=new N,wp=new Gt,ai=class{constructor(t=new N(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=Pc.subVectors(i,e).cross(Sp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let i=t.delta(Pc),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||wp.getNormalMatrix(t),s=this.coplanarPoint(Pc).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},_s=new ci,Tp=new Jt(.5,.5),to=new N,jr=class{constructor(t=new ai,e=new ai,i=new ai,s=new ai,r=new ai,a=new ai){this.planes=[t,e,i,s,r,a]}set(t,e,i,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Zn,i=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],u=r[4],h=r[5],f=r[6],d=r[7],g=r[8],x=r[9],m=r[10],p=r[11],v=r[12],_=r[13],y=r[14],T=r[15];if(s[0].setComponents(c-a,d-u,p-g,T-v).normalize(),s[1].setComponents(c+a,d+u,p+g,T+v).normalize(),s[2].setComponents(c+o,d+h,p+x,T+_).normalize(),s[3].setComponents(c-o,d-h,p-x,T-_).normalize(),i)s[4].setComponents(l,f,m,y).normalize(),s[5].setComponents(c-l,d-f,p-m,T-y).normalize();else if(s[4].setComponents(c-l,d-f,p-m,T-y).normalize(),e===Zn)s[5].setComponents(c+l,d+f,p+m,T+y).normalize();else if(e===Xr)s[5].setComponents(l,f,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),_s.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),_s.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(_s)}intersectsSprite(t){_s.center.set(0,0,0);let e=Tp.distanceTo(t.center);return _s.radius=.7071067811865476+e,_s.applyMatrix4(t.matrixWorld),this.intersectsSphere(_s)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(to.x=s.normal.x>0?t.max.x:t.min.x,to.y=s.normal.y>0?t.max.y:t.min.y,to.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(to)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Qr=class extends Ke{constructor(t,e,i,s,r,a,o,l,c){super(t,e,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},hi=class extends Ke{constructor(t,e,i=An,s,r,a,o=Oe,l=Oe,c,u=hr,h=1){if(u!==hr&&u!==yr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:h};super(f,s,r,a,o,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new dr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},ta=class extends Ke{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}};var ea=class n extends je{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(s),c=o+1,u=l+1,h=t/o,f=e/l,d=[],g=[],x=[],m=[];for(let p=0;p<u;p++){let v=p*f-a;for(let _=0;_<c;_++){let y=_*h-r;g.push(y,-v,0),x.push(0,0,1),m.push(_/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let v=0;v<o;v++){let _=v+c*p,y=v+c*(p+1),T=v+1+c*(p+1),E=v+1+c*p;d.push(_,y,E),d.push(y,T,E)}this.setIndex(d),this.setAttribute("position",new oi(g,3)),this.setAttribute("normal",new oi(x,3)),this.setAttribute("uv",new oi(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}};var po=class extends Ss{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=hf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},mo=class extends Ss{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function eo(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function Ep(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var Es=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=e[++i],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break n}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},go=class extends Es{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Lc,endingEnd:Lc}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Dc:r=t,o=2*e-i;break;case Uc:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Dc:a=t,l=2*i-e;break;case Uc:a=1,l=i+s[1]-s[0];break;default:a=t-1,l=e}let c=(i-e)*.5,u=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-i),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,u=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,d=this._weightNext,g=(i-e)/(s-e),x=g*g,m=x*g,p=-f*m+2*f*x-f*g,v=(1+f)*m+(-1.5-2*f)*x+(-.5+f)*g+1,_=(-1-d)*m+(1.5+d)*x+.5*g,y=d*m-d*x;for(let T=0;T!==o;++T)r[T]=p*a[u+T]+v*a[c+T]+_*a[l+T]+y*a[h+T];return r}},vo=class extends Es{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,u=(i-e)/(s-e),h=1-u;for(let f=0;f!==o;++f)r[f]=a[c+f]*h+a[l+f]*u;return r}},xo=class extends Es{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},En=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=eo(e,this.TimeBufferType),this.values=eo(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:eo(t.times,Array),values:eo(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s)}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new xo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new vo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new go(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Gr:e=this.InterpolantFactoryMethodDiscrete;break;case ao:e=this.InterpolantFactoryMethodLinear;break;case no:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Gr;case this.InterpolantFactoryMethodLinear:return ao;case this.InterpolantFactoryMethodSmooth:return no}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t}return this}trim(t,e){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&Ep(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===no,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],u=t[o+1];if(c!==u&&(o!==1||c!==t[0]))if(s)l=!0;else{let h=o*i,f=h-i,d=h+i;for(let g=0;g!==i;++g){let x=e[h+g];if(x!==e[f+g]||x!==e[d+g]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let h=o*i,f=a*i;for(let d=0;d!==i;++d)e[f+d]=e[h+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};En.prototype.ValueTypeName="";En.prototype.TimeBufferType=Float32Array;En.prototype.ValueBufferType=Float32Array;En.prototype.DefaultInterpolation=ao;var Qi=class extends En{constructor(t,e,i){super(t,e,i)}};Qi.prototype.ValueTypeName="bool";Qi.prototype.ValueBufferType=Array;Qi.prototype.DefaultInterpolation=Gr;Qi.prototype.InterpolantFactoryMethodLinear=void 0;Qi.prototype.InterpolantFactoryMethodSmooth=void 0;var _o=class extends En{constructor(t,e,i,s){super(t,e,i,s)}};_o.prototype.ValueTypeName="color";var yo=class extends En{constructor(t,e,i,s){super(t,e,i,s)}};yo.prototype.ValueTypeName="number";var bo=class extends Es{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-e)/(s-e),c=t*o;for(let u=c+o;c!==u;c+=4)gn.slerpFlat(r,0,a,c-o,a,c,l);return r}},na=class extends En{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new bo(this.times,this.values,this.getValueSize(),t)}};na.prototype.ValueTypeName="quaternion";na.prototype.InterpolantFactoryMethodSmooth=void 0;var ts=class extends En{constructor(t,e,i){super(t,e,i)}};ts.prototype.ValueTypeName="string";ts.prototype.ValueBufferType=Array;ts.prototype.DefaultInterpolation=Gr;ts.prototype.InterpolantFactoryMethodLinear=void 0;ts.prototype.InterpolantFactoryMethodSmooth=void 0;var Mo=class extends En{constructor(t,e,i,s){super(t,e,i,s)}};Mo.prototype.ValueTypeName="vector";var io={enabled:!1,files:{},add:function(n,t){this.enabled!==!1&&(this.files[n]=t)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}},So=class{constructor(t,e,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.abortController=new AbortController,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,h){return c.push(u,h),this},this.removeHandler=function(u){let h=c.indexOf(u);return h!==-1&&c.splice(h,2),this},this.getHandler=function(u){for(let h=0,f=c.length;h<f;h+=2){let d=c[h],g=c[h+1];if(d.global&&(d.lastIndex=0),d.test(u))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Tf=new So,gr=class{constructor(t){this.manager=t!==void 0?t:Tf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};gr.DEFAULT_MATERIAL_NAME="__DEFAULT";var or=new WeakMap,wo=class extends gr{constructor(t){super(t)}load(t,e,i,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=io.get(`image:${t}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);else{let h=or.get(a);h===void 0&&(h=[],or.set(a,h)),h.push({onLoad:e,onError:s})}return a}let o=ur("img");function l(){u(),e&&e(this);let h=or.get(this)||[];for(let f=0;f<h.length;f++){let d=h[f];d.onLoad&&d.onLoad(this)}or.delete(this),r.manager.itemEnd(t)}function c(h){u(),s&&s(h),io.remove(`image:${t}`);let f=or.get(this)||[];for(let d=0;d<f.length;d++){let g=f[d];g.onError&&g.onError(h)}or.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function u(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),io.add(`image:${t}`,o),r.manager.itemStart(t),o.src=t,o}};var ia=class extends gr{constructor(t){super(t)}load(t,e,i,s){let r=new Ke,a=new wo(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){r.image=o,r.needsUpdate=!0,e!==void 0&&e(r)},i,s),r}};var ui=class extends Ts{constructor(t=-1,e=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,a=i+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var es=class extends je{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var To=class extends Je{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var th="\\[\\]\\.:\\/",Ap=new RegExp("["+th+"]","g"),eh="[^"+th+"]",Cp="[^"+th.replace("\\.","")+"]",Rp=/((?:WC+[\/:])*)/.source.replace("WC",eh),Ip=/(WCOD+)?/.source.replace("WCOD",Cp),Pp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",eh),Lp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",eh),Dp=new RegExp("^"+Rp+Ip+Pp+Lp+"$"),Up=["material","materials","bones","map"],Oc=class{constructor(t,e,i){let s=i||Ee.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Ee=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Ap,"")}static parseTrackName(t){let e=Dp.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);Up.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=i(o.children);if(l)return l}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===c){c=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ee.Composite=Oc;Ee.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ee.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ee.prototype.GetterByBindingType=[Ee.prototype._getValue_direct,Ee.prototype._getValue_array,Ee.prototype._getValue_arrayElement,Ee.prototype._getValue_toArray];Ee.prototype.SetterByBindingTypeAndVersioning=[[Ee.prototype._setValue_direct,Ee.prototype._setValue_direct_setNeedsUpdate,Ee.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_array,Ee.prototype._setValue_array_setNeedsUpdate,Ee.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_arrayElement,Ee.prototype._setValue_arrayElement_setNeedsUpdate,Ee.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_fromArray,Ee.prototype._setValue_fromArray_setNeedsUpdate,Ee.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var w_=new Float32Array(1);function nh(n,t,e,i){let s=Fp(i);switch(e){case Zc:return n*t;case Bo:return n*t/s.components*s.byteLength;case ko:return n*t/s.components*s.byteLength;case aa:return n*t*2/s.components*s.byteLength;case zo:return n*t*2/s.components*s.byteLength;case Jc:return n*t*3/s.components*s.byteLength;case Vn:return n*t*4/s.components*s.byteLength;case Vo:return n*t*4/s.components*s.byteLength;case oa:case la:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case ca:case ha:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Go:case Xo:return Math.max(n,16)*Math.max(t,8)/4;case Ho:case Wo:return Math.max(n,8)*Math.max(t,8)/2;case qo:case Yo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case $o:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Zo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Jo:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Ko:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case jo:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Qo:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case tl:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case el:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case nl:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case il:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case sl:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case rl:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case al:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case ol:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case ll:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case cl:case hl:case ul:return Math.ceil(n/4)*Math.ceil(t/4)*16;case fl:case dl:return Math.ceil(n/4)*Math.ceil(t/4)*8;case pl:case ml:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Fp(n){switch(n){case zn:case Xc:return{byteLength:1,components:1};case xr:case qc:case pi:return{byteLength:2,components:1};case No:case Oo:return{byteLength:2,components:4};case An:case Fo:case jn:return{byteLength:4,components:1};case Yc:case $c:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function Zf(){let n=null,t=!1,e=null,i=null;function s(r,a){e(r,a),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function Op(n){let t=new WeakMap;function e(o,l){let c=o.array,u=o.usage,h=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,u),o.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function i(o,l,c){let u=l.array,h=l.updateRanges;if(n.bindBuffer(c,o),h.length===0)n.bufferSubData(c,0,u);else{h.sort((d,g)=>d.start-g.start);let f=0;for(let d=1;d<h.length;d++){let g=h[f],x=h[d];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++f,h[f]=x)}h.length=f+1;for(let d=0,g=h.length;d<g;d++){let x=h[d];n.bufferSubData(c,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(n.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var Bp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,kp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,zp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Vp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Hp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Gp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Wp=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Xp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,qp=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Yp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,$p=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Zp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Jp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Kp=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,jp=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Qp=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,tm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,em=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,nm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,im=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,sm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,rm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,am=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,om=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,lm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,cm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,hm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,um=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,fm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,dm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,pm="gl_FragColor = linearToOutputTexel( gl_FragColor );",mm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,gm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,vm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,xm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,_m=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ym=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,bm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Mm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Sm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,wm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Tm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Em=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Am=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Cm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Rm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Im=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Pm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Lm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Dm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Um=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Fm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Nm=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Om=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Bm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,km=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,zm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Vm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Hm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Gm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Wm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Xm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,qm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Ym=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,$m=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Zm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Jm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Km=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,jm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Qm=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,tg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,eg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,ng=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,ig=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,sg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,rg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ag=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,og=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,lg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,cg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,hg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ug=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,fg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,dg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,pg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,mg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,gg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,vg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,xg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,_g=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,yg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,bg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Mg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Sg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,wg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Tg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Eg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Ag=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Cg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Rg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ig=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Pg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Lg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Dg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ug=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Fg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Ng=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Og=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Bg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Hg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Wg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Xg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,qg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Yg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,$g=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Jg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Kg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,jg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,t0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,e0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,n0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,i0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,s0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,r0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,a0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,o0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,l0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,c0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,h0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,u0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,f0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,d0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,p0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,m0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,g0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Zt={alphahash_fragment:Bp,alphahash_pars_fragment:kp,alphamap_fragment:zp,alphamap_pars_fragment:Vp,alphatest_fragment:Hp,alphatest_pars_fragment:Gp,aomap_fragment:Wp,aomap_pars_fragment:Xp,batching_pars_vertex:qp,batching_vertex:Yp,begin_vertex:$p,beginnormal_vertex:Zp,bsdfs:Jp,iridescence_fragment:Kp,bumpmap_pars_fragment:jp,clipping_planes_fragment:Qp,clipping_planes_pars_fragment:tm,clipping_planes_pars_vertex:em,clipping_planes_vertex:nm,color_fragment:im,color_pars_fragment:sm,color_pars_vertex:rm,color_vertex:am,common:om,cube_uv_reflection_fragment:lm,defaultnormal_vertex:cm,displacementmap_pars_vertex:hm,displacementmap_vertex:um,emissivemap_fragment:fm,emissivemap_pars_fragment:dm,colorspace_fragment:pm,colorspace_pars_fragment:mm,envmap_fragment:gm,envmap_common_pars_fragment:vm,envmap_pars_fragment:xm,envmap_pars_vertex:_m,envmap_physical_pars_fragment:Im,envmap_vertex:ym,fog_vertex:bm,fog_pars_vertex:Mm,fog_fragment:Sm,fog_pars_fragment:wm,gradientmap_pars_fragment:Tm,lightmap_pars_fragment:Em,lights_lambert_fragment:Am,lights_lambert_pars_fragment:Cm,lights_pars_begin:Rm,lights_toon_fragment:Pm,lights_toon_pars_fragment:Lm,lights_phong_fragment:Dm,lights_phong_pars_fragment:Um,lights_physical_fragment:Fm,lights_physical_pars_fragment:Nm,lights_fragment_begin:Om,lights_fragment_maps:Bm,lights_fragment_end:km,logdepthbuf_fragment:zm,logdepthbuf_pars_fragment:Vm,logdepthbuf_pars_vertex:Hm,logdepthbuf_vertex:Gm,map_fragment:Wm,map_pars_fragment:Xm,map_particle_fragment:qm,map_particle_pars_fragment:Ym,metalnessmap_fragment:$m,metalnessmap_pars_fragment:Zm,morphinstance_vertex:Jm,morphcolor_vertex:Km,morphnormal_vertex:jm,morphtarget_pars_vertex:Qm,morphtarget_vertex:tg,normal_fragment_begin:eg,normal_fragment_maps:ng,normal_pars_fragment:ig,normal_pars_vertex:sg,normal_vertex:rg,normalmap_pars_fragment:ag,clearcoat_normal_fragment_begin:og,clearcoat_normal_fragment_maps:lg,clearcoat_pars_fragment:cg,iridescence_pars_fragment:hg,opaque_fragment:ug,packing:fg,premultiplied_alpha_fragment:dg,project_vertex:pg,dithering_fragment:mg,dithering_pars_fragment:gg,roughnessmap_fragment:vg,roughnessmap_pars_fragment:xg,shadowmap_pars_fragment:_g,shadowmap_pars_vertex:yg,shadowmap_vertex:bg,shadowmask_pars_fragment:Mg,skinbase_vertex:Sg,skinning_pars_vertex:wg,skinning_vertex:Tg,skinnormal_vertex:Eg,specularmap_fragment:Ag,specularmap_pars_fragment:Cg,tonemapping_fragment:Rg,tonemapping_pars_fragment:Ig,transmission_fragment:Pg,transmission_pars_fragment:Lg,uv_pars_fragment:Dg,uv_pars_vertex:Ug,uv_vertex:Fg,worldpos_vertex:Ng,background_vert:Og,background_frag:Bg,backgroundCube_vert:kg,backgroundCube_frag:zg,cube_vert:Vg,cube_frag:Hg,depth_vert:Gg,depth_frag:Wg,distanceRGBA_vert:Xg,distanceRGBA_frag:qg,equirect_vert:Yg,equirect_frag:$g,linedashed_vert:Zg,linedashed_frag:Jg,meshbasic_vert:Kg,meshbasic_frag:jg,meshlambert_vert:Qg,meshlambert_frag:t0,meshmatcap_vert:e0,meshmatcap_frag:n0,meshnormal_vert:i0,meshnormal_frag:s0,meshphong_vert:r0,meshphong_frag:a0,meshphysical_vert:o0,meshphysical_frag:l0,meshtoon_vert:c0,meshtoon_frag:h0,points_vert:u0,points_frag:f0,shadow_vert:d0,shadow_frag:p0,sprite_vert:m0,sprite_frag:g0},ht={common:{diffuse:{value:new $t(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Gt}},envmap:{envMap:{value:null},envMapRotation:{value:new Gt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Gt},normalScale:{value:new Jt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $t(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new $t(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0},uvTransform:{value:new Gt}},sprite:{diffuse:{value:new $t(16777215)},opacity:{value:1},center:{value:new Jt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}}},mi={basic:{uniforms:Qe([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.fog]),vertexShader:Zt.meshbasic_vert,fragmentShader:Zt.meshbasic_frag},lambert:{uniforms:Qe([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,ht.lights,{emissive:{value:new $t(0)}}]),vertexShader:Zt.meshlambert_vert,fragmentShader:Zt.meshlambert_frag},phong:{uniforms:Qe([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,ht.lights,{emissive:{value:new $t(0)},specular:{value:new $t(1118481)},shininess:{value:30}}]),vertexShader:Zt.meshphong_vert,fragmentShader:Zt.meshphong_frag},standard:{uniforms:Qe([ht.common,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.roughnessmap,ht.metalnessmap,ht.fog,ht.lights,{emissive:{value:new $t(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag},toon:{uniforms:Qe([ht.common,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.gradientmap,ht.fog,ht.lights,{emissive:{value:new $t(0)}}]),vertexShader:Zt.meshtoon_vert,fragmentShader:Zt.meshtoon_frag},matcap:{uniforms:Qe([ht.common,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,{matcap:{value:null}}]),vertexShader:Zt.meshmatcap_vert,fragmentShader:Zt.meshmatcap_frag},points:{uniforms:Qe([ht.points,ht.fog]),vertexShader:Zt.points_vert,fragmentShader:Zt.points_frag},dashed:{uniforms:Qe([ht.common,ht.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Zt.linedashed_vert,fragmentShader:Zt.linedashed_frag},depth:{uniforms:Qe([ht.common,ht.displacementmap]),vertexShader:Zt.depth_vert,fragmentShader:Zt.depth_frag},normal:{uniforms:Qe([ht.common,ht.bumpmap,ht.normalmap,ht.displacementmap,{opacity:{value:1}}]),vertexShader:Zt.meshnormal_vert,fragmentShader:Zt.meshnormal_frag},sprite:{uniforms:Qe([ht.sprite,ht.fog]),vertexShader:Zt.sprite_vert,fragmentShader:Zt.sprite_frag},background:{uniforms:{uvTransform:{value:new Gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Zt.background_vert,fragmentShader:Zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Gt}},vertexShader:Zt.backgroundCube_vert,fragmentShader:Zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Zt.cube_vert,fragmentShader:Zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Zt.equirect_vert,fragmentShader:Zt.equirect_frag},distanceRGBA:{uniforms:Qe([ht.common,ht.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Zt.distanceRGBA_vert,fragmentShader:Zt.distanceRGBA_frag},shadow:{uniforms:Qe([ht.lights,ht.fog,{color:{value:new $t(0)},opacity:{value:1}}]),vertexShader:Zt.shadow_vert,fragmentShader:Zt.shadow_frag}};mi.physical={uniforms:Qe([mi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Gt},clearcoatNormalScale:{value:new Jt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Gt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Gt},sheen:{value:0},sheenColor:{value:new $t(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Gt},transmissionSamplerSize:{value:new Jt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Gt},attenuationDistance:{value:0},attenuationColor:{value:new $t(0)},specularColor:{value:new $t(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Gt},anisotropyVector:{value:new Jt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Gt}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag};var gl={r:0,b:0,g:0},Ps=new Nn,v0=new le;function x0(n,t,e,i,s,r,a){let o=new $t(0),l=r===!0?0:1,c,u,h=null,f=0,d=null;function g(_){let y=_.isScene===!0?_.background:null;return y&&y.isTexture&&(y=(_.backgroundBlurriness>0?e:t).get(y)),y}function x(_){let y=!1,T=g(_);T===null?p(o,l):T&&T.isColor&&(p(T,1),y=!0);let E=n.xr.getEnvironmentBlendMode();E==="additive"?i.buffers.color.setClear(0,0,0,1,a):E==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||y)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(_,y){let T=g(y);T&&(T.isCubeTexture||T.mapping===sa)?(u===void 0&&(u=new he(new ji(1,1,1),new Le({name:"BackgroundCubeMaterial",uniforms:Is(mi.backgroundCube.uniforms),vertexShader:mi.backgroundCube.vertexShader,fragmentShader:mi.backgroundCube.fragmentShader,side:We,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(E,C,U){this.matrixWorld.copyPosition(U.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),Ps.copy(y.backgroundRotation),Ps.x*=-1,Ps.y*=-1,Ps.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(Ps.y*=-1,Ps.z*=-1),u.material.uniforms.envMap.value=T,u.material.uniforms.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(v0.makeRotationFromEuler(Ps)),u.material.toneMapped=re.getTransfer(T.colorSpace)!==pe,(h!==T||f!==T.version||d!==n.toneMapping)&&(u.material.needsUpdate=!0,h=T,f=T.version,d=n.toneMapping),u.layers.enableAll(),_.unshift(u,u.geometry,u.material,0,0,null)):T&&T.isTexture&&(c===void 0&&(c=new he(new ea(2,2),new Le({name:"BackgroundMaterial",uniforms:Is(mi.background.uniforms),vertexShader:mi.background.vertexShader,fragmentShader:mi.background.fragmentShader,side:Ai,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=T,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=re.getTransfer(T.colorSpace)!==pe,T.matrixAutoUpdate===!0&&T.updateMatrix(),c.material.uniforms.uvTransform.value.copy(T.matrix),(h!==T||f!==T.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,h=T,f=T.version,d=n.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function p(_,y){_.getRGB(gl,Qc(n)),i.buffers.color.setClear(gl.r,gl.g,gl.b,y,a)}function v(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(_,y=1){o.set(_),l=y,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,p(o,l)},render:x,addToRenderList:m,dispose:v}}function _0(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(M,P,D,k,W){let Y=!1,X=h(k,D,P);r!==X&&(r=X,c(r.object)),Y=d(M,k,D,W),Y&&g(M,k,D,W),W!==null&&t.update(W,n.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,y(M,P,D,k),W!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(W).buffer))}function l(){return n.createVertexArray()}function c(M){return n.bindVertexArray(M)}function u(M){return n.deleteVertexArray(M)}function h(M,P,D){let k=D.wireframe===!0,W=i[M.id];W===void 0&&(W={},i[M.id]=W);let Y=W[P.id];Y===void 0&&(Y={},W[P.id]=Y);let X=Y[k];return X===void 0&&(X=f(l()),Y[k]=X),X}function f(M){let P=[],D=[],k=[];for(let W=0;W<e;W++)P[W]=0,D[W]=0,k[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:D,attributeDivisors:k,object:M,attributes:{},index:null}}function d(M,P,D,k){let W=r.attributes,Y=P.attributes,X=0,Q=D.getAttributes();for(let V in Q)if(Q[V].location>=0){let pt=W[V],St=Y[V];if(St===void 0&&(V==="instanceMatrix"&&M.instanceMatrix&&(St=M.instanceMatrix),V==="instanceColor"&&M.instanceColor&&(St=M.instanceColor)),pt===void 0||pt.attribute!==St||St&&pt.data!==St.data)return!0;X++}return r.attributesNum!==X||r.index!==k}function g(M,P,D,k){let W={},Y=P.attributes,X=0,Q=D.getAttributes();for(let V in Q)if(Q[V].location>=0){let pt=Y[V];pt===void 0&&(V==="instanceMatrix"&&M.instanceMatrix&&(pt=M.instanceMatrix),V==="instanceColor"&&M.instanceColor&&(pt=M.instanceColor));let St={};St.attribute=pt,pt&&pt.data&&(St.data=pt.data),W[V]=St,X++}r.attributes=W,r.attributesNum=X,r.index=k}function x(){let M=r.newAttributes;for(let P=0,D=M.length;P<D;P++)M[P]=0}function m(M){p(M,0)}function p(M,P){let D=r.newAttributes,k=r.enabledAttributes,W=r.attributeDivisors;D[M]=1,k[M]===0&&(n.enableVertexAttribArray(M),k[M]=1),W[M]!==P&&(n.vertexAttribDivisor(M,P),W[M]=P)}function v(){let M=r.newAttributes,P=r.enabledAttributes;for(let D=0,k=P.length;D<k;D++)P[D]!==M[D]&&(n.disableVertexAttribArray(D),P[D]=0)}function _(M,P,D,k,W,Y,X){X===!0?n.vertexAttribIPointer(M,P,D,W,Y):n.vertexAttribPointer(M,P,D,k,W,Y)}function y(M,P,D,k){x();let W=k.attributes,Y=D.getAttributes(),X=P.defaultAttributeValues;for(let Q in Y){let V=Y[Q];if(V.location>=0){let at=W[Q];if(at===void 0&&(Q==="instanceMatrix"&&M.instanceMatrix&&(at=M.instanceMatrix),Q==="instanceColor"&&M.instanceColor&&(at=M.instanceColor)),at!==void 0){let pt=at.normalized,St=at.itemSize,qt=t.get(at);if(qt===void 0)continue;let Kt=qt.buffer,de=qt.type,te=qt.bytesPerElement,K=de===n.INT||de===n.UNSIGNED_INT||at.gpuType===Fo;if(at.isInterleavedBufferAttribute){let tt=at.data,mt=tt.stride,Lt=at.offset;if(tt.isInstancedInterleavedBuffer){for(let Ct=0;Ct<V.locationSize;Ct++)p(V.location+Ct,tt.meshPerAttribute);M.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let Ct=0;Ct<V.locationSize;Ct++)m(V.location+Ct);n.bindBuffer(n.ARRAY_BUFFER,Kt);for(let Ct=0;Ct<V.locationSize;Ct++)_(V.location+Ct,St/V.locationSize,de,pt,mt*te,(Lt+St/V.locationSize*Ct)*te,K)}else{if(at.isInstancedBufferAttribute){for(let tt=0;tt<V.locationSize;tt++)p(V.location+tt,at.meshPerAttribute);M.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let tt=0;tt<V.locationSize;tt++)m(V.location+tt);n.bindBuffer(n.ARRAY_BUFFER,Kt);for(let tt=0;tt<V.locationSize;tt++)_(V.location+tt,St/V.locationSize,de,pt,St*te,St/V.locationSize*tt*te,K)}}else if(X!==void 0){let pt=X[Q];if(pt!==void 0)switch(pt.length){case 2:n.vertexAttrib2fv(V.location,pt);break;case 3:n.vertexAttrib3fv(V.location,pt);break;case 4:n.vertexAttrib4fv(V.location,pt);break;default:n.vertexAttrib1fv(V.location,pt)}}}}v()}function T(){U();for(let M in i){let P=i[M];for(let D in P){let k=P[D];for(let W in k)u(k[W].object),delete k[W];delete P[D]}delete i[M]}}function E(M){if(i[M.id]===void 0)return;let P=i[M.id];for(let D in P){let k=P[D];for(let W in k)u(k[W].object),delete k[W];delete P[D]}delete i[M.id]}function C(M){for(let P in i){let D=i[P];if(D[M.id]===void 0)continue;let k=D[M.id];for(let W in k)u(k[W].object),delete k[W];delete D[M.id]}}function U(){w(),a=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:U,resetDefaultState:w,dispose:T,releaseStatesOfGeometry:E,releaseStatesOfProgram:C,initAttributes:x,enableAttribute:m,disableUnusedAttributes:v}}function y0(n,t,e){let i;function s(c){i=c}function r(c,u){n.drawArrays(i,c,u),e.update(u,i,1)}function a(c,u,h){h!==0&&(n.drawArraysInstanced(i,c,u,h),e.update(u,i,h))}function o(c,u,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,u,0,h);let d=0;for(let g=0;g<h;g++)d+=u[g];e.update(d,i,1)}function l(c,u,h,f){if(h===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<c.length;g++)a(c[g],u[g],f[g]);else{d.multiDrawArraysInstancedWEBGL(i,c,0,u,0,f,0,h);let g=0;for(let x=0;x<h;x++)g+=u[x]*f[x];e.update(g,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function b0(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let C=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(C){return!(C!==Vn&&i.convert(C)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(C){let U=C===pi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(C!==zn&&i.convert(C)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==jn&&!U)}function l(C){if(C==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",u=l(c);u!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let h=e.logarithmicDepthBuffer===!0,f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),_=n.getParameter(n.MAX_VARYING_VECTORS),y=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),T=g>0,E=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:v,maxVaryings:_,maxFragmentUniforms:y,vertexTextures:T,maxSamples:E}}function M0(n){let t=this,e=null,i=0,s=!1,r=!1,a=new ai,o=new Gt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let d=h.length!==0||f||i!==0||s;return s=f,i=h.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){e=u(h,f,0)},this.setState=function(h,f,d){let g=h.clippingPlanes,x=h.clipIntersection,m=h.clipShadows,p=n.get(h);if(!s||g===null||g.length===0||r&&!m)r?u(null):c();else{let v=r?0:i,_=v*4,y=p.clippingState||null;l.value=y,y=u(g,f,_,d);for(let T=0;T!==_;++T)y[T]=e[T];p.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(h,f,d,g){let x=h!==null?h.length:0,m=null;if(x!==0){if(m=l.value,g!==!0||m===null){let p=d+x*4,v=f.matrixWorldInverse;o.getNormalMatrix(v),(m===null||m.length<p)&&(m=new Float32Array(p));for(let _=0,y=d;_!==x;++_,y+=4)a.copy(h[_]).applyMatrix4(v,o),a.normal.toArray(m,y),m[y+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}function S0(n){let t=new WeakMap;function e(a,o){return o===Lo?a.mapping=As:o===Do&&(a.mapping=Cs),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===Lo||o===Do)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new fo(l.height);return c.fromEquirectangularTexture(n,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}var Sr=4,Ef=[.125,.215,.35,.446,.526,.582],Us=20,ih=new ui,Af=new $t,sh=null,rh=0,ah=0,oh=!1,Ds=(1+Math.sqrt(5))/2,Mr=1/Ds,Cf=[new N(-Ds,Mr,0),new N(Ds,Mr,0),new N(-Mr,0,Ds),new N(Mr,0,Ds),new N(0,Ds,-Mr),new N(0,Ds,Mr),new N(-1,1,-1),new N(1,1,-1),new N(-1,1,1),new N(1,1,1)],w0=new N,_l=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100,r={}){let{size:a=256,position:o=w0}=r;sh=this._renderer.getRenderTarget(),rh=this._renderer.getActiveCubeFace(),ah=this._renderer.getActiveMipmapLevel(),oh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,i,s,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Pf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=If(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(sh,rh,ah),this._renderer.xr.enabled=oh,t.scissorTest=!1,vl(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===As||t.mapping===Cs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),sh=this._renderer.getRenderTarget(),rh=this._renderer.getActiveCubeFace(),ah=this._renderer.getActiveMipmapLevel(),oh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:Ue,minFilter:Ue,generateMipmaps:!1,type:pi,format:Vn,colorSpace:Ci,depthBuffer:!1},s=Rf(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Rf(t,e,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=T0(r)),this._blurMaterial=E0(r,t,e)}return s}_compileMaterial(t){let e=new he(this._lodPlanes[0],t);this._renderer.compile(e,ih)}_sceneToCubeUV(t,e,i,s,r){let l=new Je(90,1,e,i),c=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],h=this._renderer,f=h.autoClear,d=h.toneMapping;h.getClearColor(Af),h.toneMapping=Kn,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null));let x=new ws({name:"PMREM.Background",side:We,depthWrite:!1,depthTest:!1}),m=new he(new ji,x),p=!1,v=t.background;v?v.isColor&&(x.color.copy(v),t.background=null,p=!0):(x.color.copy(Af),p=!0);for(let _=0;_<6;_++){let y=_%3;y===0?(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+u[_],r.y,r.z)):y===1?(l.up.set(0,0,c[_]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+u[_],r.z)):(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+u[_]));let T=this._cubeSize;vl(s,y*T,_>2?T:0,T,T),h.setRenderTarget(s),p&&h.render(m,l),h.render(t,l)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=d,h.autoClear=f,t.background=v}_textureToCubeUV(t,e){let i=this._renderer,s=t.mapping===As||t.mapping===Cs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Pf()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=If());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new he(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;vl(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(a,ih)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Cf[(s-r-1)%Cf.length];this._blur(t,r-1,r,a,o)}e.autoClear=i}_blur(t,e,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,i,s,"latitudinal",r),this._halfBlur(a,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,h=new he(this._lodPlanes[s],c),f=c.uniforms,d=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*Us-1),x=r/g,m=isFinite(r)?1+Math.floor(u*x):Us;m>Us&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Us}`);let p=[],v=0;for(let C=0;C<Us;++C){let U=C/x,w=Math.exp(-U*U/2);p.push(w),C===0?v+=w:C<m&&(v+=2*w)}for(let C=0;C<p.length;C++)p[C]=p[C]/v;f.envMap.value=t.texture,f.samples.value=m,f.weights.value=p,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:_}=this;f.dTheta.value=g,f.mipInt.value=_-i;let y=this._sizeLods[s],T=3*y*(s>_-Sr?s-_+Sr:0),E=4*(this._cubeSize-y);vl(e,T,E,3*y,2*y),l.setRenderTarget(e),l.render(h,ih)}};function T0(n){let t=[],e=[],i=[],s=n,r=n-Sr+1+Ef.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>n-Sr?l=Ef[a-n+Sr-1]:a===0&&(l=0),i.push(l);let c=1/(o-2),u=-c,h=1+c,f=[u,u,h,u,h,h,u,u,h,h,u,h],d=6,g=6,x=3,m=2,p=1,v=new Float32Array(x*g*d),_=new Float32Array(m*g*d),y=new Float32Array(p*g*d);for(let E=0;E<d;E++){let C=E%3*2/3-1,U=E>2?0:-1,w=[C,U,0,C+2/3,U,0,C+2/3,U+1,0,C,U,0,C+2/3,U+1,0,C,U+1,0];v.set(w,x*g*E),_.set(f,m*g*E);let M=[E,E,E,E,E,E];y.set(M,p*g*E)}let T=new je;T.setAttribute("position",new ie(v,x)),T.setAttribute("uv",new ie(_,m)),T.setAttribute("faceIndex",new ie(y,p)),t.push(T),s>Sr&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function Rf(n,t,e){let i=new Ge(n,t,e);return i.texture.mapping=sa,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function vl(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function E0(n,t,e){let i=new Float32Array(Us),s=new N(0,1,0);return new Le({name:"SphericalGaussianBlur",defines:{n:Us,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:vh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Pi,depthTest:!1,depthWrite:!1})}function If(){return new Le({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:vh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Pi,depthTest:!1,depthWrite:!1})}function Pf(){return new Le({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:vh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Pi,depthTest:!1,depthWrite:!1})}function vh(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function A0(n){let t=new WeakMap,e=null;function i(o){if(o&&o.isTexture){let l=o.mapping,c=l===Lo||l===Do,u=l===As||l===Cs;if(c||u){let h=t.get(o),f=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return e===null&&(e=new _l(n)),h=c?e.fromEquirectangular(o,h):e.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,t.set(o,h),h.texture;if(h!==void 0)return h.texture;{let d=o.image;return c&&d&&d.height>0||u&&d&&s(d)?(e===null&&(e=new _l(n)),h=c?e.fromEquirectangular(o):e.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,t.set(o,h),o.addEventListener("dispose",r),h.texture):null}}}return o}function s(o){let l=0,c=6;for(let u=0;u<c;u++)o[u]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:a}}function C0(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&fr("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function R0(n,t,e,i){let s={},r=new WeakMap;function a(h){let f=h.target;f.index!==null&&t.remove(f.index);for(let g in f.attributes)t.remove(f.attributes[g]);f.removeEventListener("dispose",a),delete s[f.id];let d=r.get(f);d&&(t.remove(d),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function o(h,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,e.memory.geometries++),f}function l(h){let f=h.attributes;for(let d in f)t.update(f[d],n.ARRAY_BUFFER)}function c(h){let f=[],d=h.index,g=h.attributes.position,x=0;if(d!==null){let v=d.array;x=d.version;for(let _=0,y=v.length;_<y;_+=3){let T=v[_+0],E=v[_+1],C=v[_+2];f.push(T,E,E,C,C,T)}}else if(g!==void 0){let v=g.array;x=g.version;for(let _=0,y=v.length/3-1;_<y;_+=3){let T=_+0,E=_+1,C=_+2;f.push(T,E,E,C,C,T)}}else return;let m=new(jc(f)?Zr:$r)(f,1);m.version=x;let p=r.get(h);p&&t.remove(p),r.set(h,m)}function u(h){let f=r.get(h);if(f){let d=h.index;d!==null&&f.version<d.version&&c(h)}else c(h);return r.get(h)}return{get:o,update:l,getWireframeAttribute:u}}function I0(n,t,e){let i;function s(f){i=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,d){n.drawElements(i,d,r,f*a),e.update(d,i,1)}function c(f,d,g){g!==0&&(n.drawElementsInstanced(i,d,r,f*a,g),e.update(d,i,g))}function u(f,d,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,f,0,g);let m=0;for(let p=0;p<g;p++)m+=d[p];e.update(m,i,1)}function h(f,d,g,x){if(g===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<f.length;p++)c(f[p]/a,d[p],x[p]);else{m.multiDrawElementsInstancedWEBGL(i,d,0,r,f,0,x,0,g);let p=0;for(let v=0;v<g;v++)p+=d[v]*x[v];e.update(p,i,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function P0(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(r/3);break;case n.LINES:e.lines+=o*(r/2);break;case n.LINE_STRIP:e.lines+=o*(r-1);break;case n.LINE_LOOP:e.lines+=o*r;break;case n.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function L0(n,t,e){let i=new WeakMap,s=new ge;function r(a,o,l){let c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=u!==void 0?u.length:0,f=i.get(o);if(f===void 0||f.count!==h){let w=function(){C.dispose(),i.delete(o),o.removeEventListener("dispose",w)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],_=0;d===!0&&(_=1),g===!0&&(_=2),x===!0&&(_=3);let y=o.attributes.position.count*_,T=1;y>t.maxTextureSize&&(T=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let E=new Float32Array(y*T*4*h),C=new qr(E,y,T,h);C.type=jn,C.needsUpdate=!0;let U=_*4;for(let M=0;M<h;M++){let P=m[M],D=p[M],k=v[M],W=y*T*4*M;for(let Y=0;Y<P.count;Y++){let X=Y*U;d===!0&&(s.fromBufferAttribute(P,Y),E[W+X+0]=s.x,E[W+X+1]=s.y,E[W+X+2]=s.z,E[W+X+3]=0),g===!0&&(s.fromBufferAttribute(D,Y),E[W+X+4]=s.x,E[W+X+5]=s.y,E[W+X+6]=s.z,E[W+X+7]=0),x===!0&&(s.fromBufferAttribute(k,Y),E[W+X+8]=s.x,E[W+X+9]=s.y,E[W+X+10]=s.z,E[W+X+11]=k.itemSize===4?s.w:1)}}f={count:h,texture:C,size:new Jt(y,T)},i.set(o,f),o.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let g=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function D0(n,t,e,i){let s=new WeakMap;function r(l){let c=i.render.frame,u=l.geometry,h=t.get(l,u);if(s.get(h)!==c&&(t.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return h}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var Jf=new Ke,Lf=new hi(1,1),Kf=new qr,jf=new pr,Qf=new Jr,Df=[],Uf=[],Ff=new Float32Array(16),Nf=new Float32Array(9),Of=new Float32Array(4);function Tr(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=Df[s];if(r===void 0&&(r=new Float32Array(s),Df[s]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(r,o)}return r}function ke(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function ze(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function bl(n,t){let e=Uf[t];e===void 0&&(e=new Int32Array(t),Uf[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function U0(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function F0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ke(e,t))return;n.uniform2fv(this.addr,t),ze(e,t)}}function N0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ke(e,t))return;n.uniform3fv(this.addr,t),ze(e,t)}}function O0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ke(e,t))return;n.uniform4fv(this.addr,t),ze(e,t)}}function B0(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(ke(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),ze(e,t)}else{if(ke(e,i))return;Of.set(i),n.uniformMatrix2fv(this.addr,!1,Of),ze(e,i)}}function k0(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(ke(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),ze(e,t)}else{if(ke(e,i))return;Nf.set(i),n.uniformMatrix3fv(this.addr,!1,Nf),ze(e,i)}}function z0(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(ke(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),ze(e,t)}else{if(ke(e,i))return;Ff.set(i),n.uniformMatrix4fv(this.addr,!1,Ff),ze(e,i)}}function V0(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function H0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ke(e,t))return;n.uniform2iv(this.addr,t),ze(e,t)}}function G0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ke(e,t))return;n.uniform3iv(this.addr,t),ze(e,t)}}function W0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ke(e,t))return;n.uniform4iv(this.addr,t),ze(e,t)}}function X0(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function q0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ke(e,t))return;n.uniform2uiv(this.addr,t),ze(e,t)}}function Y0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ke(e,t))return;n.uniform3uiv(this.addr,t),ze(e,t)}}function $0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ke(e,t))return;n.uniform4uiv(this.addr,t),ze(e,t)}}function Z0(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(Lf.compareFunction=Rs,r=Lf):r=Jf,e.setTexture2D(t||r,s)}function J0(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||jf,s)}function K0(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||Qf,s)}function j0(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||Kf,s)}function Q0(n){switch(n){case 5126:return U0;case 35664:return F0;case 35665:return N0;case 35666:return O0;case 35674:return B0;case 35675:return k0;case 35676:return z0;case 5124:case 35670:return V0;case 35667:case 35671:return H0;case 35668:case 35672:return G0;case 35669:case 35673:return W0;case 5125:return X0;case 36294:return q0;case 36295:return Y0;case 36296:return $0;case 35678:case 36198:case 36298:case 36306:case 35682:return Z0;case 35679:case 36299:case 36307:return J0;case 35680:case 36300:case 36308:case 36293:return K0;case 36289:case 36303:case 36311:case 36292:return j0}}function tv(n,t){n.uniform1fv(this.addr,t)}function ev(n,t){let e=Tr(t,this.size,2);n.uniform2fv(this.addr,e)}function nv(n,t){let e=Tr(t,this.size,3);n.uniform3fv(this.addr,e)}function iv(n,t){let e=Tr(t,this.size,4);n.uniform4fv(this.addr,e)}function sv(n,t){let e=Tr(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function rv(n,t){let e=Tr(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function av(n,t){let e=Tr(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function ov(n,t){n.uniform1iv(this.addr,t)}function lv(n,t){n.uniform2iv(this.addr,t)}function cv(n,t){n.uniform3iv(this.addr,t)}function hv(n,t){n.uniform4iv(this.addr,t)}function uv(n,t){n.uniform1uiv(this.addr,t)}function fv(n,t){n.uniform2uiv(this.addr,t)}function dv(n,t){n.uniform3uiv(this.addr,t)}function pv(n,t){n.uniform4uiv(this.addr,t)}function mv(n,t,e){let i=this.cache,s=t.length,r=bl(e,s);ke(i,r)||(n.uniform1iv(this.addr,r),ze(i,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||Jf,r[a])}function gv(n,t,e){let i=this.cache,s=t.length,r=bl(e,s);ke(i,r)||(n.uniform1iv(this.addr,r),ze(i,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||jf,r[a])}function vv(n,t,e){let i=this.cache,s=t.length,r=bl(e,s);ke(i,r)||(n.uniform1iv(this.addr,r),ze(i,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||Qf,r[a])}function xv(n,t,e){let i=this.cache,s=t.length,r=bl(e,s);ke(i,r)||(n.uniform1iv(this.addr,r),ze(i,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Kf,r[a])}function _v(n){switch(n){case 5126:return tv;case 35664:return ev;case 35665:return nv;case 35666:return iv;case 35674:return sv;case 35675:return rv;case 35676:return av;case 5124:case 35670:return ov;case 35667:case 35671:return lv;case 35668:case 35672:return cv;case 35669:case 35673:return hv;case 5125:return uv;case 36294:return fv;case 36295:return dv;case 36296:return pv;case 35678:case 36198:case 36298:case 36306:case 35682:return mv;case 35679:case 36299:case 36307:return gv;case 35680:case 36300:case 36308:case 36293:return vv;case 36289:case 36303:case 36311:case 36292:return xv}}var ch=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Q0(e.type)}},hh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=_v(e.type)}},uh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],i)}}},lh=/(\w+)(\])?(\[|\.)?/g;function Bf(n,t){n.seq.push(t),n.map[t.id]=t}function yv(n,t,e){let i=n.name,s=i.length;for(lh.lastIndex=0;;){let r=lh.exec(i),a=lh.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Bf(e,c===void 0?new ch(o,n,t):new hh(o,n,t));break}else{let h=e.map[o];h===void 0&&(h=new uh(o),Bf(e,h)),e=h}}}var wr=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);yv(r,a,this)}}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&i.push(a)}return i}};function kf(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var bv=37297,Mv=0;function Sv(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var zf=new Gt;function wv(n){re._getMatrix(zf,re.workingColorSpace,n);let t=`mat3( ${zf.elements.map(e=>e.toFixed(4))} )`;switch(re.getTransfer(n)){case Wr:return[t,"LinearTransferOETF"];case pe:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Vf(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Sv(n.getShaderSource(t),o)}else return r}function Tv(n,t){let e=wv(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Ev(n,t){let e;switch(t){case ef:e="Linear";break;case nf:e="Reinhard";break;case sf:e="Cineon";break;case rf:e="ACESFilmic";break;case of:e="AgX";break;case lf:e="Neutral";break;case af:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var xl=new N;function Av(){re.getLuminanceCoefficients(xl);let n=xl.x.toFixed(4),t=xl.y.toFixed(4),e=xl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Cv(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(fa).join(`
`)}function Rv(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Iv(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function fa(n){return n!==""}function Hf(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Gf(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Pv=/^[ \t]*#include +<([\w\d./]+)>/gm;function fh(n){return n.replace(Pv,Dv)}var Lv=new Map;function Dv(n,t){let e=Zt[t];if(e===void 0){let i=Lv.get(t);if(i!==void 0)e=Zt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return fh(e)}var Uv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Wf(n){return n.replace(Uv,Fv)}function Fv(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Xf(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Nv(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===kc?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Nu?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===fi&&(t="SHADOWMAP_TYPE_VSM"),t}function Ov(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case As:case Cs:t="ENVMAP_TYPE_CUBE";break;case sa:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Bv(n){let t="ENVMAP_MODE_REFLECTION";return n.envMap&&n.envMapMode===Cs&&(t="ENVMAP_MODE_REFRACTION"),t}function kv(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Gc:t="ENVMAP_BLENDING_MULTIPLY";break;case Qu:t="ENVMAP_BLENDING_MIX";break;case tf:t="ENVMAP_BLENDING_ADD";break}return t}function zv(n){let t=n.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function Vv(n,t,e,i){let s=n.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=Nv(e),c=Ov(e),u=Bv(e),h=kv(e),f=zv(e),d=Cv(e),g=Rv(r),x=s.createProgram(),m,p,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(fa).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(fa).join(`
`),p.length>0&&(p+=`
`)):(m=[Xf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(fa).join(`
`),p=[Xf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Kn?"#define TONE_MAPPING":"",e.toneMapping!==Kn?Zt.tonemapping_pars_fragment:"",e.toneMapping!==Kn?Ev("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Zt.colorspace_pars_fragment,Tv("linearToOutputTexel",e.outputColorSpace),Av(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(fa).join(`
`)),a=fh(a),a=Hf(a,e),a=Gf(a,e),o=fh(o),o=Hf(o,e),o=Gf(o,e),a=Wf(a),o=Wf(o),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===Kc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Kc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let _=v+m+a,y=v+p+o,T=kf(s,s.VERTEX_SHADER,_),E=kf(s,s.FRAGMENT_SHADER,y);s.attachShader(x,T),s.attachShader(x,E),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function C(P){if(n.debug.checkShaderErrors){let D=s.getProgramInfoLog(x)||"",k=s.getShaderInfoLog(T)||"",W=s.getShaderInfoLog(E)||"",Y=D.trim(),X=k.trim(),Q=W.trim(),V=!0,at=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(V=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,T,E);else{let pt=Vf(s,T,"vertex"),St=Vf(s,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+Y+`
`+pt+`
`+St)}else Y!==""?console.warn("THREE.WebGLProgram: Program Info Log:",Y):(X===""||Q==="")&&(at=!1);at&&(P.diagnostics={runnable:V,programLog:Y,vertexShader:{log:X,prefix:m},fragmentShader:{log:Q,prefix:p}})}s.deleteShader(T),s.deleteShader(E),U=new wr(s,x),w=Iv(s,x)}let U;this.getUniforms=function(){return U===void 0&&C(this),U};let w;this.getAttributes=function(){return w===void 0&&C(this),w};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(x,bv)),M},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Mv++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=T,this.fragmentShader=E,this}var Hv=0,dh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new ph(t),e.set(t,i)),i}},ph=class{constructor(t){this.id=Hv++,this.code=t,this.usedTimes=0}};function Gv(n,t,e,i,s,r,a){let o=new Yr,l=new dh,c=new Set,u=[],h=s.logarithmicDepthBuffer,f=s.vertexTextures,d=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(w){return c.add(w),w===0?"uv":`uv${w}`}function m(w,M,P,D,k){let W=D.fog,Y=k.geometry,X=w.isMeshStandardMaterial?D.environment:null,Q=(w.isMeshStandardMaterial?e:t).get(w.envMap||X),V=Q&&Q.mapping===sa?Q.image.height:null,at=g[w.type];w.precision!==null&&(d=s.getMaxPrecision(w.precision),d!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",d,"instead."));let pt=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,St=pt!==void 0?pt.length:0,qt=0;Y.morphAttributes.position!==void 0&&(qt=1),Y.morphAttributes.normal!==void 0&&(qt=2),Y.morphAttributes.color!==void 0&&(qt=3);let Kt,de,te,K;if(at){let ue=mi[at];Kt=ue.vertexShader,de=ue.fragmentShader}else Kt=w.vertexShader,de=w.fragmentShader,l.update(w),te=l.getVertexShaderID(w),K=l.getFragmentShaderID(w);let tt=n.getRenderTarget(),mt=n.state.buffers.depth.getReversed(),Lt=k.isInstancedMesh===!0,Ct=k.isBatchedMesh===!0,se=!!w.map,qe=!!w.matcap,I=!!Q,Ae=!!w.aoMap,Ht=!!w.lightMap,Nt=!!w.bumpMap,yt=!!w.normalMap,Ce=!!w.displacementMap,bt=!!w.emissiveMap,Yt=!!w.metalnessMap,Ve=!!w.roughnessMap,Ne=w.anisotropy>0,A=w.clearcoat>0,b=w.dispersion>0,z=w.iridescence>0,J=w.sheen>0,et=w.transmission>0,Z=Ne&&!!w.anisotropyMap,At=A&&!!w.clearcoatMap,ot=A&&!!w.clearcoatNormalMap,Mt=A&&!!w.clearcoatRoughnessMap,wt=z&&!!w.iridescenceMap,st=z&&!!w.iridescenceThicknessMap,dt=J&&!!w.sheenColorMap,Ut=J&&!!w.sheenRoughnessMap,Tt=!!w.specularMap,ut=!!w.specularColorMap,Wt=!!w.specularIntensityMap,F=et&&!!w.transmissionMap,rt=et&&!!w.thicknessMap,lt=!!w.gradientMap,vt=!!w.alphaMap,nt=w.alphaTest>0,j=!!w.alphaHash,_t=!!w.extensions,zt=Kn;w.toneMapped&&(tt===null||tt.isXRRenderTarget===!0)&&(zt=n.toneMapping);let Se={shaderID:at,shaderType:w.type,shaderName:w.name,vertexShader:Kt,fragmentShader:de,defines:w.defines,customVertexShaderID:te,customFragmentShaderID:K,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:d,batching:Ct,batchingColor:Ct&&k._colorsTexture!==null,instancing:Lt,instancingColor:Lt&&k.instanceColor!==null,instancingMorph:Lt&&k.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:tt===null?n.outputColorSpace:tt.isXRRenderTarget===!0?tt.texture.colorSpace:Ci,alphaToCoverage:!!w.alphaToCoverage,map:se,matcap:qe,envMap:I,envMapMode:I&&Q.mapping,envMapCubeUVHeight:V,aoMap:Ae,lightMap:Ht,bumpMap:Nt,normalMap:yt,displacementMap:f&&Ce,emissiveMap:bt,normalMapObjectSpace:yt&&w.normalMapType===df,normalMapTangentSpace:yt&&w.normalMapType===ff,metalnessMap:Yt,roughnessMap:Ve,anisotropy:Ne,anisotropyMap:Z,clearcoat:A,clearcoatMap:At,clearcoatNormalMap:ot,clearcoatRoughnessMap:Mt,dispersion:b,iridescence:z,iridescenceMap:wt,iridescenceThicknessMap:st,sheen:J,sheenColorMap:dt,sheenRoughnessMap:Ut,specularMap:Tt,specularColorMap:ut,specularIntensityMap:Wt,transmission:et,transmissionMap:F,thicknessMap:rt,gradientMap:lt,opaque:w.transparent===!1&&w.blending===bs&&w.alphaToCoverage===!1,alphaMap:vt,alphaTest:nt,alphaHash:j,combine:w.combine,mapUv:se&&x(w.map.channel),aoMapUv:Ae&&x(w.aoMap.channel),lightMapUv:Ht&&x(w.lightMap.channel),bumpMapUv:Nt&&x(w.bumpMap.channel),normalMapUv:yt&&x(w.normalMap.channel),displacementMapUv:Ce&&x(w.displacementMap.channel),emissiveMapUv:bt&&x(w.emissiveMap.channel),metalnessMapUv:Yt&&x(w.metalnessMap.channel),roughnessMapUv:Ve&&x(w.roughnessMap.channel),anisotropyMapUv:Z&&x(w.anisotropyMap.channel),clearcoatMapUv:At&&x(w.clearcoatMap.channel),clearcoatNormalMapUv:ot&&x(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Mt&&x(w.clearcoatRoughnessMap.channel),iridescenceMapUv:wt&&x(w.iridescenceMap.channel),iridescenceThicknessMapUv:st&&x(w.iridescenceThicknessMap.channel),sheenColorMapUv:dt&&x(w.sheenColorMap.channel),sheenRoughnessMapUv:Ut&&x(w.sheenRoughnessMap.channel),specularMapUv:Tt&&x(w.specularMap.channel),specularColorMapUv:ut&&x(w.specularColorMap.channel),specularIntensityMapUv:Wt&&x(w.specularIntensityMap.channel),transmissionMapUv:F&&x(w.transmissionMap.channel),thicknessMapUv:rt&&x(w.thicknessMap.channel),alphaMapUv:vt&&x(w.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(yt||Ne),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:k.isPoints===!0&&!!Y.attributes.uv&&(se||vt),fog:!!W,useFog:w.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:w.flatShading===!0&&w.wireframe===!1,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:mt,skinning:k.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:St,morphTextureStride:qt,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:w.dithering,shadowMapEnabled:n.shadowMap.enabled&&P.length>0,shadowMapType:n.shadowMap.type,toneMapping:zt,decodeVideoTexture:se&&w.map.isVideoTexture===!0&&re.getTransfer(w.map.colorSpace)===pe,decodeVideoTextureEmissive:bt&&w.emissiveMap.isVideoTexture===!0&&re.getTransfer(w.emissiveMap.colorSpace)===pe,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===vn,flipSided:w.side===We,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:_t&&w.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(_t&&w.extensions.multiDraw===!0||Ct)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return Se.vertexUv1s=c.has(1),Se.vertexUv2s=c.has(2),Se.vertexUv3s=c.has(3),c.clear(),Se}function p(w){let M=[];if(w.shaderID?M.push(w.shaderID):(M.push(w.customVertexShaderID),M.push(w.customFragmentShaderID)),w.defines!==void 0)for(let P in w.defines)M.push(P),M.push(w.defines[P]);return w.isRawShaderMaterial===!1&&(v(M,w),_(M,w),M.push(n.outputColorSpace)),M.push(w.customProgramCacheKey),M.join()}function v(w,M){w.push(M.precision),w.push(M.outputColorSpace),w.push(M.envMapMode),w.push(M.envMapCubeUVHeight),w.push(M.mapUv),w.push(M.alphaMapUv),w.push(M.lightMapUv),w.push(M.aoMapUv),w.push(M.bumpMapUv),w.push(M.normalMapUv),w.push(M.displacementMapUv),w.push(M.emissiveMapUv),w.push(M.metalnessMapUv),w.push(M.roughnessMapUv),w.push(M.anisotropyMapUv),w.push(M.clearcoatMapUv),w.push(M.clearcoatNormalMapUv),w.push(M.clearcoatRoughnessMapUv),w.push(M.iridescenceMapUv),w.push(M.iridescenceThicknessMapUv),w.push(M.sheenColorMapUv),w.push(M.sheenRoughnessMapUv),w.push(M.specularMapUv),w.push(M.specularColorMapUv),w.push(M.specularIntensityMapUv),w.push(M.transmissionMapUv),w.push(M.thicknessMapUv),w.push(M.combine),w.push(M.fogExp2),w.push(M.sizeAttenuation),w.push(M.morphTargetsCount),w.push(M.morphAttributeCount),w.push(M.numDirLights),w.push(M.numPointLights),w.push(M.numSpotLights),w.push(M.numSpotLightMaps),w.push(M.numHemiLights),w.push(M.numRectAreaLights),w.push(M.numDirLightShadows),w.push(M.numPointLightShadows),w.push(M.numSpotLightShadows),w.push(M.numSpotLightShadowsWithMaps),w.push(M.numLightProbes),w.push(M.shadowMapType),w.push(M.toneMapping),w.push(M.numClippingPlanes),w.push(M.numClipIntersection),w.push(M.depthPacking)}function _(w,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),M.gradientMap&&o.enable(22),w.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reversedDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),w.push(o.mask)}function y(w){let M=g[w.type],P;if(M){let D=mi[M];P=wf.clone(D.uniforms)}else P=w.uniforms;return P}function T(w,M){let P;for(let D=0,k=u.length;D<k;D++){let W=u[D];if(W.cacheKey===M){P=W,++P.usedTimes;break}}return P===void 0&&(P=new Vv(n,M,w,r),u.push(P)),P}function E(w){if(--w.usedTimes===0){let M=u.indexOf(w);u[M]=u[u.length-1],u.pop(),w.destroy()}}function C(w){l.remove(w)}function U(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:y,acquireProgram:T,releaseProgram:E,releaseShaderCache:C,programs:u,dispose:U}}function Wv(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function Xv(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function qf(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Yf(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function a(h,f,d,g,x,m){let p=n[t];return p===void 0?(p={id:h.id,object:h,geometry:f,material:d,groupOrder:g,renderOrder:h.renderOrder,z:x,group:m},n[t]=p):(p.id=h.id,p.object=h,p.geometry=f,p.material=d,p.groupOrder=g,p.renderOrder=h.renderOrder,p.z=x,p.group=m),t++,p}function o(h,f,d,g,x,m){let p=a(h,f,d,g,x,m);d.transmission>0?i.push(p):d.transparent===!0?s.push(p):e.push(p)}function l(h,f,d,g,x,m){let p=a(h,f,d,g,x,m);d.transmission>0?i.unshift(p):d.transparent===!0?s.unshift(p):e.unshift(p)}function c(h,f){e.length>1&&e.sort(h||Xv),i.length>1&&i.sort(f||qf),s.length>1&&s.sort(f||qf)}function u(){for(let h=t,f=n.length;h<f;h++){let d=n[h];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:o,unshift:l,finish:u,sort:c}}function qv(){let n=new WeakMap;function t(i,s){let r=n.get(i),a;return r===void 0?(a=new Yf,n.set(i,[a])):s>=r.length?(a=new Yf,r.push(a)):a=r[s],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function Yv(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new N,color:new $t};break;case"SpotLight":e={position:new N,direction:new N,color:new $t,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new N,color:new $t,distance:0,decay:0};break;case"HemisphereLight":e={direction:new N,skyColor:new $t,groundColor:new $t};break;case"RectAreaLight":e={color:new $t,position:new N,halfWidth:new N,halfHeight:new N};break}return n[t.id]=e,e}}}function $v(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Jt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Jt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Jt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var Zv=0;function Jv(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function Kv(n){let t=new Yv,e=$v(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new N);let s=new N,r=new le,a=new le;function o(c){let u=0,h=0,f=0;for(let w=0;w<9;w++)i.probe[w].set(0,0,0);let d=0,g=0,x=0,m=0,p=0,v=0,_=0,y=0,T=0,E=0,C=0;c.sort(Jv);for(let w=0,M=c.length;w<M;w++){let P=c[w],D=P.color,k=P.intensity,W=P.distance,Y=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)u+=D.r*k,h+=D.g*k,f+=D.b*k;else if(P.isLightProbe){for(let X=0;X<9;X++)i.probe[X].addScaledVector(P.sh.coefficients[X],k);C++}else if(P.isDirectionalLight){let X=t.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let Q=P.shadow,V=e.get(P);V.shadowIntensity=Q.intensity,V.shadowBias=Q.bias,V.shadowNormalBias=Q.normalBias,V.shadowRadius=Q.radius,V.shadowMapSize=Q.mapSize,i.directionalShadow[d]=V,i.directionalShadowMap[d]=Y,i.directionalShadowMatrix[d]=P.shadow.matrix,v++}i.directional[d]=X,d++}else if(P.isSpotLight){let X=t.get(P);X.position.setFromMatrixPosition(P.matrixWorld),X.color.copy(D).multiplyScalar(k),X.distance=W,X.coneCos=Math.cos(P.angle),X.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),X.decay=P.decay,i.spot[x]=X;let Q=P.shadow;if(P.map&&(i.spotLightMap[T]=P.map,T++,Q.updateMatrices(P),P.castShadow&&E++),i.spotLightMatrix[x]=Q.matrix,P.castShadow){let V=e.get(P);V.shadowIntensity=Q.intensity,V.shadowBias=Q.bias,V.shadowNormalBias=Q.normalBias,V.shadowRadius=Q.radius,V.shadowMapSize=Q.mapSize,i.spotShadow[x]=V,i.spotShadowMap[x]=Y,y++}x++}else if(P.isRectAreaLight){let X=t.get(P);X.color.copy(D).multiplyScalar(k),X.halfWidth.set(P.width*.5,0,0),X.halfHeight.set(0,P.height*.5,0),i.rectArea[m]=X,m++}else if(P.isPointLight){let X=t.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity),X.distance=P.distance,X.decay=P.decay,P.castShadow){let Q=P.shadow,V=e.get(P);V.shadowIntensity=Q.intensity,V.shadowBias=Q.bias,V.shadowNormalBias=Q.normalBias,V.shadowRadius=Q.radius,V.shadowMapSize=Q.mapSize,V.shadowCameraNear=Q.camera.near,V.shadowCameraFar=Q.camera.far,i.pointShadow[g]=V,i.pointShadowMap[g]=Y,i.pointShadowMatrix[g]=P.shadow.matrix,_++}i.point[g]=X,g++}else if(P.isHemisphereLight){let X=t.get(P);X.skyColor.copy(P.color).multiplyScalar(k),X.groundColor.copy(P.groundColor).multiplyScalar(k),i.hemi[p]=X,p++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ht.LTC_FLOAT_1,i.rectAreaLTC2=ht.LTC_FLOAT_2):(i.rectAreaLTC1=ht.LTC_HALF_1,i.rectAreaLTC2=ht.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=h,i.ambient[2]=f;let U=i.hash;(U.directionalLength!==d||U.pointLength!==g||U.spotLength!==x||U.rectAreaLength!==m||U.hemiLength!==p||U.numDirectionalShadows!==v||U.numPointShadows!==_||U.numSpotShadows!==y||U.numSpotMaps!==T||U.numLightProbes!==C)&&(i.directional.length=d,i.spot.length=x,i.rectArea.length=m,i.point.length=g,i.hemi.length=p,i.directionalShadow.length=v,i.directionalShadowMap.length=v,i.pointShadow.length=_,i.pointShadowMap.length=_,i.spotShadow.length=y,i.spotShadowMap.length=y,i.directionalShadowMatrix.length=v,i.pointShadowMatrix.length=_,i.spotLightMatrix.length=y+T-E,i.spotLightMap.length=T,i.numSpotLightShadowsWithMaps=E,i.numLightProbes=C,U.directionalLength=d,U.pointLength=g,U.spotLength=x,U.rectAreaLength=m,U.hemiLength=p,U.numDirectionalShadows=v,U.numPointShadows=_,U.numSpotShadows=y,U.numSpotMaps=T,U.numLightProbes=C,i.version=Zv++)}function l(c,u){let h=0,f=0,d=0,g=0,x=0,m=u.matrixWorldInverse;for(let p=0,v=c.length;p<v;p++){let _=c[p];if(_.isDirectionalLight){let y=i.directional[h];y.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(m),h++}else if(_.isSpotLight){let y=i.spot[d];y.position.setFromMatrixPosition(_.matrixWorld),y.position.applyMatrix4(m),y.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(m),d++}else if(_.isRectAreaLight){let y=i.rectArea[g];y.position.setFromMatrixPosition(_.matrixWorld),y.position.applyMatrix4(m),a.identity(),r.copy(_.matrixWorld),r.premultiply(m),a.extractRotation(r),y.halfWidth.set(_.width*.5,0,0),y.halfHeight.set(0,_.height*.5,0),y.halfWidth.applyMatrix4(a),y.halfHeight.applyMatrix4(a),g++}else if(_.isPointLight){let y=i.point[f];y.position.setFromMatrixPosition(_.matrixWorld),y.position.applyMatrix4(m),f++}else if(_.isHemisphereLight){let y=i.hemi[x];y.direction.setFromMatrixPosition(_.matrixWorld),y.direction.transformDirection(m),x++}}}return{setup:o,setupView:l,state:i}}function $f(n){let t=new Kv(n),e=[],i=[];function s(u){c.camera=u,e.length=0,i.length=0}function r(u){e.push(u)}function a(u){i.push(u)}function o(){t.setup(e)}function l(u){t.setupView(e,u)}let c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function jv(n){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new $f(n),t.set(s,[o])):r>=a.length?(o=new $f(n),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var Qv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,tx=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function ex(n,t,e){let i=new jr,s=new Jt,r=new Jt,a=new ge,o=new po({depthPacking:uf}),l=new mo,c={},u=e.maxTextureSize,h={[Ai]:We,[We]:Ai,[vn]:vn},f=new Le({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Jt},radius:{value:4}},vertexShader:Qv,fragmentShader:tx}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let g=new je;g.setAttribute("position",new ie(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new he(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=kc;let p=this.type;this.render=function(E,C,U){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;let w=n.getRenderTarget(),M=n.getActiveCubeFace(),P=n.getActiveMipmapLevel(),D=n.state;D.setBlending(Pi),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let k=p!==fi&&this.type===fi,W=p===fi&&this.type!==fi;for(let Y=0,X=E.length;Y<X;Y++){let Q=E[Y],V=Q.shadow;if(V===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let at=V.getFrameExtents();if(s.multiply(at),r.copy(V.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/at.x),s.x=r.x*at.x,V.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/at.y),s.y=r.y*at.y,V.mapSize.y=r.y)),V.map===null||k===!0||W===!0){let St=this.type!==fi?{minFilter:Oe,magFilter:Oe}:{};V.map!==null&&V.map.dispose(),V.map=new Ge(s.x,s.y,St),V.map.texture.name=Q.name+".shadowMap",V.camera.updateProjectionMatrix()}n.setRenderTarget(V.map),n.clear();let pt=V.getViewportCount();for(let St=0;St<pt;St++){let qt=V.getViewport(St);a.set(r.x*qt.x,r.y*qt.y,r.x*qt.z,r.y*qt.w),D.viewport(a),V.updateMatrices(Q,St),i=V.getFrustum(),y(C,U,V.camera,Q,this.type)}V.isPointLightShadow!==!0&&this.type===fi&&v(V,U),V.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(w,M,P)};function v(E,C){let U=t.update(x);f.defines.VSM_SAMPLES!==E.blurSamples&&(f.defines.VSM_SAMPLES=E.blurSamples,d.defines.VSM_SAMPLES=E.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Ge(s.x,s.y)),f.uniforms.shadow_pass.value=E.map.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,n.setRenderTarget(E.mapPass),n.clear(),n.renderBufferDirect(C,null,U,f,x,null),d.uniforms.shadow_pass.value=E.mapPass.texture,d.uniforms.resolution.value=E.mapSize,d.uniforms.radius.value=E.radius,n.setRenderTarget(E.map),n.clear(),n.renderBufferDirect(C,null,U,d,x,null)}function _(E,C,U,w){let M=null,P=U.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(P!==void 0)M=P;else if(M=U.isPointLight===!0?l:o,n.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0||C.alphaToCoverage===!0){let D=M.uuid,k=C.uuid,W=c[D];W===void 0&&(W={},c[D]=W);let Y=W[k];Y===void 0&&(Y=M.clone(),W[k]=Y,C.addEventListener("dispose",T)),M=Y}if(M.visible=C.visible,M.wireframe=C.wireframe,w===fi?M.side=C.shadowSide!==null?C.shadowSide:C.side:M.side=C.shadowSide!==null?C.shadowSide:h[C.side],M.alphaMap=C.alphaMap,M.alphaTest=C.alphaToCoverage===!0?.5:C.alphaTest,M.map=C.map,M.clipShadows=C.clipShadows,M.clippingPlanes=C.clippingPlanes,M.clipIntersection=C.clipIntersection,M.displacementMap=C.displacementMap,M.displacementScale=C.displacementScale,M.displacementBias=C.displacementBias,M.wireframeLinewidth=C.wireframeLinewidth,M.linewidth=C.linewidth,U.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let D=n.properties.get(M);D.light=U}return M}function y(E,C,U,w,M){if(E.visible===!1)return;if(E.layers.test(C.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&M===fi)&&(!E.frustumCulled||i.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(U.matrixWorldInverse,E.matrixWorld);let k=t.update(E),W=E.material;if(Array.isArray(W)){let Y=k.groups;for(let X=0,Q=Y.length;X<Q;X++){let V=Y[X],at=W[V.materialIndex];if(at&&at.visible){let pt=_(E,at,w,M);E.onBeforeShadow(n,E,C,U,k,pt,V),n.renderBufferDirect(U,null,k,pt,E,V),E.onAfterShadow(n,E,C,U,k,pt,V)}}}else if(W.visible){let Y=_(E,W,w,M);E.onBeforeShadow(n,E,C,U,k,Y,null),n.renderBufferDirect(U,null,k,Y,E,null),E.onAfterShadow(n,E,C,U,k,Y,null)}}let D=E.children;for(let k=0,W=D.length;k<W;k++)y(D[k],C,U,w,M)}function T(E){E.target.removeEventListener("dispose",T);for(let U in c){let w=c[U],M=E.target.uuid;M in w&&(w[M].dispose(),delete w[M])}}}var nx={[Eo]:vr,[Ao]:Io,[Co]:Po,[Ms]:Ro,[vr]:Eo,[Io]:Ao,[Po]:Co,[Ro]:Ms};function ix(n,t){function e(){let F=!1,rt=new ge,lt=null,vt=new ge(0,0,0,0);return{setMask:function(nt){lt!==nt&&!F&&(n.colorMask(nt,nt,nt,nt),lt=nt)},setLocked:function(nt){F=nt},setClear:function(nt,j,_t,zt,Se){Se===!0&&(nt*=zt,j*=zt,_t*=zt),rt.set(nt,j,_t,zt),vt.equals(rt)===!1&&(n.clearColor(nt,j,_t,zt),vt.copy(rt))},reset:function(){F=!1,lt=null,vt.set(-1,0,0,0)}}}function i(){let F=!1,rt=!1,lt=null,vt=null,nt=null;return{setReversed:function(j){if(rt!==j){let _t=t.get("EXT_clip_control");j?_t.clipControlEXT(_t.LOWER_LEFT_EXT,_t.ZERO_TO_ONE_EXT):_t.clipControlEXT(_t.LOWER_LEFT_EXT,_t.NEGATIVE_ONE_TO_ONE_EXT),rt=j;let zt=nt;nt=null,this.setClear(zt)}},getReversed:function(){return rt},setTest:function(j){j?tt(n.DEPTH_TEST):mt(n.DEPTH_TEST)},setMask:function(j){lt!==j&&!F&&(n.depthMask(j),lt=j)},setFunc:function(j){if(rt&&(j=nx[j]),vt!==j){switch(j){case Eo:n.depthFunc(n.NEVER);break;case vr:n.depthFunc(n.ALWAYS);break;case Ao:n.depthFunc(n.LESS);break;case Ms:n.depthFunc(n.LEQUAL);break;case Co:n.depthFunc(n.EQUAL);break;case Ro:n.depthFunc(n.GEQUAL);break;case Io:n.depthFunc(n.GREATER);break;case Po:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}vt=j}},setLocked:function(j){F=j},setClear:function(j){nt!==j&&(rt&&(j=1-j),n.clearDepth(j),nt=j)},reset:function(){F=!1,lt=null,vt=null,nt=null,rt=!1}}}function s(){let F=!1,rt=null,lt=null,vt=null,nt=null,j=null,_t=null,zt=null,Se=null;return{setTest:function(ue){F||(ue?tt(n.STENCIL_TEST):mt(n.STENCIL_TEST))},setMask:function(ue){rt!==ue&&!F&&(n.stencilMask(ue),rt=ue)},setFunc:function(ue,vi,ei){(lt!==ue||vt!==vi||nt!==ei)&&(n.stencilFunc(ue,vi,ei),lt=ue,vt=vi,nt=ei)},setOp:function(ue,vi,ei){(j!==ue||_t!==vi||zt!==ei)&&(n.stencilOp(ue,vi,ei),j=ue,_t=vi,zt=ei)},setLocked:function(ue){F=ue},setClear:function(ue){Se!==ue&&(n.clearStencil(ue),Se=ue)},reset:function(){F=!1,rt=null,lt=null,vt=null,nt=null,j=null,_t=null,zt=null,Se=null}}}let r=new e,a=new i,o=new s,l=new WeakMap,c=new WeakMap,u={},h={},f=new WeakMap,d=[],g=null,x=!1,m=null,p=null,v=null,_=null,y=null,T=null,E=null,C=new $t(0,0,0),U=0,w=!1,M=null,P=null,D=null,k=null,W=null,Y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),X=!1,Q=0,V=n.getParameter(n.VERSION);V.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(V)[1]),X=Q>=1):V.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),X=Q>=2);let at=null,pt={},St=n.getParameter(n.SCISSOR_BOX),qt=n.getParameter(n.VIEWPORT),Kt=new ge().fromArray(St),de=new ge().fromArray(qt);function te(F,rt,lt,vt){let nt=new Uint8Array(4),j=n.createTexture();n.bindTexture(F,j),n.texParameteri(F,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(F,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let _t=0;_t<lt;_t++)F===n.TEXTURE_3D||F===n.TEXTURE_2D_ARRAY?n.texImage3D(rt,0,n.RGBA,1,1,vt,0,n.RGBA,n.UNSIGNED_BYTE,nt):n.texImage2D(rt+_t,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,nt);return j}let K={};K[n.TEXTURE_2D]=te(n.TEXTURE_2D,n.TEXTURE_2D,1),K[n.TEXTURE_CUBE_MAP]=te(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),K[n.TEXTURE_2D_ARRAY]=te(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),K[n.TEXTURE_3D]=te(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),tt(n.DEPTH_TEST),a.setFunc(Ms),Nt(!1),yt(Bc),tt(n.CULL_FACE),Ae(Pi);function tt(F){u[F]!==!0&&(n.enable(F),u[F]=!0)}function mt(F){u[F]!==!1&&(n.disable(F),u[F]=!1)}function Lt(F,rt){return h[F]!==rt?(n.bindFramebuffer(F,rt),h[F]=rt,F===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=rt),F===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=rt),!0):!1}function Ct(F,rt){let lt=d,vt=!1;if(F){lt=f.get(rt),lt===void 0&&(lt=[],f.set(rt,lt));let nt=F.textures;if(lt.length!==nt.length||lt[0]!==n.COLOR_ATTACHMENT0){for(let j=0,_t=nt.length;j<_t;j++)lt[j]=n.COLOR_ATTACHMENT0+j;lt.length=nt.length,vt=!0}}else lt[0]!==n.BACK&&(lt[0]=n.BACK,vt=!0);vt&&n.drawBuffers(lt)}function se(F){return g!==F?(n.useProgram(F),g=F,!0):!1}let qe={[li]:n.FUNC_ADD,[Ou]:n.FUNC_SUBTRACT,[Bu]:n.FUNC_REVERSE_SUBTRACT};qe[ku]=n.MIN,qe[zu]=n.MAX;let I={[Vu]:n.ZERO,[di]:n.ONE,[Hu]:n.SRC_COLOR,[so]:n.SRC_ALPHA,[$u]:n.SRC_ALPHA_SATURATE,[qu]:n.DST_COLOR,[Wu]:n.DST_ALPHA,[Gu]:n.ONE_MINUS_SRC_COLOR,[Ki]:n.ONE_MINUS_SRC_ALPHA,[Yu]:n.ONE_MINUS_DST_COLOR,[Xu]:n.ONE_MINUS_DST_ALPHA,[Zu]:n.CONSTANT_COLOR,[Ju]:n.ONE_MINUS_CONSTANT_COLOR,[Ku]:n.CONSTANT_ALPHA,[ju]:n.ONE_MINUS_CONSTANT_ALPHA};function Ae(F,rt,lt,vt,nt,j,_t,zt,Se,ue){if(F===Pi){x===!0&&(mt(n.BLEND),x=!1);return}if(x===!1&&(tt(n.BLEND),x=!0),F!==ns){if(F!==m||ue!==w){if((p!==li||y!==li)&&(n.blendEquation(n.FUNC_ADD),p=li,y=li),ue)switch(F){case bs:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case zc:n.blendFunc(n.ONE,n.ONE);break;case Vc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Hc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}else switch(F){case bs:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case zc:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Vc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Hc:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}v=null,_=null,T=null,E=null,C.set(0,0,0),U=0,m=F,w=ue}return}nt=nt||rt,j=j||lt,_t=_t||vt,(rt!==p||nt!==y)&&(n.blendEquationSeparate(qe[rt],qe[nt]),p=rt,y=nt),(lt!==v||vt!==_||j!==T||_t!==E)&&(n.blendFuncSeparate(I[lt],I[vt],I[j],I[_t]),v=lt,_=vt,T=j,E=_t),(zt.equals(C)===!1||Se!==U)&&(n.blendColor(zt.r,zt.g,zt.b,Se),C.copy(zt),U=Se),m=F,w=!1}function Ht(F,rt){F.side===vn?mt(n.CULL_FACE):tt(n.CULL_FACE);let lt=F.side===We;rt&&(lt=!lt),Nt(lt),F.blending===bs&&F.transparent===!1?Ae(Pi):Ae(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);let vt=F.stencilWrite;o.setTest(vt),vt&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),bt(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?tt(n.SAMPLE_ALPHA_TO_COVERAGE):mt(n.SAMPLE_ALPHA_TO_COVERAGE)}function Nt(F){M!==F&&(F?n.frontFace(n.CW):n.frontFace(n.CCW),M=F)}function yt(F){F!==Uu?(tt(n.CULL_FACE),F!==P&&(F===Bc?n.cullFace(n.BACK):F===Fu?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):mt(n.CULL_FACE),P=F}function Ce(F){F!==D&&(X&&n.lineWidth(F),D=F)}function bt(F,rt,lt){F?(tt(n.POLYGON_OFFSET_FILL),(k!==rt||W!==lt)&&(n.polygonOffset(rt,lt),k=rt,W=lt)):mt(n.POLYGON_OFFSET_FILL)}function Yt(F){F?tt(n.SCISSOR_TEST):mt(n.SCISSOR_TEST)}function Ve(F){F===void 0&&(F=n.TEXTURE0+Y-1),at!==F&&(n.activeTexture(F),at=F)}function Ne(F,rt,lt){lt===void 0&&(at===null?lt=n.TEXTURE0+Y-1:lt=at);let vt=pt[lt];vt===void 0&&(vt={type:void 0,texture:void 0},pt[lt]=vt),(vt.type!==F||vt.texture!==rt)&&(at!==lt&&(n.activeTexture(lt),at=lt),n.bindTexture(F,rt||K[F]),vt.type=F,vt.texture=rt)}function A(){let F=pt[at];F!==void 0&&F.type!==void 0&&(n.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function b(){try{n.compressedTexImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function z(){try{n.compressedTexImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function J(){try{n.texSubImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function et(){try{n.texSubImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Z(){try{n.compressedTexSubImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function At(){try{n.compressedTexSubImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ot(){try{n.texStorage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Mt(){try{n.texStorage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function wt(){try{n.texImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function st(){try{n.texImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function dt(F){Kt.equals(F)===!1&&(n.scissor(F.x,F.y,F.z,F.w),Kt.copy(F))}function Ut(F){de.equals(F)===!1&&(n.viewport(F.x,F.y,F.z,F.w),de.copy(F))}function Tt(F,rt){let lt=c.get(rt);lt===void 0&&(lt=new WeakMap,c.set(rt,lt));let vt=lt.get(F);vt===void 0&&(vt=n.getUniformBlockIndex(rt,F.name),lt.set(F,vt))}function ut(F,rt){let vt=c.get(rt).get(F);l.get(rt)!==vt&&(n.uniformBlockBinding(rt,vt,F.__bindingPointIndex),l.set(rt,vt))}function Wt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),u={},at=null,pt={},h={},f=new WeakMap,d=[],g=null,x=!1,m=null,p=null,v=null,_=null,y=null,T=null,E=null,C=new $t(0,0,0),U=0,w=!1,M=null,P=null,D=null,k=null,W=null,Kt.set(0,0,n.canvas.width,n.canvas.height),de.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:tt,disable:mt,bindFramebuffer:Lt,drawBuffers:Ct,useProgram:se,setBlending:Ae,setMaterial:Ht,setFlipSided:Nt,setCullFace:yt,setLineWidth:Ce,setPolygonOffset:bt,setScissorTest:Yt,activeTexture:Ve,bindTexture:Ne,unbindTexture:A,compressedTexImage2D:b,compressedTexImage3D:z,texImage2D:wt,texImage3D:st,updateUBOMapping:Tt,uniformBlockBinding:ut,texStorage2D:ot,texStorage3D:Mt,texSubImage2D:J,texSubImage3D:et,compressedTexSubImage2D:Z,compressedTexSubImage3D:At,scissor:dt,viewport:Ut,reset:Wt}}function sx(n,t,e,i,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Jt,u=new WeakMap,h,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,b){return d?new OffscreenCanvas(A,b):ur("canvas")}function x(A,b,z){let J=1,et=Ne(A);if((et.width>z||et.height>z)&&(J=z/Math.max(et.width,et.height)),J<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let Z=Math.floor(J*et.width),At=Math.floor(J*et.height);h===void 0&&(h=g(Z,At));let ot=b?g(Z,At):h;return ot.width=Z,ot.height=At,ot.getContext("2d").drawImage(A,0,0,Z,At),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+et.width+"x"+et.height+") to ("+Z+"x"+At+")."),ot}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+et.width+"x"+et.height+")."),A;return A}function m(A){return A.generateMipmaps}function p(A){n.generateMipmap(A)}function v(A){return A.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?n.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function _(A,b,z,J,et=!1){if(A!==null){if(n[A]!==void 0)return n[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let Z=b;if(b===n.RED&&(z===n.FLOAT&&(Z=n.R32F),z===n.HALF_FLOAT&&(Z=n.R16F),z===n.UNSIGNED_BYTE&&(Z=n.R8)),b===n.RED_INTEGER&&(z===n.UNSIGNED_BYTE&&(Z=n.R8UI),z===n.UNSIGNED_SHORT&&(Z=n.R16UI),z===n.UNSIGNED_INT&&(Z=n.R32UI),z===n.BYTE&&(Z=n.R8I),z===n.SHORT&&(Z=n.R16I),z===n.INT&&(Z=n.R32I)),b===n.RG&&(z===n.FLOAT&&(Z=n.RG32F),z===n.HALF_FLOAT&&(Z=n.RG16F),z===n.UNSIGNED_BYTE&&(Z=n.RG8)),b===n.RG_INTEGER&&(z===n.UNSIGNED_BYTE&&(Z=n.RG8UI),z===n.UNSIGNED_SHORT&&(Z=n.RG16UI),z===n.UNSIGNED_INT&&(Z=n.RG32UI),z===n.BYTE&&(Z=n.RG8I),z===n.SHORT&&(Z=n.RG16I),z===n.INT&&(Z=n.RG32I)),b===n.RGB_INTEGER&&(z===n.UNSIGNED_BYTE&&(Z=n.RGB8UI),z===n.UNSIGNED_SHORT&&(Z=n.RGB16UI),z===n.UNSIGNED_INT&&(Z=n.RGB32UI),z===n.BYTE&&(Z=n.RGB8I),z===n.SHORT&&(Z=n.RGB16I),z===n.INT&&(Z=n.RGB32I)),b===n.RGBA_INTEGER&&(z===n.UNSIGNED_BYTE&&(Z=n.RGBA8UI),z===n.UNSIGNED_SHORT&&(Z=n.RGBA16UI),z===n.UNSIGNED_INT&&(Z=n.RGBA32UI),z===n.BYTE&&(Z=n.RGBA8I),z===n.SHORT&&(Z=n.RGBA16I),z===n.INT&&(Z=n.RGBA32I)),b===n.RGB&&(z===n.UNSIGNED_INT_5_9_9_9_REV&&(Z=n.RGB9_E5),z===n.UNSIGNED_INT_10F_11F_11F_REV&&(Z=n.R11F_G11F_B10F)),b===n.RGBA){let At=et?Wr:re.getTransfer(J);z===n.FLOAT&&(Z=n.RGBA32F),z===n.HALF_FLOAT&&(Z=n.RGBA16F),z===n.UNSIGNED_BYTE&&(Z=At===pe?n.SRGB8_ALPHA8:n.RGBA8),z===n.UNSIGNED_SHORT_4_4_4_4&&(Z=n.RGBA4),z===n.UNSIGNED_SHORT_5_5_5_1&&(Z=n.RGB5_A1)}return(Z===n.R16F||Z===n.R32F||Z===n.RG16F||Z===n.RG32F||Z===n.RGBA16F||Z===n.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function y(A,b){let z;return A?b===null||b===An||b===_r?z=n.DEPTH24_STENCIL8:b===jn?z=n.DEPTH32F_STENCIL8:b===xr&&(z=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===An||b===_r?z=n.DEPTH_COMPONENT24:b===jn?z=n.DEPTH_COMPONENT32F:b===xr&&(z=n.DEPTH_COMPONENT16),z}function T(A,b){return m(A)===!0||A.isFramebufferTexture&&A.minFilter!==Oe&&A.minFilter!==Ue?Math.log2(Math.max(b.width,b.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?b.mipmaps.length:1}function E(A){let b=A.target;b.removeEventListener("dispose",E),U(b),b.isVideoTexture&&u.delete(b)}function C(A){let b=A.target;b.removeEventListener("dispose",C),M(b)}function U(A){let b=i.get(A);if(b.__webglInit===void 0)return;let z=A.source,J=f.get(z);if(J){let et=J[b.__cacheKey];et.usedTimes--,et.usedTimes===0&&w(A),Object.keys(J).length===0&&f.delete(z)}i.remove(A)}function w(A){let b=i.get(A);n.deleteTexture(b.__webglTexture);let z=A.source,J=f.get(z);delete J[b.__cacheKey],a.memory.textures--}function M(A){let b=i.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),i.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(b.__webglFramebuffer[J]))for(let et=0;et<b.__webglFramebuffer[J].length;et++)n.deleteFramebuffer(b.__webglFramebuffer[J][et]);else n.deleteFramebuffer(b.__webglFramebuffer[J]);b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer[J])}else{if(Array.isArray(b.__webglFramebuffer))for(let J=0;J<b.__webglFramebuffer.length;J++)n.deleteFramebuffer(b.__webglFramebuffer[J]);else n.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&n.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let J=0;J<b.__webglColorRenderbuffer.length;J++)b.__webglColorRenderbuffer[J]&&n.deleteRenderbuffer(b.__webglColorRenderbuffer[J]);b.__webglDepthRenderbuffer&&n.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let z=A.textures;for(let J=0,et=z.length;J<et;J++){let Z=i.get(z[J]);Z.__webglTexture&&(n.deleteTexture(Z.__webglTexture),a.memory.textures--),i.remove(z[J])}i.remove(A)}let P=0;function D(){P=0}function k(){let A=P;return A>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),P+=1,A}function W(A){let b=[];return b.push(A.wrapS),b.push(A.wrapT),b.push(A.wrapR||0),b.push(A.magFilter),b.push(A.minFilter),b.push(A.anisotropy),b.push(A.internalFormat),b.push(A.format),b.push(A.type),b.push(A.generateMipmaps),b.push(A.premultiplyAlpha),b.push(A.flipY),b.push(A.unpackAlignment),b.push(A.colorSpace),b.join()}function Y(A,b){let z=i.get(A);if(A.isVideoTexture&&Yt(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&z.__version!==A.version){let J=A.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{K(z,A,b);return}}else A.isExternalTexture&&(z.__webglTexture=A.sourceTexture?A.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,z.__webglTexture,n.TEXTURE0+b)}function X(A,b){let z=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&z.__version!==A.version){K(z,A,b);return}e.bindTexture(n.TEXTURE_2D_ARRAY,z.__webglTexture,n.TEXTURE0+b)}function Q(A,b){let z=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&z.__version!==A.version){K(z,A,b);return}e.bindTexture(n.TEXTURE_3D,z.__webglTexture,n.TEXTURE0+b)}function V(A,b){let z=i.get(A);if(A.version>0&&z.__version!==A.version){tt(z,A,b);return}e.bindTexture(n.TEXTURE_CUBE_MAP,z.__webglTexture,n.TEXTURE0+b)}let at={[cr]:n.REPEAT,[Ji]:n.CLAMP_TO_EDGE,[ro]:n.MIRRORED_REPEAT},pt={[Oe]:n.NEAREST,[cf]:n.NEAREST_MIPMAP_NEAREST,[ra]:n.NEAREST_MIPMAP_LINEAR,[Ue]:n.LINEAR,[Uo]:n.LINEAR_MIPMAP_NEAREST,[kn]:n.LINEAR_MIPMAP_LINEAR},St={[pf]:n.NEVER,[yf]:n.ALWAYS,[mf]:n.LESS,[Rs]:n.LEQUAL,[gf]:n.EQUAL,[_f]:n.GEQUAL,[vf]:n.GREATER,[xf]:n.NOTEQUAL};function qt(A,b){if(b.type===jn&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===Ue||b.magFilter===Uo||b.magFilter===ra||b.magFilter===kn||b.minFilter===Ue||b.minFilter===Uo||b.minFilter===ra||b.minFilter===kn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(A,n.TEXTURE_WRAP_S,at[b.wrapS]),n.texParameteri(A,n.TEXTURE_WRAP_T,at[b.wrapT]),(A===n.TEXTURE_3D||A===n.TEXTURE_2D_ARRAY)&&n.texParameteri(A,n.TEXTURE_WRAP_R,at[b.wrapR]),n.texParameteri(A,n.TEXTURE_MAG_FILTER,pt[b.magFilter]),n.texParameteri(A,n.TEXTURE_MIN_FILTER,pt[b.minFilter]),b.compareFunction&&(n.texParameteri(A,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(A,n.TEXTURE_COMPARE_FUNC,St[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Oe||b.minFilter!==ra&&b.minFilter!==kn||b.type===jn&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){let z=t.get("EXT_texture_filter_anisotropic");n.texParameterf(A,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function Kt(A,b){let z=!1;A.__webglInit===void 0&&(A.__webglInit=!0,b.addEventListener("dispose",E));let J=b.source,et=f.get(J);et===void 0&&(et={},f.set(J,et));let Z=W(b);if(Z!==A.__cacheKey){et[Z]===void 0&&(et[Z]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,z=!0),et[Z].usedTimes++;let At=et[A.__cacheKey];At!==void 0&&(et[A.__cacheKey].usedTimes--,At.usedTimes===0&&w(b)),A.__cacheKey=Z,A.__webglTexture=et[Z].texture}return z}function de(A,b,z){return Math.floor(Math.floor(A/z)/b)}function te(A,b,z,J){let Z=A.updateRanges;if(Z.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,b.width,b.height,z,J,b.data);else{Z.sort((st,dt)=>st.start-dt.start);let At=0;for(let st=1;st<Z.length;st++){let dt=Z[At],Ut=Z[st],Tt=dt.start+dt.count,ut=de(Ut.start,b.width,4),Wt=de(dt.start,b.width,4);Ut.start<=Tt+1&&ut===Wt&&de(Ut.start+Ut.count-1,b.width,4)===ut?dt.count=Math.max(dt.count,Ut.start+Ut.count-dt.start):(++At,Z[At]=Ut)}Z.length=At+1;let ot=n.getParameter(n.UNPACK_ROW_LENGTH),Mt=n.getParameter(n.UNPACK_SKIP_PIXELS),wt=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,b.width);for(let st=0,dt=Z.length;st<dt;st++){let Ut=Z[st],Tt=Math.floor(Ut.start/4),ut=Math.ceil(Ut.count/4),Wt=Tt%b.width,F=Math.floor(Tt/b.width),rt=ut,lt=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,Wt),n.pixelStorei(n.UNPACK_SKIP_ROWS,F),e.texSubImage2D(n.TEXTURE_2D,0,Wt,F,rt,lt,z,J,b.data)}A.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,ot),n.pixelStorei(n.UNPACK_SKIP_PIXELS,Mt),n.pixelStorei(n.UNPACK_SKIP_ROWS,wt)}}function K(A,b,z){let J=n.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(J=n.TEXTURE_2D_ARRAY),b.isData3DTexture&&(J=n.TEXTURE_3D);let et=Kt(A,b),Z=b.source;e.bindTexture(J,A.__webglTexture,n.TEXTURE0+z);let At=i.get(Z);if(Z.version!==At.__version||et===!0){e.activeTexture(n.TEXTURE0+z);let ot=re.getPrimaries(re.workingColorSpace),Mt=b.colorSpace===Cn?null:re.getPrimaries(b.colorSpace),wt=b.colorSpace===Cn||ot===Mt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,wt);let st=x(b.image,!1,s.maxTextureSize);st=Ve(b,st);let dt=r.convert(b.format,b.colorSpace),Ut=r.convert(b.type),Tt=_(b.internalFormat,dt,Ut,b.colorSpace,b.isVideoTexture);qt(J,b);let ut,Wt=b.mipmaps,F=b.isVideoTexture!==!0,rt=At.__version===void 0||et===!0,lt=Z.dataReady,vt=T(b,st);if(b.isDepthTexture)Tt=y(b.format===yr,b.type),rt&&(F?e.texStorage2D(n.TEXTURE_2D,1,Tt,st.width,st.height):e.texImage2D(n.TEXTURE_2D,0,Tt,st.width,st.height,0,dt,Ut,null));else if(b.isDataTexture)if(Wt.length>0){F&&rt&&e.texStorage2D(n.TEXTURE_2D,vt,Tt,Wt[0].width,Wt[0].height);for(let nt=0,j=Wt.length;nt<j;nt++)ut=Wt[nt],F?lt&&e.texSubImage2D(n.TEXTURE_2D,nt,0,0,ut.width,ut.height,dt,Ut,ut.data):e.texImage2D(n.TEXTURE_2D,nt,Tt,ut.width,ut.height,0,dt,Ut,ut.data);b.generateMipmaps=!1}else F?(rt&&e.texStorage2D(n.TEXTURE_2D,vt,Tt,st.width,st.height),lt&&te(b,st,dt,Ut)):e.texImage2D(n.TEXTURE_2D,0,Tt,st.width,st.height,0,dt,Ut,st.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){F&&rt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,vt,Tt,Wt[0].width,Wt[0].height,st.depth);for(let nt=0,j=Wt.length;nt<j;nt++)if(ut=Wt[nt],b.format!==Vn)if(dt!==null)if(F){if(lt)if(b.layerUpdates.size>0){let _t=nh(ut.width,ut.height,b.format,b.type);for(let zt of b.layerUpdates){let Se=ut.data.subarray(zt*_t/ut.data.BYTES_PER_ELEMENT,(zt+1)*_t/ut.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,nt,0,0,zt,ut.width,ut.height,1,dt,Se)}b.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,nt,0,0,0,ut.width,ut.height,st.depth,dt,ut.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,nt,Tt,ut.width,ut.height,st.depth,0,ut.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else F?lt&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,nt,0,0,0,ut.width,ut.height,st.depth,dt,Ut,ut.data):e.texImage3D(n.TEXTURE_2D_ARRAY,nt,Tt,ut.width,ut.height,st.depth,0,dt,Ut,ut.data)}else{F&&rt&&e.texStorage2D(n.TEXTURE_2D,vt,Tt,Wt[0].width,Wt[0].height);for(let nt=0,j=Wt.length;nt<j;nt++)ut=Wt[nt],b.format!==Vn?dt!==null?F?lt&&e.compressedTexSubImage2D(n.TEXTURE_2D,nt,0,0,ut.width,ut.height,dt,ut.data):e.compressedTexImage2D(n.TEXTURE_2D,nt,Tt,ut.width,ut.height,0,ut.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):F?lt&&e.texSubImage2D(n.TEXTURE_2D,nt,0,0,ut.width,ut.height,dt,Ut,ut.data):e.texImage2D(n.TEXTURE_2D,nt,Tt,ut.width,ut.height,0,dt,Ut,ut.data)}else if(b.isDataArrayTexture)if(F){if(rt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,vt,Tt,st.width,st.height,st.depth),lt)if(b.layerUpdates.size>0){let nt=nh(st.width,st.height,b.format,b.type);for(let j of b.layerUpdates){let _t=st.data.subarray(j*nt/st.data.BYTES_PER_ELEMENT,(j+1)*nt/st.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,j,st.width,st.height,1,dt,Ut,_t)}b.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,st.width,st.height,st.depth,dt,Ut,st.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Tt,st.width,st.height,st.depth,0,dt,Ut,st.data);else if(b.isData3DTexture)F?(rt&&e.texStorage3D(n.TEXTURE_3D,vt,Tt,st.width,st.height,st.depth),lt&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,st.width,st.height,st.depth,dt,Ut,st.data)):e.texImage3D(n.TEXTURE_3D,0,Tt,st.width,st.height,st.depth,0,dt,Ut,st.data);else if(b.isFramebufferTexture){if(rt)if(F)e.texStorage2D(n.TEXTURE_2D,vt,Tt,st.width,st.height);else{let nt=st.width,j=st.height;for(let _t=0;_t<vt;_t++)e.texImage2D(n.TEXTURE_2D,_t,Tt,nt,j,0,dt,Ut,null),nt>>=1,j>>=1}}else if(Wt.length>0){if(F&&rt){let nt=Ne(Wt[0]);e.texStorage2D(n.TEXTURE_2D,vt,Tt,nt.width,nt.height)}for(let nt=0,j=Wt.length;nt<j;nt++)ut=Wt[nt],F?lt&&e.texSubImage2D(n.TEXTURE_2D,nt,0,0,dt,Ut,ut):e.texImage2D(n.TEXTURE_2D,nt,Tt,dt,Ut,ut);b.generateMipmaps=!1}else if(F){if(rt){let nt=Ne(st);e.texStorage2D(n.TEXTURE_2D,vt,Tt,nt.width,nt.height)}lt&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,dt,Ut,st)}else e.texImage2D(n.TEXTURE_2D,0,Tt,dt,Ut,st);m(b)&&p(J),At.__version=Z.version,b.onUpdate&&b.onUpdate(b)}A.__version=b.version}function tt(A,b,z){if(b.image.length!==6)return;let J=Kt(A,b),et=b.source;e.bindTexture(n.TEXTURE_CUBE_MAP,A.__webglTexture,n.TEXTURE0+z);let Z=i.get(et);if(et.version!==Z.__version||J===!0){e.activeTexture(n.TEXTURE0+z);let At=re.getPrimaries(re.workingColorSpace),ot=b.colorSpace===Cn?null:re.getPrimaries(b.colorSpace),Mt=b.colorSpace===Cn||At===ot?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Mt);let wt=b.isCompressedTexture||b.image[0].isCompressedTexture,st=b.image[0]&&b.image[0].isDataTexture,dt=[];for(let j=0;j<6;j++)!wt&&!st?dt[j]=x(b.image[j],!0,s.maxCubemapSize):dt[j]=st?b.image[j].image:b.image[j],dt[j]=Ve(b,dt[j]);let Ut=dt[0],Tt=r.convert(b.format,b.colorSpace),ut=r.convert(b.type),Wt=_(b.internalFormat,Tt,ut,b.colorSpace),F=b.isVideoTexture!==!0,rt=Z.__version===void 0||J===!0,lt=et.dataReady,vt=T(b,Ut);qt(n.TEXTURE_CUBE_MAP,b);let nt;if(wt){F&&rt&&e.texStorage2D(n.TEXTURE_CUBE_MAP,vt,Wt,Ut.width,Ut.height);for(let j=0;j<6;j++){nt=dt[j].mipmaps;for(let _t=0;_t<nt.length;_t++){let zt=nt[_t];b.format!==Vn?Tt!==null?F?lt&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,_t,0,0,zt.width,zt.height,Tt,zt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,_t,Wt,zt.width,zt.height,0,zt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):F?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,_t,0,0,zt.width,zt.height,Tt,ut,zt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,_t,Wt,zt.width,zt.height,0,Tt,ut,zt.data)}}}else{if(nt=b.mipmaps,F&&rt){nt.length>0&&vt++;let j=Ne(dt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,vt,Wt,j.width,j.height)}for(let j=0;j<6;j++)if(st){F?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,dt[j].width,dt[j].height,Tt,ut,dt[j].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Wt,dt[j].width,dt[j].height,0,Tt,ut,dt[j].data);for(let _t=0;_t<nt.length;_t++){let Se=nt[_t].image[j].image;F?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,_t+1,0,0,Se.width,Se.height,Tt,ut,Se.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,_t+1,Wt,Se.width,Se.height,0,Tt,ut,Se.data)}}else{F?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,Tt,ut,dt[j]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Wt,Tt,ut,dt[j]);for(let _t=0;_t<nt.length;_t++){let zt=nt[_t];F?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,_t+1,0,0,Tt,ut,zt.image[j]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,_t+1,Wt,Tt,ut,zt.image[j])}}}m(b)&&p(n.TEXTURE_CUBE_MAP),Z.__version=et.version,b.onUpdate&&b.onUpdate(b)}A.__version=b.version}function mt(A,b,z,J,et,Z){let At=r.convert(z.format,z.colorSpace),ot=r.convert(z.type),Mt=_(z.internalFormat,At,ot,z.colorSpace),wt=i.get(b),st=i.get(z);if(st.__renderTarget=b,!wt.__hasExternalTextures){let dt=Math.max(1,b.width>>Z),Ut=Math.max(1,b.height>>Z);et===n.TEXTURE_3D||et===n.TEXTURE_2D_ARRAY?e.texImage3D(et,Z,Mt,dt,Ut,b.depth,0,At,ot,null):e.texImage2D(et,Z,Mt,dt,Ut,0,At,ot,null)}e.bindFramebuffer(n.FRAMEBUFFER,A),bt(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,J,et,st.__webglTexture,0,Ce(b)):(et===n.TEXTURE_2D||et>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,J,et,st.__webglTexture,Z),e.bindFramebuffer(n.FRAMEBUFFER,null)}function Lt(A,b,z){if(n.bindRenderbuffer(n.RENDERBUFFER,A),b.depthBuffer){let J=b.depthTexture,et=J&&J.isDepthTexture?J.type:null,Z=y(b.stencilBuffer,et),At=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ot=Ce(b);bt(b)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ot,Z,b.width,b.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,ot,Z,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,Z,b.width,b.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,At,n.RENDERBUFFER,A)}else{let J=b.textures;for(let et=0;et<J.length;et++){let Z=J[et],At=r.convert(Z.format,Z.colorSpace),ot=r.convert(Z.type),Mt=_(Z.internalFormat,At,ot,Z.colorSpace),wt=Ce(b);z&&bt(b)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,wt,Mt,b.width,b.height):bt(b)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,wt,Mt,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,Mt,b.width,b.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Ct(A,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,A),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let J=i.get(b.depthTexture);J.__renderTarget=b,(!J.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),Y(b.depthTexture,0);let et=J.__webglTexture,Z=Ce(b);if(b.depthTexture.format===hr)bt(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,et,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,et,0);else if(b.depthTexture.format===yr)bt(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,et,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,et,0);else throw new Error("Unknown depthTexture format")}function se(A){let b=i.get(A),z=A.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==A.depthTexture){let J=A.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),J){let et=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,J.removeEventListener("dispose",et)};J.addEventListener("dispose",et),b.__depthDisposeCallback=et}b.__boundDepthTexture=J}if(A.depthTexture&&!b.__autoAllocateDepthBuffer){if(z)throw new Error("target.depthTexture not supported in Cube render targets");let J=A.texture.mipmaps;J&&J.length>0?Ct(b.__webglFramebuffer[0],A):Ct(b.__webglFramebuffer,A)}else if(z){b.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(e.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[J]),b.__webglDepthbuffer[J]===void 0)b.__webglDepthbuffer[J]=n.createRenderbuffer(),Lt(b.__webglDepthbuffer[J],A,!1);else{let et=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=b.__webglDepthbuffer[J];n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,et,n.RENDERBUFFER,Z)}}else{let J=A.texture.mipmaps;if(J&&J.length>0?e.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=n.createRenderbuffer(),Lt(b.__webglDepthbuffer,A,!1);else{let et=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=b.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,et,n.RENDERBUFFER,Z)}}e.bindFramebuffer(n.FRAMEBUFFER,null)}function qe(A,b,z){let J=i.get(A);b!==void 0&&mt(J.__webglFramebuffer,A,A.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),z!==void 0&&se(A)}function I(A){let b=A.texture,z=i.get(A),J=i.get(b);A.addEventListener("dispose",C);let et=A.textures,Z=A.isWebGLCubeRenderTarget===!0,At=et.length>1;if(At||(J.__webglTexture===void 0&&(J.__webglTexture=n.createTexture()),J.__version=b.version,a.memory.textures++),Z){z.__webglFramebuffer=[];for(let ot=0;ot<6;ot++)if(b.mipmaps&&b.mipmaps.length>0){z.__webglFramebuffer[ot]=[];for(let Mt=0;Mt<b.mipmaps.length;Mt++)z.__webglFramebuffer[ot][Mt]=n.createFramebuffer()}else z.__webglFramebuffer[ot]=n.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){z.__webglFramebuffer=[];for(let ot=0;ot<b.mipmaps.length;ot++)z.__webglFramebuffer[ot]=n.createFramebuffer()}else z.__webglFramebuffer=n.createFramebuffer();if(At)for(let ot=0,Mt=et.length;ot<Mt;ot++){let wt=i.get(et[ot]);wt.__webglTexture===void 0&&(wt.__webglTexture=n.createTexture(),a.memory.textures++)}if(A.samples>0&&bt(A)===!1){z.__webglMultisampledFramebuffer=n.createFramebuffer(),z.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let ot=0;ot<et.length;ot++){let Mt=et[ot];z.__webglColorRenderbuffer[ot]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,z.__webglColorRenderbuffer[ot]);let wt=r.convert(Mt.format,Mt.colorSpace),st=r.convert(Mt.type),dt=_(Mt.internalFormat,wt,st,Mt.colorSpace,A.isXRRenderTarget===!0),Ut=Ce(A);n.renderbufferStorageMultisample(n.RENDERBUFFER,Ut,dt,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ot,n.RENDERBUFFER,z.__webglColorRenderbuffer[ot])}n.bindRenderbuffer(n.RENDERBUFFER,null),A.depthBuffer&&(z.__webglDepthRenderbuffer=n.createRenderbuffer(),Lt(z.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Z){e.bindTexture(n.TEXTURE_CUBE_MAP,J.__webglTexture),qt(n.TEXTURE_CUBE_MAP,b);for(let ot=0;ot<6;ot++)if(b.mipmaps&&b.mipmaps.length>0)for(let Mt=0;Mt<b.mipmaps.length;Mt++)mt(z.__webglFramebuffer[ot][Mt],A,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ot,Mt);else mt(z.__webglFramebuffer[ot],A,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0);m(b)&&p(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(At){for(let ot=0,Mt=et.length;ot<Mt;ot++){let wt=et[ot],st=i.get(wt),dt=n.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(dt=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(dt,st.__webglTexture),qt(dt,wt),mt(z.__webglFramebuffer,A,wt,n.COLOR_ATTACHMENT0+ot,dt,0),m(wt)&&p(dt)}e.unbindTexture()}else{let ot=n.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(ot=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(ot,J.__webglTexture),qt(ot,b),b.mipmaps&&b.mipmaps.length>0)for(let Mt=0;Mt<b.mipmaps.length;Mt++)mt(z.__webglFramebuffer[Mt],A,b,n.COLOR_ATTACHMENT0,ot,Mt);else mt(z.__webglFramebuffer,A,b,n.COLOR_ATTACHMENT0,ot,0);m(b)&&p(ot),e.unbindTexture()}A.depthBuffer&&se(A)}function Ae(A){let b=A.textures;for(let z=0,J=b.length;z<J;z++){let et=b[z];if(m(et)){let Z=v(A),At=i.get(et).__webglTexture;e.bindTexture(Z,At),p(Z),e.unbindTexture()}}}let Ht=[],Nt=[];function yt(A){if(A.samples>0){if(bt(A)===!1){let b=A.textures,z=A.width,J=A.height,et=n.COLOR_BUFFER_BIT,Z=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,At=i.get(A),ot=b.length>1;if(ot)for(let wt=0;wt<b.length;wt++)e.bindFramebuffer(n.FRAMEBUFFER,At.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+wt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,At.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+wt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,At.__webglMultisampledFramebuffer);let Mt=A.texture.mipmaps;Mt&&Mt.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,At.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,At.__webglFramebuffer);for(let wt=0;wt<b.length;wt++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(et|=n.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(et|=n.STENCIL_BUFFER_BIT)),ot){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,At.__webglColorRenderbuffer[wt]);let st=i.get(b[wt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,st,0)}n.blitFramebuffer(0,0,z,J,0,0,z,J,et,n.NEAREST),l===!0&&(Ht.length=0,Nt.length=0,Ht.push(n.COLOR_ATTACHMENT0+wt),A.depthBuffer&&A.resolveDepthBuffer===!1&&(Ht.push(Z),Nt.push(Z),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,Nt)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Ht))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ot)for(let wt=0;wt<b.length;wt++){e.bindFramebuffer(n.FRAMEBUFFER,At.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+wt,n.RENDERBUFFER,At.__webglColorRenderbuffer[wt]);let st=i.get(b[wt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,At.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+wt,n.TEXTURE_2D,st,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,At.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){let b=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[b])}}}function Ce(A){return Math.min(s.maxSamples,A.samples)}function bt(A){let b=i.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function Yt(A){let b=a.render.frame;u.get(A)!==b&&(u.set(A,b),A.update())}function Ve(A,b){let z=A.colorSpace,J=A.format,et=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||z!==Ci&&z!==Cn&&(re.getTransfer(z)===pe?(J!==Vn||et!==zn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",z)),b}function Ne(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=k,this.resetTextureUnits=D,this.setTexture2D=Y,this.setTexture2DArray=X,this.setTexture3D=Q,this.setTextureCube=V,this.rebindTextures=qe,this.setupRenderTarget=I,this.updateRenderTargetMipmap=Ae,this.updateMultisampleRenderTarget=yt,this.setupDepthRenderbuffer=se,this.setupFrameBufferTexture=mt,this.useMultisampledRTT=bt}function rx(n,t){function e(i,s=Cn){let r,a=re.getTransfer(s);if(i===zn)return n.UNSIGNED_BYTE;if(i===No)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Oo)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Yc)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===$c)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Xc)return n.BYTE;if(i===qc)return n.SHORT;if(i===xr)return n.UNSIGNED_SHORT;if(i===Fo)return n.INT;if(i===An)return n.UNSIGNED_INT;if(i===jn)return n.FLOAT;if(i===pi)return n.HALF_FLOAT;if(i===Zc)return n.ALPHA;if(i===Jc)return n.RGB;if(i===Vn)return n.RGBA;if(i===hr)return n.DEPTH_COMPONENT;if(i===yr)return n.DEPTH_STENCIL;if(i===Bo)return n.RED;if(i===ko)return n.RED_INTEGER;if(i===aa)return n.RG;if(i===zo)return n.RG_INTEGER;if(i===Vo)return n.RGBA_INTEGER;if(i===oa||i===la||i===ca||i===ha)if(a===pe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===oa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===la)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ca)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ha)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===oa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===la)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ca)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ha)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Ho||i===Go||i===Wo||i===Xo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Ho)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Go)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Wo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Xo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===qo||i===Yo||i===$o)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===qo||i===Yo)return a===pe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===$o)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Zo||i===Jo||i===Ko||i===jo||i===Qo||i===tl||i===el||i===nl||i===il||i===sl||i===rl||i===al||i===ol||i===ll)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Zo)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Jo)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Ko)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===jo)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Qo)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===tl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===el)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===nl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===il)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===sl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===rl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===al)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===ol)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ll)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===cl||i===hl||i===ul)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===cl)return a===pe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===hl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===ul)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===fl||i===dl||i===pl||i===ml)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===fl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===dl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===pl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ml)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===_r?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var ax=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ox=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,mh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new ta(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Le({vertexShader:ax,fragmentShader:ox,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new he(new ea(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},gh=class extends Ri{constructor(t,e){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,u=null,h=null,f=null,d=null,g=null,x=typeof XRWebGLBinding<"u",m=new mh,p={},v=e.getContextAttributes(),_=null,y=null,T=[],E=[],C=new Jt,U=null,w=new Je;w.viewport=new ge;let M=new Je;M.viewport=new ge;let P=[w,M],D=new To,k=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let tt=T[K];return tt===void 0&&(tt=new mr,T[K]=tt),tt.getTargetRaySpace()},this.getControllerGrip=function(K){let tt=T[K];return tt===void 0&&(tt=new mr,T[K]=tt),tt.getGripSpace()},this.getHand=function(K){let tt=T[K];return tt===void 0&&(tt=new mr,T[K]=tt),tt.getHandSpace()};function Y(K){let tt=E.indexOf(K.inputSource);if(tt===-1)return;let mt=T[tt];mt!==void 0&&(mt.update(K.inputSource,K.frame,c||a),mt.dispatchEvent({type:K.type,data:K.inputSource}))}function X(){s.removeEventListener("select",Y),s.removeEventListener("selectstart",Y),s.removeEventListener("selectend",Y),s.removeEventListener("squeeze",Y),s.removeEventListener("squeezestart",Y),s.removeEventListener("squeezeend",Y),s.removeEventListener("end",X),s.removeEventListener("inputsourceschange",Q);for(let K=0;K<T.length;K++){let tt=E[K];tt!==null&&(E[K]=null,T[K].disconnect(tt))}k=null,W=null,m.reset();for(let K in p)delete p[K];t.setRenderTarget(_),d=null,f=null,h=null,s=null,y=null,te.stop(),i.isPresenting=!1,t.setPixelRatio(U),t.setSize(C.width,C.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(s,e)),h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(_=t.getRenderTarget(),s.addEventListener("select",Y),s.addEventListener("selectstart",Y),s.addEventListener("selectend",Y),s.addEventListener("squeeze",Y),s.addEventListener("squeezestart",Y),s.addEventListener("squeezeend",Y),s.addEventListener("end",X),s.addEventListener("inputsourceschange",Q),v.xrCompatible!==!0&&await e.makeXRCompatible(),U=t.getPixelRatio(),t.getSize(C),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let mt=null,Lt=null,Ct=null;v.depth&&(Ct=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,mt=v.stencil?yr:hr,Lt=v.stencil?_r:An);let se={colorFormat:e.RGBA8,depthFormat:Ct,scaleFactor:r};h=this.getBinding(),f=h.createProjectionLayer(se),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),y=new Ge(f.textureWidth,f.textureHeight,{format:Vn,type:zn,depthTexture:new hi(f.textureWidth,f.textureHeight,Lt,void 0,void 0,void 0,void 0,void 0,void 0,mt),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let mt={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,mt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new Ge(d.framebufferWidth,d.framebufferHeight,{format:Vn,type:zn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),te.setContext(s),te.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Q(K){for(let tt=0;tt<K.removed.length;tt++){let mt=K.removed[tt],Lt=E.indexOf(mt);Lt>=0&&(E[Lt]=null,T[Lt].disconnect(mt))}for(let tt=0;tt<K.added.length;tt++){let mt=K.added[tt],Lt=E.indexOf(mt);if(Lt===-1){for(let se=0;se<T.length;se++)if(se>=E.length){E.push(mt),Lt=se;break}else if(E[se]===null){E[se]=mt,Lt=se;break}if(Lt===-1)break}let Ct=T[Lt];Ct&&Ct.connect(mt)}}let V=new N,at=new N;function pt(K,tt,mt){V.setFromMatrixPosition(tt.matrixWorld),at.setFromMatrixPosition(mt.matrixWorld);let Lt=V.distanceTo(at),Ct=tt.projectionMatrix.elements,se=mt.projectionMatrix.elements,qe=Ct[14]/(Ct[10]-1),I=Ct[14]/(Ct[10]+1),Ae=(Ct[9]+1)/Ct[5],Ht=(Ct[9]-1)/Ct[5],Nt=(Ct[8]-1)/Ct[0],yt=(se[8]+1)/se[0],Ce=qe*Nt,bt=qe*yt,Yt=Lt/(-Nt+yt),Ve=Yt*-Nt;if(tt.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(Ve),K.translateZ(Yt),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),Ct[10]===-1)K.projectionMatrix.copy(tt.projectionMatrix),K.projectionMatrixInverse.copy(tt.projectionMatrixInverse);else{let Ne=qe+Yt,A=I+Yt,b=Ce-Ve,z=bt+(Lt-Ve),J=Ae*I/A*Ne,et=Ht*I/A*Ne;K.projectionMatrix.makePerspective(b,z,J,et,Ne,A),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function St(K,tt){tt===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(tt.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let tt=K.near,mt=K.far;m.texture!==null&&(m.depthNear>0&&(tt=m.depthNear),m.depthFar>0&&(mt=m.depthFar)),D.near=M.near=w.near=tt,D.far=M.far=w.far=mt,(k!==D.near||W!==D.far)&&(s.updateRenderState({depthNear:D.near,depthFar:D.far}),k=D.near,W=D.far),D.layers.mask=K.layers.mask|6,w.layers.mask=D.layers.mask&3,M.layers.mask=D.layers.mask&5;let Lt=K.parent,Ct=D.cameras;St(D,Lt);for(let se=0;se<Ct.length;se++)St(Ct[se],Lt);Ct.length===2?pt(D,w,M):D.projectionMatrix.copy(w.projectionMatrix),qt(K,D,Lt)};function qt(K,tt,mt){mt===null?K.matrix.copy(tt.matrixWorld):(K.matrix.copy(mt.matrixWorld),K.matrix.invert(),K.matrix.multiply(tt.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(tt.projectionMatrix),K.projectionMatrixInverse.copy(tt.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=oo*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(K){l=K,f!==null&&(f.fixedFoveation=K),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=K)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(D)},this.getCameraTexture=function(K){return p[K]};let Kt=null;function de(K,tt){if(u=tt.getViewerPose(c||a),g=tt,u!==null){let mt=u.views;d!==null&&(t.setRenderTargetFramebuffer(y,d.framebuffer),t.setRenderTarget(y));let Lt=!1;mt.length!==D.cameras.length&&(D.cameras.length=0,Lt=!0);for(let I=0;I<mt.length;I++){let Ae=mt[I],Ht=null;if(d!==null)Ht=d.getViewport(Ae);else{let yt=h.getViewSubImage(f,Ae);Ht=yt.viewport,I===0&&(t.setRenderTargetTextures(y,yt.colorTexture,yt.depthStencilTexture),t.setRenderTarget(y))}let Nt=P[I];Nt===void 0&&(Nt=new Je,Nt.layers.enable(I),Nt.viewport=new ge,P[I]=Nt),Nt.matrix.fromArray(Ae.transform.matrix),Nt.matrix.decompose(Nt.position,Nt.quaternion,Nt.scale),Nt.projectionMatrix.fromArray(Ae.projectionMatrix),Nt.projectionMatrixInverse.copy(Nt.projectionMatrix).invert(),Nt.viewport.set(Ht.x,Ht.y,Ht.width,Ht.height),I===0&&(D.matrix.copy(Nt.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),Lt===!0&&D.cameras.push(Nt)}let Ct=s.enabledFeatures;if(Ct&&Ct.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){h=i.getBinding();let I=h.getDepthInformation(mt[0]);I&&I.isValid&&I.texture&&m.init(I,s.renderState)}if(Ct&&Ct.includes("camera-access")&&x){t.state.unbindTexture(),h=i.getBinding();for(let I=0;I<mt.length;I++){let Ae=mt[I].camera;if(Ae){let Ht=p[Ae];Ht||(Ht=new ta,p[Ae]=Ht);let Nt=h.getCameraImage(Ae);Ht.sourceTexture=Nt}}}}for(let mt=0;mt<T.length;mt++){let Lt=E[mt],Ct=T[mt];Lt!==null&&Ct!==void 0&&Ct.update(Lt,tt,c||a)}Kt&&Kt(K,tt),tt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:tt}),g=null}let te=new Zf;te.setAnimationLoop(de),this.setAnimationLoop=function(K){Kt=K},this.dispose=function(){}}},Ls=new Nn,lx=new le;function cx(n,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,Qc(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,v,_,y){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),h(m,p)):p.isMeshPhongMaterial?(r(m,p),u(m,p)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&d(m,p,y)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),x(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,v,_):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===We&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===We&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let v=t.get(p),_=v.envMap,y=v.envMapRotation;_&&(m.envMap.value=_,Ls.copy(y),Ls.x*=-1,Ls.y*=-1,Ls.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Ls.y*=-1,Ls.z*=-1),m.envMapRotation.value.setFromMatrix4(lx.makeRotationFromEuler(Ls)),m.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,v,_){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*v,m.scale.value=_*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function u(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,v){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===We&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function x(m,p){let v=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function hx(n,t,e,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,_){let y=_.program;i.uniformBlockBinding(v,y)}function c(v,_){let y=s[v.id];y===void 0&&(g(v),y=u(v),s[v.id]=y,v.addEventListener("dispose",m));let T=_.program;i.updateUBOMapping(v,T);let E=t.render.frame;r[v.id]!==E&&(f(v),r[v.id]=E)}function u(v){let _=h();v.__bindingPointIndex=_;let y=n.createBuffer(),T=v.__size,E=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,y),n.bufferData(n.UNIFORM_BUFFER,T,E),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,_,y),y}function h(){for(let v=0;v<o;v++)if(a.indexOf(v)===-1)return a.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(v){let _=s[v.id],y=v.uniforms,T=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,_);for(let E=0,C=y.length;E<C;E++){let U=Array.isArray(y[E])?y[E]:[y[E]];for(let w=0,M=U.length;w<M;w++){let P=U[w];if(d(P,E,w,T)===!0){let D=P.__offset,k=Array.isArray(P.value)?P.value:[P.value],W=0;for(let Y=0;Y<k.length;Y++){let X=k[Y],Q=x(X);typeof X=="number"||typeof X=="boolean"?(P.__data[0]=X,n.bufferSubData(n.UNIFORM_BUFFER,D+W,P.__data)):X.isMatrix3?(P.__data[0]=X.elements[0],P.__data[1]=X.elements[1],P.__data[2]=X.elements[2],P.__data[3]=0,P.__data[4]=X.elements[3],P.__data[5]=X.elements[4],P.__data[6]=X.elements[5],P.__data[7]=0,P.__data[8]=X.elements[6],P.__data[9]=X.elements[7],P.__data[10]=X.elements[8],P.__data[11]=0):(X.toArray(P.__data,W),W+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,D,P.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(v,_,y,T){let E=v.value,C=_+"_"+y;if(T[C]===void 0)return typeof E=="number"||typeof E=="boolean"?T[C]=E:T[C]=E.clone(),!0;{let U=T[C];if(typeof E=="number"||typeof E=="boolean"){if(U!==E)return T[C]=E,!0}else if(U.equals(E)===!1)return U.copy(E),!0}return!1}function g(v){let _=v.uniforms,y=0,T=16;for(let C=0,U=_.length;C<U;C++){let w=Array.isArray(_[C])?_[C]:[_[C]];for(let M=0,P=w.length;M<P;M++){let D=w[M],k=Array.isArray(D.value)?D.value:[D.value];for(let W=0,Y=k.length;W<Y;W++){let X=k[W],Q=x(X),V=y%T,at=V%Q.boundary,pt=V+at;y+=at,pt!==0&&T-pt<Q.storage&&(y+=T-pt),D.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),D.__offset=y,y+=Q.storage}}}let E=y%T;return E>0&&(y+=T-E),v.__size=y,v.__cache={},this}function x(v){let _={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(_.boundary=4,_.storage=4):v.isVector2?(_.boundary=8,_.storage=8):v.isVector3||v.isColor?(_.boundary=16,_.storage=12):v.isVector4?(_.boundary=16,_.storage=16):v.isMatrix3?(_.boundary=48,_.storage=48):v.isMatrix4?(_.boundary=64,_.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),_}function m(v){let _=v.target;_.removeEventListener("dispose",m);let y=a.indexOf(_.__bindingPointIndex);a.splice(y,1),n.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function p(){for(let v in s)n.deleteBuffer(s[v]);a=[],s={},r={}}return{bind:l,update:c,dispose:p}}var yl=class{constructor(t={}){let{canvas:e=bf(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=i.getContextAttributes().alpha}else d=a;let g=new Uint32Array(4),x=new Int32Array(4),m=null,p=null,v=[],_=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Kn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let y=this,T=!1;this._outputColorSpace=Tn;let E=0,C=0,U=null,w=-1,M=null,P=new ge,D=new ge,k=null,W=new $t(0),Y=0,X=e.width,Q=e.height,V=1,at=null,pt=null,St=new ge(0,0,X,Q),qt=new ge(0,0,X,Q),Kt=!1,de=new jr,te=!1,K=!1,tt=new le,mt=new N,Lt=new ge,Ct={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},se=!1;function qe(){return U===null?V:1}let I=i;function Ae(S,O){return e.getContext(S,O)}try{let S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"180"}`),e.addEventListener("webglcontextlost",lt,!1),e.addEventListener("webglcontextrestored",vt,!1),e.addEventListener("webglcontextcreationerror",nt,!1),I===null){let O="webgl2";if(I=Ae(O,S),I===null)throw Ae(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let Ht,Nt,yt,Ce,bt,Yt,Ve,Ne,A,b,z,J,et,Z,At,ot,Mt,wt,st,dt,Ut,Tt,ut,Wt;function F(){Ht=new C0(I),Ht.init(),Tt=new rx(I,Ht),Nt=new b0(I,Ht,t,Tt),yt=new ix(I,Ht),Nt.reversedDepthBuffer&&f&&yt.buffers.depth.setReversed(!0),Ce=new P0(I),bt=new Wv,Yt=new sx(I,Ht,yt,bt,Nt,Tt,Ce),Ve=new S0(y),Ne=new A0(y),A=new Op(I),ut=new _0(I,A),b=new R0(I,A,Ce,ut),z=new D0(I,b,A,Ce),st=new L0(I,Nt,Yt),ot=new M0(bt),J=new Gv(y,Ve,Ne,Ht,Nt,ut,ot),et=new cx(y,bt),Z=new qv,At=new jv(Ht),wt=new x0(y,Ve,Ne,yt,z,d,l),Mt=new ex(y,z,Nt),Wt=new hx(I,Ce,Nt,yt),dt=new y0(I,Ht,Ce),Ut=new I0(I,Ht,Ce),Ce.programs=J.programs,y.capabilities=Nt,y.extensions=Ht,y.properties=bt,y.renderLists=Z,y.shadowMap=Mt,y.state=yt,y.info=Ce}F();let rt=new gh(y,I);this.xr=rt,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let S=Ht.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=Ht.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(S){S!==void 0&&(V=S,this.setSize(X,Q,!1))},this.getSize=function(S){return S.set(X,Q)},this.setSize=function(S,O,H=!0){if(rt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}X=S,Q=O,e.width=Math.floor(S*V),e.height=Math.floor(O*V),H===!0&&(e.style.width=S+"px",e.style.height=O+"px"),this.setViewport(0,0,S,O)},this.getDrawingBufferSize=function(S){return S.set(X*V,Q*V).floor()},this.setDrawingBufferSize=function(S,O,H){X=S,Q=O,V=H,e.width=Math.floor(S*H),e.height=Math.floor(O*H),this.setViewport(0,0,S,O)},this.getCurrentViewport=function(S){return S.copy(P)},this.getViewport=function(S){return S.copy(St)},this.setViewport=function(S,O,H,G){S.isVector4?St.set(S.x,S.y,S.z,S.w):St.set(S,O,H,G),yt.viewport(P.copy(St).multiplyScalar(V).round())},this.getScissor=function(S){return S.copy(qt)},this.setScissor=function(S,O,H,G){S.isVector4?qt.set(S.x,S.y,S.z,S.w):qt.set(S,O,H,G),yt.scissor(D.copy(qt).multiplyScalar(V).round())},this.getScissorTest=function(){return Kt},this.setScissorTest=function(S){yt.setScissorTest(Kt=S)},this.setOpaqueSort=function(S){at=S},this.setTransparentSort=function(S){pt=S},this.getClearColor=function(S){return S.copy(wt.getClearColor())},this.setClearColor=function(){wt.setClearColor(...arguments)},this.getClearAlpha=function(){return wt.getClearAlpha()},this.setClearAlpha=function(){wt.setClearAlpha(...arguments)},this.clear=function(S=!0,O=!0,H=!0){let G=0;if(S){let B=!1;if(U!==null){let it=U.texture.format;B=it===Vo||it===zo||it===ko}if(B){let it=U.texture.type,ft=it===zn||it===An||it===xr||it===_r||it===No||it===Oo,xt=wt.getClearColor(),gt=wt.getClearAlpha(),Dt=xt.r,Ot=xt.g,Rt=xt.b;ft?(g[0]=Dt,g[1]=Ot,g[2]=Rt,g[3]=gt,I.clearBufferuiv(I.COLOR,0,g)):(x[0]=Dt,x[1]=Ot,x[2]=Rt,x[3]=gt,I.clearBufferiv(I.COLOR,0,x))}else G|=I.COLOR_BUFFER_BIT}O&&(G|=I.DEPTH_BUFFER_BIT),H&&(G|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",lt,!1),e.removeEventListener("webglcontextrestored",vt,!1),e.removeEventListener("webglcontextcreationerror",nt,!1),wt.dispose(),Z.dispose(),At.dispose(),bt.dispose(),Ve.dispose(),Ne.dispose(),z.dispose(),ut.dispose(),Wt.dispose(),J.dispose(),rt.dispose(),rt.removeEventListener("sessionstart",ei),rt.removeEventListener("sessionend",Bh),hs.stop()};function lt(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),T=!0}function vt(){console.log("THREE.WebGLRenderer: Context Restored."),T=!1;let S=Ce.autoReset,O=Mt.enabled,H=Mt.autoUpdate,G=Mt.needsUpdate,B=Mt.type;F(),Ce.autoReset=S,Mt.enabled=O,Mt.autoUpdate=H,Mt.needsUpdate=G,Mt.type=B}function nt(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function j(S){let O=S.target;O.removeEventListener("dispose",j),_t(O)}function _t(S){zt(S),bt.remove(S)}function zt(S){let O=bt.get(S).programs;O!==void 0&&(O.forEach(function(H){J.releaseProgram(H)}),S.isShaderMaterial&&J.releaseShaderCache(S))}this.renderBufferDirect=function(S,O,H,G,B,it){O===null&&(O=Ct);let ft=B.isMesh&&B.matrixWorld.determinant()<0,xt=Dd(S,O,H,G,B);yt.setMaterial(G,ft);let gt=H.index,Dt=1;if(G.wireframe===!0){if(gt=b.getWireframeAttribute(H),gt===void 0)return;Dt=2}let Ot=H.drawRange,Rt=H.attributes.position,jt=Ot.start*Dt,me=(Ot.start+Ot.count)*Dt;it!==null&&(jt=Math.max(jt,it.start*Dt),me=Math.min(me,(it.start+it.count)*Dt)),gt!==null?(jt=Math.max(jt,0),me=Math.min(me,gt.count)):Rt!=null&&(jt=Math.max(jt,0),me=Math.min(me,Rt.count));let De=me-jt;if(De<0||De===1/0)return;ut.setup(B,G,xt,H,gt);let Te,xe=dt;if(gt!==null&&(Te=A.get(gt),xe=Ut,xe.setIndex(Te)),B.isMesh)G.wireframe===!0?(yt.setLineWidth(G.wireframeLinewidth*qe()),xe.setMode(I.LINES)):xe.setMode(I.TRIANGLES);else if(B.isLine){let Pt=G.linewidth;Pt===void 0&&(Pt=1),yt.setLineWidth(Pt*qe()),B.isLineSegments?xe.setMode(I.LINES):B.isLineLoop?xe.setMode(I.LINE_LOOP):xe.setMode(I.LINE_STRIP)}else B.isPoints?xe.setMode(I.POINTS):B.isSprite&&xe.setMode(I.TRIANGLES);if(B.isBatchedMesh)if(B._multiDrawInstances!==null)fr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),xe.renderMultiDrawInstances(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount,B._multiDrawInstances);else if(Ht.get("WEBGL_multi_draw"))xe.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else{let Pt=B._multiDrawStarts,Ie=B._multiDrawCounts,oe=B._multiDrawCount,yn=gt?A.get(gt).bytesPerElement:1,Hs=bt.get(G).currentProgram.getUniforms();for(let bn=0;bn<oe;bn++)Hs.setValue(I,"_gl_DrawID",bn),xe.render(Pt[bn]/yn,Ie[bn])}else if(B.isInstancedMesh)xe.renderInstances(jt,De,B.count);else if(H.isInstancedBufferGeometry){let Pt=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,Ie=Math.min(H.instanceCount,Pt);xe.renderInstances(jt,De,Ie)}else xe.render(jt,De)};function Se(S,O,H){S.transparent===!0&&S.side===vn&&S.forceSinglePass===!1?(S.side=We,S.needsUpdate=!0,Ca(S,O,H),S.side=Ai,S.needsUpdate=!0,Ca(S,O,H),S.side=vn):Ca(S,O,H)}this.compile=function(S,O,H=null){H===null&&(H=S),p=At.get(H),p.init(O),_.push(p),H.traverseVisible(function(B){B.isLight&&B.layers.test(O.layers)&&(p.pushLight(B),B.castShadow&&p.pushShadow(B))}),S!==H&&S.traverseVisible(function(B){B.isLight&&B.layers.test(O.layers)&&(p.pushLight(B),B.castShadow&&p.pushShadow(B))}),p.setupLights();let G=new Set;return S.traverse(function(B){if(!(B.isMesh||B.isPoints||B.isLine||B.isSprite))return;let it=B.material;if(it)if(Array.isArray(it))for(let ft=0;ft<it.length;ft++){let xt=it[ft];Se(xt,H,B),G.add(xt)}else Se(it,H,B),G.add(it)}),p=_.pop(),G},this.compileAsync=function(S,O,H=null){let G=this.compile(S,O,H);return new Promise(B=>{function it(){if(G.forEach(function(ft){bt.get(ft).currentProgram.isReady()&&G.delete(ft)}),G.size===0){B(S);return}setTimeout(it,10)}Ht.get("KHR_parallel_shader_compile")!==null?it():setTimeout(it,10)})};let ue=null;function vi(S){ue&&ue(S)}function ei(){hs.stop()}function Bh(){hs.start()}let hs=new Zf;hs.setAnimationLoop(vi),typeof self<"u"&&hs.setContext(self),this.setAnimationLoop=function(S){ue=S,rt.setAnimationLoop(S),S===null?hs.stop():hs.start()},rt.addEventListener("sessionstart",ei),rt.addEventListener("sessionend",Bh),this.render=function(S,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),rt.enabled===!0&&rt.isPresenting===!0&&(rt.cameraAutoUpdate===!0&&rt.updateCamera(O),O=rt.getCamera()),S.isScene===!0&&S.onBeforeRender(y,S,O,U),p=At.get(S,_.length),p.init(O),_.push(p),tt.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),de.setFromProjectionMatrix(tt,Zn,O.reversedDepth),K=this.localClippingEnabled,te=ot.init(this.clippingPlanes,K),m=Z.get(S,v.length),m.init(),v.push(m),rt.enabled===!0&&rt.isPresenting===!0){let it=y.xr.getDepthSensingMesh();it!==null&&ql(it,O,-1/0,y.sortObjects)}ql(S,O,0,y.sortObjects),m.finish(),y.sortObjects===!0&&m.sort(at,pt),se=rt.enabled===!1||rt.isPresenting===!1||rt.hasDepthSensing()===!1,se&&wt.addToRenderList(m,S),this.info.render.frame++,te===!0&&ot.beginShadows();let H=p.state.shadowsArray;Mt.render(H,S,O),te===!0&&ot.endShadows(),this.info.autoReset===!0&&this.info.reset();let G=m.opaque,B=m.transmissive;if(p.setupLights(),O.isArrayCamera){let it=O.cameras;if(B.length>0)for(let ft=0,xt=it.length;ft<xt;ft++){let gt=it[ft];zh(G,B,S,gt)}se&&wt.render(S);for(let ft=0,xt=it.length;ft<xt;ft++){let gt=it[ft];kh(m,S,gt,gt.viewport)}}else B.length>0&&zh(G,B,S,O),se&&wt.render(S),kh(m,S,O);U!==null&&C===0&&(Yt.updateMultisampleRenderTarget(U),Yt.updateRenderTargetMipmap(U)),S.isScene===!0&&S.onAfterRender(y,S,O),ut.resetDefaultState(),w=-1,M=null,_.pop(),_.length>0?(p=_[_.length-1],te===!0&&ot.setGlobalState(y.clippingPlanes,p.state.camera)):p=null,v.pop(),v.length>0?m=v[v.length-1]:m=null};function ql(S,O,H,G){if(S.visible===!1)return;if(S.layers.test(O.layers)){if(S.isGroup)H=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(O);else if(S.isLight)p.pushLight(S),S.castShadow&&p.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||de.intersectsSprite(S)){G&&Lt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(tt);let ft=z.update(S),xt=S.material;xt.visible&&m.push(S,ft,xt,H,Lt.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||de.intersectsObject(S))){let ft=z.update(S),xt=S.material;if(G&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Lt.copy(S.boundingSphere.center)):(ft.boundingSphere===null&&ft.computeBoundingSphere(),Lt.copy(ft.boundingSphere.center)),Lt.applyMatrix4(S.matrixWorld).applyMatrix4(tt)),Array.isArray(xt)){let gt=ft.groups;for(let Dt=0,Ot=gt.length;Dt<Ot;Dt++){let Rt=gt[Dt],jt=xt[Rt.materialIndex];jt&&jt.visible&&m.push(S,ft,jt,H,Lt.z,Rt)}}else xt.visible&&m.push(S,ft,xt,H,Lt.z,null)}}let it=S.children;for(let ft=0,xt=it.length;ft<xt;ft++)ql(it[ft],O,H,G)}function kh(S,O,H,G){let B=S.opaque,it=S.transmissive,ft=S.transparent;p.setupLightsView(H),te===!0&&ot.setGlobalState(y.clippingPlanes,H),G&&yt.viewport(P.copy(G)),B.length>0&&Aa(B,O,H),it.length>0&&Aa(it,O,H),ft.length>0&&Aa(ft,O,H),yt.buffers.depth.setTest(!0),yt.buffers.depth.setMask(!0),yt.buffers.color.setMask(!0),yt.setPolygonOffset(!1)}function zh(S,O,H,G){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[G.id]===void 0&&(p.state.transmissionRenderTarget[G.id]=new Ge(1,1,{generateMipmaps:!0,type:Ht.has("EXT_color_buffer_half_float")||Ht.has("EXT_color_buffer_float")?pi:zn,minFilter:kn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:re.workingColorSpace}));let it=p.state.transmissionRenderTarget[G.id],ft=G.viewport||P;it.setSize(ft.z*y.transmissionResolutionScale,ft.w*y.transmissionResolutionScale);let xt=y.getRenderTarget(),gt=y.getActiveCubeFace(),Dt=y.getActiveMipmapLevel();y.setRenderTarget(it),y.getClearColor(W),Y=y.getClearAlpha(),Y<1&&y.setClearColor(16777215,.5),y.clear(),se&&wt.render(H);let Ot=y.toneMapping;y.toneMapping=Kn;let Rt=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),p.setupLightsView(G),te===!0&&ot.setGlobalState(y.clippingPlanes,G),Aa(S,H,G),Yt.updateMultisampleRenderTarget(it),Yt.updateRenderTargetMipmap(it),Ht.has("WEBGL_multisampled_render_to_texture")===!1){let jt=!1;for(let me=0,De=O.length;me<De;me++){let Te=O[me],xe=Te.object,Pt=Te.geometry,Ie=Te.material,oe=Te.group;if(Ie.side===vn&&xe.layers.test(G.layers)){let yn=Ie.side;Ie.side=We,Ie.needsUpdate=!0,Vh(xe,H,G,Pt,Ie,oe),Ie.side=yn,Ie.needsUpdate=!0,jt=!0}}jt===!0&&(Yt.updateMultisampleRenderTarget(it),Yt.updateRenderTargetMipmap(it))}y.setRenderTarget(xt,gt,Dt),y.setClearColor(W,Y),Rt!==void 0&&(G.viewport=Rt),y.toneMapping=Ot}function Aa(S,O,H){let G=O.isScene===!0?O.overrideMaterial:null;for(let B=0,it=S.length;B<it;B++){let ft=S[B],xt=ft.object,gt=ft.geometry,Dt=ft.group,Ot=ft.material;Ot.allowOverride===!0&&G!==null&&(Ot=G),xt.layers.test(H.layers)&&Vh(xt,O,H,gt,Ot,Dt)}}function Vh(S,O,H,G,B,it){S.onBeforeRender(y,O,H,G,B,it),S.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),B.onBeforeRender(y,O,H,G,S,it),B.transparent===!0&&B.side===vn&&B.forceSinglePass===!1?(B.side=We,B.needsUpdate=!0,y.renderBufferDirect(H,O,G,B,S,it),B.side=Ai,B.needsUpdate=!0,y.renderBufferDirect(H,O,G,B,S,it),B.side=vn):y.renderBufferDirect(H,O,G,B,S,it),S.onAfterRender(y,O,H,G,B,it)}function Ca(S,O,H){O.isScene!==!0&&(O=Ct);let G=bt.get(S),B=p.state.lights,it=p.state.shadowsArray,ft=B.state.version,xt=J.getParameters(S,B.state,it,O,H),gt=J.getProgramCacheKey(xt),Dt=G.programs;G.environment=S.isMeshStandardMaterial?O.environment:null,G.fog=O.fog,G.envMap=(S.isMeshStandardMaterial?Ne:Ve).get(S.envMap||G.environment),G.envMapRotation=G.environment!==null&&S.envMap===null?O.environmentRotation:S.envMapRotation,Dt===void 0&&(S.addEventListener("dispose",j),Dt=new Map,G.programs=Dt);let Ot=Dt.get(gt);if(Ot!==void 0){if(G.currentProgram===Ot&&G.lightsStateVersion===ft)return Gh(S,xt),Ot}else xt.uniforms=J.getUniforms(S),S.onBeforeCompile(xt,y),Ot=J.acquireProgram(xt,gt),Dt.set(gt,Ot),G.uniforms=xt.uniforms;let Rt=G.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Rt.clippingPlanes=ot.uniform),Gh(S,xt),G.needsLights=Fd(S),G.lightsStateVersion=ft,G.needsLights&&(Rt.ambientLightColor.value=B.state.ambient,Rt.lightProbe.value=B.state.probe,Rt.directionalLights.value=B.state.directional,Rt.directionalLightShadows.value=B.state.directionalShadow,Rt.spotLights.value=B.state.spot,Rt.spotLightShadows.value=B.state.spotShadow,Rt.rectAreaLights.value=B.state.rectArea,Rt.ltc_1.value=B.state.rectAreaLTC1,Rt.ltc_2.value=B.state.rectAreaLTC2,Rt.pointLights.value=B.state.point,Rt.pointLightShadows.value=B.state.pointShadow,Rt.hemisphereLights.value=B.state.hemi,Rt.directionalShadowMap.value=B.state.directionalShadowMap,Rt.directionalShadowMatrix.value=B.state.directionalShadowMatrix,Rt.spotShadowMap.value=B.state.spotShadowMap,Rt.spotLightMatrix.value=B.state.spotLightMatrix,Rt.spotLightMap.value=B.state.spotLightMap,Rt.pointShadowMap.value=B.state.pointShadowMap,Rt.pointShadowMatrix.value=B.state.pointShadowMatrix),G.currentProgram=Ot,G.uniformsList=null,Ot}function Hh(S){if(S.uniformsList===null){let O=S.currentProgram.getUniforms();S.uniformsList=wr.seqWithValue(O.seq,S.uniforms)}return S.uniformsList}function Gh(S,O){let H=bt.get(S);H.outputColorSpace=O.outputColorSpace,H.batching=O.batching,H.batchingColor=O.batchingColor,H.instancing=O.instancing,H.instancingColor=O.instancingColor,H.instancingMorph=O.instancingMorph,H.skinning=O.skinning,H.morphTargets=O.morphTargets,H.morphNormals=O.morphNormals,H.morphColors=O.morphColors,H.morphTargetsCount=O.morphTargetsCount,H.numClippingPlanes=O.numClippingPlanes,H.numIntersection=O.numClipIntersection,H.vertexAlphas=O.vertexAlphas,H.vertexTangents=O.vertexTangents,H.toneMapping=O.toneMapping}function Dd(S,O,H,G,B){O.isScene!==!0&&(O=Ct),Yt.resetTextureUnits();let it=O.fog,ft=G.isMeshStandardMaterial?O.environment:null,xt=U===null?y.outputColorSpace:U.isXRRenderTarget===!0?U.texture.colorSpace:Ci,gt=(G.isMeshStandardMaterial?Ne:Ve).get(G.envMap||ft),Dt=G.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,Ot=!!H.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Rt=!!H.morphAttributes.position,jt=!!H.morphAttributes.normal,me=!!H.morphAttributes.color,De=Kn;G.toneMapped&&(U===null||U.isXRRenderTarget===!0)&&(De=y.toneMapping);let Te=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,xe=Te!==void 0?Te.length:0,Pt=bt.get(G),Ie=p.state.lights;if(te===!0&&(K===!0||S!==M)){let tn=S===M&&G.id===w;ot.setState(G,S,tn)}let oe=!1;G.version===Pt.__version?(Pt.needsLights&&Pt.lightsStateVersion!==Ie.state.version||Pt.outputColorSpace!==xt||B.isBatchedMesh&&Pt.batching===!1||!B.isBatchedMesh&&Pt.batching===!0||B.isBatchedMesh&&Pt.batchingColor===!0&&B.colorTexture===null||B.isBatchedMesh&&Pt.batchingColor===!1&&B.colorTexture!==null||B.isInstancedMesh&&Pt.instancing===!1||!B.isInstancedMesh&&Pt.instancing===!0||B.isSkinnedMesh&&Pt.skinning===!1||!B.isSkinnedMesh&&Pt.skinning===!0||B.isInstancedMesh&&Pt.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Pt.instancingColor===!1&&B.instanceColor!==null||B.isInstancedMesh&&Pt.instancingMorph===!0&&B.morphTexture===null||B.isInstancedMesh&&Pt.instancingMorph===!1&&B.morphTexture!==null||Pt.envMap!==gt||G.fog===!0&&Pt.fog!==it||Pt.numClippingPlanes!==void 0&&(Pt.numClippingPlanes!==ot.numPlanes||Pt.numIntersection!==ot.numIntersection)||Pt.vertexAlphas!==Dt||Pt.vertexTangents!==Ot||Pt.morphTargets!==Rt||Pt.morphNormals!==jt||Pt.morphColors!==me||Pt.toneMapping!==De||Pt.morphTargetsCount!==xe)&&(oe=!0):(oe=!0,Pt.__version=G.version);let yn=Pt.currentProgram;oe===!0&&(yn=Ca(G,O,B));let Hs=!1,bn=!1,Ir=!1,Pe=yn.getUniforms(),Pn=Pt.uniforms;if(yt.useProgram(yn.program)&&(Hs=!0,bn=!0,Ir=!0),G.id!==w&&(w=G.id,bn=!0),Hs||M!==S){yt.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),Pe.setValue(I,"projectionMatrix",S.projectionMatrix),Pe.setValue(I,"viewMatrix",S.matrixWorldInverse);let ln=Pe.map.cameraPosition;ln!==void 0&&ln.setValue(I,mt.setFromMatrixPosition(S.matrixWorld)),Nt.logarithmicDepthBuffer&&Pe.setValue(I,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&Pe.setValue(I,"isOrthographic",S.isOrthographicCamera===!0),M!==S&&(M=S,bn=!0,Ir=!0)}if(B.isSkinnedMesh){Pe.setOptional(I,B,"bindMatrix"),Pe.setOptional(I,B,"bindMatrixInverse");let tn=B.skeleton;tn&&(tn.boneTexture===null&&tn.computeBoneTexture(),Pe.setValue(I,"boneTexture",tn.boneTexture,Yt))}B.isBatchedMesh&&(Pe.setOptional(I,B,"batchingTexture"),Pe.setValue(I,"batchingTexture",B._matricesTexture,Yt),Pe.setOptional(I,B,"batchingIdTexture"),Pe.setValue(I,"batchingIdTexture",B._indirectTexture,Yt),Pe.setOptional(I,B,"batchingColorTexture"),B._colorsTexture!==null&&Pe.setValue(I,"batchingColorTexture",B._colorsTexture,Yt));let Ln=H.morphAttributes;if((Ln.position!==void 0||Ln.normal!==void 0||Ln.color!==void 0)&&st.update(B,H,yn),(bn||Pt.receiveShadow!==B.receiveShadow)&&(Pt.receiveShadow=B.receiveShadow,Pe.setValue(I,"receiveShadow",B.receiveShadow)),G.isMeshGouraudMaterial&&G.envMap!==null&&(Pn.envMap.value=gt,Pn.flipEnvMap.value=gt.isCubeTexture&&gt.isRenderTargetTexture===!1?-1:1),G.isMeshStandardMaterial&&G.envMap===null&&O.environment!==null&&(Pn.envMapIntensity.value=O.environmentIntensity),bn&&(Pe.setValue(I,"toneMappingExposure",y.toneMappingExposure),Pt.needsLights&&Ud(Pn,Ir),it&&G.fog===!0&&et.refreshFogUniforms(Pn,it),et.refreshMaterialUniforms(Pn,G,V,Q,p.state.transmissionRenderTarget[S.id]),wr.upload(I,Hh(Pt),Pn,Yt)),G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(wr.upload(I,Hh(Pt),Pn,Yt),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&Pe.setValue(I,"center",B.center),Pe.setValue(I,"modelViewMatrix",B.modelViewMatrix),Pe.setValue(I,"normalMatrix",B.normalMatrix),Pe.setValue(I,"modelMatrix",B.matrixWorld),G.isShaderMaterial||G.isRawShaderMaterial){let tn=G.uniformsGroups;for(let ln=0,Yl=tn.length;ln<Yl;ln++){let us=tn[ln];Wt.update(us,yn),Wt.bind(us,yn)}}return yn}function Ud(S,O){S.ambientLightColor.needsUpdate=O,S.lightProbe.needsUpdate=O,S.directionalLights.needsUpdate=O,S.directionalLightShadows.needsUpdate=O,S.pointLights.needsUpdate=O,S.pointLightShadows.needsUpdate=O,S.spotLights.needsUpdate=O,S.spotLightShadows.needsUpdate=O,S.rectAreaLights.needsUpdate=O,S.hemisphereLights.needsUpdate=O}function Fd(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return U},this.setRenderTargetTextures=function(S,O,H){let G=bt.get(S);G.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),bt.get(S.texture).__webglTexture=O,bt.get(S.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:H,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,O){let H=bt.get(S);H.__webglFramebuffer=O,H.__useDefaultFramebuffer=O===void 0};let Nd=I.createFramebuffer();this.setRenderTarget=function(S,O=0,H=0){U=S,E=O,C=H;let G=!0,B=null,it=!1,ft=!1;if(S){let gt=bt.get(S);if(gt.__useDefaultFramebuffer!==void 0)yt.bindFramebuffer(I.FRAMEBUFFER,null),G=!1;else if(gt.__webglFramebuffer===void 0)Yt.setupRenderTarget(S);else if(gt.__hasExternalTextures)Yt.rebindTextures(S,bt.get(S.texture).__webglTexture,bt.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let Rt=S.depthTexture;if(gt.__boundDepthTexture!==Rt){if(Rt!==null&&bt.has(Rt)&&(S.width!==Rt.image.width||S.height!==Rt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Yt.setupDepthRenderbuffer(S)}}let Dt=S.texture;(Dt.isData3DTexture||Dt.isDataArrayTexture||Dt.isCompressedArrayTexture)&&(ft=!0);let Ot=bt.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Ot[O])?B=Ot[O][H]:B=Ot[O],it=!0):S.samples>0&&Yt.useMultisampledRTT(S)===!1?B=bt.get(S).__webglMultisampledFramebuffer:Array.isArray(Ot)?B=Ot[H]:B=Ot,P.copy(S.viewport),D.copy(S.scissor),k=S.scissorTest}else P.copy(St).multiplyScalar(V).floor(),D.copy(qt).multiplyScalar(V).floor(),k=Kt;if(H!==0&&(B=Nd),yt.bindFramebuffer(I.FRAMEBUFFER,B)&&G&&yt.drawBuffers(S,B),yt.viewport(P),yt.scissor(D),yt.setScissorTest(k),it){let gt=bt.get(S.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+O,gt.__webglTexture,H)}else if(ft){let gt=O;for(let Dt=0;Dt<S.textures.length;Dt++){let Ot=bt.get(S.textures[Dt]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+Dt,Ot.__webglTexture,H,gt)}}else if(S!==null&&H!==0){let gt=bt.get(S.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,gt.__webglTexture,H)}w=-1},this.readRenderTargetPixels=function(S,O,H,G,B,it,ft,xt=0){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let gt=bt.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ft!==void 0&&(gt=gt[ft]),gt){yt.bindFramebuffer(I.FRAMEBUFFER,gt);try{let Dt=S.textures[xt],Ot=Dt.format,Rt=Dt.type;if(!Nt.textureFormatReadable(Ot)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Nt.textureTypeReadable(Rt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=S.width-G&&H>=0&&H<=S.height-B&&(S.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+xt),I.readPixels(O,H,G,B,Tt.convert(Ot),Tt.convert(Rt),it))}finally{let Dt=U!==null?bt.get(U).__webglFramebuffer:null;yt.bindFramebuffer(I.FRAMEBUFFER,Dt)}}},this.readRenderTargetPixelsAsync=async function(S,O,H,G,B,it,ft,xt=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let gt=bt.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ft!==void 0&&(gt=gt[ft]),gt)if(O>=0&&O<=S.width-G&&H>=0&&H<=S.height-B){yt.bindFramebuffer(I.FRAMEBUFFER,gt);let Dt=S.textures[xt],Ot=Dt.format,Rt=Dt.type;if(!Nt.textureFormatReadable(Ot))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Nt.textureTypeReadable(Rt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let jt=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,jt),I.bufferData(I.PIXEL_PACK_BUFFER,it.byteLength,I.STREAM_READ),S.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+xt),I.readPixels(O,H,G,B,Tt.convert(Ot),Tt.convert(Rt),0);let me=U!==null?bt.get(U).__webglFramebuffer:null;yt.bindFramebuffer(I.FRAMEBUFFER,me);let De=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await Mf(I,De,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,jt),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,it),I.deleteBuffer(jt),I.deleteSync(De),it}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,O=null,H=0){let G=Math.pow(2,-H),B=Math.floor(S.image.width*G),it=Math.floor(S.image.height*G),ft=O!==null?O.x:0,xt=O!==null?O.y:0;Yt.setTexture2D(S,0),I.copyTexSubImage2D(I.TEXTURE_2D,H,0,0,ft,xt,B,it),yt.unbindTexture()};let Od=I.createFramebuffer(),Bd=I.createFramebuffer();this.copyTextureToTexture=function(S,O,H=null,G=null,B=0,it=null){it===null&&(B!==0?(fr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),it=B,B=0):it=0);let ft,xt,gt,Dt,Ot,Rt,jt,me,De,Te=S.isCompressedTexture?S.mipmaps[it]:S.image;if(H!==null)ft=H.max.x-H.min.x,xt=H.max.y-H.min.y,gt=H.isBox3?H.max.z-H.min.z:1,Dt=H.min.x,Ot=H.min.y,Rt=H.isBox3?H.min.z:0;else{let Ln=Math.pow(2,-B);ft=Math.floor(Te.width*Ln),xt=Math.floor(Te.height*Ln),S.isDataArrayTexture?gt=Te.depth:S.isData3DTexture?gt=Math.floor(Te.depth*Ln):gt=1,Dt=0,Ot=0,Rt=0}G!==null?(jt=G.x,me=G.y,De=G.z):(jt=0,me=0,De=0);let xe=Tt.convert(O.format),Pt=Tt.convert(O.type),Ie;O.isData3DTexture?(Yt.setTexture3D(O,0),Ie=I.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Yt.setTexture2DArray(O,0),Ie=I.TEXTURE_2D_ARRAY):(Yt.setTexture2D(O,0),Ie=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,O.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,O.unpackAlignment);let oe=I.getParameter(I.UNPACK_ROW_LENGTH),yn=I.getParameter(I.UNPACK_IMAGE_HEIGHT),Hs=I.getParameter(I.UNPACK_SKIP_PIXELS),bn=I.getParameter(I.UNPACK_SKIP_ROWS),Ir=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,Te.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Te.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Dt),I.pixelStorei(I.UNPACK_SKIP_ROWS,Ot),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Rt);let Pe=S.isDataArrayTexture||S.isData3DTexture,Pn=O.isDataArrayTexture||O.isData3DTexture;if(S.isDepthTexture){let Ln=bt.get(S),tn=bt.get(O),ln=bt.get(Ln.__renderTarget),Yl=bt.get(tn.__renderTarget);yt.bindFramebuffer(I.READ_FRAMEBUFFER,ln.__webglFramebuffer),yt.bindFramebuffer(I.DRAW_FRAMEBUFFER,Yl.__webglFramebuffer);for(let us=0;us<gt;us++)Pe&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,bt.get(S).__webglTexture,B,Rt+us),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,bt.get(O).__webglTexture,it,De+us)),I.blitFramebuffer(Dt,Ot,ft,xt,jt,me,ft,xt,I.DEPTH_BUFFER_BIT,I.NEAREST);yt.bindFramebuffer(I.READ_FRAMEBUFFER,null),yt.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(B!==0||S.isRenderTargetTexture||bt.has(S)){let Ln=bt.get(S),tn=bt.get(O);yt.bindFramebuffer(I.READ_FRAMEBUFFER,Od),yt.bindFramebuffer(I.DRAW_FRAMEBUFFER,Bd);for(let ln=0;ln<gt;ln++)Pe?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Ln.__webglTexture,B,Rt+ln):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Ln.__webglTexture,B),Pn?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,tn.__webglTexture,it,De+ln):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,tn.__webglTexture,it),B!==0?I.blitFramebuffer(Dt,Ot,ft,xt,jt,me,ft,xt,I.COLOR_BUFFER_BIT,I.NEAREST):Pn?I.copyTexSubImage3D(Ie,it,jt,me,De+ln,Dt,Ot,ft,xt):I.copyTexSubImage2D(Ie,it,jt,me,Dt,Ot,ft,xt);yt.bindFramebuffer(I.READ_FRAMEBUFFER,null),yt.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else Pn?S.isDataTexture||S.isData3DTexture?I.texSubImage3D(Ie,it,jt,me,De,ft,xt,gt,xe,Pt,Te.data):O.isCompressedArrayTexture?I.compressedTexSubImage3D(Ie,it,jt,me,De,ft,xt,gt,xe,Te.data):I.texSubImage3D(Ie,it,jt,me,De,ft,xt,gt,xe,Pt,Te):S.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,it,jt,me,ft,xt,xe,Pt,Te.data):S.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,it,jt,me,Te.width,Te.height,xe,Te.data):I.texSubImage2D(I.TEXTURE_2D,it,jt,me,ft,xt,xe,Pt,Te);I.pixelStorei(I.UNPACK_ROW_LENGTH,oe),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,yn),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Hs),I.pixelStorei(I.UNPACK_SKIP_ROWS,bn),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Ir),it===0&&O.generateMipmaps&&I.generateMipmap(Ie),yt.unbindTexture()},this.initRenderTarget=function(S){bt.get(S).__webglFramebuffer===void 0&&Yt.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?Yt.setTextureCube(S,0):S.isData3DTexture?Yt.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?Yt.setTexture2DArray(S,0):Yt.setTexture2D(S,0),yt.unbindTexture()},this.resetState=function(){E=0,C=0,U=null,yt.reset(),ut.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Zn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=re._getDrawingBufferColorSpace(t),e.unpackColorSpace=re._getUnpackColorSpace()}};var td=new je;td.setAttribute("position",new ie(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));var ux="varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}",Li=class{constructor(t,e,i){this.m=new Le(Object.assign({vertexShader:ux,fragmentShader:t,uniforms:e,depthTest:!1,depthWrite:!1},i||{})),this.q=new he(td,this.m),this.q.frustumCulled=!1,this.s=new Jn,this.s.add(this.q),this.c=new Ts}draw(t,e){t.setRenderTarget(e||null),t.render(this.s,this.c)}};function ed(n=32){let t=(l=>()=>(l=Math.imul(l^l>>>15,2246822519)+1|0,(l>>>0)/4294967296))(7),e=l=>Array.from({length:l*l*l},()=>[t(),t(),t()]),i=[4,8,16].map(l=>[l,e(l)]),s=(l,c,u,[h,f])=>{l*=h,c*=h,u*=h;let d=Math.floor(l),g=Math.floor(c),x=Math.floor(u),m=9;for(let p=-1;p<2;p++)for(let v=-1;v<2;v++)for(let _=-1;_<2;_++){let y=f[((x+_+h)%h*h+(g+v+h)%h)*h+(d+p+h)%h],T=(d+p+y[0]-l)**2+(g+v+y[1]-c)**2+(x+_+y[2]-u)**2;T<m&&(m=T)}return 1-Math.min(1,Math.sqrt(m))},r=new Uint8Array(n*n*n*2),a=0;for(let l=0;l<n;l++)for(let c=0;c<n;c++)for(let u=0;u<n;u++){let h=s(u/n,c/n,l/n,i[0]),f=s(u/n,c/n,l/n,i[1]),d=n>=32?s(u/n,c/n,l/n,i[2]):f;r[a++]=255*Math.min(1,h*.62+f*.38),r[a++]=255*Math.min(1,f*.55+d*.45)}let o=new pr(r,n,n,n);return o.format=aa,o.type=zn,o.minFilter=o.magFilter=Ue,o.wrapS=o.wrapT=o.wrapR=cr,o.unpackAlignment=1,o.needsUpdate=!0,o}var fx=`attribute vec3 ip;attribute vec4 iq;attribute vec4 ic;attribute vec4 iv;varying vec2 vU;varying vec4 vC;varying vec2 vK;
void main(){vec4 v=viewMatrix*vec4(ip,1.);vec2 p=position.xy;vU=p;vC=ic;vK=vec2(iq.z,iq.w);vec3 d=mat3(viewMatrix)*iv.xyz;float s=iq.x;
 if(iq.z>.5&&iq.z<1.5){float l=length(d.xy);vec2 a=l>1e-4?d.xy/l:vec2(0.,1.);v.xy+=(a*p.y*(s+l*iv.w)+vec2(-a.y,a.x)*p.x*s);}
 else{float c=cos(iq.y),q=sin(iq.y);p=vec2(p.x*(iq.z>3.5?iv.w:1.),p.y);v.xy+=mat2(c,q,-q,c)*p*s;}
 v.z+=.25;gl_Position=projectionMatrix*v;}`,dx=`varying vec2 vU;varying vec4 vC;varying vec2 vK;uniform sampler2D uSm;
void main(){float r=length(vU),a=0.;float k=vK.x;vec3 c=vC.rgb;
 if(k<.5)a=smoothstep(1.,.0,r);// \u3084\u308F\u3089\u304B\u3044 \u4E38
 else if(k<1.5){a=pow(max(1.-abs(vU.x),0.),1.6)*smoothstep(1.,.2,abs(vU.y));c*=1.+1.5*smoothstep(.5,0.,abs(vU.x));}// \u706B\u82B1\u306E \u3059\u3058
 else if(k<2.5){vec2 q=abs(vU);a=smoothstep(.30,.24,pow(q.x,.62)*pow(q.y,.62)+max(q.x,q.y)*.20-.0);a=max(a,smoothstep(.5,0.,r)*.8);}// \u304D\u3089\u3081\u304D
 else if(k<3.5)a=smoothstep(1.,.93,r)*smoothstep(.70,.80,r);// \u8F2A
 else if(k<4.5)a=step(max(abs(vU.x),abs(vU.y)),.8);// \u7D19\u3075\u3076\u304D
 else if(k<5.5){a=smoothstep(1.,.9,length(vU*vec2(1.6,1.)+vec2(0.,0.)));c*=.8+.3*vU.x;}// \u82B1\u3073\u3089
 else{vec4 s=texture2D(uSm,(vU*.5+.5)*.5+vec2(floor(mod(vK.y,2.)),floor(vK.y/2.))*.5);a=s.r;c*=mix(.55,1.15,s.g);}// \u3051\u3080\u308A
 a*=vC.a;if(a<.004)discard;float ad=k<2.5&&k>.5||(k<.5&&vK.y>.5)?0.:1.;gl_FragColor=vec4(c*a,a*ad);}`,Ml=class{constructor(t=1400){this.max=t,this.L=[];let e=new es;e.setAttribute("position",new ie(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),e.setIndex([0,1,2,0,2,3]);let i=(s,r)=>{let a=new Bn(new Float32Array(t*r),r);return a.setUsage(br),e.setAttribute(s,a),a.array};this.p=i("ip",3),this.q=i("iq",4),this.c=i("ic",4),this.v=i("iv",4),this.g=e,this.m=new Le({vertexShader:fx,fragmentShader:dx,uniforms:{uSm:{value:px()}},transparent:!0,depthWrite:!1,blending:ns,blendSrc:di,blendDst:Ki,blendEquation:li}),this.mesh=new he(e,this.m),this.mesh.frustumCulled=!1,this.mesh.renderOrder=20}add(t){this.L.length>=this.max&&this.L.shift(),t.t=0,t.r=t.r??Math.random()*6.3,t.kk=t.kk??Math.random()*4|0,this.L.push(t)}update(t){let e=this.L,i=0;for(let c=0;c<e.length;c++){let u=e[c];if(u.t+=t,u.t<0){e[i++]=u;continue}if(u.t>=u.l)continue;let h=Math.exp(-(u.dr||0)*t);u.vx*=h,u.vy=u.vy*h-(u.g||0)*t,u.vz*=h,u.sw&&(u.vx+=Math.sin(u.t*u.sw+u.r)*t*1.2),u.x+=u.vx*t,u.y+=u.vy*t,u.z+=u.vz*t,u.y<.02&&u.b!=null&&(u.y=.02,u.vy=Math.abs(u.vy)*u.b,u.vx*=.6,u.vz*=.6),u.r+=(u.w||0)*t,e[i++]=u}e.length=i;let s=0,{p:r,q:a,c:o,v:l}=this;for(let c of e){if(c.t<0)continue;let u=c.t/c.l,h=s*4;r[s*3]=c.x,r[s*3+1]=c.y,r[s*3+2]=c.z,a[h]=c.s+((c.s1??c.s)-c.s)*(1-(1-u)*(1-u)),a[h+1]=c.r,a[h+2]=c.k||0,a[h+3]=c.k===6?c.kk:c.add?1:0;let f=(c.a??1)*Math.min(1,c.t/(c.fi||.001))*(c.f===0?1:Math.min(1,(1-u)*(c.fo||1.6)));o[h]=c.c[0],o[h+1]=c.c[1],o[h+2]=c.c[2],o[h+3]=f,l[h]=c.vx,l[h+1]=c.vy,l[h+2]=c.vz,l[h+3]=c.k===1?c.st||.03:c.k>=4?Math.max(.12,Math.abs(Math.cos(c.t*(c.fl||7)+c.kk))):0,s++}this.g.instanceCount=s;for(let c of["ip","iq","ic","iv"])this.g.attributes[c].needsUpdate=!0}};function px(){let t=new Uint8Array(262144),e=(r=>()=>(r=Math.imul(r^r>>>15,2246822519)+3|0,(r>>>0)/4294967296))(5),i=256/2;for(let r=0;r<4;r++){let a=Array.from({length:26},()=>{let o=e()*6.3,l=Math.sqrt(e())*.52;return[Math.cos(o)*l,Math.sin(o)*l,.16+e()*.24]});for(let o=0;o<i;o++)for(let l=0;l<i;l++){let c=l/i*2-1,u=o/i*2-1,h=0,f=0;for(let[g,x,m]of a){let p=c-g,v=u-x,_=1-(p*p+v*v)/(m*m);if(_>0){let y=Math.min(1,_*1.6);_>f*1&&(f=Math.max(f,Math.sqrt(_)*(.55+.45*(v*.7-p*.5)/m*1+.25))),h=1-(1-h)*(1-y*.75)}}let d=((r>>1)*i+o)*256+(r&1)*i+l;t[d*4]=255*Math.min(1,h),t[d*4+1]=255*Math.max(0,Math.min(1,f)),t[d*4+3]=255}}let s=new Ii(t,256,256);return s.minFilter=s.magFilter=Ue,s.needsUpdate=!0,s}var is=22;function mx(){let n=new hi(1,1,An);return n.compareFunction=Rs,n.needsUpdate=!0,n}var Bt={uSun:{value:new N(-.4,.8,.35).normalize()},uSunC:{value:new $t(1.05,1,.93)},uShC:{value:new $t(.62,.6,.8)},uRimC:{value:new $t(1,.95,.85)},uFire:{value:null},uFireOn:{value:0},uSh:{value:mx()},uShM:{value:new le},uShOn:{value:0},uPx:{value:1/720},uZb:{value:0},uT:{value:0}},pa=`uniform highp sampler2DShadow uSh;uniform mat4 uShM;uniform float uShOn;
float sunSh(vec3 w,float b){if(uShOn<.5)return 1.;vec4 p=uShM*vec4(w,1.);p.xyz=p.xyz*.5+.5;if(any(lessThan(p.xy,vec2(0.)))||any(greaterThan(p.xy,vec2(1.))))return 1.;p.z-=b;vec2 px=1./vec2(textureSize(uSh,0));float s=0.;for(int i=0;i<4;i++){vec2 o=(vec2(i&1,i>>1)-.5)*2.2;s+=texture(uSh,vec3(p.xy+o*px,p.z));}return s*.25;}`,Ar=`uniform sampler2D uFire;uniform float uFireOn;
vec3 fireAt(vec3 w){if(uFireOn<.5)return vec3(0.);vec2 u=(w.xz+vec2(9.5,8.5))/vec2(19.,17.);vec3 q=texture2D(uFire,u).rgb;return q*q*6.*exp(-max(w.y-.2,0.)*.9);}`,Sl=`attribute vec4 si,sw;
#ifdef STAT
mat4 skm(){return mat4(1.);}
#else
uniform mat4 uB[${is}];mat4 skm(){return uB[int(si.x)]*sw.x+uB[int(si.y)]*sw.y+uB[int(si.z)]*sw.z+uB[int(si.w)]*sw.w;}
#endif
`,xh=`uniform float uZb;vec4 zb(vec4 c,vec3 w){if(uZb>0.){vec4 q=projectionMatrix*viewMatrix*vec4(w+normalize(cameraPosition-w)*uZb,1.);c.z=q.z/q.w*c.w;}return c;}
`,nd=`${Sl}${xh}attribute vec4 cl;attribute vec4 xx;varying vec3 vN,vW,vC,vO;varying vec4 vX;varying vec3 vV;
void main(){mat4 m=skm();vec4 p=m*vec4(position,1.);vN=normalize(mat3(m)*normal);vec4 w=modelMatrix*p;vN=normalize(mat3(modelMatrix)*vN);vW=w.xyz;vC=cl.rgb;vX=vec4(xx.x,xx.y,(xx.z-128.)/127.,xx.w/255.);vO=position;vV=cameraPosition-w.xyz;gl_Position=zb(projectionMatrix*viewMatrix*w,w.xyz);}`,id=`precision highp float;varying vec3 vN,vW,vC,vO;varying vec4 vX;varying vec3 vV;uniform vec3 uSun,uSunC,uShC,uRimC;uniform float uT,uFlash,uGhost;uniform vec3 uFlashC;uniform vec3 uHead,uUp;layout(location=1) out highp vec4 oV;
${pa}
${Ar}
vec3 lin(vec3 c){return c*c*(c*.305306+.682171)+c*.012523;}
void main(){if(uGhost>0.){vec2 g=mod(gl_FragCoord.xy,2.);if(mod(g.x+g.y,2.)<1.&&uGhost>.3)discard;}
 vec3 n=normalize(vN),v=normalize(vV);vec3 c=lin(vC);int m=int(vX.x+.5);
 float nl=dot(n,uSun);float sh=sunSh(vW+n*.03,.0012);
 float soft=m==0?.10:.055;float k=smoothstep(-soft,soft,nl-.06+vX.z);k=min(k,mix(1.,smoothstep(.25,.75,sh),.85));
 vec3 tint=m==0?vec3(1.02,.74,.72):(m==1?vec3(.72,.62,.80):uShC);
 vec3 dk=c*tint;dk=mix(dk,dk*dk*1.25,.18);
 vec3 o=mix(dk,c*uSunC,k);
 // \u4E0B\u304B\u3089\u306E \u7167\u308A\u8FD4\u3057
 o+=c*vec3(.10,.12,.06)*max(-n.y,0.)*(1.-k);
 if(m==1){// \u9AEA\u306E \u3064\u3084\uFF08\u8F2A\uFF09
  vec3 h=normalize(vO-uHead);float y=dot(n,normalize(uUp+v*.55));float r=smoothstep(.80,.86,y)*(1.-smoothstep(.90,.95,y));r*=.55+.45*sin(atan(h.x,h.z)*26.);r=smoothstep(.25,.6,r);o+=(c*.55+.10)*r*k*.75;}
 if(m==3||vX.w>.01){vec3 hh=normalize(uSun+v);float s=pow(max(dot(n,hh),0.),m==3?48.:18.);s=m==3?smoothstep(.35,.5,s):smoothstep(.45,.75,s)*.6;o+=vec3(1.,.97,.9)*s*vX.w*mix(.35,1.,k);
  if(m==3){float e=n.y*.5+.5;o=mix(o,o*mix(vec3(.75,.78,.95),vec3(1.25,1.22,1.12),smoothstep(.35,.62,e)),.6*min(1.,vX.w+.3));}}
 if(m==5)o=c*(1.5+.2*sin(uT*3.));
 // \u3075\u3061\u306E\u5149
 float fr=1.-max(dot(n,v),0.);float rim=smoothstep(.62,.74,fr)*smoothstep(-.35,.35,dot(n,normalize(uSun*vec3(1.,.25,1.)+vec3(0.,.35,0.))));o+=uRimC*(c*.55+.10)*rim*(m==0?.28:.62);
 vec3 f=fireAt(vW);o+=c*f*.55*(.45+.55*max(0.,n.y*.6+.4));
 o=mix(o,uFlashC,uFlash);
 gl_FragColor=vec4(o,1.);oV=vec4(0.);
#include <colorspace_fragment>
}`,sd=`${Sl}${xh}attribute vec4 cl;attribute vec4 xx;varying vec3 vC;varying vec3 vW;uniform float uPx,uLw;
void main(){mat4 m=skm();vec4 p=m*vec4(position,1.);vec3 n=normalize(mat3(m)*normal);vec4 w=modelMatrix*p;n=normalize(mat3(modelMatrix)*n);vW=w.xyz;vec4 c=zb(projectionMatrix*viewMatrix*w,w.xyz);vec3 vn=mat3(viewMatrix)*n;vec2 d=normalize(vec2(projectionMatrix[0][0]*vn.x,projectionMatrix[1][1]*vn.y)+1e-5);float a=projectionMatrix[1][1]/projectionMatrix[0][0];float L=clamp(length(vn.xy)*1.6,0.,1.);c.xy+=vec2(d.x/a*0.+normalize(vn.xy+1e-5).x/a,normalize(vn.xy+1e-5).y)*uPx*2.*uLw*(xx.y/100.)*L*c.w;c.z+=.0002*c.w;vC=cl.rgb;if(xx.y<1.)c=vec4(2.,2.,2.,0.);gl_Position=c;}`,rd=`precision highp float;varying vec3 vC,vW;uniform float uFlash,uGhost;uniform vec3 uFlashC;layout(location=1) out highp vec4 oV;
${Ar}
void main(){if(uGhost>0.){vec2 g=mod(gl_FragCoord.xy,2.);if(mod(g.x+g.y,2.)<1.&&uGhost>.3)discard;}vec3 c=vC*vC;float l=max(c.r,max(c.g,c.b));c=mix(vec3(.030,.012,.020),c*.16,.6);vec3 o=c;o+=c*fireAt(vW);gl_FragColor=vec4(mix(o,uFlashC*.6,uFlash*.7),1.);oV=vec4(0.);
#include <colorspace_fragment>
}`,gx=`${Sl}${xh}varying vec2 vU;varying vec3 vN,vW,vV;void main(){mat4 m=uB[3];vec4 p=m*vec4(position,1.);vN=normalize(mat3(modelMatrix)*mat3(m)*normal);vec4 w=modelMatrix*p;vW=w.xyz;vV=cameraPosition-w.xyz;vU=uv;gl_Position=zb(projectionMatrix*viewMatrix*w,w.xyz);gl_Position.z-=.0006*gl_Position.w;}`,vx=`precision highp float;varying vec2 vU;varying vec3 vN,vW,vV;uniform sampler2D uF;uniform vec3 uSun,uSunC;uniform float uFlash,uGhost;uniform vec3 uFlashC;layout(location=1) out highp vec4 oV;
${pa}
${Ar}
void main(){if(uGhost>0.){vec2 g=mod(gl_FragCoord.xy,2.);if(mod(g.x+g.y,2.)<1.&&uGhost>.3)discard;}vec4 t=texture2D(uF,vU);if(t.a<.01)discard;vec3 n=normalize(vN);float k=smoothstep(-.1,.1,dot(n,uSun)-.06)*mix(1.,smoothstep(.25,.75,sunSh(vW+n*.03,.0012)),.85);vec3 c=t.rgb;c=c*c*(c*.305306+.682171)+c*.012523;vec3 o=c*mix(vec3(.86,.80,.90),uSunC,k);o+=c*fireAt(vW)*.4;gl_FragColor=vec4(mix(o,uFlashC,uFlash),t.a);oV=vec4(0.);
#include <colorspace_fragment>
}`;function da(n,t,e,i){return new Le(Object.assign({vertexShader:n,fragmentShader:t.replace("layout(location=1) out highp vec4 oV;","").replace(/oV=vec4\([^)]*\);/g,""),uniforms:e},i))}var xx=`${Sl}void main(){gl_Position=projectionMatrix*viewMatrix*(modelMatrix*(skm()*vec4(position,1.)));}`,_x="void main(){gl_FragColor=vec4(1.);}";function wl(n,t){return new Le({vertexShader:xx,fragmentShader:_x,uniforms:n,defines:t||{},side:vn,colorWrite:!1})}function ad(){let n={uB:{value:Array.from({length:is},()=>new le)},uFlash:{value:0},uFlashC:{value:new $t(1,1,1)},uGhost:{value:0},uHead:{value:new N(0,.775,0)},uUp:{value:new N(0,1,0)},uLw:{value:1.35},uZb:{value:0},uF:{value:null}},t=Object.assign({},Bt,n);return{u:t,body:da(nd,id,t,{}),line:da(sd,rd,t,{side:We}),face:da(gx,vx,t,{transparent:!0,depthWrite:!1,premultipliedAlpha:!1})}}function Tl(n){let t=new je;return t.setAttribute("position",new ie(n.p.a,3)),t.setAttribute("normal",new ie(n.n.a,3,!0)),t.setAttribute("cl",new ie(n.c.a,3,!0)),t.setAttribute("si",new ie(n.i.a,4)),t.setAttribute("sw",new ie(n.w.a,4,!0)),t.setAttribute("xx",new ie(n.x.a,4)),t.setIndex(new ie(n.f.a,1)),t}function od(n){let t=new je;return t.setAttribute("position",new ie(n.p.a,3)),t.setAttribute("normal",new ie(n.n.a,3,!0)),t.setAttribute("uv",new ie(n.u.a,2)),t.setIndex(new ie(n.f.a,1)),t}function ld(){let n={uFlash:{value:0},uFlashC:{value:new $t(1,1,1)},uGhost:{value:0},uHead:{value:new N},uUp:{value:new N(0,1,0)},uLw:{value:1.35}},t=Object.assign({},Bt,n),e={STAT:1};return{u:t,body:da(nd,id,t,{defines:e}),line:da(sd,rd,t,{side:We,defines:e})}}var _h="#3b2430",yh=Math.PI,yx=[{iris:["#5a2f12","#a8621f","#ffc56a"],tilt:-.05,w:1,h:1,brow:"#6a3f28",lash:0},{iris:["#7a1f4a","#d9447c","#ffb4cc"],tilt:.06,w:1.04,h:1.04,brow:"#d9708f",lash:2},{iris:["#1f4a35","#3f9a5a","#c8f08a"],tilt:-.1,w:1.02,h:.93,brow:"#2f3a4d",lash:0,sleepy:.14},{iris:["#1c2f6a","#3a74d0","#9fe0ff"],tilt:.1,w:.98,h:.94,brow:"#7f9cc4",lash:0,sleepy:.06},{iris:["#3c2a6e","#7a5ad0","#d6b8ff"],tilt:-.04,w:1.05,h:1.03,brow:"#5a4a86",lash:1},{iris:["#5a3a0a","#c98a12","#ffe58a"],tilt:.13,w:1.02,h:.95,brow:"#c9702a",lash:2},{iris:["#5e1410","#d23a22","#ffae5a"],tilt:.11,w:.99,h:.94,brow:"#2a2030",lash:0,bw:1.5},{iris:["#0f4a56","#1fa0a0","#a6fbe0"],tilt:-.02,w:1.08,h:1.06,brow:"#c79a3a",lash:0}],El={n:{o:1,by:0,ba:0,m:"smile"},blink:{o:0,by:0,ba:0,m:"smile"},happy:{e:"arc",by:8,ba:-.05,m:"open"},grin:{o:1,by:6,ba:.05,m:"grin"},angry:{o:.86,by:-9,ba:.3,m:"grit"},focus:{o:.88,by:-6,ba:.2,m:"line"},shock:{o:1.12,by:15,ba:-.1,m:"o",p:.62},sad:{o:.8,by:4,ba:-.3,m:"frown",tear:1},ko:{e:"x",by:2,ba:-.2,m:"wave"},wow:{o:1.1,by:13,ba:-.05,m:"open",star:1},smug:{o:.66,lo:.1,by:5,ba:.1,m:"smirk"},cry:{e:"arcd",by:4,ba:-.32,m:"cry",tear:2},wink:{o:1,wink:1,by:7,ba:0,m:"open"}},Qb=Object.keys(El);function cd(n,t,e,i=512){let s=yx[t],r=El[e];n.save(),n.clearRect(0,0,i,i),n.scale(i/512,i/512),n.lineCap="round",n.lineJoin="round";for(let a of[-1,1]){let o=n.createRadialGradient(256+a*138,374,2,256+a*138,374,40);if(o.addColorStop(0,"rgba(255,120,120,.42)"),o.addColorStop(1,"rgba(255,120,120,0)"),n.fillStyle=o,n.fillRect(256+a*138-44,330,88,88),r.m==="open"||r.star||r.m==="grin"){n.strokeStyle="rgba(226,90,90,.55)",n.lineWidth=3;for(let l of[-9,3])n.beginPath(),n.moveTo(256+a*138+l+5,366),n.lineTo(256+a*138+l-2,379),n.stroke()}}for(let a of[-1,1])bx(n,s,r,a);if(n.fillStyle="rgba(214,120,96,.75)",n.beginPath(),n.ellipse(258,366,4.2,2.6,.2,0,7),n.fill(),Sx(n,r.m,256,408),r.tear)for(let a of r.tear>1?[-1,1]:[1]){n.fillStyle="rgba(150,215,255,.92)",n.strokeStyle="#5a9ad0",n.lineWidth=2.5,n.beginPath();let o=256+a*146,l=r.tear>1?392:378;n.moveTo(o,l-22),n.bezierCurveTo(o+15,l,o+11,l+17,o,l+17),n.bezierCurveTo(o-11,l+17,o-15,l,o,l-22),n.fill(),n.stroke(),n.fillStyle="#fff",n.beginPath(),n.ellipse(o-4,l+5,2.6,4.4,.3,0,7),n.fill()}n.restore()}function bx(n,t,e,i){n.save(),n.translate(256+i*103,312);let s=i;n.scale(s,1),n.rotate(-t.tilt);let r=56*t.w,a=70*t.h,o=-a-24-e.by;n.save(),n.translate(2,o),n.rotate(-e.ba+t.tilt*.4),n.fillStyle=t.brow;let l=(t.bw||1)*6.5;if(n.beginPath(),n.moveTo(-34,5),n.bezierCurveTo(-14,-9-l*.4,14,-13-l*.4,40,2),n.bezierCurveTo(16,-7+l*.6,-10,-3+l*.8,-33,5+l),n.closePath(),n.fill(),n.restore(),e.e||e.wink&&i>0){let y=e.e||"arc";n.strokeStyle=_h,n.lineWidth=11,y==="arc"?(Fs(n,[[-r*.92,16],[-r*.45,-22],[r*.35,-24],[r*1,14]],11),t.lash&&Fs(n,[[r*.92,8],[r*1.16,-2],[r*1.26,-8]],7)):y==="arcd"?Fs(n,[[-r*.92,-6],[-r*.4,26],[r*.4,28],[r*1,-2]],11):(n.lineWidth=10,n.beginPath(),n.moveTo(-34,-30),n.lineTo(20,2),n.lineTo(-34,32),n.stroke()),n.restore();return}let c=Math.max(0,e.o-(t.sleepy||0)*(e.o>.9&&e.o<=1?1:.3));if(c<.08){Fs(n,[[-r*.95,20],[-r*.35,38],[r*.4,38],[r*1.04,16]],11),t.lash&&Fs(n,[[r*.9,22],[r*1.18,22],[r*1.3,14]],7),n.restore();return}let u=-a*(c*1.72-.72),h=a*(1-(e.lo||0)*2),f=Mx(6,14,1-c),d=()=>{n.beginPath(),n.moveTo(-r*.86,f+4),n.bezierCurveTo(-r*.8,u*.72,-r*.38,u,r*.05,u),n.bezierCurveTo(r*.62,u,r*.98,u*.55,r*.98,f),n.bezierCurveTo(r*.95,h*.62,r*.52,h*.99,r*.04,h),n.bezierCurveTo(-r*.48,h*.99,-r*.84,h*.58,-r*.86,f+4),n.closePath()};n.save(),d(),n.clip(),n.fillStyle="#fffdfd",n.fillRect(-90,-110,180,220);let g=e.p||1,x=-4,m=2,p=r*.76*(g<1?.8:1),v=a*.92*(g<1?.8:1),_=n.createLinearGradient(0,m-v,0,m+v);if(_.addColorStop(0,t.iris[0]),_.addColorStop(.42,t.iris[1]),_.addColorStop(1,t.iris[2]),n.fillStyle=_,n.beginPath(),n.ellipse(x,m,p,v,0,0,7),n.fill(),n.strokeStyle=t.iris[0],n.lineWidth=6,n.beginPath(),n.ellipse(x,m,p-2,v-2,0,0,7),n.stroke(),n.save(),n.beginPath(),n.ellipse(x,m,p-7,v-7,0,0,7),n.clip(),n.globalAlpha=.55,n.fillStyle="#fff",n.beginPath(),n.ellipse(x,m+v*.92,p*.72,v*.36,0,0,7),n.fill(),n.globalAlpha=1,n.fillStyle="#22121c",n.beginPath(),n.ellipse(x,m-2,p*.42*(g<1?.7:1),v*.46*(g<1?.6:1),0,0,7),n.fill(),n.fillStyle=t.iris[1],n.globalAlpha=.8,n.beginPath(),n.ellipse(x,m+v*.2,p*.2,v*.12,0,0,7),n.fill(),n.globalAlpha=1,n.restore(),_=n.createLinearGradient(0,u,0,u+a*.62),_.addColorStop(0,"rgba(52,28,66,.62)"),_.addColorStop(1,"rgba(52,28,66,0)"),n.fillStyle=_,n.fillRect(-90,-110,180,220),n.fillStyle="#fff",e.star)for(let[y,T,E]of[[-s*14,-20,23],[s*17,24,12]]){n.beginPath();for(let C=0;C<8;C++){let U=C/8*yh*2-yh/2,w=C%2?E*.36:E;n.lineTo(y+Math.cos(U)*w,T+Math.sin(U)*w)}n.fill()}else n.beginPath(),n.ellipse(-s*15,-a*.36,14,18.5,s*.35,0,7),n.fill(),n.beginPath(),n.ellipse(s*15,a*.4,7.5,9,0,0,7),n.fill();n.restore(),n.fillStyle=_h,n.beginPath(),n.moveTo(-r*.96,f+10),n.bezierCurveTo(-r*.9,u*.8,-r*.42,u-7,r*.05,u-7),n.bezierCurveTo(r*.66,u-7,r*1.05,u*.6,r*1.1,f+2),n.bezierCurveTo(r*.98,u*.42,r*.6,u+8,r*.05,u+7),n.bezierCurveTo(-r*.4,u+7,-r*.78,u*.62,-r*.96,f+10),n.closePath(),n.fill(),Fs(n,[[r*.94,u*.42],[r*1.12,u*.3+2],[r*1.24,u*.32-3]],t.lash?10:8),t.lash>1&&Fs(n,[[r*.8,u*.7],[r*1.02,u*.62-4],[r*1.12,u*.7-6]],8),n.strokeStyle="rgba(120,62,60,.75)",n.lineWidth=3,n.beginPath(),n.moveTo(-r*.42,u-17),n.quadraticCurveTo(r*.18,u-25,r*.74,u*.8-10),n.stroke(),n.strokeStyle="rgba(92,48,56,.85)",n.lineWidth=3.6,n.beginPath(),n.moveTo(r*.8,h*.58),n.quadraticCurveTo(r*.5,h*.98,r*0,h+1),n.stroke(),n.restore()}var Mx=(n,t,e)=>n+(t-n)*e;function Fs(n,t,e){let s=[],r=l=>{if(t.length===3){let h=1-l;return[h*h*t[0][0]+2*h*l*t[1][0]+l*l*t[2][0],h*h*t[0][1]+2*h*l*t[1][1]+l*l*t[2][1]]}let c=1-l,u=[c*c*c,3*c*c*l,3*c*l*l,l*l*l];return[0,1].map(h=>u.reduce((f,d,g)=>f+d*t[g][h],0))};for(let l=0;l<=22;l++)s.push(r(l/22));let a=[],o=[];for(let l=0;l<=22;l++){let c=s[Math.max(0,l-1)],u=s[Math.min(22,l+1)],h=u[0]-c[0],f=u[1]-c[1],d=Math.hypot(h,f)||1,g=l/22,x=t.length===3?(1-g)*.5+.04:Math.pow(Math.sin(yh*Math.min(1,.1+g*.86)),.55)*.5;a.push([s[l][0]-f/d*e*x,s[l][1]+h/d*e*x]),o.unshift([s[l][0]+f/d*e*x,s[l][1]-h/d*e*x])}n.fillStyle=_h,n.beginPath(),[...a,...o].forEach((l,c)=>c?n.lineTo(l[0],l[1]):n.moveTo(l[0],l[1])),n.closePath(),n.fill()}function Sx(n,t,e,i){n.save(),n.translate(e,i),n.scale(1.28,1.28),n.strokeStyle="#7a2f34",n.lineWidth=5;let s="#a8323c",r="#ff8f8f";t==="smile"?(n.beginPath(),n.moveTo(-19,-3),n.quadraticCurveTo(0,12,19,-3),n.stroke()):t==="open"?((o,l,c)=>{n.beginPath(),n.moveTo(-o,-l*.35),n.quadraticCurveTo(0,-l*.35+c,o,-l*.35),n.bezierCurveTo(o*.92,l*.75,-o*.92,l*.75,-o,-l*.35),n.closePath(),n.fillStyle=s,n.fill(),n.save(),n.clip(),n.fillStyle=r,n.beginPath(),n.ellipse(0,l*.62,o*.62,l*.42,0,0,7),n.fill(),n.fillStyle="#fff",n.beginPath(),n.ellipse(0,-l*.4+c*.5,o*.72,l*.2,0,0,7),n.fill(),n.restore(),n.lineWidth=4.5,n.stroke()})(27,38,5):t==="grin"?(n.beginPath(),n.moveTo(-32,-8),n.quadraticCurveTo(0,2,32,-8),n.quadraticCurveTo(22,20,0,20),n.quadraticCurveTo(-22,20,-32,-8),n.closePath(),n.fillStyle="#fff",n.fill(),n.lineWidth=4.5,n.stroke()):t==="grit"?(n.beginPath(),n.moveTo(-23,8),n.quadraticCurveTo(0,-11,23,8),n.quadraticCurveTo(0,15,-23,8),n.closePath(),n.fillStyle="#fff",n.fill(),n.lineWidth=4.5,n.stroke()):t==="line"?(n.beginPath(),n.moveTo(-14,1),n.quadraticCurveTo(0,-3,14,1),n.stroke()):t==="o"?(n.beginPath(),n.ellipse(0,4,11,15,0,0,7),n.fillStyle=s,n.fill(),n.lineWidth=4.5,n.stroke()):t==="frown"?(n.beginPath(),n.moveTo(-17,7),n.quadraticCurveTo(0,-8,17,7),n.stroke()):t==="wave"?(n.beginPath(),n.moveTo(-26,3),n.bezierCurveTo(-16,-9,-10,12,0,3),n.bezierCurveTo(10,-8,16,12,26,2),n.stroke()):t==="smirk"?(n.beginPath(),n.moveTo(-17,4),n.quadraticCurveTo(6,9,21,-8),n.stroke()):t==="cry"&&(n.beginPath(),n.moveTo(-25,15),n.bezierCurveTo(-23,-19,23,-19,25,15),n.quadraticCurveTo(0,5,-25,15),n.closePath(),n.fillStyle=s,n.fill(),n.lineWidth=4.5,n.stroke()),n.restore()}var Gn={root:0,hips:1,chest:2,head:3,uaL:4,laL:5,haL:6,uaR:7,laR:8,haR:9,thL:10,shL:11,ftL:12,thR:13,shR:14,ftR:15,a1:16,a2:17,b1:18,b2:19,t1:20,t2:21},ae=Math.sin,Al=Math.cos,wx=Math.PI,Rl=(n,t,e)=>n<t?t:n>e?e:n,ma=(n,t,e)=>(e=Rl((e-n)/(t-n),0,1),e*e*(3-2*e)),ss=(n,t,e)=>n+(t-n)*e,Hn=(n,t)=>{if(n<=t[0][0])return t[0][1];for(let e=1;e<t.length;e++)if(n<t[e][0]){let i=(n-t[e-1][0])/(t[e][0]-t[e-1][0]);return ss(t[e-1][1],t[e][1],i*i*(3-2*i))}return t[t.length-1][1]},Cl={},bh={},hd=(n,t)=>{let e=n+t;if(!bh[e]){let i=document.createElement("canvas");i.width=i.height=hd.S||512,cd(i.getContext("2d"),n,t,i.width);let s=new Qr(i);s.colorSpace=Cn,s.anisotropy=8,s.generateMipmaps=!0,s.minFilter=kn,bh[e]=s}return bh[e]};var Ns=class{constructor(t,e,i){let s=t._.names[e]+(i?"_l":"");this.who=e,this.g=new mn,this.m=ad();let r=Cl[s]||(Cl[s]=Tl(t[s]));r.boundingSphere=new ci(new N(0,.6,0),1.6),this.body=new he(r,this.m.body),this.line=new he(r,this.m.line);let a=Cl.face||(Cl.face=od(t.face));a.boundingSphere=r.boundingSphere,this.face=new he(a,this.m.face),this.face.renderOrder=2,this.sh=new he(r,wl({uB:this.m.u.uB})),this.sh.layers.set(1),this.g.add(this.body,this.line,this.face,this.sh);for(let o of this.g.children)o.frustumCulled=!1;this.pos=t._.pos,this.par=t._.par,this.R=Array.from({length:is},()=>[0,0,0]),this.r=Array.from({length:is},()=>[0,0,0]),this.v=Array.from({length:is},()=>[0,0,0]),this.off=[0,0,0],this.o=[0,0,0],this.sc=1,this.sq=0,this.W=Array.from({length:is},()=>new le),this.t=Math.random()*9,this.bl=2,this.act=null,this.ex="n",this.exT=0,this.run=0,this.ph=0,this.sway=[0,0],this.lp=null,this.yaw=0,this.carry=0,this.mode="idle",this.setFace("n")}free(){this.m.body.dispose(),this.m.line.dispose(),this.m.face.dispose(),this.sh.material.dispose(),this.g.removeFromParent()}setFace(t){t!==this.fk&&(this.fk=t,this.m.u.uF.value=hd(this.who,t))}play(t,e){this.act={n:t,t:0,d:e||Ex[t]}}expr(t,e){this.ex=t,this.exT=e||0}update(t,e={}){this.t+=t;let i=this.R,s=this.t;for(let D of i)D[0]=D[1]=D[2]=0;let r=0,a=0,o=0,l=0,c=(D,k,W,Y)=>{i[Gn[D]][0]+=k,i[Gn[D]][1]+=W,i[Gn[D]][2]+=Y},u=e.speed||0;this.run+=(u-this.run)*Math.min(1,t*14);let h=this.run;this.ph+=t*(e.cad||13)*(.35+.65*u);let f=this.ph,d=1-h,g=ae(s*2.3);if(c("chest",.02*g*d,0,0),c("head",-.02*g*d+.03*ae(s*1.1)*d,.05*ae(s*.7)*d,.03*ae(s*.9)*d),c("uaL",0,0,(-.42+.03*g)*d),c("uaR",0,0,(.42-.03*g)*d),c("laL",-.25*d,0,-.1*d),c("laR",-.25*d,0,.1*d),a+=-.004*d+.004*g*d,h>.01){let D=ae(f),k=Al(f);c("thL",-.95*D*h-.15*h,0,0),c("thR",.95*D*h-.15*h,0,0),c("shL",(.55+.75*Math.max(0,k))*h,0,0),c("shR",(.55+.75*Math.max(0,-k))*h,0,0),c("ftL",(-.2+.3*D)*h,0,0),c("ftR",(-.2-.3*D)*h,0,0),c("hips",.1*h,.2*D*h,.05*k*h),c("chest",.14*h,-.38*D*h,0),c("head",-.16*h+.05*ae(f*2)*h,.18*D*h,.03*k*h),c("uaL",1.05*D*h,0,-.3*h),c("uaR",-1.05*D*h,0,.3*h),c("laL",-1.15*h,0,-.25*h),c("laR",-1.15*h,0,.25*h),a+=(.05*Math.abs(Al(f))-.012)*h,l+=.05*ae(f*2+.6)*h}if(this.carry+=((e.carry?1:0)-this.carry)*Math.min(1,t*16),this.carry>.01){let D=this.carry;for(let k of["L","R"]){let W=k==="L"?1:-1;i[Gn["ua"+k]]=[ss(i[Gn["ua"+k]][0],-.25,D),ss(i[Gn["ua"+k]][1],0,D),ss(i[Gn["ua"+k]][2],1.95*W,D)],i[Gn["la"+k]]=[ss(i[Gn["la"+k]][0],0,D),0,ss(i[Gn["la"+k]][2],.55*W,D)]}c("head",-.12*D,0,0)}if(e.slide){let D=e.slide;c("uaL",0,0,1.2*D+.3*ae(s*14)*D),c("uaR",0,0,-1.2*D+.3*ae(s*14)*D),c("hips",-.18*D,0,.08*ae(s*11)*D),c("thL",-.25*D,0,.18*D),c("thR",.2*D,0,-.18*D)}let x=this.act,m=0;if(x){x.t+=t;let D=x.t,k=x.d,W=ud[x.n];if(W){let Y=W(D,c,i,this);r+=Y&&Y.x||0,a+=Y&&Y.y||0,o+=Y&&Y.z||0,l+=Y&&Y.s||0,m=1}D>=k&&(this.act=null)}let p=m?26:18;for(let D=0;D<16;D++)for(let k=0;k<3;k++)this.r[D][k]+=(i[D][k]-this.r[D][k])*Math.min(1,t*p);let v=Math.min(1,t*24);this.o[0]+=(r-this.o[0])*v,this.o[1]+=(a-this.o[1])*v,this.o[2]+=(o-this.o[2])*v,this.sq+=(l-this.sq)*v;let _=this.g.position,y=this.lp?(_.x-this.lp[0])/Math.max(t,.001):0,T=this.lp?(_.z-this.lp[2])/Math.max(t,.001):0,E=this.lp?(this.o[1]-this.lp[1])/Math.max(t,.001):0;this.lp=[_.x,this.o[1],_.z];let C=this.g.rotation.y,U=Rl(y*ae(C)+T*Al(C),-6,6),w=Rl(y*Al(C)-T*ae(C),-6,6),M=[[16,-U*.05-E*.35,w*.03,.05*ae(s*2.1)],[17,-U*.09-E*.5,0,.07*ae(s*2.1-.6)],[18,-U*.05-E*.35,w*.03,-.05*ae(s*2+.3)],[19,-U*.09-E*.5,0,-.07*ae(s*2-.4)],[20,U*.09+E*.3,.16*ae(s*2.6)+.35*ae(f)*h,0],[21,U*.13+E*.4,.22*ae(s*2.6-.9)+.45*ae(f-.8)*h,0]];for(let[D,k,W,Y]of M){let X=[k,W,Y];for(let Q=0;Q<3;Q++)this.v[D][Q]+=((X[Q]-this.r[D][Q])*190-this.v[D][Q]*13)*Math.min(t,.02),this.r[D][Q]=Rl(this.r[D][Q]+this.v[D][Q]*Math.min(t,.02),-1.3,1.3)}this.solve(),this.exT>0&&(this.exT-=t,this.exT<=0&&(this.ex="n")),this.bl-=t;let P=this.ex;this.bl<.11&&!El[P].e&&(P==="n"||P==="focus"||P==="smug"||P==="grin")&&(P="blink"),this.bl<=0&&(this.bl=1.6+Math.random()*3.4),this.setFace(P)}solve(){let t=new Nn,e=new gn,i=new N,s=new N;for(let r=0;r<is;r++){let a=this.par[r],o=this.pos[r],l=this.r[r];if(t.set(l[0],l[1],l[2],"YXZ"),e.setFromEuler(t),a<0)s.set(this.o[0],this.o[1],this.o[2]),i.set(1-this.sq*.5,1+this.sq,1-this.sq*.5);else{let c=this.pos[a];s.set(o[0]-c[0],o[1]-c[1],o[2]-c[2]),i.set(1,1,1)}Mh.compose(s,e,i),a<0?this.W[r].copy(Mh):this.W[r].multiplyMatrices(this.W[a],Mh),this.m.u.uB.value[r].copy(this.W[r]).multiply(Tx.makeTranslation(-o[0],-o[1],-o[2]))}this.m.u.uUp.value.set(0,1,0).transformDirection(this.W[3])}bone(t,e){return e.setFromMatrixPosition(this.W[Gn[t]]).applyMatrix4(this.g.matrixWorld)}},Mh=new le,Tx=new le,Ex={place:.3,kick:.34,lift:.24,throw:.36,item:.62,win:99,win2:99,lose:99,die:99,hit:.3,cheer:1.4,taunt:1.4,land:.22,drop:.5},Re=(n,t,e,i,s)=>{n[Gn[t]]=[e,i,s]},ud={place(n,t,e){let i=Hn(n,[[0,0],[.06,1],[.15,1],[.3,0]]);return Re(e,"uaL",-1*i,0,-.75*i),Re(e,"uaR",-1*i,0,.75*i),Re(e,"laL",-.25*i,0,-.25*i),Re(e,"laR",-.25*i,0,.25*i),t("hips",.42*i,0,0),t("chest",.3*i,0,0),t("head",-.35*i,0,0),t("thL",-.7*i,0,.1*i),t("thR",-.7*i,0,-.1*i),t("shL",.75*i,0,0),t("shR",.75*i,0,0),{y:-.06*i,s:-.1*Hn(n,[[.08,0],[.14,1],[.28,0]])}},kick(n,t,e){let i=Hn(n,[[0,0],[.05,-1],[.12,1.25],[.2,1.1],[.34,0]]),s=Hn(n,[[0,0],[.06,1],[.24,1],[.34,0]]);return t("thR",-1.35*i,0,0),t("shR",i<0?1.1:.05,0,0),t("hips",-.22*i,.35*i,0),t("uaL",-.9*i,0,.6*s),t("uaR",.8*i,0,-.6*s),t("head",.12*i,0,0),{y:.03*s,s:.06*i}},lift(n,t,e){let i=Hn(n,[[0,1],[.12,.6],[.24,0]]);return t("hips",.55*i,0,0),t("head",-.3*i,0,0),t("thL",-.7*i,0,0),t("thR",-.7*i,0,0),t("shL",.8*i,0,0),t("shR",.8*i,0,0),{y:-.07*i,s:.1*Hn(n,[[.08,0],[.16,1],[.24,0]])}},throw(n,t,e){let i=Hn(n,[[0,-.6],[.05,-1],[.13,1],[.36,0]]),s=Hn(n,[[0,1],[.2,1],[.36,0]]);for(let r of["L","R"]){let a=r==="L"?1:-1;Re(e,"ua"+r,ss(-3,-1.15,(i+1)/2)*s,0,-.45*a*s),Re(e,"la"+r,ss(-.7,0,(i+1)/2)*s,0,0)}return t("hips",.34*i,0,0),t("chest",.34*i,0,0),t("head",-.25*i,0,0),t("thL",-.7*Math.max(0,i),0,0),t("shL",.5*Math.max(0,i),0,0),t("thR",.6*Math.max(0,i),0,0),{y:.04*s,z:.06*i,s:.07*i}},item(n,t,e){let i=Hn(n,[[0,0],[.07,-.25],[.24,1],[.42,0],[.5,-.15],[.62,0]]),s=Hn(n,[[0,0],[.1,1],[.46,1],[.62,0]]);return Re(e,"uaR",-.3*s,0,-2.45*s+.42*(1-s)),Re(e,"laR",0,0,-.35*s),Re(e,"uaL",0,0,-.2*s),Re(e,"laL",-1.5*s,0,0),t("head",-.22*s,-.2*s,.1*s),t("thL",-.8*Math.max(0,i),0,0),t("shL",1.3*Math.max(0,i),0,0),t("thR",.2*Math.max(0,i),0,0),{y:.24*Math.max(0,i),s:.12*i}},win(n,t,e){let i=n*7.2,s=Math.max(0,ae(i)),r=ae(i)<-.55?1:0,a=ae(n*14);return Re(e,"uaL",-.15,0,2.3+.18*a),Re(e,"uaR",-.15,0,-2.3-.18*a),Re(e,"laL",0,0,.25),Re(e,"laR",0,0,-.25),t("head",-.16,.14*ae(i*.5),.1*ae(i*.5)),t("thL",-.55*s,0,.18*s),t("thR",-.55*s,0,-.18*s),t("shL",1*s,0,0),t("shR",1*s,0,0),{y:.2*s,s:.1*ae(i)-.04}},win2(n,t,e){let i=ma(0,.25,n),s=ae(n*3.2);return Re(e,"uaR",-.2*i,0,-2.5*i),Re(e,"laR",0,0,-.25*i),Re(e,"uaL",.35*i,0,.35*i),Re(e,"laL",-.2*i,0,-1.75*i),t("hips",0,-.18*i,.08*i),t("head",-.1+.03*s,.12*i,-.1*i),t("thL",0,0,.24*i),t("thR",0,0,-.14*i),{y:.012*s}},lose(n,t,e){let i=ma(0,.35,n),s=ae(n*5);return t("hips",.3*i,0,0),t("chest",.2*i+.03*s*i,0,0),t("head",-.12*i,.05*ae(n*2.2)*i,0),Re(e,"uaL",-.3*i,0,-.72*i),Re(e,"uaR",-.3*i,0,.72*i),t("thL",-1.35*i,0,.22*i),t("thR",-1.35*i,0,-.22*i),t("shL",1.2*i,0,0),t("shR",1.2*i,0,0),{y:-.115*i,s:-.02*s*i}},die(n,t,e,i){let s=ma(0,.1,n),r=n<.75?ae(n/.75*wx)*.75:0,a=ma(.62,.8,n);return t("hips",-1.35*a-(1-a)*.6*s,0,0),t("uaL",-.4,0,1.5*s),t("uaR",-.4,0,-1.5*s),t("thL",-.5*s,0,.45*s),t("thR",-.5*s,0,-.45*s),t("shL",.4*s,0,0),t("shR",.4*s,0,0),t("head",-.25*s,0,.2*ae(n*30)*(1-a)),{y:r-.1*a,s:Hn(n,[[0,-.25],[.08,.18],[.3,0],[.74,0],[.8,-.2],[.95,0]])}},hit(n,t,e){let i=1-n/.3;return t("head",-.5*i,0,0),t("uaL",0,0,1.4*i),t("uaR",0,0,-1.4*i),{s:.14*ae(n*30)*i}},cheer(n,t,e){return ud.win(n,t,e)},land(n){return{s:-.18*(1-n/.22)}},drop(n,t,e){let i=1-ma(.25,.5,n);return t("uaL",0,0,1.8*i),t("uaR",0,0,-1.8*i),t("thL",-.5*i,0,.2),t("thR",-.5*i,0,-.2),{s:n<.12?.2:-.22*i}},taunt(n,t,e){let i=Hn(n,[[0,0],[.12,1],[1.15,1],[1.4,0]]),s=ae(n*16);return Re(e,"uaR",-1.45*i,0,.25*i),Re(e,"laR",(-.35-.35*Math.max(0,s))*i,0,0),Re(e,"uaL",.35*i,0,.35*i),Re(e,"laL",-.2*i,0,-1.7*i),t("hips",0,.12*i,.06*i),t("head",.05,-.12*i,.14*i),{y:.012*s*i}}};var Ax={f:Float32Array,H:Uint16Array,I:Uint32Array,B:Uint8Array,h:Int16Array};async function Il(n,t){let e=await fetch(n);if(!e.ok)throw Error("\u8AAD\u3081\u306A\u3044 "+n);let i=await e.arrayBuffer();return n.includes(".gz")&&new Uint8Array(i,0,2)[0]===31&&(i=await new Response(new Blob([i]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()),Cx(i)}function Cx(n){let t=new DataView(n).getUint32(0,!0),e=JSON.parse(new TextDecoder().decode(new Uint8Array(n,4,t))),i={};for(let s in e){if(s==="_"){i._=e._;continue}i[s]={};for(let r in e[s]){let[a,o,l,c]=e[s][r];i[s][r]={a:new Ax[a](n,4+t+o,l),w:c}}}return i}var ga="bomber/",Qt={L:2,sc:1},rs=()=>performance.now(),Pl=[{mx:900,ms:0,vol:.4,st:9,bl:4,sh:1024},{mx:1080,ms:4,vol:.5,st:12,bl:5,sh:1536},{mx:1440,ms:4,vol:.5,st:16,bl:6,sh:2048},{mx:2160,ms:4,vol:.5,st:18,bl:6,sh:2048}],Os=n=>{let t=new $t(n);return[t.r,t.g,t.b]},Fe={uP:{value:new N},uF:{value:new N},uR:{value:new N},uUp:{value:new N},uTn:{value:new Jt},uS:{value:new ge(1,1,0,0)},uPZ:{value:new Jt},uT:{value:0},uEx:{value:1.45},uSunE:{value:new N},uAmb:{value:new N},uOcc:{value:null},uMk:{value:null},uDg:{value:null},uNs:{value:null},uFl:{value:null},uCl:{value:.4}},dd="vec2 cellUV(vec2 w){return (w+vec2(7.5,6.5))/vec2(15.,13.);}",pd=`uniform vec3 uP,uF,uR,uUp;uniform vec2 uTn;uniform vec4 uS;uniform vec2 uPZ;
vec2 plateNdc(vec2 u){return (u*2.-1.-uS.zw)/uS.xy;}
vec3 rayOf(vec2 n){return uF+n.x*uTn.x*uR+n.y*uTn.y*uUp;}
float zToD(float l){return (uPZ.x+uPZ.y/l)*.5+.5;}
float dToZ(float d){return uPZ.y/((d*2.-1.)-uPZ.x);}`,Rx=`precision highp float;varying vec2 vU;uniform sampler2D tF,tS,tB,tH,uOcc,uMk,uDg;uniform highp sampler3D uNs;uniform float uT,uEx,uCl,uDim;uniform vec3 uTint;uniform vec2 uIce;
${pd}
${pa}
${Ar}
${dd}
vec3 dec(vec3 v){return pow(v,vec3(2.4))*2.5;}
void main(){vec2 n=plateNdc(vU);vec2 q=n*.5+.5;vec2 qc=clamp(q,vec2(.002),vec2(.998));float h=texture2D(tH,qc).r*3.12-.4;vec3 d=rayOf(n);float l=(h-uP.y)/d.y;vec3 w=uP+d*l;
 vec3 F=dec(texture2D(tF,qc).rgb),S=min(dec(texture2D(tS,qc).rgb),F),B=dec(texture2D(tB,qc).rgb);
 float sh=sunSh(w+vec3(0.,.07,0.),.0022);
 float cl=texture(uNs,vec3(w.xz*.028+uT*vec2(.0045,.002),.3)).r;cl=1.-uCl*smoothstep(.50,.72,cl);
 vec3 amb=F-S;
 // \u3053\u308F\u305B\u308B \u30D6\u30ED\u30C3\u30AF\u304C \u843D\u3068\u3059 \u3084\u308F\u3089\u304B\u3044 \u5F71\uFF08\u3059\u307F\uFF09
 float ao=1.;vec2 cu=(w.xz+vec2(7.5,6.5));vec2 ci=floor(cu);if(h<.5&&abs(w.x)<7.&&abs(w.z)<6.){for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 k=ci+vec2(float(i),float(j));if(texture2D(uOcc,(k+.5)/vec2(15.,13.)).r>.5){vec2 e=max(abs(cu-(k+.5))-.47,0.);float r=length(vec3(e,h*.6));ao*=1.-.62*exp(-r*5.5);}}}
 vec3 c=(amb*ao+S*sh*cl*mix(1.,ao,.35))*uEx*uTint;
 // \u3053\u3052
 vec2 uv=cellUV(w.xz);vec4 mk=texture2D(uMk,uv);float ns=texture(uNs,vec3(w.xz*.45,.1)).g,ns2=texture(uNs,vec3(w.xz*1.7,.6)).r;float fl=smoothstep(.30,.05,h);float sc=smoothstep(.25,.85,mk.r*1.35-(1.-ns)*.75)*fl;c*=mix(vec3(1.),vec3(.16,.13,.12)+.10*ns2,sc*.86);
 c+=vec3(3.2,.75,.10)*pow(ns2,5.)*smoothstep(.15,.9,mk.g)*sc*3.;
 // \u706B\u306E\u5149
 vec3 f=fireAt(w);c+=(B+.035)*f*1.15*mix(1.,ao,.5);
 // \u706B\u304C \u3068\u3069\u304F \u6240\u306E \u4E88\u544A
 vec4 dg=texture2D(uDg,(ci+.5)/vec2(15.,13.));if(dg.r>.004&&h<.2){vec2 e=abs(fract(cu)-.5);float m=max(e.x,e.y);float r=length(max(e-.34,0.));float ed=smoothstep(.050,.075,r)*smoothstep(.125,.100,r),inn=smoothstep(.12,.09,r);vec3 dc=mix(vec3(1.,.50,.12),vec3(1.,.16,.07),dg.g);float st=.5+.5*sin((w.x+w.z)*16.-uT*5.);
  c=mix(c,c*vec3(1.05,.62,.42)+dc*.10,inn*dg.r*.75);c+=dc*(ed*1.15+inn*.22*dg.g*st)*dg.r;}
 c*=uDim;
 gl_FragColor=vec4(c,1.);gl_FragDepth=zToD(l);}`,fd=`attribute vec2 u;attribute float pi;varying vec2 vU;varying vec3 vW;varying vec4 vR;varying float vG;
#ifdef BRK
uniform vec4 uA[NP],uB4[NP];uniform vec3 uC[NP];uniform vec3 uO;uniform float uRot;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
varying vec4 vQ;
#else
attribute vec4 io;attribute vec2 iz;
#endif
void main(){vU=u;
#ifdef BRK
 int k=int(pi+.5);vec3 c=uC[k];vec3 p=(position-c)*uA[k].w;vQ=uB4[k];p=qr(uB4[k],p);float cs=cos(uRot),sn=sin(uRot);vR=vec4(cs,sn,1.,0.);vec3 q=uA[k].xyz+p;vG=uA[k].w;vec4 w=vec4(uO+q,1.);
#else
 float cs=cos(io.z),sn=sin(io.z);vec3 p=position;p.xz*=1.+iz.x*.12;p.y*=1.-iz.x*.22;p=vec3(cs*p.x+sn*p.z,p.y,-sn*p.x+cs*p.z);vR=vec4(cs,sn,0.,0.);vG=1.;vec4 w=vec4(p+vec3(io.x,io.w,io.y),1.);
#endif
 vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,Ix=`precision highp float;varying vec2 vU;varying vec3 vW;varying vec4 vR;varying float vG;uniform sampler2D tA,tN,tO;uniform vec3 uSun,uSunE,uAmb;uniform float uEx,uT,uHot,uAl;uniform highp sampler3D uNs;uniform float uCl;
#ifdef BRK
varying vec4 vQ;vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
#endif
${pa}
${Ar}
void main(){vec3 a=pow(texture2D(tA,vU).rgb,vec3(2.2))*uAl;vec3 n=normalize(texture2D(tN,vU).rgb*2.-1.);float ao=texture2D(tO,vU).r;
#ifdef BRK
 n=qr(vQ,n);
#else
 n=vec3(vR.x*n.x+vR.y*n.z,n.y,-vR.y*n.x+vR.x*n.z);
#endif
 float cl=texture(uNs,vec3(vW.xz*.028+uT*vec2(.0045,.002),.3)).r;cl=1.-uCl*smoothstep(.50,.72,cl);
 float nl=max(dot(n,uSun),0.);float sh=sunSh(vW+n*.05,.0016);
 float dn=mix(.42,1.,smoothstep(0.,.85,vW.y+max(n.y,0.)*.5));
 vec3 c=a*(uSunE/uSun.y*nl*sh*cl+uAmb*(.62+.38*n.y)*mix(.30,1.,ao)*dn+vec3(.03,.045,.012)*max(-n.y+.4,0.)*dn)*uEx;
 c+=a*fireAt(vW)*(.5+.5*max(n.y+.5,0.))*1.1;
 float hn=texture(uNs,vW*1.3).g;c=mix(c,c*vec3(.30,.24,.22),uHot*.75);c+=vec3(3.4,.8,.12)*pow(hn,4.)*uHot*2.2;
 gl_FragColor=vec4(c,1.);}`,Px="void main(){gl_FragColor=vec4(1.);}",Lx="attribute vec4 io;attribute vec4 ic;varying vec2 vU;varying vec4 vC;varying float vK;void main(){vU=position.xz;vC=ic;vK=floor(io.w);float s=io.z;vec4 w=vec4(io.x+position.x*s,.03,io.y+position.z*s,1.);vec4 v=viewMatrix*w;v.z+=.10;gl_Position=projectionMatrix*v;}",Dx=`varying vec2 vU;varying vec4 vC;varying float vK;uniform float uT;void main(){float r=length(vU);if(vK<.5){float a=smoothstep(1.,.15,r)*vC.a;gl_FragColor=vec4(0.,0.,0.,a);}
 else if(vK<1.5){float a=(smoothstep(.72,.80,r)*smoothstep(.98,.90,r)+.22*smoothstep(1.,0.,r))*vC.a;gl_FragColor=vec4(vC.rgb*a,a*.25);}
 else if(vK<2.5){float an=atan(vU.y,vU.x);float a=smoothstep(.70,.76,r)*smoothstep(.95,.89,r)*smoothstep(-.1,.1,sin(an*4.+uT*2.4)+.55);a=max(a,.16*smoothstep(.95,.3,r))*vC.a;gl_FragColor=vec4(vC.rgb*a,a*.65);}
 else{float a=smoothstep(1.,.0,r);a=a*a*vC.a;gl_FragColor=vec4(vC.rgb*a,0.);}}`,Ux=`precision highp float;varying vec2 vU;uniform sampler2D tD,uFl;uniform highp sampler3D uNs;uniform float uT,uFr;uniform vec3 uSunE,uAmb;uniform float uEx;
${pd}
${dd}
void main(){vec2 n=plateNdc(vU);vec3 d=rayOf(n);float zs=dToZ(texture2D(tD,vU).r);float y0=2.0;float l0=(y0-uP.y)/d.y,l1=min((.0-uP.y)/d.y,zs);
 vec4 o=vec4(0.);if(l1<=l0){gl_FragColor=o;return;}
 vec2 w0=(uP+d*l0).xz,w1=(uP+d*l1).xz;vec2 lo=min(w0,w1),hi=max(w0,w1);
 float any=0.;for(int i=0;i<4;i++){vec4 m=textureLod(uFl,cellUV(mix(w0,w1,(float(i)+.5)/4.)),2.);any+=m.r+m.b;}if(any<.004){gl_FragColor=o;return;}
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uFr*.618);float dl=(l1-l0)/float(NS);float ly=dl*-d.y;
 float T=1.;vec3 C=vec3(0.);
 for(int i=0;i<NS;i++){float l=l0+(float(i)+j)*dl;vec3 p=uP+d*l;
  float n1=texture(uNs,p*vec3(.55,.42,.55)+vec3(0.,-uT*.62,uT*.05)).r;float n2=texture(uNs,p*vec3(1.35,1.0,1.35)+vec3(uT*.08,-uT*1.35,0.)).g;
  vec2 wb=(vec2(n1,n2)-.5)*.42*(.25+p.y);vec4 m=texture2D(uFl,cellUV(p.xz+wb));
  float nn=n1*.6+n2*.4;
  float hf=.42+.62*m.r;float df=m.r*1.55-p.y/hf*.72-(1.-nn)*1.05+.10;float fd=clamp(df*3.2,0.,1.)*step(.02,m.r);
  float tm=clamp(df*.82+m.g*.30-.06+(n2-.5)*.55,0.,1.);
  vec3 fc=mix(vec3(.38,.030,.010),vec3(1.35,.17,.015),smoothstep(.02,.26,tm));fc=mix(fc,vec3(2.3,.72,.055),smoothstep(.24,.52,tm));fc=mix(fc,vec3(3.0,1.75,.42),smoothstep(.52,.76,tm));fc=mix(fc,vec3(3.4,2.75,1.5),smoothstep(.78,1.,tm));
  float a=1.-exp(-fd*ly*7.);C+=T*a*fc*.80;T*=1.-a*.92;
  float sy=smoothstep(0.,.5,p.y)*smoothstep(2.,.9,p.y);float ds=clamp((m.b*1.6-(1.-nn)*1.35)*2.2,0.,1.)*sy;
  if(ds>.002){float a2=1.-exp(-ds*ly*2.6);float up=texture(uNs,(p+vec3(-.10,.16,-.06))*vec3(.55,.42,.55)+vec3(0.,-uT*.62,uT*.05)).r;float li=clamp(.55+(n1-up)*3.2,.15,1.25);vec3 sc=vec3(.40,.36,.34)*(uSunE*1.15*li+uAmb*.85)*uEx+vec3(1.5,.42,.08)*m.r*.7;C+=T*a2*sc;T*=1.-a2;}
  if(T<.02)break;}
 gl_FragColor=vec4(C,1.-T);}`,Fx="varying vec2 vU;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,vU).rgb*4.;c+=texture2D(t,vU+px*vec2(-1.,-1.)).rgb+texture2D(t,vU+px*vec2(1.,-1.)).rgb+texture2D(t,vU+px*vec2(-1.,1.)).rgb+texture2D(t,vU+px*vec2(1.,1.)).rgb;c*=.125;if(k>.5){float l=max(c.r,max(c.g,c.b));c=min(c,vec3(8.))*smoothstep(1.1,2.4,l);}gl_FragColor=vec4(c,1.);}",Nx="varying vec2 vU;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);c+=texture2D(t,vU+px*vec2(-1.,0.)).rgb*2.+texture2D(t,vU+px*vec2(1.,0.)).rgb*2.+texture2D(t,vU+px*vec2(0.,1.)).rgb*2.+texture2D(t,vU+px*vec2(0.,-1.)).rgb*2.;c+=texture2D(t,vU+px).rgb+texture2D(t,vU-px).rgb+texture2D(t,vU+px*vec2(1.,-1.)).rgb+texture2D(t,vU+px*vec2(-1.,1.)).rgb;gl_FragColor=vec4(c/12.*k,1.);}",Ox=`precision highp float;varying vec2 vU;uniform sampler2D tC,tV,tB;uniform vec4 uW[6];uniform float uAsp,uVol,uFlash,uVig,uSat,uSlow,uT;uniform vec2 uMv,uPx;uniform vec3 uFad;
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),c));}
vec3 get(vec2 u){vec3 c=texture2D(tC,u).rgb;if(uVol>.5){vec4 v=texture2D(tV,u);c=c*(1.-v.a)+v.rgb;}return c;}
void main(){vec2 u=vU,of=vec2(0.);float hl=0.;for(int i=0;i<6;i++){if(uW[i].w<=0.)continue;vec2 d=(vU-uW[i].xy)*vec2(uAsp,1.);float r=length(d);float b=r-uW[i].z;float g=exp(-b*b*900.);of-=d/max(r,.001)*g*uW[i].w*vec2(1./uAsp,1.);hl+=g*uW[i].w;}
 u+=of;vec3 c;if(dot(uMv,uMv)>1e-7){c=vec3(0.);for(int i=0;i<6;i++)c+=get(u+uMv*(float(i)/5.-.5));c/=6.;}else c=get(u);
 if(hl>.0005){c.r=mix(c.r,get(u+of*.5).r,.8);c.b=mix(c.b,get(u-of*.4).b,.8);c+=hl*2.2*vec3(1.,.8,.55)*.3;}
 vec3 bl=texture2D(tB,vU).rgb;c+=bl*.50;
 // \u8272\uFF1A\u5F71\u306F \u3059\u3053\u3057 \u9752\u304F\u3001\u660E\u308B\u3044\u6240\u306F \u3042\u305F\u305F\u304B\u304F
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat);c*=mix(vec3(.95,.99,1.07),vec3(1.03,1.005,.965),smoothstep(.02,.55,l));
 vec2 v=(vU-.5)*vec2(min(uAsp,1.9)/1.6,1.);c*=1.-uVig*smoothstep(.30,1.05,length(v)*1.35);
 c*=1.+uFlash*vec3(1.1,.95,.7);
 // \u660E\u308B\u3059\u304E\u308B\u6240\u3060\u3051 \u307E\u308B\u3081\u308B\uFF08\u30AD\u30E3\u30E9\u306E\u8272\u306F \u305D\u306E\u307E\u307E\uFF09
 vec3 x=max(c-.70,0.);c=min(c,.70)+.30*(1.-exp(-x/.30*.85));float pk=max(l-1.4,0.);c=mix(c,vec3(1.),1.-exp(-pk*.25));
 c=mix(c,uFad,uSlow);c=enc(c);c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(c,1.);}`,Cr=class{constructor(t){this.cv=t;let e=this.r=new yl({canvas:t,antialias:!1,alpha:!1,powerPreference:"high-performance",stencil:!1,depth:!1});e.outputColorSpace=Ci,e.toneMapping=Kn,e.autoClear=!1,e.info.autoReset=!1,this.scene=new Jn,this.cam=new Je(15,2.2,30,75),this.cam.matrixAutoUpdate=!1,this.P0=new le,this.in={l:0,r:0,t:0,b:0},this.shk=0,this.zoom={k:0,x:0,y:0,to:0},this.wv=[],this.rigs=new Map,this.bombs=new Map,this.items=new Map,this.brk=[],this.booms=[],this.dead={},this.flash=0,this.fr=0,this.mode="game",this.dim=1,this.vis={},this.fl=new Uint8Array(12480*4),this.tFl=new Ii(this.fl,120,104),this.tFl.minFilter=kn,this.tFl.magFilter=Ue,this.tFl.generateMipmaps=!0,Fe.uFl.value=this.tFl;let i=(s,r,a)=>{let o=new Uint8Array(s*r*4),l=new Ii(o,s,r);return l.minFilter=l.magFilter=a,l.needsUpdate=!0,[o,l]};[this.occ,this.tOcc]=i($,It,Oe),[this.mk,this.tMk]=i($,It,Ue),[this.dg,this.tDg]=i($,It,Oe),[this.fg,this.tFg]=i(57,51,Ue),Fe.uOcc.value=this.tOcc,Fe.uMk.value=this.tMk,Fe.uDg.value=this.tDg,Bt.uFire.value=this.tFg,Bt.uFireOn.value=1,this.sm=new Float32Array($*It),this.em=new Float32Array($*It),Fe.uNs.value=ed(32),Fe.uT=Bt.uT,this.scT=new Li(Fx,{t:{value:null},px:{value:new Jt},k:{value:0}}),this.scU=new Li(Nx,{t:{value:null},px:{value:new Jt},k:{value:1}},{blending:ns,blendSrc:di,blendDst:di}),this.post=new Li(Ox,{tC:{value:null},tV:{value:null},tB:{value:null},uW:{value:Array.from({length:6},()=>new ge)},uAsp:{value:1},uVol:{value:0},uFlash:{value:0},uVig:{value:.42},uSat:{value:1.1},uSlow:{value:0},uFad:{value:new $t(0,0,0)},uT:Fe.uT,uMv:{value:new Jt},uPx:{value:new Jt}}),this.plate=new Li(Rx,Object.assign({tF:{value:null},tS:{value:null},tB:{value:null},tH:{value:null},uDim:{value:1},uTint:{value:new N(1,1,1)},uIce:{value:new Jt},uFire:Bt.uFire,uFireOn:Bt.uFireOn,uSh:Bt.uSh,uShM:Bt.uShM,uShOn:Bt.uShOn},Fe),{depthTest:!0,depthWrite:!0,depthFunc:vr}),this.parts=new Ml(1500),this.scene.add(this.parts.mesh),this.decals(),this.shadow(),this.setQ(Qt.L)}setQ(t){Qt.L=t;let e=Pl[t];this.vol&&this.vol.m.dispose(),this.vol=new Li(Ux,Object.assign({tD:{value:null},uFr:{value:0}},Fe),{defines:{NS:e.st}}),this.shadow(),this.size()}shadow(){let t=Pl[Qt.L].sh;if(this.srt){if(this.srt.width===t)return;this.srt.dispose()}let e=new hi(t,t,An);e.compareFunction=Rs,e.minFilter=e.magFilter=Ue,this.srt=new Ge(t,t,{depthTexture:e,minFilter:Oe,magFilter:Oe}),this.scam=new ui(-9.4,9.4,8.6,-8.6,1,40),this.scam.layers.set(1),Bt.uSh.value=e,Bt.uShOn.value=1,this.r.setRenderTarget(this.srt),this.r.clear(!1,!0,!1),this.r.setRenderTarget(null),this.setSun()}setSun(){let t=Bt.uSun.value;this.scam.position.copy(t).multiplyScalar(20),this.scam.up.set(0,0,-1),this.scam.lookAt(0,0,0),this.scam.updateMatrixWorld(),this.scam.updateProjectionMatrix(),Bt.uShM.value.multiplyMatrices(this.scam.projectionMatrix,this.scam.matrixWorldInverse)}async load(t){let e=async(i,s)=>{this[i]=await Il(ga+s)};await Promise.all([e("chars","chars.bin.gz"),e("props","props.bin.gz")]),this.pg={};for(let i in this.props)i!=="_"&&(this.pg[i]=Tl(this.props[i]));this.hardSh()}tex(t,e){return new Promise((i,s)=>new ia().load(ga+t,r=>{r.colorSpace=Cn,r.anisotropy=4,Object.assign(r,e),r.needsUpdate=!0,i(r)},void 0,()=>s(Error("\u8AAD\u3081\u306A\u3044 "+t))))}async stage(t){this.want=t,this.ST||(this.ST={});let e=this.ST[t];if(!e){let m="s"+t,p=Qt.L>=2&&!(navigator.deviceMemory<4),v={generateMipmaps:!1,minFilter:Ue},_=await(await fetch(ga+m+".json")).json(),y=_.sizes||[_.w],T=y.find(at=>at<=(Qt.L>=2?9999:Qt.L?2560:1600))||y[y.length-1],E=T===y[0]?"":"_"+T,[C,U,w,M,P,D,k,W,Y,X,Q,V]=await Promise.all([this.tex(m+"_f"+E+".webp",v),this.tex(m+"_s"+E+".webp",v),this.tex(m+"_b"+E+".webp",v),this.tex(m+"_d"+E+".webp",{generateMipmaps:!1,minFilter:Oe,magFilter:Oe}),this.tex("soft"+t+"_a.webp"),this.tex("soft"+t+"_n.webp"),this.tex("soft"+t+"_o.webp"),Il(ga+"soft"+t+".bin"),this.tex("press_a.webp"),this.tex("press_n.webp"),this.tex("press_o.webp"),Il(ga+"press.bin")]);e=this.ST[t]={c:_,F:C,S:U,B:w,D:M,soft:this.blocks(W,P,D,k,120),press:this.P||(this.P=this.blocks(V,Y,X,Q,100))}}if(this.want!==t)return;this.cur&&this.cur.soft.vis(0),this.cur=e,e.soft.vis(1),e.soft.mu.uAl.value=e.c.al||1.35;let i=e.c,s=this.plate.m.uniforms;s.tF.value=e.F,s.tS.value=e.S,s.tB.value=e.B,s.tH.value=e.D,Bt.uSun.value.set(...i.sun).normalize(),Fe.uSunE.value.set(...i.sunE),Fe.uAmb.value.set(...i.ambE),Fe.uEx.value=i.ex||1.45,Fe.uCl.value=i.cl??.4,i.toon&&(Bt.uSunC.value.setRGB(...i.toon[0]),Bt.uShC.value.setRGB(...i.toon[1]));let r=new N(...i.pos),a=new N(...i.tgt),o=this.cam;o.position.copy(r),o.up.set(0,1,0),o.updateMatrix(),o.updateMatrixWorld(!0),o.lookAt(a),o.updateMatrix(),o.updateMatrixWorld(),o.matrixWorldInverse.copy(o.matrixWorld).invert();let l=a.clone().sub(r).normalize(),c=new N().crossVectors(l,o.up).normalize(),u=new N().crossVectors(c,l),h=Math.tan(i.fov*Math.PI/360);Fe.uP.value.copy(r),Fe.uF.value.copy(l),Fe.uR.value.copy(c),Fe.uUp.value.copy(u),Fe.uTn.value.set(h*i.aspect,h);let f=o.near,d=o.far;Fe.uPZ.value.set((d+f)/(d-f),-2*d*f/(d-f)),this.P0.set(1/(h*i.aspect),0,0,0,0,1/h,0,0,0,0,-(d+f)/(d-f),-2*d*f/(d-f),0,0,-1,0);let g=[9,9,-9,-9],x=new N;for(let m of[-7.75,7.75])for(let p of[-6.75,6.75])for(let v of[0,1.35])x.set(m,v,p).applyMatrix4(o.matrixWorldInverse).applyMatrix4(this.P0),g[0]=Math.min(g[0],x.x),g[1]=Math.min(g[1],x.y),g[2]=Math.max(g[2],x.x),g[3]=Math.max(g[3],x.y);this.bb=g,this.asp=i.aspect,this.setSun(),this.size()}blocks(t,e,i,s,r){let a=[],o=[],l=Object.assign({tA:{value:e},tN:{value:i},tO:{value:s},uSun:Bt.uSun,uFire:Bt.uFire,uFireOn:Bt.uFireOn,uSh:Bt.uSh,uShM:Bt.uShM,uShOn:Bt.uShOn,uHot:{value:0},uAl:{value:1}},Fe),c=new Le({vertexShader:fd,fragmentShader:Ix,uniforms:l}),u=new Le({vertexShader:fd,fragmentShader:Px,colorWrite:!1,side:vn}),h=t._.nv,f=t.v0.c.a.length/3;for(let g=0;g<h;g++){let x=t["v"+g],m=new es;m.setAttribute("position",new ie(x.p.a,3));let p=t._.k,v=new Float32Array(x.u.a.length);for(let C=0;C<v.length;C+=2)v[C]=(x.u.a[C]+g%p)/p,v[C+1]=(x.u.a[C+1]+(g/p|0))/p;m.setAttribute("u",new ie(v,2)),m.setAttribute("pi",new ie(new Float32Array(x.i.a),1)),m.setIndex(new ie(x.f.a,1));let _=new Bn(new Float32Array(r*4),4),y=new Bn(new Float32Array(r*2),2);_.setUsage(br),y.setUsage(br),m.setAttribute("io",_),m.setAttribute("iz",y),m.instanceCount=0;let T=new he(m,c),E=new he(m,u);T.frustumCulled=E.frustumCulled=!1,E.layers.set(1),this.scene.add(T,E),a.push(m),o.push(T,E)}return{G:a,nv:h,NP:f,mu:l,b:t,R0:()=>c,n:a.map(()=>0),begin(){this.n.fill(0)},put(g,x,m,p,v,_){let y=a[g%h],T=this.n[g%h]++,E=y.attributes.io.array;E[T*4]=x,E[T*4+1]=m,E[T*4+2]=p,E[T*4+3]=v||0,y.attributes.iz.array[T*2]=_||0},end(){a.forEach((g,x)=>{g.instanceCount=this.n[x],g.attributes.io.needsUpdate=g.attributes.iz.needsUpdate=!0})},vis(g){o.forEach(x=>x.visible=!!g)}}}hardSh(){let t=new ji(.76,.56,.76),e=new Kr(t,new ws({colorWrite:!1}),$*It),i=0,s=new le;for(let r=0;r<It;r++)for(let a=0;a<$;a++)(a===0||r===0||a===$-1||r===It-1||a%2===0&&r%2===0)&&e.setMatrixAt(i++,s.makeTranslation(a-7,.28,r-6));e.count=i,e.layers.set(1),e.frustumCulled=!1,this.scene.add(e)}decals(){let t=new es;t.setAttribute("position",new ie(new Float32Array([-1,0,-1,-1,0,1,1,0,1,1,0,-1]),3)),t.setIndex([0,1,2,0,2,3]);let e=160,i=new Bn(new Float32Array(e*4),4),s=new Bn(new Float32Array(e*4),4);t.setAttribute("io",i),t.setAttribute("ic",s);let r=new he(t,new Le({vertexShader:Lx,fragmentShader:Dx,uniforms:{uT:Fe.uT},transparent:!0,depthWrite:!1,blending:ns,blendSrc:di,blendDst:Ki}));r.frustumCulled=!1,r.renderOrder=-5,this.scene.add(r),this.dc={g:t,a:i.array,c:s.array,n:0,N:e}}dec(t,e,i,s,r,a){let o=this.dc;if(o.n>=o.N)return;let l=o.n++*4;o.a[l]=t,o.a[l+1]=e,o.a[l+2]=i,o.a[l+3]=s,o.c[l]=r?r[0]:0,o.c[l+1]=r?r[1]:0,o.c[l+2]=r?r[2]:0,o.c[l+3]=a}size(){let t=Pl[Qt.L],e=this.cv.clientWidth||innerWidth,i=this.cv.clientHeight||innerHeight,s=Math.min(devicePixelRatio||1,t.mx/Math.min(e,i))*Qt.sc,r=this.w=Math.max(2,Math.round(e*s)),a=this.h=Math.max(2,Math.round(i*s));this.dp=s,this.r.setPixelRatio(1),this.r.setSize(r,a,!1);for(let f of["rt","vt"])this[f]&&this[f].dispose();this.bl&&this.bl.forEach(f=>f.dispose());let o=new hi(r,a,An);this.rt=new Ge(r,a,{type:pi,samples:t.ms,depthTexture:o,minFilter:Ue,magFilter:Ue});let l=Math.max(2,Math.round(r*t.vol)),c=Math.max(2,Math.round(a*t.vol));this.vt=new Ge(l,c,{type:pi,depthBuffer:!1}),this.bl=[];let u=r>>1,h=a>>1;for(let f=0;f<t.bl;f++)this.bl.push(new Ge(Math.max(u,2),Math.max(h,2),{type:pi,depthBuffer:!1})),u>>=1,h>>=1;Bt.uPx.value=1/a,this.lay()}lay(){if(!this.bb)return;let{w:t,h:e,dp:i,bb:s}=this,r=this.in,a=r.l*i,o=t-r.r*i,l=r.t*i,c=e-r.b*i,u=this.asp,h=Math.min((o-a)/((s[2]-s[0])*u),(c-l)/(s[3]-s[1]));t>e*1.05&&(h=Math.max(h,e*.503));let f=(a+o)/2,d=(l+c)/2,g=u*h*2/t,x=h*2/e,m=f/t*2-1-(s[0]+s[2])/2*g,p=1-d/e*2-(s[1]+s[3])/2*x;x>=1&&(p=Xt(p,1.004-x,x-1.004)),g>=1&&(m=Xt(m,1.004-g,g-1.004)),this.L0=[g,x,m,p],this.lw=Xt(h/420,.55,2.6)}view(t){let e=this.L0;if(!e)return;let i=this.zoom;i.k+=(i.to-i.k)*Math.min(1,t*4.5);let s=this.V3||(this.V3=new N),[r,a,o,l]=e;if(i.k>.002){s.set(i.x,.5,i.y).applyMatrix4(this.cam.matrixWorldInverse).applyMatrix4(this.P0);let p=1+i.k*(i.m||.9),v=s.x*r*p,_=s.y*a*p;o=cn(o,-v,Math.min(1,i.k)),l=cn(l,-_+(i.oy||0),Math.min(1,i.k)),r*=p,a*=p}this.shk=Math.max(0,this.shk-t*1.9);let c=this.shk*this.shk*(this.noShake?0:1),u=rs()/1e3,h=(Math.sin(u*71)+Math.sin(u*43+1))*.0075*c,f=(Math.sin(u*63+2)+Math.sin(u*37))*.01*c;o+=h,l+=f;let d=Fe.uS.value,g=this.post.m.uniforms.uMv.value;this.fr>2&&!this.cut?g.set((o-d.z)*.25,(l-d.w)*.25).clampLength(0,.02):g.set(0,0),this.cut=0,d.set(r,a,o,l);let x=this.P0.elements,m=this.cam.projectionMatrix.elements;for(let p=0;p<16;p+=4)m[p]=x[p]*r+x[p+3]*o,m[p+1]=x[p+1]*a+x[p+3]*l,m[p+2]=x[p+2],m[p+3]=x[p+3];this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert()}scr(t,e,i){let s=(this.V4||(this.V4=new N)).set(t,e,i).applyMatrix4(this.cam.matrixWorldInverse).applyMatrix4(this.cam.projectionMatrix);return[(s.x*.5+.5)*this.w/this.dp,(.5-s.y*.5)*this.h/this.dp]}wave(t,e,i){this.wv.length>5&&this.wv.shift(),this.wv.push({x:t,z:e,t:0,k:i})}draw(t){let e=this.r,i=Pl[Qt.L];if(!this.cur)return;this.fr++,Bt.uT.value+=t,e.info.reset(),this.dc.g.instanceCount=this.dc.n,this.dc.g.attributes.io.needsUpdate=this.dc.g.attributes.ic.needsUpdate=!0,this.dc.n=0,this.view(t),this.parts.update(t),e.setRenderTarget(this.srt),e.clear(!1,!0,!1),e.render(this.scene,this.scam),e.setRenderTarget(this.rt),e.clear(!0,!0,!1),this.plate.m.uniforms.uDim.value=this.dim,this.plate.draw(e,this.rt),e.render(this.scene,this.cam);let s=this.booms.length>0;if(s){let h=this.vol.m.uniforms;h.tD.value=this.rt.depthTexture,h.uFr.value=this.fr%64,this.vol.draw(e,this.vt)}this.front&&this.front(e,t);let r=this.rt.texture,a=this.w,o=this.h,l=this.scT,c=this.scU;this.bl.forEach((h,f)=>{l.m.uniforms.t.value=r,l.m.uniforms.px.value.set(1/a,1/o),l.m.uniforms.k.value=f?0:1,l.draw(e,h),f===0&&s&&this.volB(e,h),r=h.texture,a=h.width,o=h.height});for(let h=this.bl.length-1;h>0;h--){let f=this.bl[h];c.m.uniforms.t.value=f.texture,c.m.uniforms.px.value.set(1/f.width,1/f.height),c.m.uniforms.k.value=.82,c.draw(e,this.bl[h-1])}let u=this.post.m.uniforms;u.tC.value=this.rt.texture,u.tV.value=this.vt.texture,u.tB.value=this.bl[0].texture,u.uAsp.value=this.w/this.h,u.uVol.value=s?1:0,this.flash=Math.max(0,this.flash-t*3.2),u.uFlash.value=this.flash*this.flash*(this.noFlash?.1:.5);for(let h=0;h<6;h++){let f=this.wv[h],d=u.uW.value[h];if(!f){d.w=0;continue}f.t+=t;let g=f.t/.42;if(g>=1){this.wv.splice(h,1),h--;continue}let x=this.scr(f.x,.3,f.z),m=this.L0[1]*.077;d.set(x[0]*this.dp/this.w,1-x[1]*this.dp/this.h,(1-(1-g)*(1-g))*f.k*m*.55,.012*(1-g)*(1-g))}this.post.draw(e,null)}volB(t,e){let i=this.vB||(this.vB=new Li("varying vec2 vU;uniform sampler2D t;void main(){vec4 v=texture2D(t,vU);float l=max(v.r,max(v.g,v.b));gl_FragColor=vec4(min(v.rgb,vec3(6.))*smoothstep(.9,2.2,l)*.75,0.);}",{t:{value:null}},{blending:ns,blendSrc:di,blendDst:di}));i.m.uniforms.t.value=this.vt.texture,i.draw(t,e)}};var Rn=Cr.prototype,ct=Math.random,md=[0,Math.PI,Math.PI/2,0,-Math.PI/2],Bx=-.4,Ll=1.36,kx={1:"i_fire",2:"i_bomb",3:"i_speed",4:"i_kick",5:"i_pierce",6:"i_max",7:"i_glove",8:"i_remote",9:"i_line",10:"i_skull",11:"i_wall"},sn=n=>n%$-7,rn=n=>(n/$|0)-6;Rn.vari=n=>{let t=Math.imul(n*7919+13,2654435761)>>>0;return[(t>>>8)%4,(t>>>12)%4*Math.PI/2]};Rn.reset=function(){this.sm.fill(0),this.em.fill(0);for(let n of this.bombs.values())n.g.removeFromParent();this.bombs.clear();for(let n of this.items.values())n.g.removeFromParent();this.items.clear();for(let n of this.brk)this.endBrk(n);this.brk=[],this.booms=[],this.wv=[];for(let n of this.rigs.values())n.free();this.rigs.clear(),this.parts.L.length=0,this.pr={},this.hop={},this.zoom.to=0,this.zoom.k=0,this.cut=1,this.shk=0,this.tr={}};Rn.endBrk=function(n){n.m.removeFromParent(),n.m.geometry.dispose(),n.m.material.dispose()};Rn.smash=function(n,t,e,i){let s=i?this.cur.press:this.cur.soft,[r,a]=this.vari(n),o=r%s.nv,l=s.NP,c=s.G[o];if(i||this.brk.length>=(Qt.L>=2?12:6)){for(let M=0;M<(i?10:6);M++)this.chip(sn(n),.4,rn(n),i?[.5,.5,.52]:null);if(i||this.brk.length>=12)return}let u=new je;for(let M of["position","u","pi"])u.setAttribute(M,c.attributes[M]);u.setIndex(c.index);let h=[],f=[],d=[],g=[],x=s.b["v"+o].c.a,m=s.b["v"+o].h.a,p=sn(n)-(t-7),v=rn(n)-(e-6),_=Math.hypot(p,v)||1;p/=_,v/=_;let y=Math.cos(a),T=Math.sin(a);for(let M=0;M<l;M++){let P=x[M*3],D=x[M*3+1],k=x[M*3+2];d.push(new N(P,D,k));let W=y*P+T*k,Y=-T*P+y*k;h.push(new ge(W,D,Y,1));let X=new gn().setFromAxisAngle(new N(0,1,0),a);f.push(new ge(X.x,X.y,X.z,X.w));let Q=1.5+ct()*2.6;g.push({x:W,y:D,z:Y,vx:p*Q+W*(2.2+ct()*2)+(ct()-.5)*1.2,vy:1.6+D*3.2+ct()*2.4,vz:v*Q+Y*(2.2+ct()*2)+(ct()-.5)*1.2,q:X,w:new N(ct()-.5,ct()-.5,ct()-.5).multiplyScalar(17),h:m[M*3+1],n:0})}let E=new he(u,new Le({vertexShader:s.R0().vertexShader,fragmentShader:s.R0().fragmentShader,defines:{BRK:1,NP:l},uniforms:Object.assign({},s.mu,{uA:{value:h},uB4:{value:f},uC:{value:d},uO:{value:new N(sn(n),0,rn(n))},uRot:{value:0},uHot:{value:1}})}));E.frustumCulled=!1,this.scene.add(E),this.brk.push({m:E,ps:g,uA:h,uB:f,t:0,c:n});let C=sn(n),U=rn(n);for(let M=0;M<9;M++)this.chip(C+(ct()-.5)*.6,.2+ct()*.6,U+(ct()-.5)*.6);let w=this.cur.c.dust||[.62,.4,.27];for(let M=0;M<6;M++)this.parts.add({x:C+(ct()-.5)*.7,y:.2+ct()*.4,z:U+(ct()-.5)*.7,vx:p*1+(ct()-.5)*1.6,vy:.5+ct()*.8,vz:v*1+(ct()-.5)*1.6,l:.65+ct()*.5,s:.22,s1:.62+ct()*.25,k:6,c:w,a:.5,dr:2.6,w:(ct()-.5)*1.5,fi:.05})};Rn.chip=function(n,t,e,i){i=i||this.cur.c.chip||[.58,.27,.15];let s=.6+ct()*.6;this.parts.add({x:n,y:t,z:e,vx:(ct()-.5)*7,vy:2+ct()*4.5,vz:(ct()-.5)*7,l:.5+ct()*.5,s:.025+ct()*.045,k:4,c:i.map(r=>r*s),g:15,b:.35,w:(ct()-.5)*20,fl:14,f:1,fo:4})};Rn.updBrk=function(n){let t=new gn,e=new N;for(let i=this.brk.length-1;i>=0;i--){let s=this.brk[i];s.t+=n,s.m.material.uniforms.uHot.value=Math.max(0,1-s.t*1.3);let r=1-Xt((s.t-.75)/.45,0,1);if(r<=0){this.endBrk(s),this.brk.splice(i,1);continue}s.ps.forEach((a,o)=>{a.vy-=16*n,a.x+=a.vx*n,a.y+=a.vy*n,a.z+=a.vz*n;let l=a.h*.9;a.y<l&&(a.y=l,a.vy<0&&(a.vy*=-.32),a.vx*=.72,a.vz*=.72,a.w.multiplyScalar(.62));let c=a.w.length();c>.01&&(t.setFromAxisAngle(e.copy(a.w).divideScalar(c),c*n),a.q.premultiply(t)),s.uA[o].set(a.x,a.y,a.z,r),s.uB[o].set(a.q.x,a.q.y,a.q.z,a.q.w)})}};Rn.boom=function(n,t,e){let i=rs();this.booms.push({x:n.x,y:n.y,arms:e,t:i,p:n.p,sd:ct()*9});let s=n.x-7,r=n.y-6,a=Math.max(...e),o=Xt(.42+a*.05,0,.75);this.shk=Math.min(1,this.shk+o),this.flash=Math.min(1,this.flash+.34),this.wave(s,r,Math.min(5,1.6+a*.6));let l=this.parts,c=Qt.L>=2?1:.55;for(let u=0;u<26*c;u++){let h=ct()*6.3,f=3+ct()*8;l.add({x:s,y:.4,z:r,vx:Math.cos(h)*f,vy:2+ct()*7,vz:Math.sin(h)*f,l:.35+ct()*.5,s:.018+ct()*.02,k:1,st:.045,c:[6,2.6+ct()*1.5,.6],g:13,dr:1.4,b:.4})}for(let u=1;u<5;u++)for(let h=1;h<=e[u];h++)for(let f=0;f<4*c;f++){let d=2+ct()*5;l.add({x:s+ce[u]*h+(ct()-.5)*.6,y:.2+ct()*.5,z:r+fe[u]*h+(ct()-.5)*.6,vx:ce[u]*d+(ct()-.5)*1.5,vy:1+ct()*4,vz:fe[u]*d+(ct()-.5)*1.5,l:.4+ct()*.7,s:.014+ct()*.02,k:1,st:.04,c:[5,1.7+ct(),.35],g:7,dr:1.6,t0:0})}for(let u of t){this.sm[u]=Math.min(1,this.sm[u]+.72),this.em[u]=1;for(let h=0;h<2*c;h++)l.add({x:sn(u)+(ct()-.5)*.8,y:.3+ct()*.4,z:rn(u)+(ct()-.5)*.8,vx:(ct()-.5)*.5,vy:.7+ct()*1.1,vz:(ct()-.5)*.5,l:.8+ct()*.9,s:.012+ct()*.012,k:0,add:1,c:[4,1.1,.2],a:1,sw:6,dr:.4})}};var gd=120,zx=104,Sh=8;Rn.flames=function(n){let t=this.fl,e=this.fg,i=rs(),s=this.booms.length,r=0;if(s||this.hadF){t.fill(0);for(let l=this.booms.length-1;l>=0;l--){let c=this.booms[l],u=i-c.t;if(u>1500){this.booms.splice(l,1);continue}let h=ii*Ye,f=u<60?.75+.25*u/60:u<h*.62?1:Math.max(0,1-(u-h*.62)/(h*.55)),d=Xt(1-u/(h*.95),0,1),g=Xt((u-140)/240,0,1)*Xt(1-(u-520)/900,0,1),x=(y,T,E,C)=>{if(y<0||T<0||y>=gd||T>=zx)return;let U=(T*gd+y)*4,w=E*f*255;w>t[U]&&(t[U]=w);let M=E>.05?d*255:0;M>t[U+1]&&(t[U+1]=M);let P=C*g*255;P>t[U+2]&&(t[U+2]=P)},m=(c.x+.5)*Sh-.5,p=(c.y+.5)*Sh-.5,_=5.2*(1+.35*Math.max(0,1-u/160));for(let y=-8;y<=8;y++)for(let T=-8;T<=8;T++){let E=Math.hypot(T,y)/_;E<1.5&&x(Math.round(m+T),Math.round(p+y),Xt((1.25-E)*1.6,0,1),Xt((1.45-E)*1.2,0,1))}for(let y=1;y<5;y++){let T=c.arms[y];if(!T)continue;let E=(T+.36)*Sh*Math.min(1,1-Math.pow(1-Math.min(1,u/95),2.2)+.12);for(let C=2;C<E;C++){let U=Xt((E-C)/5,0,1),w=3.35*(.45+.55*Math.sqrt(U))*(1+.1*Math.sin(C*.8+c.sd+i*.02));for(let M=-4;M<=4;M++){let P=Math.abs(M)/w;if(P<1.35){let D=Math.round(m+ce[y]*C+fe[y]*M),k=Math.round(p+fe[y]*C+ce[y]*M);x(D,k,Xt((1.22-P)*1.7,0,1)*(.86+.14*U),Xt((1.35-P)*1.2,0,1)*.9)}}}}}this.hadF=s,this.tFl.needsUpdate=!0}let a=[];for(let l of this.booms){let c=i-l.t,u=ii*Ye,h=(c<40?1.5:c<u*.6?1.05:Math.max(0,1.05*(1-(c-u*.6)/(u*.7))))*(.88+.12*Math.sin(i*.05+l.sd)+.06*Math.sin(i*.13));if(!(h<=.01)){a.push([l.x,l.y,h*.8,1,.42,.11]);for(let f=1;f<5;f++)for(let d=1;d<=l.arms[f];d++)c>d*12&&a.push([l.x+ce[f]*d,l.y+fe[f]*d,h*.42,1,.4,.1])}}for(let l of this.bombs.values())l.hot>.02&&a.push([l.g.position.x+7,l.g.position.z+6,l.hot*.38,1,.16,.05]);if(a.length||this.hadL){this.hadL=a.length;let l=this.fc||(this.fc=new Float32Array(2907*3));l.fill(0);for(let[c,u,h,f,d,g]of a){let x=(c+2.5)*3,m=(u+2.5)*3,p=h>.5?11:8;for(let v=Math.max(0,Math.ceil(m-p));v<=Math.min(50,m+p);v++)for(let _=Math.max(0,Math.ceil(x-p));_<=Math.min(56,x+p);_++){let y=((_-x)**2+(v-m)**2)/9,T=1-y*9/(p*p);if(T<=0)continue;let E=h*T*T/(.35+y*1.5),C=(v*57+_)*3;l[C]+=E*f,l[C+1]+=E*d,l[C+2]+=E*g}}for(let c=0,u=0;c<l.length;c+=3,u+=4)e[u]=Math.min(255,Math.sqrt(l[c]/6)*255),e[u+1]=Math.min(255,Math.sqrt(l[c+1]/6)*255),e[u+2]=Math.min(255,Math.sqrt(l[c+2]/6)*255);this.tFg.needsUpdate=!0}let o=0;for(let l=0;l<$*It;l++)this.sm[l]>0&&(this.sm[l]=Math.max(0,this.sm[l]-n*.022),o=1),this.em[l]>0&&(this.em[l]=Math.max(0,this.em[l]-n*.6),o=1),this.mk[l*4]=this.sm[l]*255,this.mk[l*4+1]=this.em[l]*255;o&&(this.tMk.needsUpdate=!0)};Rn.prop=function(n){let t=new mn,e=ld();for(let i of n){let s=this.pg[i],r=new he(s,e.body);if(t.add(r),i!=="band"){t.add(new he(s,e.line));let a=new he(s,this.pshm||(this.pshm=wl({},{STAT:1})));a.layers.set(1),t.add(a)}}for(let i of t.children)i.frustumCulled=!1;return this.scene.add(t),{g:t,m:e}};Rn.bombAt=function(n,t){if(n.held)return[n.x,n.y,0];if(n.air){let e=Xt((t-n.at0)/Math.max(1,n.air-n.at0),0,1),i=n.x-n.fx,s=n.y-n.fy,r=n.pdir;ce[r]&&Math.sign(i)!==ce[r]&&i&&(i+=ce[r]*($-2)),fe[r]&&Math.sign(s)!==fe[r]&&s&&(s+=fe[r]*(It-2));let a=n.fx+i*e,o=n.fy+s*e,l=(h,f)=>h<.4?h+f-2:h>f-1.4?h-f+2:h;a=l(a,$),o=l(o,It);let c=Math.max(Math.abs(i),Math.abs(s)),u=n.thr?1.15:0;return[a,o,Math.sin(e*Math.PI)*(.7+c*.28)+u*(1-e)]}if(n.mv){let e=Xt((t-n.mt)/Ra,0,1);return[cn(n.px,n.x,e),cn(n.py,n.y,e),0]}if(n.bt){let e=Xt((t-n.bt)/12,0,1);return[cn(n.px,n.x,e),cn(n.py,n.y,e),0]}return[n.x,n.y,0]};Rn.sync=function(n,t,e){n.chars=e;let i=n.s,s=n.ft,r=rs()/1e3,a=this.parts,o=this.cur.soft,l=this.cur.press;o.begin(),l.begin();let c=0;for(let v=0;v<$*It;v++){let _=i.g[v],y=_===Mn?255:0;if(this.occ[v*4]!==y&&(this.occ[v*4]=y,c=1),_===Mn){let[T,E]=this.vari(v);o.put(T,sn(v),rn(v),E,0,0)}else if(_===xi){let[T,E]=this.vari(v);this.pr[v]==null&&(this.pr[v]=r);let C=r-this.pr[v];l.put(T,sn(v),rn(v),E,0,C<.22?Math.sin(C/.22*Math.PI)*.8*(1-C/.22):0)}}c&&(this.tOcc.needsUpdate=!0);let u=Math.floor((s-hn)/ki);for(let v=Math.max(0,u);v<u+6&&v<zi.length;v++){let _=zi[v];if(i.g[_]===xi||i.g[_]===ni)continue;let y=(hn+v*ki-s)/46;if(y<0||y>1)continue;let[T,E]=this.vari(_);l.put(T,sn(_),rn(_),E,y*y*9+y*1.5,0),this.dec(sn(_),rn(_),.62-.2*y,0,null,.75*(1-y*.8)),this.dec(sn(_),rn(_),.66,1,[1.6,.25,.12],.8*(1-y)+.15)}o.end(),l.end();let h=this.dg,f=this.dgOn,d=this.dv||(this.dv=new Float32Array($*It*2));d.fill(0);let g=0,x=new Set;for(let v of i.bombs){x.add(v.id);let _=this.bombs.get(v.id),y=v.gh?"bombg":v.p&&v.rc?"bombpr":v.p?"bombp":v.rc?"bombr":"bomb";(!_||_.ty!==y)&&(_&&_.g.removeFromParent(),_=Object.assign(this.prop(y==="bombg"?[y]:[y,"band"]),{ty:y,t:0,r:0,hot:0}),this.bombs.set(v.id,_),_.pop=0),_.t+=t;let T=v.held?1e3:v.tk-s,[E,C,U]=this.bombAt(v,s);if(v.held){let V=this.rigs.get(v.held);if(V){let at=V.top;E=at.x+7,C=at.z+6,U=at.y}}let w=_.g,M=E-7,P=C-6;if(v.mv||v.air&&!v.held){let V=M-w.position.x,at=P-w.position.z;Math.abs(V)+Math.abs(at)<1.2&&(w.rotation.x+=at*2.4,w.rotation.z-=V*2.4),v.mv&&ct()<t*26&&a.add({x:M-V*4,y:.12,z:P-at*4+.1,vx:(ct()-.5)*.6,vy:.3+ct()*.4,vz:(ct()-.5)*.6,l:.38,s:.1,s1:.3,k:6,c:[.62,.55,.42],a:.42,dr:2})}else w.rotation.x*=.8,w.rotation.z*=.8;w.position.set(M,U,P);let D=v.rc&&!v.held?0:Xt(1-T/Gs,0,1);_.ph=(_.ph||0)+t*(7+D*D*17);let k=_.t<.22?1+.32*Math.sin(_.t/.22*Math.PI)*(1-_.t/.22)-(_.t<.05?(1-_.t/.05)*.6:0):1,W=Math.sin(_.ph)*(.035+.06*D*D),Y=T<7&&T>=0?1+(7-T)/7*.28:1,X=1.12*k*Y;w.scale.set(X*(1+W),X*(1-W*.8),X*(1+W));let Q=v.held||v.rc?0:Math.pow(Xt(1-T/42,0,1),1.4)*(.6+.4*Math.sin(_.ph*1.4));if(_.hot=.1+Q*.9,_.m.u.uFlashC.value.setRGB(1.7,.34,.12),_.m.u.uFlash.value=Q*.62,this.dec(M,P,.5-Math.min(.2,U*.06),0,null,.62*(1/(1+U*.8))),!v.rc&&!v.held&&Qt.L>0){for(_.sp=(_.sp||0)+t*(26+D*40);_.sp>1;){_.sp--;let V=ct()*6.3;a.add({x:M+.02,y:U+.8*X,z:P-.02,vx:Math.cos(V)*(.6+ct()*1.4),vy:.8+ct()*2,vz:Math.sin(V)*(.6+ct()*1.4),l:.14+ct()*.18,s:.012+ct()*.01,k:1,st:.05,c:[5,3,.9],g:5})}ct()<t*6&&a.add({x:M,y:U+.8*X,z:P,vx:.1,vy:.6,vz:0,l:.6,s:.05,s1:.16,k:6,c:[.8,.8,.8],a:.25,dr:1})}if(!v.held&&!v.air){let V=v.rc?.3:.22+.78*Math.pow(Xt(1-T/75,0,1),1.2)*(.78+.22*Math.sin(_.ph*1.2)),at=v.rc?0:Xt(1-T/60,0,1),pt=v.x,St=v.y,qt=Kt=>{V>d[Kt*2]&&(d[Kt*2]=V,d[Kt*2+1]=Math.max(d[Kt*2+1],at)),g=1};qt(St*$+pt);for(let Kt=1;Kt<5;Kt++)for(let de=1;de<=v.f;de++){let te=pt+ce[Kt]*de,K=St+fe[Kt]*de;if(te<0||K<0||te>=$||K>=It)break;let tt=K*$+te,mt=i.g[tt];if(mt===ni||mt===xi||mt===Mn||(qt(tt),i.bombs.some(Lt=>Lt!==v&&!Lt.air&&Lt.x===te&&Lt.y===K)))break}}}for(let[v,_]of this.bombs)x.has(v)||(_.g.removeFromParent(),this.bombs.delete(v));if(g||f){for(let v=0;v<$*It;v++){let _=d[v*2]*255,y=d[v*2+1]*255;h[v*4]=_,h[v*4+1]=y}this.tDg.needsUpdate=!0}this.dgOn=g;let m=new Set;for(let v=0;v<$*It;v++){let _=i.it[v];if(!_||i.g[v])continue;let y=v*20+_;m.add(y);let T=this.items.get(y);if(!T){T=Object.assign(this.prop([kx[_]]),{t:0,c:v,k:_}),this.items.set(y,T);let M=Os(Jl[_]);for(let P=0;P<7;P++){let D=ct()*6.3;a.add({x:sn(v),y:.4,z:rn(v),vx:Math.cos(D)*2,vy:1+ct()*2,vz:Math.sin(D)*2,l:.45,s:.07,k:2,c:M.map(k=>k*2+.4),dr:3,w:3})}}T.t+=t;let E=T.t,C=E<.32?1.18*Math.sin(Math.min(1,E/.2)*1.57)-.18*Xt((E-.2)/.12,0,1):1,U=_===10;T.g.position.set(sn(v),.36+.05*Math.sin(r*3+v)+(E<.4?Math.sin(E/.4*3.14)*.35:0),rn(v)+.1),T.g.rotation.set(-.62,.32*Math.sin(r*1.8+v),U?.08*Math.sin(r*9):0,"XYZ"),T.g.scale.setScalar(1.12*C);let w=Os(Jl[_]);this.dec(sn(v),rn(v),.4,0,null,.42),this.dec(sn(v),rn(v),.5+.02*Math.sin(r*4+v),1,w.map(M=>M*1.7+.1),U?.5:.8),!U&&ct()<t*1.5&&a.add({x:sn(v)+(ct()-.5)*.7,y:.3+ct()*.5,z:rn(v)+(ct()-.5)*.6,vx:0,vy:.35,vz:0,l:.6,s:.05,k:2,c:w.map(M=>M*1.6+.7),fi:.15,w:1})}for(let[v,_]of this.items)m.has(v)||(_.g.removeFromParent(),this.items.delete(v));let p=new Set;for(let v of n.chars)p.add(v.pid),this.chr(v,t,r);for(let[v,_]of this.rigs)p.has(v)||(_.free(),this.rigs.delete(v));this.updBrk(t),this.flames(t)};Rn.rig=function(n){let t=this.rigs.get(n.pid);return(!t||t.who!==n.who)&&(t&&t.free(),t=new Ns(this.chars,n.who,Qt.L<2),t.tilt=new mn,t.tilt.rotation.x=Bx,t.tilt.add(t.g),t.tilt.scale.setScalar(Ll),this.scene.add(t.tilt),t.m.u.uZb.value=.55,t.top=new N,this.rigs.set(n.pid,t),t.yaw=0,t.exb="n",t.bo=0),t};Rn.chr=function(n,t,e){let i=this.rig(n);n.al&&i.dd&&(i.dd=0,i.act=null,i.expr("happy",1.2),this.dead[n.pid]=0,i.tilt.visible=!0);let s=n.x-7,r=n.y-6,a=0;if(!n.al&&!n.gh){i.dd||(i.dd=1e-4,i.play("die"),i.expr("ko",99),i.dx=s,i.dz=r),i.dd+=t;let g=i.dd;i.tilt.position.set(i.dx,0,i.dz);let x=Xt((g-1.35)/.3,0,1);if(i.tilt.scale.setScalar(Ll*(1-x)),x>=1&&!i.gone){i.gone=1;for(let m=0;m<9;m++){let p=m/9*6.3;this.parts.add({x:i.dx,y:.35,z:i.dz,vx:Math.cos(p)*1.6,vy:.7,vz:Math.sin(p)*1.6,l:.55,s:.14,s1:.34,k:6,c:[.95,.95,1],a:.7,dr:3})}}i.gone||this.dec(i.dx,i.dz,.44*(1-x),0,null,.5),i.tilt.visible=!i.gone,i.m.u.uFlash.value=g<.12?.9:0,i.m.u.uFlashC.value.setRGB(1.3,1.1,.8),i.g.rotation.y+=(md[3]-i.g.rotation.y)*Math.min(1,t*10),i.update(t,{});return}i.gone=0;let c=(md[n.d]??0)-i.g.rotation.y;c-=Math.round(c/6.2832)*6.2832,i.g.rotation.y+=c*Math.min(1,t*18);let u=n.mv?1:0;n.win&&(i.g.rotation.y+=(0-i.g.rotation.y)*Math.min(1,t*12));let h=n.gh?.75:1;i.tilt.scale.setScalar(Ll*h),i.tilt.position.set(s,a,r),i.update(t,{speed:u&&!n.slip?1:u*.3,cad:10+(n.spd||0)*1.1,carry:n.carry,slide:n.slip?1:0}),u&&!n.gh&&(i.st=(i.st||0)+t*(n.slip?16:7),i.st>1&&(i.st=0,this.parts.add({x:s-ce[n.d]*.2+(ct()-.5)*.15,y:.06,z:r-fe[n.d]*.2+.05,vx:-ce[n.d]*.5+(ct()-.5)*.3,vy:.25+ct()*.25,vz:-fe[n.d]*.5,l:.4,s:.07,s1:.2,k:6,c:n.ice?[.9,.96,1]:[.66,.58,.42],a:.38,dr:2})));let f=i.m.u;if(f.uGhost.value=n.gh||n.iv&&Math.sin(e*26)>0?.5:0,n.cu)f.uFlashC.value.setRGB(.42,.12,.62),f.uFlash.value=.3+.18*Math.sin(e*9),ct()<t*8&&this.parts.add({x:s+(ct()-.5)*.5,y:.7+ct()*.4,z:r,vx:(ct()-.5)*.3,vy:.6,vz:0,l:.7,s:.1,s1:.24,k:6,c:[.42,.18,.62],a:.6});else{let g=i.fl||0;i.fl=Math.max(0,g-t*4),f.uFlashC.value.setRGB(...i.flc||[1.3,1.2,1]),f.uFlash.value=g*.75}let d=n.cu?"angry":n.danger?"shock":n.carry?"grin":"n";i.exT<=0&&i.ex!==d&&!i.hold&&i.expr(d,0),i.exb!==d&&i.exT>50,i.exb=d,i.top.set(s,.98*Ll*h,r-.42),!n.gh&&(this.dec(s,r,.44,0,null,.55),this.dec(s,r,n.me?.56:.47,n.me?2:1,Os(n.col).map(g=>g*1.7+.03),n.me?1:.55))};var Dl=class{constructor(t){this.g=t,this.s=new Jn,this.c=new ui(0,1,1,0,1,9e3),this.c.position.set(0,0,4e3),this.m=new Map,this.L=[],this.on=!1,this.pc={},t.front=(e,i)=>this.draw(e,i)}set(t){this.L=t||[],this.on=this.L.length>0}rig(t){let e=this.m.get(t.id);return(!e||e.who!==t.who)&&(e&&e.free(),e=new Ns(this.g.chars,t.who,!1),e.tl=new mn,e.tl.rotation.x=.1,e.tl.add(e.g),e.g.children.forEach(i=>{i.layers.mask===2&&(i.visible=!1)}),this.s.add(e.tl),this.m.set(t.id,e),e.nw=1,e.m.u.uLw.value=1.7),e}say(t,e,i,s=1.4){let r=this.m.get(t);r&&(r.expr(e,s),i&&r.play(i))}light(t){let e=[Bt.uShOn.value,Bt.uFireOn.value,Bt.uPx.value,Bt.uSunC.value.clone(),Bt.uShC.value.clone(),Bt.uSun.value.clone()];Bt.uShOn.value=0,Bt.uFireOn.value=0,Bt.uSunC.value.setRGB(1.03,1,.95),Bt.uShC.value.setRGB(.66,.62,.82),Bt.uSun.value.set(-.45,.62,.62).normalize(),t(),Bt.uShOn.value=e[0],Bt.uFireOn.value=e[1],Bt.uPx.value=e[2],Bt.uSunC.value.copy(e[3]),Bt.uShC.value.copy(e[4]),Bt.uSun.value.copy(e[5])}draw(t,e){let i=new Set;for(let a of this.L){i.add(a.id);let o=this.rig(a);o.tl.position.set(a.x,this.H()-a.y,a.z||0),o.tl.scale.setScalar(a.s),a.flip&&(o.tl.scale.x*=-1),o.g.rotation.y=a.yaw||0,a.act&&o.ak!==a.act&&(o.ak=a.act,o.play(a.act)),a.act||(o.ak=""),a.ex&&o.exT<=0&&o.expr(a.ex,0),o.update(Math.min(e,.05),{carry:a.carry}),o.m.u.uFlashC.value.setRGB(.02,.015,.05),o.m.u.uFlash.value=a.dim||0}for(let[a,o]of this.m)i.has(a)||(o.free(),o.tl.removeFromParent(),this.m.delete(a));if(!this.on)return;let s=this.g.cv.clientWidth,r=this.H();this.c.left=0,this.c.right=s,this.c.top=r,this.c.bottom=0,this.c.updateProjectionMatrix(),this.light(()=>{Bt.uPx.value=1/this.g.h,t.setRenderTarget(this.g.rt),t.clear(!1,!0,!1),t.render(this.s,this.c)})}H(){return this.g.cv.clientHeight}face(t,e="n",i=192){let s=t+e+i;if(this.pc[s])return this.pc[s];let r=this.g,a=r.r,o=new Ns(r.chars,Vx[t],!1),l=new Jn;l.add(o.g),o.expr(e,99),o.bl=9;for(let m=0;m<40;m++)o.bl=9,o.update(1/30,{});o.g.rotation.y=.28,o.m.u.uLw.value=2.2;let c=new ui(-.4,.4,.4,-.4,.1,20);c.position.set(0,.8,8),c.updateMatrixWorld();let u=new Ge(i,i,{samples:4}),h=a.getClearAlpha();this.light(()=>{Bt.uPx.value=1/i,a.setRenderTarget(u),a.setClearAlpha(0),a.clear(),a.render(l,c)}),a.setClearAlpha(h);let f=new Uint8Array(i*i*4);a.readRenderTargetPixels(u,0,0,i,i,f),a.setRenderTarget(null),u.dispose(),o.free();let d=document.createElement("canvas");d.width=d.height=i;let g=d.getContext("2d"),x=g.createImageData(i,i);for(let m=0;m<i;m++)for(let p=0;p<i;p++){let v=((i-1-m)*i+p)*4,_=(m*i+p)*4,y=f[v+3];for(let T=0;T<3;T++){let E=f[v+T]/255;x.data[_+T]=255*(E<=.0031308?E*12.92:1.055*Math.pow(E,1/2.4)-.055)}x.data[_+3]=y}return g.putImageData(x,0,0),this.pc[s]=d.toDataURL()}icon(t,e=96){let i="i"+t+e;if(this.pc[i])return this.pc[i];let s=this.g,r=s.r,a=s.prop([t]);a.g.removeFromParent();let o=new Jn;o.add(a.g),a.g.rotation.set(.12,-.25,0),a.m.u.uLw.value=2.2;let l=new Fn().setFromBufferAttribute(s.pg[t].attributes.position),c=l.getSize(new N),u=l.getCenter(new N),h=Math.max(c.x,c.y)*.6,f=new ui(-h,h,h,-h,.1,20);f.position.set(u.x,u.y,8),f.updateMatrixWorld();let d=new Ge(e,e,{samples:4});this.light(()=>{Bt.uPx.value=1/e,r.setRenderTarget(d),r.setClearAlpha(0),r.clear(),r.render(o,f)});let g=new Uint8Array(e*e*4);r.readRenderTargetPixels(d,0,0,e,e,g),r.setRenderTarget(null),d.dispose();let x=document.createElement("canvas");x.width=x.height=e;let m=x.getContext("2d"),p=m.createImageData(e,e);for(let v=0;v<e;v++)for(let _=0;_<e;_++){let y=((e-1-v)*e+_)*4,T=(v*e+_)*4;for(let E=0;E<3;E++){let C=g[y+E]/255;p.data[T+E]=255*(C<=.0031308?C*12.92:1.055*Math.pow(C,1/2.4)-.055)}p.data[T+3]=g[y+3]}return m.putImageData(p,0,0),this.pc[i]=x.toDataURL()}},Vx=[0,1,2,3,4,5,6,7];var Bl={};zd(Bl,{AU:()=>gi,ac_:()=>Xx,duck:()=>Nl,mix:()=>xd,music:()=>ya,rate:()=>Ol,sfx:()=>Ah,wake:()=>Eh});var Hx=globalThis.NetDB,_e=null,va,Ul,_a,as,xa={},Th={},Fl=null,Di=null,vd=!1,wh={},gi={bgm:+(localStorage.getItem("bb_bgm")??.7),se:+(localStorage.getItem("bb_se")??1),vo:+(localStorage.getItem("bb_vo")??1)},Gx=()=>{try{return Hx.vol.get()}catch{return 1}};function Eh(){if(_e){_e.state!=="running"&&_e.resume().catch(()=>{});return}let n=window.AudioContext||window.webkitAudioContext;n&&(_e=new n,as=_e.createDynamicsCompressor(),as.threshold.value=-8,as.knee.value=6,as.ratio.value=8,as.attack.value=.002,as.release.value=.16,va=_e.createGain(),va.connect(as),as.connect(_e.destination),Ul=_e.createGain(),Ul.connect(va),_a=_e.createGain(),_a.connect(va),xd(),Wx(),Fl&&ya(Fl))}function xd(){if(_e){va.gain.value=Gx(),Ul.gain.value=gi.se,_a.gain.setTargetAtTime(gi.bgm*.55,_e.currentTime,.05);for(let n of["bgm","se","vo"])try{localStorage.setItem("bb_"+n,gi[n])}catch{}}}async function _d(n){let t=await fetch("bomber/s/"+n);if(!t.ok)throw 0;return _e.decodeAudioData(await t.arrayBuffer())}async function Wx(){try{Th=await(await fetch("bomber/s/fx.json")).json(),xa.fx=await _d("fx.mp3"),vd=!0}catch{}}function Ah(n,t={}){if(!_e||!vd||!gi.se)return;let e=Th[n];if(!e)return;let i=_e.currentTime+(t.d||0),s=t.g??.035;if(wh[n]&&i-wh[n]<s)return;wh[n]=i;let r=_e.createBufferSource();r.buffer=xa.fx,r.playbackRate.value=(t.r||1)*(e[3]?1+(Math.random()-.5)*e[3]:1);let a=_e.createGain();a.gain.value=(t.v??1)*(e[2]??1),r.connect(a);let o=a;if(t.x&&_e.createStereoPanner){let l=_e.createStereoPanner();l.pan.value=Math.max(-.8,Math.min(.8,t.x)),a.connect(l),o=l}o.connect(Ul),r.start(i,e[0],e[1])}function Nl(n,t){if(!_e)return;let e=_a.gain,i=_e.currentTime;e.cancelScheduledValues(i),e.setTargetAtTime(gi.bgm*.55*(1-n),i,.02),e.setTargetAtTime(gi.bgm*.55,i+t,.25)}async function ya(n){if(Fl=n,!!_e&&!(Di&&Di.n===n)){if(Di){let t=Di;Di=null,t.g.gain.setTargetAtTime(0,_e.currentTime,.18),setTimeout(()=>{try{t.s.stop()}catch{}},900)}if(n)try{if(xa[n]||(xa[n]=await _d("m_"+n+".mp3")),Fl!==n||Di)return;let t=_e.createBufferSource(),e=_e.createGain();t.buffer=xa[n];let i=Th["~"+n];i?(t.loop=!0,t.loopStart=i[0],t.loopEnd=i[1]):t.loop=!0,t.connect(e),e.connect(_a),e.gain.value=1,t.start(0,i?i[0]:0),Di={n,s:t,g:e}}catch{}}}function Ol(n){Di&&_e&&Di.s.playbackRate.setTargetAtTime(n,_e.currentTime,.3)}var Xx=()=>_e;var Ch=[{s:["\u3044\u3063\u3061\u3087 \u3084\u308B\u304B\uFF01","\u306F\u3089\u3054\u3057\u3089\u3048\u306F \u3059\u3093\u3060\u305E"],i:["\u304A\u3063\u3001\u3044\u3044\u3082\u3093 \u3072\u308D\u3063\u305F\uFF01","\u3053\u308C\u3067 \u3082\u3046\u4E00\u6BB5 \u5F37\u3044\u305E"],k:["\u307D\u3093\u3063\u3068 \u3044\u305F\u3060\u304D\uFF01","\u3059\u304D\u3060\u3089\u3051 \u3060\u3063\u305F\u305E"],d:["\u3042\u308A\u3083\u301C\uFF01","\u3057\u3063\u307D\u304C \u3053\u3052\u305F\u2026"],w:["\u3088\u3057\u3001\u307E\u305A \u4E00\u672C\uFF01","\u3078\u3078\u3093\u3001\u3069\u3093\u306A\u3082\u3093\u3060\u3044"],v:["\u4ECA\u65E5\u306E \u3070\u3093\u3081\u3057\u306F \u3054\u3061\u305D\u3046\u3060\uFF01"],l:["\u3064\u304E\u306F \u307E\u3051\u306A\u3044\u305E\u2026"],p:["\u5143\u6C17\u3067 \u98DF\u3044\u3057\u3093\u307C\u3046\u3002\u8003\u3048\u308B\u3088\u308A \u5148\u306B \u8D70\u308B"]},{s:["\u30DF\u30DF\u304B\u3089 \u306B\u3052\u3089\u308C\u308B\uFF1F","\u307E\u3051\u306A\u3044\u3093\u3060\u304B\u3089\uFF01"],i:["\u304B\u308F\u3044\u3044\uFF01 \u3082\u3089\u3046\u306D","\u3075\u3075\u3001\u3068\u304F\u3057\u3061\u3083\u3063\u305F"],k:["\u3054\u3081\u3093\u306D\uFF1F","\u3074\u3087\u3093\u3068 \u304B\u308F\u3057\u3066 \u3069\u3063\u304B\u3093\uFF01"],d:["\u304D\u3083\u3063\uFF01\uFF1F","\u8033\u304C \u307A\u3057\u3083\u3093\u3053\u301C"],w:["\u3084\u3063\u305F\u3041\uFF01 \u307F\u3066\u305F\uFF1F","\u307E\u305A\u306F \u30DF\u30DF\u306E \u52DD\u3061\uFF01"],v:["\u3044\u3061\u3070\u3093\u9AD8\u304F \u3068\u3079\u305F\u306E\u306F \u30DF\u30DF\uFF01"],l:["\u3046\u3045\u2026 \u3082\u3046\u4E00\u56DE\uFF01"],p:["\u8CA0\u3051\u305A\u304E\u3089\u3044\u3002\u3044\u3064\u3082 \u3072\u3068\u3064\u5148\u306E \u5834\u6240\u3092 \u898B\u3066\u3044\u308B"]},{s:["\u30B1\u30ED\u3063\u3068 \u52DD\u3064\u3088\u301C","\u306E\u3093\u3073\u308A \u3044\u3053\u3046\u306D\u3047"],i:["\u304A\u3049\u301C \u3059\u3079\u3059\u3079","\u30E9\u30C3\u30AD\u301C"],k:["\u3042\u3089\u3089\u3001\u305D\u3053 \u51FA\u53E3\u3058\u3083\u306A\u3044\u3088","\u3069\u304B\u3093\u3068 \u3044\u3063\u305F\u306D\u3047"],d:["\u3072\u3047\u301C","\u307F\u305A\u305F\u307E\u308A\u304C \u604B\u3057\u3044\u2026"],w:["\u3075\u3041\u2026 \u52DD\u3063\u3061\u3083\u3063\u305F","\u306E\u3093\u3073\u308A\u3082 \u308F\u308B\u304F\u306A\u3044\u306D\u3047"],v:["\u96E8\u306E\u65E5\u306F \u307C\u304F\u306E\u65E5\u306A\u3093\u3060\u301C"],l:["\u307E\u3001\u3044\u3063\u304B\u301C\u3002\u3088\u304F\u306A\u3044\uFF01"],p:["\u306E\u3093\u3073\u308A\u5C4B\u3002\u3067\u3082 \u3042\u305B\u3089\u306A\u3044\u304B\u3089 \u306A\u304B\u306A\u304B \u8CA0\u3051\u306A\u3044"]},{s:["\u8A08\u7B97\u306F \u7D42\u308F\u3063\u3066\u3044\u308B","\u51B7\u9759\u306B \u3044\u3053\u3046"],i:["\u4E88\u5B9A\u3069\u304A\u308A\u3060","\u3053\u308C\u3067 \u9078\u629E\u80A2\u304C \u5897\u3048\u305F"],k:["\u305D\u3053\u3078 \u6765\u308B\u3068 \u601D\u3063\u3066\u3044\u305F","\u9000\u8DEF\u306F \u4E09\u624B\u524D\u306B \u6D88\u3057\u305F"],d:["\u8A08\u7B97\u304C\u2026 \u3061\u304C\u3046\uFF01\uFF1F","\u307C\u304F\u306E \u6C37\u304C \u3068\u3051\u305F\u2026"],w:["\u5F53\u7136\u306E \u7D50\u679C\u3060","\u2026\u3046\u308C\u3057\u304F\u306A\u3093\u304B \u306A\u3044\u305E"],v:["\u304D\u307F\u305F\u3061\u306E \u304A\u304B\u3052\u3067 \u3044\u3044\u8A18\u9332\u304C \u3068\u308C\u305F"],l:["\u304F\u3063\u2026 \u5F0F\u3092 \u898B\u76F4\u3057\u3066\u304F\u308B"],p:["\u8A08\u7B97\u305A\u304D\u306E \u98DB\u884C\u58EB\u3002\u307B\u3081\u3089\u308C\u308B\u3068 \u5F31\u3044"]},{s:["\u307B\u3001\u307B\u3093\u3068\u306B \u3084\u308B\u306E\u2026\uFF1F","\u30D8\u30EB\u30E1\u30C3\u30C8 \u3088\u3057\uFF01"],i:["\u308F\u308F\u3063\u3001\u3044\u3044\u306E\u304B\u306A","\u3048\u3078\u3078\u2026 \u3072\u308D\u3063\u3061\u3083\u3063\u305F"],k:["\u3042\u3063\u3001\u3042\u305F\u3063\u3061\u3083\u3063\u305F\uFF01\uFF1F","\u3054\u3001\u3054\u3081\u3093\uFF01 \u3067\u3082 \u3084\u3063\u305F\uFF01"],d:["\u3084\u3063\u3071\u308A\u3043\u301C\uFF01","\u3042\u306A\u304C \u3042\u3063\u305F\u3089 \u5165\u308A\u305F\u3044\u2026"],w:["\u3048\u2026 \u307C\u304F\u304C \u52DD\u3063\u305F\u306E\uFF01\uFF1F","\u3084\u3001\u3084\u3063\u305F\u3088\u3049"],v:["\u3086\u3001\u5922\u3058\u3083 \u306A\u3044\u3088\u306D\uFF01\uFF1F"],l:["\u3082\u3063\u3068 \u6DF1\u304F \u307B\u308C\u3070 \u3088\u304B\u3063\u305F\u2026"],p:["\u304A\u304F\u3073\u3087\u3046\u306A \u7A74\u307B\u308A\u540D\u4EBA\u3002\u306B\u3052\u308B\u6642\u3060\u3051 \u5929\u624D"]},{s:["\u3055\u3066\u3001\u5316\u304B\u3057\u5408\u3044\u3068 \u3044\u3053\u3046\u304B","\u304A\u624B\u3084\u308F\u3089\u304B\u306B"],i:["\u3075\u3075\u3001\u3053\u308C\u306F \u3044\u3044\u54C1\u3060","\u3082\u3089\u3063\u3066 \u304A\u304F\u3088"],k:["\u305D\u3063\u3061\u306F \u306B\u305B\u3082\u306E\u306E \u51FA\u53E3\u3055","\u304D\u308C\u3044\u306B \u3072\u3063\u304B\u304B\u3063\u305F\u306D"],d:["\u304A\u3063\u3068\u2026 \u8AAD\u307E\u308C\u305F\u304B","\u9762\u304C \u308F\u308C\u3066\u3057\u307E\u3046"],w:["\u30B3\u30F3\u3001\u3068 \u4E00\u672C","\u307E\u3060 \u672C\u6C17\u3058\u3083 \u306A\u3044\u3088\uFF1F"],v:["\u305C\u3093\u3076 \u624B\u306E\u3072\u3089\u306E \u4E0A\u3060\u3063\u305F\u306D"],l:["\u2026\u3053\u306E \u501F\u308A\u306F \u500D\u3067 \u8FD4\u305D\u3046"],p:["\u3044\u305F\u305A\u3089\u597D\u304D\u3002\u306B\u3052\u9053\u306B \u308F\u306A\u3092 \u3057\u304B\u3051\u308B\u306E\u304C \u8DA3\u5473"]},{s:["\u6D3E\u624B\u306B \u4E0A\u3052\u308B\u305C\uFF01","\u706B\u306E\u7528\u5FC3\uFF1F \u77E5\u3089\u306D\u3047\u306A\uFF01"],i:["\u3044\u3044\u706B\u85AC\u3060\uFF01","\u3053\u3044\u3064\u306F \u71C3\u3048\u308B\u305C\uFF01"],k:["\u305F\u30FC\u307E\u3084\u30FC\uFF01","\u3069\u3046\u3060\u3001\u7279\u5927\u306E \u4E00\u767A\u3060\uFF01"],d:["\u3061\u3063\u3001\u3057\u3051\u3063\u3066\u3084\u304C\u308B\uFF01","\u591C\u7A7A\u306B\u2026 \u6563\u3063\u305F\u305C\u2026"],w:["\u4E00\u756A\u661F\u3001\u3044\u305F\u3060\u304D\uFF01","\u307E\u3060\u307E\u3060 \u4E0A\u3052\u308B\u305C\uFF01"],v:["\u4ECA\u591C\u306E \u4E3B\u5F79\u306F \u3053\u306E \u30D2\u30CE\u69D8\u3060\uFF01"],l:["\u304F\u305D\u3063\u3001\u706B\u85AC\u304C \u8DB3\u308A\u306D\u3047\uFF01"],p:["\u82B1\u706B\u5E2B\u306E \u3042\u3068\u3068\u308A\u3002\u5927\u304D\u3044\u97F3\u304C \u5927\u597D\u304D"]},{s:["\u30AC\u30AA\u30FC\uFF01\uFF01","\u305C\u3093\u3076 \u3075\u307F\u3064\u3076\u3059\uFF01"],i:["\u3064\u3088\u304F \u306A\u3063\u305F\uFF01 \u30AC\u30AA\uFF01","\u3082\u3050\u3082\u3050\u2026 \u98DF\u3079\u7269\u3058\u3083\u306A\u3044"],k:["\u30AC\u30AA\u306E \u706B\u3060\uFF01","\u3069\u3059\u30FC\u3093\uFF01"],d:["\u30AC\u3001\u30AC\u30AA\u30A9\u2026","\u305C\u3064\u3081\u3064 \u3057\u3061\u3083\u3046\u2026"],w:["\u30AC\u30AA\u306E \u52DD\u3061\uFF01 \u30AC\u30AA\uFF01","\u3082\u3063\u3068 \u6765\u3044\uFF01"],v:["\u30AC\u30AA\u304C \u3044\u3061\u3070\u3093 \u3064\u3088\u3044\uFF01\uFF01"],l:["\u304A\u306A\u304B \u3059\u3044\u305F\u2026 \u304B\u3048\u308B"],p:["\u3058\u3076\u3093\u3092 \u672C\u7269\u306E \u6050\u7ADC\u3060\u3068 \u601D\u3063\u3066\u3044\u308B \u5C0F\u3055\u3044\u5B50"]}],os=(n,t)=>{let e=Ch[n][t];return e[Math.random()*e.length|0]};var yd="bb_rec",xn=[["\u706B\u82B1\u898B\u7FD2\u3044",0],["\u5C0E\u706B\u7DDA",60],["\u706B\u85AC\u756A",150],["\u82B1\u706B\u5E2B",280],["\u7206\u5E2B",450],["\u5927\u7206\u5E2B",660],["\u540D\u4EBA",920],["\u7206\u708E\u738B",1250]],qx={g:0,w:0,st:0,bst:0,k:0,rp:0,ch:{},on:[0,0],lv:[[0,0],[0,0],[0,0]]},Ft=Object.assign(JSON.parse(JSON.stringify(qx)),(()=>{try{let n=JSON.parse(localStorage.getItem(yd)||"{}");for(let t of["g","w","st","bst","k","rp"])Number.isFinite(n[t])||delete n[t];return n}catch{return{}}})()),ba=n=>{let t=0;for(;t<xn.length-1&&n>=xn[t+1][1];)t++;return t};function bd(n){let t=Ft.rp,e=ba(t);Ft.g++,Ft.k+=n.kills||0;let i=Ft.ch[n.ch]||(Ft.ch[n.ch]=[0,0]);i[0]++,n.kind<3?Ft.lv[n.kind][0]++:Ft.on[0]++;let s;if(n.win){Ft.w++,i[1]++,n.kind<3?Ft.lv[n.kind][1]++:Ft.on[1]++,Ft.st++,Ft.bst=Math.max(Ft.bst,Ft.st),s=[12,20,30,34][n.kind]+(n.n-2)*4+Math.min(10,(Ft.st-1)*3);let r=[150,450,1e9,1e9][n.kind];Ft.rp+s>r&&(s=Math.max(Ft.rp<r?r-Ft.rp:2,0))}else{Ft.st=0,s=-Math.min(Ft.rp,[8,10,8,12][n.kind]);let r=xn[e][1];Ft.rp+s<r&&e<3&&(s=r-Ft.rp)}Ft.rp+=s;try{localStorage.setItem(yd,JSON.stringify(Ft))}catch{}return{d:s,from:t,to:Ft.rp,k0:e,k1:ba(Ft.rp),st:Ft.st}}var Qn=globalThis.NetDB,ye=(n,t=document)=>t.querySelector(n),an=(n,t=document)=>[...t.querySelectorAll(n)],In=n=>String(n??"").replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Md=new URLSearchParams(location.search),Yx=Qn.LOCAL,we,Bs,kl,ls,Wn,on,_n=(n,t)=>Vt.sfx(n,t),ks=()=>matchMedia("(pointer:coarse)").matches,Ph=["\u5F31\u3044","\u666E\u901A","\u5F37\u3044"],ve={i:0,show:!ks()};function cs(n,t="",e){let i=document.createElement("div");i.className="big "+t,i.innerHTML=`<span${e?` style="--c:${e}"`:""}>${In(n)}</span>`,kl.querySelectorAll(".big").forEach(s=>s.remove()),kl.append(i),setTimeout(()=>i.remove(),t==="cnt"?900:t==="win"?3300:t==="go"?900:t==="warn"?2200:1500)}q.nm=n=>ms(n);function Rr(n,t,e=0){let i=()=>{let s=ye(`.pc[data-p="${n}"]`);if(!s)return;let r=ye(".say",s);r.textContent=t,r.classList.remove("on"),r.offsetWidth,r.classList.add("on")};e?setTimeout(i,e*1e3):i()}q.ko=(n,t)=>{let e=ye(`.pc[data-p="${t}"]`);if(e&&e.classList.add("ko"),n){let i=ye(`.pc[data-p="${n}"]`);i&&(i.classList.remove("hit"),i.offsetWidth,i.classList.add("hit"))}};q.kos=()=>an(".pc").forEach(n=>n.classList.remove("ko","hit"));function Sd(){we=ye("#ui"),Bs=ye("#hud"),kl=ye("#fxl"),ls=ye("#touch"),Wn=q.g,on=q.fr,an("[data-k]",ls).forEach(n=>{let t=n.dataset.k;if(t==="m"){n.onclick=()=>q.pause();return}let e=s=>{s.preventDefault(),Vt.wake(),fn[t]=1,Dn[t]=1,n.classList.add("p")},i=s=>{s.preventDefault(),fn[t]=0,n.classList.remove("p")};n.addEventListener("pointerdown",e);for(let s of["pointerup","pointercancel","pointerleave"])n.addEventListener(s,i)}),$x(),we.addEventListener("pointermove",n=>{if(n.pointerType==="mouse"&&ve.show){let t=n.target.closest("[data-nav]"),e=Ui(),i=t?e.indexOf(t):-1;i>=0&&i!==ve.i&&(ve.i=i,Fi())}}),document.addEventListener("visibilitychange",()=>{let n=q.AUD.ac_();n&&(document.hidden?n.suspend():n.resume())}),q.layout()}function $x(){let n=ye(".sz",ls),t=ye(".kn",ls),e=ye(".rg",ls),i=null,s,r,a=(l,c)=>{for(let u of"lrud")fn[u]=0;l<0&&(fn.l=1),l>0&&(fn.r=1),c<0&&(fn.u=1),c>0&&(fn.d=1)};n.addEventListener("pointerdown",l=>{l.preventDefault(),Vt.wake(),i=l.pointerId,n.setPointerCapture(i);let c=n.getBoundingClientRect();s=l.clientX,r=l.clientY,e.style.left=s-c.left+"px",e.style.top=r-c.top+"px",e.classList.add("on")}),n.addEventListener("pointermove",l=>{if(l.pointerId!==i)return;let c=l.clientX-s,u=l.clientY-r,h=Math.hypot(c,u);if(h>46){s+=c*(1-46/h),r+=u*(1-46/h),c*=46/h,u*=46/h;let g=n.getBoundingClientRect();e.style.left=s-g.left+"px",e.style.top=r-g.top+"px"}if(t.style.transform=`translate(${c}px,${u}px)`,h<11){a(0,0);return}let f=Math.abs(c),d=Math.abs(u);f>d*2.1?a(Math.sign(c),0):d>f*2.1?a(0,Math.sign(u)):a(Math.sign(c),Math.sign(u))});let o=l=>{l.pointerId===i&&(i=null,a(0,0),t.style.transform="",e.classList.remove("on"))};n.addEventListener("pointerup",o),n.addEventListener("pointercancel",o)}var Ui=()=>an("[data-nav]",we).filter(n=>!n.disabled&&n.offsetParent!==null);function Fi(){let n=Ui();ve.i=Xt(ve.i,0,Math.max(0,n.length-1)),n.forEach((t,e)=>t.classList.toggle("f",e===ve.i&&ve.show))}function Sa(){let n=Ui();if(!n.length)return;let t=dn.any;if(!t||document.activeElement?.tagName==="INPUT")return;if(q.scr==="lobby"&&!R.solo){let s=new Set;for(let o in R.local){let l=R.players[o];l&&l.ok&&s.add(R.local[o].dev)}let r=Object.entries(dn).filter(([o])=>s.has(o)).map(([,o])=>o);if(!r.length)return;let a=o=>Xt(r.reduce((l,c)=>l+(c[o]||0),0),-1,1);t={px:a("px"),py:a("py"),pa:r.some(o=>o.pa),pst:!1}}let e=n[ve.i]||n[0];if(Sa.wait>performance.now())return;if((t.px||t.py)&&!ve.show){ve.show=!0,Fi();return}if(t.px&&e.dataset.lr!=null){zl(e,t.px);return}if(t.px||t.py){let s=e.getBoundingClientRect(),r=-1,a=1e9;n.forEach((o,l)=>{if(l===ve.i)return;let c=o.getBoundingClientRect(),u=Math.max(0,Math.max(c.left-s.right,s.left-c.right)),h=Math.max(0,Math.max(c.top-s.bottom,s.top-c.bottom)),f=(c.left+c.right-s.left-s.right)/2,d=(c.top+c.bottom-s.top-s.bottom)/2;if(t.px?Math.sign(f)!==t.px||u<1&&Math.abs(f)<8||h>0&&Math.abs(d)>s.height:Math.sign(d)!==t.py||h<1&&Math.abs(d)<s.height*.5)return;let g=t.px?u+Math.abs(d)*3+Math.abs(f)*.1:h*1.5+u*2+Math.abs(f)*.3;g<a&&(a=g,r=l)}),r>=0&&(ve.i=r,_n("ui"),n[r].scrollIntoView({block:"nearest"}),Fi())}if(t.pa){if(!ve.show){ve.show=!0,Fi();return}_n("ok"),e.click();return}let i=t.pst;for(let s in dn)s.startsWith("gp")&&dn[s].pbb&&(i=!0);if(i&&!(q.scr==="lobby"&&!R.solo)){let s=ye("[data-back]",we);s&&(_n("back"),s.click())}}function zl(n,t){_n("ui"),n.dispatchEvent(new CustomEvent("lr",{detail:t}))}function Ni(n,t=""){we.hidden=!1,we.className=t,we.innerHTML=n;for(let e of an("[data-lr]",we))for(let i of an(".ar",e))i.addEventListener("click",s=>{s.stopPropagation(),zl(e,+i.dataset.d)});Fi(),Sa.wait=performance.now()+120}var be=(n,t)=>an(n,we).forEach(e=>e.addEventListener("click",t));function Oi(n){q.scr=n,Bs.hidden=n!=="game"&&n!=="pause",ls.hidden=!0,document.body.dataset.s=n,kl.innerHTML="",n!=="game"&&n!=="pause"?Wn.dim=n==="title"?.62:.3:Wn.dim=1,q.tick=null,on.set([]),q.layout()}q.layout=()=>{if(!Wn)return;let n=innerWidth,t=innerHeight,e=n/t,i=q.scr==="game"||q.scr==="pause",s=parseFloat(getComputedStyle(document.documentElement).fontSize);document.body.classList.toggle("pt",e<1.05);let r=Wn.in;if(!i)r.l=r.r=r.t=r.b=0,q.scr==="title"&&(r.b=-t*.1,r.l=r.r=-n*.12);else if(e<1.05)r.l=r.r=-n*.015,r.t=s*7.6,r.b=ks()?t*.3:s*1;else{let a=s*10.4;r.l=r.r=Math.max(0,Math.min(a,(n-t*1.3)/2+s)),r.t=s*.4,r.b=-t*.012,n-2*a<t*1&&(r.l=r.r=a*.85)}Wn.lay()};var Zx=()=>[0,1,2,3,4,5,6,7].sort(()=>Math.random()-.5).slice(0,4),Rh=null;q.title=()=>{Oi("title"),Rh=Rh||Zx(),R.solo=0,ve.i=0,q.AUD.music("menu");let n=ba(Ft.rp);Ni(`<div class="ti"><h1 class="logo"><i>\u30C9\u30C3\u30AB\u30F3</i><b>\u3072\u308D\u3070</b></h1><div class="mn">
 <button class="bt hot" data-nav data-a="solo"><b>\u3072\u3068\u308A\u3067 \u904A\u3076</b><small>\u76F8\u624B\u306F \u30B3\u30F3\u30D4\u30E5\u30FC\u30BF\u30FC</small></button><button class="bt" data-nav data-a="local"><b>\u307F\u3093\u306A\u3067 \u904A\u3076</b><small>\u3053\u306E\u753B\u9762\u3067 2\u301C4\u4EBA</small></button><button class="bt" data-nav data-a="online"><b>\u30AA\u30F3\u30E9\u30A4\u30F3</b><small>\u90E8\u5C4B\u3092 \u4F5C\u308B\u30FB\u53CB\u3060\u3061\u3092 \u62DB\u5F85</small></button>
 <div class="sub"><button class="ln" data-nav data-a="rec">\u8A18\u9332</button><button class="ln" data-nav data-a="help">\u904A\u3073\u65B9</button><button class="ln" data-nav data-a="set">\u8A2D\u5B9A</button><a class="ln" data-nav href="index.html">\u30B2\u30FC\u30E0\u4E00\u89A7</a></div></div>${Ft.g?`<div class="rk"><b>${xn[n][0]}</b><span>${Ft.w}\u52DD ${Ft.g-Ft.w}\u6557${Ft.st>1?`\u30FB${Ft.st}\u9023\u52DD\u4E2D`:""}</span></div>`:""}</div>`,"scr"),be("[data-a=solo]",()=>{R.solo=1,ps(Qn.mem(),"L"+Math.random().toString(36).slice(2,6),!0)}),be("[data-a=local]",()=>{R.solo=0,ps(Qn.mem(),"L"+Math.random().toString(36).slice(2,6),!0)}),be("[data-a=online]",()=>{R.err="",q.online()}),be("[data-a=rec]",q.recs),be("[data-a=help]",()=>q.help()),be("[data-a=set]",()=>q.sets());let t=["grin","n","smug","focus"],e=()=>{let s=innerWidth,r=innerHeight,a=s<r,o=a?Math.min(s*.4,r*.25):r*.46,l=a?[.2,.8,.42,.62]:[.09,.36,.215,.475],c=a?[.42,.42,.47,.4]:[.99,.99,1.06,.9];on.set(Rh.map((u,h)=>({id:"t"+h,who:u,x:s*l[h],y:r*c[h],z:[0,0,200,-200][h],s:o*[1,1,1.12,.86][h],yaw:[.35,-.15,.12,-.35][h],ex:t[h],act:h===2?"win2":"",dim:0})))};e();let i=0;q.tick=s=>{if(e(),i+=s,i>3.4){i=0;let r=Math.random()*4|0;r!==2&&on.say("t"+r,["wow","happy","wink","grin"][Math.random()*4|0],["taunt","cheer","item"][Math.random()*3|0])}}};var Vl=()=>{let n=R.meta,t=Object.entries(R.players).filter(([,a])=>!a.cpu).sort((a,o)=>(a[1].t||0)-(o[1].t||0)).slice(0,4),e=n?Xt(n.cpu,0,4-t.length):0,i=t.length>0&&t.every(([,a])=>a.ok),s=t.length+e,r=R.host&&(R.solo?t.length===1&&s>1:i&&s>1)&&n&&n.st==="lobby";return{ps:t,cp:e,all:i,tot:s,can:r,why:t.length?s<2?"\u3042\u30681\u4EBA \u5FC5\u8981\uFF08COM\u3092 \u5165\u308C\u3066\u3082 OK\uFF09":!i&&!R.solo?"\u5168\u54E1\u304C \u6C7A\u5B9A\u3059\u308B\u3068 \u59CB\u3081\u3089\u308C\u308B":n&&n.st!=="lobby"?"\u3044\u307E \u8A66\u5408\u4E2D":R.host?"":"\u90E8\u5C4B\u4E3B\u304C \u59CB\u3081\u308B\u306E\u3092 \u5F85\u3063\u3066\u3044\u307E\u3059":"\u30DC\u30BF\u30F3\u3092 \u62BC\u3057\u3066 \u53C2\u52A0"}},wd=()=>{try{return JSON.parse(localStorage.getItem("bb_sel")||"{}")}catch{return{}}},Jx=n=>{try{localStorage.setItem("bb_sel",JSON.stringify(Object.assign(wd(),n)))}catch{}},Lh=()=>{if(Vl().can){for(let t in R.players)R.players[t].cpu&&R.db.remove(kt("p/"+t));Na()}},Kx=()=>{let n=R.meta;return[{k:"stage",n:"\u30B9\u30C6\u30FC\u30B8",v:[...en.map((t,e)=>e),-1],l:[...en.map(t=>t.name),"\u304A\u307E\u304B\u305B"],c:n.rand?-1:n.stage,d:n.rand?"\u8A66\u5408\u3054\u3068\u306B \u304B\u308F\u308B":en[n.stage].desc},{k:"cpu",n:"COM",v:R.solo?[1,2,3]:[0,1,2,3],l:R.solo?["1\u4EBA","2\u4EBA","3\u4EBA"]:["\u306A\u3057","1\u4EBA","2\u4EBA","3\u4EBA"],c:n.cpu},{k:"lv",n:"COM\u306E \u5F37\u3055",v:[0,1,2],l:Ph,c:n.lv||0},{k:"target",n:"\u52DD\u3061",v:[1,2,3,5],l:["1\u672C","2\u672C \u5148\u53D6","3\u672C \u5148\u53D6","5\u672C \u5148\u53D6"],c:n.target},{k:"time",n:"\u6642\u9593",v:[1,2,3],l:["1\u5206","2\u5206","3\u5206"],c:n.time||2},{k:"ghost",n:"\u3084\u3089\u308C\u305F\u5F8C",v:[0,1],l:["\u898B\u3066\u3044\u308B","\u5916\u304B\u3089 \u6295\u3052\u308B"],c:n.ghost?1:0}]};q.lobby=()=>{let n=R.db,t=R.meta;if(!n||!t)return;let e=q.scr!=="lobby";if(e){if(Oi("lobby"),R.solo&&!Object.keys(R.local).length){let f=wd();R.host&&n.update(kt("m"),{cpu:f.cpu||3,lv:f.lv??1,target:f.target||2,time:f.time||2,stage:f.stage||0,rand:!!f.rand,ghost:0}),Fa("any");let d=Object.keys(R.local)[0];d&&f.ch!=null&&n.update(kt("p/"+d),{char:f.ch})}q.AUD.music("menu"),ve.i=R.solo?99:0}let i=Vl(),s=R.host,r=f=>{let d=i.ps[f];if(d){let[g,x]=d,m=!!R.local[g],p=m&&(R.solo||!x.ok);return`<div class="cd ${x.ok&&!R.solo?"ok":""}" style="--c:${Lr[f]}" data-pid="${g}"><div class="wn" data-ch="${x.char||0}" data-id="${g}"></div><div class="tg">${In(x.name)}</div>${m?R.solo?"":`<button class="x" data-rm="${g}" aria-label="\u306C\u3051\u308B">\xD7</button>`:""}
   <div class="nm" ${m&&R.solo?'data-nav data-lr="ch"':""} data-pid="${g}">${p?'<button class="ar" data-d="-1">\u25C0</button>':""}<b>${si[x.char||0].name}</b>${p?'<button class="ar" data-d="1">\u25B6</button>':""}</div>${R.solo?`<p class="pf">${Ch[x.char||0].p[0]}</p>`:m?`<button class="okb" data-ok="${g}">${x.ok?"\u6C7A\u5B9A\u305A\u307F":"\u3053\u308C\u3067 \u6C7A\u5B9A"}</button>`:`<div class="okb of">${x.ok?"\u6E96\u5099OK":"\u3048\u3089\u3093\u3067\u3044\u307E\u3059"}</div>`}</div>`}if(f-i.ps.length<i.cp){let g=jx(f-i.ps.length,i);return`<div class="cd cpu" style="--c:${Lr[f]}"><div class="wn" data-ch="${g}" data-id="cpu${f}" data-dim="1"></div><div class="tg">COM${f-i.ps.length+1}</div><div class="nm"><b>${si[g].name}</b></div>${R.solo?"":`<div class="okb of">${Ph[t.lv||0]}</div>`}</div>`}return R.solo?"":`<button class="cd no" data-join><span>\uFF0B</span><b>\u53C2\u52A0\u3059\u308B</b><small>${ks()?"\u30BF\u30C3\u30D7":"Space \uFF0F Enter \uFF0F \u30B3\u30F3\u30C8\u30ED\u30FC\u30E9\u30FC\u306E A"}</small></button>`},a=location.origin+location.pathname+"?room="+R.code+(Yx?"&np=local":""),o=Kx().filter(f=>!(R.solo&&f.k==="ghost")),l=!e&&document.activeElement===document.body,c=ve.i,u=e?0:Ui().length;Ni(`<div class="lb ${R.solo?"solo":""}"><header><button class="ln" data-back ${R.solo?"data-nav":""}>\u25C0 \u3082\u3069\u308B</button><h2>${R.solo?"\u3072\u3068\u308A\u3067 \u904A\u3076":R.online?`\u90E8\u5C4B <em>${In(R.code)}</em>`:"\u307F\u3093\u306A\u3067 \u904A\u3076"}</h2>${R.online?`<span class="sh"><button class="ln" data-nav data-a="cp">\u62DB\u5F85\u30EA\u30F3\u30AF\u3092 \u30B3\u30D4\u30FC</button><a class="ln" data-nav target="_blank" rel="noopener" href="https://line.me/R/msg/text/?${encodeURIComponent("\u30C9\u30C3\u30AB\u30F3\u3072\u308D\u3070\u3067 \u904A\u307C\u3046\uFF01 "+a)}">LINE\u3067 \u9001\u308B</a></span>`:""}</header><div class="cds">${[0,1,2,3].map(r).join("")}</div>
 <div class="ru">${o.map(f=>`<div class="rw ${s?"":"off"}" ${s?'data-nav data-lr="'+f.k+'"':""}><span>${f.n}</span>${s?'<button class="ar" data-d="-1">\u25C0</button>':""}<b>${f.l[f.v.indexOf(f.c)]??""}</b>${s?'<button class="ar" data-d="1">\u25B6</button>':""}${f.d?`<small>${f.d}</small>`:""}</div>`).join("")}</div>
 <footer><p>${i.why}</p>${s?`<button class="bt hot go" data-nav data-go ${i.can?"":"disabled"}><b>\u59CB\u3081\u308B</b></button>`:""}</footer></div>`,"scr"),e&&R.solo?(ve.i=Ui().findIndex(f=>f.dataset.go!=null),Fi()):!e&&Ui().length,i.can&&!q.wc&&!R.solo&&(ve.i=Ui().findIndex(f=>f.dataset.go!=null),Fi()),q.wc=i.can,be("[data-back]",()=>{yi("")}),be("[data-go]",()=>{R.solo&&Jx({ch:Xe(Object.keys(R.local)[0]),cpu:t.cpu,lv:t.lv,target:t.target,time:t.time,stage:t.stage,rand:!!t.rand}),Lh()}),be("[data-join]",()=>{let f=new Set(Object.values(R.local).map(d=>d.dev));Fa(ks()?"touch":f.has("kb1")?"kb2":"kb1")}),be("[data-ok]",f=>{let d=f.currentTarget.dataset.ok;n.update(kt("p/"+d),{ok:!R.players[d].ok}),_n("ok"),Td(d)}),be("[data-rm]",f=>lc(f.currentTarget.dataset.rm)),be("[data-a=cp]",f=>{let d=f.currentTarget,g=()=>{d.textContent="\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F"};try{navigator.clipboard.writeText(a).then(g,()=>prompt("\u3053\u306E\u30EA\u30F3\u30AF\u3092 \u9001\u3063\u3066\u304F\u3060\u3055\u3044",a))}catch{prompt("\u3053\u306E\u30EA\u30F3\u30AF\u3092 \u9001\u3063\u3066\u304F\u3060\u3055\u3044",a)}}),an(".nm",we).forEach(f=>f.addEventListener("lr",d=>Ih(f.dataset.pid,d.detail))),an(".nm[data-lr]",we).forEach(f=>f.addEventListener("click",()=>{ve.i=Ui().findIndex(d=>d.dataset.go!=null),Fi()})),R.solo||an(".nm .ar",we).forEach(f=>f.addEventListener("click",()=>Ih(f.parentElement.dataset.pid,+f.dataset.d))),an(".rw[data-lr]",we).forEach(f=>{f.addEventListener("lr",d=>{let g=o.find(p=>p.k===f.dataset.lr),x=(g.v.indexOf(g.c)+d.detail+g.v.length)%g.v.length,m=g.v[x];n.update(kt("m"),g.k==="stage"?m<0?{rand:!0,stage:0}:{rand:!1,stage:m}:{[g.k]:m})}),f.addEventListener("click",()=>zl(f,1))}),q.tick=()=>{let f=[];for(let d of an(".wn",we)){let g=d.getBoundingClientRect();g.width&&f.push({id:d.dataset.id,who:+d.dataset.ch,x:g.left+g.width/2,y:g.bottom-g.height*.05,s:Math.min(g.height*.8,g.width*.98),yaw:d.dataset.dim?-.2:.12,ex:"n",dim:0})}on.set(f)},q.tick();let h=t.rand?1:en[t.stage].look;Wn.want!==h&&Wn.stage(h).catch(()=>{})};var jx=(n,t)=>{let e=new Set(t.ps.map(([,s])=>s.char||0)),i=0;for(let s=0;;s++){for(;e.has(i);)i++;if(s===n)return i;e.add(i)}},Ih=(n,t)=>{let e=R.players[n];if(!e||e.ok&&!R.solo)return;let i=((e.char||0)+t+si.length)%si.length;R.db.update(kt("p/"+n),{char:i}),_n("ui"),setTimeout(()=>on.say(n,"happy","land",.5),30)},Td=n=>{let t=R.players[n];t&&t.ok&&(on.say(n,"happy","cheer",1.4),_n("vo_s"+(t.char||0)))};function Ed(){if(!(!R.meta||R.meta.st!=="lobby"||R.solo))for(let n in dn){if(n==="any"||n==="touch")continue;let t=dn[n],e=Object.keys(R.local).find(a=>R.local[a].dev===n);if(!e){t.pa&&(Vt.wake(),Fa(n),t.pa=!1);continue}let i=R.players[e];if(!i)continue;let s=n.startsWith("gp");if(s&&t.pst&&Vl().can){Lh();return}let r=s?t.pbb:t.pst;if(i.ok){r&&(R.db.update(kt("p/"+e),{ok:!1}),_n("back"));continue}t.px&&Ih(e,t.px),t.pa&&(t.pa=!1,R.db.update(kt("p/"+e),{ok:!0}),_n("ok"),Td(e),Sa.wait=performance.now()+250),r&&lc(e)}}q.online=()=>{Oi("online"),R.solo=0,ve.i=0;let n=(()=>{try{return Qn.open("bomber")}catch{return null}})(),t=Md.get("room");!n&&!R.err&&(R.err="\u901A\u4FE1\u306E \u6E96\u5099\u304C \u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u30CD\u30C3\u30C8\u306E \u3064\u306A\u304C\u308A\u3092 \u78BA\u304B\u3081\u3066\u3001\u958B\u304D\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let e=(R.rooms||[]).filter(o=>o.st==="lobby"&&(o.n||0)<4).slice(0,6);Ni(`<div class="on"><header><button class="ln" data-nav data-back>\u25C0 \u3082\u3069\u308B</button><h2>\u30AA\u30F3\u30E9\u30A4\u30F3</h2></header>${R.err?`<p class="er">${In(R.err)}</p>`:""}<div class="g2"><section><label>\u540D\u524D<input id="nm" maxlength="10" value="${In(R.name)}"></label><button class="bt hot" data-nav data-a="mk"><b>\u90E8\u5C4B\u3092 \u4F5C\u308B</b><small>\u62DB\u5F85\u30EA\u30F3\u30AF\u3092 \u53CB\u3060\u3061\u306B \u9001\u308C\u308B</small></button><div class="cdn"><input id="cd" maxlength="4" placeholder="\u30B3\u30FC\u30C9" value="${In(t?t.toUpperCase().slice(0,4):"")}"><button class="bt" data-nav data-a="jn"><b>\u5165\u308B</b></button></div></section><section><h3>\u3044\u307E \u958B\u3044\u3066\u3044\u308B \u90E8\u5C4B</h3>${e.length?e.map(o=>`<button class="rm" data-nav data-room="${In(o.code)}"><b>${In(o.host)}</b><span>${o.n||0} / 4\u4EBA</span></button>`).join(""):'<p class="mt">\u3044\u307E\u306F \u3042\u308A\u307E\u305B\u3093\u3002\u90E8\u5C4B\u3092 \u4F5C\u308B\u3068\u3001\u3053\u3053\u306B \u51FA\u307E\u3059\u3002</p>'}</section></div></div>`,"scr");let i=ye("#nm",we),s=()=>{R.name=Qn.name.set(i.value)||R.name};i.onchange=s,be("[data-back]",()=>{R.err="",q.title()});let r="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";be("[data-a=mk]",()=>{if(s(),!n)return q.online();R.err="";let o="";for(let l=0;l<4;l++)o+=r[Math.random()*r.length|0];ps(n,o,!0)});let a=()=>{if(s(),!n)return q.online();let o=(ye("#cd",we).value||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(o.length!==4)return R.err="\u30B3\u30FC\u30C9\u306F 4\u6587\u5B57\u3067\u3059\u3002",q.online();R.err="",q.scr="wait",Ni('<div class="on"><h2>\u90E8\u5C4B\u306B \u5165\u3063\u3066\u3044\u307E\u3059\u2026</h2><button class="ln" data-nav data-back>\u3084\u3081\u308B</button></div>',"scr"),be("[data-back]",()=>yi("")),ps(n,o,!1)};be("[data-a=jn]",a),be("[data-room]",o=>{ye("#cd",we).value=o.currentTarget.dataset.room,a()}),an("input",we).forEach(o=>o.addEventListener("keydown",l=>{l.stopPropagation(),l.key==="Enter"&&(o.blur(),o.id==="cd"&&a())})),n&&!R.roomsOff&&(R.roomsOff=Qn.lobby.watch(o=>{let l=JSON.stringify(R.rooms);R.rooms=o.filter(c=>c.g==="bomber"),l!==JSON.stringify(R.rooms)&&q.scr==="online"&&document.activeElement.tagName!=="INPUT"&&q.online()})),t&&!q.auto&&n&&(q.auto=1,setTimeout(()=>{q.scr==="online"&&a()},400))};q.game=()=>{Oi("game"),we.hidden=!0,we.innerHTML="";let n=Object.values(R.local).some(t=>t.dev==="touch"||t.dev==="any"&&ks());ls.hidden=!n,q.done=0,Bs.innerHTML='<div class="tm"><b></b><span></span></div>'+L.order.map((t,e)=>`<div class="pc ${(L.order.length<=2?e===0:e%2===0)?"lf":"rt"} r${L.order.length<=2?0:e>>1}" data-p="${t}" style="--c:${Hi(t)}"><div class="fc"><img><img class="k"></div><div class="nb"><b>${In(ms(t))}</b><div class="ws"></div></div><div class="im"></div><div class="say"></div></div>`).join("")+L.order.filter(t=>R.local[t]).map(t=>`<i class="tagp" data-t="${t}" style="--c:${Hi(t)}">${In(R.online||R.solo?"\u3042\u306A\u305F":ms(t))}</i>`).join(""),q.layout(),q.g.size()};function Ad(){if(q.scr!=="game"&&q.scr!=="pause"||!L.sim||!R.meta)return;let n=R.meta,t=ri(),e=Math.max(0,fs-Math.max(0,t)*Ye/1e3),i=Math.ceil(e),s=ye(".tm",Bs);if(!s)return;let r=ye("b",s),a=`${i/60|0}:${String(i%60).padStart(2,"0")}`;r.textContent!==a&&(r.textContent=a,s.classList.toggle("hot",e<=fs-Pr),e<=10&&e>0&&t>0&&Vt.sfx("tick"));let o=`\u7B2C${L.n}\u30E9\u30A6\u30F3\u30C9`;ye("span",s).textContent!==o&&(ye("span",s).textContent=o);for(let l of an(".pc",Bs)){let c=l.dataset.p,u=(n.wins||{})[c]||0,h=L.me[c],f=!!L.dead[c],d=ye("img",l),g=Xe(c),x=ye(".nb b",l),m=ms(c);x.textContent!==m&&(x.textContent=m);let p=on.face(g,"n");d.dataset.u!==String(g)&&(d.dataset.u=g,d.src=p,ye(".k",l).src=on.face(g,"ko")),l.classList.toggle("ko",f);let v=Array.from({length:n.target},(U,w)=>`<i class="${w<u?"y":""}"></i>`).join(""),_=ye(".ws",l);_.dataset.v!==v&&(_.dataset.v=v,_.innerHTML=v);let y=R.states[c],T=h?{f:h.fire,b:h.cap,s:h.spd+1,x:[h.kick&&4,h.pc&&5,h.glove&&7,h.remote&&8,h.line&&9,h.wall&&11,h.curse&&10].filter(Boolean)}:y&&y.i?{f:y.i[0],b:y.i[1],s:y.i[2],x:y.i.slice(3)}:{f:2,b:1,s:1,x:[]},E=[[1,T.f],[2,T.b],[3,T.s]].map(([U,w])=>`<span class="st"><img src="${on.icon(Ma[U])}"><b>${w}</b></span>`).join("")+'<div class="xx">'+T.x.map(U=>`<img src="${on.icon(Ma[U])}">`).join("")+"</div>",C=ye(".im",l);C.dataset.v!==E&&(C.dataset.v=E,C.innerHTML=E)}}q.tags=()=>{for(let n of an(".tagp",Bs)){let t=n.dataset.t,e=_i(t),i=ri();if(!e||L.dead[t]||i>170){n.style.opacity=0;continue}let s=Wn.scr(e.x-7,1.75,e.y-6-.4);n.style.opacity=i>120?Math.max(0,(170-i)/50):1,n.style.transform=`translate(${s[0]}px,${s[1]}px) translate(-50%,-100%)`}};q.pause=()=>{if(q.scr!=="game")return;L.menu=!0,Oi("pause"),q.layout(),_n("ok"),ve.i=0,Ni(`<div class="ps"><h2>\u30E1\u30CB\u30E5\u30FC</h2>${R.online?"<p>\u30AA\u30F3\u30E9\u30A4\u30F3\u306E \u8A66\u5408\u306F \u6B62\u307E\u308A\u307E\u305B\u3093</p>":""}<button class="bt hot" data-nav data-back><b>\u3064\u3065\u3051\u308B</b></button><button class="bt" data-nav data-a="h"><b>\u904A\u3073\u65B9</b></button><button class="bt" data-nav data-a="s"><b>\u8A2D\u5B9A</b></button><button class="bt" data-nav data-a="q"><b>${R.online?"\u90E8\u5C4B\u3092 \u51FA\u308B":"\u8A66\u5408\u3092 \u3084\u3081\u308B"}</b></button></div>`,"scr dk");let n=()=>{L.menu=!1;let t=Bs.innerHTML;q.scr="game",document.body.dataset.s="game",we.hidden=!0,we.innerHTML="",ls.hidden=!Object.values(R.local).some(e=>e.dev==="touch"||e.dev==="any"&&ks()),L.menuGuard=performance.now()+180,q.layout()};q.resume=n,be("[data-back]",n),be("[data-a=q]",()=>{L.menu=!1,yi("")}),be("[data-a=h]",()=>q.help(1)),be("[data-a=s]",()=>q.sets(1))};q.end=()=>{let n=R.meta;if(q.done)return;q.done=1;let t=n.win,e=n.order.slice().sort((h,f)=>(n.wins[f]||0)-(n.wins[h]||0)||((n.kills||{})[f]||0)-((n.kills||{})[h]||0)),i=Object.keys(R.local).filter(h=>n.order.includes(h)),s=null,r=n.order.filter(h=>h[0]==="c").length;i.length===1&&(R.online&&n.order.some(h=>h[0]!=="c"&&!R.local[h])||r)&&(s=bd({win:t===i[0],kind:R.online&&n.order.length-r>1?3:n.lv||0,n:n.order.length,kills:(n.kills||{})[i[0]]||0,ch:Xe(i[0])})),Oi("end"),ve.i=0,q.AUD.music("");let a=i.includes(t);_n(a||i.length>1?"fan":"lose");let o=Xe(t);if(Ni(`<div class="en" style="--c:${Hi(t)}"><div class="et"><span>\u512A\u52DD</span><h2>${In(ms(t))}</h2><p class="ql">\u300C${In(os(o,"v"))}\u300D</p></div><table>${e.map((h,f)=>`<tr class="${h===t?"w":""}"><td>${f+1}</td><td><img src="${on.face(Xe(h),h===t?"happy":"n")}"></td><td>${In(ms(h))}</td><td><b>${n.wins[h]||0}</b>\u672C</td><td><b>${(n.kills||{})[h]||0}</b>\u4EBA \u5012\u3057\u305F</td></tr>`).join("")}</table>
 ${s?`<div class="rp"><div class="rr"><b>${xn[s.k0][0]}</b><i class="${s.d<0?"dn":""}">${s.d>=0?"\uFF0B":"\u2212"}${Math.abs(s.d)}</i>${s.st>1?`<em>${s.st}\u9023\u52DD\uFF01</em>`:""}</div><div class="br"><u></u></div></div>`:""}
 <div class="bs">${R.host?'<button class="bt hot" data-nav data-a="ag"><b>\u3082\u3046\u4E00\u6226</b></button><button class="bt" data-nav data-a="ch"><b>\u3048\u3089\u3073\u76F4\u3059</b></button>':"<p>\u90E8\u5C4B\u4E3B\u304C \u6B21\u3092 \u3048\u3089\u3076\u306E\u3092 \u5F85\u3063\u3066\u3044\u307E\u3059</p>"}<button class="bt" data-nav data-a="q"><b>${R.online?"\u90E8\u5C4B\u3092 \u51FA\u308B":"\u984C\u540D\u3078"}</b></button></div></div>`,"scr"),s){let h=xn[s.k0][1],f=(xn[s.k0+1]||[0,h+300])[1],d=ye(".br u",we),g=x=>Xt((x-h)/(f-h),0,1)*100+"%";d.style.width=g(s.from),setTimeout(()=>{d.style.width=s.k1>s.k0?"100%":g(s.to),_n("ok"),s.k1>s.k0&&setTimeout(()=>{_n("rankup");let x=ye(".rr b",we);x&&(x.textContent=xn[s.k1][0],x.classList.add("up")),cs("\u6607\u6BB5\uFF01 "+xn[s.k1][0],"win","#e08a12")},800)},700)}let l=()=>{},c=()=>{let h=innerWidth,f=innerHeight,d=h<f*1.05,g=e.filter(m=>m!==t),x=[{id:"e"+t,who:o,x:d?h*.5:h*.27,y:d?f*.47:f*1,s:d?f*.29:f*.6,yaw:.15,ex:"happy",act:o%2?"win2":"win"}];g.forEach((m,p)=>x.push({id:"e"+m,who:Xe(m),x:d?h*(.14+p*.36+0):h*(.07+[0,.4,.075][p]),y:d?f*.49:f*(.97-(p===2?.14:0)),z:-300,s:d?f*.13:f*.27,yaw:p===1?-.5:.4,ex:"sad",act:"lose",dim:.18})),d&&g.length>1&&(x[2].x=h*.86),on.set(x)};c(),q.tick=c;let u=h=>{let f=R.db;for(let d in R.players)R.players[d].cpu?f.remove(kt("p/"+d)):f.update(kt("p/"+d),{ok:h&&!!R.local[d]});f.update(kt("m"),{st:"lobby",rd:null,win:null}),R.pub&&R.pub.update({st:"lobby"}),h&&Vl().can&&Lh()};be("[data-a=ag]",()=>u(1)),be("[data-a=ch]",()=>u(0)),be("[data-a=q]",()=>yi(""))};q.recs=()=>{Oi("rec"),ve.i=0;let n=ba(Ft.rp),t=xn[n+1];Ni(`<div class="on"><header><button class="ln" data-nav data-back>\u25C0 \u3082\u3069\u308B</button><h2>\u8A18\u9332</h2></header><div class="g2"><section class="rkb"><span>\u3044\u307E\u306E \u6BB5\u4F4D</span><b>${xn[n][0]}</b><div class="br"><u style="width:${t?(Ft.rp-xn[n][1])/(t[1]-xn[n][1])*100:100}%"></u></div><small>${t?`\u3064\u304E\u306E\u300C${t[0]}\u300D\u307E\u3067 \u3042\u3068 ${t[1]-Ft.rp}`:"\u3044\u3061\u3070\u3093 \u4E0A\u306E \u6BB5\u4F4D"}</small><dl><dt>\u52DD\u3061</dt><dd>${Ft.w} / ${Ft.g}\u6226</dd><dt>\u3044\u307E\u306E \u9023\u52DD</dt><dd>${Ft.st}</dd><dt>\u6700\u9AD8\u306E \u9023\u52DD</dt><dd>${Ft.bst}</dd><dt>\u5012\u3057\u305F \u6570</dt><dd>${Ft.k}</dd></dl></section><section><h3>\u30AD\u30E3\u30E9\u3054\u3068</h3><div class="chs">${si.map((e,i)=>{let s=Ft.ch[i]||[0,0];return`<div><img src="${on.face(i,s[1]?"happy":"n")}"><b>${e.name}</b><span>${s[1]}\u52DD / ${s[0]}\u6226</span></div>`}).join("")}</div><h3>\u76F8\u624B\u3054\u3068</h3><p class="mt">COM ${Ph.map((e,i)=>`${e} ${Ft.lv[i][1]}/${Ft.lv[i][0]}`).join("\u3000")}\u3000\u30AA\u30F3\u30E9\u30A4\u30F3 ${Ft.on[1]}/${Ft.on[0]}</p></section></div></div>`,"scr"),be("[data-back]",q.title)};q.help=n=>{let t=()=>n?q.backPause():q.title(),e=q.scr;n||Oi("help"),ve.i=0,Ni(`<div class="on hp"><header><button class="ln" data-nav data-back>\u25C0 \u3082\u3069\u308B</button><h2>\u904A\u3073\u65B9</h2></header><div class="g2"><section><p>\u7206\u5F3E\u3092 \u7F6E\u304F\u3068\u3001\u5C11\u3057\u5F8C\u306B <b>\u5341\u5B57\u306B \u706B\u304C</b> \u51FA\u308B\u3002\u30D6\u30ED\u30C3\u30AF\u3092 \u3053\u308F\u3057\u3066 \u30A2\u30A4\u30C6\u30E0\u3092 \u96C6\u3081\u3001\u76F8\u624B\u3092 \u706B\u306B \u5DFB\u304D\u3053\u3082\u3046\u3002<b>\u5148\u306B 2\u672C</b> \u53D6\u3063\u305F\u4EBA\u306E \u52DD\u3061\u3002</p><p>\u6B8B\u308A32\u79D2\u3067\u3001\u5916\u304C\u308F\u304B\u3089 <b>\u77F3\u304C \u3075\u3063\u3066\u304F\u308B</b>\u3002</p><table class="ky"><tr><th></th><th>\u52D5\u304F</th><th>\u7206\u5F3E</th><th>B\uFF08\u6295\u3052\u308B \u306A\u3069\uFF09</th></tr><tr><td>\u30AD\u30FC\u30DC\u30FC\u30C9\u5DE6</td><td>WASD</td><td>Space</td><td>F\u30FB\u5DE6Shift</td></tr><tr><td>\u30AD\u30FC\u30DC\u30FC\u30C9\u53F3</td><td>\u77E2\u5370</td><td>Enter</td><td>\u53F3Shift</td></tr><tr><td>\u30B3\u30F3\u30C8\u30ED\u30FC\u30E9\u30FC</td><td>\u30B9\u30C6\u30A3\u30C3\u30AF</td><td>A</td><td>B\u30FBX\u30FBY</td></tr><tr><td>\u30B9\u30DE\u30DB</td><td>\u5DE6\u304C\u308F\u3092 \u306A\u305E\u308B</td><td colspan="2">\u53F3\u306E \u30DC\u30BF\u30F3</td></tr></table></section><section class="its">${[[1,"\u706B\u304C \u9060\u304F\u307E\u3067 \u5C4A\u304F"],[2,"\u4E00\u5EA6\u306B \u7F6E\u3051\u308B \u6570\u304C \u3075\u3048\u308B"],[3,"\u8DB3\u304C \u901F\u304F\u306A\u308B"],[4,"\u7206\u5F3E\u306B \u3076\u3064\u304B\u308B\u3068 \u3051\u3068\u3070\u3059"],[7,"B\u3067 \u524D\u306E\u7206\u5F3E\u3092 \u30D1\u30F3\u30C1\u3002\u8DB3\u5143\u306E\u7206\u5F3E\u306F \u6301\u3061\u4E0A\u3052\u3001\u3082\u3046\u4E00\u5EA6\u3067 \u6295\u3052\u308B"],[11,"\u3053\u308F\u305B\u308B\u30D6\u30ED\u30C3\u30AF\u3092 \u901A\u308A\u306C\u3051\u308B"],[5,"\u706B\u304C \u30D6\u30ED\u30C3\u30AF\u3092 \u3064\u304D\u306C\u3051\u308B"],[8,"\u597D\u304D\u306A\u6642\u306B B\u3067 \u7206\u767A"],[9,"\u7206\u5F3E\u306E \u4E0A\u3067 \u3082\u3046\u4E00\u5EA6 \u7F6E\u304F\u3068 \u4E00\u5217\u306B \u306A\u3089\u3076"],[6,"\u706B\u529B\u304C \u6700\u5927\u306B"],[10,"10\u79D2 \u308F\u308B\u3044\u4E8B\u304C \u8D77\u304D\u308B"]].map(([s,r])=>`<div><img src="${on.icon(Ma[s])}"><p>${r}</p></div>`).join("")}</section></div></div>`,"scr"+(n?" dk":"")),be("[data-back]",t)};q.backPause=()=>{q.scr="game",L.menu=!1,q.pause()};q.sets=n=>{n||Oi("set");let t=q.set,e=q.AUD.AU,i=a=>Math.round(a*10),s=[["vol","\u5168\u4F53\u306E \u97F3\u91CF",i(Qn.vol.get())],["bgm","\u66F2",i(e.bgm)],["se","\u52B9\u679C\u97F3",i(e.se)],["vo","\u58F0",i(e.vo)],["q","\u753B\u8CEA",{auto:"\u81EA\u52D5",0:"\u8EFD\u3044",1:"\u666E\u901A",2:"\u9AD8\u3044",3:"\u6700\u9AD8"}[t.q]],["shake","\u753B\u9762\u306E \u3086\u308C",t.shake?"\u3042\u308A":"\u306A\u3057"],["flash","\u307E\u3076\u3057\u3044 \u5149",t.flash?"\u3042\u308A":"\u3072\u304B\u3048\u3081"],["rum","\u30B3\u30F3\u30C8\u30ED\u30FC\u30E9\u30FC\u306E \u632F\u52D5",t.rum?"\u3042\u308A":"\u306A\u3057"]],r=ve.i;Ni(`<div class="on st_"><header><button class="ln" data-nav data-back>\u25C0 \u3082\u3069\u308B</button><h2>\u8A2D\u5B9A</h2></header><div class="ru">${s.map(a=>`<div class="rw" data-nav data-lr="${a[0]}"><span>${a[1]}</span><button class="ar" data-d="-1">\u25C0</button><b>${a[2]}</b><button class="ar" data-d="1">\u25B6</button></div>`).join("")}</div></div>`,"scr"+(n?" dk":"")),ve.i=q.sf?r:1,q.sf=1,Fi(),be("[data-back]",()=>{q.sf=0,n?q.backPause():q.title()}),an(".rw",we).forEach(a=>{a.addEventListener("click",()=>zl(a,1)),a.addEventListener("lr",o=>{let l=a.dataset.lr,c=o.detail,u=h=>Math.round(Xt(h+c*.1,0,1)*10)/10;if(l==="vol")Qn.vol.set(u(Qn.vol.get()));else if(l==="bgm"||l==="se"||l==="vo")e[l]=u(e[l]);else if(l==="q"){let h=["auto","0","1","2","3"];t.q=h[(h.indexOf(String(t.q))+c+5)%5],Qt.sc=1,Wn.setQ(t.q==="auto"?ks()?1:2:+t.q);try{localStorage.removeItem("bb_q")}catch{}}else t[l]=t[l]?0:1;Wn.noShake=!t.shake,Wn.noFlash=!t.flash,q.AUD.mix();try{localStorage.setItem("bb_set",JSON.stringify(t))}catch{}ve.i=Ui().indexOf(a),q.sets(n),l==="vo"&&_n("vo_s0")})})};q.first=()=>{Md.get("room")?q.online():Qn.hub.isHost&&Qn.hub.code?(q.online(),setTimeout(()=>ye("[data-a=mk]",we)?.click(),300)):q.title();let n=()=>{q.scr==="game"&&q.tags(),requestAnimationFrame(n)};n()};var Qx=document.getElementById("c"),Me=Ah,Et,Gl,ti=n=>(n-7)/9,NS={load:0},Bi=n=>R.local[n]&&L.me[n]&&!L.me[n].cpu;Vt.sfx=n=>Me(n);Vt.wake=()=>Eh();var wa=null;Vt.ev=(n,t)=>{let e=Ta[n];e&&Et&&e(t)};var Ta={boom({b:n,cells:t,arms:e}){wa=n,Et.boom(n,t,e);let i=Math.max(...e);Me("boom"+(1+(Math.random()*3|0)),{x:ti(n.x),v:Math.min(1.1,.72+i*.06),r:1.08-Math.min(.22,i*.03),g:.045}),Nl(.45,.16);for(let s in R.local){let r=L.me[s];if(r&&r.al){let a=Math.hypot(r.x-n.x,r.y-n.y);Vs(s,Math.max(.15,.8-a*.09),170)}}},blk({c:n}){Et.smash(n,wa?wa.x:n%$,wa?wa.y:n/$|0),Me("brk",{x:ti(n%$),v:.7,g:.03})},burnit({c:n}){let t=n%$-7,e=(n/$|0)-6;for(let i=0;i<10;i++)Et.parts.add({x:t,y:.4,z:e,vx:(Math.random()-.5)*2,vy:1+Math.random()*2,vz:(Math.random()-.5)*2,l:.6,s:.02,k:0,add:1,c:[3,1,.2],sw:5});Me("burn",{x:ti(n%$),v:.5})},press({c:n}){let t=n%$,e=n/$|0;Et.shk=Math.min(1,Et.shk+.2),Et.pr[n]=rs()/1e3;for(let i=0;i<10;i++){let s=i/10*6.3;Et.parts.add({x:t-7+Math.cos(s)*.45,y:.1,z:e-6+Math.sin(s)*.45,vx:Math.cos(s)*2.6,vy:.5,vz:Math.sin(s)*2.6,l:.5,s:.14,s1:.42,k:6,c:[.62,.58,.5],a:.55,dr:3.5})}Me("press",{x:ti(t),v:.8,g:.02})},landb({x:n,y:t,id:e}){let i=Et.bombs.get(e);i&&(i.t=0),Oh(n,t,6),Me("land",{x:ti(n)})},warp({pid:n,x0:t,y0:e,x1:i,y1:s}){for(let[r,a]of[[t,e],[i,s]])for(let o=0;o<26;o++){let l=o/26*6.3;Et.parts.add({x:r-7+Math.cos(l)*.35,y:.1+Math.random()*.2,z:a-6+Math.sin(l)*.35,vx:-Math.sin(l)*1.6,vy:2.2+Math.random()*2,vz:Math.cos(l)*1.6,l:.6,s:.05,k:o%3?1:2,st:.05,c:[1.2,1.6,3.6],dr:2})}Me("warp",{x:ti(i)})},get({pid:n,k:t,x:e,y:i}){let s=Et.rigs.get(n),r=Os({1:"#ff9d4a",2:"#5a6cff",3:"#3ec1d3",4:"#7ad04c",5:"#d0457f",6:"#ffcf3a",7:"#f2b84b",8:"#3d8be0",9:"#9a6ae0",10:"#7a5a98",11:"#c0603c"}[t]),a=t===ee.skull;for(let c=0;c<18;c++){let u=c/18*6.3;Et.parts.add({x:e-7+Math.cos(u)*.3,y:.3,z:i-6+Math.sin(u)*.3,vx:Math.cos(u)*1.2,vy:2.4+Math.random()*1.6,vz:Math.sin(u)*1.2,l:.55,s:.07,k:2,c:r.map(h=>h*2.2+.3),dr:3,w:3})}Et.parts.add({x:e-7,y:.5,z:i-6,vx:0,vy:0,vz:0,l:.32,s:.2,s1:.95,k:3,c:r.map(c=>c*1.6+.3),a:.8}),s&&(s.fl=1,s.flc=r.map(c=>c*1.1+.4),s.expr(a?"shock":"wow",.9),(!s.act||s.act.n==="item")&&s.play(a?"hit":"item"));let o=L.me[n];Bi(n)||n[0];let l=o&&{1:o.fire,2:o.cap,3:o.spd+2}[t]||3;Me(a?"skull":t===ee.max?"itemx":"item",{x:ti(e),v:Bi(n)?1:.45,r:a?1:Math.min(1.5,.94+l*.06)}),Bi(n)&&(n_(n,t),Vs(n,.3,90),Math.random()<.45&&Rr(n,os(Xe(n),"i"))),zs=0},arc({pid:n,x0:t,y0:e,x1:i,y1:s}){Me("throw",{x:ti(t)})},dead({pid:n,by:t,x:e,y:i}){if(Ta.dd[n]===L.n)return;Ta.dd[n]=L.n;let s=e-7,r=i-6;Et.shk=Math.min(1,Et.shk+.35);let a=Os(Hi(n));for(let o=0;o<30;o++){let l=Math.random()*6.3,c=2+Math.random()*4;Et.parts.add({x:s,y:.6,z:r,vx:Math.cos(l)*c,vy:2+Math.random()*4,vz:Math.sin(l)*c,l:.6+Math.random()*.4,s:.09,k:2,c:a.map(u=>u*1.8+.5),g:9,dr:1.5,w:5})}if(Me("dead",{x:ti(e)}),Me("vo_d"+Xe(n),{x:ti(e),v:gi.vo}),Bi(n)&&(Vs(n,1,420),Fh=.28,Et.zoomAt),Rr(n,os(Xe(n),"d")),t&&t!==n){let o=Et.rigs.get(t);o&&!L.dead[t]&&(o.expr("grin",1.6),o.play("cheer",.7)),Bi(t)&&(Me("ko"),t_++,Rr(t,os(Xe(t),"k"),.35)),Wl(t,n)}else Wl("",n);zs=0},dd:{},revive({pid:n}){Ta.dd[n]=0,Me("revive"),zs=0},count({n}){if(cs(n===3?"3":String(n),"cnt"),Me("count",{r:1+(3-n)*.06}),n===3&&L.n===1)for(let t in R.local)Bi(t)&&Rr(t,os(Xe(t),"s"))},go(){cs("\u30C9\u30C3\u30AB\u30F3\uFF01","go"),Me("go"),Et.zoom.to=0,ya("b"+(en[L.stage]?.song||1))},round({n}){Ta.dd={},Et.reset(),zs=0,Wl.L=[],Cd=0,Nh=0,q.kos&&q.kos(),Ol(1);let t=Object.keys(R.local)[0],e=t&&_i(t),i=L.order.map(s=>({pid:s}));Et.zoom.k=.55,Et.zoom.x=0,Et.zoom.y=0,Et.zoom.m=.5,Et.zoom.to=0,ri()<-60&&cs(n===1?"\u3088\u30FC\u3044":`\u7B2C${n}\u30E9\u30A6\u30F3\u30C9`,"rdy"),Et.want!==en[L.stage].look&&Et.stage(en[L.stage].look)},res({w:n}){Cd=rs();let t=R.meta,e=n&&_i(n);if(n){let i=Et.rigs.get(n);e&&(Et.zoom.x=e.x-7,Et.zoom.y=e.y-6,Et.zoom.m=1.5,Et.zoom.oy=-.1,Et.zoom.to=1),i&&(i.play(Xe(n)%2?"win2":"win"),i.expr("happy",99),i.hold=1,L.winner=n);let s=(t.wins[n]||0)>=t.target;setTimeout(()=>{cs(`${q.nm(n)} \u306E \u52DD\u3061\uFF01`,"win",Hi(n)),Me("rwin"),Me("vo_w"+Xe(n),{v:gi.vo,d:.25}),Rr(n,os(Xe(n),s?"v":"w"),.5),e_(e)},350)}else cs("\u3072\u304D\u308F\u3051","win","#8a86a0"),Me("draw");Nl(.7,2.2),zs=0},leave(){Et.zoom.to=0,ya("menu")}},zs=0,Fh=0,t_=0,Cd=0,Nh=0;Vt.me=(n,t)=>{let e=Et&&Et.rigs.get(t),i=L.me[t];if(!i)return;let s=ti(i.x),r=Bi(t)?1:.5,a={place:"place",kick:"kick",lift:"lift",throw:"throw",punch:"throw"}[n];e&&a&&(e.play(a),n!=="place"&&e.expr("angry",.35)),n==="place"?(Me("place",{x:s,v:r*.9}),Oh(i.x,i.y,3),Vs(t,.12,40)):n==="kick"?(Me("kick",{x:s,v:r}),Vs(t,.35,70),Oh(i.x,i.y,5)):n==="lift"?Me("lift",{x:s,v:r}):n==="throw"?(Me("throw",{x:s,v:r}),Vs(t,.3,70)):n==="punch"?(Me("punch",{x:s,v:r}),Vs(t,.4,80)):n==="remote"?Me("beep",{x:s,v:r}):n==="stop"?Me("stop",{x:s,v:r}):n==="no"&&Bi(t)&&Me("no",{v:.5})};var Oh=(n,t,e)=>{for(let i=0;i<e;i++){let s=Math.random()*6.3;Et.parts.add({x:n-7+Math.cos(s)*.3,y:.06,z:t-6+Math.sin(s)*.3,vx:Math.cos(s)*1.1,vy:.3,vz:Math.sin(s)*1.1,l:.4,s:.08,s1:.24,k:6,c:[.66,.6,.46],a:.4,dr:3})}},e_=n=>{let t=n?n.x-7:0,e=n?n.y-6:0,i=[[1.6,.35,.3],[.3,.7,1.6],[1.6,1.2,.25],[.4,1.4,.5],[1.4,.5,1.2]];for(let s=0;s<90;s++){let r=Math.random()*6.3,a=1+Math.random()*3;Et.parts.add({x:t,y:.8,z:e,vx:Math.cos(r)*a,vy:5+Math.random()*4,vz:Math.sin(r)*a,l:1.8+Math.random(),s:.05+Math.random()*.03,k:4,c:i[s%5],g:6,dr:1.1,sw:5,w:4,fl:9,fo:6})}};function Vs(n,t,e){let i=R.local[n];if(!i||q.set&&!q.set.rum)return;let s=navigator.getGamepads?navigator.getGamepads():[];for(let r of s){if(!r||!(i.dev==="gp"+r.index||i.dev==="any"))continue;let a=r.vibrationActuator;a&&a.playEffect&&a.playEffect("dual-rumble",{duration:e,strongMagnitude:t,weakMagnitude:Math.min(1,t*1.3)}).catch(()=>{})}}var n_=(n,t)=>{let e=document.createElement("b");e.className="pop";let i=L.me[n];e.innerHTML=`<img src="${Gl.icon(Ma[t])}">${{1:"\u706B\u529B",2:"\u30DC\u30E0",3:"\u306F\u3084\u3055",4:"\u30AD\u30C3\u30AF",5:"\u3064\u3089\u306C\u304D",6:"\u706B\u529B \u3055\u3044\u3060\u3044",7:"\u306A\u3052\u308B\u30FB\u30D1\u30F3\u30C1",8:"\u30EA\u30E2\u30B3\u30F3",9:"\u30E9\u30A4\u30F3\u30DC\u30E0",10:"\u306E\u308D\u3044\u2026",11:"\u304B\u3079\u306C\u3051"}[t]}${t<4?"<i>\uFF0B1</i>":""}`;let s=Et.scr(i.x-7,1.7,i.y-6);e.style.left=s[0]+"px",e.style.top=s[1]+"px",document.getElementById("fxl").append(e),setTimeout(()=>e.remove(),1100)},Ma={1:"i_fire",2:"i_bomb",3:"i_speed",4:"i_kick",5:"i_pierce",6:"i_max",7:"i_glove",8:"i_remote",9:"i_line",10:"i_skull",11:"i_wall"},Wl=(n,t)=>{q.ko&&q.ko(n,t)};Wl.L=[];function i_(){let n=[],t=L.sim,e=L.ft;for(let i of L.order){let s=_i(i);if(!s)continue;let r=L.me[i],a=Math.round(s.x),o=Math.round(s.y),l=o*$+a,c=s.al&&!s.gh&&L.dm&&L.dm[l]<e+42;n.push({pid:i,who:Xe(i),x:s.x,y:s.y,d:s.d,mv:s.m,al:s.al&&!L.dead[i],gh:s.gh,cu:s.cu,iv:s.iv,carry:t.bombs.some(u=>u.held===i),slip:r?r.slip:0,ice:L.map.ice[l],spd:r?r.spd:2,col:Hi(i),me:!!Bi(i),danger:c,win:L.res&&L.res.w===i})}return n}var Rd=0,Id=0;function Pd(n,t){let e=t??Math.min(.1,(n-Rd)/1e3||0);Rd=n,cu();let i=L.active&&R.meta&&R.meta.st==="game";if(i){if(!L.menu)for(let s in R.local){let r=Ua(s);if(r&&r.pst){q.pause();break}}if(L.menuGuard&&performance.now()<L.menuGuard)for(let s in dn)dn[s].pa=!1,dn[s].pbb=!1;pu(e)}q.scr==="lobby"&&Ed(),q.scr!=="game"&&Sa(),Fh>0&&(Fh-=e,e*=.35),L.sim&&L.active&&Et.cur&&(L.ft=(R.db.now()-L.t0)/Ye,(Id-=e)<0&&(Id=.1,L.dm=Da(L.sim)),Et.sync({s:L.sim,ft:L.ft},e===0?0:e,Et.V_=i_()),!Nh&&L.ft>hn-150&&L.ft<hn+50&&i&&(Nh=1,cs("\u77F3\u304C \u3075\u3063\u3066\u304F\u308B\uFF01","warn"),Me("siren"),Ol(1.12))),(zs-=e)<0&&(zs=.1,Ad()),q.tick&&q.tick(e),!q.stop&&Et.draw(e)}var Ld=1,Xl=n=>{if(Ld){try{Pd(n),Ea(n)}catch(t){console.error(t),Xl.e||(Xl.e=1,setTimeout(()=>{throw t}))}requestAnimationFrame(Xl)}},Dh=0,Hl=0,Uh=0;function Ea(n){if(document.hidden||!Et||!Et.cur||q.set.q!=="auto"){Dh=n;return}let t=n-Dh;if(Dh=n,t>250||t<=0||(Uh+=t,Hl++,Hl<50))return;let e=Uh/Hl;if(Uh=Hl=0,Ea.skip>0){Ea.skip--;return}if(e>21){Qt.sc>.72?(Qt.sc=Math.max(.7,Qt.sc*.86),Et.size()):Qt.L>0&&(Qt.sc=1,Et.setQ(Qt.L-1)),Ea.skip=2;try{localStorage.setItem("bb_q",JSON.stringify({L:Qt.L,sc:Qt.sc}))}catch{}}}Ea.skip=2;addEventListener("resize",()=>{Et&&(q.layout(),Et.size())});async function s_(){let n=document.getElementById("ldb"),t=i=>{n.style.width=i*100+"%"};t(.08),q.set=Object.assign({q:"auto",shake:1,flash:1,rum:1,rng:1},(()=>{try{return JSON.parse(localStorage.getItem("bb_set")||"{}")}catch{return{}}})());let e=new URLSearchParams(location.search);if(q.set.q!=="auto")Qt.L=+q.set.q;else{let i=(()=>{try{return JSON.parse(localStorage.getItem("bb_q"))}catch{return null}})(),s=matchMedia("(pointer:coarse)").matches;if(Qt.L=s?1:2,i&&i.L>=0)Qt.L=i.L,Qt.sc=i.sc;else try{let r=document.createElement("canvas").getContext("webgl2"),a=r.getExtension("WEBGL_debug_renderer_info"),o=a?r.getParameter(a.UNMASKED_RENDERER_WEBGL):"";/SwiftShader|llvmpipe|Software|Basic/i.test(o)?(Qt.L=0,Qt.sc=.7):/Intel.*(HD|UHD)/i.test(o)&&(Qt.L=1),r.getExtension("WEBGL_lose_context")?.loseContext()}catch{}}e.get("q")!=null&&(Qt.L=+e.get("q"),Qt.sc=1,q.set.q=String(Qt.L));try{Et=new Cr(Qx)}catch{document.getElementById("ldt").textContent="\u3053\u306E\u7AEF\u672B\u3067\u306F 3D\u306E \u8868\u793A\uFF08WebGL2\uFF09\u304C \u4F7F\u3048\u307E\u305B\u3093\u3002";return}Et.noShake=!q.set.shake,Et.noFlash=!q.set.flash;try{await Promise.all([Et.load().then(()=>t(.6)),document.fonts.load('40px "Mochiy Pop One"',"\u3042\u52DD"),document.fonts.load('800 20px "M PLUS Rounded 1c"',"\u3042")]),await Et.stage(1),t(.95)}catch(i){console.error(i),document.getElementById("ldt").textContent="\u8AAD\u307F\u3053\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u901A\u4FE1\u3092 \u78BA\u304B\u3081\u3066\u3001\u958B\u304D\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002";return}Gl=new Dl(Et),q.g=Et,q.fr=Gl,q.AUD=Bl,Sd(),t(1),document.getElementById("ld").classList.add("off"),e.get("manual")?Ld=0:requestAnimationFrame(Xl),q.first(),window.__b={S:R,G:L,UI:q,g:Et,fr:Gl,Q:Qt,frame:Pd,openRoom:ps,hostStart:Na,leaveRoom:yi,devs:()=>dn,curTick:ri,viewOf:_i,addEv:qs,rp:kt,AUD:Bl,ready:1}}s_();})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
