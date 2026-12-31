(()=>{var jd=Object.defineProperty;var Qd=(n,t)=>{for(var e in t)jd(n,e,{get:t[e],enumerable:!0})};var qt=(n,t,e)=>n<t?t:n>e?e:n,hn=(n,t,e)=>n+(t-n)*e;function tc(n){let t=n>>>0||1;return()=>{t+=1831565813;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var V=15,_t=13,Ze=20,gs=125,Yn=24,Bo=4,Hi=9,ms=120,Dr=80,ec=ms*1e3/Ze,Ye=Dr*1e3/Ze;function nu(n){ms=(n||2)*60,Dr=ms-40,ec=ms*1e3/Ze,Ye=Dr*1e3/Ze}var Dn=1,un=2,$n=3,Gi=4,jt=[0,0,1,0,-1],ie=[0,-1,0,1,0],Kt={fire:1,bomb:2,speed:3,kick:4,pierce:5,max:6,glove:7,remote:8,line:9,skull:10,wall:11};var nc={1:"#ff9d4a",2:"#5a6cff",3:"#3ec1d3",4:"#7ad04c",5:"#d0457f",6:"#ffcf3a",7:"#f2b84b",8:"#3d8be0",9:"#9a6ae0",10:"#5a5368",11:"#c0603c"},ic=["\u8DB3\u304C \u304A\u305D\u304F\u306A\u308B","\u8DB3\u304C \u306F\u3084\u3059\u304E\u308B","\u30DC\u30E0\u304C \u304B\u3063\u3066\u306B\u51FA\u308B","\u30DC\u30E0\u304C \u7F6E\u3051\u306A\u3044","\u64CD\u4F5C\u304C \u3055\u304B\u3055\u307E","\u706B\u529B\u304C 1\u306B\u306A\u308B"],Un=[{name:"\u30DD\u30F3\u30BF",c:"#e0793a"},{name:"\u30DF\u30DF",c:"#ff8fae"},{name:"\u30B1\u30ED",c:"#57c262"},{name:"\u30DA\u30F3",c:"#3d4d8c"},{name:"\u30E2\u30B0",c:"#8a6fc0"},{name:"\u30B3\u30F3",c:"#ff9a3c"},{name:"\u30D2\u30CE",c:"#d8322f"},{name:"\u30AC\u30AA",c:"#2fc4bc"}],Ur=["#e2483b","#2f7fe0","#2aa55a","#e9a21b","#9b59d0","#6d6d6d"],zo=[[1,1],[13,11],[13,1],[1,11]],sn=[{name:"\u306F\u3089\u3063\u3071",desc:"\u3057\u304B\u3051\u306A\u3057\u3002\u304D\u307B\u3093\u306E \u5E83\u5834",look:1,song:1,dens:.72},{name:"\u307E\u3093\u306A\u304B\u5E83\u5834",desc:"\u307E\u3093\u306A\u304B\u304C \u3072\u3089\u3051\u305F \u5E02\u5834",look:2,song:2,dens:.74,open:[5,4,9,8]},{name:"\u30EF\u30FC\u30D7\u901A\u8DEF",desc:"\u5149\u306E\u8F2A\u3067 \u53CD\u5BFE\u304C\u308F\u3078 \u3068\u3076",look:3,song:3,dens:.7,warps:[[3,6,11,6],[7,1,7,11]]},{name:"\u3086\u304D\u306E\u3068\u308A\u3067",desc:"\u6C37\u306E\u4E0A\u306F \u3059\u3079\u308B",look:4,song:4,dens:.62,walls:[[4,3],[10,3],[4,9],[10,9]],ice:[[3,3,11,9]]},{name:"\u30DC\u30E0\u307E\u3064\u308A",desc:"\u3055\u3044\u3057\u3087\u304B\u3089 \u706B\u529B3\u30FB\u30DC\u30E03",look:5,song:5,dens:.5,rich:1},{name:"\u304B\u3089\u304F\u308A\u5DE5\u5834",desc:"\u30D9\u30EB\u30C8\u30B3\u30F3\u30D9\u30A2\u3067 \u6D41\u3055\u308C\u308B\u3002\u3068\u304D\u3069\u304D \u9006\u56DE\u308A",look:6,song:6,dens:.62,belts:1}],tu=[[Kt.fire,30],[Kt.bomb,30],[Kt.speed,20],[Kt.kick,9],[Kt.pierce,5],[Kt.max,4],[Kt.glove,8],[Kt.remote,4],[Kt.line,5],[Kt.skull,5],[Kt.wall,4]];function tp(){let n=[],t=1,e=1,i=V-2,s=_t-2;for(;t<=i&&e<=s;){for(let r=t;r<=i;r++)n.push(e*V+r);for(let r=e+1;r<=s;r++)n.push(r*V+i);if(s>e)for(let r=i-1;r>=t;r--)n.push(s*V+r);if(i>t)for(let r=s-1;r>e;r--)n.push(r*V+t);t++,e++,i--,s--}return n}var Zn=tp().filter(n=>{let t=n%V,e=n/V|0;return Math.min(t-1,V-2-t,e-1,_t-2-e)<3}),eu=(()=>{let n=[];for(let t=3;t<11;t++)n.push([t,3,2]);for(let t=3;t<9;t++)n.push([11,t,3]);for(let t=11;t>3;t--)n.push([t,9,4]);for(let t=9;t>3;t--)n.push([3,t,1]);return n})(),sc=26,rc=800,Vo=(n,t)=>n?Math.floor(Math.max(0,t)/rc)%2?[0,3,4,1,2][n]:n:0;function iu(n,t){let e=sn[n]||sn[0],i=tc(t),s=new Uint8Array(V*_t),r=new Uint8Array(V*_t),o=new Uint8Array(V*_t);for(let u=0;u<_t;u++)for(let h=0;h<V;h++){let f=u*V+h;(h===0||u===0||h===V-1||u===_t-1||h%2===0&&u%2===0)&&(s[f]=Dn)}let a=new Uint8Array(V*_t),l=new Uint8Array(V*_t);if(e.ice)for(let[u,h,f,d]of e.ice)for(let g=h;g<=d;g++)for(let x=u;x<=f;x++)a[g*V+x]=1;if(e.belts)for(let[u,h,f]of eu)l[h*V+u]=f;if(e.walls)for(let[u,h]of e.walls)s[h*V+u]=Dn;for(let[u,h]of zo)for(let[f,d]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]]){let g=u+f,x=h+d;g>0&&x>0&&g<V-1&&x<_t-1&&(Math.abs(f)+Math.abs(d)<2||i()<0)&&(o[x*V+g]=1)}if(e.open){let[u,h,f,d]=e.open;for(let g=h;g<=d;g++)for(let x=u;x<=f;x++)o[g*V+x]=1}if(e.belts)for(let[u,h]of eu)!s[h*V+u]&&i()<.45&&(o[h*V+u]=1);if(e.warps)for(let u of e.warps){o[u[1]*V+u[0]]=1,o[u[3]*V+u[2]]=1;for(let h of[1,2,3,4])o[(u[1]+ie[h])*V+u[0]+jt[h]]=1,o[(u[3]+ie[h])*V+u[2]+jt[h]]=1}let c=tu.reduce((u,h)=>u+h[1],0);for(let u=0;u<V*_t;u++)if(!(s[u]||o[u]))if(i()<e.dens){if(s[u]=un,i()<.5){let h=i()*c;for(let[f,d]of tu)if(h-=d,h<=0){r[u]=f;break}}}else i(),i();for(let u=0;u<V*_t;u++)s[u]===Dn&&(a[u]=l[u]=0);return{g:s,it:r,ice:a,belt:l,warps:e.warps||[]}}var ep=globalThis.NetDB,Fr=(()=>{let n="";try{n=sessionStorage.getItem("bb_dev")||""}catch{}if(!n){n="d"+Math.random().toString(36).slice(2,8);try{sessionStorage.setItem("bb_dev",n)}catch{}}return n})(),R={db:null,code:"",online:!1,host:!1,meta:null,players:{},states:{},buf:{},L:[],seenMeta:!1,name:ep?.name.get()||"\u30D7\u30EC\u30A4\u30E4\u30FC"+(100+Math.floor(Math.random()*900)),err:"",local:{},rooms:[]},P={active:!1,n:-1,map:null,sim:null,EV:[],EVID:new Set,snaps:[],me:{},seq:0,parts:[],boomed:new Set,dead:{},fx:[],menu:!1,res:null,shake:0},Vt={ev(){},me(){},sfx(){},wake(){}},Y={scr:"title"};function ru(n){return{tick:0,g:n.g.slice(),it:n.it.slice(),fl:new Int32Array(V*_t).fill(-1),fo:new Int8Array(V*_t).fill(-1),burn:new Int32Array(V*_t),bombs:[],ei:0,dc:0}}function hc(n){return{tick:n.tick,g:n.g.slice(),it:n.it.slice(),fl:n.fl.slice(),fo:n.fo.slice(),burn:n.burn.slice(),bombs:n.bombs.map(t=>Object.assign({},t)),ei:n.ei,dc:n.dc}}function np(n){return{tick:n.tick,g:n.g.slice(),it:n.it.slice(),fl:n.fl.slice(),fo:n.fo.slice(),burn:n.burn.slice(),bombs:n.bombs.map(t=>Object.assign({},t)),ei:n.ei,dc:n.dc||0}}function ip(n,t){return n.tk-t.tk||(n.id<t.id?-1:n.id>t.id?1:0)}function Ys(n){if(P.EVID.has(n.id))return;if(P.EVID.add(n.id),n.k==="v"&&(delete P.dead[n.pid],Vt.ev("revive",{pid:n.pid})),n.k==="d"&&!P.dead[n.pid]){P.dead[n.pid]={tk:n.tk,by:n.by||""},Vt.ev("dead",{pid:n.pid,by:n.by||"",x:n.x,y:n.y});let i=P.me[n.by];i&&i.gh&&R.meta&&R.meta.ghost&&R.meta.rd&&R.meta.rd.ph==="play"&&n.x!=null&&setTimeout(()=>lp(n.by,i,n.x,n.y),0)}let t=P.EV.length;for(;t>0&&ip(P.EV[t-1],n)>0;)t--;P.EV.splice(t,0,n);let e=P.sim;if(n.tk<e.tick){let i=P.snaps[0];for(let a of P.snaps)a.tick<=n.tk&&(i=a);let s=e.tick,r=np(i),o=0;for(;o<P.EV.length&&P.EV[o].tk<r.tick;)o++;for(r.ei=o,P.sim=r,P.replay=!0;P.sim.tick<s;)fc(P.sim);P.replay=!1,P.snaps=P.snaps.filter(a=>a.tick<=i.tick)}else t<e.ei&&e.ei++}function ke(n,t){for(let e of n.bombs)if(!e.air&&e.y*V+e.x===t)return e;return null}var ac=n=>1+((n-1)%(V-2)+(V-2))%(V-2),lc=n=>1+((n-1)%(_t-2)+(_t-2))%(_t-2);function Nr(n,t){let e=0;for(let i of n.bombs)i.pid===t&&!i.gh&&e++;return e}function su(n,t,e){if(t<0||e<0||t>=V||e>=_t)return!0;let i=e*V+t;return n.g[i]!==0||n.it[i]&&n.g[i]===0||!!ke(n,i)}function sp(n,t,e){if(t.k==="d"||t.k==="v"){let s=P.order.indexOf(t.pid);s>=0&&(t.k==="d"?n.dc|=1<<s:n.dc&=~(1<<s));return}let i=t.y*V+t.x;if(t.k==="b"||t.k==="t"){if(t.x<1||t.y<1||t.x>V-2||t.y>_t-2||n.g[i]!==0||ke(n,i)||t.k==="b"&&Nr(n,t.pid)>=(t.cap||1))return;let s=P.oidx[t.pid]!=null?P.oidx[t.pid]:-1;n.bombs.push({id:t.id,pid:t.pid,x:t.x,y:t.y,px:t.x,py:t.y,f:t.f||2,pc:t.pc?1:0,tk:e+(t.k==="t"?gs-25:t.rc?500:gs),rc:t.rc?1:0,mv:0,mt:e,oi:s,gh:t.k==="t"?1:0,born:e,air:0}),n.it[i]&&(n.it[i]=0)}else if(t.k==="k"){let s=n.bombs.find(r=>r.id===t.bid);s&&!s.air&&!s.mv&&s.x===t.x&&s.y===t.y&&(s.mv=t.dir,s.mt=e,s.kp=t.pid)}else if(t.k==="s"){let s=n.bombs.find(r=>r.id===t.bid);s&&s.mv&&s.kp===t.pid&&(s.mv=0,s.mt=e)}else if(t.k==="r"){let s=n.bombs.find(r=>r.id===t.bid);s&&s.pid===t.pid&&s.rc&&!s.air&&s.tk>e&&(s.tk=e)}else if(t.k==="p"){let s=n.bombs.find(r=>r.id===t.bid);s&&!s.air&&s.x===t.x&&s.y===t.y&&(s.fx=s.x,s.fy=s.y,s.x=ac(s.x+jt[t.dir]*3),s.y=lc(s.y+ie[t.dir]*3),s.pdir=t.dir,s.mv=0,s.at0=e,s.air=e+20,s.thr=0,s.tk<e+45&&(s.tk=e+45))}else if(t.k==="h"){let s=n.bombs.find(r=>r.id===t.bid);s&&!s.air&&s.x===t.x&&s.y===t.y&&(s.held=t.pid,s.left=Math.max(30,s.tk-e),s.air=1e9,s.tk=1e9,s.mv=0,s.ht=e)}else if(t.k==="q"){let s=n.bombs.find(r=>r.id===t.bid);s&&s.held&&(s.held="",s.fx=t.x,s.fy=t.y,s.x=ac(t.x+jt[t.dir]*t.n),s.y=lc(t.y+ie[t.dir]*t.n),s.pdir=t.dir||3,s.at0=e,s.air=e+(t.n?24:8),s.thr=1,s.tk=e+Math.max(s.left,s.air-e+26))}else if(t.k==="x"){let s=tc(t.sd||1),r=[];for(let o=1;o<_t-1;o++)for(let a=1;a<V-1;a++){let l=o*V+a;n.g[l]===0&&!n.it[l]&&!ke(n,l)&&n.fl[l]<=e&&r.push(l)}for(let o of t.its||[]){if(!r.length)break;let a=Math.floor(s()*r.length);n.it[r[a]]=o,r.splice(a,1)}}else t.k==="g"&&n.g[i]===0&&n.it[i]&&(n.it[i]=0)}function qs(n,t,e,i){n.fl[t]<e+Yn&&(n.fl[t]=e+Yn),n.fo[t]=i}function rp(n,t,e){let i=n.bombs.indexOf(t);i>=0&&n.bombs.splice(i,1);let s=t.y*V+t.x;qs(n,s,e,t.oi);let r=[s],o=[0,0,0,0,0];for(let a=1;a<=4;a++)for(let l=1;l<=t.f;l++){let c=t.x+jt[a]*l,u=t.y+ie[a]*l;if(c<0||u<0||c>=V||u>=_t)break;let h=u*V+c,f=n.g[h];if(f===Dn||f===$n)break;if(o[a]=l,f===un){if(n.g[h]=Gi,n.burn[h]=e+Yn,qs(n,h,e,t.oi),r.push(h),t.pc)continue;break}if(f===Gi){if(qs(n,h,e,t.oi),r.push(h),t.pc)continue;break}let d=ke(n,h);if(d){d.tk>e+1&&(d.tk=e+1),qs(n,h,e,t.oi),r.push(h);break}if(n.it[h]){let g=n.it[h];n.it[h]=0,qs(n,h,e,t.oi),r.push(h),P.replay||Vt.ev("burnit",{c:h,k:g});break}qs(n,h,e,t.oi),r.push(h)}if(!P.replay&&!P.boomed.has(t.id)){P.boomed.add(t.id),Vt.ev("boom",{b:t,cells:r,t:e,arms:o});for(let a of r)n.g[a]===Gi&&n.burn[a]===e+Yn&&Vt.ev("blk",{c:a})}}var ou=(n,t,e)=>P.map.belt[t]?Vo(P.map.belt[t],e):0,uc=n=>{let t=0;for(let e=n.dc;e;e&=e-1)t++;return t>=P.order.length-1};function fc(n){let t=n.tick;for(;n.ei<P.EV.length&&P.EV[n.ei].tk<=t;)sp(n,P.EV[n.ei],t),n.ei++;for(let i of n.bombs){if(!i.mv||t-i.mt<Bo)continue;let s=i.x+jt[i.mv],r=i.y+ie[i.mv];if(i.px=i.x,i.py=i.y,su(n,s,r)){i.mv=0,i.mt=t;continue}i.x=s,i.y=r,i.mt=t}if(P.map.hasBelt)for(let i of n.bombs){if(i.mv||i.air)continue;let s=ou(n,i.y*V+i.x,t);if(!s){i.bt=0;continue}if(!i.bt){i.bt=t,i.px=i.x,i.py=i.y;continue}if(t-i.bt<sc)continue;i.bt=t,i.px=i.x,i.py=i.y;let r=i.x+jt[s],o=i.y+ie[s];su(n,r,o)||(i.x=r,i.y=o)}for(let i=n.bombs.length-1;i>=0;i--){let s=n.bombs[i];s.held&&t-s.ht>400&&n.bombs.splice(i,1)}for(let i of n.bombs){if(!i.air||t<i.air)continue;let s=i.y*V+i.x;n.g[s]!==0||ke(n,s)?(i.fx=i.x,i.fy=i.y,i.x=ac(i.x+jt[i.pdir]),i.y=lc(i.y+ie[i.pdir]),i.at0=t,i.air=t+6,i.tk<t+12&&(i.tk=t+12)):(i.air=0,n.it[s]&&(n.it[s]=0),P.replay||Vt.ev("landb",{x:i.x,y:i.y,id:i.id}))}for(let i of n.bombs){if(i.air)continue;let s=i.y*V+i.x;n.fl[s]>t&&i.tk>t&&(i.tk=t)}let e=n.bombs.filter(i=>!i.air&&i.tk<=t).sort((i,s)=>i.id<s.id?-1:1);for(let i of e)rp(n,i,t);for(let i=0;i<V*_t;i++)n.g[i]===Gi&&n.burn[i]<=t&&(n.g[i]=0);if(t>=Ye&&(t-Ye)%Hi===0&&!uc(n)){let i=(t-Ye)/Hi;if(i<Zn.length){let s=Zn[i];n.g[s]!==Dn&&(n.g[s]=$n,n.it[s]=0,n.fl[s]=-1,n.bombs=n.bombs.filter(r=>r.y*V+r.x!==s),P.replay||Vt.ev("press",{c:s}))}}n.tick=t+1,n.tick%25===0&&(P.snaps.push(hc(n)),P.snaps.length>40&&P.snaps.splice(1,1))}var cc=(n,t,e)=>t<0||e<0||t>=V||e>=_t||n.g[e*V+t]!==0;function oc(n,t,e,i){if(cc(n,e,i)&&!(t.wall&&e>0&&i>0&&e<V-1&&i<_t-1&&n.g[i*V+e]===un))return!0;let s=ke(n,i*V+e);return!!(s&&!t.pass.has(s.id))}function Ho(n){if(n.curse){if(n.curse.k===0)return 2;if(n.curse.k===1)return 7.5}return 3.4+n.spd*.55}function Or(n){return{x:Math.round(n.x),y:Math.round(n.y)}}function Wi(n,t,e,i,s,r){let o=e==="x"?"y":"x",a=Math.round(t[e]),l=Math.round(t[o]),c=t[o]-l,u=e==="x"?a+i:l,h=e==="x"?l:a+i,f=oc(n,t,u,h);if(!f||(t[e]-a)*i<-.02){if(Math.abs(c)>.001){let g=Math.min(Math.abs(c),s);if(t[o]-=Math.sign(c)*g,Math.abs(c)>.3)return!0}let d=t[e]+i*s;return f&&(d=i>0?Math.min(d,a):Math.max(d,a)),t[e]=d,!0}if(Math.abs(c)>.12){let d=Math.sign(c),g=e==="x"?a+i:l+d,x=e==="x"?l+d:a+i,m=e==="x"?a:l+d,p=e==="x"?l+d:a;if(!oc(n,t,g,x)&&!oc(n,t,m,p))return t[o]+=d*Math.min(s,Math.abs(d-c)),!0}if(t.kick&&!t.drift&&Math.abs(t[e]-a)<.12){let d=ke(n,h*V+u);d&&!d.mv&&!d.kickSent&&(d.kickSent=1,fn({k:"k",bid:d.id,dir:e==="x"?i>0?2:4:i>0?3:1,x:d.x,y:d.y}),Vt.me("kick",r))}return t[e]=i>0?Math.min(t[e],a):Math.max(t[e],a),!1}function au(n,t,e,i){let s=P.sim;if(!t.al)return;t.inv>0&&(t.inv-=i),t.curse&&(t.curse.t-=i,t.curse.t<=0?t.curse=null:t.curse.k===4&&(e={x:-e.x,y:-e.y,pref:e.pref,bomb:e.bomb,b:e.b}));let r=Ho(t)*i;for(let v of s.bombs)Math.abs(t.x-v.x)<.9&&Math.abs(t.y-v.y)<.9&&t.pass.add(v.id);for(let v of[...t.pass]){let _=s.bombs.find(y=>y.id===v);(!_||Math.abs(t.x-_.x)>=.9||Math.abs(t.y-_.y)>=.9)&&t.pass.delete(v)}t.kb&&(e={...e,x:0,y:0});let o=Or(t),a=o.y*V+o.x,l=P.map.ice[a]&&!cc(s,o.x,o.y);if(P.map.hasBelt){let v=ou(s,a,s.tick);if(v){t.drift=1;let _=1e3/Ze/sc*i;jt[v]?Wi(s,t,"x",jt[v],_,n):Wi(s,t,"y",ie[v],_,n),t.drift=0,t.bd=v}else t.bd=0}let c=!1,u=e.x,h=e.y;if(t.slip=0,l){t.sl||(t.sl={x:0,y:0,m:0});let v=t.sl,_=u&&h?e.pref==="x"?u:0:u,y=u&&h&&e.pref==="x"?0:h;if(_||y?_===v.x&&y===v.y||v.m<=.02?(v.x=_,v.y=y,v.m=Math.min(1.12,v.m+i*4.2)):_===-v.x&&y===-v.y?(v.m-=i*3.4,t.slip=1,v.m<=0&&(v.x=_,v.y=y,v.m=.05)):(v.x?Math.abs(t.y-o.y)+Math.abs(t.x-o.x):Math.abs(t.x-o.x)+Math.abs(t.y-o.y))<.14||v.m<.3?(v.x=_,v.y=y,v.m=Math.max(.45,v.m*.75)):t.slip=1:(v.m-=i*.95,t.slip=v.m>.1?1:0),v.m>.02){let T=r*v.m,E=v.x?Wi(s,t,"x",v.x,T,n):Wi(s,t,"y",v.y,T,n);E||(v.m=0),c=E,t.dir=v.x?v.x>0?2:4:v.y>0?3:1,(_||y)&&(t.dir=_?_>0?2:4:y>0?3:1)}else v.m=0;!c&&(_||y)&&(t.dir=_?_>0?2:4:y>0?3:1,v.m<=0&&(v.x=_,v.y=y)),u=h=0,t.mvIce=1}else t.mvIce=0,t.sl&&(t.sl.m>.3&&!u&&!h?(u=t.sl.x,h=t.sl.y,t.sl.m-=i*5):t.sl.m=0);if(u||h){let v=u&&h?e.pref==="x"?"x":"y":u?"x":"y";v==="x"?(c=Wi(s,t,"x",u,r,n),!c&&h&&(c=Wi(s,t,"y",h,r,n))):(c=Wi(s,t,"y",h,r,n),!c&&u&&(c=Wi(s,t,"x",u,r,n))),t.dir=v==="x"?u>0?2:4:h>0?3:1,c||(t.dir=u&&!h?u>0?2:4:h&&!u?h>0?3:1:t.dir)}t.mv=c,c&&(t.an+=i*Ho(t)),t.x=qt(t.x,1,V-2),t.y=qt(t.y,1,_t-2);let f=Or(t),d=f.y*V+f.x;if(t.wcd>0)P.map.warps.some(v=>v[0]===f.x&&v[1]===f.y||v[2]===f.x&&v[3]===f.y)||(t.wcd=0);else for(let v of P.map.warps){let _=null;if(v[0]===f.x&&v[1]===f.y&&Math.abs(t.x-f.x)<.2&&Math.abs(t.y-f.y)<.2?_=[v[2],v[3]]:v[2]===f.x&&v[3]===f.y&&Math.abs(t.x-f.x)<.2&&Math.abs(t.y-f.y)<.2&&(_=[v[0],v[1]]),_&&!ke(s,_[1]*V+_[0])){t.x=_[0],t.y=_[1],t.wcd=1,Vt.ev("warp",{pid:n,x0:f.x,y0:f.y,x1:_[0],y1:_[1]});break}}if(s.g[d]===0&&s.it[d]&&!(P.got[d]>s.tick)){let v=s.it[d];P.got[d]=Math.max(s.tick,Kn()+1)+1,fn({k:"g",x:f.x,y:f.y}),op(t,v),Vt.ev("get",{pid:n,k:v,x:f.x,y:f.y})}let g=t.curse?t.curse.k:-1,x=g===5?1:t.fire;if(g===2&&(e.bomb=!0),g===3&&(e.bomb=!1),e.bomb){let v=ke(s,d);if(v&&v.pid===n&&t.line&&!t.cpu){let _=t.cap-Nr(s,n)-(P.pendB[n]||0),y=f.x,T=f.y,E=0;for(;_>0;){y+=jt[t.dir],T+=ie[t.dir];let C=T*V+y;if(cc(s,y,T)||ke(s,C)||s.it[C])break;fn({k:"b",x:y,y:T,f:x,pc:t.pc,cap:t.cap,rc:t.remote?1:0},n),_--,E++}E&&Vt.me("place",n)}else s.g[d]===0&&!v&&Nr(s,n)<t.cap&&s.fl[d]<=s.tick?(fn({k:"b",x:f.x,y:f.y,f:x,pc:t.pc,cap:t.cap,rc:t.remote&&!t.cpu?1:0},n),t.pass.add(lu),Vt.me("place",n)):!t.cpu&&e.press&&Vt.me("no",n)}if(t.carry=s.bombs.some(v=>v.held===n)?1:0,e.b){let v=s.bombs.find(_=>_.held===n);if(v)s.tick-v.ht>8&&(fn({k:"q",bid:v.id,x:f.x,y:f.y,dir:t.dir,n:4},n),Vt.me("throw",n),t.carry=0);else{let _=f.x+jt[t.dir],y=f.y+ie[t.dir],T=t.glove?ke(s,d):null,E=t.glove?ke(s,y*V+_):null,C=s.bombs.filter(U=>U.pid===n&&U.rc&&!U.air).sort((U,w)=>U.born-w.born);if(T&&!T.mv)fn({k:"h",bid:T.id,x:T.x,y:T.y},n),Vt.me("lift",n),t.carry=1;else if(E&&!E.mv)fn({k:"p",bid:E.id,dir:t.dir,x:E.x,y:E.y},n),Vt.me("punch",n);else if(C.length)fn({k:"r",bid:C[0].id},n),Vt.me("remote",n);else{let U=s.bombs.find(w=>w.mv&&w.kp===n);U?(fn({k:"s",bid:U.id},n),Vt.me("stop",n)):t.cpu||Vt.me("no",n)}}}let m=s.fl[d]>s.tick-1,p=s.g[d]===$n;if(m&&!(t.inv>0)||p){let v=s.fo[d],_=m&&v>=0&&P.order[v]||"";window.__why&&window.__why(n,t,p&&!(m&&!(t.inv>0)),v>=0?P.order[v]:""),ap(n,t,_)}}function op(n,t){if(t===Kt.skull){n.curse={k:Math.floor(Math.random()*ic.length),t:10},n.msg={t:ic[n.curse.k],a:2};return}t===Kt.glove?n.glove=1:t===Kt.wall?n.wall=1:t===Kt.remote?n.cpu||(n.remote=1):t===Kt.line?n.line=1:t===Kt.fire?n.fire=Math.min(8,n.fire+1):t===Kt.bomb?n.cap=Math.min(8,n.cap+1):t===Kt.speed?n.spd=Math.min(5,n.spd+1):t===Kt.kick?n.kick=1:t===Kt.pierce?n.pc=1:t===Kt.max&&(n.fire=8)}var lu="";P.pendB={};function fn(n,t){let e=P.sim,i=t||n.pid||P.curPid;n.pid=i,n.tk=Math.max(e.tick,Kn()+1);let s=i.replace(/[^A-Za-z0-9-]/g,"")+"_"+P.seq+++Math.random().toString(36).slice(2,5);(n.k==="b"||n.k==="t")&&(lu=s);let r=Object.assign({},n);R.db.set(Bt("e/"+P.n+"/"+s),r),n.id=s,Ys(n)}function ap(n,t,e){if(!t.al)return;t.al=0,t.dt=performance.now();let i=Or(t),s=[];for(let o=t.base;o<t.fire&&o<8;o++)s.push(Kt.fire);for(let o=t.bcap;o<t.cap;o++)s.push(Kt.bomb);for(let o=0;o<t.spd;o++)s.push(Kt.speed);t.kick&&s.push(Kt.kick),t.pc&&s.push(Kt.pierce),t.glove&&s.push(Kt.glove),t.remote&&s.push(Kt.remote),t.line&&s.push(Kt.line),t.wall&&s.push(Kt.wall),s.length&&fn({k:"x",its:s.slice(0,10),sd:Math.floor(Math.random()*1e9)},n);let r=P.sim.bombs.find(o=>o.held===n);r&&fn({k:"q",bid:r.id,x:i.x,y:i.y,dir:t.dir,n:0},n),fn({k:"d",by:e===n?"":e,x:i.x,y:i.y},n),P.dead[n]={tk:P.sim.tick,by:e},R.meta&&R.meta.ghost&&(t.gh=1,t.gp=cp(t),t.gcd=2.5)}function lp(n,t,e,i){t.al||!t.gh||(t.al=1,t.gh=0,t.x=e,t.y=i,t.fire=t.base,t.cap=t.bcap,t.spd=0,t.kick=t.pc=t.glove=t.remote=t.line=t.wall=0,t.carry=0,t.curse=null,t.inv=2,t.pass=new Set,fn({k:"v"},n),t.msg={t:"\u3075\u3063\u304B\u3064\uFF01",a:2})}var Jn=(()=>{let n=[];for(let t=1;t<V-1;t++)n.push([t,0,3]);for(let t=1;t<_t-1;t++)n.push([V-1,t,4]);for(let t=V-2;t>=1;t--)n.push([t,_t-1,1]);for(let t=_t-2;t>=1;t--)n.push([0,t,2]);return n})();function cp(n){let t=0,e=1e9;return Jn.forEach((i,s)=>{let r=Math.abs(i[0]-n.x)+Math.abs(i[1]-n.y);r<e&&(e=r,t=s)}),t}function $s(n){let t=Jn.length,e=(n.gp%t+t)%t,i=Jn[Math.floor(e)],s=Jn[(Math.floor(e)+1)%t],r=e-Math.floor(e);return{x:hn(i[0],s[0],r),y:hn(i[1],s[1],r),d:i[2]}}function cu(n){let t=$s(n),e=Math.round(t.x),i=Math.round(t.y),s=P.sim;for(let r=3;r<=6;r++){let o=e+jt[t.d]*r,a=i+ie[t.d]*r;if(o<1||a<1||o>V-2||a>_t-2)break;let l=a*V+o;if(s.g[l]===0&&!ke(s,l))return{x:o,y:a}}return null}function hu(n,t,e,i){if(!t.gh)return;t.gcd-=i;let s=Jn.length,r=$s(t),o=0;if(e.x||e.y){let a=Jn[Math.floor((t.gp%s+s)%s)],l=Jn[(Math.floor((t.gp%s+s)%s)+1)%s],c=l[0]-a[0],u=l[1]-a[1],h=c*e.x+u*e.y;o=h>0?1:h<0?-1:e.x||e.y}if(t.gp=(t.gp+o*i*5+s)%s,t.mv=!!o,o&&(t.an+=i*5),e.bomb&&t.gcd<=0){let a=cu(t);a&&(t.gcd=4,fn({k:"t",x:a.x,y:a.y,f:2},n),Vt.ev("arc",{pid:n,x0:r.x,y0:r.y,x1:a.x,y1:a.y}))}}function kr(n,t){let e=new Int32Array(V*_t).fill(1e9),i=n.tick;for(let o=0;o<V*_t;o++)n.fl[o]>=i&&(e[o]=i);let s=n.bombs.filter(o=>!o.held).map(o=>({x:o.x,y:o.y,f:o.f,pc:o.pc,tk:o.mv?i+8:o.rc?Math.min(o.tk,i+40):o.tk}));t&&s.push(t),s.sort((o,a)=>o.tk-a.tk);for(let o=0;o<s.length;o++){let a=s[o],l=a.tk,c=u=>{e[u]>l&&(e[u]=l)};c(a.y*V+a.x);for(let u=1;u<=4;u++)for(let h=1;h<=a.f;h++){let f=a.x+jt[u]*h,d=a.y+ie[u]*h,g=d*V+f,x=n.g[g];if(x===Dn||x===$n)break;c(g);let m=s.findIndex((p,v)=>v>o&&p.x===f&&p.y===d);if(m>=0){s[m].tk>l+1&&(s[m].tk=l+1,s.sort((p,v)=>p.tk-v.tk));break}if((x===un||x===Gi)&&!a.pc)break}}let r=Math.max(0,Math.floor((i-Ye)/Hi));if(i>=Ye-150)for(let o=r;o<Math.min(Zn.length,r+14);o++){let a=Ye+o*Hi,l=Zn[o];e[l]>a&&(e[l]=a)}return e}var uu=0,Br=n=>{uu=n};function hp(n,t,e){return(n.g[t]===0||uu&&n.g[t]===un&&t%V>0&&t%V<V-1&&t>=V&&t<V*(_t-1))&&(!ke(n,t)||t===e)}function Si(n,t,e,i,s,r){let o=new Int32Array(V*_t).fill(-2),a=new Int32Array(V*_t).fill(1e9),l=[t];o[t]=-1,a[t]=0;let c=n.tick;for(let u=0;u<l.length;u++){let h=l[u];if(s(h,a[h]))return{c:h,prev:o,dist:a};let f=h%V,d=h/V|0;for(let g=1;g<=4;g++){let x=(d+ie[g])*V+f+jt[g];if(o[x]!==-2||!hp(n,x,t))continue;let m=c+(a[h]+1)*i;e[x]<1e9&&(r||m+i>=e[x]-2&&m<=e[x]+Yn+2)||(o[x]=h,a[x]=a[h]+1,l.push(x))}}return null}function zr(n){let t=[],e=n.c;for(;n.prev[e]>=0;)t.unshift(e),e=n.prev[e];return t}function dc(n){let t=[];for(let e of P.order){if(e===n||P.dead[e])continue;let i=wi(e);i&&!i.gh&&t.push(Math.round(i.y)*V+Math.round(i.x))}return t}function fu(n,t,e){let i={x:0,y:0,bomb:!1};t.cpuT=(t.cpuT||0)-e,t.cpuT<=0&&(t.cpuT=.6+Math.random(),t.cmv=Math.random()<.5?1:-1);let s=$s(t),r=cu(t),o=dc(n);r&&o.some(c=>Math.abs(c%V-r.x)+Math.abs((c/V|0)-r.y)<=2)&&Math.random()<.5&&(i.bomb=!0);let a=Jn[Math.floor(t.gp)%Jn.length],l=Jn[(Math.floor(t.gp)+1)%Jn.length];return i.x=(l[0]-a[0])*t.cmv,i.y=(l[1]-a[1])*t.cmv,i}var du=[{re:.44,hit:.35,hunt:.15,trap:0,item:.7,look:7,b:0,nz:2.2,sk:0},{re:.27,hit:.75,hunt:.5,trap:.3,item:1,look:11,b:.4,nz:1.2,sk:.6},{re:.09,hit:1,hunt:1,trap:1,item:1.15,look:24,b:1,nz:.15,sk:1}],pu=[[1.1,1.3,1],[.8,1.1,1.1],[1,.9,1.25],[.9,1,1],[.7,1.5,1.2],[1.25,1,.8],[1.6,.8,.7],[1.4,1.1,.8]],up={1:3,2:3,3:3.2,4:2,5:2.6,6:5,7:2.4,8:.3,9:1.2,10:-5,11:3},_u=new Int16Array(V*_t).fill(999);Zn.forEach((n,t)=>{_u[n]=t});var mu="",gu=null,fp=n=>{let t=n.tick+"|"+n.bombs.length+"|"+n.bombs.reduce((e,i)=>e+i.x*31+i.y*7+(i.held?99:0)+(i.mv?3:0),0);return t!==mu&&(mu=t,gu=kr(n)),gu},pc=(n,t)=>n.g[t]===0&&!ke(n,t);function vu(n,t,e,i,s,r,o=1){let a={id:"?",x:t%V,y:t/V|0,f:e.fire,pc:e.pc,tk:n.tick+gs,pid:"?",born:n.tick};n.bombs.push(a);let l=kr(n);Br(e.wall?1:0);let c=0,u=!!Si(n,t,l,i,f=>l[f]>=1e9&&++c>=o,!1),h=0;if(r){Br(0);for(let f of s){if(Math.abs(f%V-t%V)+Math.abs((f/V|0)-(t/V|0))>7)continue;let d=0;Si(n,f,l,10,g=>l[g]>=1e9&&++d>4,!1),h+=l[f]<1e9?[1,.7,.45,.3,.2][d]??0:[1,.5,.3,.15,0][d]??0}Br(e.wall?1:0)}return n.bombs.pop(),{esc:u,t:h}}function xu(n,t,e,i,s){let r=0,o=0,a=0,l=t%V,c=t/V|0;i.includes(t)&&o++;for(let u=1;u<=4;u++)for(let h=1;h<=e.fire;h++){let f=(c+ie[u]*h)*V+l+jt[u]*h,d=n.g[f];if(d===Dn||d===$n)break;if(i.includes(f)&&o++,d===un){if(r++,!e.pc)break}else if(d===Gi){if(!e.pc)break}else n.it[f]&&n.it[f]!==Kt.skull&&a++;if(ke(n,f))break}return{so:r,hit:o,burn:a}}function dp(n,t,e,i,s,r){let o=t%V,a=t/V|0;for(let l=1;l<=r;l++){let c=(a+ie[e]*l)*V+o+jt[e]*l;if(i.includes(c))return l>=s?l:0;if(!pc(n,c))return 0}return 0}function yu(n,t,e){let i=P.sim,s=t.cpu,r=du[s.lv]||du[1],o=pu[ze(n)]||pu[0],a={x:0,y:0,bomb:!1,b:!1,pref:"x"},l=P.map.ice&&P.map.ice.some?P.map.ice[Math.round(t.y)*V+Math.round(t.x)]:0,c=Math.ceil(50/Ho(t)*(l?1.35:1)),u=Or(t),h=u.y*V+u.x;s.t-=e,Br(t.wall?1:0);let f=fp(i),d=f[h]<1e9,g=m=>{a.x=jt[m],a.y=ie[m],a.pref=jt[m]?"x":"y"},x=s.job;if(x){x.t-=e;let m=i.bombs.find(p=>p.held===n);if(x.t<=0||d&&!m&&x.k!=="punch"&&x.k!=="push")s.job=null;else if(x.k==="throw"){if(x.s===0)return a.bomb=!0,x.s=1,a;if(x.s===1){let p=ke(i,h);return p&&p.pid===n&&(a.b=!0,x.s=2),a}return m&&i.tick-m.ht>10&&(t.dir===x.d?(a.b=!0,s.job=null,s.t=.05):g(x.d)),a}else{if(x.k==="punch")return t.dir===x.d?(a.b=!0,s.job=null,s.t=.05):g(x.d),a;if(x.k==="push")return g(x.d),a}}if(s.t<=0||d&&!s.esc||s.path&&!s.path.length)if(s.t=r.re*(.7+Math.random()*.6),s.esc=!1,d){let m=Si(i,h,f,c,p=>f[p]>=1e9,!1);if(s.path=m?zr(m):null,s.esc=!0,t.last=m?" \u9003":" \u8A70"+(s.pl&&i.tick-s.pl<130?"\u81EA":"\u4ED6"),!m&&Math.random()<r.sk){for(let _=1;_<=4;_++){let y=(u.y+ie[_])*V+u.x+jt[_],T=y+ie[_]*V+jt[_],E=ke(i,y);if(!(!E||E.mv)){if(t.glove)return s.job={k:"punch",d:_,t:.4},a;if(t.kick&&pc(i,T))return s.job={k:"push",d:_,t:.22},a}}let p=f[h],v=null;if(Si(i,h,f,c,_=>(f[_]>p&&(p=f[_],v=_),!1),!1),v!=null){let _=Si(i,h,f,c,y=>y===v,!1);s.path=_?zr(_):null}}}else{s.path=null;let m=dc(n),p=Nr(i,n)<t.cap&&!ke(i,h)&&i.g[h]===0,v=i.tick>Ye-1300,_=!i.g.some(b=>b===un);if(Math.random()<r.b)for(let b=1;b<=4;b++){let I=(u.y+ie[b])*V+u.x+jt[b],D=ke(i,I);if(t.kick&&D&&!D.mv&&D.tk-i.tick>28&&dp(i,I,b,m,2,9))return s.job={k:"push",d:b,t:.2},a;if(t.glove&&p){let O=u.x+jt[b]*4,G=u.y+ie[b]*4;if(O>0&&G>0&&O<V-1&&G<_t-1){let $=G*V+O;if(m.some(q=>Math.abs(q%V-O)+Math.abs((q/V|0)-G)<=1)&&pc(i,$)&&Math.random()<.5)return s.job={k:"throw",d:b,s:0,t:1.1},a}}}if(p){let b=xu(i,h,t,m),I=b.so>0&&Math.random()<.9-r.nz*.12||b.hit>0&&Math.random()<r.hit,D=m.some(G=>Math.abs(G%V-u.x)+Math.abs((G/V|0)-u.y)<=5),O=null;if((I||D&&r.trap)&&(O=vu(i,h,t,c,m,D&&r.trap>0,D?[1,2,3][s.lv]:1),O.t>.12&&Math.random()<r.trap*(.35+O.t)?I=!0:I&&!b.hit&&b.burn&&s.lv&&b.burn>=b.so&&(I=!1)),I&&O.esc)return s.pl=i.tick,a.bomb=!0,s.t=.04,a}let y=[],T=Si(i,h,f,c,(b,I)=>I>r.look?!0:(y.push([b,I]),!1),!0),E=1e9,C=-1e9,U=-1,w=[];for(let[b,I]of y){let D=b%V,O=b/V|0,G=-I*.3+(Math.random()-.5)*r.nz,$=i.it[b];if($&&i.g[b]===0){let H=up[$]||1;G+=(s.lv===0&&$===Kt.skull?2:H)*1.5*r.item*o[1]}let q=xu(i,b,t,m);G+=Math.min(3,q.so)*1.15*o[2]-(s.lv?q.burn*.5:0),q.hit&&(G+=2.6*r.hunt*o[0]*(_?1.6:1));let Q=99;for(let H of m)Q=Math.min(Q,Math.abs(H%V-D)+Math.abs((H/V|0)-O));if(G-=Math.min(Q,14)*(_?.55:i.tick>1500?.24:.13)*r.hunt*o[0],v){let H=_u[b];G+=(H>=900?1:H/Zn.length)*(i.tick>Ye-400?9:5)*(s.lv?1:.35)}i.g[b]===un&&(G-=2),Q<=5&&r.trap&&w.push([G,b]),G>C&&(C=G,U=b)}if(w.length&&p){w.sort((b,I)=>I[0]-b[0]);for(let[b,I]of w.slice(0,s.lv===2?7:3)){if(i.g[I]!==0)continue;let D=vu(i,I,t,c,m,!0,3),O=b+8*D.t*r.trap*o[0];D.t&&D.esc&&O>C&&(C=O,U=I)}}if(U>=0&&U!==h){let b=Si(i,h,f,c,I=>I===U,!0);s.path=b?zr(b):null}else if(U===h&&p&&_){let b=Si(i,h,f,c,(I,D)=>D>=2&&Math.random()<.3,!0);s.path=b?zr(b):null}}if(s.path&&s.path.length){let m=s.path[0],p=m%V,v=m/V|0,_=P.map.ice[h]?.24:.08;if(Math.abs(t.x-p)<_&&Math.abs(t.y-v)<_)s.path.shift();else{let y=p-t.x,T=v-t.y;Math.abs(y)>Math.abs(T)?(a.x=Math.sign(y),Math.abs(T)>.05&&(a.y=Math.sign(T)),a.pref="x"):(a.y=Math.sign(T),Math.abs(y)>.05&&(a.x=Math.sign(y)),a.pref="y"),!s.esc&&f[m]<1e9&&f[m]-i.tick<c*2+Yn&&(a.x=0,a.y=0,s.path=null,s.t=0)}}else{let m=u.x-t.x,p=u.y-t.y;Math.abs(m)>.12?(a.x=Math.sign(m),a.pref="x"):Math.abs(p)>.12&&(a.y=Math.sign(p),a.pref="y")}return a}var Hr={},Vr={},dn={},Fn={};addEventListener("keydown",n=>{n.target.tagName==="INPUT"&&n.target.offsetParent!==null||(Hr[n.code]=!0,n.repeat||(Vr[n.code]=!0),["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Tab"].includes(n.code)&&n.preventDefault(),Vt.wake())});addEventListener("keyup",n=>{Hr[n.code]=!1});addEventListener("blur",()=>{for(let n in Hr)Hr[n]=!1});addEventListener("pointerdown",()=>Vt.wake());var mc={kb1:{l:["KeyA"],r:["KeyD"],u:["KeyW"],d:["KeyS"],a:["Space"],b:["KeyF","ShiftLeft","KeyE"],st:["Escape","KeyP"]},kb2:{l:["ArrowLeft"],r:["ArrowRight"],u:["ArrowUp"],d:["ArrowDown"],a:["Enter","Slash","Numpad0"],b:["ShiftRight","Period","Numpad1"],st:["Backspace"]}};var pn={},bu={};function pp(){return P.active&&!Object.values(R.local).some(n=>n.dev==="kb2")}function Mu(){let n={},t=o=>o.some(a=>Hr[a]||Vr[a]),e=o=>o.some(a=>Vr[a]),i=pp();for(let o in mc){let a=mc[o];if(o==="kb1"&&i){let l=mc.kb2;a={l:a.l.concat(l.l),r:a.r.concat(l.r),u:a.u.concat(l.u),d:a.d.concat(l.d),a:a.a.concat(l.a),b:a.b.concat(l.b),st:a.st.concat(l.st)}}n[o]={x:(t(a.r)?1:0)-(t(a.l)?1:0),y:(t(a.d)?1:0)-(t(a.u)?1:0),a:t(a.a),b:t(a.b),st:t(a.st),ha:e(a.a),hb:e(a.b),hst:e(a.st),lr:a}}let s=navigator.getGamepads?navigator.getGamepads():[];for(let o of s){if(!o||!o.connected)continue;let a=Math.abs(o.axes[0])>.4?o.axes[0]:0,l=Math.abs(o.axes[1])>.4?o.axes[1]:0,c=f=>o.buttons[f]&&o.buttons[f].pressed,u=qt((c(15)?1:0)-(c(14)?1:0),-1,1),h=qt((c(13)?1:0)-(c(12)?1:0),-1,1);!u&&!h&&(Math.abs(a)>Math.abs(l)?u=Math.sign(a):l&&(h=Math.sign(l))),n["gp"+o.index]={x:u,y:h,a:c(0),b:c(1)||c(2)||c(3),st:c(9)}}n.touch={x:(dn.r||Fn.r?1:0)-(dn.l||Fn.l?1:0),y:(dn.d||Fn.d?1:0)-(dn.u||Fn.u?1:0),a:!!(dn.a||Fn.a),ha:!!Fn.a,b:!!(dn.b||Fn.b),hb:!!Fn.b,st:!1};let r=Object.values(n);n.any={x:qt(r.reduce((o,a)=>o+a.x,0),-1,1),y:qt(r.reduce((o,a)=>o+a.y,0),-1,1),a:r.some(o=>o.a),b:r.some(o=>o.b),st:r.some(o=>o.st),ha:r.some(o=>o.ha),hb:r.some(o=>o.hb),hst:r.some(o=>o.hst)};for(let o in n){let a=n[o],l=bu[o]||{};a.ha&&l.a&&(l.a=!1),a.hb&&l.b&&(l.b=!1),a.hst&&l.st&&(l.st=!1),a.pa=a.a&&!l.a,a.pbb=!!a.b&&!l.b,a.pst=a.st&&!l.st,a.lx=a.x,a.ly=a.y,a.x&&a.y?a.pref=l.x!==a.x?"x":l.y!==a.y?"y":l.pref||"x":a.pref=a.x?"x":"y";let c=(u,h)=>{let f=l[u+"T"]||0;return h===0?(a[u+"T"]=0,0):Math.sign(h)!==Math.sign(l[u]||0)?(a[u+"T"]=.28,h):(a[u+"T"]=f-1/60,a[u+"T"]<=0?(a[u+"T"]=.07,h):0)};a.px=c("x",a.x),a.py=c("y",a.y)}for(let o in Vr)delete Vr[o];for(let o in Fn)delete Fn[o];return bu=n,pn=n,n}function Go(n){let t=R.local[n];return t&&pn[t.dev]||null}var vc=globalThis.NetDB,Bt=n=>"r/"+R.code+(n?"/"+n:"");function wu(n){return!!R.local[n]||R.host&&n[0]==="c"}function Tu(){for(let n of R.L)try{n()}catch{}R.L=[],P.evOff&&(P.evOff(),P.evOff=null)}function Gr(){let n=vc.mem(),t=n.now.bind(n),e=0,i=0;return n.now=()=>i||t()-e,n.hold=s=>{s&&!i?i=t()-e:!s&&i&&(e=t()-i,i=0)},n.frz=()=>i>0,n}var Eu=2;function vs(n,t,e){Tu(),R.db=n,R.code=t,R.host=e,R.meta=null,R.players={},R.states={},R.buf={},R.local={},R.seenMeta=!1,R.online=n.kind!=="mem",P.n=-1,e&&(R.online&&vc.hub.report("bomber",t),n.set(Bt("m"),{v:Eu,host:Fr,hostName:R.name,st:"lobby",stage:0,target:2,time:2,cpu:R.online?0:3,lv:1,ghost:0,wins:{},t:n.now()}),n.dis(Bt("m")),n.dis(Bt("e")),n.dis(Bt("s")),R.online&&(R.pub=vc.lobby.publish("bomber",t,{host:R.name,n:0,st:"lobby"}))),R.L.push(n.on(Bt("m"),"value",(s,r)=>mp(r))),R.L.push(n.on(Bt("p"),"value",(s,r)=>{R.players=r||{},R.host&&R.pub&&R.pub.update({n:Object.values(R.players).filter(o=>!o.cpu).length}),Y.scr==="lobby"&&Y.lobby()}));let i=(s,r)=>{if(!r||wu(s))return;R.states[s]=r;let o=R.buf[s]||(R.buf[s]=[]);(!o.length||o[o.length-1].t<r.t)&&(o.push(r),o.length>20&&o.shift())};R.L.push(n.on(Bt("s"),"child_added",i),n.on(Bt("s"),"child_changed",i)),e||setTimeout(()=>{R.code===t&&!R.seenMeta&&Y.scr==="lobby"&&ai("\u90E8\u5C4B\u300C"+t+"\u300D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002\u30B3\u30FC\u30C9\u3092\u78BA\u304B\u3081\u3066\u304F\u3060\u3055\u3044\u3002")},5e3),Y.lobby()}function ai(n){let t=R.db;if(t&&R.code){for(let i in R.local)t.remove(Bt("p/"+i)),t.remove(Bt("s/"+i)),t.undis(Bt("p/"+i));R.host&&t.remove(Bt())}R.pub&&(R.pub.close(),R.pub=null),Tu();let e=R.online;R.code="",R.meta=null,R.local={},P.active=!1,P.menu=!1,R.err=n||"",P.res=null,Vt.ev("leave",{}),e?Y.online():Y.title()}function Zs(n){let t=R.db;if(!t||!R.meta||R.meta.st!=="lobby"||Object.values(R.players).filter(l=>!l.cpu).length>=4||Object.values(R.local).some(l=>l.dev===n))return;let i=0;for(;R.local[Fr+"-"+i];)i++;let s=Fr+"-"+i,r=new Set(Object.values(R.players).map(l=>l.char)),o=0;for(;r.has(o)&&o<Un.length-1;)o++;R.local[s]={dev:n};let a=Object.keys(R.local).length;t.set(Bt("p/"+s),{name:R.online&&a===1?R.name:R.online?R.name+a:R.solo?"\u3042\u306A\u305F":"P"+(i+1),char:o,ok:!1,t:t.now(),dev:Fr}),t.dis(Bt("p/"+s)),t.dis(Bt("s/"+s)),Vt.sfx("ok")}function xc(n){let t=R.db;delete R.local[n],t.remove(Bt("p/"+n)),t.undis(Bt("p/"+n)),Vt.sfx("bad")}function mp(n){if(n&&R.code&&!R.host&&n.v!==Eu){R.seenMeta=!1,R.meta=null,ai("\u30B2\u30FC\u30E0\u306E \u7248\u304C \u3061\u304C\u3044\u307E\u3059\u30022\u4EBA\u3068\u3082 \u30DA\u30FC\u30B8\u3092 \u958B\u304D\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return}if(R.meta=n,n&&(R.seenMeta=!0),!n){R.seenMeta&&R.code&&ai("\u90E8\u5C4B\u304C\u306A\u304F\u306A\u308A\u307E\u3057\u305F\uFF08\u30DB\u30B9\u30C8\u304C\u9000\u51FA\u3057\u307E\u3057\u305F\uFF09");return}if(n.st==="lobby"){P.active=!1,Y.lobby();return}if(n.st==="game"||n.st==="end"){if(!Object.keys(R.local).some(e=>(n.order||[]).includes(e))&&!R.host){Y.lobby();return}n.rd&&n.rd.n!==P.n&&gp(n),P.active||(P.active=!0,Y.game()),n.rd&&n.rd.ph==="res"&&(!P.res||P.res.n!==n.rd.n)&&(P.res={n:n.rd.n,w:n.rd.w,t:performance.now()},Vt.ev("res",{w:n.rd.w})),n.st==="end"&&Y.scr!=="end"&&Y.end()}}function gp(n){let t=n.rd;nu(n.time||2),P.n=t.n,P.t0=t.t0,P.seed=t.seed,P.map=iu(n.stage,t.seed),P.map.hasBelt=P.map.belt.some(i=>i),P.stage=n.stage,P.bg=null,P.res=null,P.got={},P.EV=[],P.EVID=new Set,P.sim=ru(P.map),P.snaps=[hc(P.sim)],P.boomed=new Set,P.dead={},P.parts=[],P.fx=[],P.seq=0,P.cnt=-1,P.endAt=0,P.order=n.order.slice(),P.oidx={},n.order.forEach((i,s)=>P.oidx[i]=s),R.buf={},R.states={},P.me={};let e=sn[n.stage]&&sn[n.stage].rich;n.order.forEach((i,s)=>{if(!wu(i))return;let[r,o]=zo[n.order.length===2&&s===1?1:s];P.me[i]={x:r,y:o,al:1,gh:0,base:e?3:2,bcap:e?3:1,fire:e?3:2,cap:e?3:1,spd:0,kick:0,pc:0,glove:0,remote:0,line:0,wall:0,carry:0,curse:null,inv:0,dir:3,an:0,mv:0,pass:new Set,wcd:0,sent:"",cpu:i[0]==="c"?{t:0,path:null,goal:null,lv:n.lv}:null,gp:0,gcd:0,kills:0}}),P.evOff&&P.evOff(),P.evOff=R.db.on(Bt("e/"+t.n),"child_added",(i,s)=>{s&&!P.EVID.has(i)&&(s.id=i,Ys(s))}),Vt.ev("round",{n:t.n}),R.host&&t.n>1&&R.db.remove(Bt("e/"+(t.n-1)))}function Kn(){return Math.floor((R.db.now()-P.t0)/Ze)}function Su(n,t){return zo[t===2&&n===1?1:n]}function Wo(){let n=R.db,t=R.meta,e=Object.entries(R.players).filter(([,c])=>!c.cpu).sort((c,u)=>(c[1].t||0)-(u[1].t||0)).slice(0,4),i=qt(t.cpu,0,4-e.length),s=new Set(e.map(([,c])=>c.char)),r=e.map(([c])=>c);for(let c=0;c<i;c++){let u=0;for(;s.has(u);)u++;s.add(u);let h="c"+(c+1);n.set(Bt("p/"+h),{name:Un[u%Un.length].name,char:u%Un.length,ok:!0,cpu:!0,t:n.now()+c}),r.push(h)}let o={},a={};r.forEach(c=>{o[c]=0,a[c]=0}),n.remove(Bt("e")),n.remove(Bt("s"));let l=t.rand?Math.floor(Math.random()*sn.length):t.stage;n.update(Bt("m"),{st:"game",order:r,wins:o,kills:a,win:null,stage:l,rd:{n:1,ph:"play",seed:Math.floor(Math.random()*1e9),t0:n.now()+3500}}),R.pub&&R.pub.update({st:"game"})}function vp(){let n=R.db,t=R.meta;if(!t||t.st!=="game"||!t.rd)return;let e=t.rd,i=n.now(),s=e.seed+e.ph;if(P.hw!==s){if(e.ph==="play"){let r=Kn();if(r<0||e.n!==P.n)return;for(let a of t.order)if(!(a[0]==="c"||P.dead[a])&&!R.players[a]){let l="x"+a.replace(/[^A-Za-z0-9-]/g,"");if(!P.EVID.has(l)){let c={k:"d",pid:a,by:"",tk:P.sim.tick};n.set(Bt("e/"+P.n+"/"+l),c),c.id=l,Ys(c)}}let o=t.order.filter(a=>!P.dead[a]);if(o.length<=1||r>=ec){if(P.endAt||(P.endAt=i+(o.length?450:900)),i>=P.endAt){P.hw=s;let a=o.length===1?o[0]:null,l=Object.assign({},t.wins);a&&(l[a]=(l[a]||0)+1);let c=Object.assign({},t.kills||{});for(let u in P.dead){let h=P.dead[u].by;h&&h!==u&&c[h]!=null&&c[h]++}n.update(Bt("m"),{wins:l,kills:c,rd:{n:e.n,ph:"res",w:a,seed:e.seed,t0:e.t0,t1:i}})}}else P.endAt=0}else if(e.ph==="res"&&i-e.t1>4200){P.hw=s;let r=null;for(let o of t.order)(t.wins[o]||0)>=t.target&&(r=o);if(r){n.update(Bt("m"),{st:"end",win:r}),R.pub&&R.pub.update({st:"end"});return}n.update(Bt("m"),{rd:{n:e.n+1,ph:"play",seed:Math.floor(Math.random()*1e9),t0:i+3500}})}}}var gc=0;function Au(n){let t=R.meta;if(R.db&&R.db.frz&&R.db.frz()||!P.sim||!t||!t.rd)return;let e=R.db,i=Kn(),s=0;for(;P.sim.tick<=i&&s<200;)fc(P.sim),s++;if(i<0){let a=Math.ceil(-i*Ze/1e3);a!==P.cnt&&a<=3&&(P.cnt=a,Vt.ev("count",{n:a}))}else P.cnt!==0&&(P.cnt=0,Vt.ev("go",{}));let r=i>=0&&t.rd.ph==="play"&&!P.menuBlock;gc+=n;let o=0;for(;gc>=1/120&&o<12;){gc-=1/120,o++;for(let a in P.me){let l=P.me[a];if(!r)continue;P.curPid=a;let c;if(window.__bAuto&&!l.cpu&&(l.cpu={t:0,path:null,lv:2,auto:1}),l.cpu)c=l.al?yu(a,l,1/120):fu(a,l,1/120);else{let u=Go(a);c=u&&!P.menu?{x:u.x,y:u.y,pref:u.pref,bomb:u.pa||l.bufA>0,b:u.pbb,press:u.pa}:{x:0,y:0,bomb:!1},u&&(u.pa=!1,u.pbb=!1)}l.al?au(a,l,c,1/120):hu(a,l,c,1/120)}}if(P.sendT=(P.sendT||0)-n,P.sendT<=0){P.sendT=1/14;let a=l=>Math.round(l*100)/100;for(let l in P.me){let c=P.me[l],u=c.gh?$s(c):c,h=a(u.x)+"|"+a(u.y)+"|"+c.al+"|"+c.gh+"|"+c.dir+"|"+(c.curse?1:0)+"|"+(c.inv>0?1:0)+"|"+c.fire+c.cap+c.spd+c.kick+c.glove+c.wall;h===c.sent&&!c.mv||(c.sent=h,e.set(Bt("s/"+l),{n:P.n,t:e.now(),x:a(u.x),y:a(u.y),d:c.dir,m:c.mv?1:0,al:c.al,gh:c.gh?1:0,cu:c.curse?1:0,iv:c.inv>0?1:0,sl:c.slip?1:0,i:[c.fire,c.cap,c.spd+1,...[c.kick&&4,c.pc&&5,c.glove&&7,c.remote&&8,c.line&&9,c.wall&&11,c.curse&&10].filter(Boolean)]}))}}R.host&&vp()}function ze(n){let t=R.players[n];return t?(t.char||0)%Un.length:0}function Xi(n){let t=P.oidx&&P.oidx[n]!=null?P.oidx[n]:(R.meta&&R.meta.order||[]).indexOf(n);return Ur[t<0?5:t]}function xs(n){let t=R.players[n];return t?t.name:"?"}function wi(n){let t=P.me[n];if(t){if(t.gh){let l=$s(t);return{x:l.x,y:l.y,d:t.dir,m:t.mv,al:0,gh:1,an:t.an}}return{x:t.x,y:t.y,d:t.dir,m:t.mv,al:t.al,gh:0,an:t.an,cu:t.curse?1:0,iv:t.inv>0?1:0}}let e=R.buf[n];if(!e||!e.length){let l=P.oidx[n];if(l==null)return null;let c=Su(l,P.order.length);return{x:c[0],y:c[1],d:3,m:0,al:P.dead[n]?0:1,gh:0,an:0}}let i=R.db.now()-130,s=e[0],r=e[e.length-1];for(let l=0;l<e.length-1;l++)if(e[l].t<=i&&e[l+1].t>=i){s=e[l],r=e[l+1];break}if(r.n!==P.n){let l=P.oidx[n];if(l==null)return null;let c=Su(l,P.order.length);return{x:c[0],y:c[1],d:3,m:0,al:1,gh:0,an:0}}let o=r.t>s.t?qt((i-s.t)/(r.t-s.t),0,1):1,a=Math.abs(s.x-r.x)+Math.abs(s.y-r.y)>2;return{x:a?r.x:hn(s.x,r.x,o),y:a?r.y:hn(s.y,r.y,o),d:r.d,m:r.m,cu:r.cu,iv:r.iv,al:P.dead[n]?0:r.al,gh:r.gh,an:r.m?R.db.now()/1e3*4:0}}var Yu=0,$c=1,$u=2;var Zc=1,Zu=2,pi=3,Pi=0,qe=1,xn=2,Ni=0,Li=1,Jc=2,Kc=3,jc=4,rs=5,hi=100,Ju=101,Ku=102,ju=103,Qu=104,tf=200,mi=201,ef=202,nf=203,fa=204,ts=205,sf=206,rf=207,of=208,af=209,lf=210,cf=211,hf=212,uf=213,ff=214,Da=0,_r=1,Ua=2,ws=3,Fa=4,Na=5,Oa=6,ka=7,Qc=0,df=1,pf=2,ii=0,mf=1,gf=2,vf=3,xf=4,_f=5,yf=6,bf=7;var th=300,Is=301,Ps=302,Ba=303,za=304,uo=306,ur=1e3,Qi=1001,da=1002,Fe=1003,Mf=1004;var fo=1005;var Ne=1006,Va=1007;var Vn=1008;var Hn=1009,eh=1010,nh=1011,yr=1012,Ha=1013,An=1014,si=1015,gi=1016,Ga=1017,Wa=1018,br=1020,ih=35902,sh=35899,rh=1021,oh=1022,Gn=1023,fr=1026,Mr=1027,Xa=1028,qa=1029,po=1030,Ya=1031;var $a=1033,mo=33776,go=33777,vo=33778,xo=33779,Za=35840,Ja=35841,Ka=35842,ja=35843,Qa=36196,tl=37492,el=37496,nl=37808,il=37809,sl=37810,rl=37811,ol=37812,al=37813,ll=37814,cl=37815,hl=37816,ul=37817,fl=37818,dl=37819,pl=37820,ml=37821,gl=36492,vl=36494,xl=36495,_l=36283,yl=36284,bl=36285,Ml=36286;var Kr=2300,pa=2301,ha=2302,Hc=2400,Gc=2401,Wc=2402;var Sf=3200,wf=3201;var Tf=0,Ef=1,Cn="",Tn="srgb",Di="srgb-linear",jr="linear",pe="srgb";var Ss=7680;var Xc=519,Af=512,Cf=513,Rf=514,Ls=515,If=516,Pf=517,Lf=518,Df=519,qc=35044,Sr=35048;var ah="300 es",ei=2e3,Qr=2001;var Ui=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},Je=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var _c=Math.PI/180,ma=180/Math.PI;function _o(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Je[n&255]+Je[n>>8&255]+Je[n>>16&255]+Je[n>>24&255]+"-"+Je[t&255]+Je[t>>8&255]+"-"+Je[t>>16&15|64]+Je[t>>24&255]+"-"+Je[e&63|128]+Je[e>>8&255]+"-"+Je[e>>16&255]+Je[e>>24&255]+Je[i&255]+Je[i>>8&255]+Je[i>>16&255]+Je[i>>24&255]).toLowerCase()}function se(n,t,e){return Math.max(t,Math.min(e,n))}function xp(n,t){return(n%t+t)%t}function yc(n,t,e){return(1-e)*n+e*t}function Wr(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function mn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var Jt=class n{constructor(t=0,e=0){n.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(se(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(se(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},vn=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let l=i[s+0],c=i[s+1],u=i[s+2],h=i[s+3],f=r[o+0],d=r[o+1],g=r[o+2],x=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=u,t[e+3]=h;return}if(a===1){t[e+0]=f,t[e+1]=d,t[e+2]=g,t[e+3]=x;return}if(h!==x||l!==f||c!==d||u!==g){let m=1-a,p=l*f+c*d+u*g+h*x,v=p>=0?1:-1,_=1-p*p;if(_>Number.EPSILON){let T=Math.sqrt(_),E=Math.atan2(T,p*v);m=Math.sin(m*E)/T,a=Math.sin(a*E)/T}let y=a*v;if(l=l*m+f*y,c=c*m+d*y,u=u*m+g*y,h=h*m+x*y,m===1-a){let T=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=T,c*=T,u*=T,h*=T}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],u=i[s+3],h=r[o],f=r[o+1],d=r[o+2],g=r[o+3];return t[e]=a*g+u*h+l*d-c*f,t[e+1]=l*g+u*f+c*h-a*d,t[e+2]=c*g+u*d+a*f-l*h,t[e+3]=u*g-a*h-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(i/2),u=a(s/2),h=a(r/2),f=l(i/2),d=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=f*u*h+c*d*g,this._y=c*d*h-f*u*g,this._z=c*u*g+f*d*h,this._w=c*u*h-f*d*g;break;case"YXZ":this._x=f*u*h+c*d*g,this._y=c*d*h-f*u*g,this._z=c*u*g-f*d*h,this._w=c*u*h+f*d*g;break;case"ZXY":this._x=f*u*h-c*d*g,this._y=c*d*h+f*u*g,this._z=c*u*g+f*d*h,this._w=c*u*h-f*d*g;break;case"ZYX":this._x=f*u*h-c*d*g,this._y=c*d*h+f*u*g,this._z=c*u*g-f*d*h,this._w=c*u*h+f*d*g;break;case"YZX":this._x=f*u*h+c*d*g,this._y=c*d*h+f*u*g,this._z=c*u*g-f*d*h,this._w=c*u*h-f*d*g;break;case"XZY":this._x=f*u*h-c*d*g,this._y=c*d*h-f*u*g,this._z=c*u*g+f*d*h,this._w=c*u*h+f*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],u=e[6],h=e[10],f=i+a+h;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(u-l)*d,this._y=(r-c)*d,this._z=(o-s)*d}else if(i>a&&i>h){let d=2*Math.sqrt(1+i-a-h);this._w=(u-l)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+c)/d}else if(a>h){let d=2*Math.sqrt(1+a-i-h);this._w=(r-c)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(l+u)/d}else{let d=2*Math.sqrt(1+h-i-a);this._w=(o-s)/d,this._x=(r+c)/d,this._y=(l+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(se(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,u=e._w;return this._x=i*u+o*a+s*c-r*l,this._y=s*u+o*l+r*a-i*c,this._z=r*u+o*c+i*l-s*a,this._w=o*u-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let i=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+i*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let d=1-e;return this._w=d*o+e*this._w,this._x=d*i+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),u=Math.atan2(c,a),h=Math.sin((1-e)*u)/c,f=Math.sin(e*u)/c;return this._w=o*h+this._w*f,this._x=i*h+this._x*f,this._y=s*h+this._y*f,this._z=r*h+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},N=class n{constructor(t=0,e=0,i=0){n.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Cu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Cu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*i),u=2*(a*e-r*s),h=2*(r*i-o*e);return this.x=e+l*c+o*h-a*u,this.y=i+l*u+a*c-r*h,this.z=s+l*h+r*u-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this.z=se(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this.z=se(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(se(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return bc.copy(this).projectOnVector(t),this.sub(bc)}reflect(t){return this.sub(bc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(se(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},bc=new N,Cu=new vn,Gt=class n{constructor(t,e,i,s,r,o,a,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,l,c)}set(t,e,i,s,r,o,a,l,c){let u=this.elements;return u[0]=t,u[1]=s,u[2]=a,u[3]=e,u[4]=r,u[5]=l,u[6]=i,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],u=i[4],h=i[7],f=i[2],d=i[5],g=i[8],x=s[0],m=s[3],p=s[6],v=s[1],_=s[4],y=s[7],T=s[2],E=s[5],C=s[8];return r[0]=o*x+a*v+l*T,r[3]=o*m+a*_+l*E,r[6]=o*p+a*y+l*C,r[1]=c*x+u*v+h*T,r[4]=c*m+u*_+h*E,r[7]=c*p+u*y+h*C,r[2]=f*x+d*v+g*T,r[5]=f*m+d*_+g*E,r[8]=f*p+d*y+g*C,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8];return e*o*u-e*a*c-i*r*u+i*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8],h=u*o-a*c,f=a*l-u*r,d=c*r-o*l,g=e*h+i*f+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return t[0]=h*x,t[1]=(s*c-u*i)*x,t[2]=(a*i-s*o)*x,t[3]=f*x,t[4]=(u*e-s*l)*x,t[5]=(s*r-a*e)*x,t[6]=d*x,t[7]=(i*l-c*e)*x,t[8]=(o*e-i*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Mc.makeScale(t,e)),this}rotate(t){return this.premultiply(Mc.makeRotation(-t)),this}translate(t,e){return this.premultiply(Mc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Mc=new Gt;function lh(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function dr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Uf(){let n=dr("canvas");return n.style.display="block",n}var Ru={};function pr(n){n in Ru||(Ru[n]=!0,console.warn(n))}function Ff(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var Iu=new Gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Pu=new Gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function _p(){let n={enabled:!0,workingColorSpace:Di,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===pe&&(s.r=Ii(s.r),s.g=Ii(s.g),s.b=Ii(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===pe&&(s.r=hr(s.r),s.g=hr(s.g),s.b=hr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Cn?jr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return pr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return pr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Di]:{primaries:t,whitePoint:i,transfer:jr,toXYZ:Iu,fromXYZ:Pu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Tn},outputColorSpaceConfig:{drawingBufferColorSpace:Tn}},[Tn]:{primaries:t,whitePoint:i,transfer:pe,toXYZ:Iu,fromXYZ:Pu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Tn}}}),n}var ae=_p();function Ii(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function hr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Js,ga=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Js===void 0&&(Js=dr("canvas")),Js.width=t.width,Js.height=t.height;let s=Js.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=Js}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=dr("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Ii(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Ii(e[i]/255)*255):e[i]=Ii(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},yp=0,mr=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:yp++}),this.uuid=_o(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Sc(s[o].image)):r.push(Sc(s[o]))}else r=Sc(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function Sc(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?ga.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var bp=0,wc=new N,Qe=class n extends Ui{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=Qi,s=Qi,r=Ne,o=Vn,a=Gn,l=Hn,c=n.DEFAULT_ANISOTROPY,u=Cn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:bp++}),this.uuid=_o(),this.name="",this.source=new mr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Jt(0,0),this.repeat=new Jt(1,1),this.center=new Jt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Gt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(wc).x}get height(){return this.source.getSize(wc).y}get depth(){return this.source.getSize(wc).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==th)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ur:t.x=t.x-Math.floor(t.x);break;case Qi:t.x=t.x<0?0:1;break;case da:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ur:t.y=t.y-Math.floor(t.y);break;case Qi:t.y=t.y<0?0:1;break;case da:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Qe.DEFAULT_IMAGE=null;Qe.DEFAULT_MAPPING=th;Qe.DEFAULT_ANISOTROPY=1;var ve=class n{constructor(t=0,e=0,i=0,s=1){n.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,l=t.elements,c=l[0],u=l[4],h=l[8],f=l[1],d=l[5],g=l[9],x=l[2],m=l[6],p=l[10];if(Math.abs(u-f)<.01&&Math.abs(h-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+x)<.1&&Math.abs(g+m)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(c+1)/2,y=(d+1)/2,T=(p+1)/2,E=(u+f)/4,C=(h+x)/4,U=(g+m)/4;return _>y&&_>T?_<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(_),s=E/i,r=C/i):y>T?y<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),i=E/s,r=U/s):T<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),i=C/r,s=U/r),this.set(i,s,r,e),this}let v=Math.sqrt((m-g)*(m-g)+(h-x)*(h-x)+(f-u)*(f-u));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(h-x)/v,this.z=(f-u)/v,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this.z=se(this.z,t.z,e.z),this.w=se(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this.z=se(this.z,t,e),this.w=se(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(se(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},va=class extends Ui{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ne,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new ve(0,0,t,e),this.scissorTest=!1,this.viewport=new ve(0,0,t,e);let s={width:t,height:e,depth:i.depth},r=new Qe(s);this.textures=[];let o=i.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(t={}){let e={minFilter:Ne,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new mr(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Xe=class extends va{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},to=class extends Qe{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Fe,this.minFilter=Fe,this.wrapR=Qi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var gr=class extends Qe{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Fe,this.minFilter=Fe,this.wrapR=Qi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var On=class{constructor(t=new N(1/0,1/0,1/0),e=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(jn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(jn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=jn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,jn):jn.fromBufferAttribute(r,o),jn.applyMatrix4(t.matrixWorld),this.expandByPoint(jn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Xo.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Xo.copy(i.boundingBox)),Xo.applyMatrix4(t.matrixWorld),this.union(Xo)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,jn),jn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Xr),qo.subVectors(this.max,Xr),Ks.subVectors(t.a,Xr),js.subVectors(t.b,Xr),Qs.subVectors(t.c,Xr),qi.subVectors(js,Ks),Yi.subVectors(Qs,js),_s.subVectors(Ks,Qs);let e=[0,-qi.z,qi.y,0,-Yi.z,Yi.y,0,-_s.z,_s.y,qi.z,0,-qi.x,Yi.z,0,-Yi.x,_s.z,0,-_s.x,-qi.y,qi.x,0,-Yi.y,Yi.x,0,-_s.y,_s.x,0];return!Tc(e,Ks,js,Qs,qo)||(e=[1,0,0,0,1,0,0,0,1],!Tc(e,Ks,js,Qs,qo))?!1:(Yo.crossVectors(qi,Yi),e=[Yo.x,Yo.y,Yo.z],Tc(e,Ks,js,Qs,qo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,jn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(jn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ti[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ti[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ti[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ti[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ti[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ti[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ti[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ti[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ti),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Ti=[new N,new N,new N,new N,new N,new N,new N,new N],jn=new N,Xo=new On,Ks=new N,js=new N,Qs=new N,qi=new N,Yi=new N,_s=new N,Xr=new N,qo=new N,Yo=new N,ys=new N;function Tc(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){ys.fromArray(n,r);let a=s.x*Math.abs(ys.x)+s.y*Math.abs(ys.y)+s.z*Math.abs(ys.z),l=t.dot(ys),c=e.dot(ys),u=i.dot(ys);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}var Mp=new On,qr=new N,Ec=new N,ui=class{constructor(t=new N,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Mp.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;qr.subVectors(t,this.center);let e=qr.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(qr,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ec.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(qr.copy(t.center).add(Ec)),this.expandByPoint(qr.copy(t.center).sub(Ec))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Ei=new N,Ac=new N,$o=new N,$i=new N,Cc=new N,Zo=new N,Rc=new N,xa=class{constructor(t=new N,e=new N(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ei)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ei.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ei.copy(this.origin).addScaledVector(this.direction,e),Ei.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){Ac.copy(t).add(e).multiplyScalar(.5),$o.copy(e).sub(t).normalize(),$i.copy(this.origin).sub(Ac);let r=t.distanceTo(e)*.5,o=-this.direction.dot($o),a=$i.dot(this.direction),l=-$i.dot($o),c=$i.lengthSq(),u=Math.abs(1-o*o),h,f,d,g;if(u>0)if(h=o*l-a,f=o*a-l,g=r*u,h>=0)if(f>=-g)if(f<=g){let x=1/u;h*=x,f*=x,d=h*(h+o*f+2*a)+f*(o*h+f+2*l)+c}else f=r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*l)+c;else f=-r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*l)+c;else f<=-g?(h=Math.max(0,-(-o*r+a)),f=h>0?-r:Math.min(Math.max(-r,-l),r),d=-h*h+f*(f+2*l)+c):f<=g?(h=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(h=Math.max(0,-(o*r+a)),f=h>0?r:Math.min(Math.max(-r,-l),r),d=-h*h+f*(f+2*l)+c);else f=o>0?-r:r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Ac).addScaledVector($o,f),d}intersectSphere(t,e){Ei.subVectors(t.center,this.origin);let i=Ei.dot(this.direction),s=Ei.dot(Ei)-i*i,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,o,a,l,c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return c>=0?(i=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(i=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),u>=0?(r=(t.min.y-f.y)*u,o=(t.max.y-f.y)*u):(r=(t.max.y-f.y)*u,o=(t.min.y-f.y)*u),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-f.z)*h,l=(t.max.z-f.z)*h):(a=(t.max.z-f.z)*h,l=(t.min.z-f.z)*h),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Ei)!==null}intersectTriangle(t,e,i,s,r){Cc.subVectors(e,t),Zo.subVectors(i,t),Rc.crossVectors(Cc,Zo);let o=this.direction.dot(Rc),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;$i.subVectors(this.origin,t);let l=a*this.direction.dot(Zo.crossVectors($i,Zo));if(l<0)return null;let c=a*this.direction.dot(Cc.cross($i));if(c<0||l+c>o)return null;let u=-a*$i.dot(Rc);return u<0?null:this.at(u/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ue=class n{constructor(t,e,i,s,r,o,a,l,c,u,h,f,d,g,x,m){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,l,c,u,h,f,d,g,x,m)}set(t,e,i,s,r,o,a,l,c,u,h,f,d,g,x,m){let p=this.elements;return p[0]=t,p[4]=e,p[8]=i,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=u,p[10]=h,p[14]=f,p[3]=d,p[7]=g,p[11]=x,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,i=t.elements,s=1/tr.setFromMatrixColumn(t,0).length(),r=1/tr.setFromMatrixColumn(t,1).length(),o=1/tr.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let f=o*u,d=o*h,g=a*u,x=a*h;e[0]=l*u,e[4]=-l*h,e[8]=c,e[1]=d+g*c,e[5]=f-x*c,e[9]=-a*l,e[2]=x-f*c,e[6]=g+d*c,e[10]=o*l}else if(t.order==="YXZ"){let f=l*u,d=l*h,g=c*u,x=c*h;e[0]=f+x*a,e[4]=g*a-d,e[8]=o*c,e[1]=o*h,e[5]=o*u,e[9]=-a,e[2]=d*a-g,e[6]=x+f*a,e[10]=o*l}else if(t.order==="ZXY"){let f=l*u,d=l*h,g=c*u,x=c*h;e[0]=f-x*a,e[4]=-o*h,e[8]=g+d*a,e[1]=d+g*a,e[5]=o*u,e[9]=x-f*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let f=o*u,d=o*h,g=a*u,x=a*h;e[0]=l*u,e[4]=g*c-d,e[8]=f*c+x,e[1]=l*h,e[5]=x*c+f,e[9]=d*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let f=o*l,d=o*c,g=a*l,x=a*c;e[0]=l*u,e[4]=x-f*h,e[8]=g*h+d,e[1]=h,e[5]=o*u,e[9]=-a*u,e[2]=-c*u,e[6]=d*h+g,e[10]=f-x*h}else if(t.order==="XZY"){let f=o*l,d=o*c,g=a*l,x=a*c;e[0]=l*u,e[4]=-h,e[8]=c*u,e[1]=f*h+x,e[5]=o*u,e[9]=d*h-g,e[2]=g*h-d,e[6]=a*u,e[10]=x*h+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Sp,t,wp)}lookAt(t,e,i){let s=this.elements;return Sn.subVectors(t,e),Sn.lengthSq()===0&&(Sn.z=1),Sn.normalize(),Zi.crossVectors(i,Sn),Zi.lengthSq()===0&&(Math.abs(i.z)===1?Sn.x+=1e-4:Sn.z+=1e-4,Sn.normalize(),Zi.crossVectors(i,Sn)),Zi.normalize(),Jo.crossVectors(Sn,Zi),s[0]=Zi.x,s[4]=Jo.x,s[8]=Sn.x,s[1]=Zi.y,s[5]=Jo.y,s[9]=Sn.y,s[2]=Zi.z,s[6]=Jo.z,s[10]=Sn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],u=i[1],h=i[5],f=i[9],d=i[13],g=i[2],x=i[6],m=i[10],p=i[14],v=i[3],_=i[7],y=i[11],T=i[15],E=s[0],C=s[4],U=s[8],w=s[12],b=s[1],I=s[5],D=s[9],O=s[13],G=s[2],$=s[6],q=s[10],Q=s[14],H=s[3],ot=s[7],pt=s[11],wt=s[15];return r[0]=o*E+a*b+l*G+c*H,r[4]=o*C+a*I+l*$+c*ot,r[8]=o*U+a*D+l*q+c*pt,r[12]=o*w+a*O+l*Q+c*wt,r[1]=u*E+h*b+f*G+d*H,r[5]=u*C+h*I+f*$+d*ot,r[9]=u*U+h*D+f*q+d*pt,r[13]=u*w+h*O+f*Q+d*wt,r[2]=g*E+x*b+m*G+p*H,r[6]=g*C+x*I+m*$+p*ot,r[10]=g*U+x*D+m*q+p*pt,r[14]=g*w+x*O+m*Q+p*wt,r[3]=v*E+_*b+y*G+T*H,r[7]=v*C+_*I+y*$+T*ot,r[11]=v*U+_*D+y*q+T*pt,r[15]=v*w+_*O+y*Q+T*wt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],u=t[2],h=t[6],f=t[10],d=t[14],g=t[3],x=t[7],m=t[11],p=t[15];return g*(+r*l*h-s*c*h-r*a*f+i*c*f+s*a*d-i*l*d)+x*(+e*l*d-e*c*f+r*o*f-s*o*d+s*c*u-r*l*u)+m*(+e*c*h-e*a*d-r*o*h+i*o*d+r*a*u-i*c*u)+p*(-s*a*u-e*l*h+e*a*f+s*o*h-i*o*f+i*l*u)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8],h=t[9],f=t[10],d=t[11],g=t[12],x=t[13],m=t[14],p=t[15],v=h*m*c-x*f*c+x*l*d-a*m*d-h*l*p+a*f*p,_=g*f*c-u*m*c-g*l*d+o*m*d+u*l*p-o*f*p,y=u*x*c-g*h*c+g*a*d-o*x*d-u*a*p+o*h*p,T=g*h*l-u*x*l-g*a*f+o*x*f+u*a*m-o*h*m,E=e*v+i*_+s*y+r*T;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let C=1/E;return t[0]=v*C,t[1]=(x*f*r-h*m*r-x*s*d+i*m*d+h*s*p-i*f*p)*C,t[2]=(a*m*r-x*l*r+x*s*c-i*m*c-a*s*p+i*l*p)*C,t[3]=(h*l*r-a*f*r-h*s*c+i*f*c+a*s*d-i*l*d)*C,t[4]=_*C,t[5]=(u*m*r-g*f*r+g*s*d-e*m*d-u*s*p+e*f*p)*C,t[6]=(g*l*r-o*m*r-g*s*c+e*m*c+o*s*p-e*l*p)*C,t[7]=(o*f*r-u*l*r+u*s*c-e*f*c-o*s*d+e*l*d)*C,t[8]=y*C,t[9]=(g*h*r-u*x*r-g*i*d+e*x*d+u*i*p-e*h*p)*C,t[10]=(o*x*r-g*a*r+g*i*c-e*x*c-o*i*p+e*a*p)*C,t[11]=(u*a*r-o*h*r-u*i*c+e*h*c+o*i*d-e*a*d)*C,t[12]=T*C,t[13]=(u*x*s-g*h*s+g*i*f-e*x*f-u*i*m+e*h*m)*C,t[14]=(g*a*s-o*x*s-g*i*l+e*x*l+o*i*m-e*a*m)*C,t[15]=(o*h*s-u*a*s+u*i*l-e*h*l-o*i*f+e*a*f)*C,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,l=t.z,c=r*o,u=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,u*a+i,u*l-s*o,0,c*l-s*a,u*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,u=o+o,h=a+a,f=r*c,d=r*u,g=r*h,x=o*u,m=o*h,p=a*h,v=l*c,_=l*u,y=l*h,T=i.x,E=i.y,C=i.z;return s[0]=(1-(x+p))*T,s[1]=(d+y)*T,s[2]=(g-_)*T,s[3]=0,s[4]=(d-y)*E,s[5]=(1-(f+p))*E,s[6]=(m+v)*E,s[7]=0,s[8]=(g+_)*C,s[9]=(m-v)*C,s[10]=(1-(f+x))*C,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements,r=tr.set(s[0],s[1],s[2]).length(),o=tr.set(s[4],s[5],s[6]).length(),a=tr.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Qn.copy(this);let c=1/r,u=1/o,h=1/a;return Qn.elements[0]*=c,Qn.elements[1]*=c,Qn.elements[2]*=c,Qn.elements[4]*=u,Qn.elements[5]*=u,Qn.elements[6]*=u,Qn.elements[8]*=h,Qn.elements[9]*=h,Qn.elements[10]*=h,e.setFromRotationMatrix(Qn),i.x=r,i.y=o,i.z=a,this}makePerspective(t,e,i,s,r,o,a=ei,l=!1){let c=this.elements,u=2*r/(e-t),h=2*r/(i-s),f=(e+t)/(e-t),d=(i+s)/(i-s),g,x;if(l)g=r/(o-r),x=o*r/(o-r);else if(a===ei)g=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Qr)g=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=h,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=ei,l=!1){let c=this.elements,u=2/(e-t),h=2/(i-s),f=-(e+t)/(e-t),d=-(i+s)/(i-s),g,x;if(l)g=1/(o-r),x=o/(o-r);else if(a===ei)g=-2/(o-r),x=-(o+r)/(o-r);else if(a===Qr)g=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=h,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},tr=new N,Qn=new ue,Sp=new N(0,0,0),wp=new N(1,1,1),Zi=new N,Jo=new N,Sn=new N,Lu=new ue,Du=new vn,kn=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],u=s[9],h=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(se(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-se(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(se(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-se(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(se(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-se(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Lu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Lu,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Du.setFromEuler(this),this.setFromQuaternion(Du,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};kn.DEFAULT_ORDER="XYZ";var eo=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Tp=0,Uu=new N,er=new vn,Ai=new ue,Ko=new N,Yr=new N,Ep=new N,Ap=new vn,Fu=new N(1,0,0),Nu=new N(0,1,0),Ou=new N(0,0,1),ku={type:"added"},Cp={type:"removed"},nr={type:"childadded",child:null},Ic={type:"childremoved",child:null},Bn=class n extends Ui{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Tp++}),this.uuid=_o(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new N,e=new kn,i=new vn,s=new N(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ue},normalMatrix:{value:new Gt}}),this.matrix=new ue,this.matrixWorld=new ue,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new eo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return er.setFromAxisAngle(t,e),this.quaternion.multiply(er),this}rotateOnWorldAxis(t,e){return er.setFromAxisAngle(t,e),this.quaternion.premultiply(er),this}rotateX(t){return this.rotateOnAxis(Fu,t)}rotateY(t){return this.rotateOnAxis(Nu,t)}rotateZ(t){return this.rotateOnAxis(Ou,t)}translateOnAxis(t,e){return Uu.copy(t).applyQuaternion(this.quaternion),this.position.add(Uu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Fu,t)}translateY(t){return this.translateOnAxis(Nu,t)}translateZ(t){return this.translateOnAxis(Ou,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ai.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Ko.copy(t):Ko.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Yr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ai.lookAt(Yr,Ko,this.up):Ai.lookAt(Ko,Yr,this.up),this.quaternion.setFromRotationMatrix(Ai),s&&(Ai.extractRotation(s.matrixWorld),er.setFromRotationMatrix(Ai),this.quaternion.premultiply(er.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(ku),nr.child=t,this.dispatchEvent(nr),nr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Cp),Ic.child=t,this.dispatchEvent(Ic),Ic.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ai.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ai.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ai),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(ku),nr.child=t,this.dispatchEvent(nr),nr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Yr,t,Ep),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Yr,Ap,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let h=l[c];r(t.shapes,h)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),u=o(t.images),h=o(t.shapes),f=o(t.skeletons),d=o(t.animations),g=o(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),h.length>0&&(i.shapes=h),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),g.length>0&&(i.nodes=g)}return i.object=s,i;function o(a){let l=[];for(let c in a){let u=a[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}};Bn.DEFAULT_UP=new N(0,1,0);Bn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Bn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ti=new N,Ci=new N,Pc=new N,Ri=new N,ir=new N,sr=new N,Bu=new N,Lc=new N,Dc=new N,Uc=new N,Fc=new ve,Nc=new ve,Oc=new ve,ji=class n{constructor(t=new N,e=new N,i=new N){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),ti.subVectors(t,e),s.cross(ti);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){ti.subVectors(s,e),Ci.subVectors(i,e),Pc.subVectors(t,e);let o=ti.dot(ti),a=ti.dot(Ci),l=ti.dot(Pc),c=Ci.dot(Ci),u=Ci.dot(Pc),h=o*c-a*a;if(h===0)return r.set(0,0,0),null;let f=1/h,d=(c*l-a*u)*f,g=(o*u-a*l)*f;return r.set(1-d-g,g,d)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Ri)===null?!1:Ri.x>=0&&Ri.y>=0&&Ri.x+Ri.y<=1}static getInterpolation(t,e,i,s,r,o,a,l){return this.getBarycoord(t,e,i,s,Ri)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ri.x),l.addScaledVector(o,Ri.y),l.addScaledVector(a,Ri.z),l)}static getInterpolatedAttribute(t,e,i,s,r,o){return Fc.setScalar(0),Nc.setScalar(0),Oc.setScalar(0),Fc.fromBufferAttribute(t,e),Nc.fromBufferAttribute(t,i),Oc.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Fc,r.x),o.addScaledVector(Nc,r.y),o.addScaledVector(Oc,r.z),o}static isFrontFacing(t,e,i,s){return ti.subVectors(i,e),Ci.subVectors(t,e),ti.cross(Ci).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ti.subVectors(this.c,this.b),Ci.subVectors(this.a,this.b),ti.cross(Ci).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,o,a;ir.subVectors(s,i),sr.subVectors(r,i),Lc.subVectors(t,i);let l=ir.dot(Lc),c=sr.dot(Lc);if(l<=0&&c<=0)return e.copy(i);Dc.subVectors(t,s);let u=ir.dot(Dc),h=sr.dot(Dc);if(u>=0&&h<=u)return e.copy(s);let f=l*h-u*c;if(f<=0&&l>=0&&u<=0)return o=l/(l-u),e.copy(i).addScaledVector(ir,o);Uc.subVectors(t,r);let d=ir.dot(Uc),g=sr.dot(Uc);if(g>=0&&d<=g)return e.copy(r);let x=d*c-l*g;if(x<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(i).addScaledVector(sr,a);let m=u*g-d*h;if(m<=0&&h-u>=0&&d-g>=0)return Bu.subVectors(r,s),a=(h-u)/(h-u+(d-g)),e.copy(s).addScaledVector(Bu,a);let p=1/(m+x+f);return o=x*p,a=f*p,e.copy(i).addScaledVector(ir,o).addScaledVector(sr,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Nf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ji={h:0,s:0,l:0},jo={h:0,s:0,l:0};function kc(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var Wt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Tn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ae.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=ae.workingColorSpace){return this.r=t,this.g=e,this.b=i,ae.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=ae.workingColorSpace){if(t=xp(t,1),e=se(e,0,1),i=se(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=kc(o,r,t+1/3),this.g=kc(o,r,t),this.b=kc(o,r,t-1/3)}return ae.colorSpaceToWorking(this,s),this}setStyle(t,e=Tn){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Tn){let i=Nf[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ii(t.r),this.g=Ii(t.g),this.b=Ii(t.b),this}copyLinearToSRGB(t){return this.r=hr(t.r),this.g=hr(t.g),this.b=hr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Tn){return ae.workingToColorSpace(Ke.copy(this),t),Math.round(se(Ke.r*255,0,255))*65536+Math.round(se(Ke.g*255,0,255))*256+Math.round(se(Ke.b*255,0,255))}getHexString(t=Tn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ae.workingColorSpace){ae.workingToColorSpace(Ke.copy(this),e);let i=Ke.r,s=Ke.g,r=Ke.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,u=(a+o)/2;if(a===o)l=0,c=0;else{let h=o-a;switch(c=u<=.5?h/(o+a):h/(2-o-a),o){case i:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-i)/h+2;break;case r:l=(i-s)/h+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=ae.workingColorSpace){return ae.workingToColorSpace(Ke.copy(this),e),t.r=Ke.r,t.g=Ke.g,t.b=Ke.b,t}getStyle(t=Tn){ae.workingToColorSpace(Ke.copy(this),t);let e=Ke.r,i=Ke.g,s=Ke.b;return t!==Tn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(Ji),this.setHSL(Ji.h+t,Ji.s+e,Ji.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Ji),t.getHSL(jo);let i=yc(Ji.h,jo.h,e),s=yc(Ji.s,jo.s,e),r=yc(Ji.l,jo.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ke=new Wt;Wt.NAMES=Nf;var Rp=0,Ts=class extends Ui{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Rp++}),this.uuid=_o(),this.name="",this.type="Material",this.blending=Li,this.side=Pi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=fa,this.blendDst=ts,this.blendEquation=hi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Wt(0,0,0),this.blendAlpha=0,this.depthFunc=ws,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Xc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ss,this.stencilZFail=Ss,this.stencilZPass=Ss,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Li&&(i.blending=this.blending),this.side!==Pi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==fa&&(i.blendSrc=this.blendSrc),this.blendDst!==ts&&(i.blendDst=this.blendDst),this.blendEquation!==hi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==ws&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Xc&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ss&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Ss&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Ss&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Es=class extends Ts{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Wt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.combine=Qc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Be=new N,Qo=new Jt,Ip=0,re=class{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ip++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=qc,this.updateRanges=[],this.gpuType=si,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Qo.fromBufferAttribute(this,e),Qo.applyMatrix3(t),this.setXY(e,Qo.x,Qo.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.applyMatrix3(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.applyMatrix4(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.applyNormalMatrix(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.transformDirection(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Wr(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=mn(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Wr(e,this.array)),e}setX(t,e){return this.normalized&&(e=mn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Wr(e,this.array)),e}setY(t,e){return this.normalized&&(e=mn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Wr(e,this.array)),e}setZ(t,e){return this.normalized&&(e=mn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Wr(e,this.array)),e}setW(t,e){return this.normalized&&(e=mn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=mn(e,this.array),i=mn(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=mn(e,this.array),i=mn(i,this.array),s=mn(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=mn(e,this.array),i=mn(i,this.array),s=mn(s,this.array),r=mn(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==qc&&(t.usage=this.usage),t}};var no=class extends re{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var io=class extends re{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var ci=class extends re{constructor(t,e,i){super(new Float32Array(t),e,i)}},Pp=0,Nn=new ue,Bc=new Bn,rr=new N,wn=new On,$r=new On,We=new N,tn=class n extends Ui{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Pp++}),this.uuid=_o(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(lh(t)?io:no)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Gt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Nn.makeRotationFromQuaternion(t),this.applyMatrix4(Nn),this}rotateX(t){return Nn.makeRotationX(t),this.applyMatrix4(Nn),this}rotateY(t){return Nn.makeRotationY(t),this.applyMatrix4(Nn),this}rotateZ(t){return Nn.makeRotationZ(t),this.applyMatrix4(Nn),this}translate(t,e,i){return Nn.makeTranslation(t,e,i),this.applyMatrix4(Nn),this}scale(t,e,i){return Nn.makeScale(t,e,i),this.applyMatrix4(Nn),this}lookAt(t){return Bc.lookAt(t),Bc.updateMatrix(),this.applyMatrix4(Bc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(rr).negate(),this.translate(rr.x,rr.y,rr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ci(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new On);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];wn.setFromBufferAttribute(r),this.morphTargetsRelative?(We.addVectors(this.boundingBox.min,wn.min),this.boundingBox.expandByPoint(We),We.addVectors(this.boundingBox.max,wn.max),this.boundingBox.expandByPoint(We)):(this.boundingBox.expandByPoint(wn.min),this.boundingBox.expandByPoint(wn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ui);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){let i=this.boundingSphere.center;if(wn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];$r.setFromBufferAttribute(a),this.morphTargetsRelative?(We.addVectors(wn.min,$r.min),wn.expandByPoint(We),We.addVectors(wn.max,$r.max),wn.expandByPoint(We)):(wn.expandByPoint($r.min),wn.expandByPoint($r.max))}wn.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)We.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(We));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)We.fromBufferAttribute(a,c),l&&(rr.fromBufferAttribute(t,c),We.add(rr)),s=Math.max(s,i.distanceToSquared(We))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new re(new Float32Array(4*i.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let U=0;U<i.count;U++)a[U]=new N,l[U]=new N;let c=new N,u=new N,h=new N,f=new Jt,d=new Jt,g=new Jt,x=new N,m=new N;function p(U,w,b){c.fromBufferAttribute(i,U),u.fromBufferAttribute(i,w),h.fromBufferAttribute(i,b),f.fromBufferAttribute(r,U),d.fromBufferAttribute(r,w),g.fromBufferAttribute(r,b),u.sub(c),h.sub(c),d.sub(f),g.sub(f);let I=1/(d.x*g.y-g.x*d.y);isFinite(I)&&(x.copy(u).multiplyScalar(g.y).addScaledVector(h,-d.y).multiplyScalar(I),m.copy(h).multiplyScalar(d.x).addScaledVector(u,-g.x).multiplyScalar(I),a[U].add(x),a[w].add(x),a[b].add(x),l[U].add(m),l[w].add(m),l[b].add(m))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let U=0,w=v.length;U<w;++U){let b=v[U],I=b.start,D=b.count;for(let O=I,G=I+D;O<G;O+=3)p(t.getX(O+0),t.getX(O+1),t.getX(O+2))}let _=new N,y=new N,T=new N,E=new N;function C(U){T.fromBufferAttribute(s,U),E.copy(T);let w=a[U];_.copy(w),_.sub(T.multiplyScalar(T.dot(w))).normalize(),y.crossVectors(E,w);let I=y.dot(l[U])<0?-1:1;o.setXYZW(U,_.x,_.y,_.z,I)}for(let U=0,w=v.length;U<w;++U){let b=v[U],I=b.start,D=b.count;for(let O=I,G=I+D;O<G;O+=3)C(t.getX(O+0)),C(t.getX(O+1)),C(t.getX(O+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new re(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let s=new N,r=new N,o=new N,a=new N,l=new N,c=new N,u=new N,h=new N;if(t)for(let f=0,d=t.count;f<d;f+=3){let g=t.getX(f+0),x=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,m),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),a.fromBufferAttribute(i,g),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,m),a.add(u),l.add(u),c.add(u),i.setXYZ(g,a.x,a.y,a.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),i.setXYZ(f+0,u.x,u.y,u.z),i.setXYZ(f+1,u.x,u.y,u.z),i.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)We.fromBufferAttribute(t,e),We.normalize(),t.setXYZ(e,We.x,We.y,We.z)}toNonIndexed(){function t(a,l){let c=a.array,u=a.itemSize,h=a.normalized,f=new c.constructor(l.length*u),d=0,g=0;for(let x=0,m=l.length;x<m;x++){a.isInterleavedBufferAttribute?d=l[x]*a.data.stride+a.offset:d=l[x]*u;for(let p=0;p<u;p++)f[g++]=c[d++]}return new re(f,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,i);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let u=0,h=c.length;u<h;u++){let f=c[u],d=t(f,i);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let h=0,f=c.length;h<f;h++){let d=c[h];u.push(d.toJSON(t.data))}u.length>0&&(s[l]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(e))}let r=t.morphAttributes;for(let c in r){let u=[],h=r[c];for(let f=0,d=h.length;f<d;f++)u.push(h[f].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,u=o.length;c<u;c++){let h=o[c];this.addGroup(h.start,h.count,h.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},zu=new ue,bs=new xa,ta=new ui,Vu=new N,ea=new N,na=new N,ia=new N,zc=new N,sa=new N,Hu=new N,ra=new N,le=class extends Bn{constructor(t=new tn,e=new Es){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){sa.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let u=a[l],h=r[l];u!==0&&(zc.fromBufferAttribute(h,t),o?sa.addScaledVector(zc,u):sa.addScaledVector(zc.sub(e),u))}e.add(sa)}return e}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),ta.copy(i.boundingSphere),ta.applyMatrix4(r),bs.copy(t.ray).recast(t.near),!(ta.containsPoint(bs.origin)===!1&&(bs.intersectSphere(ta,Vu)===null||bs.origin.distanceToSquared(Vu)>(t.far-t.near)**2))&&(zu.copy(r).invert(),bs.copy(t.ray).applyMatrix4(zu),!(i.boundingBox!==null&&bs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,bs)))}_computeIntersections(t,e,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){let m=f[g],p=o[m.materialIndex],v=Math.max(m.start,d.start),_=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let y=v,T=_;y<T;y+=3){let E=a.getX(y),C=a.getX(y+1),U=a.getX(y+2);s=oa(this,p,t,i,c,u,h,E,C,U),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let m=g,p=x;m<p;m+=3){let v=a.getX(m),_=a.getX(m+1),y=a.getX(m+2);s=oa(this,o,t,i,c,u,h,v,_,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){let m=f[g],p=o[m.materialIndex],v=Math.max(m.start,d.start),_=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let y=v,T=_;y<T;y+=3){let E=y,C=y+1,U=y+2;s=oa(this,p,t,i,c,u,h,E,C,U),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let m=g,p=x;m<p;m+=3){let v=m,_=m+1,y=m+2;s=oa(this,o,t,i,c,u,h,v,_,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function Lp(n,t,e,i,s,r,o,a){let l;if(t.side===qe?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,t.side===Pi,a),l===null)return null;ra.copy(a),ra.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(ra);return c<e.near||c>e.far?null:{distance:c,point:ra.clone(),object:n}}function oa(n,t,e,i,s,r,o,a,l,c){n.getVertexPosition(a,ea),n.getVertexPosition(l,na),n.getVertexPosition(c,ia);let u=Lp(n,t,e,i,ea,na,ia,Hu);if(u){let h=new N;ji.getBarycoord(Hu,ea,na,ia,h),s&&(u.uv=ji.getInterpolatedAttribute(s,a,l,c,h,new Jt)),r&&(u.uv1=ji.getInterpolatedAttribute(r,a,l,c,h,new Jt)),o&&(u.normal=ji.getInterpolatedAttribute(o,a,l,c,h,new N),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new N,materialIndex:0};ji.getNormal(ea,na,ia,f.normal),u.face=f,u.barycoord=h}return u}var es=class n extends tn{constructor(t=1,e=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],u=[],h=[],f=0,d=0;g("z","y","x",-1,-1,i,e,t,o,r,0),g("z","y","x",1,-1,i,e,-t,o,r,1),g("x","z","y",1,1,t,i,e,s,o,2),g("x","z","y",1,-1,t,i,-e,s,o,3),g("x","y","z",1,-1,t,e,i,s,r,4),g("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new ci(c,3)),this.setAttribute("normal",new ci(u,3)),this.setAttribute("uv",new ci(h,2));function g(x,m,p,v,_,y,T,E,C,U,w){let b=y/C,I=T/U,D=y/2,O=T/2,G=E/2,$=C+1,q=U+1,Q=0,H=0,ot=new N;for(let pt=0;pt<q;pt++){let wt=pt*I-O;for(let Yt=0;Yt<$;Yt++){let Qt=Yt*b-D;ot[x]=Qt*v,ot[m]=wt*_,ot[p]=G,c.push(ot.x,ot.y,ot.z),ot[x]=0,ot[m]=0,ot[p]=E>0?1:-1,u.push(ot.x,ot.y,ot.z),h.push(Yt/C),h.push(1-pt/U),Q+=1}}for(let pt=0;pt<U;pt++)for(let wt=0;wt<C;wt++){let Yt=f+wt+$*pt,Qt=f+wt+$*(pt+1),de=f+(wt+1)+$*(pt+1),ne=f+(wt+1)+$*pt;l.push(Yt,Qt,ne),l.push(Qt,de,ne),H+=6}a.addGroup(d,H,w),d+=H,f+=Q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Ds(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function en(n){let t={};for(let e=0;e<n.length;e++){let i=Ds(n[e]);for(let s in i)t[s]=i[s]}return t}function Dp(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function ch(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ae.workingColorSpace}var Of={clone:Ds,merge:en},Up=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Fp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ae=class extends Ts{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Up,this.fragmentShader=Fp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ds(t.uniforms),this.uniformsGroups=Dp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}},As=class extends Bn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ue,this.projectionMatrix=new ue,this.projectionMatrixInverse=new ue,this.coordinateSystem=ei,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ki=new N,Gu=new Jt,Wu=new Jt,je=class extends As{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ma*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(_c*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ma*2*Math.atan(Math.tan(_c*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Ki.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ki.x,Ki.y).multiplyScalar(-t/Ki.z),Ki.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Ki.x,Ki.y).multiplyScalar(-t/Ki.z)}getViewSize(t,e){return this.getViewBounds(t,Gu,Wu),e.subVectors(Wu,Gu)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(_c*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},or=-90,ar=1,_a=class extends Bn{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new je(or,ar,t,e);s.layers=this.layers,this.add(s);let r=new je(or,ar,t,e);r.layers=this.layers,this.add(r);let o=new je(or,ar,t,e);o.layers=this.layers,this.add(o);let a=new je(or,ar,t,e);a.layers=this.layers,this.add(a);let l=new je(or,ar,t,e);l.layers=this.layers,this.add(l);let c=new je(or,ar,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===ei)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Qr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,u]=this.children,h=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,o),t.setRenderTarget(i,2,s),t.render(e,a),t.setRenderTarget(i,3,s),t.render(e,l),t.setRenderTarget(i,4,s),t.render(e,c),i.texture.generateMipmaps=x,t.setRenderTarget(i,5,s),t.render(e,u),t.setRenderTarget(h,f,d),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},so=class extends Qe{constructor(t=[],e=Is,i,s,r,o,a,l,c,u){super(t,e,i,s,r,o,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},ya=class extends Xe{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new so(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new es(5,5,5),r=new Ae({name:"CubemapFromEquirect",uniforms:Ds(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:qe,blending:Ni});r.uniforms.tEquirect.value=e;let o=new le(s,r),a=e.minFilter;return e.minFilter===Vn&&(e.minFilter=Ne),new _a(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,s);t.setRenderTarget(r)}},gn=class extends Bn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Np={type:"move"},vr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new gn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new gn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new gn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let x of t.hand.values()){let m=e.getJointPose(x,i),p=this._getHandJoint(c,x);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],f=u.position.distanceTo(h.position),d=.02,g=.005;c.inputState.pinching&&f>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Np)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new gn;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}};var ni=class extends Bn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new kn,this.environmentIntensity=1,this.environmentRotation=new kn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Fi=class extends Qe{constructor(t=null,e=1,i=1,s,r,o,a,l,c=Fe,u=Fe,h,f){super(null,o,a,l,c,u,s,r,h,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var zn=class extends re{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},lr=new ue,Xu=new ue,aa=[],qu=new On,Op=new ue,Zr=new le,Jr=new ui,ro=class extends le{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new zn(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Op)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new On),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,lr),qu.copy(t.boundingBox).applyMatrix4(lr),this.boundingBox.union(qu)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ui),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,lr),Jr.copy(t.boundingSphere).applyMatrix4(lr),this.boundingSphere.union(Jr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=t*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(t,e){let i=this.matrixWorld,s=this.count;if(Zr.geometry=this.geometry,Zr.material=this.material,Zr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Jr.copy(this.boundingSphere),Jr.applyMatrix4(i),t.ray.intersectsSphere(Jr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,lr),Xu.multiplyMatrices(i,lr),Zr.matrixWorld=Xu,Zr.raycast(t,aa);for(let o=0,a=aa.length;o<a;o++){let l=aa[o];l.instanceId=r,l.object=this,e.push(l)}aa.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new zn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let i=e.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Fi(new Float32Array(s*this.count),s,this.count,Xa,si));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;r[l]=a,r.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Vc=new N,kp=new N,Bp=new Gt,li=class{constructor(t=new N(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=Vc.subVectors(i,e).cross(kp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let i=t.delta(Vc),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||Bp.getNormalMatrix(t),s=this.coplanarPoint(Vc).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ms=new ui,zp=new Jt(.5,.5),la=new N,oo=class{constructor(t=new li,e=new li,i=new li,s=new li,r=new li,o=new li){this.planes=[t,e,i,s,r,o]}set(t,e,i,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=ei,i=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],u=r[4],h=r[5],f=r[6],d=r[7],g=r[8],x=r[9],m=r[10],p=r[11],v=r[12],_=r[13],y=r[14],T=r[15];if(s[0].setComponents(c-o,d-u,p-g,T-v).normalize(),s[1].setComponents(c+o,d+u,p+g,T+v).normalize(),s[2].setComponents(c+a,d+h,p+x,T+_).normalize(),s[3].setComponents(c-a,d-h,p-x,T-_).normalize(),i)s[4].setComponents(l,f,m,y).normalize(),s[5].setComponents(c-l,d-f,p-m,T-y).normalize();else if(s[4].setComponents(c-l,d-f,p-m,T-y).normalize(),e===ei)s[5].setComponents(c+l,d+f,p+m,T+y).normalize();else if(e===Qr)s[5].setComponents(l,f,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ms.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ms.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ms)}intersectsSprite(t){Ms.center.set(0,0,0);let e=zp.distanceTo(t.center);return Ms.radius=.7071067811865476+e,Ms.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ms)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(la.x=s.normal.x>0?t.max.x:t.min.x,la.y=s.normal.y>0?t.max.y:t.min.y,la.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(la)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ao=class extends Qe{constructor(t,e,i,s,r,o,a,l,c){super(t,e,i,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},fi=class extends Qe{constructor(t,e,i=An,s,r,o,a=Fe,l=Fe,c,u=fr,h=1){if(u!==fr&&u!==Mr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:h};super(f,s,r,o,a,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new mr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},lo=class extends Qe{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}};var Cs=class n extends tn{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(i),l=Math.floor(s),c=a+1,u=l+1,h=t/a,f=e/l,d=[],g=[],x=[],m=[];for(let p=0;p<u;p++){let v=p*f-o;for(let _=0;_<c;_++){let y=_*h-r;g.push(y,-v,0),x.push(0,0,1),m.push(_/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let v=0;v<a;v++){let _=v+c*p,y=v+c*(p+1),T=v+1+c*(p+1),E=v+1+c*p;d.push(_,y,E),d.push(y,T,E)}this.setIndex(d),this.setAttribute("position",new ci(g,3)),this.setAttribute("normal",new ci(x,3)),this.setAttribute("uv",new ci(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}};var ba=class extends Ts{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Sf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Ma=class extends Ts{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function ca(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function Vp(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var Rs=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=e[++i],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=e[--i-1],t>=r)break t}o=i,i=0;break e}break n}for(;i<o;){let a=i+o>>>1;t<e[a]?o=a:i=a+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=i[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Sa=class extends Rs{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Hc,endingEnd:Hc}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Gc:r=t,a=2*e-i;break;case Wc:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Gc:o=t,l=2*i-e;break;case Wc:o=1,l=i+s[1]-s[0];break;default:o=t-1,l=e}let c=(i-e)*.5,u=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-i),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,d=this._weightNext,g=(i-e)/(s-e),x=g*g,m=x*g,p=-f*m+2*f*x-f*g,v=(1+f)*m+(-1.5-2*f)*x+(-.5+f)*g+1,_=(-1-d)*m+(1.5+d)*x+.5*g,y=d*m-d*x;for(let T=0;T!==a;++T)r[T]=p*o[u+T]+v*o[c+T]+_*o[l+T]+y*o[h+T];return r}},wa=class extends Rs{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=(i-e)/(s-e),h=1-u;for(let f=0;f!==a;++f)r[f]=o[c+f]*h+o[l+f]*u;return r}},Ta=class extends Rs{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},En=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ca(e,this.TimeBufferType),this.values=ca(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:ca(t.times,Array),values:ca(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s)}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Ta(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new wa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Sa(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Kr:e=this.InterpolantFactoryMethodDiscrete;break;case pa:e=this.InterpolantFactoryMethodLinear;break;case ha:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Kr;case this.InterpolantFactoryMethodLinear:return pa;case this.InterpolantFactoryMethodSmooth:return ha}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t}return this}trim(t,e){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<t;)++r;for(;o!==-1&&i[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&Vp(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===ha,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],u=t[a+1];if(c!==u&&(a!==1||c!==t[0]))if(s)l=!0;else{let h=a*i,f=h-i,d=h+i;for(let g=0;g!==i;++g){let x=e[h+g];if(x!==e[f+g]||x!==e[d+g]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let h=a*i,f=o*i;for(let d=0;d!==i;++d)e[f+d]=e[h+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};En.prototype.ValueTypeName="";En.prototype.TimeBufferType=Float32Array;En.prototype.ValueBufferType=Float32Array;En.prototype.DefaultInterpolation=pa;var ns=class extends En{constructor(t,e,i){super(t,e,i)}};ns.prototype.ValueTypeName="bool";ns.prototype.ValueBufferType=Array;ns.prototype.DefaultInterpolation=Kr;ns.prototype.InterpolantFactoryMethodLinear=void 0;ns.prototype.InterpolantFactoryMethodSmooth=void 0;var Ea=class extends En{constructor(t,e,i,s){super(t,e,i,s)}};Ea.prototype.ValueTypeName="color";var Aa=class extends En{constructor(t,e,i,s){super(t,e,i,s)}};Aa.prototype.ValueTypeName="number";var Ca=class extends Rs{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-e)/(s-e),c=t*a;for(let u=c+a;c!==u;c+=4)vn.slerpFlat(r,0,o,c-a,o,c,l);return r}},co=class extends En{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new Ca(this.times,this.values,this.getValueSize(),t)}};co.prototype.ValueTypeName="quaternion";co.prototype.InterpolantFactoryMethodSmooth=void 0;var is=class extends En{constructor(t,e,i){super(t,e,i)}};is.prototype.ValueTypeName="string";is.prototype.ValueBufferType=Array;is.prototype.DefaultInterpolation=Kr;is.prototype.InterpolantFactoryMethodLinear=void 0;is.prototype.InterpolantFactoryMethodSmooth=void 0;var Ra=class extends En{constructor(t,e,i,s){super(t,e,i,s)}};Ra.prototype.ValueTypeName="vector";var ua={enabled:!1,files:{},add:function(n,t){this.enabled!==!1&&(this.files[n]=t)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}},Ia=class{constructor(t,e,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.abortController=new AbortController,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,h){return c.push(u,h),this},this.removeHandler=function(u){let h=c.indexOf(u);return h!==-1&&c.splice(h,2),this},this.getHandler=function(u){for(let h=0,f=c.length;h<f;h+=2){let d=c[h],g=c[h+1];if(d.global&&(d.lastIndex=0),d.test(u))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},kf=new Ia,xr=class{constructor(t){this.manager=t!==void 0?t:kf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};xr.DEFAULT_MATERIAL_NAME="__DEFAULT";var cr=new WeakMap,Pa=class extends xr{constructor(t){super(t)}load(t,e,i,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=ua.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let h=cr.get(o);h===void 0&&(h=[],cr.set(o,h)),h.push({onLoad:e,onError:s})}return o}let a=dr("img");function l(){u(),e&&e(this);let h=cr.get(this)||[];for(let f=0;f<h.length;f++){let d=h[f];d.onLoad&&d.onLoad(this)}cr.delete(this),r.manager.itemEnd(t)}function c(h){u(),s&&s(h),ua.remove(`image:${t}`);let f=cr.get(this)||[];for(let d=0;d<f.length;d++){let g=f[d];g.onError&&g.onError(h)}cr.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function u(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),ua.add(`image:${t}`,a),r.manager.itemStart(t),a.src=t,a}};var ho=class extends xr{constructor(t){super(t)}load(t,e,i,s){let r=new Qe,o=new Pa(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},i,s),r}};var di=class extends As{constructor(t=-1,e=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,o=i+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var ss=class extends tn{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var La=class extends je{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var hh="\\[\\]\\.:\\/",Hp=new RegExp("["+hh+"]","g"),uh="[^"+hh+"]",Gp="[^"+hh.replace("\\.","")+"]",Wp=/((?:WC+[\/:])*)/.source.replace("WC",uh),Xp=/(WCOD+)?/.source.replace("WCOD",Gp),qp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",uh),Yp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",uh),$p=new RegExp("^"+Wp+Xp+qp+Yp+"$"),Zp=["material","materials","bones","map"],Yc=class{constructor(t,e,i){let s=i||Ee.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Ee=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Hp,"")}static parseTrackName(t){let e=$p.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);Zp.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=i(a.children);if(l)return l}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===c){c=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ee.Composite=Yc;Ee.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ee.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ee.prototype.GetterByBindingType=[Ee.prototype._getValue_direct,Ee.prototype._getValue_array,Ee.prototype._getValue_arrayElement,Ee.prototype._getValue_toArray];Ee.prototype.SetterByBindingTypeAndVersioning=[[Ee.prototype._setValue_direct,Ee.prototype._setValue_direct_setNeedsUpdate,Ee.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_array,Ee.prototype._setValue_array_setNeedsUpdate,Ee.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_arrayElement,Ee.prototype._setValue_arrayElement_setNeedsUpdate,Ee.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_fromArray,Ee.prototype._setValue_fromArray_setNeedsUpdate,Ee.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Z_=new Float32Array(1);function fh(n,t,e,i){let s=Jp(i);switch(e){case rh:return n*t;case Xa:return n*t/s.components*s.byteLength;case qa:return n*t/s.components*s.byteLength;case po:return n*t*2/s.components*s.byteLength;case Ya:return n*t*2/s.components*s.byteLength;case oh:return n*t*3/s.components*s.byteLength;case Gn:return n*t*4/s.components*s.byteLength;case $a:return n*t*4/s.components*s.byteLength;case mo:case go:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case vo:case xo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ja:case ja:return Math.max(n,16)*Math.max(t,8)/4;case Za:case Ka:return Math.max(n,8)*Math.max(t,8)/2;case Qa:case tl:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case el:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case nl:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case il:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case sl:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case rl:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case ol:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case al:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case ll:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case cl:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case hl:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case ul:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case fl:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case dl:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case pl:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case ml:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case gl:case vl:case xl:return Math.ceil(n/4)*Math.ceil(t/4)*16;case _l:case yl:return Math.ceil(n/4)*Math.ceil(t/4)*8;case bl:case Ml:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Jp(n){switch(n){case Hn:case eh:return{byteLength:1,components:1};case yr:case nh:case gi:return{byteLength:2,components:1};case Ga:case Wa:return{byteLength:2,components:4};case An:case Ha:case si:return{byteLength:4,components:1};case ih:case sh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function ld(){let n=null,t=!1,e=null,i=null;function s(r,o){e(r,o),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function jp(n){let t=new WeakMap;function e(a,l){let c=a.array,u=a.usage,h=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,u),a.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:h}}function i(a,l,c){let u=l.array,h=l.updateRanges;if(n.bindBuffer(c,a),h.length===0)n.bufferSubData(c,0,u);else{h.sort((d,g)=>d.start-g.start);let f=0;for(let d=1;d<h.length;d++){let g=h[f],x=h[d];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++f,h[f]=x)}h.length=f+1;for(let d=0,g=h.length;d<g;d++){let x=h[d];n.bufferSubData(c,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(n.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=t.get(a);(!u||u.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var Qp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,tm=`#ifdef USE_ALPHAHASH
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
#endif`,em=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,nm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,im=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,sm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,rm=`#ifdef USE_AOMAP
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
#endif`,om=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,am=`#ifdef USE_BATCHING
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
#endif`,lm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,cm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,hm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,um=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,fm=`#ifdef USE_IRIDESCENCE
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
#endif`,dm=`#ifdef USE_BUMPMAP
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
#endif`,pm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,mm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,gm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,vm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,xm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,_m=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,ym=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,bm=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Mm=`#define PI 3.141592653589793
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
} // validated`,Sm=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,wm=`vec3 transformedNormal = objectNormal;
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
#endif`,Tm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Em=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Am=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Cm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Rm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Im=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Pm=`#ifdef USE_ENVMAP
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
#endif`,Lm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Dm=`#ifdef USE_ENVMAP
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
#endif`,Um=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Fm=`#ifdef USE_ENVMAP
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
#endif`,Nm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Om=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,km=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Bm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,zm=`#ifdef USE_GRADIENTMAP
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
}`,Vm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Hm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Gm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Wm=`uniform bool receiveShadow;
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
#endif`,Xm=`#ifdef USE_ENVMAP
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
#endif`,qm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ym=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,$m=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Zm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Jm=`PhysicalMaterial material;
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
#endif`,Km=`struct PhysicalMaterial {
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
}`,jm=`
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
#endif`,Qm=`#if defined( RE_IndirectDiffuse )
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
#endif`,tg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,eg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ng=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ig=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,sg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,rg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,og=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ag=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,lg=`#if defined( USE_POINTS_UV )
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
#endif`,cg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,hg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,ug=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,fg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,dg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,pg=`#ifdef USE_MORPHTARGETS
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
#endif`,mg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,vg=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,xg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_g=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,yg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,bg=`#ifdef USE_NORMALMAP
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
#endif`,Mg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Sg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,wg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Tg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Eg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ag=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Cg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Rg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ig=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Pg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Lg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Dg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ug=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Fg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Ng=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Og=`float getShadowMask() {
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
}`,kg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Bg=`#ifdef USE_SKINNING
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
#endif`,zg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Vg=`#ifdef USE_SKINNING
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
#endif`,Hg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Gg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Wg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Xg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,qg=`#ifdef USE_TRANSMISSION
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
#endif`,Yg=`#ifdef USE_TRANSMISSION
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
#endif`,$g=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Zg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Jg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Kg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,jg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Qg=`uniform sampler2D t2D;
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
}`,t0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,e0=`#ifdef ENVMAP_TYPE_CUBE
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
}`,n0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,i0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,s0=`#include <common>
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
}`,r0=`#if DEPTH_PACKING == 3200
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
}`,o0=`#define DISTANCE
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
}`,a0=`#define DISTANCE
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
}`,l0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,c0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,h0=`uniform float scale;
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
}`,u0=`uniform vec3 diffuse;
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
}`,f0=`#include <common>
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
}`,d0=`uniform vec3 diffuse;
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
}`,p0=`#define LAMBERT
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
}`,m0=`#define LAMBERT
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
}`,g0=`#define MATCAP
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
}`,v0=`#define MATCAP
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
}`,x0=`#define NORMAL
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
}`,_0=`#define NORMAL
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
}`,y0=`#define PHONG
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
}`,b0=`#define PHONG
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
}`,M0=`#define STANDARD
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
}`,S0=`#define STANDARD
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
}`,w0=`#define TOON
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
}`,T0=`#define TOON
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
}`,E0=`uniform float size;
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
}`,A0=`uniform vec3 diffuse;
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
}`,C0=`#include <common>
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
}`,R0=`uniform vec3 color;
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
}`,I0=`uniform float rotation;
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
}`,P0=`uniform vec3 diffuse;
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
}`,Zt={alphahash_fragment:Qp,alphahash_pars_fragment:tm,alphamap_fragment:em,alphamap_pars_fragment:nm,alphatest_fragment:im,alphatest_pars_fragment:sm,aomap_fragment:rm,aomap_pars_fragment:om,batching_pars_vertex:am,batching_vertex:lm,begin_vertex:cm,beginnormal_vertex:hm,bsdfs:um,iridescence_fragment:fm,bumpmap_pars_fragment:dm,clipping_planes_fragment:pm,clipping_planes_pars_fragment:mm,clipping_planes_pars_vertex:gm,clipping_planes_vertex:vm,color_fragment:xm,color_pars_fragment:_m,color_pars_vertex:ym,color_vertex:bm,common:Mm,cube_uv_reflection_fragment:Sm,defaultnormal_vertex:wm,displacementmap_pars_vertex:Tm,displacementmap_vertex:Em,emissivemap_fragment:Am,emissivemap_pars_fragment:Cm,colorspace_fragment:Rm,colorspace_pars_fragment:Im,envmap_fragment:Pm,envmap_common_pars_fragment:Lm,envmap_pars_fragment:Dm,envmap_pars_vertex:Um,envmap_physical_pars_fragment:Xm,envmap_vertex:Fm,fog_vertex:Nm,fog_pars_vertex:Om,fog_fragment:km,fog_pars_fragment:Bm,gradientmap_pars_fragment:zm,lightmap_pars_fragment:Vm,lights_lambert_fragment:Hm,lights_lambert_pars_fragment:Gm,lights_pars_begin:Wm,lights_toon_fragment:qm,lights_toon_pars_fragment:Ym,lights_phong_fragment:$m,lights_phong_pars_fragment:Zm,lights_physical_fragment:Jm,lights_physical_pars_fragment:Km,lights_fragment_begin:jm,lights_fragment_maps:Qm,lights_fragment_end:tg,logdepthbuf_fragment:eg,logdepthbuf_pars_fragment:ng,logdepthbuf_pars_vertex:ig,logdepthbuf_vertex:sg,map_fragment:rg,map_pars_fragment:og,map_particle_fragment:ag,map_particle_pars_fragment:lg,metalnessmap_fragment:cg,metalnessmap_pars_fragment:hg,morphinstance_vertex:ug,morphcolor_vertex:fg,morphnormal_vertex:dg,morphtarget_pars_vertex:pg,morphtarget_vertex:mg,normal_fragment_begin:gg,normal_fragment_maps:vg,normal_pars_fragment:xg,normal_pars_vertex:_g,normal_vertex:yg,normalmap_pars_fragment:bg,clearcoat_normal_fragment_begin:Mg,clearcoat_normal_fragment_maps:Sg,clearcoat_pars_fragment:wg,iridescence_pars_fragment:Tg,opaque_fragment:Eg,packing:Ag,premultiplied_alpha_fragment:Cg,project_vertex:Rg,dithering_fragment:Ig,dithering_pars_fragment:Pg,roughnessmap_fragment:Lg,roughnessmap_pars_fragment:Dg,shadowmap_pars_fragment:Ug,shadowmap_pars_vertex:Fg,shadowmap_vertex:Ng,shadowmask_pars_fragment:Og,skinbase_vertex:kg,skinning_pars_vertex:Bg,skinning_vertex:zg,skinnormal_vertex:Vg,specularmap_fragment:Hg,specularmap_pars_fragment:Gg,tonemapping_fragment:Wg,tonemapping_pars_fragment:Xg,transmission_fragment:qg,transmission_pars_fragment:Yg,uv_pars_fragment:$g,uv_pars_vertex:Zg,uv_vertex:Jg,worldpos_vertex:Kg,background_vert:jg,background_frag:Qg,backgroundCube_vert:t0,backgroundCube_frag:e0,cube_vert:n0,cube_frag:i0,depth_vert:s0,depth_frag:r0,distanceRGBA_vert:o0,distanceRGBA_frag:a0,equirect_vert:l0,equirect_frag:c0,linedashed_vert:h0,linedashed_frag:u0,meshbasic_vert:f0,meshbasic_frag:d0,meshlambert_vert:p0,meshlambert_frag:m0,meshmatcap_vert:g0,meshmatcap_frag:v0,meshnormal_vert:x0,meshnormal_frag:_0,meshphong_vert:y0,meshphong_frag:b0,meshphysical_vert:M0,meshphysical_frag:S0,meshtoon_vert:w0,meshtoon_frag:T0,points_vert:E0,points_frag:A0,shadow_vert:C0,shadow_frag:R0,sprite_vert:I0,sprite_frag:P0},ht={common:{diffuse:{value:new Wt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Gt}},envmap:{envMap:{value:null},envMapRotation:{value:new Gt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Gt},normalScale:{value:new Jt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Wt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Wt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0},uvTransform:{value:new Gt}},sprite:{diffuse:{value:new Wt(16777215)},opacity:{value:1},center:{value:new Jt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}}},vi={basic:{uniforms:en([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.fog]),vertexShader:Zt.meshbasic_vert,fragmentShader:Zt.meshbasic_frag},lambert:{uniforms:en([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,ht.lights,{emissive:{value:new Wt(0)}}]),vertexShader:Zt.meshlambert_vert,fragmentShader:Zt.meshlambert_frag},phong:{uniforms:en([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,ht.lights,{emissive:{value:new Wt(0)},specular:{value:new Wt(1118481)},shininess:{value:30}}]),vertexShader:Zt.meshphong_vert,fragmentShader:Zt.meshphong_frag},standard:{uniforms:en([ht.common,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.roughnessmap,ht.metalnessmap,ht.fog,ht.lights,{emissive:{value:new Wt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag},toon:{uniforms:en([ht.common,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.gradientmap,ht.fog,ht.lights,{emissive:{value:new Wt(0)}}]),vertexShader:Zt.meshtoon_vert,fragmentShader:Zt.meshtoon_frag},matcap:{uniforms:en([ht.common,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,{matcap:{value:null}}]),vertexShader:Zt.meshmatcap_vert,fragmentShader:Zt.meshmatcap_frag},points:{uniforms:en([ht.points,ht.fog]),vertexShader:Zt.points_vert,fragmentShader:Zt.points_frag},dashed:{uniforms:en([ht.common,ht.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Zt.linedashed_vert,fragmentShader:Zt.linedashed_frag},depth:{uniforms:en([ht.common,ht.displacementmap]),vertexShader:Zt.depth_vert,fragmentShader:Zt.depth_frag},normal:{uniforms:en([ht.common,ht.bumpmap,ht.normalmap,ht.displacementmap,{opacity:{value:1}}]),vertexShader:Zt.meshnormal_vert,fragmentShader:Zt.meshnormal_frag},sprite:{uniforms:en([ht.sprite,ht.fog]),vertexShader:Zt.sprite_vert,fragmentShader:Zt.sprite_frag},background:{uniforms:{uvTransform:{value:new Gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Zt.background_vert,fragmentShader:Zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Gt}},vertexShader:Zt.backgroundCube_vert,fragmentShader:Zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Zt.cube_vert,fragmentShader:Zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Zt.equirect_vert,fragmentShader:Zt.equirect_frag},distanceRGBA:{uniforms:en([ht.common,ht.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Zt.distanceRGBA_vert,fragmentShader:Zt.distanceRGBA_frag},shadow:{uniforms:en([ht.lights,ht.fog,{color:{value:new Wt(0)},opacity:{value:1}}]),vertexShader:Zt.shadow_vert,fragmentShader:Zt.shadow_frag}};vi.physical={uniforms:en([vi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Gt},clearcoatNormalScale:{value:new Jt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Gt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Gt},sheen:{value:0},sheenColor:{value:new Wt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Gt},transmissionSamplerSize:{value:new Jt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Gt},attenuationDistance:{value:0},attenuationColor:{value:new Wt(0)},specularColor:{value:new Wt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Gt},anisotropyVector:{value:new Jt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Gt}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag};var Sl={r:0,b:0,g:0},Us=new kn,L0=new ue;function D0(n,t,e,i,s,r,o){let a=new Wt(0),l=r===!0?0:1,c,u,h=null,f=0,d=null;function g(_){let y=_.isScene===!0?_.background:null;return y&&y.isTexture&&(y=(_.backgroundBlurriness>0?e:t).get(y)),y}function x(_){let y=!1,T=g(_);T===null?p(a,l):T&&T.isColor&&(p(T,1),y=!0);let E=n.xr.getEnvironmentBlendMode();E==="additive"?i.buffers.color.setClear(0,0,0,1,o):E==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||y)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(_,y){let T=g(y);T&&(T.isCubeTexture||T.mapping===uo)?(u===void 0&&(u=new le(new es(1,1,1),new Ae({name:"BackgroundCubeMaterial",uniforms:Ds(vi.backgroundCube.uniforms),vertexShader:vi.backgroundCube.vertexShader,fragmentShader:vi.backgroundCube.fragmentShader,side:qe,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(E,C,U){this.matrixWorld.copyPosition(U.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),Us.copy(y.backgroundRotation),Us.x*=-1,Us.y*=-1,Us.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(Us.y*=-1,Us.z*=-1),u.material.uniforms.envMap.value=T,u.material.uniforms.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(L0.makeRotationFromEuler(Us)),u.material.toneMapped=ae.getTransfer(T.colorSpace)!==pe,(h!==T||f!==T.version||d!==n.toneMapping)&&(u.material.needsUpdate=!0,h=T,f=T.version,d=n.toneMapping),u.layers.enableAll(),_.unshift(u,u.geometry,u.material,0,0,null)):T&&T.isTexture&&(c===void 0&&(c=new le(new Cs(2,2),new Ae({name:"BackgroundMaterial",uniforms:Ds(vi.background.uniforms),vertexShader:vi.background.vertexShader,fragmentShader:vi.background.fragmentShader,side:Pi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=T,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=ae.getTransfer(T.colorSpace)!==pe,T.matrixAutoUpdate===!0&&T.updateMatrix(),c.material.uniforms.uvTransform.value.copy(T.matrix),(h!==T||f!==T.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,h=T,f=T.version,d=n.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function p(_,y){_.getRGB(Sl,ch(n)),i.buffers.color.setClear(Sl.r,Sl.g,Sl.b,y,o)}function v(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(_,y=1){a.set(_),l=y,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,p(a,l)},render:x,addToRenderList:m,dispose:v}}function U0(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,o=!1;function a(b,I,D,O,G){let $=!1,q=h(O,D,I);r!==q&&(r=q,c(r.object)),$=d(b,O,D,G),$&&g(b,O,D,G),G!==null&&t.update(G,n.ELEMENT_ARRAY_BUFFER),($||o)&&(o=!1,y(b,I,D,O),G!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(G).buffer))}function l(){return n.createVertexArray()}function c(b){return n.bindVertexArray(b)}function u(b){return n.deleteVertexArray(b)}function h(b,I,D){let O=D.wireframe===!0,G=i[b.id];G===void 0&&(G={},i[b.id]=G);let $=G[I.id];$===void 0&&($={},G[I.id]=$);let q=$[O];return q===void 0&&(q=f(l()),$[O]=q),q}function f(b){let I=[],D=[],O=[];for(let G=0;G<e;G++)I[G]=0,D[G]=0,O[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:D,attributeDivisors:O,object:b,attributes:{},index:null}}function d(b,I,D,O){let G=r.attributes,$=I.attributes,q=0,Q=D.getAttributes();for(let H in Q)if(Q[H].location>=0){let pt=G[H],wt=$[H];if(wt===void 0&&(H==="instanceMatrix"&&b.instanceMatrix&&(wt=b.instanceMatrix),H==="instanceColor"&&b.instanceColor&&(wt=b.instanceColor)),pt===void 0||pt.attribute!==wt||wt&&pt.data!==wt.data)return!0;q++}return r.attributesNum!==q||r.index!==O}function g(b,I,D,O){let G={},$=I.attributes,q=0,Q=D.getAttributes();for(let H in Q)if(Q[H].location>=0){let pt=$[H];pt===void 0&&(H==="instanceMatrix"&&b.instanceMatrix&&(pt=b.instanceMatrix),H==="instanceColor"&&b.instanceColor&&(pt=b.instanceColor));let wt={};wt.attribute=pt,pt&&pt.data&&(wt.data=pt.data),G[H]=wt,q++}r.attributes=G,r.attributesNum=q,r.index=O}function x(){let b=r.newAttributes;for(let I=0,D=b.length;I<D;I++)b[I]=0}function m(b){p(b,0)}function p(b,I){let D=r.newAttributes,O=r.enabledAttributes,G=r.attributeDivisors;D[b]=1,O[b]===0&&(n.enableVertexAttribArray(b),O[b]=1),G[b]!==I&&(n.vertexAttribDivisor(b,I),G[b]=I)}function v(){let b=r.newAttributes,I=r.enabledAttributes;for(let D=0,O=I.length;D<O;D++)I[D]!==b[D]&&(n.disableVertexAttribArray(D),I[D]=0)}function _(b,I,D,O,G,$,q){q===!0?n.vertexAttribIPointer(b,I,D,G,$):n.vertexAttribPointer(b,I,D,O,G,$)}function y(b,I,D,O){x();let G=O.attributes,$=D.getAttributes(),q=I.defaultAttributeValues;for(let Q in $){let H=$[Q];if(H.location>=0){let ot=G[Q];if(ot===void 0&&(Q==="instanceMatrix"&&b.instanceMatrix&&(ot=b.instanceMatrix),Q==="instanceColor"&&b.instanceColor&&(ot=b.instanceColor)),ot!==void 0){let pt=ot.normalized,wt=ot.itemSize,Yt=t.get(ot);if(Yt===void 0)continue;let Qt=Yt.buffer,de=Yt.type,ne=Yt.bytesPerElement,K=de===n.INT||de===n.UNSIGNED_INT||ot.gpuType===Ha;if(ot.isInterleavedBufferAttribute){let tt=ot.data,mt=tt.stride,Lt=ot.offset;if(tt.isInstancedInterleavedBuffer){for(let Rt=0;Rt<H.locationSize;Rt++)p(H.location+Rt,tt.meshPerAttribute);b.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let Rt=0;Rt<H.locationSize;Rt++)m(H.location+Rt);n.bindBuffer(n.ARRAY_BUFFER,Qt);for(let Rt=0;Rt<H.locationSize;Rt++)_(H.location+Rt,wt/H.locationSize,de,pt,mt*ne,(Lt+wt/H.locationSize*Rt)*ne,K)}else{if(ot.isInstancedBufferAttribute){for(let tt=0;tt<H.locationSize;tt++)p(H.location+tt,ot.meshPerAttribute);b.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let tt=0;tt<H.locationSize;tt++)m(H.location+tt);n.bindBuffer(n.ARRAY_BUFFER,Qt);for(let tt=0;tt<H.locationSize;tt++)_(H.location+tt,wt/H.locationSize,de,pt,wt*ne,wt/H.locationSize*tt*ne,K)}}else if(q!==void 0){let pt=q[Q];if(pt!==void 0)switch(pt.length){case 2:n.vertexAttrib2fv(H.location,pt);break;case 3:n.vertexAttrib3fv(H.location,pt);break;case 4:n.vertexAttrib4fv(H.location,pt);break;default:n.vertexAttrib1fv(H.location,pt)}}}}v()}function T(){U();for(let b in i){let I=i[b];for(let D in I){let O=I[D];for(let G in O)u(O[G].object),delete O[G];delete I[D]}delete i[b]}}function E(b){if(i[b.id]===void 0)return;let I=i[b.id];for(let D in I){let O=I[D];for(let G in O)u(O[G].object),delete O[G];delete I[D]}delete i[b.id]}function C(b){for(let I in i){let D=i[I];if(D[b.id]===void 0)continue;let O=D[b.id];for(let G in O)u(O[G].object),delete O[G];delete D[b.id]}}function U(){w(),o=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:U,resetDefaultState:w,dispose:T,releaseStatesOfGeometry:E,releaseStatesOfProgram:C,initAttributes:x,enableAttribute:m,disableUnusedAttributes:v}}function F0(n,t,e){let i;function s(c){i=c}function r(c,u){n.drawArrays(i,c,u),e.update(u,i,1)}function o(c,u,h){h!==0&&(n.drawArraysInstanced(i,c,u,h),e.update(u,i,h))}function a(c,u,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,u,0,h);let d=0;for(let g=0;g<h;g++)d+=u[g];e.update(d,i,1)}function l(c,u,h,f){if(h===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<c.length;g++)o(c[g],u[g],f[g]);else{d.multiDrawArraysInstancedWEBGL(i,c,0,u,0,f,0,h);let g=0;for(let x=0;x<h;x++)g+=u[x]*f[x];e.update(g,i,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function N0(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let C=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(C){return!(C!==Gn&&i.convert(C)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(C){let U=C===gi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(C!==Hn&&i.convert(C)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==si&&!U)}function l(C){if(C==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",u=l(c);u!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let h=e.logarithmicDepthBuffer===!0,f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),_=n.getParameter(n.MAX_VARYING_VECTORS),y=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),T=g>0,E=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:v,maxVaryings:_,maxFragmentUniforms:y,vertexTextures:T,maxSamples:E}}function O0(n){let t=this,e=null,i=0,s=!1,r=!1,o=new li,a=new Gt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let d=h.length!==0||f||i!==0||s;return s=f,i=h.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){e=u(h,f,0)},this.setState=function(h,f,d){let g=h.clippingPlanes,x=h.clipIntersection,m=h.clipShadows,p=n.get(h);if(!s||g===null||g.length===0||r&&!m)r?u(null):c();else{let v=r?0:i,_=v*4,y=p.clippingState||null;l.value=y,y=u(g,f,_,d);for(let T=0;T!==_;++T)y[T]=e[T];p.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(h,f,d,g){let x=h!==null?h.length:0,m=null;if(x!==0){if(m=l.value,g!==!0||m===null){let p=d+x*4,v=f.matrixWorldInverse;a.getNormalMatrix(v),(m===null||m.length<p)&&(m=new Float32Array(p));for(let _=0,y=d;_!==x;++_,y+=4)o.copy(h[_]).applyMatrix4(v,a),o.normal.toArray(m,y),m[y+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}function k0(n){let t=new WeakMap;function e(o,a){return a===Ba?o.mapping=Is:a===za&&(o.mapping=Ps),o}function i(o){if(o&&o.isTexture){let a=o.mapping;if(a===Ba||a===za)if(t.has(o)){let l=t.get(o).texture;return e(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new ya(l.height);return c.fromEquirectangularTexture(n,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}var Tr=4,Bf=[.125,.215,.35,.446,.526,.582],Os=20,dh=new di,zf=new Wt,ph=null,mh=0,gh=0,vh=!1,Ns=(1+Math.sqrt(5))/2,wr=1/Ns,Vf=[new N(-Ns,wr,0),new N(Ns,wr,0),new N(-wr,0,Ns),new N(wr,0,Ns),new N(0,Ns,-wr),new N(0,Ns,wr),new N(-1,1,-1),new N(1,1,-1),new N(-1,1,1),new N(1,1,1)],B0=new N,El=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100,r={}){let{size:o=256,position:a=B0}=r;ph=this._renderer.getRenderTarget(),mh=this._renderer.getActiveCubeFace(),gh=this._renderer.getActiveMipmapLevel(),vh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,i,s,l,a),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Wf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Gf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(ph,mh,gh),this._renderer.xr.enabled=vh,t.scissorTest=!1,wl(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Is||t.mapping===Ps?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),ph=this._renderer.getRenderTarget(),mh=this._renderer.getActiveCubeFace(),gh=this._renderer.getActiveMipmapLevel(),vh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:Ne,minFilter:Ne,generateMipmaps:!1,type:gi,format:Gn,colorSpace:Di,depthBuffer:!1},s=Hf(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Hf(t,e,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=z0(r)),this._blurMaterial=V0(r,t,e)}return s}_compileMaterial(t){let e=new le(this._lodPlanes[0],t);this._renderer.compile(e,dh)}_sceneToCubeUV(t,e,i,s,r){let l=new je(90,1,e,i),c=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],h=this._renderer,f=h.autoClear,d=h.toneMapping;h.getClearColor(zf),h.toneMapping=ii,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null));let x=new Es({name:"PMREM.Background",side:qe,depthWrite:!1,depthTest:!1}),m=new le(new es,x),p=!1,v=t.background;v?v.isColor&&(x.color.copy(v),t.background=null,p=!0):(x.color.copy(zf),p=!0);for(let _=0;_<6;_++){let y=_%3;y===0?(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+u[_],r.y,r.z)):y===1?(l.up.set(0,0,c[_]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+u[_],r.z)):(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+u[_]));let T=this._cubeSize;wl(s,y*T,_>2?T:0,T,T),h.setRenderTarget(s),p&&h.render(m,l),h.render(t,l)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=d,h.autoClear=f,t.background=v}_textureToCubeUV(t,e){let i=this._renderer,s=t.mapping===Is||t.mapping===Ps;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Wf()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Gf());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new le(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let l=this._cubeSize;wl(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(o,dh)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Vf[(s-r-1)%Vf.length];this._blur(t,r-1,r,o,a)}e.autoClear=i}_blur(t,e,i,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,i,s,"latitudinal",r),this._halfBlur(o,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,h=new le(this._lodPlanes[s],c),f=c.uniforms,d=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*Os-1),x=r/g,m=isFinite(r)?1+Math.floor(u*x):Os;m>Os&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Os}`);let p=[],v=0;for(let C=0;C<Os;++C){let U=C/x,w=Math.exp(-U*U/2);p.push(w),C===0?v+=w:C<m&&(v+=2*w)}for(let C=0;C<p.length;C++)p[C]=p[C]/v;f.envMap.value=t.texture,f.samples.value=m,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:_}=this;f.dTheta.value=g,f.mipInt.value=_-i;let y=this._sizeLods[s],T=3*y*(s>_-Tr?s-_+Tr:0),E=4*(this._cubeSize-y);wl(e,T,E,3*y,2*y),l.setRenderTarget(e),l.render(h,dh)}};function z0(n){let t=[],e=[],i=[],s=n,r=n-Tr+1+Bf.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let l=1/a;o>n-Tr?l=Bf[o-n+Tr-1]:o===0&&(l=0),i.push(l);let c=1/(a-2),u=-c,h=1+c,f=[u,u,h,u,h,h,u,u,h,h,u,h],d=6,g=6,x=3,m=2,p=1,v=new Float32Array(x*g*d),_=new Float32Array(m*g*d),y=new Float32Array(p*g*d);for(let E=0;E<d;E++){let C=E%3*2/3-1,U=E>2?0:-1,w=[C,U,0,C+2/3,U,0,C+2/3,U+1,0,C,U,0,C+2/3,U+1,0,C,U+1,0];v.set(w,x*g*E),_.set(f,m*g*E);let b=[E,E,E,E,E,E];y.set(b,p*g*E)}let T=new tn;T.setAttribute("position",new re(v,x)),T.setAttribute("uv",new re(_,m)),T.setAttribute("faceIndex",new re(y,p)),t.push(T),s>Tr&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function Hf(n,t,e){let i=new Xe(n,t,e);return i.texture.mapping=uo,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function wl(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function V0(n,t,e){let i=new Float32Array(Os),s=new N(0,1,0);return new Ae({name:"SphericalGaussianBlur",defines:{n:Os,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Ah(),fragmentShader:`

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
		`,blending:Ni,depthTest:!1,depthWrite:!1})}function Gf(){return new Ae({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ah(),fragmentShader:`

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
		`,blending:Ni,depthTest:!1,depthWrite:!1})}function Wf(){return new Ae({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ah(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ni,depthTest:!1,depthWrite:!1})}function Ah(){return`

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
	`}function H0(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){let l=a.mapping,c=l===Ba||l===za,u=l===Is||l===Ps;if(c||u){let h=t.get(a),f=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new El(n)),h=c?e.fromEquirectangular(a,h):e.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),h.texture;if(h!==void 0)return h.texture;{let d=a.image;return c&&d&&d.height>0||u&&d&&s(d)?(e===null&&(e=new El(n)),h=c?e.fromEquirectangular(a):e.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),a.addEventListener("dispose",r),h.texture):null}}}return a}function s(a){let l=0,c=6;for(let u=0;u<c;u++)a[u]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:o}}function G0(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&pr("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function W0(n,t,e,i){let s={},r=new WeakMap;function o(h){let f=h.target;f.index!==null&&t.remove(f.index);for(let g in f.attributes)t.remove(f.attributes[g]);f.removeEventListener("dispose",o),delete s[f.id];let d=r.get(f);d&&(t.remove(d),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(h,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function l(h){let f=h.attributes;for(let d in f)t.update(f[d],n.ARRAY_BUFFER)}function c(h){let f=[],d=h.index,g=h.attributes.position,x=0;if(d!==null){let v=d.array;x=d.version;for(let _=0,y=v.length;_<y;_+=3){let T=v[_+0],E=v[_+1],C=v[_+2];f.push(T,E,E,C,C,T)}}else if(g!==void 0){let v=g.array;x=g.version;for(let _=0,y=v.length/3-1;_<y;_+=3){let T=_+0,E=_+1,C=_+2;f.push(T,E,E,C,C,T)}}else return;let m=new(lh(f)?io:no)(f,1);m.version=x;let p=r.get(h);p&&t.remove(p),r.set(h,m)}function u(h){let f=r.get(h);if(f){let d=h.index;d!==null&&f.version<d.version&&c(h)}else c(h);return r.get(h)}return{get:a,update:l,getWireframeAttribute:u}}function X0(n,t,e){let i;function s(f){i=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,d){n.drawElements(i,d,r,f*o),e.update(d,i,1)}function c(f,d,g){g!==0&&(n.drawElementsInstanced(i,d,r,f*o,g),e.update(d,i,g))}function u(f,d,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,f,0,g);let m=0;for(let p=0;p<g;p++)m+=d[p];e.update(m,i,1)}function h(f,d,g,x){if(g===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<f.length;p++)c(f[p]/o,d[p],x[p]);else{m.multiDrawElementsInstancedWEBGL(i,d,0,r,f,0,x,0,g);let p=0;for(let v=0;v<g;v++)p+=d[v]*x[v];e.update(p,i,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function q0(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function Y0(n,t,e){let i=new WeakMap,s=new ve;function r(o,a,l){let c=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0,f=i.get(a);if(f===void 0||f.count!==h){let w=function(){C.dispose(),i.delete(a),a.removeEventListener("dispose",w)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],_=0;d===!0&&(_=1),g===!0&&(_=2),x===!0&&(_=3);let y=a.attributes.position.count*_,T=1;y>t.maxTextureSize&&(T=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let E=new Float32Array(y*T*4*h),C=new to(E,y,T,h);C.type=si,C.needsUpdate=!0;let U=_*4;for(let b=0;b<h;b++){let I=m[b],D=p[b],O=v[b],G=y*T*4*b;for(let $=0;$<I.count;$++){let q=$*U;d===!0&&(s.fromBufferAttribute(I,$),E[G+q+0]=s.x,E[G+q+1]=s.y,E[G+q+2]=s.z,E[G+q+3]=0),g===!0&&(s.fromBufferAttribute(D,$),E[G+q+4]=s.x,E[G+q+5]=s.y,E[G+q+6]=s.z,E[G+q+7]=0),x===!0&&(s.fromBufferAttribute(O,$),E[G+q+8]=s.x,E[G+q+9]=s.y,E[G+q+10]=s.z,E[G+q+11]=O.itemSize===4?s.w:1)}}f={count:h,texture:C,size:new Jt(y,T)},i.set(a,f),a.addEventListener("dispose",w)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let g=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function $0(n,t,e,i){let s=new WeakMap;function r(l){let c=i.render.frame,u=l.geometry,h=t.get(l,u);if(s.get(h)!==c&&(t.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return h}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}var cd=new Qe,Xf=new fi(1,1),hd=new to,ud=new gr,fd=new so,qf=[],Yf=[],$f=new Float32Array(16),Zf=new Float32Array(9),Jf=new Float32Array(4);function Ar(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=qf[s];if(r===void 0&&(r=new Float32Array(s),qf[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(r,a)}return r}function Ve(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function He(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Cl(n,t){let e=Yf[t];e===void 0&&(e=new Int32Array(t),Yf[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function Z0(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function J0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;n.uniform2fv(this.addr,t),He(e,t)}}function K0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ve(e,t))return;n.uniform3fv(this.addr,t),He(e,t)}}function j0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;n.uniform4fv(this.addr,t),He(e,t)}}function Q0(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ve(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),He(e,t)}else{if(Ve(e,i))return;Jf.set(i),n.uniformMatrix2fv(this.addr,!1,Jf),He(e,i)}}function tv(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ve(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),He(e,t)}else{if(Ve(e,i))return;Zf.set(i),n.uniformMatrix3fv(this.addr,!1,Zf),He(e,i)}}function ev(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ve(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),He(e,t)}else{if(Ve(e,i))return;$f.set(i),n.uniformMatrix4fv(this.addr,!1,$f),He(e,i)}}function nv(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function iv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;n.uniform2iv(this.addr,t),He(e,t)}}function sv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ve(e,t))return;n.uniform3iv(this.addr,t),He(e,t)}}function rv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;n.uniform4iv(this.addr,t),He(e,t)}}function ov(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function av(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;n.uniform2uiv(this.addr,t),He(e,t)}}function lv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ve(e,t))return;n.uniform3uiv(this.addr,t),He(e,t)}}function cv(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;n.uniform4uiv(this.addr,t),He(e,t)}}function hv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(Xf.compareFunction=Ls,r=Xf):r=cd,e.setTexture2D(t||r,s)}function uv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||ud,s)}function fv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||fd,s)}function dv(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||hd,s)}function pv(n){switch(n){case 5126:return Z0;case 35664:return J0;case 35665:return K0;case 35666:return j0;case 35674:return Q0;case 35675:return tv;case 35676:return ev;case 5124:case 35670:return nv;case 35667:case 35671:return iv;case 35668:case 35672:return sv;case 35669:case 35673:return rv;case 5125:return ov;case 36294:return av;case 36295:return lv;case 36296:return cv;case 35678:case 36198:case 36298:case 36306:case 35682:return hv;case 35679:case 36299:case 36307:return uv;case 35680:case 36300:case 36308:case 36293:return fv;case 36289:case 36303:case 36311:case 36292:return dv}}function mv(n,t){n.uniform1fv(this.addr,t)}function gv(n,t){let e=Ar(t,this.size,2);n.uniform2fv(this.addr,e)}function vv(n,t){let e=Ar(t,this.size,3);n.uniform3fv(this.addr,e)}function xv(n,t){let e=Ar(t,this.size,4);n.uniform4fv(this.addr,e)}function _v(n,t){let e=Ar(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function yv(n,t){let e=Ar(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function bv(n,t){let e=Ar(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Mv(n,t){n.uniform1iv(this.addr,t)}function Sv(n,t){n.uniform2iv(this.addr,t)}function wv(n,t){n.uniform3iv(this.addr,t)}function Tv(n,t){n.uniform4iv(this.addr,t)}function Ev(n,t){n.uniform1uiv(this.addr,t)}function Av(n,t){n.uniform2uiv(this.addr,t)}function Cv(n,t){n.uniform3uiv(this.addr,t)}function Rv(n,t){n.uniform4uiv(this.addr,t)}function Iv(n,t,e){let i=this.cache,s=t.length,r=Cl(e,s);Ve(i,r)||(n.uniform1iv(this.addr,r),He(i,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||cd,r[o])}function Pv(n,t,e){let i=this.cache,s=t.length,r=Cl(e,s);Ve(i,r)||(n.uniform1iv(this.addr,r),He(i,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||ud,r[o])}function Lv(n,t,e){let i=this.cache,s=t.length,r=Cl(e,s);Ve(i,r)||(n.uniform1iv(this.addr,r),He(i,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||fd,r[o])}function Dv(n,t,e){let i=this.cache,s=t.length,r=Cl(e,s);Ve(i,r)||(n.uniform1iv(this.addr,r),He(i,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||hd,r[o])}function Uv(n){switch(n){case 5126:return mv;case 35664:return gv;case 35665:return vv;case 35666:return xv;case 35674:return _v;case 35675:return yv;case 35676:return bv;case 5124:case 35670:return Mv;case 35667:case 35671:return Sv;case 35668:case 35672:return wv;case 35669:case 35673:return Tv;case 5125:return Ev;case 36294:return Av;case 36295:return Cv;case 36296:return Rv;case 35678:case 36198:case 36298:case 36306:case 35682:return Iv;case 35679:case 36299:case 36307:return Pv;case 35680:case 36300:case 36308:case 36293:return Lv;case 36289:case 36303:case 36311:case 36292:return Dv}}var _h=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=pv(e.type)}},yh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Uv(e.type)}},bh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],i)}}},xh=/(\w+)(\])?(\[|\.)?/g;function Kf(n,t){n.seq.push(t),n.map[t.id]=t}function Fv(n,t,e){let i=n.name,s=i.length;for(xh.lastIndex=0;;){let r=xh.exec(i),o=xh.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Kf(e,c===void 0?new _h(a,n,t):new yh(a,n,t));break}else{let h=e.map[a];h===void 0&&(h=new bh(a),Kf(e,h)),e=h}}}var Er=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);Fv(r,o,this)}}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&i.push(o)}return i}};function jf(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var Nv=37297,Ov=0;function kv(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}var Qf=new Gt;function Bv(n){ae._getMatrix(Qf,ae.workingColorSpace,n);let t=`mat3( ${Qf.elements.map(e=>e.toFixed(4))} )`;switch(ae.getTransfer(n)){case jr:return[t,"LinearTransferOETF"];case pe:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function td(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+kv(n.getShaderSource(t),a)}else return r}function zv(n,t){let e=Bv(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Vv(n,t){let e;switch(t){case mf:e="Linear";break;case gf:e="Reinhard";break;case vf:e="Cineon";break;case xf:e="ACESFilmic";break;case yf:e="AgX";break;case bf:e="Neutral";break;case _f:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Tl=new N;function Hv(){ae.getLuminanceCoefficients(Tl);let n=Tl.x.toFixed(4),t=Tl.y.toFixed(4),e=Tl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Gv(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(yo).join(`
`)}function Wv(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Xv(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function yo(n){return n!==""}function ed(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function nd(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var qv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Mh(n){return n.replace(qv,$v)}var Yv=new Map;function $v(n,t){let e=Zt[t];if(e===void 0){let i=Yv.get(t);if(i!==void 0)e=Zt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Mh(e)}var Zv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function id(n){return n.replace(Zv,Jv)}function Jv(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function sd(n){let t=`precision ${n.precision} float;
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
#define LOW_PRECISION`),t}function Kv(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Zc?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Zu?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===pi&&(t="SHADOWMAP_TYPE_VSM"),t}function jv(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Is:case Ps:t="ENVMAP_TYPE_CUBE";break;case uo:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Qv(n){let t="ENVMAP_MODE_REFLECTION";return n.envMap&&n.envMapMode===Ps&&(t="ENVMAP_MODE_REFRACTION"),t}function tx(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Qc:t="ENVMAP_BLENDING_MULTIPLY";break;case df:t="ENVMAP_BLENDING_MIX";break;case pf:t="ENVMAP_BLENDING_ADD";break}return t}function ex(n){let t=n.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function nx(n,t,e,i){let s=n.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=Kv(e),c=jv(e),u=Qv(e),h=tx(e),f=ex(e),d=Gv(e),g=Wv(r),x=s.createProgram(),m,p,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(yo).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(yo).join(`
`),p.length>0&&(p+=`
`)):(m=[sd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(yo).join(`
`),p=[sd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ii?"#define TONE_MAPPING":"",e.toneMapping!==ii?Zt.tonemapping_pars_fragment:"",e.toneMapping!==ii?Vv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Zt.colorspace_pars_fragment,zv("linearToOutputTexel",e.outputColorSpace),Hv(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(yo).join(`
`)),o=Mh(o),o=ed(o,e),o=nd(o,e),a=Mh(a),a=ed(a,e),a=nd(a,e),o=id(o),a=id(a),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===ah?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ah?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let _=v+m+o,y=v+p+a,T=jf(s,s.VERTEX_SHADER,_),E=jf(s,s.FRAGMENT_SHADER,y);s.attachShader(x,T),s.attachShader(x,E),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function C(I){if(n.debug.checkShaderErrors){let D=s.getProgramInfoLog(x)||"",O=s.getShaderInfoLog(T)||"",G=s.getShaderInfoLog(E)||"",$=D.trim(),q=O.trim(),Q=G.trim(),H=!0,ot=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(H=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,T,E);else{let pt=td(s,T,"vertex"),wt=td(s,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+$+`
`+pt+`
`+wt)}else $!==""?console.warn("THREE.WebGLProgram: Program Info Log:",$):(q===""||Q==="")&&(ot=!1);ot&&(I.diagnostics={runnable:H,programLog:$,vertexShader:{log:q,prefix:m},fragmentShader:{log:Q,prefix:p}})}s.deleteShader(T),s.deleteShader(E),U=new Er(s,x),w=Xv(s,x)}let U;this.getUniforms=function(){return U===void 0&&C(this),U};let w;this.getAttributes=function(){return w===void 0&&C(this),w};let b=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(x,Nv)),b},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Ov++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=T,this.fragmentShader=E,this}var ix=0,Sh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new wh(t),e.set(t,i)),i}},wh=class{constructor(t){this.id=ix++,this.code=t,this.usedTimes=0}};function sx(n,t,e,i,s,r,o){let a=new eo,l=new Sh,c=new Set,u=[],h=s.logarithmicDepthBuffer,f=s.vertexTextures,d=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(w){return c.add(w),w===0?"uv":`uv${w}`}function m(w,b,I,D,O){let G=D.fog,$=O.geometry,q=w.isMeshStandardMaterial?D.environment:null,Q=(w.isMeshStandardMaterial?e:t).get(w.envMap||q),H=Q&&Q.mapping===uo?Q.image.height:null,ot=g[w.type];w.precision!==null&&(d=s.getMaxPrecision(w.precision),d!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",d,"instead."));let pt=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,wt=pt!==void 0?pt.length:0,Yt=0;$.morphAttributes.position!==void 0&&(Yt=1),$.morphAttributes.normal!==void 0&&(Yt=2),$.morphAttributes.color!==void 0&&(Yt=3);let Qt,de,ne,K;if(ot){let fe=vi[ot];Qt=fe.vertexShader,de=fe.fragmentShader}else Qt=w.vertexShader,de=w.fragmentShader,l.update(w),ne=l.getVertexShaderID(w),K=l.getFragmentShaderID(w);let tt=n.getRenderTarget(),mt=n.state.buffers.depth.getReversed(),Lt=O.isInstancedMesh===!0,Rt=O.isBatchedMesh===!0,oe=!!w.map,$e=!!w.matcap,L=!!Q,Ce=!!w.aoMap,Ht=!!w.lightMap,Nt=!!w.bumpMap,bt=!!w.normalMap,Re=!!w.displacementMap,Mt=!!w.emissiveMap,$t=!!w.metalnessMap,Ge=!!w.roughnessMap,Oe=w.anisotropy>0,A=w.clearcoat>0,M=w.dispersion>0,z=w.iridescence>0,J=w.sheen>0,et=w.transmission>0,Z=Oe&&!!w.anisotropyMap,Ct=A&&!!w.clearcoatMap,at=A&&!!w.clearcoatNormalMap,St=A&&!!w.clearcoatRoughnessMap,Tt=z&&!!w.iridescenceMap,st=z&&!!w.iridescenceThicknessMap,dt=J&&!!w.sheenColorMap,Ut=J&&!!w.sheenRoughnessMap,Et=!!w.specularMap,ut=!!w.specularColorMap,Xt=!!w.specularIntensityMap,F=et&&!!w.transmissionMap,rt=et&&!!w.thicknessMap,ct=!!w.gradientMap,vt=!!w.alphaMap,nt=w.alphaTest>0,j=!!w.alphaHash,yt=!!w.extensions,zt=ii;w.toneMapped&&(tt===null||tt.isXRRenderTarget===!0)&&(zt=n.toneMapping);let Se={shaderID:ot,shaderType:w.type,shaderName:w.name,vertexShader:Qt,fragmentShader:de,defines:w.defines,customVertexShaderID:ne,customFragmentShaderID:K,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:d,batching:Rt,batchingColor:Rt&&O._colorsTexture!==null,instancing:Lt,instancingColor:Lt&&O.instanceColor!==null,instancingMorph:Lt&&O.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:tt===null?n.outputColorSpace:tt.isXRRenderTarget===!0?tt.texture.colorSpace:Di,alphaToCoverage:!!w.alphaToCoverage,map:oe,matcap:$e,envMap:L,envMapMode:L&&Q.mapping,envMapCubeUVHeight:H,aoMap:Ce,lightMap:Ht,bumpMap:Nt,normalMap:bt,displacementMap:f&&Re,emissiveMap:Mt,normalMapObjectSpace:bt&&w.normalMapType===Ef,normalMapTangentSpace:bt&&w.normalMapType===Tf,metalnessMap:$t,roughnessMap:Ge,anisotropy:Oe,anisotropyMap:Z,clearcoat:A,clearcoatMap:Ct,clearcoatNormalMap:at,clearcoatRoughnessMap:St,dispersion:M,iridescence:z,iridescenceMap:Tt,iridescenceThicknessMap:st,sheen:J,sheenColorMap:dt,sheenRoughnessMap:Ut,specularMap:Et,specularColorMap:ut,specularIntensityMap:Xt,transmission:et,transmissionMap:F,thicknessMap:rt,gradientMap:ct,opaque:w.transparent===!1&&w.blending===Li&&w.alphaToCoverage===!1,alphaMap:vt,alphaTest:nt,alphaHash:j,combine:w.combine,mapUv:oe&&x(w.map.channel),aoMapUv:Ce&&x(w.aoMap.channel),lightMapUv:Ht&&x(w.lightMap.channel),bumpMapUv:Nt&&x(w.bumpMap.channel),normalMapUv:bt&&x(w.normalMap.channel),displacementMapUv:Re&&x(w.displacementMap.channel),emissiveMapUv:Mt&&x(w.emissiveMap.channel),metalnessMapUv:$t&&x(w.metalnessMap.channel),roughnessMapUv:Ge&&x(w.roughnessMap.channel),anisotropyMapUv:Z&&x(w.anisotropyMap.channel),clearcoatMapUv:Ct&&x(w.clearcoatMap.channel),clearcoatNormalMapUv:at&&x(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:St&&x(w.clearcoatRoughnessMap.channel),iridescenceMapUv:Tt&&x(w.iridescenceMap.channel),iridescenceThicknessMapUv:st&&x(w.iridescenceThicknessMap.channel),sheenColorMapUv:dt&&x(w.sheenColorMap.channel),sheenRoughnessMapUv:Ut&&x(w.sheenRoughnessMap.channel),specularMapUv:Et&&x(w.specularMap.channel),specularColorMapUv:ut&&x(w.specularColorMap.channel),specularIntensityMapUv:Xt&&x(w.specularIntensityMap.channel),transmissionMapUv:F&&x(w.transmissionMap.channel),thicknessMapUv:rt&&x(w.thicknessMap.channel),alphaMapUv:vt&&x(w.alphaMap.channel),vertexTangents:!!$.attributes.tangent&&(bt||Oe),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!$.attributes.uv&&(oe||vt),fog:!!G,useFog:w.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:w.flatShading===!0&&w.wireframe===!1,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:mt,skinning:O.isSkinnedMesh===!0,morphTargets:$.morphAttributes.position!==void 0,morphNormals:$.morphAttributes.normal!==void 0,morphColors:$.morphAttributes.color!==void 0,morphTargetsCount:wt,morphTextureStride:Yt,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:w.dithering,shadowMapEnabled:n.shadowMap.enabled&&I.length>0,shadowMapType:n.shadowMap.type,toneMapping:zt,decodeVideoTexture:oe&&w.map.isVideoTexture===!0&&ae.getTransfer(w.map.colorSpace)===pe,decodeVideoTextureEmissive:Mt&&w.emissiveMap.isVideoTexture===!0&&ae.getTransfer(w.emissiveMap.colorSpace)===pe,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===xn,flipSided:w.side===qe,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:yt&&w.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(yt&&w.extensions.multiDraw===!0||Rt)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return Se.vertexUv1s=c.has(1),Se.vertexUv2s=c.has(2),Se.vertexUv3s=c.has(3),c.clear(),Se}function p(w){let b=[];if(w.shaderID?b.push(w.shaderID):(b.push(w.customVertexShaderID),b.push(w.customFragmentShaderID)),w.defines!==void 0)for(let I in w.defines)b.push(I),b.push(w.defines[I]);return w.isRawShaderMaterial===!1&&(v(b,w),_(b,w),b.push(n.outputColorSpace)),b.push(w.customProgramCacheKey),b.join()}function v(w,b){w.push(b.precision),w.push(b.outputColorSpace),w.push(b.envMapMode),w.push(b.envMapCubeUVHeight),w.push(b.mapUv),w.push(b.alphaMapUv),w.push(b.lightMapUv),w.push(b.aoMapUv),w.push(b.bumpMapUv),w.push(b.normalMapUv),w.push(b.displacementMapUv),w.push(b.emissiveMapUv),w.push(b.metalnessMapUv),w.push(b.roughnessMapUv),w.push(b.anisotropyMapUv),w.push(b.clearcoatMapUv),w.push(b.clearcoatNormalMapUv),w.push(b.clearcoatRoughnessMapUv),w.push(b.iridescenceMapUv),w.push(b.iridescenceThicknessMapUv),w.push(b.sheenColorMapUv),w.push(b.sheenRoughnessMapUv),w.push(b.specularMapUv),w.push(b.specularColorMapUv),w.push(b.specularIntensityMapUv),w.push(b.transmissionMapUv),w.push(b.thicknessMapUv),w.push(b.combine),w.push(b.fogExp2),w.push(b.sizeAttenuation),w.push(b.morphTargetsCount),w.push(b.morphAttributeCount),w.push(b.numDirLights),w.push(b.numPointLights),w.push(b.numSpotLights),w.push(b.numSpotLightMaps),w.push(b.numHemiLights),w.push(b.numRectAreaLights),w.push(b.numDirLightShadows),w.push(b.numPointLightShadows),w.push(b.numSpotLightShadows),w.push(b.numSpotLightShadowsWithMaps),w.push(b.numLightProbes),w.push(b.shadowMapType),w.push(b.toneMapping),w.push(b.numClippingPlanes),w.push(b.numClipIntersection),w.push(b.depthPacking)}function _(w,b){a.disableAll(),b.supportsVertexTextures&&a.enable(0),b.instancing&&a.enable(1),b.instancingColor&&a.enable(2),b.instancingMorph&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),b.dispersion&&a.enable(20),b.batchingColor&&a.enable(21),b.gradientMap&&a.enable(22),w.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),w.push(a.mask)}function y(w){let b=g[w.type],I;if(b){let D=vi[b];I=Of.clone(D.uniforms)}else I=w.uniforms;return I}function T(w,b){let I;for(let D=0,O=u.length;D<O;D++){let G=u[D];if(G.cacheKey===b){I=G,++I.usedTimes;break}}return I===void 0&&(I=new nx(n,b,w,r),u.push(I)),I}function E(w){if(--w.usedTimes===0){let b=u.indexOf(w);u[b]=u[u.length-1],u.pop(),w.destroy()}}function C(w){l.remove(w)}function U(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:y,acquireProgram:T,releaseProgram:E,releaseShaderCache:C,programs:u,dispose:U}}function rx(){let n=new WeakMap;function t(o){return n.has(o)}function e(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function ox(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function rd(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function od(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function o(h,f,d,g,x,m){let p=n[t];return p===void 0?(p={id:h.id,object:h,geometry:f,material:d,groupOrder:g,renderOrder:h.renderOrder,z:x,group:m},n[t]=p):(p.id=h.id,p.object=h,p.geometry=f,p.material=d,p.groupOrder=g,p.renderOrder=h.renderOrder,p.z=x,p.group=m),t++,p}function a(h,f,d,g,x,m){let p=o(h,f,d,g,x,m);d.transmission>0?i.push(p):d.transparent===!0?s.push(p):e.push(p)}function l(h,f,d,g,x,m){let p=o(h,f,d,g,x,m);d.transmission>0?i.unshift(p):d.transparent===!0?s.unshift(p):e.unshift(p)}function c(h,f){e.length>1&&e.sort(h||ox),i.length>1&&i.sort(f||rd),s.length>1&&s.sort(f||rd)}function u(){for(let h=t,f=n.length;h<f;h++){let d=n[h];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:a,unshift:l,finish:u,sort:c}}function ax(){let n=new WeakMap;function t(i,s){let r=n.get(i),o;return r===void 0?(o=new od,n.set(i,[o])):s>=r.length?(o=new od,r.push(o)):o=r[s],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function lx(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new N,color:new Wt};break;case"SpotLight":e={position:new N,direction:new N,color:new Wt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new N,color:new Wt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new N,skyColor:new Wt,groundColor:new Wt};break;case"RectAreaLight":e={color:new Wt,position:new N,halfWidth:new N,halfHeight:new N};break}return n[t.id]=e,e}}}function cx(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Jt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Jt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Jt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var hx=0;function ux(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function fx(n){let t=new lx,e=cx(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new N);let s=new N,r=new ue,o=new ue;function a(c){let u=0,h=0,f=0;for(let w=0;w<9;w++)i.probe[w].set(0,0,0);let d=0,g=0,x=0,m=0,p=0,v=0,_=0,y=0,T=0,E=0,C=0;c.sort(ux);for(let w=0,b=c.length;w<b;w++){let I=c[w],D=I.color,O=I.intensity,G=I.distance,$=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)u+=D.r*O,h+=D.g*O,f+=D.b*O;else if(I.isLightProbe){for(let q=0;q<9;q++)i.probe[q].addScaledVector(I.sh.coefficients[q],O);C++}else if(I.isDirectionalLight){let q=t.get(I);if(q.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Q=I.shadow,H=e.get(I);H.shadowIntensity=Q.intensity,H.shadowBias=Q.bias,H.shadowNormalBias=Q.normalBias,H.shadowRadius=Q.radius,H.shadowMapSize=Q.mapSize,i.directionalShadow[d]=H,i.directionalShadowMap[d]=$,i.directionalShadowMatrix[d]=I.shadow.matrix,v++}i.directional[d]=q,d++}else if(I.isSpotLight){let q=t.get(I);q.position.setFromMatrixPosition(I.matrixWorld),q.color.copy(D).multiplyScalar(O),q.distance=G,q.coneCos=Math.cos(I.angle),q.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),q.decay=I.decay,i.spot[x]=q;let Q=I.shadow;if(I.map&&(i.spotLightMap[T]=I.map,T++,Q.updateMatrices(I),I.castShadow&&E++),i.spotLightMatrix[x]=Q.matrix,I.castShadow){let H=e.get(I);H.shadowIntensity=Q.intensity,H.shadowBias=Q.bias,H.shadowNormalBias=Q.normalBias,H.shadowRadius=Q.radius,H.shadowMapSize=Q.mapSize,i.spotShadow[x]=H,i.spotShadowMap[x]=$,y++}x++}else if(I.isRectAreaLight){let q=t.get(I);q.color.copy(D).multiplyScalar(O),q.halfWidth.set(I.width*.5,0,0),q.halfHeight.set(0,I.height*.5,0),i.rectArea[m]=q,m++}else if(I.isPointLight){let q=t.get(I);if(q.color.copy(I.color).multiplyScalar(I.intensity),q.distance=I.distance,q.decay=I.decay,I.castShadow){let Q=I.shadow,H=e.get(I);H.shadowIntensity=Q.intensity,H.shadowBias=Q.bias,H.shadowNormalBias=Q.normalBias,H.shadowRadius=Q.radius,H.shadowMapSize=Q.mapSize,H.shadowCameraNear=Q.camera.near,H.shadowCameraFar=Q.camera.far,i.pointShadow[g]=H,i.pointShadowMap[g]=$,i.pointShadowMatrix[g]=I.shadow.matrix,_++}i.point[g]=q,g++}else if(I.isHemisphereLight){let q=t.get(I);q.skyColor.copy(I.color).multiplyScalar(O),q.groundColor.copy(I.groundColor).multiplyScalar(O),i.hemi[p]=q,p++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ht.LTC_FLOAT_1,i.rectAreaLTC2=ht.LTC_FLOAT_2):(i.rectAreaLTC1=ht.LTC_HALF_1,i.rectAreaLTC2=ht.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=h,i.ambient[2]=f;let U=i.hash;(U.directionalLength!==d||U.pointLength!==g||U.spotLength!==x||U.rectAreaLength!==m||U.hemiLength!==p||U.numDirectionalShadows!==v||U.numPointShadows!==_||U.numSpotShadows!==y||U.numSpotMaps!==T||U.numLightProbes!==C)&&(i.directional.length=d,i.spot.length=x,i.rectArea.length=m,i.point.length=g,i.hemi.length=p,i.directionalShadow.length=v,i.directionalShadowMap.length=v,i.pointShadow.length=_,i.pointShadowMap.length=_,i.spotShadow.length=y,i.spotShadowMap.length=y,i.directionalShadowMatrix.length=v,i.pointShadowMatrix.length=_,i.spotLightMatrix.length=y+T-E,i.spotLightMap.length=T,i.numSpotLightShadowsWithMaps=E,i.numLightProbes=C,U.directionalLength=d,U.pointLength=g,U.spotLength=x,U.rectAreaLength=m,U.hemiLength=p,U.numDirectionalShadows=v,U.numPointShadows=_,U.numSpotShadows=y,U.numSpotMaps=T,U.numLightProbes=C,i.version=hx++)}function l(c,u){let h=0,f=0,d=0,g=0,x=0,m=u.matrixWorldInverse;for(let p=0,v=c.length;p<v;p++){let _=c[p];if(_.isDirectionalLight){let y=i.directional[h];y.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(m),h++}else if(_.isSpotLight){let y=i.spot[d];y.position.setFromMatrixPosition(_.matrixWorld),y.position.applyMatrix4(m),y.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(m),d++}else if(_.isRectAreaLight){let y=i.rectArea[g];y.position.setFromMatrixPosition(_.matrixWorld),y.position.applyMatrix4(m),o.identity(),r.copy(_.matrixWorld),r.premultiply(m),o.extractRotation(r),y.halfWidth.set(_.width*.5,0,0),y.halfHeight.set(0,_.height*.5,0),y.halfWidth.applyMatrix4(o),y.halfHeight.applyMatrix4(o),g++}else if(_.isPointLight){let y=i.point[f];y.position.setFromMatrixPosition(_.matrixWorld),y.position.applyMatrix4(m),f++}else if(_.isHemisphereLight){let y=i.hemi[x];y.direction.setFromMatrixPosition(_.matrixWorld),y.direction.transformDirection(m),x++}}}return{setup:a,setupView:l,state:i}}function ad(n){let t=new fx(n),e=[],i=[];function s(u){c.camera=u,e.length=0,i.length=0}function r(u){e.push(u)}function o(u){i.push(u)}function a(){t.setup(e)}function l(u){t.setupView(e,u)}let c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function dx(n){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new ad(n),t.set(s,[a])):r>=o.length?(a=new ad(n),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}var px=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,mx=`uniform sampler2D shadow_pass;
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
}`;function gx(n,t,e){let i=new oo,s=new Jt,r=new Jt,o=new ve,a=new ba({depthPacking:wf}),l=new Ma,c={},u=e.maxTextureSize,h={[Pi]:qe,[qe]:Pi,[xn]:xn},f=new Ae({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Jt},radius:{value:4}},vertexShader:px,fragmentShader:mx}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let g=new tn;g.setAttribute("position",new re(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new le(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Zc;let p=this.type;this.render=function(E,C,U){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;let w=n.getRenderTarget(),b=n.getActiveCubeFace(),I=n.getActiveMipmapLevel(),D=n.state;D.setBlending(Ni),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let O=p!==pi&&this.type===pi,G=p===pi&&this.type!==pi;for(let $=0,q=E.length;$<q;$++){let Q=E[$],H=Q.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let ot=H.getFrameExtents();if(s.multiply(ot),r.copy(H.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/ot.x),s.x=r.x*ot.x,H.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/ot.y),s.y=r.y*ot.y,H.mapSize.y=r.y)),H.map===null||O===!0||G===!0){let wt=this.type!==pi?{minFilter:Fe,magFilter:Fe}:{};H.map!==null&&H.map.dispose(),H.map=new Xe(s.x,s.y,wt),H.map.texture.name=Q.name+".shadowMap",H.camera.updateProjectionMatrix()}n.setRenderTarget(H.map),n.clear();let pt=H.getViewportCount();for(let wt=0;wt<pt;wt++){let Yt=H.getViewport(wt);o.set(r.x*Yt.x,r.y*Yt.y,r.x*Yt.z,r.y*Yt.w),D.viewport(o),H.updateMatrices(Q,wt),i=H.getFrustum(),y(C,U,H.camera,Q,this.type)}H.isPointLightShadow!==!0&&this.type===pi&&v(H,U),H.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(w,b,I)};function v(E,C){let U=t.update(x);f.defines.VSM_SAMPLES!==E.blurSamples&&(f.defines.VSM_SAMPLES=E.blurSamples,d.defines.VSM_SAMPLES=E.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Xe(s.x,s.y)),f.uniforms.shadow_pass.value=E.map.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,n.setRenderTarget(E.mapPass),n.clear(),n.renderBufferDirect(C,null,U,f,x,null),d.uniforms.shadow_pass.value=E.mapPass.texture,d.uniforms.resolution.value=E.mapSize,d.uniforms.radius.value=E.radius,n.setRenderTarget(E.map),n.clear(),n.renderBufferDirect(C,null,U,d,x,null)}function _(E,C,U,w){let b=null,I=U.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(I!==void 0)b=I;else if(b=U.isPointLight===!0?l:a,n.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0||C.alphaToCoverage===!0){let D=b.uuid,O=C.uuid,G=c[D];G===void 0&&(G={},c[D]=G);let $=G[O];$===void 0&&($=b.clone(),G[O]=$,C.addEventListener("dispose",T)),b=$}if(b.visible=C.visible,b.wireframe=C.wireframe,w===pi?b.side=C.shadowSide!==null?C.shadowSide:C.side:b.side=C.shadowSide!==null?C.shadowSide:h[C.side],b.alphaMap=C.alphaMap,b.alphaTest=C.alphaToCoverage===!0?.5:C.alphaTest,b.map=C.map,b.clipShadows=C.clipShadows,b.clippingPlanes=C.clippingPlanes,b.clipIntersection=C.clipIntersection,b.displacementMap=C.displacementMap,b.displacementScale=C.displacementScale,b.displacementBias=C.displacementBias,b.wireframeLinewidth=C.wireframeLinewidth,b.linewidth=C.linewidth,U.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let D=n.properties.get(b);D.light=U}return b}function y(E,C,U,w,b){if(E.visible===!1)return;if(E.layers.test(C.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&b===pi)&&(!E.frustumCulled||i.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(U.matrixWorldInverse,E.matrixWorld);let O=t.update(E),G=E.material;if(Array.isArray(G)){let $=O.groups;for(let q=0,Q=$.length;q<Q;q++){let H=$[q],ot=G[H.materialIndex];if(ot&&ot.visible){let pt=_(E,ot,w,b);E.onBeforeShadow(n,E,C,U,O,pt,H),n.renderBufferDirect(U,null,O,pt,E,H),E.onAfterShadow(n,E,C,U,O,pt,H)}}}else if(G.visible){let $=_(E,G,w,b);E.onBeforeShadow(n,E,C,U,O,$,null),n.renderBufferDirect(U,null,O,$,E,null),E.onAfterShadow(n,E,C,U,O,$,null)}}let D=E.children;for(let O=0,G=D.length;O<G;O++)y(D[O],C,U,w,b)}function T(E){E.target.removeEventListener("dispose",T);for(let U in c){let w=c[U],b=E.target.uuid;b in w&&(w[b].dispose(),delete w[b])}}}var vx={[Da]:_r,[Ua]:Oa,[Fa]:ka,[ws]:Na,[_r]:Da,[Oa]:Ua,[ka]:Fa,[Na]:ws};function xx(n,t){function e(){let F=!1,rt=new ve,ct=null,vt=new ve(0,0,0,0);return{setMask:function(nt){ct!==nt&&!F&&(n.colorMask(nt,nt,nt,nt),ct=nt)},setLocked:function(nt){F=nt},setClear:function(nt,j,yt,zt,Se){Se===!0&&(nt*=zt,j*=zt,yt*=zt),rt.set(nt,j,yt,zt),vt.equals(rt)===!1&&(n.clearColor(nt,j,yt,zt),vt.copy(rt))},reset:function(){F=!1,ct=null,vt.set(-1,0,0,0)}}}function i(){let F=!1,rt=!1,ct=null,vt=null,nt=null;return{setReversed:function(j){if(rt!==j){let yt=t.get("EXT_clip_control");j?yt.clipControlEXT(yt.LOWER_LEFT_EXT,yt.ZERO_TO_ONE_EXT):yt.clipControlEXT(yt.LOWER_LEFT_EXT,yt.NEGATIVE_ONE_TO_ONE_EXT),rt=j;let zt=nt;nt=null,this.setClear(zt)}},getReversed:function(){return rt},setTest:function(j){j?tt(n.DEPTH_TEST):mt(n.DEPTH_TEST)},setMask:function(j){ct!==j&&!F&&(n.depthMask(j),ct=j)},setFunc:function(j){if(rt&&(j=vx[j]),vt!==j){switch(j){case Da:n.depthFunc(n.NEVER);break;case _r:n.depthFunc(n.ALWAYS);break;case Ua:n.depthFunc(n.LESS);break;case ws:n.depthFunc(n.LEQUAL);break;case Fa:n.depthFunc(n.EQUAL);break;case Na:n.depthFunc(n.GEQUAL);break;case Oa:n.depthFunc(n.GREATER);break;case ka:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}vt=j}},setLocked:function(j){F=j},setClear:function(j){nt!==j&&(rt&&(j=1-j),n.clearDepth(j),nt=j)},reset:function(){F=!1,ct=null,vt=null,nt=null,rt=!1}}}function s(){let F=!1,rt=null,ct=null,vt=null,nt=null,j=null,yt=null,zt=null,Se=null;return{setTest:function(fe){F||(fe?tt(n.STENCIL_TEST):mt(n.STENCIL_TEST))},setMask:function(fe){rt!==fe&&!F&&(n.stencilMask(fe),rt=fe)},setFunc:function(fe,Mi,oi){(ct!==fe||vt!==Mi||nt!==oi)&&(n.stencilFunc(fe,Mi,oi),ct=fe,vt=Mi,nt=oi)},setOp:function(fe,Mi,oi){(j!==fe||yt!==Mi||zt!==oi)&&(n.stencilOp(fe,Mi,oi),j=fe,yt=Mi,zt=oi)},setLocked:function(fe){F=fe},setClear:function(fe){Se!==fe&&(n.clearStencil(fe),Se=fe)},reset:function(){F=!1,rt=null,ct=null,vt=null,nt=null,j=null,yt=null,zt=null,Se=null}}}let r=new e,o=new i,a=new s,l=new WeakMap,c=new WeakMap,u={},h={},f=new WeakMap,d=[],g=null,x=!1,m=null,p=null,v=null,_=null,y=null,T=null,E=null,C=new Wt(0,0,0),U=0,w=!1,b=null,I=null,D=null,O=null,G=null,$=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),q=!1,Q=0,H=n.getParameter(n.VERSION);H.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(H)[1]),q=Q>=1):H.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),q=Q>=2);let ot=null,pt={},wt=n.getParameter(n.SCISSOR_BOX),Yt=n.getParameter(n.VIEWPORT),Qt=new ve().fromArray(wt),de=new ve().fromArray(Yt);function ne(F,rt,ct,vt){let nt=new Uint8Array(4),j=n.createTexture();n.bindTexture(F,j),n.texParameteri(F,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(F,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let yt=0;yt<ct;yt++)F===n.TEXTURE_3D||F===n.TEXTURE_2D_ARRAY?n.texImage3D(rt,0,n.RGBA,1,1,vt,0,n.RGBA,n.UNSIGNED_BYTE,nt):n.texImage2D(rt+yt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,nt);return j}let K={};K[n.TEXTURE_2D]=ne(n.TEXTURE_2D,n.TEXTURE_2D,1),K[n.TEXTURE_CUBE_MAP]=ne(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),K[n.TEXTURE_2D_ARRAY]=ne(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),K[n.TEXTURE_3D]=ne(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),tt(n.DEPTH_TEST),o.setFunc(ws),Nt(!1),bt($c),tt(n.CULL_FACE),Ce(Ni);function tt(F){u[F]!==!0&&(n.enable(F),u[F]=!0)}function mt(F){u[F]!==!1&&(n.disable(F),u[F]=!1)}function Lt(F,rt){return h[F]!==rt?(n.bindFramebuffer(F,rt),h[F]=rt,F===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=rt),F===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=rt),!0):!1}function Rt(F,rt){let ct=d,vt=!1;if(F){ct=f.get(rt),ct===void 0&&(ct=[],f.set(rt,ct));let nt=F.textures;if(ct.length!==nt.length||ct[0]!==n.COLOR_ATTACHMENT0){for(let j=0,yt=nt.length;j<yt;j++)ct[j]=n.COLOR_ATTACHMENT0+j;ct.length=nt.length,vt=!0}}else ct[0]!==n.BACK&&(ct[0]=n.BACK,vt=!0);vt&&n.drawBuffers(ct)}function oe(F){return g!==F?(n.useProgram(F),g=F,!0):!1}let $e={[hi]:n.FUNC_ADD,[Ju]:n.FUNC_SUBTRACT,[Ku]:n.FUNC_REVERSE_SUBTRACT};$e[ju]=n.MIN,$e[Qu]=n.MAX;let L={[tf]:n.ZERO,[mi]:n.ONE,[ef]:n.SRC_COLOR,[fa]:n.SRC_ALPHA,[lf]:n.SRC_ALPHA_SATURATE,[of]:n.DST_COLOR,[sf]:n.DST_ALPHA,[nf]:n.ONE_MINUS_SRC_COLOR,[ts]:n.ONE_MINUS_SRC_ALPHA,[af]:n.ONE_MINUS_DST_COLOR,[rf]:n.ONE_MINUS_DST_ALPHA,[cf]:n.CONSTANT_COLOR,[hf]:n.ONE_MINUS_CONSTANT_COLOR,[uf]:n.CONSTANT_ALPHA,[ff]:n.ONE_MINUS_CONSTANT_ALPHA};function Ce(F,rt,ct,vt,nt,j,yt,zt,Se,fe){if(F===Ni){x===!0&&(mt(n.BLEND),x=!1);return}if(x===!1&&(tt(n.BLEND),x=!0),F!==rs){if(F!==m||fe!==w){if((p!==hi||y!==hi)&&(n.blendEquation(n.FUNC_ADD),p=hi,y=hi),fe)switch(F){case Li:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Jc:n.blendFunc(n.ONE,n.ONE);break;case Kc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case jc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}else switch(F){case Li:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Jc:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Kc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case jc:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}v=null,_=null,T=null,E=null,C.set(0,0,0),U=0,m=F,w=fe}return}nt=nt||rt,j=j||ct,yt=yt||vt,(rt!==p||nt!==y)&&(n.blendEquationSeparate($e[rt],$e[nt]),p=rt,y=nt),(ct!==v||vt!==_||j!==T||yt!==E)&&(n.blendFuncSeparate(L[ct],L[vt],L[j],L[yt]),v=ct,_=vt,T=j,E=yt),(zt.equals(C)===!1||Se!==U)&&(n.blendColor(zt.r,zt.g,zt.b,Se),C.copy(zt),U=Se),m=F,w=!1}function Ht(F,rt){F.side===xn?mt(n.CULL_FACE):tt(n.CULL_FACE);let ct=F.side===qe;rt&&(ct=!ct),Nt(ct),F.blending===Li&&F.transparent===!1?Ce(Ni):Ce(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),o.setFunc(F.depthFunc),o.setTest(F.depthTest),o.setMask(F.depthWrite),r.setMask(F.colorWrite);let vt=F.stencilWrite;a.setTest(vt),vt&&(a.setMask(F.stencilWriteMask),a.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),a.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),Mt(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?tt(n.SAMPLE_ALPHA_TO_COVERAGE):mt(n.SAMPLE_ALPHA_TO_COVERAGE)}function Nt(F){b!==F&&(F?n.frontFace(n.CW):n.frontFace(n.CCW),b=F)}function bt(F){F!==Yu?(tt(n.CULL_FACE),F!==I&&(F===$c?n.cullFace(n.BACK):F===$u?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):mt(n.CULL_FACE),I=F}function Re(F){F!==D&&(q&&n.lineWidth(F),D=F)}function Mt(F,rt,ct){F?(tt(n.POLYGON_OFFSET_FILL),(O!==rt||G!==ct)&&(n.polygonOffset(rt,ct),O=rt,G=ct)):mt(n.POLYGON_OFFSET_FILL)}function $t(F){F?tt(n.SCISSOR_TEST):mt(n.SCISSOR_TEST)}function Ge(F){F===void 0&&(F=n.TEXTURE0+$-1),ot!==F&&(n.activeTexture(F),ot=F)}function Oe(F,rt,ct){ct===void 0&&(ot===null?ct=n.TEXTURE0+$-1:ct=ot);let vt=pt[ct];vt===void 0&&(vt={type:void 0,texture:void 0},pt[ct]=vt),(vt.type!==F||vt.texture!==rt)&&(ot!==ct&&(n.activeTexture(ct),ot=ct),n.bindTexture(F,rt||K[F]),vt.type=F,vt.texture=rt)}function A(){let F=pt[ot];F!==void 0&&F.type!==void 0&&(n.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function M(){try{n.compressedTexImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function z(){try{n.compressedTexImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function J(){try{n.texSubImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function et(){try{n.texSubImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Z(){try{n.compressedTexSubImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ct(){try{n.compressedTexSubImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function at(){try{n.texStorage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function St(){try{n.texStorage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Tt(){try{n.texImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function st(){try{n.texImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function dt(F){Qt.equals(F)===!1&&(n.scissor(F.x,F.y,F.z,F.w),Qt.copy(F))}function Ut(F){de.equals(F)===!1&&(n.viewport(F.x,F.y,F.z,F.w),de.copy(F))}function Et(F,rt){let ct=c.get(rt);ct===void 0&&(ct=new WeakMap,c.set(rt,ct));let vt=ct.get(F);vt===void 0&&(vt=n.getUniformBlockIndex(rt,F.name),ct.set(F,vt))}function ut(F,rt){let vt=c.get(rt).get(F);l.get(rt)!==vt&&(n.uniformBlockBinding(rt,vt,F.__bindingPointIndex),l.set(rt,vt))}function Xt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),u={},ot=null,pt={},h={},f=new WeakMap,d=[],g=null,x=!1,m=null,p=null,v=null,_=null,y=null,T=null,E=null,C=new Wt(0,0,0),U=0,w=!1,b=null,I=null,D=null,O=null,G=null,Qt.set(0,0,n.canvas.width,n.canvas.height),de.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:tt,disable:mt,bindFramebuffer:Lt,drawBuffers:Rt,useProgram:oe,setBlending:Ce,setMaterial:Ht,setFlipSided:Nt,setCullFace:bt,setLineWidth:Re,setPolygonOffset:Mt,setScissorTest:$t,activeTexture:Ge,bindTexture:Oe,unbindTexture:A,compressedTexImage2D:M,compressedTexImage3D:z,texImage2D:Tt,texImage3D:st,updateUBOMapping:Et,uniformBlockBinding:ut,texStorage2D:at,texStorage3D:St,texSubImage2D:J,texSubImage3D:et,compressedTexSubImage2D:Z,compressedTexSubImage3D:Ct,scissor:dt,viewport:Ut,reset:Xt}}function _x(n,t,e,i,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Jt,u=new WeakMap,h,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,M){return d?new OffscreenCanvas(A,M):dr("canvas")}function x(A,M,z){let J=1,et=Oe(A);if((et.width>z||et.height>z)&&(J=z/Math.max(et.width,et.height)),J<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let Z=Math.floor(J*et.width),Ct=Math.floor(J*et.height);h===void 0&&(h=g(Z,Ct));let at=M?g(Z,Ct):h;return at.width=Z,at.height=Ct,at.getContext("2d").drawImage(A,0,0,Z,Ct),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+et.width+"x"+et.height+") to ("+Z+"x"+Ct+")."),at}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+et.width+"x"+et.height+")."),A;return A}function m(A){return A.generateMipmaps}function p(A){n.generateMipmap(A)}function v(A){return A.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?n.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function _(A,M,z,J,et=!1){if(A!==null){if(n[A]!==void 0)return n[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let Z=M;if(M===n.RED&&(z===n.FLOAT&&(Z=n.R32F),z===n.HALF_FLOAT&&(Z=n.R16F),z===n.UNSIGNED_BYTE&&(Z=n.R8)),M===n.RED_INTEGER&&(z===n.UNSIGNED_BYTE&&(Z=n.R8UI),z===n.UNSIGNED_SHORT&&(Z=n.R16UI),z===n.UNSIGNED_INT&&(Z=n.R32UI),z===n.BYTE&&(Z=n.R8I),z===n.SHORT&&(Z=n.R16I),z===n.INT&&(Z=n.R32I)),M===n.RG&&(z===n.FLOAT&&(Z=n.RG32F),z===n.HALF_FLOAT&&(Z=n.RG16F),z===n.UNSIGNED_BYTE&&(Z=n.RG8)),M===n.RG_INTEGER&&(z===n.UNSIGNED_BYTE&&(Z=n.RG8UI),z===n.UNSIGNED_SHORT&&(Z=n.RG16UI),z===n.UNSIGNED_INT&&(Z=n.RG32UI),z===n.BYTE&&(Z=n.RG8I),z===n.SHORT&&(Z=n.RG16I),z===n.INT&&(Z=n.RG32I)),M===n.RGB_INTEGER&&(z===n.UNSIGNED_BYTE&&(Z=n.RGB8UI),z===n.UNSIGNED_SHORT&&(Z=n.RGB16UI),z===n.UNSIGNED_INT&&(Z=n.RGB32UI),z===n.BYTE&&(Z=n.RGB8I),z===n.SHORT&&(Z=n.RGB16I),z===n.INT&&(Z=n.RGB32I)),M===n.RGBA_INTEGER&&(z===n.UNSIGNED_BYTE&&(Z=n.RGBA8UI),z===n.UNSIGNED_SHORT&&(Z=n.RGBA16UI),z===n.UNSIGNED_INT&&(Z=n.RGBA32UI),z===n.BYTE&&(Z=n.RGBA8I),z===n.SHORT&&(Z=n.RGBA16I),z===n.INT&&(Z=n.RGBA32I)),M===n.RGB&&(z===n.UNSIGNED_INT_5_9_9_9_REV&&(Z=n.RGB9_E5),z===n.UNSIGNED_INT_10F_11F_11F_REV&&(Z=n.R11F_G11F_B10F)),M===n.RGBA){let Ct=et?jr:ae.getTransfer(J);z===n.FLOAT&&(Z=n.RGBA32F),z===n.HALF_FLOAT&&(Z=n.RGBA16F),z===n.UNSIGNED_BYTE&&(Z=Ct===pe?n.SRGB8_ALPHA8:n.RGBA8),z===n.UNSIGNED_SHORT_4_4_4_4&&(Z=n.RGBA4),z===n.UNSIGNED_SHORT_5_5_5_1&&(Z=n.RGB5_A1)}return(Z===n.R16F||Z===n.R32F||Z===n.RG16F||Z===n.RG32F||Z===n.RGBA16F||Z===n.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function y(A,M){let z;return A?M===null||M===An||M===br?z=n.DEPTH24_STENCIL8:M===si?z=n.DEPTH32F_STENCIL8:M===yr&&(z=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===An||M===br?z=n.DEPTH_COMPONENT24:M===si?z=n.DEPTH_COMPONENT32F:M===yr&&(z=n.DEPTH_COMPONENT16),z}function T(A,M){return m(A)===!0||A.isFramebufferTexture&&A.minFilter!==Fe&&A.minFilter!==Ne?Math.log2(Math.max(M.width,M.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?M.mipmaps.length:1}function E(A){let M=A.target;M.removeEventListener("dispose",E),U(M),M.isVideoTexture&&u.delete(M)}function C(A){let M=A.target;M.removeEventListener("dispose",C),b(M)}function U(A){let M=i.get(A);if(M.__webglInit===void 0)return;let z=A.source,J=f.get(z);if(J){let et=J[M.__cacheKey];et.usedTimes--,et.usedTimes===0&&w(A),Object.keys(J).length===0&&f.delete(z)}i.remove(A)}function w(A){let M=i.get(A);n.deleteTexture(M.__webglTexture);let z=A.source,J=f.get(z);delete J[M.__cacheKey],o.memory.textures--}function b(A){let M=i.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),i.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(M.__webglFramebuffer[J]))for(let et=0;et<M.__webglFramebuffer[J].length;et++)n.deleteFramebuffer(M.__webglFramebuffer[J][et]);else n.deleteFramebuffer(M.__webglFramebuffer[J]);M.__webglDepthbuffer&&n.deleteRenderbuffer(M.__webglDepthbuffer[J])}else{if(Array.isArray(M.__webglFramebuffer))for(let J=0;J<M.__webglFramebuffer.length;J++)n.deleteFramebuffer(M.__webglFramebuffer[J]);else n.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&n.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&n.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let J=0;J<M.__webglColorRenderbuffer.length;J++)M.__webglColorRenderbuffer[J]&&n.deleteRenderbuffer(M.__webglColorRenderbuffer[J]);M.__webglDepthRenderbuffer&&n.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let z=A.textures;for(let J=0,et=z.length;J<et;J++){let Z=i.get(z[J]);Z.__webglTexture&&(n.deleteTexture(Z.__webglTexture),o.memory.textures--),i.remove(z[J])}i.remove(A)}let I=0;function D(){I=0}function O(){let A=I;return A>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),I+=1,A}function G(A){let M=[];return M.push(A.wrapS),M.push(A.wrapT),M.push(A.wrapR||0),M.push(A.magFilter),M.push(A.minFilter),M.push(A.anisotropy),M.push(A.internalFormat),M.push(A.format),M.push(A.type),M.push(A.generateMipmaps),M.push(A.premultiplyAlpha),M.push(A.flipY),M.push(A.unpackAlignment),M.push(A.colorSpace),M.join()}function $(A,M){let z=i.get(A);if(A.isVideoTexture&&$t(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&z.__version!==A.version){let J=A.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{K(z,A,M);return}}else A.isExternalTexture&&(z.__webglTexture=A.sourceTexture?A.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,z.__webglTexture,n.TEXTURE0+M)}function q(A,M){let z=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&z.__version!==A.version){K(z,A,M);return}e.bindTexture(n.TEXTURE_2D_ARRAY,z.__webglTexture,n.TEXTURE0+M)}function Q(A,M){let z=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&z.__version!==A.version){K(z,A,M);return}e.bindTexture(n.TEXTURE_3D,z.__webglTexture,n.TEXTURE0+M)}function H(A,M){let z=i.get(A);if(A.version>0&&z.__version!==A.version){tt(z,A,M);return}e.bindTexture(n.TEXTURE_CUBE_MAP,z.__webglTexture,n.TEXTURE0+M)}let ot={[ur]:n.REPEAT,[Qi]:n.CLAMP_TO_EDGE,[da]:n.MIRRORED_REPEAT},pt={[Fe]:n.NEAREST,[Mf]:n.NEAREST_MIPMAP_NEAREST,[fo]:n.NEAREST_MIPMAP_LINEAR,[Ne]:n.LINEAR,[Va]:n.LINEAR_MIPMAP_NEAREST,[Vn]:n.LINEAR_MIPMAP_LINEAR},wt={[Af]:n.NEVER,[Df]:n.ALWAYS,[Cf]:n.LESS,[Ls]:n.LEQUAL,[Rf]:n.EQUAL,[Lf]:n.GEQUAL,[If]:n.GREATER,[Pf]:n.NOTEQUAL};function Yt(A,M){if(M.type===si&&t.has("OES_texture_float_linear")===!1&&(M.magFilter===Ne||M.magFilter===Va||M.magFilter===fo||M.magFilter===Vn||M.minFilter===Ne||M.minFilter===Va||M.minFilter===fo||M.minFilter===Vn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(A,n.TEXTURE_WRAP_S,ot[M.wrapS]),n.texParameteri(A,n.TEXTURE_WRAP_T,ot[M.wrapT]),(A===n.TEXTURE_3D||A===n.TEXTURE_2D_ARRAY)&&n.texParameteri(A,n.TEXTURE_WRAP_R,ot[M.wrapR]),n.texParameteri(A,n.TEXTURE_MAG_FILTER,pt[M.magFilter]),n.texParameteri(A,n.TEXTURE_MIN_FILTER,pt[M.minFilter]),M.compareFunction&&(n.texParameteri(A,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(A,n.TEXTURE_COMPARE_FUNC,wt[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===Fe||M.minFilter!==fo&&M.minFilter!==Vn||M.type===si&&t.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||i.get(M).__currentAnisotropy){let z=t.get("EXT_texture_filter_anisotropic");n.texParameterf(A,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),i.get(M).__currentAnisotropy=M.anisotropy}}}function Qt(A,M){let z=!1;A.__webglInit===void 0&&(A.__webglInit=!0,M.addEventListener("dispose",E));let J=M.source,et=f.get(J);et===void 0&&(et={},f.set(J,et));let Z=G(M);if(Z!==A.__cacheKey){et[Z]===void 0&&(et[Z]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,z=!0),et[Z].usedTimes++;let Ct=et[A.__cacheKey];Ct!==void 0&&(et[A.__cacheKey].usedTimes--,Ct.usedTimes===0&&w(M)),A.__cacheKey=Z,A.__webglTexture=et[Z].texture}return z}function de(A,M,z){return Math.floor(Math.floor(A/z)/M)}function ne(A,M,z,J){let Z=A.updateRanges;if(Z.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,M.width,M.height,z,J,M.data);else{Z.sort((st,dt)=>st.start-dt.start);let Ct=0;for(let st=1;st<Z.length;st++){let dt=Z[Ct],Ut=Z[st],Et=dt.start+dt.count,ut=de(Ut.start,M.width,4),Xt=de(dt.start,M.width,4);Ut.start<=Et+1&&ut===Xt&&de(Ut.start+Ut.count-1,M.width,4)===ut?dt.count=Math.max(dt.count,Ut.start+Ut.count-dt.start):(++Ct,Z[Ct]=Ut)}Z.length=Ct+1;let at=n.getParameter(n.UNPACK_ROW_LENGTH),St=n.getParameter(n.UNPACK_SKIP_PIXELS),Tt=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,M.width);for(let st=0,dt=Z.length;st<dt;st++){let Ut=Z[st],Et=Math.floor(Ut.start/4),ut=Math.ceil(Ut.count/4),Xt=Et%M.width,F=Math.floor(Et/M.width),rt=ut,ct=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,Xt),n.pixelStorei(n.UNPACK_SKIP_ROWS,F),e.texSubImage2D(n.TEXTURE_2D,0,Xt,F,rt,ct,z,J,M.data)}A.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,at),n.pixelStorei(n.UNPACK_SKIP_PIXELS,St),n.pixelStorei(n.UNPACK_SKIP_ROWS,Tt)}}function K(A,M,z){let J=n.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(J=n.TEXTURE_2D_ARRAY),M.isData3DTexture&&(J=n.TEXTURE_3D);let et=Qt(A,M),Z=M.source;e.bindTexture(J,A.__webglTexture,n.TEXTURE0+z);let Ct=i.get(Z);if(Z.version!==Ct.__version||et===!0){e.activeTexture(n.TEXTURE0+z);let at=ae.getPrimaries(ae.workingColorSpace),St=M.colorSpace===Cn?null:ae.getPrimaries(M.colorSpace),Tt=M.colorSpace===Cn||at===St?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,M.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,M.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Tt);let st=x(M.image,!1,s.maxTextureSize);st=Ge(M,st);let dt=r.convert(M.format,M.colorSpace),Ut=r.convert(M.type),Et=_(M.internalFormat,dt,Ut,M.colorSpace,M.isVideoTexture);Yt(J,M);let ut,Xt=M.mipmaps,F=M.isVideoTexture!==!0,rt=Ct.__version===void 0||et===!0,ct=Z.dataReady,vt=T(M,st);if(M.isDepthTexture)Et=y(M.format===Mr,M.type),rt&&(F?e.texStorage2D(n.TEXTURE_2D,1,Et,st.width,st.height):e.texImage2D(n.TEXTURE_2D,0,Et,st.width,st.height,0,dt,Ut,null));else if(M.isDataTexture)if(Xt.length>0){F&&rt&&e.texStorage2D(n.TEXTURE_2D,vt,Et,Xt[0].width,Xt[0].height);for(let nt=0,j=Xt.length;nt<j;nt++)ut=Xt[nt],F?ct&&e.texSubImage2D(n.TEXTURE_2D,nt,0,0,ut.width,ut.height,dt,Ut,ut.data):e.texImage2D(n.TEXTURE_2D,nt,Et,ut.width,ut.height,0,dt,Ut,ut.data);M.generateMipmaps=!1}else F?(rt&&e.texStorage2D(n.TEXTURE_2D,vt,Et,st.width,st.height),ct&&ne(M,st,dt,Ut)):e.texImage2D(n.TEXTURE_2D,0,Et,st.width,st.height,0,dt,Ut,st.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){F&&rt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,vt,Et,Xt[0].width,Xt[0].height,st.depth);for(let nt=0,j=Xt.length;nt<j;nt++)if(ut=Xt[nt],M.format!==Gn)if(dt!==null)if(F){if(ct)if(M.layerUpdates.size>0){let yt=fh(ut.width,ut.height,M.format,M.type);for(let zt of M.layerUpdates){let Se=ut.data.subarray(zt*yt/ut.data.BYTES_PER_ELEMENT,(zt+1)*yt/ut.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,nt,0,0,zt,ut.width,ut.height,1,dt,Se)}M.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,nt,0,0,0,ut.width,ut.height,st.depth,dt,ut.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,nt,Et,ut.width,ut.height,st.depth,0,ut.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else F?ct&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,nt,0,0,0,ut.width,ut.height,st.depth,dt,Ut,ut.data):e.texImage3D(n.TEXTURE_2D_ARRAY,nt,Et,ut.width,ut.height,st.depth,0,dt,Ut,ut.data)}else{F&&rt&&e.texStorage2D(n.TEXTURE_2D,vt,Et,Xt[0].width,Xt[0].height);for(let nt=0,j=Xt.length;nt<j;nt++)ut=Xt[nt],M.format!==Gn?dt!==null?F?ct&&e.compressedTexSubImage2D(n.TEXTURE_2D,nt,0,0,ut.width,ut.height,dt,ut.data):e.compressedTexImage2D(n.TEXTURE_2D,nt,Et,ut.width,ut.height,0,ut.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):F?ct&&e.texSubImage2D(n.TEXTURE_2D,nt,0,0,ut.width,ut.height,dt,Ut,ut.data):e.texImage2D(n.TEXTURE_2D,nt,Et,ut.width,ut.height,0,dt,Ut,ut.data)}else if(M.isDataArrayTexture)if(F){if(rt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,vt,Et,st.width,st.height,st.depth),ct)if(M.layerUpdates.size>0){let nt=fh(st.width,st.height,M.format,M.type);for(let j of M.layerUpdates){let yt=st.data.subarray(j*nt/st.data.BYTES_PER_ELEMENT,(j+1)*nt/st.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,j,st.width,st.height,1,dt,Ut,yt)}M.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,st.width,st.height,st.depth,dt,Ut,st.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Et,st.width,st.height,st.depth,0,dt,Ut,st.data);else if(M.isData3DTexture)F?(rt&&e.texStorage3D(n.TEXTURE_3D,vt,Et,st.width,st.height,st.depth),ct&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,st.width,st.height,st.depth,dt,Ut,st.data)):e.texImage3D(n.TEXTURE_3D,0,Et,st.width,st.height,st.depth,0,dt,Ut,st.data);else if(M.isFramebufferTexture){if(rt)if(F)e.texStorage2D(n.TEXTURE_2D,vt,Et,st.width,st.height);else{let nt=st.width,j=st.height;for(let yt=0;yt<vt;yt++)e.texImage2D(n.TEXTURE_2D,yt,Et,nt,j,0,dt,Ut,null),nt>>=1,j>>=1}}else if(Xt.length>0){if(F&&rt){let nt=Oe(Xt[0]);e.texStorage2D(n.TEXTURE_2D,vt,Et,nt.width,nt.height)}for(let nt=0,j=Xt.length;nt<j;nt++)ut=Xt[nt],F?ct&&e.texSubImage2D(n.TEXTURE_2D,nt,0,0,dt,Ut,ut):e.texImage2D(n.TEXTURE_2D,nt,Et,dt,Ut,ut);M.generateMipmaps=!1}else if(F){if(rt){let nt=Oe(st);e.texStorage2D(n.TEXTURE_2D,vt,Et,nt.width,nt.height)}ct&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,dt,Ut,st)}else e.texImage2D(n.TEXTURE_2D,0,Et,dt,Ut,st);m(M)&&p(J),Ct.__version=Z.version,M.onUpdate&&M.onUpdate(M)}A.__version=M.version}function tt(A,M,z){if(M.image.length!==6)return;let J=Qt(A,M),et=M.source;e.bindTexture(n.TEXTURE_CUBE_MAP,A.__webglTexture,n.TEXTURE0+z);let Z=i.get(et);if(et.version!==Z.__version||J===!0){e.activeTexture(n.TEXTURE0+z);let Ct=ae.getPrimaries(ae.workingColorSpace),at=M.colorSpace===Cn?null:ae.getPrimaries(M.colorSpace),St=M.colorSpace===Cn||Ct===at?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,M.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,M.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,St);let Tt=M.isCompressedTexture||M.image[0].isCompressedTexture,st=M.image[0]&&M.image[0].isDataTexture,dt=[];for(let j=0;j<6;j++)!Tt&&!st?dt[j]=x(M.image[j],!0,s.maxCubemapSize):dt[j]=st?M.image[j].image:M.image[j],dt[j]=Ge(M,dt[j]);let Ut=dt[0],Et=r.convert(M.format,M.colorSpace),ut=r.convert(M.type),Xt=_(M.internalFormat,Et,ut,M.colorSpace),F=M.isVideoTexture!==!0,rt=Z.__version===void 0||J===!0,ct=et.dataReady,vt=T(M,Ut);Yt(n.TEXTURE_CUBE_MAP,M);let nt;if(Tt){F&&rt&&e.texStorage2D(n.TEXTURE_CUBE_MAP,vt,Xt,Ut.width,Ut.height);for(let j=0;j<6;j++){nt=dt[j].mipmaps;for(let yt=0;yt<nt.length;yt++){let zt=nt[yt];M.format!==Gn?Et!==null?F?ct&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,yt,0,0,zt.width,zt.height,Et,zt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,yt,Xt,zt.width,zt.height,0,zt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):F?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,yt,0,0,zt.width,zt.height,Et,ut,zt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,yt,Xt,zt.width,zt.height,0,Et,ut,zt.data)}}}else{if(nt=M.mipmaps,F&&rt){nt.length>0&&vt++;let j=Oe(dt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,vt,Xt,j.width,j.height)}for(let j=0;j<6;j++)if(st){F?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,dt[j].width,dt[j].height,Et,ut,dt[j].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Xt,dt[j].width,dt[j].height,0,Et,ut,dt[j].data);for(let yt=0;yt<nt.length;yt++){let Se=nt[yt].image[j].image;F?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,yt+1,0,0,Se.width,Se.height,Et,ut,Se.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,yt+1,Xt,Se.width,Se.height,0,Et,ut,Se.data)}}else{F?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,Et,ut,dt[j]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Xt,Et,ut,dt[j]);for(let yt=0;yt<nt.length;yt++){let zt=nt[yt];F?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,yt+1,0,0,Et,ut,zt.image[j]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,yt+1,Xt,Et,ut,zt.image[j])}}}m(M)&&p(n.TEXTURE_CUBE_MAP),Z.__version=et.version,M.onUpdate&&M.onUpdate(M)}A.__version=M.version}function mt(A,M,z,J,et,Z){let Ct=r.convert(z.format,z.colorSpace),at=r.convert(z.type),St=_(z.internalFormat,Ct,at,z.colorSpace),Tt=i.get(M),st=i.get(z);if(st.__renderTarget=M,!Tt.__hasExternalTextures){let dt=Math.max(1,M.width>>Z),Ut=Math.max(1,M.height>>Z);et===n.TEXTURE_3D||et===n.TEXTURE_2D_ARRAY?e.texImage3D(et,Z,St,dt,Ut,M.depth,0,Ct,at,null):e.texImage2D(et,Z,St,dt,Ut,0,Ct,at,null)}e.bindFramebuffer(n.FRAMEBUFFER,A),Mt(M)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,J,et,st.__webglTexture,0,Re(M)):(et===n.TEXTURE_2D||et>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,J,et,st.__webglTexture,Z),e.bindFramebuffer(n.FRAMEBUFFER,null)}function Lt(A,M,z){if(n.bindRenderbuffer(n.RENDERBUFFER,A),M.depthBuffer){let J=M.depthTexture,et=J&&J.isDepthTexture?J.type:null,Z=y(M.stencilBuffer,et),Ct=M.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,at=Re(M);Mt(M)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,at,Z,M.width,M.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,at,Z,M.width,M.height):n.renderbufferStorage(n.RENDERBUFFER,Z,M.width,M.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ct,n.RENDERBUFFER,A)}else{let J=M.textures;for(let et=0;et<J.length;et++){let Z=J[et],Ct=r.convert(Z.format,Z.colorSpace),at=r.convert(Z.type),St=_(Z.internalFormat,Ct,at,Z.colorSpace),Tt=Re(M);z&&Mt(M)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Tt,St,M.width,M.height):Mt(M)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Tt,St,M.width,M.height):n.renderbufferStorage(n.RENDERBUFFER,St,M.width,M.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Rt(A,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,A),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let J=i.get(M.depthTexture);J.__renderTarget=M,(!J.__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),$(M.depthTexture,0);let et=J.__webglTexture,Z=Re(M);if(M.depthTexture.format===fr)Mt(M)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,et,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,et,0);else if(M.depthTexture.format===Mr)Mt(M)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,et,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,et,0);else throw new Error("Unknown depthTexture format")}function oe(A){let M=i.get(A),z=A.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==A.depthTexture){let J=A.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),J){let et=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,J.removeEventListener("dispose",et)};J.addEventListener("dispose",et),M.__depthDisposeCallback=et}M.__boundDepthTexture=J}if(A.depthTexture&&!M.__autoAllocateDepthBuffer){if(z)throw new Error("target.depthTexture not supported in Cube render targets");let J=A.texture.mipmaps;J&&J.length>0?Rt(M.__webglFramebuffer[0],A):Rt(M.__webglFramebuffer,A)}else if(z){M.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(e.bindFramebuffer(n.FRAMEBUFFER,M.__webglFramebuffer[J]),M.__webglDepthbuffer[J]===void 0)M.__webglDepthbuffer[J]=n.createRenderbuffer(),Lt(M.__webglDepthbuffer[J],A,!1);else{let et=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=M.__webglDepthbuffer[J];n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,et,n.RENDERBUFFER,Z)}}else{let J=A.texture.mipmaps;if(J&&J.length>0?e.bindFramebuffer(n.FRAMEBUFFER,M.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=n.createRenderbuffer(),Lt(M.__webglDepthbuffer,A,!1);else{let et=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=M.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,et,n.RENDERBUFFER,Z)}}e.bindFramebuffer(n.FRAMEBUFFER,null)}function $e(A,M,z){let J=i.get(A);M!==void 0&&mt(J.__webglFramebuffer,A,A.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),z!==void 0&&oe(A)}function L(A){let M=A.texture,z=i.get(A),J=i.get(M);A.addEventListener("dispose",C);let et=A.textures,Z=A.isWebGLCubeRenderTarget===!0,Ct=et.length>1;if(Ct||(J.__webglTexture===void 0&&(J.__webglTexture=n.createTexture()),J.__version=M.version,o.memory.textures++),Z){z.__webglFramebuffer=[];for(let at=0;at<6;at++)if(M.mipmaps&&M.mipmaps.length>0){z.__webglFramebuffer[at]=[];for(let St=0;St<M.mipmaps.length;St++)z.__webglFramebuffer[at][St]=n.createFramebuffer()}else z.__webglFramebuffer[at]=n.createFramebuffer()}else{if(M.mipmaps&&M.mipmaps.length>0){z.__webglFramebuffer=[];for(let at=0;at<M.mipmaps.length;at++)z.__webglFramebuffer[at]=n.createFramebuffer()}else z.__webglFramebuffer=n.createFramebuffer();if(Ct)for(let at=0,St=et.length;at<St;at++){let Tt=i.get(et[at]);Tt.__webglTexture===void 0&&(Tt.__webglTexture=n.createTexture(),o.memory.textures++)}if(A.samples>0&&Mt(A)===!1){z.__webglMultisampledFramebuffer=n.createFramebuffer(),z.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let at=0;at<et.length;at++){let St=et[at];z.__webglColorRenderbuffer[at]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,z.__webglColorRenderbuffer[at]);let Tt=r.convert(St.format,St.colorSpace),st=r.convert(St.type),dt=_(St.internalFormat,Tt,st,St.colorSpace,A.isXRRenderTarget===!0),Ut=Re(A);n.renderbufferStorageMultisample(n.RENDERBUFFER,Ut,dt,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+at,n.RENDERBUFFER,z.__webglColorRenderbuffer[at])}n.bindRenderbuffer(n.RENDERBUFFER,null),A.depthBuffer&&(z.__webglDepthRenderbuffer=n.createRenderbuffer(),Lt(z.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Z){e.bindTexture(n.TEXTURE_CUBE_MAP,J.__webglTexture),Yt(n.TEXTURE_CUBE_MAP,M);for(let at=0;at<6;at++)if(M.mipmaps&&M.mipmaps.length>0)for(let St=0;St<M.mipmaps.length;St++)mt(z.__webglFramebuffer[at][St],A,M,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+at,St);else mt(z.__webglFramebuffer[at],A,M,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+at,0);m(M)&&p(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Ct){for(let at=0,St=et.length;at<St;at++){let Tt=et[at],st=i.get(Tt),dt=n.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(dt=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(dt,st.__webglTexture),Yt(dt,Tt),mt(z.__webglFramebuffer,A,Tt,n.COLOR_ATTACHMENT0+at,dt,0),m(Tt)&&p(dt)}e.unbindTexture()}else{let at=n.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(at=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(at,J.__webglTexture),Yt(at,M),M.mipmaps&&M.mipmaps.length>0)for(let St=0;St<M.mipmaps.length;St++)mt(z.__webglFramebuffer[St],A,M,n.COLOR_ATTACHMENT0,at,St);else mt(z.__webglFramebuffer,A,M,n.COLOR_ATTACHMENT0,at,0);m(M)&&p(at),e.unbindTexture()}A.depthBuffer&&oe(A)}function Ce(A){let M=A.textures;for(let z=0,J=M.length;z<J;z++){let et=M[z];if(m(et)){let Z=v(A),Ct=i.get(et).__webglTexture;e.bindTexture(Z,Ct),p(Z),e.unbindTexture()}}}let Ht=[],Nt=[];function bt(A){if(A.samples>0){if(Mt(A)===!1){let M=A.textures,z=A.width,J=A.height,et=n.COLOR_BUFFER_BIT,Z=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ct=i.get(A),at=M.length>1;if(at)for(let Tt=0;Tt<M.length;Tt++)e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Tt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Tt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer);let St=A.texture.mipmaps;St&&St.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer);for(let Tt=0;Tt<M.length;Tt++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(et|=n.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(et|=n.STENCIL_BUFFER_BIT)),at){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ct.__webglColorRenderbuffer[Tt]);let st=i.get(M[Tt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,st,0)}n.blitFramebuffer(0,0,z,J,0,0,z,J,et,n.NEAREST),l===!0&&(Ht.length=0,Nt.length=0,Ht.push(n.COLOR_ATTACHMENT0+Tt),A.depthBuffer&&A.resolveDepthBuffer===!1&&(Ht.push(Z),Nt.push(Z),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,Nt)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Ht))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),at)for(let Tt=0;Tt<M.length;Tt++){e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Tt,n.RENDERBUFFER,Ct.__webglColorRenderbuffer[Tt]);let st=i.get(M[Tt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Tt,n.TEXTURE_2D,st,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){let M=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[M])}}}function Re(A){return Math.min(s.maxSamples,A.samples)}function Mt(A){let M=i.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function $t(A){let M=o.render.frame;u.get(A)!==M&&(u.set(A,M),A.update())}function Ge(A,M){let z=A.colorSpace,J=A.format,et=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||z!==Di&&z!==Cn&&(ae.getTransfer(z)===pe?(J!==Gn||et!==Hn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",z)),M}function Oe(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=O,this.resetTextureUnits=D,this.setTexture2D=$,this.setTexture2DArray=q,this.setTexture3D=Q,this.setTextureCube=H,this.rebindTextures=$e,this.setupRenderTarget=L,this.updateRenderTargetMipmap=Ce,this.updateMultisampleRenderTarget=bt,this.setupDepthRenderbuffer=oe,this.setupFrameBufferTexture=mt,this.useMultisampledRTT=Mt}function yx(n,t){function e(i,s=Cn){let r,o=ae.getTransfer(s);if(i===Hn)return n.UNSIGNED_BYTE;if(i===Ga)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Wa)return n.UNSIGNED_SHORT_5_5_5_1;if(i===ih)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===sh)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===eh)return n.BYTE;if(i===nh)return n.SHORT;if(i===yr)return n.UNSIGNED_SHORT;if(i===Ha)return n.INT;if(i===An)return n.UNSIGNED_INT;if(i===si)return n.FLOAT;if(i===gi)return n.HALF_FLOAT;if(i===rh)return n.ALPHA;if(i===oh)return n.RGB;if(i===Gn)return n.RGBA;if(i===fr)return n.DEPTH_COMPONENT;if(i===Mr)return n.DEPTH_STENCIL;if(i===Xa)return n.RED;if(i===qa)return n.RED_INTEGER;if(i===po)return n.RG;if(i===Ya)return n.RG_INTEGER;if(i===$a)return n.RGBA_INTEGER;if(i===mo||i===go||i===vo||i===xo)if(o===pe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===mo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===go)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===vo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===xo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===mo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===go)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===vo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===xo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Za||i===Ja||i===Ka||i===ja)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Za)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Ja)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ka)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===ja)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Qa||i===tl||i===el)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Qa||i===tl)return o===pe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===el)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===nl||i===il||i===sl||i===rl||i===ol||i===al||i===ll||i===cl||i===hl||i===ul||i===fl||i===dl||i===pl||i===ml)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===nl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===il)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===sl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===rl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===ol)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===al)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ll)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===cl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===hl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===ul)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===fl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===dl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===pl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ml)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===gl||i===vl||i===xl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===gl)return o===pe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===vl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===xl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===_l||i===yl||i===bl||i===Ml)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===_l)return r.COMPRESSED_RED_RGTC1_EXT;if(i===yl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===bl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ml)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===br?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var bx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Mx=`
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

}`,Th=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new lo(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Ae({vertexShader:bx,fragmentShader:Mx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new le(new Cs(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Eh=class extends Ui{constructor(t,e){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,u=null,h=null,f=null,d=null,g=null,x=typeof XRWebGLBinding<"u",m=new Th,p={},v=e.getContextAttributes(),_=null,y=null,T=[],E=[],C=new Jt,U=null,w=new je;w.viewport=new ve;let b=new je;b.viewport=new ve;let I=[w,b],D=new La,O=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let tt=T[K];return tt===void 0&&(tt=new vr,T[K]=tt),tt.getTargetRaySpace()},this.getControllerGrip=function(K){let tt=T[K];return tt===void 0&&(tt=new vr,T[K]=tt),tt.getGripSpace()},this.getHand=function(K){let tt=T[K];return tt===void 0&&(tt=new vr,T[K]=tt),tt.getHandSpace()};function $(K){let tt=E.indexOf(K.inputSource);if(tt===-1)return;let mt=T[tt];mt!==void 0&&(mt.update(K.inputSource,K.frame,c||o),mt.dispatchEvent({type:K.type,data:K.inputSource}))}function q(){s.removeEventListener("select",$),s.removeEventListener("selectstart",$),s.removeEventListener("selectend",$),s.removeEventListener("squeeze",$),s.removeEventListener("squeezestart",$),s.removeEventListener("squeezeend",$),s.removeEventListener("end",q),s.removeEventListener("inputsourceschange",Q);for(let K=0;K<T.length;K++){let tt=E[K];tt!==null&&(E[K]=null,T[K].disconnect(tt))}O=null,G=null,m.reset();for(let K in p)delete p[K];t.setRenderTarget(_),d=null,f=null,h=null,s=null,y=null,ne.stop(),i.isPresenting=!1,t.setPixelRatio(U),t.setSize(C.width,C.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){a=K,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(s,e)),h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(_=t.getRenderTarget(),s.addEventListener("select",$),s.addEventListener("selectstart",$),s.addEventListener("selectend",$),s.addEventListener("squeeze",$),s.addEventListener("squeezestart",$),s.addEventListener("squeezeend",$),s.addEventListener("end",q),s.addEventListener("inputsourceschange",Q),v.xrCompatible!==!0&&await e.makeXRCompatible(),U=t.getPixelRatio(),t.getSize(C),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let mt=null,Lt=null,Rt=null;v.depth&&(Rt=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,mt=v.stencil?Mr:fr,Lt=v.stencil?br:An);let oe={colorFormat:e.RGBA8,depthFormat:Rt,scaleFactor:r};h=this.getBinding(),f=h.createProjectionLayer(oe),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),y=new Xe(f.textureWidth,f.textureHeight,{format:Gn,type:Hn,depthTexture:new fi(f.textureWidth,f.textureHeight,Lt,void 0,void 0,void 0,void 0,void 0,void 0,mt),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let mt={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,mt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new Xe(d.framebufferWidth,d.framebufferHeight,{format:Gn,type:Hn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),ne.setContext(s),ne.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Q(K){for(let tt=0;tt<K.removed.length;tt++){let mt=K.removed[tt],Lt=E.indexOf(mt);Lt>=0&&(E[Lt]=null,T[Lt].disconnect(mt))}for(let tt=0;tt<K.added.length;tt++){let mt=K.added[tt],Lt=E.indexOf(mt);if(Lt===-1){for(let oe=0;oe<T.length;oe++)if(oe>=E.length){E.push(mt),Lt=oe;break}else if(E[oe]===null){E[oe]=mt,Lt=oe;break}if(Lt===-1)break}let Rt=T[Lt];Rt&&Rt.connect(mt)}}let H=new N,ot=new N;function pt(K,tt,mt){H.setFromMatrixPosition(tt.matrixWorld),ot.setFromMatrixPosition(mt.matrixWorld);let Lt=H.distanceTo(ot),Rt=tt.projectionMatrix.elements,oe=mt.projectionMatrix.elements,$e=Rt[14]/(Rt[10]-1),L=Rt[14]/(Rt[10]+1),Ce=(Rt[9]+1)/Rt[5],Ht=(Rt[9]-1)/Rt[5],Nt=(Rt[8]-1)/Rt[0],bt=(oe[8]+1)/oe[0],Re=$e*Nt,Mt=$e*bt,$t=Lt/(-Nt+bt),Ge=$t*-Nt;if(tt.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(Ge),K.translateZ($t),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),Rt[10]===-1)K.projectionMatrix.copy(tt.projectionMatrix),K.projectionMatrixInverse.copy(tt.projectionMatrixInverse);else{let Oe=$e+$t,A=L+$t,M=Re-Ge,z=Mt+(Lt-Ge),J=Ce*L/A*Oe,et=Ht*L/A*Oe;K.projectionMatrix.makePerspective(M,z,J,et,Oe,A),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function wt(K,tt){tt===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(tt.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let tt=K.near,mt=K.far;m.texture!==null&&(m.depthNear>0&&(tt=m.depthNear),m.depthFar>0&&(mt=m.depthFar)),D.near=b.near=w.near=tt,D.far=b.far=w.far=mt,(O!==D.near||G!==D.far)&&(s.updateRenderState({depthNear:D.near,depthFar:D.far}),O=D.near,G=D.far),D.layers.mask=K.layers.mask|6,w.layers.mask=D.layers.mask&3,b.layers.mask=D.layers.mask&5;let Lt=K.parent,Rt=D.cameras;wt(D,Lt);for(let oe=0;oe<Rt.length;oe++)wt(Rt[oe],Lt);Rt.length===2?pt(D,w,b):D.projectionMatrix.copy(w.projectionMatrix),Yt(K,D,Lt)};function Yt(K,tt,mt){mt===null?K.matrix.copy(tt.matrixWorld):(K.matrix.copy(mt.matrixWorld),K.matrix.invert(),K.matrix.multiply(tt.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(tt.projectionMatrix),K.projectionMatrixInverse.copy(tt.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=ma*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(K){l=K,f!==null&&(f.fixedFoveation=K),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=K)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(D)},this.getCameraTexture=function(K){return p[K]};let Qt=null;function de(K,tt){if(u=tt.getViewerPose(c||o),g=tt,u!==null){let mt=u.views;d!==null&&(t.setRenderTargetFramebuffer(y,d.framebuffer),t.setRenderTarget(y));let Lt=!1;mt.length!==D.cameras.length&&(D.cameras.length=0,Lt=!0);for(let L=0;L<mt.length;L++){let Ce=mt[L],Ht=null;if(d!==null)Ht=d.getViewport(Ce);else{let bt=h.getViewSubImage(f,Ce);Ht=bt.viewport,L===0&&(t.setRenderTargetTextures(y,bt.colorTexture,bt.depthStencilTexture),t.setRenderTarget(y))}let Nt=I[L];Nt===void 0&&(Nt=new je,Nt.layers.enable(L),Nt.viewport=new ve,I[L]=Nt),Nt.matrix.fromArray(Ce.transform.matrix),Nt.matrix.decompose(Nt.position,Nt.quaternion,Nt.scale),Nt.projectionMatrix.fromArray(Ce.projectionMatrix),Nt.projectionMatrixInverse.copy(Nt.projectionMatrix).invert(),Nt.viewport.set(Ht.x,Ht.y,Ht.width,Ht.height),L===0&&(D.matrix.copy(Nt.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),Lt===!0&&D.cameras.push(Nt)}let Rt=s.enabledFeatures;if(Rt&&Rt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){h=i.getBinding();let L=h.getDepthInformation(mt[0]);L&&L.isValid&&L.texture&&m.init(L,s.renderState)}if(Rt&&Rt.includes("camera-access")&&x){t.state.unbindTexture(),h=i.getBinding();for(let L=0;L<mt.length;L++){let Ce=mt[L].camera;if(Ce){let Ht=p[Ce];Ht||(Ht=new lo,p[Ce]=Ht);let Nt=h.getCameraImage(Ce);Ht.sourceTexture=Nt}}}}for(let mt=0;mt<T.length;mt++){let Lt=E[mt],Rt=T[mt];Lt!==null&&Rt!==void 0&&Rt.update(Lt,tt,c||o)}Qt&&Qt(K,tt),tt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:tt}),g=null}let ne=new ld;ne.setAnimationLoop(de),this.setAnimationLoop=function(K){Qt=K},this.dispose=function(){}}},Fs=new kn,Sx=new ue;function wx(n,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,ch(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,v,_,y){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),h(m,p)):p.isMeshPhongMaterial?(r(m,p),u(m,p)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&d(m,p,y)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),x(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,v,_):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===qe&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===qe&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let v=t.get(p),_=v.envMap,y=v.envMapRotation;_&&(m.envMap.value=_,Fs.copy(y),Fs.x*=-1,Fs.y*=-1,Fs.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Fs.y*=-1,Fs.z*=-1),m.envMapRotation.value.setFromMatrix4(Sx.makeRotationFromEuler(Fs)),m.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,v,_){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*v,m.scale.value=_*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function u(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,v){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===qe&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function x(m,p){let v=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Tx(n,t,e,i){let s={},r={},o=[],a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,_){let y=_.program;i.uniformBlockBinding(v,y)}function c(v,_){let y=s[v.id];y===void 0&&(g(v),y=u(v),s[v.id]=y,v.addEventListener("dispose",m));let T=_.program;i.updateUBOMapping(v,T);let E=t.render.frame;r[v.id]!==E&&(f(v),r[v.id]=E)}function u(v){let _=h();v.__bindingPointIndex=_;let y=n.createBuffer(),T=v.__size,E=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,y),n.bufferData(n.UNIFORM_BUFFER,T,E),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,_,y),y}function h(){for(let v=0;v<a;v++)if(o.indexOf(v)===-1)return o.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(v){let _=s[v.id],y=v.uniforms,T=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,_);for(let E=0,C=y.length;E<C;E++){let U=Array.isArray(y[E])?y[E]:[y[E]];for(let w=0,b=U.length;w<b;w++){let I=U[w];if(d(I,E,w,T)===!0){let D=I.__offset,O=Array.isArray(I.value)?I.value:[I.value],G=0;for(let $=0;$<O.length;$++){let q=O[$],Q=x(q);typeof q=="number"||typeof q=="boolean"?(I.__data[0]=q,n.bufferSubData(n.UNIFORM_BUFFER,D+G,I.__data)):q.isMatrix3?(I.__data[0]=q.elements[0],I.__data[1]=q.elements[1],I.__data[2]=q.elements[2],I.__data[3]=0,I.__data[4]=q.elements[3],I.__data[5]=q.elements[4],I.__data[6]=q.elements[5],I.__data[7]=0,I.__data[8]=q.elements[6],I.__data[9]=q.elements[7],I.__data[10]=q.elements[8],I.__data[11]=0):(q.toArray(I.__data,G),G+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,D,I.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(v,_,y,T){let E=v.value,C=_+"_"+y;if(T[C]===void 0)return typeof E=="number"||typeof E=="boolean"?T[C]=E:T[C]=E.clone(),!0;{let U=T[C];if(typeof E=="number"||typeof E=="boolean"){if(U!==E)return T[C]=E,!0}else if(U.equals(E)===!1)return U.copy(E),!0}return!1}function g(v){let _=v.uniforms,y=0,T=16;for(let C=0,U=_.length;C<U;C++){let w=Array.isArray(_[C])?_[C]:[_[C]];for(let b=0,I=w.length;b<I;b++){let D=w[b],O=Array.isArray(D.value)?D.value:[D.value];for(let G=0,$=O.length;G<$;G++){let q=O[G],Q=x(q),H=y%T,ot=H%Q.boundary,pt=H+ot;y+=ot,pt!==0&&T-pt<Q.storage&&(y+=T-pt),D.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),D.__offset=y,y+=Q.storage}}}let E=y%T;return E>0&&(y+=T-E),v.__size=y,v.__cache={},this}function x(v){let _={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(_.boundary=4,_.storage=4):v.isVector2?(_.boundary=8,_.storage=8):v.isVector3||v.isColor?(_.boundary=16,_.storage=12):v.isVector4?(_.boundary=16,_.storage=16):v.isMatrix3?(_.boundary=48,_.storage=48):v.isMatrix4?(_.boundary=64,_.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),_}function m(v){let _=v.target;_.removeEventListener("dispose",m);let y=o.indexOf(_.__bindingPointIndex);o.splice(y,1),n.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function p(){for(let v in s)n.deleteBuffer(s[v]);o=[],s={},r={}}return{bind:l,update:c,dispose:p}}var Al=class{constructor(t={}){let{canvas:e=Uf(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=i.getContextAttributes().alpha}else d=o;let g=new Uint32Array(4),x=new Int32Array(4),m=null,p=null,v=[],_=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ii,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let y=this,T=!1;this._outputColorSpace=Tn;let E=0,C=0,U=null,w=-1,b=null,I=new ve,D=new ve,O=null,G=new Wt(0),$=0,q=e.width,Q=e.height,H=1,ot=null,pt=null,wt=new ve(0,0,q,Q),Yt=new ve(0,0,q,Q),Qt=!1,de=new oo,ne=!1,K=!1,tt=new ue,mt=new N,Lt=new ve,Rt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},oe=!1;function $e(){return U===null?H:1}let L=i;function Ce(S,k){return e.getContext(S,k)}try{let S={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"180"}`),e.addEventListener("webglcontextlost",ct,!1),e.addEventListener("webglcontextrestored",vt,!1),e.addEventListener("webglcontextcreationerror",nt,!1),L===null){let k="webgl2";if(L=Ce(k,S),L===null)throw Ce(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let Ht,Nt,bt,Re,Mt,$t,Ge,Oe,A,M,z,J,et,Z,Ct,at,St,Tt,st,dt,Ut,Et,ut,Xt;function F(){Ht=new G0(L),Ht.init(),Et=new yx(L,Ht),Nt=new N0(L,Ht,t,Et),bt=new xx(L,Ht),Nt.reversedDepthBuffer&&f&&bt.buffers.depth.setReversed(!0),Re=new q0(L),Mt=new rx,$t=new _x(L,Ht,bt,Mt,Nt,Et,Re),Ge=new k0(y),Oe=new H0(y),A=new jp(L),ut=new U0(L,A),M=new W0(L,A,Re,ut),z=new $0(L,M,A,Re),st=new Y0(L,Nt,$t),at=new O0(Mt),J=new sx(y,Ge,Oe,Ht,Nt,ut,at),et=new wx(y,Mt),Z=new ax,Ct=new dx(Ht),Tt=new D0(y,Ge,Oe,bt,z,d,l),St=new gx(y,z,Nt),Xt=new Tx(L,Re,Nt,bt),dt=new F0(L,Ht,Re),Ut=new X0(L,Ht,Re),Re.programs=J.programs,y.capabilities=Nt,y.extensions=Ht,y.properties=Mt,y.renderLists=Z,y.shadowMap=St,y.state=bt,y.info=Re}F();let rt=new Eh(y,L);this.xr=rt,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let S=Ht.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=Ht.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(S){S!==void 0&&(H=S,this.setSize(q,Q,!1))},this.getSize=function(S){return S.set(q,Q)},this.setSize=function(S,k,W=!0){if(rt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}q=S,Q=k,e.width=Math.floor(S*H),e.height=Math.floor(k*H),W===!0&&(e.style.width=S+"px",e.style.height=k+"px"),this.setViewport(0,0,S,k)},this.getDrawingBufferSize=function(S){return S.set(q*H,Q*H).floor()},this.setDrawingBufferSize=function(S,k,W){q=S,Q=k,H=W,e.width=Math.floor(S*W),e.height=Math.floor(k*W),this.setViewport(0,0,S,k)},this.getCurrentViewport=function(S){return S.copy(I)},this.getViewport=function(S){return S.copy(wt)},this.setViewport=function(S,k,W,X){S.isVector4?wt.set(S.x,S.y,S.z,S.w):wt.set(S,k,W,X),bt.viewport(I.copy(wt).multiplyScalar(H).round())},this.getScissor=function(S){return S.copy(Yt)},this.setScissor=function(S,k,W,X){S.isVector4?Yt.set(S.x,S.y,S.z,S.w):Yt.set(S,k,W,X),bt.scissor(D.copy(Yt).multiplyScalar(H).round())},this.getScissorTest=function(){return Qt},this.setScissorTest=function(S){bt.setScissorTest(Qt=S)},this.setOpaqueSort=function(S){ot=S},this.setTransparentSort=function(S){pt=S},this.getClearColor=function(S){return S.copy(Tt.getClearColor())},this.setClearColor=function(){Tt.setClearColor(...arguments)},this.getClearAlpha=function(){return Tt.getClearAlpha()},this.setClearAlpha=function(){Tt.setClearAlpha(...arguments)},this.clear=function(S=!0,k=!0,W=!0){let X=0;if(S){let B=!1;if(U!==null){let it=U.texture.format;B=it===$a||it===Ya||it===qa}if(B){let it=U.texture.type,ft=it===Hn||it===An||it===yr||it===br||it===Ga||it===Wa,xt=Tt.getClearColor(),gt=Tt.getClearAlpha(),Dt=xt.r,Ot=xt.g,It=xt.b;ft?(g[0]=Dt,g[1]=Ot,g[2]=It,g[3]=gt,L.clearBufferuiv(L.COLOR,0,g)):(x[0]=Dt,x[1]=Ot,x[2]=It,x[3]=gt,L.clearBufferiv(L.COLOR,0,x))}else X|=L.COLOR_BUFFER_BIT}k&&(X|=L.DEPTH_BUFFER_BIT),W&&(X|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ct,!1),e.removeEventListener("webglcontextrestored",vt,!1),e.removeEventListener("webglcontextcreationerror",nt,!1),Tt.dispose(),Z.dispose(),Ct.dispose(),Mt.dispose(),Ge.dispose(),Oe.dispose(),z.dispose(),ut.dispose(),Xt.dispose(),J.dispose(),rt.dispose(),rt.removeEventListener("sessionstart",oi),rt.removeEventListener("sessionend",$h),ds.stop()};function ct(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),T=!0}function vt(){console.log("THREE.WebGLRenderer: Context Restored."),T=!1;let S=Re.autoReset,k=St.enabled,W=St.autoUpdate,X=St.needsUpdate,B=St.type;F(),Re.autoReset=S,St.enabled=k,St.autoUpdate=W,St.needsUpdate=X,St.type=B}function nt(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function j(S){let k=S.target;k.removeEventListener("dispose",j),yt(k)}function yt(S){zt(S),Mt.remove(S)}function zt(S){let k=Mt.get(S).programs;k!==void 0&&(k.forEach(function(W){J.releaseProgram(W)}),S.isShaderMaterial&&J.releaseShaderCache(S))}this.renderBufferDirect=function(S,k,W,X,B,it){k===null&&(k=Rt);let ft=B.isMesh&&B.matrixWorld.determinant()<0,xt=qd(S,k,W,X,B);bt.setMaterial(X,ft);let gt=W.index,Dt=1;if(X.wireframe===!0){if(gt=M.getWireframeAttribute(W),gt===void 0)return;Dt=2}let Ot=W.drawRange,It=W.attributes.position,te=Ot.start*Dt,ge=(Ot.start+Ot.count)*Dt;it!==null&&(te=Math.max(te,it.start*Dt),ge=Math.min(ge,(it.start+it.count)*Dt)),gt!==null?(te=Math.max(te,0),ge=Math.min(ge,gt.count)):It!=null&&(te=Math.max(te,0),ge=Math.min(ge,It.count));let Ue=ge-te;if(Ue<0||Ue===1/0)return;ut.setup(B,X,xt,W,gt);let Te,xe=dt;if(gt!==null&&(Te=A.get(gt),xe=Ut,xe.setIndex(Te)),B.isMesh)X.wireframe===!0?(bt.setLineWidth(X.wireframeLinewidth*$e()),xe.setMode(L.LINES)):xe.setMode(L.TRIANGLES);else if(B.isLine){let Pt=X.linewidth;Pt===void 0&&(Pt=1),bt.setLineWidth(Pt*$e()),B.isLineSegments?xe.setMode(L.LINES):B.isLineLoop?xe.setMode(L.LINE_LOOP):xe.setMode(L.LINE_STRIP)}else B.isPoints?xe.setMode(L.POINTS):B.isSprite&&xe.setMode(L.TRIANGLES);if(B.isBatchedMesh)if(B._multiDrawInstances!==null)pr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),xe.renderMultiDrawInstances(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount,B._multiDrawInstances);else if(Ht.get("WEBGL_multi_draw"))xe.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else{let Pt=B._multiDrawStarts,Pe=B._multiDrawCounts,he=B._multiDrawCount,bn=gt?A.get(gt).bytesPerElement:1,Xs=Mt.get(X).currentProgram.getUniforms();for(let Mn=0;Mn<he;Mn++)Xs.setValue(L,"_gl_DrawID",Mn),xe.render(Pt[Mn]/bn,Pe[Mn])}else if(B.isInstancedMesh)xe.renderInstances(te,Ue,B.count);else if(W.isInstancedBufferGeometry){let Pt=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Pe=Math.min(W.instanceCount,Pt);xe.renderInstances(te,Ue,Pe)}else xe.render(te,Ue)};function Se(S,k,W){S.transparent===!0&&S.side===xn&&S.forceSinglePass===!1?(S.side=qe,S.needsUpdate=!0,ko(S,k,W),S.side=Pi,S.needsUpdate=!0,ko(S,k,W),S.side=xn):ko(S,k,W)}this.compile=function(S,k,W=null){W===null&&(W=S),p=Ct.get(W),p.init(k),_.push(p),W.traverseVisible(function(B){B.isLight&&B.layers.test(k.layers)&&(p.pushLight(B),B.castShadow&&p.pushShadow(B))}),S!==W&&S.traverseVisible(function(B){B.isLight&&B.layers.test(k.layers)&&(p.pushLight(B),B.castShadow&&p.pushShadow(B))}),p.setupLights();let X=new Set;return S.traverse(function(B){if(!(B.isMesh||B.isPoints||B.isLine||B.isSprite))return;let it=B.material;if(it)if(Array.isArray(it))for(let ft=0;ft<it.length;ft++){let xt=it[ft];Se(xt,W,B),X.add(xt)}else Se(it,W,B),X.add(it)}),p=_.pop(),X},this.compileAsync=function(S,k,W=null){let X=this.compile(S,k,W);return new Promise(B=>{function it(){if(X.forEach(function(ft){Mt.get(ft).currentProgram.isReady()&&X.delete(ft)}),X.size===0){B(S);return}setTimeout(it,10)}Ht.get("KHR_parallel_shader_compile")!==null?it():setTimeout(it,10)})};let fe=null;function Mi(S){fe&&fe(S)}function oi(){ds.stop()}function $h(){ds.start()}let ds=new ld;ds.setAnimationLoop(Mi),typeof self<"u"&&ds.setContext(self),this.setAnimationLoop=function(S){fe=S,rt.setAnimationLoop(S),S===null?ds.stop():ds.start()},rt.addEventListener("sessionstart",oi),rt.addEventListener("sessionend",$h),this.render=function(S,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),rt.enabled===!0&&rt.isPresenting===!0&&(rt.cameraAutoUpdate===!0&&rt.updateCamera(k),k=rt.getCamera()),S.isScene===!0&&S.onBeforeRender(y,S,k,U),p=Ct.get(S,_.length),p.init(k),_.push(p),tt.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),de.setFromProjectionMatrix(tt,ei,k.reversedDepth),K=this.localClippingEnabled,ne=at.init(this.clippingPlanes,K),m=Z.get(S,v.length),m.init(),v.push(m),rt.enabled===!0&&rt.isPresenting===!0){let it=y.xr.getDepthSensingMesh();it!==null&&jl(it,k,-1/0,y.sortObjects)}jl(S,k,0,y.sortObjects),m.finish(),y.sortObjects===!0&&m.sort(ot,pt),oe=rt.enabled===!1||rt.isPresenting===!1||rt.hasDepthSensing()===!1,oe&&Tt.addToRenderList(m,S),this.info.render.frame++,ne===!0&&at.beginShadows();let W=p.state.shadowsArray;St.render(W,S,k),ne===!0&&at.endShadows(),this.info.autoReset===!0&&this.info.reset();let X=m.opaque,B=m.transmissive;if(p.setupLights(),k.isArrayCamera){let it=k.cameras;if(B.length>0)for(let ft=0,xt=it.length;ft<xt;ft++){let gt=it[ft];Jh(X,B,S,gt)}oe&&Tt.render(S);for(let ft=0,xt=it.length;ft<xt;ft++){let gt=it[ft];Zh(m,S,gt,gt.viewport)}}else B.length>0&&Jh(X,B,S,k),oe&&Tt.render(S),Zh(m,S,k);U!==null&&C===0&&($t.updateMultisampleRenderTarget(U),$t.updateRenderTargetMipmap(U)),S.isScene===!0&&S.onAfterRender(y,S,k),ut.resetDefaultState(),w=-1,b=null,_.pop(),_.length>0?(p=_[_.length-1],ne===!0&&at.setGlobalState(y.clippingPlanes,p.state.camera)):p=null,v.pop(),v.length>0?m=v[v.length-1]:m=null};function jl(S,k,W,X){if(S.visible===!1)return;if(S.layers.test(k.layers)){if(S.isGroup)W=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(k);else if(S.isLight)p.pushLight(S),S.castShadow&&p.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||de.intersectsSprite(S)){X&&Lt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(tt);let ft=z.update(S),xt=S.material;xt.visible&&m.push(S,ft,xt,W,Lt.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||de.intersectsObject(S))){let ft=z.update(S),xt=S.material;if(X&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Lt.copy(S.boundingSphere.center)):(ft.boundingSphere===null&&ft.computeBoundingSphere(),Lt.copy(ft.boundingSphere.center)),Lt.applyMatrix4(S.matrixWorld).applyMatrix4(tt)),Array.isArray(xt)){let gt=ft.groups;for(let Dt=0,Ot=gt.length;Dt<Ot;Dt++){let It=gt[Dt],te=xt[It.materialIndex];te&&te.visible&&m.push(S,ft,te,W,Lt.z,It)}}else xt.visible&&m.push(S,ft,xt,W,Lt.z,null)}}let it=S.children;for(let ft=0,xt=it.length;ft<xt;ft++)jl(it[ft],k,W,X)}function Zh(S,k,W,X){let B=S.opaque,it=S.transmissive,ft=S.transparent;p.setupLightsView(W),ne===!0&&at.setGlobalState(y.clippingPlanes,W),X&&bt.viewport(I.copy(X)),B.length>0&&Oo(B,k,W),it.length>0&&Oo(it,k,W),ft.length>0&&Oo(ft,k,W),bt.buffers.depth.setTest(!0),bt.buffers.depth.setMask(!0),bt.buffers.color.setMask(!0),bt.setPolygonOffset(!1)}function Jh(S,k,W,X){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[X.id]===void 0&&(p.state.transmissionRenderTarget[X.id]=new Xe(1,1,{generateMipmaps:!0,type:Ht.has("EXT_color_buffer_half_float")||Ht.has("EXT_color_buffer_float")?gi:Hn,minFilter:Vn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ae.workingColorSpace}));let it=p.state.transmissionRenderTarget[X.id],ft=X.viewport||I;it.setSize(ft.z*y.transmissionResolutionScale,ft.w*y.transmissionResolutionScale);let xt=y.getRenderTarget(),gt=y.getActiveCubeFace(),Dt=y.getActiveMipmapLevel();y.setRenderTarget(it),y.getClearColor(G),$=y.getClearAlpha(),$<1&&y.setClearColor(16777215,.5),y.clear(),oe&&Tt.render(W);let Ot=y.toneMapping;y.toneMapping=ii;let It=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),p.setupLightsView(X),ne===!0&&at.setGlobalState(y.clippingPlanes,X),Oo(S,W,X),$t.updateMultisampleRenderTarget(it),$t.updateRenderTargetMipmap(it),Ht.has("WEBGL_multisampled_render_to_texture")===!1){let te=!1;for(let ge=0,Ue=k.length;ge<Ue;ge++){let Te=k[ge],xe=Te.object,Pt=Te.geometry,Pe=Te.material,he=Te.group;if(Pe.side===xn&&xe.layers.test(X.layers)){let bn=Pe.side;Pe.side=qe,Pe.needsUpdate=!0,Kh(xe,W,X,Pt,Pe,he),Pe.side=bn,Pe.needsUpdate=!0,te=!0}}te===!0&&($t.updateMultisampleRenderTarget(it),$t.updateRenderTargetMipmap(it))}y.setRenderTarget(xt,gt,Dt),y.setClearColor(G,$),It!==void 0&&(X.viewport=It),y.toneMapping=Ot}function Oo(S,k,W){let X=k.isScene===!0?k.overrideMaterial:null;for(let B=0,it=S.length;B<it;B++){let ft=S[B],xt=ft.object,gt=ft.geometry,Dt=ft.group,Ot=ft.material;Ot.allowOverride===!0&&X!==null&&(Ot=X),xt.layers.test(W.layers)&&Kh(xt,k,W,gt,Ot,Dt)}}function Kh(S,k,W,X,B,it){S.onBeforeRender(y,k,W,X,B,it),S.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),B.onBeforeRender(y,k,W,X,S,it),B.transparent===!0&&B.side===xn&&B.forceSinglePass===!1?(B.side=qe,B.needsUpdate=!0,y.renderBufferDirect(W,k,X,B,S,it),B.side=Pi,B.needsUpdate=!0,y.renderBufferDirect(W,k,X,B,S,it),B.side=xn):y.renderBufferDirect(W,k,X,B,S,it),S.onAfterRender(y,k,W,X,B,it)}function ko(S,k,W){k.isScene!==!0&&(k=Rt);let X=Mt.get(S),B=p.state.lights,it=p.state.shadowsArray,ft=B.state.version,xt=J.getParameters(S,B.state,it,k,W),gt=J.getProgramCacheKey(xt),Dt=X.programs;X.environment=S.isMeshStandardMaterial?k.environment:null,X.fog=k.fog,X.envMap=(S.isMeshStandardMaterial?Oe:Ge).get(S.envMap||X.environment),X.envMapRotation=X.environment!==null&&S.envMap===null?k.environmentRotation:S.envMapRotation,Dt===void 0&&(S.addEventListener("dispose",j),Dt=new Map,X.programs=Dt);let Ot=Dt.get(gt);if(Ot!==void 0){if(X.currentProgram===Ot&&X.lightsStateVersion===ft)return Qh(S,xt),Ot}else xt.uniforms=J.getUniforms(S),S.onBeforeCompile(xt,y),Ot=J.acquireProgram(xt,gt),Dt.set(gt,Ot),X.uniforms=xt.uniforms;let It=X.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(It.clippingPlanes=at.uniform),Qh(S,xt),X.needsLights=$d(S),X.lightsStateVersion=ft,X.needsLights&&(It.ambientLightColor.value=B.state.ambient,It.lightProbe.value=B.state.probe,It.directionalLights.value=B.state.directional,It.directionalLightShadows.value=B.state.directionalShadow,It.spotLights.value=B.state.spot,It.spotLightShadows.value=B.state.spotShadow,It.rectAreaLights.value=B.state.rectArea,It.ltc_1.value=B.state.rectAreaLTC1,It.ltc_2.value=B.state.rectAreaLTC2,It.pointLights.value=B.state.point,It.pointLightShadows.value=B.state.pointShadow,It.hemisphereLights.value=B.state.hemi,It.directionalShadowMap.value=B.state.directionalShadowMap,It.directionalShadowMatrix.value=B.state.directionalShadowMatrix,It.spotShadowMap.value=B.state.spotShadowMap,It.spotLightMatrix.value=B.state.spotLightMatrix,It.spotLightMap.value=B.state.spotLightMap,It.pointShadowMap.value=B.state.pointShadowMap,It.pointShadowMatrix.value=B.state.pointShadowMatrix),X.currentProgram=Ot,X.uniformsList=null,Ot}function jh(S){if(S.uniformsList===null){let k=S.currentProgram.getUniforms();S.uniformsList=Er.seqWithValue(k.seq,S.uniforms)}return S.uniformsList}function Qh(S,k){let W=Mt.get(S);W.outputColorSpace=k.outputColorSpace,W.batching=k.batching,W.batchingColor=k.batchingColor,W.instancing=k.instancing,W.instancingColor=k.instancingColor,W.instancingMorph=k.instancingMorph,W.skinning=k.skinning,W.morphTargets=k.morphTargets,W.morphNormals=k.morphNormals,W.morphColors=k.morphColors,W.morphTargetsCount=k.morphTargetsCount,W.numClippingPlanes=k.numClippingPlanes,W.numIntersection=k.numClipIntersection,W.vertexAlphas=k.vertexAlphas,W.vertexTangents=k.vertexTangents,W.toneMapping=k.toneMapping}function qd(S,k,W,X,B){k.isScene!==!0&&(k=Rt),$t.resetTextureUnits();let it=k.fog,ft=X.isMeshStandardMaterial?k.environment:null,xt=U===null?y.outputColorSpace:U.isXRRenderTarget===!0?U.texture.colorSpace:Di,gt=(X.isMeshStandardMaterial?Oe:Ge).get(X.envMap||ft),Dt=X.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Ot=!!W.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),It=!!W.morphAttributes.position,te=!!W.morphAttributes.normal,ge=!!W.morphAttributes.color,Ue=ii;X.toneMapped&&(U===null||U.isXRRenderTarget===!0)&&(Ue=y.toneMapping);let Te=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,xe=Te!==void 0?Te.length:0,Pt=Mt.get(X),Pe=p.state.lights;if(ne===!0&&(K===!0||S!==b)){let nn=S===b&&X.id===w;at.setState(X,S,nn)}let he=!1;X.version===Pt.__version?(Pt.needsLights&&Pt.lightsStateVersion!==Pe.state.version||Pt.outputColorSpace!==xt||B.isBatchedMesh&&Pt.batching===!1||!B.isBatchedMesh&&Pt.batching===!0||B.isBatchedMesh&&Pt.batchingColor===!0&&B.colorTexture===null||B.isBatchedMesh&&Pt.batchingColor===!1&&B.colorTexture!==null||B.isInstancedMesh&&Pt.instancing===!1||!B.isInstancedMesh&&Pt.instancing===!0||B.isSkinnedMesh&&Pt.skinning===!1||!B.isSkinnedMesh&&Pt.skinning===!0||B.isInstancedMesh&&Pt.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Pt.instancingColor===!1&&B.instanceColor!==null||B.isInstancedMesh&&Pt.instancingMorph===!0&&B.morphTexture===null||B.isInstancedMesh&&Pt.instancingMorph===!1&&B.morphTexture!==null||Pt.envMap!==gt||X.fog===!0&&Pt.fog!==it||Pt.numClippingPlanes!==void 0&&(Pt.numClippingPlanes!==at.numPlanes||Pt.numIntersection!==at.numIntersection)||Pt.vertexAlphas!==Dt||Pt.vertexTangents!==Ot||Pt.morphTargets!==It||Pt.morphNormals!==te||Pt.morphColors!==ge||Pt.toneMapping!==Ue||Pt.morphTargetsCount!==xe)&&(he=!0):(he=!0,Pt.__version=X.version);let bn=Pt.currentProgram;he===!0&&(bn=ko(X,k,B));let Xs=!1,Mn=!1,Lr=!1,Le=bn.getUniforms(),Pn=Pt.uniforms;if(bt.useProgram(bn.program)&&(Xs=!0,Mn=!0,Lr=!0),X.id!==w&&(w=X.id,Mn=!0),Xs||b!==S){bt.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),Le.setValue(L,"projectionMatrix",S.projectionMatrix),Le.setValue(L,"viewMatrix",S.matrixWorldInverse);let cn=Le.map.cameraPosition;cn!==void 0&&cn.setValue(L,mt.setFromMatrixPosition(S.matrixWorld)),Nt.logarithmicDepthBuffer&&Le.setValue(L,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&Le.setValue(L,"isOrthographic",S.isOrthographicCamera===!0),b!==S&&(b=S,Mn=!0,Lr=!0)}if(B.isSkinnedMesh){Le.setOptional(L,B,"bindMatrix"),Le.setOptional(L,B,"bindMatrixInverse");let nn=B.skeleton;nn&&(nn.boneTexture===null&&nn.computeBoneTexture(),Le.setValue(L,"boneTexture",nn.boneTexture,$t))}B.isBatchedMesh&&(Le.setOptional(L,B,"batchingTexture"),Le.setValue(L,"batchingTexture",B._matricesTexture,$t),Le.setOptional(L,B,"batchingIdTexture"),Le.setValue(L,"batchingIdTexture",B._indirectTexture,$t),Le.setOptional(L,B,"batchingColorTexture"),B._colorsTexture!==null&&Le.setValue(L,"batchingColorTexture",B._colorsTexture,$t));let Ln=W.morphAttributes;if((Ln.position!==void 0||Ln.normal!==void 0||Ln.color!==void 0)&&st.update(B,W,bn),(Mn||Pt.receiveShadow!==B.receiveShadow)&&(Pt.receiveShadow=B.receiveShadow,Le.setValue(L,"receiveShadow",B.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&(Pn.envMap.value=gt,Pn.flipEnvMap.value=gt.isCubeTexture&&gt.isRenderTargetTexture===!1?-1:1),X.isMeshStandardMaterial&&X.envMap===null&&k.environment!==null&&(Pn.envMapIntensity.value=k.environmentIntensity),Mn&&(Le.setValue(L,"toneMappingExposure",y.toneMappingExposure),Pt.needsLights&&Yd(Pn,Lr),it&&X.fog===!0&&et.refreshFogUniforms(Pn,it),et.refreshMaterialUniforms(Pn,X,H,Q,p.state.transmissionRenderTarget[S.id]),Er.upload(L,jh(Pt),Pn,$t)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(Er.upload(L,jh(Pt),Pn,$t),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&Le.setValue(L,"center",B.center),Le.setValue(L,"modelViewMatrix",B.modelViewMatrix),Le.setValue(L,"normalMatrix",B.normalMatrix),Le.setValue(L,"modelMatrix",B.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){let nn=X.uniformsGroups;for(let cn=0,Ql=nn.length;cn<Ql;cn++){let ps=nn[cn];Xt.update(ps,bn),Xt.bind(ps,bn)}}return bn}function Yd(S,k){S.ambientLightColor.needsUpdate=k,S.lightProbe.needsUpdate=k,S.directionalLights.needsUpdate=k,S.directionalLightShadows.needsUpdate=k,S.pointLights.needsUpdate=k,S.pointLightShadows.needsUpdate=k,S.spotLights.needsUpdate=k,S.spotLightShadows.needsUpdate=k,S.rectAreaLights.needsUpdate=k,S.hemisphereLights.needsUpdate=k}function $d(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return U},this.setRenderTargetTextures=function(S,k,W){let X=Mt.get(S);X.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),Mt.get(S.texture).__webglTexture=k,Mt.get(S.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:W,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,k){let W=Mt.get(S);W.__webglFramebuffer=k,W.__useDefaultFramebuffer=k===void 0};let Zd=L.createFramebuffer();this.setRenderTarget=function(S,k=0,W=0){U=S,E=k,C=W;let X=!0,B=null,it=!1,ft=!1;if(S){let gt=Mt.get(S);if(gt.__useDefaultFramebuffer!==void 0)bt.bindFramebuffer(L.FRAMEBUFFER,null),X=!1;else if(gt.__webglFramebuffer===void 0)$t.setupRenderTarget(S);else if(gt.__hasExternalTextures)$t.rebindTextures(S,Mt.get(S.texture).__webglTexture,Mt.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let It=S.depthTexture;if(gt.__boundDepthTexture!==It){if(It!==null&&Mt.has(It)&&(S.width!==It.image.width||S.height!==It.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");$t.setupDepthRenderbuffer(S)}}let Dt=S.texture;(Dt.isData3DTexture||Dt.isDataArrayTexture||Dt.isCompressedArrayTexture)&&(ft=!0);let Ot=Mt.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Ot[k])?B=Ot[k][W]:B=Ot[k],it=!0):S.samples>0&&$t.useMultisampledRTT(S)===!1?B=Mt.get(S).__webglMultisampledFramebuffer:Array.isArray(Ot)?B=Ot[W]:B=Ot,I.copy(S.viewport),D.copy(S.scissor),O=S.scissorTest}else I.copy(wt).multiplyScalar(H).floor(),D.copy(Yt).multiplyScalar(H).floor(),O=Qt;if(W!==0&&(B=Zd),bt.bindFramebuffer(L.FRAMEBUFFER,B)&&X&&bt.drawBuffers(S,B),bt.viewport(I),bt.scissor(D),bt.setScissorTest(O),it){let gt=Mt.get(S.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+k,gt.__webglTexture,W)}else if(ft){let gt=k;for(let Dt=0;Dt<S.textures.length;Dt++){let Ot=Mt.get(S.textures[Dt]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+Dt,Ot.__webglTexture,W,gt)}}else if(S!==null&&W!==0){let gt=Mt.get(S.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,gt.__webglTexture,W)}w=-1},this.readRenderTargetPixels=function(S,k,W,X,B,it,ft,xt=0){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let gt=Mt.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ft!==void 0&&(gt=gt[ft]),gt){bt.bindFramebuffer(L.FRAMEBUFFER,gt);try{let Dt=S.textures[xt],Ot=Dt.format,It=Dt.type;if(!Nt.textureFormatReadable(Ot)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Nt.textureTypeReadable(It)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=S.width-X&&W>=0&&W<=S.height-B&&(S.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+xt),L.readPixels(k,W,X,B,Et.convert(Ot),Et.convert(It),it))}finally{let Dt=U!==null?Mt.get(U).__webglFramebuffer:null;bt.bindFramebuffer(L.FRAMEBUFFER,Dt)}}},this.readRenderTargetPixelsAsync=async function(S,k,W,X,B,it,ft,xt=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let gt=Mt.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ft!==void 0&&(gt=gt[ft]),gt)if(k>=0&&k<=S.width-X&&W>=0&&W<=S.height-B){bt.bindFramebuffer(L.FRAMEBUFFER,gt);let Dt=S.textures[xt],Ot=Dt.format,It=Dt.type;if(!Nt.textureFormatReadable(Ot))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Nt.textureTypeReadable(It))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let te=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,te),L.bufferData(L.PIXEL_PACK_BUFFER,it.byteLength,L.STREAM_READ),S.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+xt),L.readPixels(k,W,X,B,Et.convert(Ot),Et.convert(It),0);let ge=U!==null?Mt.get(U).__webglFramebuffer:null;bt.bindFramebuffer(L.FRAMEBUFFER,ge);let Ue=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await Ff(L,Ue,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,te),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,it),L.deleteBuffer(te),L.deleteSync(Ue),it}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,k=null,W=0){let X=Math.pow(2,-W),B=Math.floor(S.image.width*X),it=Math.floor(S.image.height*X),ft=k!==null?k.x:0,xt=k!==null?k.y:0;$t.setTexture2D(S,0),L.copyTexSubImage2D(L.TEXTURE_2D,W,0,0,ft,xt,B,it),bt.unbindTexture()};let Jd=L.createFramebuffer(),Kd=L.createFramebuffer();this.copyTextureToTexture=function(S,k,W=null,X=null,B=0,it=null){it===null&&(B!==0?(pr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),it=B,B=0):it=0);let ft,xt,gt,Dt,Ot,It,te,ge,Ue,Te=S.isCompressedTexture?S.mipmaps[it]:S.image;if(W!==null)ft=W.max.x-W.min.x,xt=W.max.y-W.min.y,gt=W.isBox3?W.max.z-W.min.z:1,Dt=W.min.x,Ot=W.min.y,It=W.isBox3?W.min.z:0;else{let Ln=Math.pow(2,-B);ft=Math.floor(Te.width*Ln),xt=Math.floor(Te.height*Ln),S.isDataArrayTexture?gt=Te.depth:S.isData3DTexture?gt=Math.floor(Te.depth*Ln):gt=1,Dt=0,Ot=0,It=0}X!==null?(te=X.x,ge=X.y,Ue=X.z):(te=0,ge=0,Ue=0);let xe=Et.convert(k.format),Pt=Et.convert(k.type),Pe;k.isData3DTexture?($t.setTexture3D(k,0),Pe=L.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?($t.setTexture2DArray(k,0),Pe=L.TEXTURE_2D_ARRAY):($t.setTexture2D(k,0),Pe=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,k.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,k.unpackAlignment);let he=L.getParameter(L.UNPACK_ROW_LENGTH),bn=L.getParameter(L.UNPACK_IMAGE_HEIGHT),Xs=L.getParameter(L.UNPACK_SKIP_PIXELS),Mn=L.getParameter(L.UNPACK_SKIP_ROWS),Lr=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,Te.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,Te.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Dt),L.pixelStorei(L.UNPACK_SKIP_ROWS,Ot),L.pixelStorei(L.UNPACK_SKIP_IMAGES,It);let Le=S.isDataArrayTexture||S.isData3DTexture,Pn=k.isDataArrayTexture||k.isData3DTexture;if(S.isDepthTexture){let Ln=Mt.get(S),nn=Mt.get(k),cn=Mt.get(Ln.__renderTarget),Ql=Mt.get(nn.__renderTarget);bt.bindFramebuffer(L.READ_FRAMEBUFFER,cn.__webglFramebuffer),bt.bindFramebuffer(L.DRAW_FRAMEBUFFER,Ql.__webglFramebuffer);for(let ps=0;ps<gt;ps++)Le&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Mt.get(S).__webglTexture,B,It+ps),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Mt.get(k).__webglTexture,it,Ue+ps)),L.blitFramebuffer(Dt,Ot,ft,xt,te,ge,ft,xt,L.DEPTH_BUFFER_BIT,L.NEAREST);bt.bindFramebuffer(L.READ_FRAMEBUFFER,null),bt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(B!==0||S.isRenderTargetTexture||Mt.has(S)){let Ln=Mt.get(S),nn=Mt.get(k);bt.bindFramebuffer(L.READ_FRAMEBUFFER,Jd),bt.bindFramebuffer(L.DRAW_FRAMEBUFFER,Kd);for(let cn=0;cn<gt;cn++)Le?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Ln.__webglTexture,B,It+cn):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Ln.__webglTexture,B),Pn?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,nn.__webglTexture,it,Ue+cn):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,nn.__webglTexture,it),B!==0?L.blitFramebuffer(Dt,Ot,ft,xt,te,ge,ft,xt,L.COLOR_BUFFER_BIT,L.NEAREST):Pn?L.copyTexSubImage3D(Pe,it,te,ge,Ue+cn,Dt,Ot,ft,xt):L.copyTexSubImage2D(Pe,it,te,ge,Dt,Ot,ft,xt);bt.bindFramebuffer(L.READ_FRAMEBUFFER,null),bt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else Pn?S.isDataTexture||S.isData3DTexture?L.texSubImage3D(Pe,it,te,ge,Ue,ft,xt,gt,xe,Pt,Te.data):k.isCompressedArrayTexture?L.compressedTexSubImage3D(Pe,it,te,ge,Ue,ft,xt,gt,xe,Te.data):L.texSubImage3D(Pe,it,te,ge,Ue,ft,xt,gt,xe,Pt,Te):S.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,it,te,ge,ft,xt,xe,Pt,Te.data):S.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,it,te,ge,Te.width,Te.height,xe,Te.data):L.texSubImage2D(L.TEXTURE_2D,it,te,ge,ft,xt,xe,Pt,Te);L.pixelStorei(L.UNPACK_ROW_LENGTH,he),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,bn),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Xs),L.pixelStorei(L.UNPACK_SKIP_ROWS,Mn),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Lr),it===0&&k.generateMipmaps&&L.generateMipmap(Pe),bt.unbindTexture()},this.initRenderTarget=function(S){Mt.get(S).__webglFramebuffer===void 0&&$t.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?$t.setTextureCube(S,0):S.isData3DTexture?$t.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?$t.setTexture2DArray(S,0):$t.setTexture2D(S,0),bt.unbindTexture()},this.resetState=function(){E=0,C=0,U=null,bt.reset(),ut.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ei}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ae._getDrawingBufferColorSpace(t),e.unpackColorSpace=ae._getUnpackColorSpace()}};var dd=new tn;dd.setAttribute("position",new re(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));var Ex="varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}",xi=class{constructor(t,e,i){this.m=new Ae(Object.assign({vertexShader:Ex,fragmentShader:t,uniforms:e,depthTest:!1,depthWrite:!1},i||{})),this.q=new le(dd,this.m),this.q.frustumCulled=!1,this.s=new ni,this.s.add(this.q),this.c=new As}draw(t,e){t.setRenderTarget(e||null),t.render(this.s,this.c)}};function pd(n=32){let t=(l=>()=>(l=Math.imul(l^l>>>15,2246822519)+1|0,(l>>>0)/4294967296))(7),e=l=>Array.from({length:l*l*l},()=>[t(),t(),t()]),i=[4,8,16].map(l=>[l,e(l)]),s=(l,c,u,[h,f])=>{l*=h,c*=h,u*=h;let d=Math.floor(l),g=Math.floor(c),x=Math.floor(u),m=9;for(let p=-1;p<2;p++)for(let v=-1;v<2;v++)for(let _=-1;_<2;_++){let y=f[((x+_+h)%h*h+(g+v+h)%h)*h+(d+p+h)%h],T=(d+p+y[0]-l)**2+(g+v+y[1]-c)**2+(x+_+y[2]-u)**2;T<m&&(m=T)}return 1-Math.min(1,Math.sqrt(m))},r=new Uint8Array(n*n*n*2),o=0;for(let l=0;l<n;l++)for(let c=0;c<n;c++)for(let u=0;u<n;u++){let h=s(u/n,c/n,l/n,i[0]),f=s(u/n,c/n,l/n,i[1]),d=n>=32?s(u/n,c/n,l/n,i[2]):f;r[o++]=255*Math.min(1,h*.62+f*.38),r[o++]=255*Math.min(1,f*.55+d*.45)}let a=new gr(r,n,n,n);return a.format=po,a.type=Hn,a.minFilter=a.magFilter=Ne,a.wrapS=a.wrapT=a.wrapR=ur,a.unpackAlignment=1,a.needsUpdate=!0,a}var Ax=`attribute vec3 ip;attribute vec4 iq;attribute vec4 ic;attribute vec4 iv;varying vec2 vU;varying vec4 vC;varying vec2 vK;
void main(){vec4 v=viewMatrix*vec4(ip,1.);vec2 p=position.xy;vU=p;vC=ic;vK=vec2(iq.z,iq.w);vec3 d=mat3(viewMatrix)*iv.xyz;float s=iq.x;
 if(iq.z>.5&&iq.z<1.5){float l=length(d.xy);vec2 a=l>1e-4?d.xy/l:vec2(0.,1.);v.xy+=(a*p.y*(s+l*iv.w)+vec2(-a.y,a.x)*p.x*s);}
 else{float c=cos(iq.y),q=sin(iq.y);p=vec2(p.x*(iq.z>3.5?iv.w:1.),p.y);v.xy+=mat2(c,q,-q,c)*p*s;}
 v.z+=.25;gl_Position=projectionMatrix*v;}`,Cx=`varying vec2 vU;varying vec4 vC;varying vec2 vK;uniform sampler2D uSm;
void main(){float r=length(vU),a=0.;float k=vK.x;vec3 c=vC.rgb;
 if(k<.5)a=smoothstep(1.,.0,r);// \u3084\u308F\u3089\u304B\u3044 \u4E38
 else if(k<1.5){a=pow(max(1.-abs(vU.x),0.),1.6)*smoothstep(1.,.2,abs(vU.y));c*=1.+1.5*smoothstep(.5,0.,abs(vU.x));}// \u706B\u82B1\u306E \u3059\u3058
 else if(k<2.5){vec2 q=abs(vU);a=smoothstep(.30,.24,pow(q.x,.62)*pow(q.y,.62)+max(q.x,q.y)*.20-.0);a=max(a,smoothstep(.5,0.,r)*.8);}// \u304D\u3089\u3081\u304D
 else if(k<3.5)a=smoothstep(1.,.93,r)*smoothstep(.70,.80,r);// \u8F2A
 else if(k<4.5)a=step(max(abs(vU.x),abs(vU.y)),.8);// \u7D19\u3075\u3076\u304D
 else if(k<5.5){a=smoothstep(1.,.9,length(vU*vec2(1.6,1.)+vec2(0.,0.)));c*=.8+.3*vU.x;}// \u82B1\u3073\u3089
 else{vec4 s=texture2D(uSm,(vU*.5+.5)*.5+vec2(floor(mod(vK.y,2.)),floor(vK.y/2.))*.5);a=s.r;c*=mix(.55,1.15,s.g);}// \u3051\u3080\u308A
 a*=vC.a;if(a<.004)discard;float ad=k<2.5&&k>.5||(k<.5&&vK.y>.5)?0.:1.;gl_FragColor=vec4(c*a,a*ad);}`,Rl=class{constructor(t=1400){this.max=t,this.L=[];let e=new ss;e.setAttribute("position",new re(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),e.setIndex([0,1,2,0,2,3]);let i=(s,r)=>{let o=new zn(new Float32Array(t*r),r);return o.setUsage(Sr),e.setAttribute(s,o),o.array};this.p=i("ip",3),this.q=i("iq",4),this.c=i("ic",4),this.v=i("iv",4),this.g=e,this.m=new Ae({vertexShader:Ax,fragmentShader:Cx,uniforms:{uSm:{value:Rx()}},transparent:!0,depthWrite:!1,blending:rs,blendSrc:mi,blendDst:ts,blendEquation:hi}),this.mesh=new le(e,this.m),this.mesh.frustumCulled=!1,this.mesh.renderOrder=20}add(t){this.L.length>=this.max&&this.L.shift(),t.t=0,t.r=t.r??Math.random()*6.3,t.kk=t.kk??Math.random()*4|0,this.L.push(t)}update(t){let e=this.L,i=0;for(let c=0;c<e.length;c++){let u=e[c];if(u.t+=t,u.t<0){e[i++]=u;continue}if(u.t>=u.l)continue;let h=Math.exp(-(u.dr||0)*t);u.vx*=h,u.vy=u.vy*h-(u.g||0)*t,u.vz*=h,u.sw&&(u.vx+=Math.sin(u.t*u.sw+u.r)*t*1.2),u.x+=u.vx*t,u.y+=u.vy*t,u.z+=u.vz*t,u.y<.02&&u.b!=null&&(u.y=.02,u.vy=Math.abs(u.vy)*u.b,u.vx*=.6,u.vz*=.6),u.r+=(u.w||0)*t,e[i++]=u}e.length=i;let s=0,{p:r,q:o,c:a,v:l}=this;for(let c of e){if(c.t<0)continue;let u=c.t/c.l,h=s*4;r[s*3]=c.x,r[s*3+1]=c.y,r[s*3+2]=c.z,o[h]=c.s+((c.s1??c.s)-c.s)*(1-(1-u)*(1-u)),o[h+1]=c.r,o[h+2]=c.k||0,o[h+3]=c.k===6?c.kk:c.add?1:0;let f=(c.a??1)*Math.min(1,c.t/(c.fi||.001))*(c.f===0?1:Math.min(1,(1-u)*(c.fo||1.6)));a[h]=c.c[0],a[h+1]=c.c[1],a[h+2]=c.c[2],a[h+3]=f,l[h]=c.vx,l[h+1]=c.vy,l[h+2]=c.vz,l[h+3]=c.k===1?c.st||.03:c.k>=4?Math.max(.12,Math.abs(Math.cos(c.t*(c.fl||7)+c.kk))):0,s++}this.g.instanceCount=s;for(let c of["ip","iq","ic","iv"])this.g.attributes[c].needsUpdate=!0}};function Rx(){let t=new Uint8Array(262144),e=(r=>()=>(r=Math.imul(r^r>>>15,2246822519)+3|0,(r>>>0)/4294967296))(5),i=256/2;for(let r=0;r<4;r++){let o=Array.from({length:26},()=>{let a=e()*6.3,l=Math.sqrt(e())*.52;return[Math.cos(a)*l,Math.sin(a)*l,.16+e()*.24]});for(let a=0;a<i;a++)for(let l=0;l<i;l++){let c=l/i*2-1,u=a/i*2-1,h=0,f=0;for(let[g,x,m]of o){let p=c-g,v=u-x,_=1-(p*p+v*v)/(m*m);if(_>0){let y=Math.min(1,_*1.6);_>f*1&&(f=Math.max(f,Math.sqrt(_)*(.55+.45*(v*.7-p*.5)/m*1+.25))),h=1-(1-h)*(1-y*.75)}}let d=((r>>1)*i+a)*256+(r&1)*i+l;t[d*4]=255*Math.min(1,h),t[d*4+1]=255*Math.max(0,Math.min(1,f)),t[d*4+3]=255}}let s=new Fi(t,256,256);return s.minFilter=s.magFilter=Ne,s.needsUpdate=!0,s}var os=22;function Ix(){let n=new fi(1,1,An);return n.compareFunction=Ls,n.needsUpdate=!0,n}var kt={uSun:{value:new N(-.4,.8,.35).normalize()},uSunC:{value:new Wt(1.05,1,.93)},uShC:{value:new Wt(.62,.6,.8)},uRimC:{value:new Wt(1,.95,.85)},uFire:{value:null},uFireOn:{value:0},uSh:{value:Ix()},uShM:{value:new ue},uShOn:{value:0},uPx:{value:1/720},uZb:{value:0},uT:{value:0}},Mo=`uniform highp sampler2DShadow uSh;uniform mat4 uShM;uniform float uShOn;
float sunSh(vec3 w,float b){if(uShOn<.5)return 1.;vec4 p=uShM*vec4(w,1.);p.xyz=p.xyz*.5+.5;if(any(lessThan(p.xy,vec2(0.)))||any(greaterThan(p.xy,vec2(1.))))return 1.;p.z-=b;vec2 px=1./vec2(textureSize(uSh,0));float s=0.;for(int i=0;i<4;i++){vec2 o=(vec2(i&1,i>>1)-.5)*2.2;s+=texture(uSh,vec3(p.xy+o*px,p.z));}return s*.25;}`,Rr=`uniform sampler2D uFire;uniform float uFireOn;
vec3 fireAt(vec3 w){if(uFireOn<.5)return vec3(0.);vec2 u=(w.xz+vec2(9.5,8.5))/vec2(19.,17.);vec3 q=texture2D(uFire,u).rgb;return q*q*6.*exp(-max(w.y-.2,0.)*.9);}`,Il=`attribute vec4 si,sw;
#ifdef STAT
mat4 skm(){return mat4(1.);}
#else
uniform mat4 uB[${os}];mat4 skm(){return uB[int(si.x)]*sw.x+uB[int(si.y)]*sw.y+uB[int(si.z)]*sw.z+uB[int(si.w)]*sw.w;}
#endif
`,Ch=`uniform float uZb;vec4 zb(vec4 c,vec3 w){if(uZb>0.){vec4 q=projectionMatrix*viewMatrix*vec4(w+normalize(cameraPosition-w)*uZb,1.);c.z=q.z/q.w*c.w;}return c;}
`,md=`${Il}${Ch}attribute vec4 cl;attribute vec4 xx;varying vec3 vN,vW,vC,vO;varying vec4 vX;varying vec3 vV;
void main(){mat4 m=skm();vec4 p=m*vec4(position,1.);vN=normalize(mat3(m)*normal);vec4 w=modelMatrix*p;vN=normalize(mat3(modelMatrix)*vN);vW=w.xyz;vC=cl.rgb;vX=vec4(xx.x,xx.y,(xx.z-128.)/127.,xx.w/255.);vO=position;vV=cameraPosition-w.xyz;gl_Position=zb(projectionMatrix*viewMatrix*w,w.xyz);}`,gd=`precision highp float;varying vec3 vN,vW,vC,vO;varying vec4 vX;varying vec3 vV;uniform vec3 uSun,uSunC,uShC,uRimC;uniform float uT,uFlash,uGhost;uniform vec3 uFlashC;uniform vec3 uHead,uUp;layout(location=1) out highp vec4 oV;
${Mo}
${Rr}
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
}`,vd=`${Il}${Ch}attribute vec4 cl;attribute vec4 xx;varying vec3 vC;varying vec3 vW;uniform float uPx,uLw;
void main(){mat4 m=skm();vec4 p=m*vec4(position,1.);vec3 n=normalize(mat3(m)*normal);vec4 w=modelMatrix*p;n=normalize(mat3(modelMatrix)*n);vW=w.xyz;vec4 c=zb(projectionMatrix*viewMatrix*w,w.xyz);vec3 vn=mat3(viewMatrix)*n;vec2 d=normalize(vec2(projectionMatrix[0][0]*vn.x,projectionMatrix[1][1]*vn.y)+1e-5);float a=projectionMatrix[1][1]/projectionMatrix[0][0];float L=clamp(length(vn.xy)*1.6,0.,1.);c.xy+=vec2(d.x/a*0.+normalize(vn.xy+1e-5).x/a,normalize(vn.xy+1e-5).y)*uPx*2.*uLw*(xx.y/100.)*L*c.w;c.z+=.0002*c.w;vC=cl.rgb;if(xx.y<1.)c=vec4(2.,2.,2.,0.);gl_Position=c;}`,xd=`precision highp float;varying vec3 vC,vW;uniform float uFlash,uGhost;uniform vec3 uFlashC;layout(location=1) out highp vec4 oV;
${Rr}
void main(){if(uGhost>0.){vec2 g=mod(gl_FragCoord.xy,2.);if(mod(g.x+g.y,2.)<1.&&uGhost>.3)discard;}vec3 c=vC*vC;float l=max(c.r,max(c.g,c.b));c=mix(vec3(.030,.012,.020),c*.16,.6);vec3 o=c;o+=c*fireAt(vW);gl_FragColor=vec4(mix(o,uFlashC*.6,uFlash*.7),1.);oV=vec4(0.);
#include <colorspace_fragment>
}`,Px=`${Il}${Ch}varying vec2 vU;varying vec3 vN,vW,vV;void main(){mat4 m=uB[3];vec4 p=m*vec4(position,1.);vN=normalize(mat3(modelMatrix)*mat3(m)*normal);vec4 w=modelMatrix*p;vW=w.xyz;vV=cameraPosition-w.xyz;vU=uv;gl_Position=zb(projectionMatrix*viewMatrix*w,w.xyz);gl_Position.z-=.0006*gl_Position.w;}`,Lx=`precision highp float;varying vec2 vU;varying vec3 vN,vW,vV;uniform sampler2D uF;uniform vec3 uSun,uSunC;uniform float uFlash,uGhost;uniform vec3 uFlashC;layout(location=1) out highp vec4 oV;
${Mo}
${Rr}
void main(){if(uGhost>0.){vec2 g=mod(gl_FragCoord.xy,2.);if(mod(g.x+g.y,2.)<1.&&uGhost>.3)discard;}vec4 t=texture2D(uF,vU);if(t.a<.01)discard;vec3 n=normalize(vN);float k=smoothstep(-.1,.1,dot(n,uSun)-.06)*mix(1.,smoothstep(.25,.75,sunSh(vW+n*.03,.0012)),.85);vec3 c=t.rgb;c=c*c*(c*.305306+.682171)+c*.012523;vec3 o=c*mix(vec3(.86,.80,.90),uSunC,k);o+=c*fireAt(vW)*.4;gl_FragColor=vec4(mix(o,uFlashC,uFlash),t.a);oV=vec4(0.);
#include <colorspace_fragment>
}`;function bo(n,t,e,i){return new Ae(Object.assign({vertexShader:n,fragmentShader:t.replace("layout(location=1) out highp vec4 oV;","").replace(/oV=vec4\([^)]*\);/g,""),uniforms:e},i))}var Dx=`${Il}void main(){gl_Position=projectionMatrix*viewMatrix*(modelMatrix*(skm()*vec4(position,1.)));}`,Ux="void main(){gl_FragColor=vec4(1.);}";function Pl(n,t){return new Ae({vertexShader:Dx,fragmentShader:Ux,uniforms:n,defines:t||{},side:xn,colorWrite:!1})}function _d(){let n={uB:{value:Array.from({length:os},()=>new ue)},uFlash:{value:0},uFlashC:{value:new Wt(1,1,1)},uGhost:{value:0},uHead:{value:new N(0,.775,0)},uUp:{value:new N(0,1,0)},uLw:{value:1.35},uZb:{value:0},uF:{value:null}},t=Object.assign({},kt,n);return{u:t,body:bo(md,gd,t,{}),line:bo(vd,xd,t,{side:qe}),face:bo(Px,Lx,t,{transparent:!0,depthWrite:!1,premultipliedAlpha:!1})}}function Ll(n){let t=new tn;return t.setAttribute("position",new re(n.p.a,3)),t.setAttribute("normal",new re(n.n.a,3,!0)),t.setAttribute("cl",new re(n.c.a,3,!0)),t.setAttribute("si",new re(n.i.a,4)),t.setAttribute("sw",new re(n.w.a,4,!0)),t.setAttribute("xx",new re(n.x.a,4)),t.setIndex(new re(n.f.a,1)),t}function yd(n){let t=new tn;return t.setAttribute("position",new re(n.p.a,3)),t.setAttribute("normal",new re(n.n.a,3,!0)),t.setAttribute("uv",new re(n.u.a,2)),t.setIndex(new re(n.f.a,1)),t}function bd(){let n={uFlash:{value:0},uFlashC:{value:new Wt(1,1,1)},uGhost:{value:0},uHead:{value:new N},uUp:{value:new N(0,1,0)},uLw:{value:1.35}},t=Object.assign({},kt,n),e={STAT:1};return{u:t,body:bo(md,gd,t,{defines:e}),line:bo(vd,xd,t,{side:qe,defines:e})}}var Rh="#3b2430",Ih=Math.PI,Fx=[{iris:["#5a2f12","#a8621f","#ffc56a"],tilt:-.05,w:1,h:1,brow:"#6a3f28",lash:0},{iris:["#7a1f4a","#d9447c","#ffb4cc"],tilt:.06,w:1.04,h:1.04,brow:"#d9708f",lash:2},{iris:["#1f4a35","#3f9a5a","#c8f08a"],tilt:-.1,w:1.02,h:.93,brow:"#2f3a4d",lash:0,sleepy:.14},{iris:["#1c2f6a","#3a74d0","#9fe0ff"],tilt:.1,w:.98,h:.94,brow:"#7f9cc4",lash:0,sleepy:.06},{iris:["#3c2a6e","#7a5ad0","#d6b8ff"],tilt:-.04,w:1.05,h:1.03,brow:"#5a4a86",lash:1},{iris:["#5a3a0a","#c98a12","#ffe58a"],tilt:.13,w:1.02,h:.95,brow:"#c9702a",lash:2},{iris:["#5e1410","#d23a22","#ffae5a"],tilt:.11,w:.99,h:.94,brow:"#2a2030",lash:0,bw:1.5},{iris:["#0f4a56","#1fa0a0","#a6fbe0"],tilt:-.02,w:1.08,h:1.06,brow:"#c79a3a",lash:0}],Dl={n:{o:1,by:0,ba:0,m:"smile"},blink:{o:0,by:0,ba:0,m:"smile"},happy:{e:"arc",by:8,ba:-.05,m:"open"},grin:{o:1,by:6,ba:.05,m:"grin"},angry:{o:.86,by:-9,ba:.3,m:"grit"},focus:{o:.88,by:-6,ba:.2,m:"line"},shock:{o:1.12,by:15,ba:-.1,m:"o",p:.62},sad:{o:.8,by:4,ba:-.3,m:"frown",tear:1},ko:{e:"x",by:2,ba:-.2,m:"wave"},wow:{o:1.1,by:13,ba:-.05,m:"open",star:1},smug:{o:.66,lo:.1,by:5,ba:.1,m:"smirk"},cry:{e:"arcd",by:4,ba:-.32,m:"cry",tear:2},wink:{o:1,wink:1,by:7,ba:0,m:"open"}},wM=Object.keys(Dl);function Md(n,t,e,i=512){let s=Fx[t],r=Dl[e];n.save(),n.clearRect(0,0,i,i),n.scale(i/512,i/512),n.lineCap="round",n.lineJoin="round";for(let o of[-1,1]){let a=n.createRadialGradient(256+o*138,374,2,256+o*138,374,40);if(a.addColorStop(0,"rgba(255,120,120,.42)"),a.addColorStop(1,"rgba(255,120,120,0)"),n.fillStyle=a,n.fillRect(256+o*138-44,330,88,88),r.m==="open"||r.star||r.m==="grin"){n.strokeStyle="rgba(226,90,90,.55)",n.lineWidth=3;for(let l of[-9,3])n.beginPath(),n.moveTo(256+o*138+l+5,366),n.lineTo(256+o*138+l-2,379),n.stroke()}}for(let o of[-1,1])Nx(n,s,r,o);if(n.fillStyle="rgba(214,120,96,.75)",n.beginPath(),n.ellipse(258,366,4.2,2.6,.2,0,7),n.fill(),kx(n,r.m,256,408),r.tear)for(let o of r.tear>1?[-1,1]:[1]){n.fillStyle="rgba(150,215,255,.92)",n.strokeStyle="#5a9ad0",n.lineWidth=2.5,n.beginPath();let a=256+o*146,l=r.tear>1?392:378;n.moveTo(a,l-22),n.bezierCurveTo(a+15,l,a+11,l+17,a,l+17),n.bezierCurveTo(a-11,l+17,a-15,l,a,l-22),n.fill(),n.stroke(),n.fillStyle="#fff",n.beginPath(),n.ellipse(a-4,l+5,2.6,4.4,.3,0,7),n.fill()}n.restore()}function Nx(n,t,e,i){n.save(),n.translate(256+i*103,312);let s=i;n.scale(s,1),n.rotate(-t.tilt);let r=56*t.w,o=70*t.h,a=-o-24-e.by;n.save(),n.translate(2,a),n.rotate(-e.ba+t.tilt*.4),n.fillStyle=t.brow;let l=(t.bw||1)*6.5;if(n.beginPath(),n.moveTo(-34,5),n.bezierCurveTo(-14,-9-l*.4,14,-13-l*.4,40,2),n.bezierCurveTo(16,-7+l*.6,-10,-3+l*.8,-33,5+l),n.closePath(),n.fill(),n.restore(),e.e||e.wink&&i>0){let y=e.e||"arc";n.strokeStyle=Rh,n.lineWidth=11,y==="arc"?(ks(n,[[-r*.92,16],[-r*.45,-22],[r*.35,-24],[r*1,14]],11),t.lash&&ks(n,[[r*.92,8],[r*1.16,-2],[r*1.26,-8]],7)):y==="arcd"?ks(n,[[-r*.92,-6],[-r*.4,26],[r*.4,28],[r*1,-2]],11):(n.lineWidth=10,n.beginPath(),n.moveTo(-34,-30),n.lineTo(20,2),n.lineTo(-34,32),n.stroke()),n.restore();return}let c=Math.max(0,e.o-(t.sleepy||0)*(e.o>.9&&e.o<=1?1:.3));if(c<.08){ks(n,[[-r*.95,20],[-r*.35,38],[r*.4,38],[r*1.04,16]],11),t.lash&&ks(n,[[r*.9,22],[r*1.18,22],[r*1.3,14]],7),n.restore();return}let u=-o*(c*1.72-.72),h=o*(1-(e.lo||0)*2),f=Ox(6,14,1-c),d=()=>{n.beginPath(),n.moveTo(-r*.86,f+4),n.bezierCurveTo(-r*.8,u*.72,-r*.38,u,r*.05,u),n.bezierCurveTo(r*.62,u,r*.98,u*.55,r*.98,f),n.bezierCurveTo(r*.95,h*.62,r*.52,h*.99,r*.04,h),n.bezierCurveTo(-r*.48,h*.99,-r*.84,h*.58,-r*.86,f+4),n.closePath()};n.save(),d(),n.clip(),n.fillStyle="#fffdfd",n.fillRect(-90,-110,180,220);let g=e.p||1,x=-4,m=2,p=r*.76*(g<1?.8:1),v=o*.92*(g<1?.8:1),_=n.createLinearGradient(0,m-v,0,m+v);if(_.addColorStop(0,t.iris[0]),_.addColorStop(.42,t.iris[1]),_.addColorStop(1,t.iris[2]),n.fillStyle=_,n.beginPath(),n.ellipse(x,m,p,v,0,0,7),n.fill(),n.strokeStyle=t.iris[0],n.lineWidth=6,n.beginPath(),n.ellipse(x,m,p-2,v-2,0,0,7),n.stroke(),n.save(),n.beginPath(),n.ellipse(x,m,p-7,v-7,0,0,7),n.clip(),n.globalAlpha=.55,n.fillStyle="#fff",n.beginPath(),n.ellipse(x,m+v*.92,p*.72,v*.36,0,0,7),n.fill(),n.globalAlpha=1,n.fillStyle="#22121c",n.beginPath(),n.ellipse(x,m-2,p*.42*(g<1?.7:1),v*.46*(g<1?.6:1),0,0,7),n.fill(),n.fillStyle=t.iris[1],n.globalAlpha=.8,n.beginPath(),n.ellipse(x,m+v*.2,p*.2,v*.12,0,0,7),n.fill(),n.globalAlpha=1,n.restore(),_=n.createLinearGradient(0,u,0,u+o*.62),_.addColorStop(0,"rgba(52,28,66,.62)"),_.addColorStop(1,"rgba(52,28,66,0)"),n.fillStyle=_,n.fillRect(-90,-110,180,220),n.fillStyle="#fff",e.star)for(let[y,T,E]of[[-s*14,-20,23],[s*17,24,12]]){n.beginPath();for(let C=0;C<8;C++){let U=C/8*Ih*2-Ih/2,w=C%2?E*.36:E;n.lineTo(y+Math.cos(U)*w,T+Math.sin(U)*w)}n.fill()}else n.beginPath(),n.ellipse(-s*15,-o*.36,14,18.5,s*.35,0,7),n.fill(),n.beginPath(),n.ellipse(s*15,o*.4,7.5,9,0,0,7),n.fill();n.restore(),n.fillStyle=Rh,n.beginPath(),n.moveTo(-r*.96,f+10),n.bezierCurveTo(-r*.9,u*.8,-r*.42,u-7,r*.05,u-7),n.bezierCurveTo(r*.66,u-7,r*1.05,u*.6,r*1.1,f+2),n.bezierCurveTo(r*.98,u*.42,r*.6,u+8,r*.05,u+7),n.bezierCurveTo(-r*.4,u+7,-r*.78,u*.62,-r*.96,f+10),n.closePath(),n.fill(),ks(n,[[r*.94,u*.42],[r*1.12,u*.3+2],[r*1.24,u*.32-3]],t.lash?10:8),t.lash>1&&ks(n,[[r*.8,u*.7],[r*1.02,u*.62-4],[r*1.12,u*.7-6]],8),n.strokeStyle="rgba(120,62,60,.75)",n.lineWidth=3,n.beginPath(),n.moveTo(-r*.42,u-17),n.quadraticCurveTo(r*.18,u-25,r*.74,u*.8-10),n.stroke(),n.strokeStyle="rgba(92,48,56,.85)",n.lineWidth=3.6,n.beginPath(),n.moveTo(r*.8,h*.58),n.quadraticCurveTo(r*.5,h*.98,r*0,h+1),n.stroke(),n.restore()}var Ox=(n,t,e)=>n+(t-n)*e;function ks(n,t,e){let s=[],r=l=>{if(t.length===3){let h=1-l;return[h*h*t[0][0]+2*h*l*t[1][0]+l*l*t[2][0],h*h*t[0][1]+2*h*l*t[1][1]+l*l*t[2][1]]}let c=1-l,u=[c*c*c,3*c*c*l,3*c*l*l,l*l*l];return[0,1].map(h=>u.reduce((f,d,g)=>f+d*t[g][h],0))};for(let l=0;l<=22;l++)s.push(r(l/22));let o=[],a=[];for(let l=0;l<=22;l++){let c=s[Math.max(0,l-1)],u=s[Math.min(22,l+1)],h=u[0]-c[0],f=u[1]-c[1],d=Math.hypot(h,f)||1,g=l/22,x=t.length===3?(1-g)*.5+.04:Math.pow(Math.sin(Ih*Math.min(1,.1+g*.86)),.55)*.5;o.push([s[l][0]-f/d*e*x,s[l][1]+h/d*e*x]),a.unshift([s[l][0]+f/d*e*x,s[l][1]-h/d*e*x])}n.fillStyle=Rh,n.beginPath(),[...o,...a].forEach((l,c)=>c?n.lineTo(l[0],l[1]):n.moveTo(l[0],l[1])),n.closePath(),n.fill()}function kx(n,t,e,i){n.save(),n.translate(e,i),n.scale(1.28,1.28),n.strokeStyle="#7a2f34",n.lineWidth=5;let s="#a8323c",r="#ff8f8f";t==="smile"?(n.beginPath(),n.moveTo(-19,-3),n.quadraticCurveTo(0,12,19,-3),n.stroke()):t==="open"?((a,l,c)=>{n.beginPath(),n.moveTo(-a,-l*.35),n.quadraticCurveTo(0,-l*.35+c,a,-l*.35),n.bezierCurveTo(a*.92,l*.75,-a*.92,l*.75,-a,-l*.35),n.closePath(),n.fillStyle=s,n.fill(),n.save(),n.clip(),n.fillStyle=r,n.beginPath(),n.ellipse(0,l*.62,a*.62,l*.42,0,0,7),n.fill(),n.fillStyle="#fff",n.beginPath(),n.ellipse(0,-l*.4+c*.5,a*.72,l*.2,0,0,7),n.fill(),n.restore(),n.lineWidth=4.5,n.stroke()})(27,38,5):t==="grin"?(n.beginPath(),n.moveTo(-32,-8),n.quadraticCurveTo(0,2,32,-8),n.quadraticCurveTo(22,20,0,20),n.quadraticCurveTo(-22,20,-32,-8),n.closePath(),n.fillStyle="#fff",n.fill(),n.lineWidth=4.5,n.stroke()):t==="grit"?(n.beginPath(),n.moveTo(-23,8),n.quadraticCurveTo(0,-11,23,8),n.quadraticCurveTo(0,15,-23,8),n.closePath(),n.fillStyle="#fff",n.fill(),n.lineWidth=4.5,n.stroke()):t==="line"?(n.beginPath(),n.moveTo(-14,1),n.quadraticCurveTo(0,-3,14,1),n.stroke()):t==="o"?(n.beginPath(),n.ellipse(0,4,11,15,0,0,7),n.fillStyle=s,n.fill(),n.lineWidth=4.5,n.stroke()):t==="frown"?(n.beginPath(),n.moveTo(-17,7),n.quadraticCurveTo(0,-8,17,7),n.stroke()):t==="wave"?(n.beginPath(),n.moveTo(-26,3),n.bezierCurveTo(-16,-9,-10,12,0,3),n.bezierCurveTo(10,-8,16,12,26,2),n.stroke()):t==="smirk"?(n.beginPath(),n.moveTo(-17,4),n.quadraticCurveTo(6,9,21,-8),n.stroke()):t==="cry"&&(n.beginPath(),n.moveTo(-25,15),n.bezierCurveTo(-23,-19,23,-19,25,15),n.quadraticCurveTo(0,5,-25,15),n.closePath(),n.fillStyle=s,n.fill(),n.lineWidth=4.5,n.stroke()),n.restore()}var Xn={root:0,hips:1,chest:2,head:3,uaL:4,laL:5,haL:6,uaR:7,laR:8,haR:9,thL:10,shL:11,ftL:12,thR:13,shR:14,ftR:15,a1:16,a2:17,b1:18,b2:19,t1:20,t2:21},ce=Math.sin,Ul=Math.cos,Bx=Math.PI,wo=(n,t,e)=>n<t?t:n>e?e:n,So=(n,t,e)=>(e=wo((e-n)/(t-n),0,1),e*e*(3-2*e)),as=(n,t,e)=>n+(t-n)*e,Wn=(n,t)=>{if(n<=t[0][0])return t[0][1];for(let e=1;e<t.length;e++)if(n<t[e][0]){let i=(n-t[e-1][0])/(t[e][0]-t[e-1][0]);return as(t[e-1][1],t[e][1],i*i*(3-2*i))}return t[t.length-1][1]},Fl={},Ph={},Sd=(n,t)=>{let e=n+t;if(!Ph[e]){let i=document.createElement("canvas");i.width=i.height=Sd.S||512,Md(i.getContext("2d"),n,t,i.width);let s=new ao(i);s.colorSpace=Cn,s.anisotropy=8,s.generateMipmaps=!0,s.minFilter=Vn,Ph[e]=s}return Ph[e]};var Bs=class{constructor(t,e,i){let s=t._.names[e]+(i?"_l":"");this.who=e,this.g=new gn,this.m=_d();let r=Fl[s]||(Fl[s]=Ll(t[s]));r.boundingSphere=new ui(new N(0,.6,0),1.6),this.body=new le(r,this.m.body),this.line=new le(r,this.m.line);let o=t._.posx&&t._.posx[t._.names[e]],a=o?"face_"+t._.names[e]:"face";o&&this.m.u.uHead.value.fromArray(t._.headx[t._.names[e]]);let l=Fl[a]||(Fl[a]=yd(t[a]));l.boundingSphere=r.boundingSphere,this.face=new le(l,this.m.face),this.face.renderOrder=2,this.sh=new le(r,Pl({uB:this.m.u.uB})),this.sh.layers.set(1),this.g.add(this.body,this.line,this.face,this.sh);for(let c of this.g.children)c.frustumCulled=!1;this.pos=o||t._.pos,this.am=o?1.42:0,this.par=t._.par,this.R=Array.from({length:os},()=>[0,0,0]),this.r=Array.from({length:os},()=>[0,0,0]),this.v=Array.from({length:os},()=>[0,0,0]),this.off=[0,0,0],this.o=[0,0,0],this.sc=1,this.sq=0,this.W=Array.from({length:os},()=>new ue),this.t=Math.random()*9,this.bl=2,this.act=null,this.ex="n",this.exT=0,this.run=0,this.ph=0,this.sway=[0,0],this.lp=null,this.yaw=0,this.carry=0,this.mode="idle",this.setFace("n")}free(){this.m.body.dispose(),this.m.line.dispose(),this.m.face.dispose(),this.sh.material.dispose(),this.g.removeFromParent()}setFace(t){t!==this.fk&&(this.fk=t,this.m.u.uF.value=Sd(this.who,t))}play(t,e){this.act={n:t,t:0,d:e||Vx[t]}}expr(t,e){this.ex=t,this.exT=e||0}update(t,e={}){this.t+=t;let i=this.R,s=this.t;for(let D of i)D[0]=D[1]=D[2]=0;let r=0,o=0,a=0,l=0,c=(D,O,G,$)=>{i[Xn[D]][0]+=O,i[Xn[D]][1]+=G,i[Xn[D]][2]+=$},u=e.speed||0;this.run+=(u-this.run)*Math.min(1,t*14);let h=this.run;this.ph+=t*(e.cad||13)*(.35+.65*u);let f=this.ph,d=1-h,g=ce(s*2.3);if(c("chest",.02*g*d,0,0),c("head",-.02*g*d+.03*ce(s*1.1)*d,.05*ce(s*.7)*d,.03*ce(s*.9)*d),c("uaL",0,0,(-.42+.03*g)*d),c("uaR",0,0,(.42-.03*g)*d),c("laL",-.25*d,0,-.1*d),c("laR",-.25*d,0,.1*d),o+=-.004*d+.004*g*d,h>.01){let D=ce(f),O=Ul(f);c("thL",-.95*D*h-.15*h,0,0),c("thR",.95*D*h-.15*h,0,0),c("shL",(.55+.75*Math.max(0,O))*h,0,0),c("shR",(.55+.75*Math.max(0,-O))*h,0,0),c("ftL",(-.2+.3*D)*h,0,0),c("ftR",(-.2-.3*D)*h,0,0),c("hips",.1*h,.2*D*h,.05*O*h),c("chest",.14*h,-.38*D*h,0),c("head",-.16*h+.05*ce(f*2)*h,.18*D*h,.03*O*h),c("uaL",1.05*D*h,0,-.3*h),c("uaR",-1.05*D*h,0,.3*h),c("laL",-1.15*h,0,-.25*h),c("laR",-1.15*h,0,.25*h),o+=(.05*Math.abs(Ul(f))-.012)*h,l+=.05*ce(f*2+.6)*h}if(this.carry+=((e.carry?1:0)-this.carry)*Math.min(1,t*16),this.carry>.01){let D=this.carry;for(let O of["L","R"]){let G=O==="L"?1:-1;i[Xn["ua"+O]]=[as(i[Xn["ua"+O]][0],-.25,D),as(i[Xn["ua"+O]][1],0,D),as(i[Xn["ua"+O]][2],1.95*G,D)],i[Xn["la"+O]]=[as(i[Xn["la"+O]][0],0,D),0,as(i[Xn["la"+O]][2],.55*G,D)]}c("head",-.12*D,0,0)}if(e.slide){let D=e.slide;c("uaL",0,0,1.2*D+.3*ce(s*14)*D),c("uaR",0,0,-1.2*D+.3*ce(s*14)*D),c("hips",-.18*D,0,.08*ce(s*11)*D),c("thL",-.25*D,0,.18*D),c("thR",.2*D,0,-.18*D)}let x=this.act,m=0;if(x){x.t+=t;let D=x.t,O=x.d,G=wd[x.n];if(G){let $=G(D,c,i,this);r+=$&&$.x||0,o+=$&&$.y||0,a+=$&&$.z||0,l+=$&&$.s||0,m=1}D>=O&&(this.act=null)}this.am&&(i[3][0]-=.75*Math.max(0,i[1][0]+i[2][0]+i[3][0])+(e.up||0));let p=m?26:18;for(let D=0;D<16;D++)for(let O=0;O<3;O++)this.r[D][O]+=(i[D][O]-this.r[D][O])*Math.min(1,t*p);let v=Math.min(1,t*24);this.o[0]+=(r-this.o[0])*v,this.o[1]+=(o-this.o[1])*v,this.o[2]+=(a-this.o[2])*v,this.sq+=(l-this.sq)*v;let _=this.g.position,y=this.lp?(_.x-this.lp[0])/Math.max(t,.001):0,T=this.lp?(_.z-this.lp[2])/Math.max(t,.001):0,E=this.lp?(this.o[1]-this.lp[1])/Math.max(t,.001):0;this.lp=[_.x,this.o[1],_.z];let C=this.g.rotation.y,U=wo(y*ce(C)+T*Ul(C),-6,6),w=wo(y*Ul(C)-T*ce(C),-6,6),b=[[16,-U*.05-E*.35,w*.03,.05*ce(s*2.1)],[17,-U*.09-E*.5,0,.07*ce(s*2.1-.6)],[18,-U*.05-E*.35,w*.03,-.05*ce(s*2+.3)],[19,-U*.09-E*.5,0,-.07*ce(s*2-.4)],[20,U*.09+E*.3,.16*ce(s*2.6)+.35*ce(f)*h,0],[21,U*.13+E*.4,.22*ce(s*2.6-.9)+.45*ce(f-.8)*h,0]];for(let[D,O,G,$]of b){let q=[O,G,$];for(let Q=0;Q<3;Q++)this.v[D][Q]+=((q[Q]-this.r[D][Q])*190-this.v[D][Q]*13)*Math.min(t,.02),this.r[D][Q]=wo(this.r[D][Q]+this.v[D][Q]*Math.min(t,.02),-1.3,1.3)}this.solve(),this.exT>0&&(this.exT-=t,this.exT<=0&&(this.ex="n")),this.bl-=t;let I=this.ex;this.bl<.11&&!Dl[I].e&&(I==="n"||I==="focus"||I==="smug"||I==="grin")&&(I="blink"),this.bl<=0&&(this.bl=1.6+Math.random()*3.4),this.setFace(I)}solve(){let t=new kn,e=new vn,i=new N,s=new N;for(let r=0;r<os;r++){let o=this.par[r],a=this.pos[r],l=this.r[r],c=l[2];if(this.am&&(r===4||r===7)&&(c=wo(c,-this.am,this.am)),t.set(l[0],l[1],c,"YXZ"),e.setFromEuler(t),o<0)s.set(this.o[0],this.o[1],this.o[2]),i.set(1-this.sq*.5,1+this.sq,1-this.sq*.5);else{let u=this.pos[o];s.set(a[0]-u[0],a[1]-u[1],a[2]-u[2]),i.set(1,1,1)}Lh.compose(s,e,i),o<0?this.W[r].copy(Lh):this.W[r].multiplyMatrices(this.W[o],Lh),this.m.u.uB.value[r].copy(this.W[r]).multiply(zx.makeTranslation(-a[0],-a[1],-a[2]))}this.m.u.uUp.value.set(0,1,0).transformDirection(this.W[3])}bone(t,e){return e.setFromMatrixPosition(this.W[Xn[t]]).applyMatrix4(this.g.matrixWorld)}},Lh=new ue,zx=new ue,Vx={place:.3,kick:.34,lift:.24,throw:.36,item:.62,win:99,win2:99,lose:99,die:99,hit:.3,cheer:1.4,taunt:1.4,land:.22,drop:.5},Ie=(n,t,e,i,s)=>{n[Xn[t]]=[e,i,s]},wd={place(n,t,e){let i=Wn(n,[[0,0],[.06,1],[.15,1],[.3,0]]);return Ie(e,"uaL",-1*i,0,-.75*i),Ie(e,"uaR",-1*i,0,.75*i),Ie(e,"laL",-.25*i,0,-.25*i),Ie(e,"laR",-.25*i,0,.25*i),t("hips",.42*i,0,0),t("chest",.3*i,0,0),t("head",-.35*i,0,0),t("thL",-.7*i,0,.1*i),t("thR",-.7*i,0,-.1*i),t("shL",.75*i,0,0),t("shR",.75*i,0,0),{y:-.06*i,s:-.1*Wn(n,[[.08,0],[.14,1],[.28,0]])}},kick(n,t,e){let i=Wn(n,[[0,0],[.05,-1],[.12,1.25],[.2,1.1],[.34,0]]),s=Wn(n,[[0,0],[.06,1],[.24,1],[.34,0]]);return t("thR",-1.35*i,0,0),t("shR",i<0?1.1:.05,0,0),t("hips",-.22*i,.35*i,0),t("uaL",-.9*i,0,.6*s),t("uaR",.8*i,0,-.6*s),t("head",.12*i,0,0),{y:.03*s,s:.06*i}},lift(n,t,e){let i=Wn(n,[[0,1],[.12,.6],[.24,0]]);return t("hips",.55*i,0,0),t("head",-.3*i,0,0),t("thL",-.7*i,0,0),t("thR",-.7*i,0,0),t("shL",.8*i,0,0),t("shR",.8*i,0,0),{y:-.07*i,s:.1*Wn(n,[[.08,0],[.16,1],[.24,0]])}},throw(n,t,e){let i=Wn(n,[[0,-.6],[.05,-1],[.13,1],[.36,0]]),s=Wn(n,[[0,1],[.2,1],[.36,0]]);for(let r of["L","R"]){let o=r==="L"?1:-1;Ie(e,"ua"+r,as(-3,-1.15,(i+1)/2)*s,0,-.45*o*s),Ie(e,"la"+r,as(-.7,0,(i+1)/2)*s,0,0)}return t("hips",.34*i,0,0),t("chest",.34*i,0,0),t("head",-.25*i,0,0),t("thL",-.7*Math.max(0,i),0,0),t("shL",.5*Math.max(0,i),0,0),t("thR",.6*Math.max(0,i),0,0),{y:.04*s,z:.06*i,s:.07*i}},item(n,t,e){let i=Wn(n,[[0,0],[.07,-.25],[.24,1],[.42,0],[.5,-.15],[.62,0]]),s=Wn(n,[[0,0],[.1,1],[.46,1],[.62,0]]);return Ie(e,"uaR",-.3*s,0,-2.45*s+.42*(1-s)),Ie(e,"laR",0,0,-.35*s),Ie(e,"uaL",0,0,-.2*s),Ie(e,"laL",-1.5*s,0,0),t("head",-.22*s,-.2*s,.1*s),t("thL",-.8*Math.max(0,i),0,0),t("shL",1.3*Math.max(0,i),0,0),t("thR",.2*Math.max(0,i),0,0),{y:.24*Math.max(0,i),s:.12*i}},win(n,t,e){let i=n*7.2,s=Math.max(0,ce(i)),r=ce(i)<-.55?1:0,o=ce(n*14);return Ie(e,"uaL",-.15,0,2.3+.18*o),Ie(e,"uaR",-.15,0,-2.3-.18*o),Ie(e,"laL",0,0,.25),Ie(e,"laR",0,0,-.25),t("head",-.16,.14*ce(i*.5),.1*ce(i*.5)),t("thL",-.55*s,0,.18*s),t("thR",-.55*s,0,-.18*s),t("shL",1*s,0,0),t("shR",1*s,0,0),{y:.2*s,s:.1*ce(i)-.04}},win2(n,t,e){let i=So(0,.25,n),s=ce(n*3.2);return Ie(e,"uaR",-.2*i,0,-2.5*i),Ie(e,"laR",0,0,-.25*i),Ie(e,"uaL",.35*i,0,.35*i),Ie(e,"laL",-.2*i,0,-1.75*i),t("hips",0,-.18*i,.08*i),t("head",-.1+.03*s,.12*i,-.1*i),t("thL",0,0,.24*i),t("thR",0,0,-.14*i),{y:.012*s}},lose(n,t,e){let i=So(0,.35,n),s=ce(n*5);return t("hips",.3*i,0,0),t("chest",.2*i+.03*s*i,0,0),t("head",-.12*i,.05*ce(n*2.2)*i,0),Ie(e,"uaL",-.3*i,0,-.72*i),Ie(e,"uaR",-.3*i,0,.72*i),t("thL",-1.35*i,0,.22*i),t("thR",-1.35*i,0,-.22*i),t("shL",1.2*i,0,0),t("shR",1.2*i,0,0),{y:-.115*i,s:-.02*s*i}},die(n,t,e,i){let s=So(0,.1,n),r=n<.75?ce(n/.75*Bx)*.75:0,o=So(.62,.8,n);return t("hips",-1.35*o-(1-o)*.6*s,0,0),t("uaL",-.4,0,1.5*s),t("uaR",-.4,0,-1.5*s),t("thL",-.5*s,0,.45*s),t("thR",-.5*s,0,-.45*s),t("shL",.4*s,0,0),t("shR",.4*s,0,0),t("head",-.25*s,0,.2*ce(n*30)*(1-o)),{y:r-.1*o,s:Wn(n,[[0,-.25],[.08,.18],[.3,0],[.74,0],[.8,-.2],[.95,0]])}},hit(n,t,e){let i=1-n/.3;return t("head",-.5*i,0,0),t("uaL",0,0,1.4*i),t("uaR",0,0,-1.4*i),{s:.14*ce(n*30)*i}},cheer(n,t,e){return wd.win(n,t,e)},land(n){return{s:-.18*(1-n/.22)}},drop(n,t,e){let i=1-So(.25,.5,n);return t("uaL",0,0,1.8*i),t("uaR",0,0,-1.8*i),t("thL",-.5*i,0,.2),t("thR",-.5*i,0,-.2),{s:n<.12?.2:-.22*i}},taunt(n,t,e){let i=Wn(n,[[0,0],[.12,1],[1.15,1],[1.4,0]]),s=ce(n*16);return Ie(e,"uaR",-1.45*i,0,.25*i),Ie(e,"laR",(-.35-.35*Math.max(0,s))*i,0,0),Ie(e,"uaL",.35*i,0,.35*i),Ie(e,"laL",-.2*i,0,-1.7*i),t("hips",0,.12*i,.06*i),t("head",.05,-.12*i,.14*i),{y:.012*s*i}}};var Hx={f:Float32Array,H:Uint16Array,I:Uint32Array,B:Uint8Array,h:Int16Array};async function Nl(n,t){let e=await fetch(n);if(!e.ok)throw Error("\u8AAD\u3081\u306A\u3044 "+n);let i=await e.arrayBuffer();return n.includes(".gz")&&new Uint8Array(i,0,2)[0]===31&&(i=await new Response(new Blob([i]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()),Gx(i)}function Gx(n){let t=new DataView(n).getUint32(0,!0),e=JSON.parse(new TextDecoder().decode(new Uint8Array(n,4,t))),i={};for(let s in e){if(s==="_"){i._=e._;continue}i[s]={};for(let r in e[s]){let[o,a,l,c]=e[s][r];i[s][r]={a:new Hx[o](n,4+t+a,l),w:c}}}return i}var To="bomber/",Eo="?v=4",ee={L:2,sc:1},ls=()=>performance.now(),Ol=[{mx:900,ms:0,vol:.4,st:9,bl:4,sh:1024},{mx:1080,ms:4,vol:.5,st:12,bl:5,sh:1536},{mx:1440,ms:4,vol:.5,st:16,bl:6,sh:2048},{mx:2160,ms:4,vol:.5,st:18,bl:6,sh:2048}],zs=n=>{let t=new Wt(n);return[t.r,t.g,t.b]},Wx={1:{},2:{dust:[.72,.56,.36],chip:[.7,.45,.22],toon:[[1.05,1,.92],[.66,.6,.76]]},3:{cl:.12,dust:[.42,.42,.46],chip:[.62,.52,.38],toon:[[.8,.9,1.1],[.36,.42,.72]]},4:{ex:1.62,walls:[[4,3],[10,3],[4,9],[10,9]],cl:.15,dust:[.8,.84,.92],chip:[.6,.38,.2],toon:[[1.04,1,.94],[.62,.7,.95]]},5:{cl:0,dust:[.6,.46,.36],chip:[.72,.5,.28],toon:[[1.05,.92,.8],[.52,.44,.72]]},6:{ex:1.75,cl:0,dust:[.52,.46,.4],chip:[.68,.46,.24],toon:[[1.03,.98,.9],[.56,.56,.72]]}},De={uP:{value:new N},uF:{value:new N},uR:{value:new N},uUp:{value:new N},uTn:{value:new Jt},uS:{value:new ve(1,1,0,0)},uPZ:{value:new Jt},uT:{value:0},uEx:{value:1.45},uSunE:{value:new N},uAmb:{value:new N},uOcc:{value:null},uMk:{value:null},uDg:{value:null},uKd:{value:null},uNs:{value:null},uFl:{value:null},uCl:{value:.4}},Ed="vec2 cellUV(vec2 w){return (w+vec2(7.5,6.5))/vec2(15.,13.);}",Ad=`uniform vec3 uP,uF,uR,uUp;uniform vec2 uTn;uniform vec4 uS;uniform vec2 uPZ;
vec2 plateNdc(vec2 u){return (u*2.-1.-uS.zw)/uS.xy;}
vec3 rayOf(vec2 n){return uF+n.x*uTn.x*uR+n.y*uTn.y*uUp;}
float zToD(float l){return (uPZ.x+uPZ.y/l)*.5+.5;}
float dToZ(float d){return uPZ.y/((d*2.-1.)-uPZ.x);}`,Xx=`precision highp float;varying vec2 vU;uniform sampler2D tF,tS,tB,tH,uOcc,uMk,uDg,uKd;uniform highp sampler3D uNs;uniform float uT,uEx,uCl,uDim;uniform vec3 uTint;uniform vec2 uIce;
${Ad}
${Mo}
${Rr}
${Ed}
vec3 dec(vec3 v){return pow(v,vec3(2.4))*2.5;}
void main(){vec2 n=plateNdc(vU);vec2 q=n*.5+.5;vec2 oo=max(-q,q-1.);float ou=max(max(oo.x,oo.y),0.);vec2 qm=1.-abs(1.-mod(q,2.));vec2 qc=clamp(qm,vec2(.002),vec2(.998));float h=texture2D(tH,qc).r*3.12-.4;vec3 d=rayOf(n);float l=(h-uP.y)/d.y;vec3 w=uP+d*l;
 vec3 F=dec(texture2D(tF,qc).rgb),S=F*texture2D(tS,qc).rgb,B=dec(texture2D(tB,qc).rgb);
 float sh=sunSh(w+vec3(0.,.07,0.),.0022);
 float cl=texture(uNs,vec3(w.xz*.028+uT*vec2(.0045,.002),.3)).r;cl=1.-uCl*smoothstep(.50,.72,cl);
 vec3 amb=F-S;
 // \u3053\u308F\u305B\u308B \u30D6\u30ED\u30C3\u30AF\u304C \u843D\u3068\u3059 \u3084\u308F\u3089\u304B\u3044 \u5F71\uFF08\u3059\u307F\uFF09
 float ao=1.;vec2 cu=(w.xz+vec2(7.5,6.5));vec2 ci=floor(cu);if(h<.5&&abs(w.x)<7.&&abs(w.z)<6.){for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 k=ci+vec2(float(i),float(j));if(texture2D(uOcc,(k+.5)/vec2(15.,13.)).r>.5){vec2 e=max(abs(cu-(k+.5))-.47,0.);float r=length(vec3(e,h*.6));ao*=1.-.62*exp(-r*5.5);}}}
 vec3 c=(amb*ao+S*sh*cl*mix(1.,ao,.35))*uEx*uTint;
 // \u3053\u3052
 vec3 wf=uP+d*(-uP.y/d.y);wf=mix(wf,w,step(.2,h));cu=wf.xz+vec2(7.5,6.5);ci=floor(cu);vec2 uv=cellUV(wf.xz);vec4 mk=texture2D(uMk,uv);float ns=texture(uNs,vec3(w.xz*.45,.1)).g,ns2=texture(uNs,vec3(w.xz*1.7,.6)).r;float fl=smoothstep(.30,.05,h);float sc=smoothstep(.25,.85,mk.r*1.35-(1.-ns)*.75)*fl;c*=mix(vec3(1.),vec3(.16,.13,.12)+.10*ns2,sc*.86);
 c+=vec3(3.2,.75,.10)*pow(ns2,5.)*smoothstep(.15,.9,mk.g)*sc*1.5;
 // \u4ED5\u639B\u3051\uFF1A\u30D9\u30EB\u30C8\uFF08\u6D41\u308C\u308B \u30B4\u30E0\u3068 \u77E2\u5370\uFF09\u30FB\u30EF\u30FC\u30D7\u306E\u8F2A
 vec4 kd=texture2D(uKd,(ci+.5)/vec2(15.,13.));vec2 pc=fract(cu)-.5;vec3 gl=vec3(0.);
 if(kd.r>.1&&h<.03){float k=floor(kd.r*4.+.5);vec2 dv=k<1.5?vec2(0.,-1.):k<2.5?vec2(1.,0.):k<3.5?vec2(0.,1.):vec2(-1.,0.);vec2 pv=vec2(-dv.y,dv.x);float w=dot(pc,pv),s=dot(cu,dv)-uT*1.923;vec3 E=c/max(B,vec3(.022));float rb=abs(fract(s*6.)-.5)*2.;vec3 al=vec3(.030,.032,.037)*(.65+.9*smoothstep(.15,.55,rb));float a=fract(s)-.5+abs(w)*.75-.12;float ch=smoothstep(.085,.065,abs(a))*smoothstep(.33,.31,abs(w));al=mix(al,vec3(.80,.40,.035)*(.75+.35*ns2),ch*.92);float en=smoothstep(.455,.44,abs(w));c=mix(c,E*al,en);}
 if(kd.b>.5&&h<.25){float r=length(pc),an=atan(pc.y,pc.x);float sp=.5+.5*sin(an*3.+r*22.-uT*5.);float rg=exp(-pow((r-.385)*26.,2.))+.55*exp(-pow((r-.30)*34.,2.))*step(.0,sin(an*12.+uT*2.));float co=smoothstep(.36,.0,r);c=mix(c,c*vec3(.20,.24,.40),smoothstep(.40,.30,r)*.85);gl+=vec3(.10,.62,1.9)*(rg*1.3+co*sp*.75)+vec3(.55,.8,1.6)*pow(co,6.)*(.7+.3*sin(uT*4.));}
 c+=gl;
 // \u706B\u306E\u5149
 vec3 f=fireAt(w);c+=(B+.035)*f*1.15*mix(1.,ao,.5);
 // \u706B\u304C \u3068\u3069\u304F \u6240\u306E \u4E88\u544A
 vec4 dg=texture2D(uDg,(ci+.5)/vec2(15.,13.));if(dg.r>.004&&h<.2){vec2 e=abs(fract(cu)-.5);float m=max(e.x,e.y);float r=length(max(e-.34,0.));float ed=smoothstep(.050,.075,r)*smoothstep(.125,.100,r),inn=smoothstep(.12,.09,r);vec3 dc=mix(vec3(1.,.50,.12),vec3(1.,.16,.07),dg.g);float st=.5+.5*sin((w.x+w.z)*16.-uT*5.);
  c=mix(c,c*vec3(1.05,.62,.42)+dc*.10,inn*dg.r*.75);c+=dc*(ed*1.15+inn*.22*dg.g*st)*dg.r;}
 c=mix(c,vec3(.011,.0085,.026),smoothstep(-.03,.045,ou))*uDim;
 gl_FragColor=vec4(c,1.);gl_FragDepth=zToD(l);}`,Td=`attribute vec2 u;attribute float pi;varying vec2 vU;varying vec3 vW;varying vec4 vR;varying float vG;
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
 vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,qx=`precision highp float;varying vec2 vU;varying vec3 vW;varying vec4 vR;varying float vG;uniform sampler2D tA,tN,tO;uniform vec3 uSun,uSunE,uAmb;uniform float uEx,uT,uHot,uAl;uniform highp sampler3D uNs;uniform float uCl;
#ifdef BRK
varying vec4 vQ;vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
#endif
${Mo}
${Rr}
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
 float hn=texture(uNs,vW*1.3).g;c=mix(c,c*vec3(.30,.24,.22),uHot*.75);c+=vec3(3.0,.62,.08)*pow(hn,5.)*uHot*uHot*2.;
 gl_FragColor=vec4(c,1.);}`,Yx="void main(){gl_FragColor=vec4(1.);}",$x="attribute vec4 io;attribute vec4 ic;varying vec2 vU;varying vec4 vC;varying float vK;void main(){vU=position.xz;vC=ic;vK=floor(io.w);float s=io.z;vec4 w=vec4(io.x+position.x*s,.03,io.y+position.z*s,1.);vec4 v=viewMatrix*w;v.z+=.10;gl_Position=projectionMatrix*v;}",Zx=`varying vec2 vU;varying vec4 vC;varying float vK;uniform float uT;void main(){float r=length(vU);if(vK<.5){float a=smoothstep(1.,.15,r)*vC.a;gl_FragColor=vec4(0.,0.,0.,a);}
 else if(vK<1.5){float a=(smoothstep(.72,.80,r)*smoothstep(.98,.90,r)+.22*smoothstep(1.,0.,r))*vC.a;gl_FragColor=vec4(vC.rgb*a,a*.25);}
 else if(vK<2.5){float an=atan(vU.y,vU.x);float a=smoothstep(.70,.76,r)*smoothstep(.95,.89,r)*smoothstep(-.1,.1,sin(an*4.+uT*2.4)+.55);a=max(a,.16*smoothstep(.95,.3,r))*vC.a;gl_FragColor=vec4(vC.rgb*a,a*.65);}
 else{float a=smoothstep(1.,.0,r);a=a*a*vC.a;gl_FragColor=vec4(vC.rgb*a,0.);}}`,Jx=`precision highp float;varying vec2 vU;uniform sampler2D tD,uFl;uniform highp sampler3D uNs;uniform float uT,uFr;uniform vec3 uSunE,uAmb;uniform float uEx;
${Ad}
${Ed}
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
  float tm=clamp(df*.82+m.g*.27-.09+(n2-.5)*.95,0.,1.);
  vec3 fc=mix(vec3(.38,.030,.010),vec3(1.35,.17,.015),smoothstep(.02,.26,tm));fc=mix(fc,vec3(2.2,.56,.04),smoothstep(.24,.52,tm));fc=mix(fc,vec3(2.7,1.12,.17),smoothstep(.50,.78,tm));fc=mix(fc,vec3(3.8,3.1,2.1),smoothstep(.80,1.,tm));
  float a=1.-exp(-fd*ly*7.);C+=T*a*fc*.80;T*=1.-a*.92;
  float sy=smoothstep(0.,.5,p.y)*smoothstep(2.,.9,p.y);vec2 w2=(vec2(n1,n2)-.5)*(.5+p.y*.9);float mb=texture2D(uFl,cellUV(p.xz+w2)).b;float ds=clamp((mb*1.5-(1.-nn)*1.35)*2.2,0.,1.)*sy;
  if(ds>.002){float a2=1.-exp(-ds*ly*2.6);float up=texture(uNs,(p+vec3(-.10,.16,-.06))*vec3(.55,.42,.55)+vec3(0.,-uT*.62,uT*.05)).r;float li=clamp(.55+(n1-up)*3.2,.15,1.25);vec3 sc=vec3(.40,.36,.34)*(uSunE*1.15*li+uAmb*.85)*uEx+vec3(1.5,.42,.08)*m.r*.7;C+=T*a2*sc;T*=1.-a2;}
  if(T<.02)break;}
 gl_FragColor=vec4(C,1.-T);}`,Kx="varying vec2 vU;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,vU).rgb*4.;c+=texture2D(t,vU+px*vec2(-1.,-1.)).rgb+texture2D(t,vU+px*vec2(1.,-1.)).rgb+texture2D(t,vU+px*vec2(-1.,1.)).rgb+texture2D(t,vU+px*vec2(1.,1.)).rgb;c*=.125;if(k>.5){float l=max(c.r,max(c.g,c.b));c=min(c,vec3(8.))*smoothstep(1.1,2.4,l);}gl_FragColor=vec4(c,1.);}",jx="varying vec2 vU;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);c+=texture2D(t,vU+px*vec2(-1.,0.)).rgb*2.+texture2D(t,vU+px*vec2(1.,0.)).rgb*2.+texture2D(t,vU+px*vec2(0.,1.)).rgb*2.+texture2D(t,vU+px*vec2(0.,-1.)).rgb*2.;c+=texture2D(t,vU+px).rgb+texture2D(t,vU-px).rgb+texture2D(t,vU+px*vec2(1.,-1.)).rgb+texture2D(t,vU+px*vec2(-1.,1.)).rgb;gl_FragColor=vec4(c/12.*k,1.);}",Qx=`precision highp float;varying vec2 vU;uniform sampler2D tC,tV,tB;uniform vec4 uW[6];uniform float uAsp,uVol,uFlash,uVig,uSat,uSlow,uT;uniform vec2 uMv,uPx;uniform vec3 uFad;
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
 c=mix(c,uFad,uSlow);c=enc(c);c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(c,1.);}`,Ir=class{constructor(t){this.cv=t;let e=this.r=new Al({canvas:t,antialias:!1,alpha:!1,powerPreference:"high-performance",stencil:!1,depth:!1});e.outputColorSpace=Di,e.toneMapping=ii,e.autoClear=!1,e.info.autoReset=!1,this.scene=new ni,this.cam=new je(15,2.2,30,75),this.cam.matrixAutoUpdate=!1,this.P0=new ue,this.in={l:0,r:0,t:0,b:0},this.shk=0,this.zoom={k:0,x:0,y:0,to:0},this.wv=[],this.rigs=new Map,this.bombs=new Map,this.items=new Map,this.brk=[],this.booms=[],this.dead={},this.flash=0,this.fr=0,this.mode="game",this.dim=1,this.vis={},this.fl=new Uint8Array(12480*4),this.tFl=new Fi(this.fl,120,104),this.tFl.minFilter=Vn,this.tFl.magFilter=Ne,this.tFl.generateMipmaps=!0,De.uFl.value=this.tFl;let i=(s,r,o)=>{let a=new Uint8Array(s*r*4),l=new Fi(a,s,r);return l.minFilter=l.magFilter=o,l.needsUpdate=!0,[a,l]};[this.occ,this.tOcc]=i(V,_t,Fe),[this.mk,this.tMk]=i(V,_t,Ne),[this.dg,this.tDg]=i(V,_t,Fe),[this.fg,this.tFg]=i(57,51,Ne),De.uOcc.value=this.tOcc,De.uMk.value=this.tMk,De.uDg.value=this.tDg,[this.kd,this.tKd]=i(V,_t,Fe),De.uKd.value=this.tKd,kt.uFire.value=this.tFg,kt.uFireOn.value=1,this.sm=new Float32Array(V*_t),this.em=new Float32Array(V*_t),De.uNs.value=pd(32),De.uT=kt.uT,this.scT=new xi(Kx,{t:{value:null},px:{value:new Jt},k:{value:0}}),this.scU=new xi(jx,{t:{value:null},px:{value:new Jt},k:{value:1}},{blending:rs,blendSrc:mi,blendDst:mi}),this.post=new xi(Qx,{tC:{value:null},tV:{value:null},tB:{value:null},uW:{value:Array.from({length:6},()=>new ve)},uAsp:{value:1},uVol:{value:0},uFlash:{value:0},uVig:{value:.42},uSat:{value:1.1},uSlow:{value:0},uFad:{value:new Wt(0,0,0)},uT:De.uT,uMv:{value:new Jt},uPx:{value:new Jt}}),this.plate=new xi(Xx,Object.assign({tF:{value:null},tS:{value:null},tB:{value:null},tH:{value:null},uDim:{value:1},uTint:{value:new N(1,1,1)},uIce:{value:new Jt},uFire:kt.uFire,uFireOn:kt.uFireOn,uSh:kt.uSh,uShM:kt.uShM,uShOn:kt.uShOn},De),{depthTest:!0,depthWrite:!0,depthFunc:_r}),this.parts=new Rl(1500),this.scene.add(this.parts.mesh),this.decals(),this.shadow(),this.setQ(ee.L)}setQ(t){ee.L=t;let e=Ol[t];this.vol&&this.vol.m.dispose(),this.vol=new xi(Jx,Object.assign({tD:{value:null},uFr:{value:0}},De),{defines:{NS:e.st}}),this.shadow(),this.size()}shadow(){let t=Ol[ee.L].sh;if(this.srt){if(this.srt.width===t)return;this.srt.dispose()}let e=new fi(t,t,An);e.compareFunction=Ls,e.minFilter=e.magFilter=Ne,this.srt=new Xe(t,t,{depthTexture:e,minFilter:Fe,magFilter:Fe}),this.scam=new di(-9.4,9.4,8.6,-8.6,1,40),this.scam.layers.set(1),kt.uSh.value=e,kt.uShOn.value=1,this.r.setRenderTarget(this.srt),this.r.clear(!1,!0,!1),this.r.setRenderTarget(null),this.setSun()}setSun(){let t=kt.uSun.value;this.scam.position.copy(t).multiplyScalar(20),this.scam.up.set(0,0,-1),this.scam.lookAt(0,0,0),this.scam.updateMatrixWorld(),this.scam.updateProjectionMatrix(),kt.uShM.value.multiplyMatrices(this.scam.projectionMatrix,this.scam.matrixWorldInverse)}async load(t){let e=async(i,s)=>{this[i]=await Nl(To+s+Eo)};await Promise.all([e("chars","chars.bin.gz"),e("props","props.bin.gz")]),this.pg={};for(let i in this.props)i!=="_"&&(this.pg[i]=Ll(this.props[i]));this.hardSh()}tex(t,e){return new Promise((i,s)=>new ho().load(To+t+Eo,r=>{r.colorSpace=Cn,r.anisotropy=4,Object.assign(r,e),r.needsUpdate=!0,i(r)},void 0,()=>s(Error("\u8AAD\u3081\u306A\u3044 "+t))))}async stage(t){this.want=t,this.ST||(this.ST={});let e=this.ST[t];if(!e){let m="s"+t,p=ee.L>=2&&!(navigator.deviceMemory<4),v={generateMipmaps:!1,minFilter:Ne},_=await(await fetch(To+m+".json"+Eo)).json(),y=_.sizes||[_.w],T=y.find(ot=>ot<=(ee.L>=2?9999:ee.L?2560:1600))||y[y.length-1],E=T===y[0]?"":"_"+T,[C,U,w,b,I,D,O,G,$,q,Q,H]=await Promise.all([this.tex(m+"_f"+E+".webp",v),this.tex(m+"_s"+E+".webp",v),this.tex(m+"_b"+E+".webp",v),this.tex(m+"_d"+E+".webp",{generateMipmaps:!1,minFilter:Fe,magFilter:Fe}),this.tex("soft"+t+"_a.webp"),this.tex("soft"+t+"_n.webp"),this.tex("soft"+t+"_o.webp"),Nl(To+"soft"+t+".bin"+Eo),this.tex("press_a.webp"),this.tex("press_n.webp"),this.tex("press_o.webp"),Nl(To+"press.bin"+Eo)]);e=this.ST[t]={c:_,F:C,S:U,B:w,D:b,soft:this.blocks(G,I,D,O,120),press:this.P||(this.P=this.blocks(H,$,q,Q,100))},e.press.mu.uAl.value=2.3}if(this.want!==t)return;this.cur&&this.cur.soft.vis(0),this.cur=e,e.soft.vis(1);let i=Object.assign({},e.c,Wx[t]);e.c=i,e.soft.mu.uAl.value=i.al||1.35,this.hardSh(i.walls);let s=this.plate.m.uniforms;s.tF.value=e.F,s.tS.value=e.S,s.tB.value=e.B,s.tH.value=e.D,kt.uSun.value.set(...i.sun).normalize(),De.uSunE.value.set(...i.sunE),De.uAmb.value.set(...i.ambE),De.uEx.value=i.ex||1.45,De.uCl.value=i.cl??.4;{let m=i.toon||[[1.03,1,.93],[.6,.6,.8]];kt.uSunC.value.setRGB(...m[0]),kt.uShC.value.setRGB(...m[1])}let r=new N(...i.pos),o=new N(...i.tgt),a=this.cam;a.position.copy(r),a.up.set(0,1,0),a.updateMatrix(),a.updateMatrixWorld(!0),a.lookAt(o),a.updateMatrix(),a.updateMatrixWorld(),a.matrixWorldInverse.copy(a.matrixWorld).invert();let l=o.clone().sub(r).normalize(),c=new N().crossVectors(l,a.up).normalize(),u=new N().crossVectors(c,l),h=Math.tan(i.fov*Math.PI/360);De.uP.value.copy(r),De.uF.value.copy(l),De.uR.value.copy(c),De.uUp.value.copy(u),De.uTn.value.set(h*i.aspect,h);let f=a.near,d=a.far;De.uPZ.value.set((d+f)/(d-f),-2*d*f/(d-f)),this.P0.set(1/(h*i.aspect),0,0,0,0,1/h,0,0,0,0,-(d+f)/(d-f),-2*d*f/(d-f),0,0,-1,0);let g=[9,9,-9,-9],x=new N;for(let m of[-7.75,7.75])for(let p of[-6.75,6.75])for(let v of[0,1.35])x.set(m,v,p).applyMatrix4(a.matrixWorldInverse).applyMatrix4(this.P0),g[0]=Math.min(g[0],x.x),g[1]=Math.min(g[1],x.y),g[2]=Math.max(g[2],x.x),g[3]=Math.max(g[3],x.y);this.bb=g,this.asp=i.aspect,this.setSun(),this.size()}blocks(t,e,i,s,r){let o=[],a=[],l=Object.assign({tA:{value:e},tN:{value:i},tO:{value:s},uSun:kt.uSun,uFire:kt.uFire,uFireOn:kt.uFireOn,uSh:kt.uSh,uShM:kt.uShM,uShOn:kt.uShOn,uHot:{value:0},uAl:{value:1}},De),c=new Ae({vertexShader:Td,fragmentShader:qx,uniforms:l}),u=new Ae({vertexShader:Td,fragmentShader:Yx,colorWrite:!1,side:xn}),h=t._.nv,f=t.v0.c.a.length/3;for(let g=0;g<h;g++){let x=t["v"+g],m=new ss;m.setAttribute("position",new re(x.p.a,3));let p=t._.k,v=new Float32Array(x.u.a.length);for(let C=0;C<v.length;C+=2)v[C]=(x.u.a[C]+g%p)/p,v[C+1]=(x.u.a[C+1]+(g/p|0))/p;m.setAttribute("u",new re(v,2)),m.setAttribute("pi",new re(new Float32Array(x.i.a),1)),m.setIndex(new re(x.f.a,1));let _=new zn(new Float32Array(r*4),4),y=new zn(new Float32Array(r*2),2);_.setUsage(Sr),y.setUsage(Sr),m.setAttribute("io",_),m.setAttribute("iz",y),m.instanceCount=0;let T=new le(m,c),E=new le(m,u);T.frustumCulled=E.frustumCulled=!1,E.layers.set(1),this.scene.add(T,E),o.push(m),a.push(T,E)}return{G:o,nv:h,NP:f,mu:l,b:t,R0:()=>c,n:o.map(()=>0),begin(){this.n.fill(0)},put(g,x,m,p,v,_){let y=o[g%h],T=this.n[g%h]++,E=y.attributes.io.array;E[T*4]=x,E[T*4+1]=m,E[T*4+2]=p,E[T*4+3]=v||0,y.attributes.iz.array[T*2]=_||0},end(){o.forEach((g,x)=>{g.instanceCount=this.n[x],g.attributes.io.needsUpdate=g.attributes.iz.needsUpdate=!0})},vis(g){a.forEach(x=>x.visible=!!g)}}}hardSh(t=[]){this.hm&&(this.hm.removeFromParent(),this.hm.dispose(),this.hm=null);let e=new es(.76,.56,.76),i=new ro(e,new Es({colorWrite:!1}),V*_t),s=0,r=new ue;for(let o=0;o<_t;o++)for(let a=0;a<V;a++)(a===0||o===0||a===V-1||o===_t-1||a%2===0&&o%2===0||t.some(l=>l[0]===a&&l[1]===o))&&i.setMatrixAt(s++,r.makeTranslation(a-7,.28,o-6));i.count=s,i.layers.set(1),i.frustumCulled=!1,this.scene.add(i),this.hm=i}decals(){let t=new ss;t.setAttribute("position",new re(new Float32Array([-1,0,-1,-1,0,1,1,0,1,1,0,-1]),3)),t.setIndex([0,1,2,0,2,3]);let e=160,i=new zn(new Float32Array(e*4),4),s=new zn(new Float32Array(e*4),4);t.setAttribute("io",i),t.setAttribute("ic",s);let r=new le(t,new Ae({vertexShader:$x,fragmentShader:Zx,uniforms:{uT:De.uT},transparent:!0,depthWrite:!1,blending:rs,blendSrc:mi,blendDst:ts}));r.frustumCulled=!1,r.renderOrder=-5,this.scene.add(r),this.dc={g:t,a:i.array,c:s.array,n:0,N:e}}dec(t,e,i,s,r,o){let a=this.dc;if(a.n>=a.N)return;let l=a.n++*4;a.a[l]=t,a.a[l+1]=e,a.a[l+2]=i,a.a[l+3]=s,a.c[l]=r?r[0]:0,a.c[l+1]=r?r[1]:0,a.c[l+2]=r?r[2]:0,a.c[l+3]=o}size(){let t=Ol[ee.L],e=this.cv.clientWidth||innerWidth,i=this.cv.clientHeight||innerHeight,s=Math.min(devicePixelRatio||1,t.mx/Math.min(e,i))*ee.sc,r=this.w=Math.max(2,Math.round(e*s)),o=this.h=Math.max(2,Math.round(i*s));this.dp=s,this.r.setPixelRatio(1),this.r.setSize(r,o,!1);for(let f of["rt","vt"])this[f]&&this[f].dispose();this.bl&&this.bl.forEach(f=>f.dispose());let a=new fi(r,o,An);this.rt=new Xe(r,o,{type:gi,samples:t.ms,depthTexture:a,minFilter:Ne,magFilter:Ne});let l=Math.max(2,Math.round(r*t.vol)),c=Math.max(2,Math.round(o*t.vol));this.vt=new Xe(l,c,{type:gi,depthBuffer:!1}),this.bl=[];let u=r>>1,h=o>>1;for(let f=0;f<t.bl;f++)this.bl.push(new Xe(Math.max(u,2),Math.max(h,2),{type:gi,depthBuffer:!1})),u>>=1,h>>=1;kt.uPx.value=1/o,this.lay()}lay(){if(!this.bb)return;let{w:t,h:e,dp:i,bb:s}=this,r=this.in,o=r.l*i,a=t-r.r*i,l=r.t*i,c=e-r.b*i,u=this.asp,h=Math.min((a-o)/((s[2]-s[0])*u),(c-l)/(s[3]-s[1]));(t>e*1.05||r.cv)&&(h=Math.max(h,e*.503));let f=(o+a)/2,d=(l+c)/2,g=u*h*2/t,x=h*2/e,m=f/t*2-1-(s[0]+s[2])/2*g,p=1-d/e*2-(s[1]+s[3])/2*x;x>=1&&(p=qt(p,1.004-x,x-1.004)),g>=1&&(m=qt(m,1.004-g,g-1.004)),this.L0=[g,x,m,p],this.lw=qt(h/420,.55,2.6)}view(t){let e=this.L0;if(!e)return;let i=this.zoom;i.k+=(i.to-i.k)*Math.min(1,t*4.5);let s=this.V3||(this.V3=new N),[r,o,a,l]=e;if(i.k>.002){s.set(i.x,.5,i.y).applyMatrix4(this.cam.matrixWorldInverse).applyMatrix4(this.P0);let p=1+i.k*(i.m||.9),v=s.x*r*p,_=s.y*o*p;a=hn(a,-v,Math.min(1,i.k)),l=hn(l,-_+(i.oy||0),Math.min(1,i.k)),r*=p,o*=p}this.shk=Math.max(0,this.shk-t*1.9);let c=this.shk*this.shk*(this.noShake?0:1),u=ls()/1e3,h=(Math.sin(u*71)+Math.sin(u*43+1))*.0075*c,f=(Math.sin(u*63+2)+Math.sin(u*37))*.01*c;a+=h,l+=f;let d=De.uS.value,g=this.post.m.uniforms.uMv.value;this.fr>2&&!this.cut?g.set((a-d.z)*.25,(l-d.w)*.25).clampLength(0,.02):g.set(0,0),this.cut=0,d.set(r,o,a,l);let x=this.P0.elements,m=this.cam.projectionMatrix.elements;for(let p=0;p<16;p+=4)m[p]=x[p]*r+x[p+3]*a,m[p+1]=x[p+1]*o+x[p+3]*l,m[p+2]=x[p+2],m[p+3]=x[p+3];this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert()}scr(t,e,i){let s=(this.V4||(this.V4=new N)).set(t,e,i).applyMatrix4(this.cam.matrixWorldInverse).applyMatrix4(this.cam.projectionMatrix);return[(s.x*.5+.5)*this.w/this.dp,(.5-s.y*.5)*this.h/this.dp]}wave(t,e,i){this.wv.length>5&&this.wv.shift(),this.wv.push({x:t,z:e,t:0,k:i})}draw(t){let e=this.r,i=Ol[ee.L];if(!this.cur)return;this.fr++,kt.uT.value+=t,e.info.reset(),this.dc.g.instanceCount=this.dc.n,this.dc.g.attributes.io.needsUpdate=this.dc.g.attributes.ic.needsUpdate=!0,this.dc.n=0,this.view(t),this.parts.update(t),e.setRenderTarget(this.srt),e.clear(!1,!0,!1),e.render(this.scene,this.scam),e.setRenderTarget(this.rt),e.clear(!0,!0,!1),this.plate.m.uniforms.uDim.value=1,this.plate.draw(e,this.rt),e.render(this.scene,this.cam);let s=this.booms.length>0;if(s){let h=this.vol.m.uniforms;h.tD.value=this.rt.depthTexture,h.uFr.value=this.fr%64,this.vol.draw(e,this.vt)}if(this.dim<1){let h=this.dq||(this.dq=new xi("uniform float k;void main(){gl_FragColor=vec4(.010,.008,.022,k);}",{k:{value:0}},{transparent:!0,blending:Li}));h.m.uniforms.k.value=(1-this.dim)*.92,h.draw(e,this.rt)}this.front&&this.front(e,t);let r=this.rt.texture,o=this.w,a=this.h,l=this.scT,c=this.scU;this.bl.forEach((h,f)=>{l.m.uniforms.t.value=r,l.m.uniforms.px.value.set(1/o,1/a),l.m.uniforms.k.value=f?0:1,l.draw(e,h),f===0&&s&&this.volB(e,h),r=h.texture,o=h.width,a=h.height});for(let h=this.bl.length-1;h>0;h--){let f=this.bl[h];c.m.uniforms.t.value=f.texture,c.m.uniforms.px.value.set(1/f.width,1/f.height),c.m.uniforms.k.value=.82,c.draw(e,this.bl[h-1])}let u=this.post.m.uniforms;u.tC.value=this.rt.texture,u.tV.value=this.vt.texture,u.tB.value=this.bl[0].texture,u.uAsp.value=this.w/this.h,u.uVol.value=s?1:0,this.flash=Math.max(0,this.flash-t*3.2),u.uFlash.value=this.flash*this.flash*(this.noFlash?.1:.5);for(let h=0;h<6;h++){let f=this.wv[h],d=u.uW.value[h];if(!f){d.w=0;continue}f.t+=t;let g=f.t/.42;if(g>=1){this.wv.splice(h,1),h--;continue}let x=this.scr(f.x,.3,f.z),m=this.L0[1]*.077;d.set(x[0]*this.dp/this.w,1-x[1]*this.dp/this.h,(1-(1-g)*(1-g))*f.k*m*.55,.012*(1-g)*(1-g))}this.post.draw(e,null)}volB(t,e){let i=this.vB||(this.vB=new xi("varying vec2 vU;uniform sampler2D t;void main(){vec4 v=texture2D(t,vU);float l=max(v.r,max(v.g,v.b));gl_FragColor=vec4(min(v.rgb,vec3(6.))*smoothstep(.9,2.2,l)*.75,0.);}",{t:{value:null}},{blending:rs,blendSrc:mi,blendDst:mi}));i.m.uniforms.t.value=this.vt.texture,i.draw(t,e)}};var Rn=Ir.prototype,lt=Math.random,Cd=[0,Math.PI,Math.PI/2,0,-Math.PI/2],t_=-.4,kl=1.36,e_={1:"i_fire",2:"i_bomb",3:"i_speed",4:"i_kick",5:"i_pierce",6:"i_max",7:"i_glove",8:"i_remote",9:"i_line",10:"i_skull",11:"i_wall"},rn=n=>n%V-7,on=n=>(n/V|0)-6;Rn.vari=n=>{let t=Math.imul(n*7919+13,2654435761)>>>0;return[(t>>>8)%4,(t>>>12)%4*Math.PI/2]};Rn.reset=function(){this.sm.fill(0),this.em.fill(0);for(let n of this.bombs.values())n.g.removeFromParent();this.bombs.clear();for(let n of this.items.values())n.g.removeFromParent();this.items.clear();for(let n of this.brk)this.endBrk(n);this.brk=[],this.booms=[],this.wv=[];for(let n of this.rigs.values())n.free();this.rigs.clear(),this.parts.L.length=0,this.pr={},this.hop={},this.zoom.to=0,this.zoom.k=0,this.cut=1,this.shk=0,this.tr={}};Rn.endBrk=function(n){n.m.removeFromParent(),n.m.geometry.dispose(),n.m.material.dispose()};Rn.smash=function(n,t,e,i){let s=i?this.cur.press:this.cur.soft,[r,o]=this.vari(n),a=r%s.nv,l=s.NP,c=s.G[a];if(i||this.brk.length>=(ee.L>=2?12:6)){for(let b=0;b<(i?10:6);b++)this.chip(rn(n),.4,on(n),i?[.5,.5,.52]:null);if(i||this.brk.length>=12)return}let u=new tn;for(let b of["position","u","pi"])u.setAttribute(b,c.attributes[b]);u.setIndex(c.index);let h=[],f=[],d=[],g=[],x=s.b["v"+a].c.a,m=s.b["v"+a].h.a,p=rn(n)-(t-7),v=on(n)-(e-6),_=Math.hypot(p,v)||1;p/=_,v/=_;let y=Math.cos(o),T=Math.sin(o);for(let b=0;b<l;b++){let I=x[b*3],D=x[b*3+1],O=x[b*3+2];d.push(new N(I,D,O));let G=y*I+T*O,$=-T*I+y*O;h.push(new ve(G,D,$,1));let q=new vn().setFromAxisAngle(new N(0,1,0),o);f.push(new ve(q.x,q.y,q.z,q.w));let Q=1.5+lt()*2.6;g.push({x:G,y:D,z:$,vx:p*Q+G*(2.2+lt()*2)+(lt()-.5)*1.2,vy:1.6+D*3.2+lt()*2.4,vz:v*Q+$*(2.2+lt()*2)+(lt()-.5)*1.2,q,w:new N(lt()-.5,lt()-.5,lt()-.5).multiplyScalar(17),h:m[b*3+1],n:0})}let E=new le(u,new Ae({vertexShader:s.R0().vertexShader,fragmentShader:s.R0().fragmentShader,defines:{BRK:1,NP:l},uniforms:Object.assign({},s.mu,{uA:{value:h},uB4:{value:f},uC:{value:d},uO:{value:new N(rn(n),0,on(n))},uRot:{value:0},uHot:{value:1}})}));E.frustumCulled=!1,this.scene.add(E),this.brk.push({m:E,ps:g,uA:h,uB:f,t:0,c:n});let C=rn(n),U=on(n);for(let b=0;b<9;b++)this.chip(C+(lt()-.5)*.6,.2+lt()*.6,U+(lt()-.5)*.6);let w=this.cur.c.dust||[.62,.4,.27];for(let b=0;b<6;b++)this.parts.add({x:C+(lt()-.5)*.7,y:.2+lt()*.4,z:U+(lt()-.5)*.7,vx:p*1+(lt()-.5)*1.6,vy:.5+lt()*.8,vz:v*1+(lt()-.5)*1.6,l:.65+lt()*.5,s:.22,s1:.62+lt()*.25,k:6,c:w,a:.5,dr:2.6,w:(lt()-.5)*1.5,fi:.05})};Rn.chip=function(n,t,e,i){i=i||this.cur.c.chip||[.58,.27,.15];let s=.6+lt()*.6;this.parts.add({x:n,y:t,z:e,vx:(lt()-.5)*7,vy:2+lt()*4.5,vz:(lt()-.5)*7,l:.5+lt()*.5,s:.025+lt()*.045,k:4,c:i.map(r=>r*s),g:15,b:.35,w:(lt()-.5)*20,fl:14,f:1,fo:4})};Rn.updBrk=function(n){let t=new vn,e=new N;for(let i=this.brk.length-1;i>=0;i--){let s=this.brk[i];s.t+=n,s.m.material.uniforms.uHot.value=Math.max(0,1-s.t*1.9);let r=1-qt((s.t-.75)/.45,0,1);if(r<=0){this.endBrk(s),this.brk.splice(i,1);continue}s.ps.forEach((o,a)=>{o.vy-=16*n,o.x+=o.vx*n,o.y+=o.vy*n,o.z+=o.vz*n;let l=o.h*.9;o.y<l&&(o.y=l,o.vy<0&&(o.vy*=-.32),o.vx*=.72,o.vz*=.72,o.w.multiplyScalar(.62));let c=o.w.length();c>.01&&(t.setFromAxisAngle(e.copy(o.w).divideScalar(c),c*n),o.q.premultiply(t)),s.uA[a].set(o.x,o.y,o.z,r),s.uB[a].set(o.q.x,o.q.y,o.q.z,o.q.w)})}};Rn.boom=function(n,t,e){let i=ls();this.booms.push({x:n.x,y:n.y,arms:e,t:i,p:n.p,sd:lt()*9});let s=n.x-7,r=n.y-6,o=Math.max(...e),a=qt(.42+o*.05,0,.75);this.shk=Math.min(1,this.shk+a),this.flash=Math.min(1,this.flash+.34),this.wave(s,r,Math.min(5,1.6+o*.6));let l=this.parts,c=ee.L>=2?1:.55;for(let u=0;u<26*c;u++){let h=lt()*6.3,f=3+lt()*8;l.add({x:s,y:.4,z:r,vx:Math.cos(h)*f,vy:2+lt()*7,vz:Math.sin(h)*f,l:.35+lt()*.5,s:.018+lt()*.02,k:1,st:.045,c:[6,2.6+lt()*1.5,.6],g:13,dr:1.4,b:.4})}for(let u=1;u<5;u++)for(let h=1;h<=e[u];h++)for(let f=0;f<4*c;f++){let d=2+lt()*5;l.add({x:s+jt[u]*h+(lt()-.5)*.6,y:.2+lt()*.5,z:r+ie[u]*h+(lt()-.5)*.6,vx:jt[u]*d+(lt()-.5)*1.5,vy:1+lt()*4,vz:ie[u]*d+(lt()-.5)*1.5,l:.4+lt()*.7,s:.014+lt()*.02,k:1,st:.04,c:[5,1.7+lt(),.35],g:7,dr:1.6,t0:0})}for(let u of t){this.sm[u]=Math.min(1,this.sm[u]+.72),this.em[u]=1;for(let h=0;h<2*c;h++)l.add({x:rn(u)+(lt()-.5)*.8,y:.3+lt()*.4,z:on(u)+(lt()-.5)*.8,vx:(lt()-.5)*.5,vy:.7+lt()*1.1,vz:(lt()-.5)*.5,l:.8+lt()*.9,s:.012+lt()*.012,k:0,add:1,c:[4,1.1,.2],a:1,sw:6,dr:.4})}};var Rd=120,n_=104,Dh=8;Rn.flames=function(n){let t=this.fl,e=this.fg,i=ls(),s=this.booms.length,r=0;if(s||this.hadF){t.fill(0);for(let l=this.booms.length-1;l>=0;l--){let c=this.booms[l],u=i-c.t;if(u>1500){this.booms.splice(l,1);continue}let h=Yn*Ze,f=u<60?.75+.25*u/60:u<h*.62?1:Math.max(0,1-(u-h*.62)/(h*.55)),d=qt(1-u/(h*.95),0,1),g=qt((u-140)/240,0,1)*qt(1-(u-520)/900,0,1),x=(y,T,E,C)=>{if(y<0||T<0||y>=Rd||T>=n_)return;let U=(T*Rd+y)*4,w=E*f*255;w>t[U]&&(t[U]=w);let b=E>.05?d*255:0;b>t[U+1]&&(t[U+1]=b);let I=C*g*255;I>t[U+2]&&(t[U+2]=I)},m=(c.x+.5)*Dh-.5,p=(c.y+.5)*Dh-.5,_=5.2*(1+.35*Math.max(0,1-u/160));for(let y=-8;y<=8;y++)for(let T=-8;T<=8;T++){let E=Math.hypot(T,y)/_;E<1.5&&x(Math.round(m+T),Math.round(p+y),qt((1.25-E)*1.6,0,1),qt((1.45-E)*1.2,0,1))}for(let y=1;y<5;y++){let T=c.arms[y];if(!T)continue;let E=(T+.36)*Dh*Math.min(1,1-Math.pow(1-Math.min(1,u/95),2.2)+.12);for(let C=2;C<E;C++){let U=qt((E-C)/5,0,1),w=3.35*(.45+.55*Math.sqrt(U))*(1+.1*Math.sin(C*.8+c.sd+i*.02));for(let b=-4;b<=4;b++){let I=Math.abs(b)/w;if(I<1.35){let D=Math.round(m+jt[y]*C+ie[y]*b),O=Math.round(p+ie[y]*C+jt[y]*b);x(D,O,qt((1.22-I)*1.7,0,1)*(.86+.14*U),qt((1.35-I)*1.2,0,1)*.9)}}}}}this.hadF=s,this.tFl.needsUpdate=!0}let o=[];for(let l of this.booms){let c=i-l.t,u=Yn*Ze,h=(c<40?1.5:c<u*.6?1.05:Math.max(0,1.05*(1-(c-u*.6)/(u*.7))))*(.88+.12*Math.sin(i*.05+l.sd)+.06*Math.sin(i*.13));if(!(h<=.01)){o.push([l.x,l.y,h*.8,1,.42,.11]);for(let f=1;f<5;f++)for(let d=1;d<=l.arms[f];d++)c>d*12&&o.push([l.x+jt[f]*d,l.y+ie[f]*d,h*.42,1,.4,.1])}}for(let l of this.bombs.values())l.hot>.02&&o.push([l.g.position.x+7,l.g.position.z+6,l.hot*.38,1,.16,.05]);if(o.length||this.hadL){this.hadL=o.length;let l=this.fc||(this.fc=new Float32Array(2907*3));l.fill(0);for(let[c,u,h,f,d,g]of o){let x=(c+2.5)*3,m=(u+2.5)*3,p=h>.5?11:8;for(let v=Math.max(0,Math.ceil(m-p));v<=Math.min(50,m+p);v++)for(let _=Math.max(0,Math.ceil(x-p));_<=Math.min(56,x+p);_++){let y=((_-x)**2+(v-m)**2)/9,T=1-y*9/(p*p);if(T<=0)continue;let E=h*T*T/(.35+y*1.5),C=(v*57+_)*3;l[C]+=E*f,l[C+1]+=E*d,l[C+2]+=E*g}}for(let c=0,u=0;c<l.length;c+=3,u+=4)e[u]=Math.min(255,Math.sqrt(l[c]/6)*255),e[u+1]=Math.min(255,Math.sqrt(l[c+1]/6)*255),e[u+2]=Math.min(255,Math.sqrt(l[c+2]/6)*255);this.tFg.needsUpdate=!0}let a=0;for(let l=0;l<V*_t;l++)this.sm[l]>0&&(this.sm[l]=Math.max(0,this.sm[l]-n*.022),a=1),this.em[l]>0&&(this.em[l]=Math.max(0,this.em[l]-n*.6),a=1),this.mk[l*4]=this.sm[l]*255,this.mk[l*4+1]=this.em[l]*255;a&&(this.tMk.needsUpdate=!0)};Rn.prop=function(n){let t=new gn,e=bd();for(let i of n){let s=this.pg[i],r=new le(s,e.body);if(t.add(r),i!=="band"){t.add(new le(s,e.line));let o=new le(s,this.pshm||(this.pshm=Pl({},{STAT:1})));o.layers.set(1),t.add(o)}}for(let i of t.children)i.frustumCulled=!1;return this.scene.add(t),{g:t,m:e}};Rn.bombAt=function(n,t){if(n.held)return[n.x,n.y,0];if(n.air){let e=qt((t-n.at0)/Math.max(1,n.air-n.at0),0,1),i=n.x-n.fx,s=n.y-n.fy,r=n.pdir;jt[r]&&Math.sign(i)!==jt[r]&&i&&(i+=jt[r]*(V-2)),ie[r]&&Math.sign(s)!==ie[r]&&s&&(s+=ie[r]*(_t-2));let o=n.fx+i*e,a=n.fy+s*e,l=(h,f)=>h<.4?h+f-2:h>f-1.4?h-f+2:h;o=l(o,V),a=l(a,_t);let c=Math.max(Math.abs(i),Math.abs(s)),u=n.thr?1.15:0;return[o,a,Math.sin(e*Math.PI)*(.7+c*.28)+u*(1-e)]}if(n.mv){let e=qt((t-n.mt)/Bo,0,1);return[hn(n.px,n.x,e),hn(n.py,n.y,e),0]}if(n.bt){let e=qt((t-n.bt)/12,0,1);return[hn(n.px,n.x,e),hn(n.py,n.y,e),0]}return[n.x,n.y,0]};Rn.sync=function(n,t,e){n.chars=e;let i=n.s,s=n.ft,r=ls()/1e3,o=this.parts,a=this.cur.soft,l=this.cur.press;a.begin(),l.begin();let c=0;for(let v=0;v<V*_t;v++){let _=i.g[v],y=_===un?255:0;if(this.occ[v*4]!==y&&(this.occ[v*4]=y,c=1),_===un){let[T,E]=this.vari(v);a.put(T,rn(v),on(v),E,0,0)}else if(_===$n){let[T,E]=this.vari(v);this.pr[v]==null&&(this.pr[v]=r);let C=r-this.pr[v];l.put(T,rn(v),on(v),E,0,C<.22?Math.sin(C/.22*Math.PI)*.8*(1-C/.22):0)}}c&&(this.tOcc.needsUpdate=!0);{let v=P.map,_="";if(v){let y=v.hasBelt?Math.floor(Math.max(0,s)/rc)%2:0;if(_=P.seed+"|"+P.stage+"|"+y+"|"+(v.hasBelt?1:0),_!==this.kq){this.kq=_;let T=this.kd;if(T.fill(0),v.hasBelt)for(let E=0;E<V*_t;E++)v.belt[E]&&(T[E*4]=Vo(v.belt[E],Math.max(0,s))*63.75);for(let E of v.warps)for(let C of[E[1]*V+E[0],E[3]*V+E[2]])T[C*4+2]=255;this.tKd.needsUpdate=!0}if(t>0){for(let T of v.warps)for(let[E,C]of[[T[0],T[1]],[T[2],T[3]]])if(lt()<t*16){let U=lt()*6.3;o.add({x:E-7+Math.cos(U)*.36,y:.05,z:C-6+Math.sin(U)*.36,vx:-Math.sin(U)*.5,vy:.9+lt()*.8,vz:Math.cos(U)*.5,l:.8+lt()*.4,s:.022+lt()*.02,k:0,add:1,c:[.35,1.5,3.6],a:1,dr:.3})}}}}let u=Math.floor((s-Ye)/Hi);if(!uc(i))for(let v=Math.max(0,u);v<u+6&&v<Zn.length;v++){let _=Zn[v];if(i.g[_]===$n||i.g[_]===Dn)continue;let y=(Ye+v*Hi-s)/46;if(y<0||y>1)continue;let[T,E]=this.vari(_);l.put(T,rn(_),on(_),E,y*y*9+y*1.5,0),this.dec(rn(_),on(_),.62-.2*y,0,null,.75*(1-y*.8)),this.dec(rn(_),on(_),.66,1,[1.6,.25,.12],.8*(1-y)+.15)}a.end(),l.end();let h=this.dg,f=this.dgOn,d=this.dv||(this.dv=new Float32Array(V*_t*2));d.fill(0);let g=0,x=new Set;for(let v of i.bombs){x.add(v.id);let _=this.bombs.get(v.id),y=v.gh?"bombg":v.p&&v.rc?"bombpr":v.p?"bombp":v.rc?"bombr":"bomb";(!_||_.ty!==y)&&(_&&_.g.removeFromParent(),_=Object.assign(this.prop(y==="bombg"?[y]:[y,"band"]),{ty:y,t:0,r:0,hot:0}),this.bombs.set(v.id,_),_.pop=0),_.t+=t;let T=v.held?1e3:v.tk-s,[E,C,U]=this.bombAt(v,s);if(v.air&&!v.held){let H=.5+.5*Math.sin(r*26);this.dec(v.x-7,v.y-6,.5+.05*H,1,[2.6,.75+H*.5,.18],.95)}if(v.held){let H=this.rigs.get(v.held);if(H){let ot=H.top;E=ot.x+7,C=ot.z+6,U=ot.y}}let w=_.g,b=E-7,I=C-6;if(v.mv||v.air&&!v.held){let H=b-w.position.x,ot=I-w.position.z;Math.abs(H)+Math.abs(ot)<1.2&&(w.rotation.x+=ot*2.4,w.rotation.z-=H*2.4),v.mv&&lt()<t*26&&o.add({x:b-H*4,y:.12,z:I-ot*4+.1,vx:(lt()-.5)*.6,vy:.3+lt()*.4,vz:(lt()-.5)*.6,l:.38,s:.1,s1:.3,k:6,c:[.62,.55,.42],a:.42,dr:2})}else w.rotation.x*=.8,w.rotation.z*=.8;w.position.set(b,U,I);let D=v.rc&&!v.held?0:qt(1-T/gs,0,1);_.ph=(_.ph||0)+t*(7+D*D*17);let O=_.t<.22?1+.32*Math.sin(_.t/.22*Math.PI)*(1-_.t/.22)-(_.t<.05?(1-_.t/.05)*.6:0):1,G=Math.sin(_.ph)*(.035+.06*D*D),$=T<7&&T>=0?1+(7-T)/7*.28:1,q=1.12*O*$;w.scale.set(q*(1+G),q*(1-G*.8),q*(1+G));let Q=v.held||v.rc?0:Math.pow(qt(1-T/42,0,1),1.4)*(.6+.4*Math.sin(_.ph*1.4));if(_.hot=.1+Q*.9,_.m.u.uFlashC.value.setRGB(1.7,.34,.12),_.m.u.uFlash.value=Q*.62,this.dec(b,I,.5-Math.min(.2,U*.06),0,null,.62*(1/(1+U*.8))),!v.rc&&!v.held&&ee.L>0){for(_.sp=(_.sp||0)+t*(26+D*40);_.sp>1;){_.sp--;let H=lt()*6.3;o.add({x:b+.02,y:U+.8*q,z:I-.02,vx:Math.cos(H)*(.6+lt()*1.4),vy:.8+lt()*2,vz:Math.sin(H)*(.6+lt()*1.4),l:.14+lt()*.18,s:.012+lt()*.01,k:1,st:.05,c:[5,3,.9],g:5})}lt()<t*6&&o.add({x:b,y:U+.8*q,z:I,vx:.1,vy:.6,vz:0,l:.6,s:.05,s1:.16,k:6,c:[.8,.8,.8],a:.25,dr:1})}if(!v.held&&!v.air){let H=v.rc?.3:.22+.78*Math.pow(qt(1-T/75,0,1),1.2)*(.78+.22*Math.sin(_.ph*1.2)),ot=v.rc?0:qt(1-T/60,0,1),pt=v.x,wt=v.y,Yt=Qt=>{H>d[Qt*2]&&(d[Qt*2]=H,d[Qt*2+1]=Math.max(d[Qt*2+1],ot)),g=1};Yt(wt*V+pt);for(let Qt=1;Qt<5;Qt++)for(let de=1;de<=v.f;de++){let ne=pt+jt[Qt]*de,K=wt+ie[Qt]*de;if(ne<0||K<0||ne>=V||K>=_t)break;let tt=K*V+ne,mt=i.g[tt];if(mt===Dn||mt===$n||mt===un||(Yt(tt),i.bombs.some(Lt=>Lt!==v&&!Lt.air&&Lt.x===ne&&Lt.y===K)))break}}}for(let[v,_]of this.bombs)x.has(v)||(_.g.removeFromParent(),this.bombs.delete(v));if(g||f){for(let v=0;v<V*_t;v++){let _=d[v*2]*255,y=d[v*2+1]*255;h[v*4]=_,h[v*4+1]=y}this.tDg.needsUpdate=!0}this.dgOn=g;let m=new Set;for(let v=0;v<V*_t;v++){let _=i.it[v];if(!_||i.g[v])continue;let y=v*20+_;m.add(y);let T=this.items.get(y);if(!T){T=Object.assign(this.prop([e_[_]]),{t:0,c:v,k:_}),this.items.set(y,T);let b=zs(nc[_]);for(let I=0;I<7;I++){let D=lt()*6.3;o.add({x:rn(v),y:.4,z:on(v),vx:Math.cos(D)*2,vy:1+lt()*2,vz:Math.sin(D)*2,l:.45,s:.07,k:2,c:b.map(O=>O*2+.4),dr:3,w:3})}}T.t+=t;let E=T.t,C=E<.32?1.18*Math.sin(Math.min(1,E/.2)*1.57)-.18*qt((E-.2)/.12,0,1):1,U=_===10;T.g.position.set(rn(v),.36+.05*Math.sin(r*3+v)+(E<.4?Math.sin(E/.4*3.14)*.35:0)+((v/V|0)===_t-2?.2:0),on(v)+((v/V|0)===_t-2?-.06:.1)),T.g.rotation.set(-.62,.32*Math.sin(r*1.8+v),U?.08*Math.sin(r*9):0,"XYZ"),T.g.scale.setScalar(1.12*C);let w=zs(nc[_]);this.dec(rn(v),on(v),.4,0,null,.42),this.dec(rn(v),on(v),.5+.02*Math.sin(r*4+v),1,w.map(b=>b*1.7+.1),U?.5:.8),!U&&lt()<t*1.5&&o.add({x:rn(v)+(lt()-.5)*.7,y:.3+lt()*.5,z:on(v)+(lt()-.5)*.6,vx:0,vy:.35,vz:0,l:.6,s:.05,k:2,c:w.map(b=>b*1.6+.7),fi:.15,w:1})}for(let[v,_]of this.items)m.has(v)||(_.g.removeFromParent(),this.items.delete(v));let p=new Set;for(let v of n.chars)p.add(v.pid),this.chr(v,t,r);for(let[v,_]of this.rigs)p.has(v)||(_.free(),this.rigs.delete(v));this.updBrk(t),this.flames(t)};Rn.rig=function(n){let t=this.rigs.get(n.pid);return(!t||t.who!==n.who)&&(t&&t.free(),t=new Bs(this.chars,n.who,ee.L<2),t.tilt=new gn,t.tilt.rotation.x=t_,t.tilt.add(t.g),t.tilt.scale.setScalar(kl),this.scene.add(t.tilt),t.m.u.uZb.value=.55,t.top=new N,this.rigs.set(n.pid,t),t.yaw=0,t.exb="n",t.bo=0),t};Rn.chr=function(n,t,e){let i=this.rig(n);n.al&&i.dd&&(i.dd=0,i.act=null,i.expr("happy",1.2),this.dead[n.pid]=0,i.tilt.visible=!0);let s=n.x-7,r=n.y-6,o=0;if(!n.al&&!n.gh){i.dd||(i.dd=1e-4,i.play("die"),i.expr("ko",99),i.dx=s,i.dz=r),i.dd+=t;let g=i.dd;i.tilt.position.set(i.dx,0,i.dz);let x=qt((g-1.35)/.3,0,1);if(i.tilt.scale.setScalar(kl*(1-x)),x>=1&&!i.gone){i.gone=1;for(let m=0;m<9;m++){let p=m/9*6.3;this.parts.add({x:i.dx,y:.35,z:i.dz,vx:Math.cos(p)*1.6,vy:.7,vz:Math.sin(p)*1.6,l:.55,s:.14,s1:.34,k:6,c:[.95,.95,1],a:.7,dr:3})}}i.gone||this.dec(i.dx,i.dz,.44*(1-x),0,null,.5),i.tilt.visible=!i.gone,i.m.u.uFlash.value=g<.12?.9:0,i.m.u.uFlashC.value.setRGB(1.3,1.1,.8),i.g.rotation.y+=(Cd[3]-i.g.rotation.y)*Math.min(1,t*10),i.update(t,{});return}i.gone=0;let c=(n.win?0:Cd[n.d]??0)-i.g.rotation.y;c-=Math.round(c/6.2832)*6.2832,i.g.rotation.y+=c*Math.min(1,t*18);let u=n.mv?1:0;n.win&&(i.g.rotation.y+=(0-i.g.rotation.y)*Math.min(1,t*12));let h=n.gh?.75:1;i.tilt.scale.setScalar(kl*h),i.tilt.position.set(s,o,r),i.update(t,{speed:u&&!n.slip?1:u*.3,cad:10+(n.spd||0)*1.1,carry:n.carry,slide:n.slip?1:0,up:.24}),u&&!n.gh&&(i.st=(i.st||0)+t*(n.slip?16:7),i.st>1&&(i.st=0,this.parts.add({x:s-jt[n.d]*.2+(lt()-.5)*.15,y:.06,z:r-ie[n.d]*.2+.05,vx:-jt[n.d]*.5+(lt()-.5)*.3,vy:.25+lt()*.25,vz:-ie[n.d]*.5,l:.4,s:.07,s1:.2,k:6,c:n.ice?[.9,.96,1]:[.66,.58,.42],a:.38,dr:2})));let f=i.m.u;if(f.uGhost.value=n.gh||n.iv&&Math.sin(e*26)>0?.5:0,n.cu)f.uFlashC.value.setRGB(.42,.12,.62),f.uFlash.value=.3+.18*Math.sin(e*9),lt()<t*8&&this.parts.add({x:s+(lt()-.5)*.5,y:.7+lt()*.4,z:r,vx:(lt()-.5)*.3,vy:.6,vz:0,l:.7,s:.1,s1:.24,k:6,c:[.42,.18,.62],a:.6});else{let g=i.fl||0;i.fl=Math.max(0,g-t*4),f.uFlashC.value.setRGB(...i.flc||[1.3,1.2,1]),f.uFlash.value=g*.75}let d=n.cu?"angry":n.danger?"shock":n.carry?"grin":"n";i.exT<=0&&i.ex!==d&&!i.hold&&i.expr(d,0),i.exb!==d&&i.exT>50,i.exb=d,i.top.set(s,.98*kl*h,r-.42),!n.gh&&(this.dec(s,r,.44,0,null,.55),this.dec(s,r,n.me?.56:.47,n.me?2:1,zs(n.col).map(g=>g*1.7+.03),n.me?1:.55))};var Bl=class{constructor(t){this.g=t,this.s=new ni,this.c=new di(0,1,1,0,1,9e3),this.c.position.set(0,0,4e3),this.m=new Map,this.L=[],this.on=!1,this.pc={},t.front=(e,i)=>this.draw(e,i)}set(t,e){this.pn=e||[],this.L=t||[],this.on=this.L.length>0}panels(){this.pm=this.pm||[];let t=this.H();for(let e=0;e<Math.max(this.pn.length,this.pm.length);e++){let i=this.pm[e],s=this.pn[e];if(i||(i=new le(new Cs(1,1),new Ae({uniforms:{c:{value:new Wt},z:{value:new Jt},r:{value:20},b:{value:4},nm:{value:.6},t:{value:0}},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 v;uniform vec3 c;uniform vec2 z;uniform float r,b,nm,t;void main(){vec2 p=(v-.5)*z;vec2 q=abs(p)-z*.5+r;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;float a=1.-smoothstep(-1.,0.,d);if(a<.01)discard;
 vec2 o=(v-vec2(.5,.62))*z;float an=atan(o.y,o.x)*6./3.14159+t*.06;float ray=smoothstep(.46,.54,abs(fract(an)-.5)*2.);float l=length(o)/z.y;vec3 x=mix(c*1.12+.05,c*.62,smoothstep(.0,.75,l));x=mix(x,x*1.16+.012,ray*(1.-smoothstep(.1,.7,l)));float y=1.-v.y;x=mix(x,c*.20+vec3(.004,.003,.010),smoothstep(nm-.004,nm+.004,y)*.0);x=mix(x,c*.9+.02,smoothstep(-b-.6,-b+.6,d));gl_FragColor=vec4(x,a);}`,transparent:!0,depthWrite:!1})),i.position.z=-3e3,i.renderOrder=-9,this.s.add(i),this.pm[e]=i),i.visible=!!s,!s)continue;let r=i.material.uniforms;i.scale.set(s.w,s.h,1),i.position.set(s.x+s.w/2,t-s.y-s.h/2,-3e3),r.c.value.set(s.c),r.z.value.set(s.w,s.h),r.r.value=s.r,r.b.value=s.b,r.t.value=performance.now()/1e3}}rig(t){let e=this.m.get(t.id);return(!e||e.who!==t.who)&&(e&&e.free(),e=new Bs(this.g.chars,t.who,!1),e.tl=new gn,e.tl.rotation.x=.1,e.tl.add(e.g),e.g.children.forEach(i=>{i.layers.mask===2&&(i.visible=!1)}),this.s.add(e.tl),this.m.set(t.id,e),e.nw=1,e.m.u.uLw.value=1.7),e}say(t,e,i,s=1.4){let r=this.m.get(t);r&&(r.expr(e,s),i&&r.play(i))}light(t){let e=[kt.uShOn.value,kt.uFireOn.value,kt.uPx.value,kt.uSunC.value.clone(),kt.uShC.value.clone(),kt.uSun.value.clone()];kt.uShOn.value=0,kt.uFireOn.value=0,kt.uSunC.value.setRGB(1.03,1,.95),kt.uShC.value.setRGB(.66,.62,.82),kt.uSun.value.set(-.45,.62,.62).normalize(),t(),kt.uShOn.value=e[0],kt.uFireOn.value=e[1],kt.uPx.value=e[2],kt.uSunC.value.copy(e[3]),kt.uShC.value.copy(e[4]),kt.uSun.value.copy(e[5])}draw(t,e){let i=new Set;for(let o of this.L){i.add(o.id);let a=this.rig(o);a.tl.position.set(o.x,this.H()-o.y,o.z||0),a.tl.scale.setScalar(o.s),o.flip&&(a.tl.scale.x*=-1),a.g.rotation.y=o.yaw||0,o.act&&a.ak!==o.act&&(a.ak=o.act,a.play(o.act)),o.act||(a.ak=""),o.ex&&a.exT<=0&&a.expr(o.ex,0),a.update(Math.min(e,.05),{carry:o.carry}),a.m.u.uFlashC.value.setRGB(.02,.015,.05),a.m.u.uFlash.value=o.dim||0}for(let[o,a]of this.m)i.has(o)||(a.free(),a.tl.removeFromParent(),this.m.delete(o));if(!this.on)return;let s=this.g.cv.clientWidth,r=this.H();this.c.left=0,this.c.right=s,this.c.top=r,this.c.bottom=0,this.c.updateProjectionMatrix(),this.panels(),this.light(()=>{kt.uPx.value=1/this.g.h,t.setRenderTarget(this.g.rt),t.clear(!1,!0,!1),t.render(this.s,this.c)})}H(){return this.g.cv.clientHeight}face(t,e="n",i=192){let s=t+e+i;if(this.pc[s])return this.pc[s];let r=this.g,o=r.r,a=new Bs(r.chars,i_[t],!1),l=new ni;l.add(a.g),a.expr(e,99),a.bl=9;for(let m=0;m<40;m++)a.bl=9,a.update(1/30,{});a.g.rotation.y=.28,a.m.u.uLw.value=2.2;let c=new di(-.4,.4,.4,-.4,.1,20);c.position.set(0,.8,8),c.updateMatrixWorld();let u=new Xe(i,i,{samples:4}),h=o.getClearAlpha();this.light(()=>{kt.uPx.value=1/i,o.setRenderTarget(u),o.setClearAlpha(0),o.clear(),o.render(l,c)}),o.setClearAlpha(h);let f=new Uint8Array(i*i*4);o.readRenderTargetPixels(u,0,0,i,i,f),o.setRenderTarget(null),u.dispose(),a.free();let d=document.createElement("canvas");d.width=d.height=i;let g=d.getContext("2d"),x=g.createImageData(i,i);for(let m=0;m<i;m++)for(let p=0;p<i;p++){let v=((i-1-m)*i+p)*4,_=(m*i+p)*4,y=f[v+3];for(let T=0;T<3;T++){let E=f[v+T]/255;x.data[_+T]=255*(E<=.0031308?E*12.92:1.055*Math.pow(E,1/2.4)-.055)}x.data[_+3]=y}return g.putImageData(x,0,0),this.pc[s]=d.toDataURL()}icon(t,e=96){let i="i"+t+e;if(this.pc[i])return this.pc[i];let s=this.g,r=s.r,o=s.prop([t]);o.g.removeFromParent();let a=new ni;a.add(o.g),o.g.rotation.set(.12,-.25,0),o.m.u.uLw.value=2.2;let l=new On().setFromBufferAttribute(s.pg[t].attributes.position),c=l.getSize(new N),u=l.getCenter(new N),h=Math.max(c.x,c.y)*.6,f=new di(-h,h,h,-h,.1,20);f.position.set(u.x,u.y,8),f.updateMatrixWorld();let d=new Xe(e,e,{samples:4});this.light(()=>{kt.uPx.value=1/e,r.setRenderTarget(d),r.setClearAlpha(0),r.clear(),r.render(a,f)});let g=new Uint8Array(e*e*4);r.readRenderTargetPixels(d,0,0,e,e,g),r.setRenderTarget(null),d.dispose();let x=document.createElement("canvas");x.width=x.height=e;let m=x.getContext("2d"),p=m.createImageData(e,e);for(let v=0;v<e;v++)for(let _=0;_<e;_++){let y=((e-1-v)*e+_)*4,T=(v*e+_)*4;for(let E=0;E<3;E++){let C=g[y+E]/255;p.data[T+E]=255*(C<=.0031308?C*12.92:1.055*Math.pow(C,1/2.4)-.055)}p.data[T+3]=g[y+3]}return m.putImageData(p,0,0),this.pc[i]=x.toDataURL()}},i_=[0,1,2,3,4,5,6,7];var Wl={};Qd(Wl,{AU:()=>_i,ac_:()=>c_,duck:()=>Hl,mix:()=>Pd,music:()=>Io,rate:()=>Gl,sfx:()=>Oh,wake:()=>Nh});var s_=globalThis.NetDB,_e=null,Ao,zl,Ro,cs,Co={},Fh={},Vl=null,Oi=null,Id=!1,Uh={},_i={bgm:+(localStorage.getItem("bb_bgm")??.7),se:+(localStorage.getItem("bb_se")??1),vo:+(localStorage.getItem("bb_vo")??1)},r_=()=>{try{return s_.vol.get()}catch{return 1}};function Nh(){if(_e){_e.state!=="running"&&_e.resume().catch(()=>{});return}let n=window.AudioContext||window.webkitAudioContext;n&&(_e=new n,cs=_e.createDynamicsCompressor(),cs.threshold.value=-8,cs.knee.value=6,cs.ratio.value=8,cs.attack.value=.002,cs.release.value=.16,Ao=_e.createGain(),Ao.connect(cs),cs.connect(_e.destination),zl=_e.createGain(),zl.connect(Ao),Ro=_e.createGain(),Ro.connect(Ao),Pd(),o_(),Vl&&Io(Vl))}function Pd(){if(_e){Ao.gain.value=r_(),zl.gain.value=_i.se,Ro.gain.setTargetAtTime(_i.bgm*.55,_e.currentTime,.05);for(let n of["bgm","se","vo"])try{localStorage.setItem("bb_"+n,_i[n])}catch{}}}async function Ld(n){let t=await fetch("bomber/s/"+n);if(!t.ok)throw 0;return _e.decodeAudioData(await t.arrayBuffer())}async function o_(){try{Fh=await(await fetch("bomber/s/fx.json")).json(),Co.fx=await Ld("fx.mp3"),Id=!0}catch{}}var a_={boom1:1.9,boom2:2,boom3:2.1,kick:1.9,place:1.7,punch:1.8,lift:1.6,press:1.7,land:1.7,throw:1.25,no:3,ui:1.3,brk:1.15,itemx:.8,rwin:.85,fan:.85,vo_s0:1.8,vo_s1:1.4,vo_s2:2.1,vo_s4:1.7,vo_s6:1.6,vo_w5:1.5},l_={b4:.77};function Oh(n,t={}){if(!_e||!Id||!_i.se)return;let e=Fh[n];if(!e)return;let i=_e.currentTime+(t.d||0),s=t.g??.035;if(Uh[n]&&i-Uh[n]<s)return;Uh[n]=i;let r=_e.createBufferSource();r.buffer=Co.fx,r.playbackRate.value=(t.r||1)*(e[3]?1+(Math.random()-.5)*e[3]:1);let o=_e.createGain();o.gain.value=(t.v??1)*(e[2]??1)*(a_[n]||1),r.connect(o);let a=o;if(t.x&&_e.createStereoPanner){let l=_e.createStereoPanner();l.pan.value=Math.max(-.8,Math.min(.8,t.x)),o.connect(l),a=l}a.connect(zl),r.start(i,e[0],e[1])}function Hl(n,t){if(!_e)return;let e=Ro.gain,i=_e.currentTime;e.cancelScheduledValues(i),e.setTargetAtTime(_i.bgm*.55*(1-n),i,.02),e.setTargetAtTime(_i.bgm*.55,i+t,.25)}async function Io(n){if(Vl=n,!!_e&&!(Oi&&Oi.n===n)){if(Oi){let t=Oi;Oi=null,t.g.gain.setTargetAtTime(0,_e.currentTime,.18),setTimeout(()=>{try{t.s.stop()}catch{}},900)}if(n)try{if(Co[n]||(Co[n]=await Ld("m_"+n+".mp3")),Vl!==n||Oi)return;let t=_e.createBufferSource(),e=_e.createGain();t.buffer=Co[n];let i=Fh["~"+n];i?(t.loop=!0,t.loopStart=i[0],t.loopEnd=i[1]):t.loop=!0,t.connect(e),e.connect(Ro),e.gain.value=l_[n]||1,t.start(0,i?i[0]:0),Oi={n,s:t,g:e}}catch{}}}function Gl(n){Oi&&_e&&Oi.s.playbackRate.setTargetAtTime(n,_e.currentTime,.3)}var c_=()=>_e;var kh=[{s:["\u3044\u3063\u3061\u3087 \u3084\u308B\u304B\uFF01","\u306F\u3089\u3054\u3057\u3089\u3048\u306F \u3059\u3093\u3060\u305E"],i:["\u304A\u3063\u3001\u3044\u3044\u3082\u3093 \u3072\u308D\u3063\u305F\uFF01","\u3053\u308C\u3067 \u3082\u3046\u4E00\u6BB5 \u5F37\u3044\u305E"],k:["\u307D\u3093\u3063\u3068 \u3044\u305F\u3060\u304D\uFF01","\u3059\u304D\u3060\u3089\u3051 \u3060\u3063\u305F\u305E"],d:["\u3042\u308A\u3083\u301C\uFF01","\u3057\u3063\u307D\u304C \u3053\u3052\u305F\u2026"],w:["\u3088\u3057\u3001\u307E\u305A \u4E00\u672C\uFF01","\u3078\u3078\u3093\u3001\u3069\u3093\u306A\u3082\u3093\u3060\u3044"],v:["\u4ECA\u65E5\u306E \u3070\u3093\u3081\u3057\u306F \u3054\u3061\u305D\u3046\u3060\uFF01"],l:["\u3064\u304E\u306F \u307E\u3051\u306A\u3044\u305E\u2026"],p:["\u5143\u6C17\u3067 \u98DF\u3044\u3057\u3093\u307C\u3046\u3002\u8003\u3048\u308B\u3088\u308A \u5148\u306B \u8D70\u308B"]},{s:["\u30DF\u30DF\u304B\u3089 \u306B\u3052\u3089\u308C\u308B\uFF1F","\u307E\u3051\u306A\u3044\u3093\u3060\u304B\u3089\uFF01"],i:["\u304B\u308F\u3044\u3044\uFF01 \u3082\u3089\u3046\u306D","\u3075\u3075\u3001\u3068\u304F\u3057\u3061\u3083\u3063\u305F"],k:["\u3054\u3081\u3093\u306D\uFF1F","\u3074\u3087\u3093\u3068 \u304B\u308F\u3057\u3066 \u3069\u3063\u304B\u3093\uFF01"],d:["\u304D\u3083\u3063\uFF01\uFF1F","\u8033\u304C \u307A\u3057\u3083\u3093\u3053\u301C"],w:["\u3084\u3063\u305F\u3041\uFF01 \u307F\u3066\u305F\uFF1F","\u307E\u305A\u306F \u30DF\u30DF\u306E \u52DD\u3061\uFF01"],v:["\u3044\u3061\u3070\u3093\u9AD8\u304F \u3068\u3079\u305F\u306E\u306F \u30DF\u30DF\uFF01"],l:["\u3046\u3045\u2026 \u3082\u3046\u4E00\u56DE\uFF01"],p:["\u8CA0\u3051\u305A\u304E\u3089\u3044\u3002\u3044\u3064\u3082 \u3072\u3068\u3064\u5148\u306E \u5834\u6240\u3092 \u898B\u3066\u3044\u308B"]},{s:["\u30B1\u30ED\u3063\u3068 \u52DD\u3064\u3088\u301C","\u306E\u3093\u3073\u308A \u3044\u3053\u3046\u306D\u3047"],i:["\u304A\u3049\u301C \u3059\u3079\u3059\u3079","\u30E9\u30C3\u30AD\u301C"],k:["\u3042\u3089\u3089\u3001\u305D\u3053 \u51FA\u53E3\u3058\u3083\u306A\u3044\u3088","\u3069\u304B\u3093\u3068 \u3044\u3063\u305F\u306D\u3047"],d:["\u3072\u3047\u301C","\u307F\u305A\u305F\u307E\u308A\u304C \u604B\u3057\u3044\u2026"],w:["\u3075\u3041\u2026 \u52DD\u3063\u3061\u3083\u3063\u305F","\u306E\u3093\u3073\u308A\u3082 \u308F\u308B\u304F\u306A\u3044\u306D\u3047"],v:["\u96E8\u306E\u65E5\u306F \u307C\u304F\u306E\u65E5\u306A\u3093\u3060\u301C"],l:["\u307E\u3001\u3044\u3063\u304B\u301C\u3002\u3088\u304F\u306A\u3044\uFF01"],p:["\u306E\u3093\u3073\u308A\u5C4B\u3002\u3067\u3082 \u3042\u305B\u3089\u306A\u3044\u304B\u3089 \u306A\u304B\u306A\u304B \u8CA0\u3051\u306A\u3044"]},{s:["\u8A08\u7B97\u306F \u7D42\u308F\u3063\u3066\u3044\u308B","\u51B7\u9759\u306B \u3044\u3053\u3046"],i:["\u4E88\u5B9A\u3069\u304A\u308A\u3060","\u3053\u308C\u3067 \u9078\u629E\u80A2\u304C \u5897\u3048\u305F"],k:["\u305D\u3053\u3078 \u6765\u308B\u3068 \u601D\u3063\u3066\u3044\u305F","\u9000\u8DEF\u306F \u4E09\u624B\u524D\u306B \u6D88\u3057\u305F"],d:["\u8A08\u7B97\u304C\u2026 \u3061\u304C\u3046\uFF01\uFF1F","\u307C\u304F\u306E \u6C37\u304C \u3068\u3051\u305F\u2026"],w:["\u5F53\u7136\u306E \u7D50\u679C\u3060","\u2026\u3046\u308C\u3057\u304F\u306A\u3093\u304B \u306A\u3044\u305E"],v:["\u304D\u307F\u305F\u3061\u306E \u304A\u304B\u3052\u3067 \u3044\u3044\u8A18\u9332\u304C \u3068\u308C\u305F"],l:["\u304F\u3063\u2026 \u5F0F\u3092 \u898B\u76F4\u3057\u3066\u304F\u308B"],p:["\u8A08\u7B97\u305A\u304D\u306E \u98DB\u884C\u58EB\u3002\u307B\u3081\u3089\u308C\u308B\u3068 \u5F31\u3044"]},{s:["\u307B\u3001\u307B\u3093\u3068\u306B \u3084\u308B\u306E\u2026\uFF1F","\u30D8\u30EB\u30E1\u30C3\u30C8 \u3088\u3057\uFF01"],i:["\u308F\u308F\u3063\u3001\u3044\u3044\u306E\u304B\u306A","\u3048\u3078\u3078\u2026 \u3072\u308D\u3063\u3061\u3083\u3063\u305F"],k:["\u3042\u3063\u3001\u3042\u305F\u3063\u3061\u3083\u3063\u305F\uFF01\uFF1F","\u3054\u3001\u3054\u3081\u3093\uFF01 \u3067\u3082 \u3084\u3063\u305F\uFF01"],d:["\u3084\u3063\u3071\u308A\u3043\u301C\uFF01","\u3042\u306A\u304C \u3042\u3063\u305F\u3089 \u5165\u308A\u305F\u3044\u2026"],w:["\u3048\u2026 \u307C\u304F\u304C \u52DD\u3063\u305F\u306E\uFF01\uFF1F","\u3084\u3001\u3084\u3063\u305F\u3088\u3049"],v:["\u3086\u3001\u5922\u3058\u3083 \u306A\u3044\u3088\u306D\uFF01\uFF1F"],l:["\u3082\u3063\u3068 \u6DF1\u304F \u307B\u308C\u3070 \u3088\u304B\u3063\u305F\u2026"],p:["\u304A\u304F\u3073\u3087\u3046\u306A \u7A74\u307B\u308A\u540D\u4EBA\u3002\u306B\u3052\u308B\u6642\u3060\u3051 \u5929\u624D"]},{s:["\u3055\u3066\u3001\u5316\u304B\u3057\u5408\u3044\u3068 \u3044\u3053\u3046\u304B","\u304A\u624B\u3084\u308F\u3089\u304B\u306B"],i:["\u3075\u3075\u3001\u3053\u308C\u306F \u3044\u3044\u54C1\u3060","\u3082\u3089\u3063\u3066 \u304A\u304F\u3088"],k:["\u305D\u3063\u3061\u306F \u306B\u305B\u3082\u306E\u306E \u51FA\u53E3\u3055","\u304D\u308C\u3044\u306B \u3072\u3063\u304B\u304B\u3063\u305F\u306D"],d:["\u304A\u3063\u3068\u2026 \u8AAD\u307E\u308C\u305F\u304B","\u9762\u304C \u308F\u308C\u3066\u3057\u307E\u3046"],w:["\u30B3\u30F3\u3001\u3068 \u4E00\u672C","\u307E\u3060 \u672C\u6C17\u3058\u3083 \u306A\u3044\u3088\uFF1F"],v:["\u305C\u3093\u3076 \u624B\u306E\u3072\u3089\u306E \u4E0A\u3060\u3063\u305F\u306D"],l:["\u2026\u3053\u306E \u501F\u308A\u306F \u500D\u3067 \u8FD4\u305D\u3046"],p:["\u3044\u305F\u305A\u3089\u597D\u304D\u3002\u306B\u3052\u9053\u306B \u308F\u306A\u3092 \u3057\u304B\u3051\u308B\u306E\u304C \u8DA3\u5473"]},{s:["\u6D3E\u624B\u306B \u4E0A\u3052\u308B\u305C\uFF01","\u706B\u306E\u7528\u5FC3\uFF1F \u77E5\u3089\u306D\u3047\u306A\uFF01"],i:["\u3044\u3044\u706B\u85AC\u3060\uFF01","\u3053\u3044\u3064\u306F \u71C3\u3048\u308B\u305C\uFF01"],k:["\u305F\u30FC\u307E\u3084\u30FC\uFF01","\u3069\u3046\u3060\u3001\u7279\u5927\u306E \u4E00\u767A\u3060\uFF01"],d:["\u3061\u3063\u3001\u3057\u3051\u3063\u3066\u3084\u304C\u308B\uFF01","\u591C\u7A7A\u306B\u2026 \u6563\u3063\u305F\u305C\u2026"],w:["\u4E00\u756A\u661F\u3001\u3044\u305F\u3060\u304D\uFF01","\u307E\u3060\u307E\u3060 \u4E0A\u3052\u308B\u305C\uFF01"],v:["\u4ECA\u591C\u306E \u4E3B\u5F79\u306F \u3053\u306E \u30D2\u30CE\u69D8\u3060\uFF01"],l:["\u304F\u305D\u3063\u3001\u706B\u85AC\u304C \u8DB3\u308A\u306D\u3047\uFF01"],p:["\u82B1\u706B\u5E2B\u306E \u3042\u3068\u3068\u308A\u3002\u5927\u304D\u3044\u97F3\u304C \u5927\u597D\u304D"]},{s:["\u30AC\u30AA\u30FC\uFF01\uFF01","\u305C\u3093\u3076 \u3075\u307F\u3064\u3076\u3059\uFF01"],i:["\u3064\u3088\u304F \u306A\u3063\u305F\uFF01 \u30AC\u30AA\uFF01","\u3082\u3050\u3082\u3050\u2026 \u98DF\u3079\u7269\u3058\u3083\u306A\u3044"],k:["\u30AC\u30AA\u306E \u706B\u3060\uFF01","\u3069\u3059\u30FC\u3093\uFF01"],d:["\u30AC\u3001\u30AC\u30AA\u30A9\u2026","\u305C\u3064\u3081\u3064 \u3057\u3061\u3083\u3046\u2026"],w:["\u30AC\u30AA\u306E \u52DD\u3061\uFF01 \u30AC\u30AA\uFF01","\u3082\u3063\u3068 \u6765\u3044\uFF01"],v:["\u30AC\u30AA\u304C \u3044\u3061\u3070\u3093 \u3064\u3088\u3044\uFF01\uFF01"],l:["\u304A\u306A\u304B \u3059\u3044\u305F\u2026 \u304B\u3048\u308B"],p:["\u3058\u3076\u3093\u3092 \u672C\u7269\u306E \u6050\u7ADC\u3060\u3068 \u601D\u3063\u3066\u3044\u308B \u5C0F\u3055\u3044\u5B50"]}],hs=(n,t)=>{let e=kh[n][t];return e[Math.random()*e.length|0]};var Dd="bb_rec",_n=[["\u706B\u82B1\u898B\u7FD2\u3044",0],["\u5C0E\u706B\u7DDA",60],["\u706B\u85AC\u756A",150],["\u82B1\u706B\u5E2B",280],["\u7206\u5E2B",450],["\u5927\u7206\u5E2B",660],["\u540D\u4EBA",920],["\u7206\u708E\u738B",1250]],h_={g:0,w:0,st:0,bst:0,k:0,rp:0,ch:{},on:[0,0],lv:[[0,0],[0,0],[0,0]]},Ft=Object.assign(JSON.parse(JSON.stringify(h_)),(()=>{try{let n=JSON.parse(localStorage.getItem(Dd)||"{}");for(let t of["g","w","st","bst","k","rp"])Number.isFinite(n[t])||delete n[t];return n}catch{return{}}})()),Po=n=>{let t=0;for(;t<_n.length-1&&n>=_n[t+1][1];)t++;return t};function Ud(n){let t=Ft.rp,e=Po(t);Ft.g++,Ft.k+=n.kills||0;let i=Ft.ch[n.ch]||(Ft.ch[n.ch]=[0,0]);i[0]++,n.kind<3?Ft.lv[n.kind][0]++:Ft.on[0]++;let s;if(n.win){Ft.w++,i[1]++,n.kind<3?Ft.lv[n.kind][1]++:Ft.on[1]++,Ft.st++,Ft.bst=Math.max(Ft.bst,Ft.st),s=[12,20,30,34][n.kind]+(n.n-2)*4+Math.min(10,(Ft.st-1)*3);let r=[150,450,1e9,1e9][n.kind];Ft.rp+s>r&&(s=Math.max(Ft.rp<r?r-Ft.rp:2,0))}else{Ft.st=0,s=-Math.min(Ft.rp,[8,10,8,12][n.kind]);let r=_n[e][1];Ft.rp+s<r&&e<3&&(s=r-Ft.rp)}Ft.rp+=s;try{localStorage.setItem(Dd,JSON.stringify(Ft))}catch{}return{d:s,from:t,to:Ft.rp,k0:e,k1:Po(Ft.rp),st:Ft.st}}var ki=globalThis.NetDB,ye=(n,t=document)=>t.querySelector(n),an=(n,t=document)=>[...t.querySelectorAll(n)],In=n=>String(n??"").replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),Fd=new URLSearchParams(location.search),u_=ki.LOCAL,we,Vs,Xl,us,qn,ln,yn=(n,t)=>Vt.sfx(n,t),Hs=()=>matchMedia("(pointer:coarse)").matches,Vh=["\u5F31\u3044","\u666E\u901A","\u5F37\u3044"],me={i:0,show:!Hs()};function fs(n,t="",e){let i=document.createElement("div");i.className="big "+t,i.innerHTML=`<span${e?` style="--c:${e}"`:""}>${In(n)}</span>`,Xl.querySelectorAll(".big").forEach(s=>s.remove()),Xl.append(i),setTimeout(()=>i.remove(),t==="cnt"?900:t==="win"?3300:t==="go"?900:t==="warn"?2200:1500)}Y.nm=n=>xs(n);function Pr(n,t,e=0){let i=()=>{let s=ye(`.pc[data-p="${n}"]`);if(!s)return;let r=ye(".say",s);r.textContent=t,r.classList.remove("on"),r.offsetWidth,r.classList.add("on")};e?setTimeout(i,e*1e3):i()}Y.ko=(n,t)=>{let e=ye(`.pc[data-p="${t}"]`);if(e&&e.classList.add("ko"),n){let i=ye(`.pc[data-p="${n}"]`);i&&(i.classList.remove("hit"),i.offsetWidth,i.classList.add("hit"))}};Y.kos=()=>an(".pc").forEach(n=>n.classList.remove("ko","hit"));function Nd(){we=ye("#ui"),Vs=ye("#hud"),Xl=ye("#fxl"),us=ye("#touch"),qn=Y.g,ln=Y.fr,an("[data-k]",us).forEach(n=>{let t=n.dataset.k;if(t==="m"){n.onclick=()=>Y.pause();return}let e=s=>{s.preventDefault(),Vt.wake(),dn[t]=1,Fn[t]=1,n.classList.add("p")},i=s=>{s.preventDefault(),dn[t]=0,n.classList.remove("p")};n.addEventListener("pointerdown",e);for(let s of["pointerup","pointercancel","pointerleave"])n.addEventListener(s,i)}),f_(),we.addEventListener("pointermove",n=>{if(n.pointerType==="mouse"&&me.show){let t=n.target.closest("[data-nav]"),e=yi(),i=t?e.indexOf(t):-1;i>=0&&i!==me.i&&(me.i=i,bi())}}),document.addEventListener("visibilitychange",()=>{let n=Y.AUD.ac_();n&&(document.hidden?n.suspend():n.resume())}),Y.layout()}function f_(){let n=ye(".sz",us),t=ye(".kn",us),e=ye(".rg",us),i=null,s,r,o=(l,c)=>{for(let u of"lrud")dn[u]=0;l<0&&(dn.l=1),l>0&&(dn.r=1),c<0&&(dn.u=1),c>0&&(dn.d=1)};n.addEventListener("pointerdown",l=>{l.preventDefault(),Vt.wake(),i=l.pointerId,n.setPointerCapture(i);let c=n.getBoundingClientRect();s=l.clientX,r=l.clientY,e.style.left=s-c.left+"px",e.style.top=r-c.top+"px",e.classList.add("on")}),n.addEventListener("pointermove",l=>{if(l.pointerId!==i)return;let c=l.clientX-s,u=l.clientY-r,h=Math.hypot(c,u);if(h>46){s+=c*(1-46/h),r+=u*(1-46/h),c*=46/h,u*=46/h;let g=n.getBoundingClientRect();e.style.left=s-g.left+"px",e.style.top=r-g.top+"px"}if(t.style.transform=`translate(${c}px,${u}px)`,h<11){o(0,0);return}let f=Math.abs(c),d=Math.abs(u);f>d*2.1?o(Math.sign(c),0):d>f*2.1?o(0,Math.sign(u)):o(Math.sign(c),Math.sign(u))});let a=l=>{l.pointerId===i&&(i=null,o(0,0),t.style.transform="",e.classList.remove("on"))};n.addEventListener("pointerup",a),n.addEventListener("pointercancel",a)}var yi=()=>an("[data-nav]",we).filter(n=>!n.disabled&&n.offsetParent!==null);function bi(){let n=yi();me.i=qt(me.i,0,Math.max(0,n.length-1)),n.forEach((t,e)=>t.classList.toggle("f",e===me.i&&me.show))}function Do(){let n=yi();if(!n.length)return;let t=pn.any;if(!t||document.activeElement?.tagName==="INPUT")return;if(Y.scr==="lobby"&&!R.solo){let s=new Set;for(let a in R.local){let l=R.players[a];l&&l.ok&&s.add(R.local[a].dev)}let r=Object.entries(pn).filter(([a])=>s.has(a)).map(([,a])=>a);if(!r.length)return;let o=a=>qt(r.reduce((l,c)=>l+(c[a]||0),0),-1,1);t={px:o("px"),py:o("py"),pa:r.some(a=>a.pa),pst:!1}}let e=n[me.i]||n[0];if(Do.wait>performance.now())return;if((t.px||t.py)&&!me.show){me.show=!0,bi();return}if(t.px&&e.dataset.lr!=null){ql(e,t.px);return}if(t.px||t.py){let s=e.getBoundingClientRect(),r=-1,o=1e9;n.forEach((a,l)=>{if(l===me.i)return;let c=a.getBoundingClientRect(),u=Math.max(0,Math.max(c.left-s.right,s.left-c.right)),h=Math.max(0,Math.max(c.top-s.bottom,s.top-c.bottom)),f=(c.left+c.right-s.left-s.right)/2,d=(c.top+c.bottom-s.top-s.bottom)/2;if(t.px?Math.sign(f)!==t.px||u<1&&Math.abs(f)<8||h>0&&Math.abs(d)>s.height:Math.sign(d)!==t.py||h<1&&Math.abs(d)<s.height*.5)return;let g=t.px?u+Math.abs(d)*3+Math.abs(f)*.1:h*1.5+u*2+Math.abs(f)*.3;g<o&&(o=g,r=l)}),r>=0&&(me.i=r,yn("ui"),n[r].scrollIntoView({block:"nearest"}),bi())}if(t.pa){if(!me.show){me.show=!0,bi();return}yn("ok"),e.click();return}let i=t.pst;for(let s in pn)s.startsWith("gp")&&pn[s].pbb&&(i=!0);if(i&&!(Y.scr==="lobby"&&!R.solo)){let s=ye("[data-back]",we);s&&(yn("back"),s.click())}}function ql(n,t){yn("ui"),n.dispatchEvent(new CustomEvent("lr",{detail:t}))}function Bi(n,t=""){we.hidden=!1,we.className=t,we.innerHTML=n;for(let e of an("[data-lr]",we))for(let i of an(".ar",e))i.addEventListener("click",s=>{s.stopPropagation(),ql(e,+i.dataset.d)});bi(),Do.wait=performance.now()+120}var be=(n,t)=>an(n,we).forEach(e=>e.addEventListener("click",t));function zi(n){Y.scr=n,Vs.hidden=n!=="game"&&n!=="pause",us.hidden=!0,document.body.dataset.s=n,Xl.innerHTML="",n!=="game"&&n!=="pause"?qn.dim=n==="title"?.66:n==="end"?.13:.28:qn.dim=1,Y.tick=null,ln.set([]),Y.layout()}Y.layout=()=>{if(!qn)return;let n=innerWidth,t=innerHeight,e=n/t,i=Y.scr==="game"||Y.scr==="pause",s=parseFloat(getComputedStyle(document.documentElement).fontSize);document.body.classList.toggle("pt",e<1.05);let r=qn.in;if(r.cv=!i,!i)r.l=r.r=r.t=r.b=0,Y.scr==="title"&&(r.b=-t*.1,r.l=r.r=-n*.12);else if(e<1.05)r.l=r.r=-n*.015,r.t=s*7.6,r.b=Hs()?t*.3:s*1;else{let o=s*10.4;r.l=r.r=Math.max(0,Math.min(o,(n-t*1.3)/2+s)),r.t=s*.4,r.b=-t*.012,n-2*o<t*1&&(r.l=r.r=o*.85)}qn.lay()};var d_=()=>[0,1,2,3,4,5,6,7].sort(()=>Math.random()-.5).slice(0,4),Bh=null;Y.title=()=>{zi("title"),Bh=Bh||d_(),R.solo=0,me.i=0,Y.AUD.music("menu");let n=Po(Ft.rp);Bi(`<div class="ti"><h1 class="logo"><i>\u30C9\u30C3\u30AB\u30F3</i><b>\u3072\u308D\u3070</b></h1><div class="mn">
 <button class="bt hot" data-nav data-a="solo"><b>\u3072\u3068\u308A\u3067 \u904A\u3076</b><small>\u76F8\u624B\u306F \u30B3\u30F3\u30D4\u30E5\u30FC\u30BF\u30FC</small></button><button class="bt" data-nav data-a="local"><b>\u307F\u3093\u306A\u3067 \u904A\u3076</b><small>\u3053\u306E\u753B\u9762\u3067 2\u301C4\u4EBA</small></button><button class="bt" data-nav data-a="online"><b>\u30AA\u30F3\u30E9\u30A4\u30F3</b><small>\u90E8\u5C4B\u3092 \u4F5C\u308B\u30FB\u53CB\u3060\u3061\u3092 \u62DB\u5F85</small></button>
 <div class="sub"><button class="ln" data-nav data-a="rec">\u8A18\u9332</button><button class="ln" data-nav data-a="help">\u904A\u3073\u65B9</button><button class="ln" data-nav data-a="set">\u8A2D\u5B9A</button><a class="ln" data-nav href="index.html">\u30B2\u30FC\u30E0\u4E00\u89A7</a></div></div>${Ft.g?`<div class="rk"><b>${_n[n][0]}</b><span>${Ft.w}\u52DD ${Ft.g-Ft.w}\u6557${Ft.st>1?`\u30FB${Ft.st}\u9023\u52DD\u4E2D`:""}</span></div>`:""}</div>`,"scr"),be("[data-a=solo]",()=>{R.solo=1,vs(Gr(),"L"+Math.random().toString(36).slice(2,6),!0)}),be("[data-a=local]",()=>{R.solo=0,vs(Gr(),"L"+Math.random().toString(36).slice(2,6),!0)}),be("[data-a=online]",()=>{R.err="",Y.online()}),be("[data-a=rec]",Y.recs),be("[data-a=help]",()=>Y.help()),be("[data-a=set]",()=>Y.sets());let t=["grin","n","smug","focus"],e=()=>{let s=innerWidth,r=innerHeight,o=s<r,a=o?Math.min(s*.4,r*.25):r*.46,l=o?[.2,.8,.42,.62]:[.09,.36,.215,.475],c=o?[.42,.42,.47,.4]:[.99,.99,1.06,.9];ln.set(Bh.map((u,h)=>({id:"t"+h,who:u,x:s*l[h],y:r*c[h],z:[0,0,200,-200][h],s:a*[1,1,1.12,.86][h],yaw:[.35,-.15,.12,-.35][h],ex:t[h],act:h===2?"win2":"",dim:0})))};e();let i=0;Y.tick=s=>{if(e(),i+=s,i>3.4){i=0;let r=Math.random()*4|0;r!==2&&ln.say("t"+r,["wow","happy","wink","grin"][Math.random()*4|0],["taunt","cheer","item"][Math.random()*3|0])}}};var Yl=()=>{let n=R.meta,t=Object.entries(R.players).filter(([,o])=>!o.cpu).sort((o,a)=>(o[1].t||0)-(a[1].t||0)).slice(0,4),e=n?qt(n.cpu,0,4-t.length):0,i=t.length>0&&t.every(([,o])=>o.ok),s=t.length+e,r=R.host&&(R.solo?t.length===1&&s>1:i&&s>1)&&n&&n.st==="lobby";return{ps:t,cp:e,all:i,tot:s,can:r,why:t.length?s<2?"\u3042\u30681\u4EBA \u5FC5\u8981\uFF08COM\u3092 \u5165\u308C\u3066\u3082 OK\uFF09":!i&&!R.solo?"\u5168\u54E1\u304C \u6C7A\u5B9A\u3059\u308B\u3068 \u59CB\u3081\u3089\u308C\u308B":n&&n.st!=="lobby"?"\u3044\u307E \u8A66\u5408\u4E2D":R.host?"":"\u90E8\u5C4B\u4E3B\u304C \u59CB\u3081\u308B\u306E\u3092 \u5F85\u3063\u3066\u3044\u307E\u3059":"\u30DC\u30BF\u30F3\u3092 \u62BC\u3057\u3066 \u53C2\u52A0"}},Od=()=>{try{return JSON.parse(localStorage.getItem("bb_sel")||"{}")}catch{return{}}},p_=n=>{try{localStorage.setItem("bb_sel",JSON.stringify(Object.assign(Od(),n)))}catch{}},Hh=()=>{if(Yl().can){for(let t in R.players)R.players[t].cpu&&R.db.remove(Bt("p/"+t));Wo()}},m_=()=>{let n=R.meta;return[{k:"stage",n:"\u30B9\u30C6\u30FC\u30B8",v:[...sn.map((t,e)=>e),-1],l:[...sn.map(t=>t.name),"\u304A\u307E\u304B\u305B"],c:n.rand?-1:n.stage,d:n.rand?"\u8A66\u5408\u3054\u3068\u306B \u304B\u308F\u308B":sn[n.stage].desc},{k:"cpu",n:"COM",v:R.solo?[1,2,3]:[0,1,2,3],l:R.solo?["1\u4EBA","2\u4EBA","3\u4EBA"]:["\u306A\u3057","1\u4EBA","2\u4EBA","3\u4EBA"],c:n.cpu},{k:"lv",n:"COM\u306E \u5F37\u3055",v:[0,1,2],l:Vh,c:n.lv||0},{k:"target",n:"\u52DD\u3061",v:[1,2,3,5],l:["1\u672C","2\u672C \u5148\u53D6","3\u672C \u5148\u53D6","5\u672C \u5148\u53D6"],c:n.target},{k:"time",n:"\u6642\u9593",v:[1,2,3],l:["1\u5206","2\u5206","3\u5206"],c:n.time||2},{k:"ghost",n:"\u3084\u3089\u308C\u305F\u5F8C",v:[0,1],l:["\u898B\u3066\u3044\u308B","\u5916\u304B\u3089 \u6295\u3052\u308B"],c:n.ghost?1:0}]};Y.lobby=()=>{let n=R.db,t=R.meta;if(!n||!t)return;let e=Y.scr!=="lobby";if(e){if(zi("lobby"),Y.wf=0,R.solo&&!Object.keys(R.local).length){let f=Od();R.host&&n.update(Bt("m"),{cpu:f.cpu||3,lv:f.lv??1,target:f.target||2,time:f.time||2,stage:f.stage||0,rand:!!f.rand,ghost:0}),Zs("any");let d=Object.keys(R.local)[0];d&&f.ch!=null&&n.update(Bt("p/"+d),{char:f.ch})}Y.AUD.music("menu"),me.i=R.solo?99:0}let i=Yl(),s=R.host,r=f=>{let d=i.ps[f];if(d){let[g,x]=d,m=!!R.local[g],p=m&&(R.solo||!x.ok);return`<div class="cd ${x.ok&&!R.solo?"ok":""}" style="--c:${Ur[f]}" data-pid="${g}"><div class="wn" data-ch="${x.char||0}" data-id="${g}"></div><div class="tg">${In(x.name)}</div>${m?R.solo?"":`<button class="x" data-rm="${g}" aria-label="\u306C\u3051\u308B">\xD7</button>`:""}
   <div class="nm" ${m&&R.solo?'data-nav data-lr="ch"':""} data-pid="${g}">${p?'<button class="ar" data-d="-1">\u25C0</button>':""}<b>${Un[x.char||0].name}</b>${p?'<button class="ar" data-d="1">\u25B6</button>':""}</div>${R.solo?`<p class="pf">${kh[x.char||0].p[0]}</p>`:m?`<button class="okb" data-ok="${g}">${x.ok?"\u6C7A\u5B9A\u305A\u307F":"\u3053\u308C\u3067 \u6C7A\u5B9A"}</button>`:`<div class="okb of">${x.ok?"\u6E96\u5099OK":"\u3048\u3089\u3093\u3067\u3044\u307E\u3059"}</div>`}</div>`}if(f-i.ps.length<i.cp){let g=g_(f-i.ps.length,i);return`<div class="cd cpu" style="--c:${Ur[f]}"><div class="wn" data-ch="${g}" data-id="cpu${f}" data-dim="1"></div><div class="tg">COM${f-i.ps.length+1}</div><div class="nm"><b>${Un[g].name}</b></div>${R.solo?"":`<div class="okb of">${Vh[t.lv||0]}</div>`}</div>`}return R.solo?"":`<button class="cd no" data-join><span>\uFF0B</span><b>\u53C2\u52A0\u3059\u308B</b><small>${Hs()?"\u30BF\u30C3\u30D7":"Space \uFF0F Enter \uFF0F \u30B3\u30F3\u30C8\u30ED\u30FC\u30E9\u30FC\u306E A"}</small></button>`},o=location.origin+location.pathname+"?room="+R.code+(u_?"&np=local":""),a=m_().filter(f=>!(R.solo&&f.k==="ghost")),l=!e&&document.activeElement===document.body,c=me.i,u=e?0:yi().length;Bi(`<div class="lb ${R.solo?"solo":""}"><header><button class="ln" data-back ${R.solo?"data-nav":""}>\u25C0 \u3082\u3069\u308B</button><h2>${R.solo?"\u3072\u3068\u308A\u3067 \u904A\u3076":R.online?`\u90E8\u5C4B <em>${In(R.code)}</em>`:"\u307F\u3093\u306A\u3067 \u904A\u3076"}</h2>${R.online?`<span class="sh"><button class="ln" data-nav data-a="cp">\u62DB\u5F85\u30EA\u30F3\u30AF\u3092 \u30B3\u30D4\u30FC</button><a class="ln" data-nav target="_blank" rel="noopener" href="https://line.me/R/msg/text/?${encodeURIComponent("\u30C9\u30C3\u30AB\u30F3\u3072\u308D\u3070\u3067 \u904A\u307C\u3046\uFF01 "+o)}">LINE\u3067 \u9001\u308B</a></span>`:""}</header><div class="cds">${[0,1,2,3].map(r).join("")}</div>
 <div class="ru">${a.map(f=>`<div class="rw ${s?"":"off"}" ${s?'data-nav data-lr="'+f.k+'"':""}><span>${f.n}</span>${s?'<button class="ar" data-d="-1">\u25C0</button>':""}<b>${f.l[f.v.indexOf(f.c)]??""}</b>${s?'<button class="ar" data-d="1">\u25B6</button>':""}${f.d?`<small>${f.d}</small>`:""}</div>`).join("")}</div>
 <footer><p>${i.why}</p>${s?`<button class="bt hot go" data-nav data-go ${i.can?"":"disabled"}><b>\u59CB\u3081\u308B</b></button>`:""}</footer></div>`,"scr"),e&&R.solo?(me.i=yi().findIndex(f=>f.dataset.go!=null),bi()):!e&&yi().length,i.can&&!Y.wc&&!R.solo&&(me.i=yi().findIndex(f=>f.dataset.go!=null),bi()),Y.wc=i.can,R.solo&&!Y.wf&&i.can&&(Y.wf=1,me.i=yi().findIndex(f=>f.dataset.go!=null),bi()),be("[data-back]",()=>{ai("")}),be("[data-go]",()=>{R.solo&&p_({ch:ze(Object.keys(R.local)[0]),cpu:t.cpu,lv:t.lv,target:t.target,time:t.time,stage:t.stage,rand:!!t.rand}),Hh()}),be("[data-join]",()=>{let f=new Set(Object.values(R.local).map(d=>d.dev));Zs(Hs()?"touch":f.has("kb1")?"kb2":"kb1")}),be("[data-ok]",f=>{let d=f.currentTarget.dataset.ok;n.update(Bt("p/"+d),{ok:!R.players[d].ok}),yn("ok"),kd(d)}),be("[data-rm]",f=>xc(f.currentTarget.dataset.rm)),be("[data-a=cp]",f=>{let d=f.currentTarget,g=()=>{d.textContent="\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F"};try{navigator.clipboard.writeText(o).then(g,()=>prompt("\u3053\u306E\u30EA\u30F3\u30AF\u3092 \u9001\u3063\u3066\u304F\u3060\u3055\u3044",o))}catch{prompt("\u3053\u306E\u30EA\u30F3\u30AF\u3092 \u9001\u3063\u3066\u304F\u3060\u3055\u3044",o)}}),an(".nm",we).forEach(f=>f.addEventListener("lr",d=>zh(f.dataset.pid,d.detail))),an(".nm[data-lr]",we).forEach(f=>f.addEventListener("click",()=>{me.i=yi().findIndex(d=>d.dataset.go!=null),bi()})),R.solo||an(".nm .ar",we).forEach(f=>f.addEventListener("click",()=>zh(f.parentElement.dataset.pid,+f.dataset.d))),an(".rw[data-lr]",we).forEach(f=>{f.addEventListener("lr",d=>{let g=a.find(p=>p.k===f.dataset.lr),x=(g.v.indexOf(g.c)+d.detail+g.v.length)%g.v.length,m=g.v[x];n.update(Bt("m"),g.k==="stage"?m<0?{rand:!0,stage:0}:{rand:!1,stage:m}:{[g.k]:m})}),f.addEventListener("click",()=>ql(f,1))}),Y.tick=()=>{let f=[],d=[],g=parseFloat(getComputedStyle(document.documentElement).fontSize);for(let x of an(".wn",we)){let m=x.parentElement,p=m.getBoundingClientRect();d.push({x:p.left,y:p.top,w:p.width,h:p.height,r:g*1.3,b:g*.22,c:m.style.getPropertyValue("--c")});let v=x.getBoundingClientRect();v.width&&f.push({id:x.dataset.id,who:+x.dataset.ch,x:v.left+v.width/2,y:v.bottom-v.height*.05,s:Math.min(v.height*.8,v.width*.98),yaw:x.dataset.dim?-.2:.12,ex:"n",dim:0})}ln.set(f,d)},Y.tick();let h=t.rand?1:sn[t.stage].look;qn.want!==h&&qn.stage(h).catch(()=>{})};var g_=(n,t)=>{let e=new Set(t.ps.map(([,s])=>s.char||0)),i=0;for(let s=0;;s++){for(;e.has(i);)i++;if(s===n)return i;e.add(i)}},zh=(n,t)=>{let e=R.players[n];if(!e||e.ok&&!R.solo)return;let i=((e.char||0)+t+Un.length)%Un.length;R.db.update(Bt("p/"+n),{char:i}),yn("ui"),setTimeout(()=>ln.say(n,"happy","land",.5),30)},kd=n=>{let t=R.players[n];t&&t.ok&&(ln.say(n,"happy","cheer",1.4),yn("vo_s"+(t.char||0)))};function Bd(){if(!(!R.meta||R.meta.st!=="lobby"||R.solo))for(let n in pn){if(n==="any"||n==="touch")continue;let t=pn[n],e=Object.keys(R.local).find(o=>R.local[o].dev===n);if(!e){t.pa&&(Vt.wake(),Zs(n),t.pa=!1);continue}let i=R.players[e];if(!i)continue;let s=n.startsWith("gp");if(s&&t.pst&&Yl().can){Hh();return}let r=s?t.pbb:t.pst;if(i.ok){r&&(R.db.update(Bt("p/"+e),{ok:!1}),yn("back"));continue}t.px&&zh(e,t.px),t.pa&&(t.pa=!1,R.db.update(Bt("p/"+e),{ok:!0}),yn("ok"),kd(e),Do.wait=performance.now()+250),r&&xc(e)}}Y.online=()=>{zi("online"),R.solo=0,me.i=0;let n=(()=>{try{return ki.open("bomber")}catch{return null}})(),t=Fd.get("room");!n&&!R.err&&(R.err="\u901A\u4FE1\u306E \u6E96\u5099\u304C \u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u30CD\u30C3\u30C8\u306E \u3064\u306A\u304C\u308A\u3092 \u78BA\u304B\u3081\u3066\u3001\u958B\u304D\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let e=(R.rooms||[]).filter(a=>a.st==="lobby"&&(a.n||0)<4).slice(0,6);Bi(`<div class="on"><header><button class="ln" data-nav data-back>\u25C0 \u3082\u3069\u308B</button><h2>\u30AA\u30F3\u30E9\u30A4\u30F3</h2></header>${R.err?`<p class="er">${In(R.err)}</p>`:""}<div class="g2"><section><label>\u540D\u524D<input id="nm" maxlength="10" value="${In(R.name)}"></label><button class="bt hot" data-nav data-a="mk"><b>\u90E8\u5C4B\u3092 \u4F5C\u308B</b><small>\u62DB\u5F85\u30EA\u30F3\u30AF\u3092 \u53CB\u3060\u3061\u306B \u9001\u308C\u308B</small></button><div class="cdn"><input id="cd" maxlength="4" placeholder="\u30B3\u30FC\u30C9" value="${In(t?t.toUpperCase().slice(0,4):"")}"><button class="bt" data-nav data-a="jn"><b>\u5165\u308B</b></button></div></section><section><h3>\u3044\u307E \u958B\u3044\u3066\u3044\u308B \u90E8\u5C4B</h3>${e.length?e.map(a=>`<button class="rm" data-nav data-room="${In(a.code)}"><b>${In(a.host)}</b><span>${a.n||0} / 4\u4EBA</span></button>`).join(""):'<p class="mt">\u3044\u307E\u306F \u3042\u308A\u307E\u305B\u3093\u3002\u90E8\u5C4B\u3092 \u4F5C\u308B\u3068\u3001\u3053\u3053\u306B \u51FA\u307E\u3059\u3002</p>'}</section></div></div>`,"scr");let i=ye("#nm",we),s=()=>{R.name=ki.name.set(i.value)||R.name};i.onchange=s,be("[data-back]",()=>{R.err="",Y.title()});let r="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";be("[data-a=mk]",()=>{if(s(),!n)return Y.online();R.err="";let a="";for(let l=0;l<4;l++)a+=r[Math.random()*r.length|0];vs(n,a,!0)});let o=()=>{if(s(),!n)return Y.online();let a=(ye("#cd",we).value||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(a.length!==4)return R.err="\u30B3\u30FC\u30C9\u306F 4\u6587\u5B57\u3067\u3059\u3002",Y.online();R.err="",Y.scr="wait",Bi('<div class="on"><h2>\u90E8\u5C4B\u306B \u5165\u3063\u3066\u3044\u307E\u3059\u2026</h2><button class="ln" data-nav data-back>\u3084\u3081\u308B</button></div>',"scr"),be("[data-back]",()=>ai("")),vs(n,a,!1)};be("[data-a=jn]",o),be("[data-room]",a=>{ye("#cd",we).value=a.currentTarget.dataset.room,o()}),an("input",we).forEach(a=>a.addEventListener("keydown",l=>{l.stopPropagation(),l.key==="Enter"&&(a.blur(),a.id==="cd"&&o())})),n&&!R.roomsOff&&(R.roomsOff=ki.lobby.watch(a=>{let l=JSON.stringify(R.rooms);R.rooms=a.filter(c=>c.g==="bomber"),l!==JSON.stringify(R.rooms)&&Y.scr==="online"&&document.activeElement.tagName!=="INPUT"&&Y.online()})),t&&!Y.auto&&n&&(Y.auto=1,setTimeout(()=>{Y.scr==="online"&&o()},400))};Y.game=()=>{zi("game"),we.hidden=!0,we.innerHTML="";let n=Object.values(R.local).some(t=>t.dev==="touch"||t.dev==="any"&&Hs());us.hidden=!n,Y.done=0,Vs.innerHTML='<div class="tm"><b></b><span></span></div>'+P.order.map((t,e)=>`<div class="pc ${(P.order.length<=2?e===0:e%2===0)?"lf":"rt"} r${P.order.length<=2?0:e>>1}" data-p="${t}" style="--c:${Xi(t)}"><div class="fc"><img><img class="k"></div><div class="nb"><b>${In(xs(t))}</b><div class="ws"></div></div><div class="im"></div><div class="say"></div></div>`).join("")+P.order.filter(t=>R.local[t]).map(t=>`<i class="tagp" data-t="${t}" style="--c:${Xi(t)}">${In(R.online||R.solo?"\u3042\u306A\u305F":xs(t))}</i>`).join(""),Y.layout(),Y.g.size()};function zd(){if(Y.scr!=="game"&&Y.scr!=="pause"||!P.sim||!R.meta)return;let n=R.meta,t=Kn(),e=Math.max(0,ms-Math.max(0,t)*Ze/1e3),i=Math.ceil(e),s=ye(".tm",Vs);if(!s)return;let r=ye("b",s),o=`${i/60|0}:${String(i%60).padStart(2,"0")}`;r.textContent!==o&&(r.textContent=o,s.classList.toggle("hot",e<=ms-Dr),e<=10&&e>0&&t>0&&Vt.sfx("tick"));let a=`\u7B2C${P.n}\u30E9\u30A6\u30F3\u30C9`;ye("span",s).textContent!==a&&(ye("span",s).textContent=a);for(let l of an(".pc",Vs)){let c=l.dataset.p,u=(n.wins||{})[c]||0,h=P.me[c],f=!!P.dead[c],d=ye("img",l),g=ze(c),x=ye(".nb b",l),m=xs(c);x.textContent!==m&&(x.textContent=m);let p=ln.face(g,"n");d.dataset.u!==String(g)&&(d.dataset.u=g,d.src=p,ye(".k",l).src=ln.face(g,"ko")),l.classList.toggle("ko",f);let v=Array.from({length:n.target},(U,w)=>`<i class="${w<u?"y":""}"></i>`).join(""),_=ye(".ws",l);_.dataset.v!==v&&(_.dataset.v=v,_.innerHTML=v);let y=R.states[c],T=h?{f:h.fire,b:h.cap,s:h.spd+1,x:[h.kick&&4,h.pc&&5,h.glove&&7,h.remote&&8,h.line&&9,h.wall&&11,h.curse&&10].filter(Boolean)}:y&&y.i?{f:y.i[0],b:y.i[1],s:y.i[2],x:y.i.slice(3)}:{f:2,b:1,s:1,x:[]},E=[[1,T.f],[2,T.b],[3,T.s]].map(([U,w])=>`<span class="st"><img src="${ln.icon(Lo[U])}"><b>${w}</b></span>`).join("")+'<div class="xx">'+T.x.map(U=>`<img src="${ln.icon(Lo[U])}">`).join("")+"</div>",C=ye(".im",l);C.dataset.v!==E&&(C.dataset.v=E,C.innerHTML=E)}}Y.tags=()=>{for(let n of an(".tagp",Vs)){let t=n.dataset.t,e=wi(t),i=Kn();if(!e||P.dead[t]||i>170){n.style.opacity=0;continue}let s=qn.scr(e.x-7,P.sim.bombs.some(r=>r.held===t)?2.75:1.75,e.y-6-.4);n.style.opacity=i>120?Math.max(0,(170-i)/50):1,n.style.transform=`translate(${s[0]}px,${s[1]}px) translate(-50%,-100%)`}};Y.pause=()=>{if(Y.scr!=="game")return;P.menu=!0,zi("pause"),Y.layout(),yn("ok"),me.i=0,Bi(`<div class="ps"><h2>\u30E1\u30CB\u30E5\u30FC</h2>${R.online?"<p>\u30AA\u30F3\u30E9\u30A4\u30F3\u306E \u8A66\u5408\u306F \u6B62\u307E\u308A\u307E\u305B\u3093</p>":""}<button class="bt hot" data-nav data-back><b>\u3064\u3065\u3051\u308B</b></button><button class="bt" data-nav data-a="h"><b>\u904A\u3073\u65B9</b></button><button class="bt" data-nav data-a="s"><b>\u8A2D\u5B9A</b></button><button class="bt" data-nav data-a="q"><b>${R.online?"\u90E8\u5C4B\u3092 \u51FA\u308B":"\u8A66\u5408\u3092 \u3084\u3081\u308B"}</b></button></div>`,"scr dk");let n=()=>{P.menu=!1;let t=Vs.innerHTML;Y.scr="game",document.body.dataset.s="game",we.hidden=!0,we.innerHTML="",us.hidden=!Object.values(R.local).some(e=>e.dev==="touch"||e.dev==="any"&&Hs()),P.menuGuard=performance.now()+180,Y.layout()};Y.resume=n,be("[data-back]",n),be("[data-a=q]",()=>{P.menu=!1,ai("")}),be("[data-a=h]",()=>Y.help(1)),be("[data-a=s]",()=>Y.sets(1))};Y.end=()=>{let n=R.meta;if(Y.done)return;Y.done=1;let t=n.win,e=n.order.slice().sort((h,f)=>(n.wins[f]||0)-(n.wins[h]||0)||((n.kills||{})[f]||0)-((n.kills||{})[h]||0)),i=Object.keys(R.local).filter(h=>n.order.includes(h)),s=null,r=n.order.filter(h=>h[0]==="c").length;i.length===1&&(R.online&&n.order.some(h=>h[0]!=="c"&&!R.local[h])||r)&&(s=Ud({win:t===i[0],kind:R.online&&n.order.length-r>1?3:n.lv||0,n:n.order.length,kills:(n.kills||{})[i[0]]||0,ch:ze(i[0])})),zi("end"),me.i=0,Y.AUD.music("");let o=i.includes(t);yn(o||i.length>1?"fan":"lose");let a=ze(t);if(Bi(`<div class="en" style="--c:${Xi(t)}"><div class="et"><span>\u512A\u52DD</span><h2>${In(xs(t))}</h2><p class="ql">\u300C${In(hs(a,"v"))}\u300D</p></div><table>${e.map((h,f)=>`<tr class="${h===t?"w":""}"><td>${f+1}</td><td><img src="${ln.face(ze(h),h===t?"happy":"n")}"></td><td>${In(xs(h))}</td><td><b>${n.wins[h]||0}</b>\u672C</td><td><b>${(n.kills||{})[h]||0}</b>\u4EBA \u5012\u3057\u305F</td></tr>`).join("")}</table>
 ${s?`<div class="rp"><div class="rr"><b>${_n[s.k0][0]}</b>${s.d?`<i class="${s.d<0?"dn":""}">${s.d>=0?"\uFF0B":"\u2212"}${Math.abs(s.d)}</i>`:""}${s.st>1?`<em>${s.st}\u9023\u52DD\uFF01</em>`:""}</div><div class="br"><u></u></div></div>`:""}
 <div class="bs">${R.host?'<button class="bt hot" data-nav data-a="ag"><b>\u3082\u3046\u4E00\u6226</b></button><button class="bt" data-nav data-a="ch"><b>\u3048\u3089\u3073\u76F4\u3059</b></button>':"<p>\u90E8\u5C4B\u4E3B\u304C \u6B21\u3092 \u3048\u3089\u3076\u306E\u3092 \u5F85\u3063\u3066\u3044\u307E\u3059</p>"}<button class="bt" data-nav data-a="q"><b>${R.online?"\u90E8\u5C4B\u3092 \u51FA\u308B":"\u984C\u540D\u3078"}</b></button></div></div>`,"scr"),s){let h=_n[s.k0][1],f=(_n[s.k0+1]||[0,h+300])[1],d=ye(".br u",we),g=x=>qt((x-h)/(f-h),0,1)*100+"%";d.style.width=g(s.from),setTimeout(()=>{d.style.width=s.k1>s.k0?"100%":g(s.to),yn("ok"),s.k1>s.k0&&setTimeout(()=>{yn("rankup");let x=ye(".rr b",we);x&&(x.textContent=_n[s.k1][0],x.classList.add("up")),fs("\u6607\u6BB5\uFF01 "+_n[s.k1][0],"win","#e08a12")},800)},700)}let l=()=>{},c=()=>{let h=innerWidth,f=innerHeight,d=h<f*1.05,g=e.filter(m=>m!==t),x=[{id:"e"+t,who:a,x:d?h*.5:h*.27,y:d?f*.47:f*1,s:d?f*.29:f*.6,yaw:.15,ex:"happy",act:a%2?"win2":"win"}];g.forEach((m,p)=>x.push({id:"e"+m,who:ze(m),x:d?h*[.13,.87,.3][p]:h*(.07+[0,.4,.075][p]),y:d?f*(p===2?.505:.47):f*(.97-(p===2?.14:0)),z:-300,s:d?f*(p===2?.105:.125):f*.27,yaw:p===1?-.5:.4,ex:"sad",act:"lose",dim:.18})),ln.set(x)};c(),Y.tick=c;let u=h=>{let f=R.db;for(let d in R.players)R.players[d].cpu?f.remove(Bt("p/"+d)):f.update(Bt("p/"+d),{ok:h&&!!R.local[d]});f.update(Bt("m"),{st:"lobby",rd:null,win:null}),R.pub&&R.pub.update({st:"lobby"}),h&&Yl().can&&Hh()};be("[data-a=ag]",()=>u(1)),be("[data-a=ch]",()=>u(0)),be("[data-a=q]",()=>ai(""))};Y.recs=()=>{zi("rec"),me.i=0;let n=Po(Ft.rp),t=_n[n+1];Bi(`<div class="on"><header><button class="ln" data-nav data-back>\u25C0 \u3082\u3069\u308B</button><h2>\u8A18\u9332</h2></header><div class="g2"><section class="rkb"><span>\u3044\u307E\u306E \u6BB5\u4F4D</span><b>${_n[n][0]}</b><div class="br"><u style="width:${t?(Ft.rp-_n[n][1])/(t[1]-_n[n][1])*100:100}%"></u></div><small>${t?`\u3064\u304E\u306E\u300C${t[0]}\u300D\u307E\u3067 \u3042\u3068 ${t[1]-Ft.rp}`:"\u3044\u3061\u3070\u3093 \u4E0A\u306E \u6BB5\u4F4D"}</small><dl><dt>\u52DD\u3061</dt><dd>${Ft.w} / ${Ft.g}\u6226</dd><dt>\u3044\u307E\u306E \u9023\u52DD</dt><dd>${Ft.st}</dd><dt>\u6700\u9AD8\u306E \u9023\u52DD</dt><dd>${Ft.bst}</dd><dt>\u5012\u3057\u305F \u6570</dt><dd>${Ft.k}</dd></dl></section><section><h3>\u30AD\u30E3\u30E9\u3054\u3068</h3><div class="chs">${Un.map((e,i)=>{let s=Ft.ch[i]||[0,0];return`<div><img src="${ln.face(i,s[1]?"happy":"n")}"><b>${e.name}</b><span>${s[1]}\u52DD / ${s[0]}\u6226</span></div>`}).join("")}</div><h3>\u76F8\u624B\u3054\u3068</h3><p class="mt">COM ${Vh.map((e,i)=>`${e} ${Ft.lv[i][1]}/${Ft.lv[i][0]}`).join("\u3000")}\u3000\u30AA\u30F3\u30E9\u30A4\u30F3 ${Ft.on[1]}/${Ft.on[0]}</p></section></div></div>`,"scr"),be("[data-back]",Y.title)};Y.help=n=>{let t=()=>n?Y.backPause():Y.title(),e=Y.scr;n||zi("help"),me.i=0,Bi(`<div class="on hp"><header><button class="ln" data-nav data-back>\u25C0 \u3082\u3069\u308B</button><h2>\u904A\u3073\u65B9</h2></header><div class="g2"><section><p>\u7206\u5F3E\u3092 \u7F6E\u304F\u3068\u3001\u5C11\u3057\u5F8C\u306B <b>\u5341\u5B57\u306B \u706B\u304C</b> \u51FA\u308B\u3002\u30D6\u30ED\u30C3\u30AF\u3092 \u3053\u308F\u3057\u3066 \u30A2\u30A4\u30C6\u30E0\u3092 \u96C6\u3081\u3001\u76F8\u624B\u3092 \u706B\u306B \u5DFB\u304D\u3053\u3082\u3046\u3002<b>\u5148\u306B 2\u672C</b> \u53D6\u3063\u305F\u4EBA\u306E \u52DD\u3061\u3002</p><p>\u6B8B\u308A40\u79D2\u3067\u3001\u5916\u304C\u308F\u304B\u3089 <b>\u77F3\u304C \u3075\u3063\u3066\u304F\u308B</b>\u3002</p><table class="ky"><tr><th></th><th>\u52D5\u304F</th><th>\u7206\u5F3E</th><th>B\uFF08\u6295\u3052\u308B \u306A\u3069\uFF09</th></tr><tr><td>\u30AD\u30FC\u30DC\u30FC\u30C9\u5DE6</td><td>WASD</td><td>Space</td><td>F\u30FB\u5DE6Shift</td></tr><tr><td>\u30AD\u30FC\u30DC\u30FC\u30C9\u53F3</td><td>\u77E2\u5370</td><td>Enter</td><td>\u53F3Shift</td></tr><tr><td>\u30B3\u30F3\u30C8\u30ED\u30FC\u30E9\u30FC</td><td>\u30B9\u30C6\u30A3\u30C3\u30AF</td><td>A</td><td>B\u30FBX\u30FBY</td></tr><tr><td>\u30B9\u30DE\u30DB</td><td>\u5DE6\u304C\u308F\u3092 \u306A\u305E\u308B</td><td colspan="2">\u53F3\u306E \u30DC\u30BF\u30F3</td></tr></table></section><section class="its">${[[1,"\u706B\u304C \u9060\u304F\u307E\u3067 \u5C4A\u304F"],[2,"\u4E00\u5EA6\u306B \u7F6E\u3051\u308B \u6570\u304C \u3075\u3048\u308B"],[3,"\u8DB3\u304C \u901F\u304F\u306A\u308B"],[4,"\u7206\u5F3E\u306B \u3076\u3064\u304B\u308B\u3068 \u3051\u3068\u3070\u3059"],[7,"B\u3067 \u524D\u306E\u7206\u5F3E\u3092 \u30D1\u30F3\u30C1\u3002\u8DB3\u5143\u306E\u7206\u5F3E\u306F \u6301\u3061\u4E0A\u3052\u3001\u3082\u3046\u4E00\u5EA6\u3067 \u6295\u3052\u308B"],[11,"\u3053\u308F\u305B\u308B\u30D6\u30ED\u30C3\u30AF\u3092 \u901A\u308A\u306C\u3051\u308B"],[5,"\u706B\u304C \u30D6\u30ED\u30C3\u30AF\u3092 \u3064\u304D\u306C\u3051\u308B"],[8,"\u597D\u304D\u306A\u6642\u306B B\u3067 \u7206\u767A"],[9,"\u7206\u5F3E\u306E \u4E0A\u3067 \u3082\u3046\u4E00\u5EA6 \u7F6E\u304F\u3068 \u4E00\u5217\u306B \u306A\u3089\u3076"],[6,"\u706B\u529B\u304C \u6700\u5927\u306B"],[10,"10\u79D2 \u308F\u308B\u3044\u4E8B\u304C \u8D77\u304D\u308B"]].map(([s,r])=>`<div><img src="${ln.icon(Lo[s])}"><p>${r}</p></div>`).join("")}</section></div><p class="src">\u4F7F\u3063\u305F\u7D20\u6750\u3000\u77F3\u30FB\u6728\u30FB\u5E03\u306A\u3069\u306E\u5199\u771F\u3068 \u5C0F\u7269\u306E\u5F62\uFF1APoly Haven\uFF08CC0\uFF09\uFF0F\u30D4\u30A2\u30CE\u306E\u97F3\uFF1ASalamander Grand Piano, Alexander Holm\uFF08CC BY 3.0\u3001\u97F3\u3092 \u5207\u308A\u306C\u3044\u3066 \u4F7F\u7528\uFF09\uFF0F\u5B57\uFF1AMochiy Pop One\u30FBM PLUS Rounded 1c\uFF08SIL OFL\uFF09\uFF0Fthree.js\uFF08MIT\uFF09</p></div>`,"scr"+(n?" dk":"")),be("[data-back]",t)};Y.backPause=()=>{Y.scr="game",P.menu=!1,Y.pause()};Y.sets=n=>{n||zi("set");let t=Y.set,e=Y.AUD.AU,i=o=>Math.round(o*10),s=[["vol","\u5168\u4F53\u306E \u97F3\u91CF",i(ki.vol.get())],["bgm","\u66F2",i(e.bgm)],["se","\u52B9\u679C\u97F3",i(e.se)],["vo","\u58F0",i(e.vo)],["q","\u753B\u8CEA",{auto:"\u81EA\u52D5",0:"\u8EFD\u3044",1:"\u666E\u901A",2:"\u9AD8\u3044",3:"\u6700\u9AD8"}[t.q]],["shake","\u753B\u9762\u306E \u3086\u308C",t.shake?"\u3042\u308A":"\u306A\u3057"],["flash","\u307E\u3076\u3057\u3044 \u5149",t.flash?"\u3042\u308A":"\u3072\u304B\u3048\u3081"],["rum","\u30B3\u30F3\u30C8\u30ED\u30FC\u30E9\u30FC\u306E \u632F\u52D5",t.rum?"\u3042\u308A":"\u306A\u3057"]],r=me.i;Bi(`<div class="on st_"><header><button class="ln" data-nav data-back>\u25C0 \u3082\u3069\u308B</button><h2>\u8A2D\u5B9A</h2></header><div class="ru">${s.map(o=>`<div class="rw" data-nav data-lr="${o[0]}"><span>${o[1]}</span><button class="ar" data-d="-1">\u25C0</button><b>${o[2]}</b><button class="ar" data-d="1">\u25B6</button></div>`).join("")}</div></div>`,"scr"+(n?" dk":"")),me.i=Y.sf?r:1,Y.sf=1,bi(),be("[data-back]",()=>{Y.sf=0,n?Y.backPause():Y.title()}),an(".rw",we).forEach(o=>{o.addEventListener("click",()=>ql(o,1)),o.addEventListener("lr",a=>{let l=o.dataset.lr,c=a.detail,u=h=>Math.round(qt(h+c*.1,0,1)*10)/10;if(l==="vol")ki.vol.set(u(ki.vol.get()));else if(l==="bgm"||l==="se"||l==="vo")e[l]=u(e[l]);else if(l==="q"){let h=["auto","0","1","2","3"];t.q=h[(h.indexOf(String(t.q))+c+5)%5],ee.sc=1,qn.setQ(t.q==="auto"?Hs()?1:2:+t.q);try{localStorage.removeItem("bb_q")}catch{}}else t[l]=t[l]?0:1;qn.noShake=!t.shake,qn.noFlash=!t.flash,Y.AUD.mix();try{localStorage.setItem("bb_set",JSON.stringify(t))}catch{}me.i=yi().indexOf(o),Y.sets(n),l==="vo"&&yn("vo_s0")})})};Y.first=()=>{Fd.get("room")?Y.online():ki.hub.isHost&&ki.hub.code?(Y.online(),setTimeout(()=>ye("[data-a=mk]",we)?.click(),300)):Y.title();let n=()=>{Y.scr==="game"&&Y.tags(),requestAnimationFrame(n)};n()};var v_=document.getElementById("c"),Me=Oh,At,Zl,ri=n=>(n-7)/9,cw={load:0},Vi=n=>R.local[n]&&P.me[n]&&!P.me[n].cpu;Vt.sfx=n=>Me(n);Vt.wake=()=>Nh();var Uo=null;Vt.ev=(n,t)=>{let e=Fo[n];e&&At&&e(t)};var Fo={boom({b:n,cells:t,arms:e}){Uo=n,At.boom(n,t,e);let i=Math.max(...e);Me("boom"+(1+(Math.random()*3|0)),{x:ri(n.x),v:Math.min(1.1,.72+i*.06),r:1.08-Math.min(.22,i*.03),g:.045}),Hl(.45,.16);for(let s in R.local){let r=P.me[s];if(r&&r.al){let o=Math.hypot(r.x-n.x,r.y-n.y);Ws(s,Math.max(.15,.8-o*.09),170)}}},blk({c:n}){At.smash(n,Uo?Uo.x:n%V,Uo?Uo.y:n/V|0),Me("brk",{x:ri(n%V),v:.7,g:.03})},burnit({c:n}){let t=n%V-7,e=(n/V|0)-6;for(let i=0;i<10;i++)At.parts.add({x:t,y:.4,z:e,vx:(Math.random()-.5)*2,vy:1+Math.random()*2,vz:(Math.random()-.5)*2,l:.6,s:.02,k:0,add:1,c:[3,1,.2],sw:5});Me("burn",{x:ri(n%V),v:.5})},press({c:n}){let t=n%V,e=n/V|0;At.shk=Math.min(1,At.shk+.2),At.pr[n]=ls()/1e3;for(let i=0;i<10;i++){let s=i/10*6.3;At.parts.add({x:t-7+Math.cos(s)*.45,y:.1,z:e-6+Math.sin(s)*.45,vx:Math.cos(s)*2.6,vy:.5,vz:Math.sin(s)*2.6,l:.5,s:.14,s1:.42,k:6,c:[.62,.58,.5],a:.55,dr:3.5})}Me("press",{x:ri(t),v:.8,g:.02})},landb({x:n,y:t,id:e}){let i=At.bombs.get(e);i&&(i.t=0),Yh(n,t,6),Me("land",{x:ri(n)})},warp({pid:n,x0:t,y0:e,x1:i,y1:s}){for(let[r,o]of[[t,e],[i,s]])for(let a=0;a<26;a++){let l=a/26*6.3;At.parts.add({x:r-7+Math.cos(l)*.35,y:.1+Math.random()*.2,z:o-6+Math.sin(l)*.35,vx:-Math.sin(l)*1.6,vy:2.2+Math.random()*2,vz:Math.cos(l)*1.6,l:.6,s:.05,k:a%3?1:2,st:.05,c:[1.2,1.6,3.6],dr:2})}Me("warp",{x:ri(i)})},get({pid:n,k:t,x:e,y:i}){let s=At.rigs.get(n),r=zs({1:"#ff9d4a",2:"#5a6cff",3:"#3ec1d3",4:"#7ad04c",5:"#d0457f",6:"#ffcf3a",7:"#f2b84b",8:"#3d8be0",9:"#9a6ae0",10:"#7a5a98",11:"#c0603c"}[t]),o=t===Kt.skull;for(let c=0;c<18;c++){let u=c/18*6.3;At.parts.add({x:e-7+Math.cos(u)*.3,y:.3,z:i-6+Math.sin(u)*.3,vx:Math.cos(u)*1.2,vy:2.4+Math.random()*1.6,vz:Math.sin(u)*1.2,l:.55,s:.07,k:2,c:r.map(h=>h*2.2+.3),dr:3,w:3})}At.parts.add({x:e-7,y:.5,z:i-6,vx:0,vy:0,vz:0,l:.32,s:.2,s1:.95,k:3,c:r.map(c=>c*1.6+.3),a:.8}),s&&(s.fl=1,s.flc=r.map(c=>c*1.1+.4),s.expr(o?"shock":"wow",.9),(!s.act||s.act.n==="item")&&s.play(o?"hit":"item"));let a=P.me[n];Vi(n)||n[0];let l=a&&{1:a.fire,2:a.cap,3:a.spd+2}[t]||3;Me(o?"skull":t===Kt.max?"itemx":"item",{x:ri(e),v:Vi(n)?1:.45,r:o?1:Math.min(1.5,.94+l*.06)}),Vi(n)&&(y_(n,t),Ws(n,.3,90),Math.random()<.45&&Pr(n,hs(ze(n),"i"))),Gs=0},arc({pid:n,x0:t,y0:e,x1:i,y1:s}){Me("throw",{x:ri(t)})},dead({pid:n,by:t,x:e,y:i}){if(Fo.dd[n]===P.n)return;Fo.dd[n]=P.n;let s=e-7,r=i-6;At.shk=Math.min(1,At.shk+.35);let o=zs(Xi(n));for(let a=0;a<30;a++){let l=Math.random()*6.3,c=2+Math.random()*4;At.parts.add({x:s,y:.6,z:r,vx:Math.cos(l)*c,vy:2+Math.random()*4,vz:Math.sin(l)*c,l:.6+Math.random()*.4,s:.09,k:2,c:o.map(u=>u*1.8+.5),g:9,dr:1.5,w:5})}if(Me("dead",{x:ri(e)}),Me("vo_d"+ze(n),{x:ri(e),v:_i.vo}),Vi(n)&&(Ws(n,1,420),Xh=.28,At.zoomAt),Pr(n,hs(ze(n),"d")),t&&t!==n){let a=At.rigs.get(t);a&&!P.dead[t]&&(a.expr("grin",1.6),a.play("cheer",.7)),Vi(t)&&(Me("ko"),x_++,Pr(t,hs(ze(t),"k"),.35)),Jl(t,n)}else Jl("",n);Gs=0},dd:{},revive({pid:n}){Fo.dd[n]=0,Me("revive"),Gs=0},count({n}){if(fs(n===3?"3":String(n),"cnt"),Me("count",{r:1+(3-n)*.06}),n===3&&P.n===1)for(let t in R.local)Vi(t)&&Pr(t,hs(ze(t),"s"))},go(){fs("\u30C9\u30C3\u30AB\u30F3\uFF01","go"),Me("go"),At.zoom.to=0,Io("b"+(sn[P.stage]?.song||1))},round({n}){Fo.dd={},At.reset(),Gs=0,Jl.L=[],Vd=0,qh=0,Y.kos&&Y.kos(),Gl(1);let t=Object.keys(R.local)[0],e=t&&wi(t),i=P.order.map(s=>({pid:s}));At.zoom.k=.55,At.zoom.x=0,At.zoom.y=0,At.zoom.m=.5,At.zoom.to=0,Kn()<-60&&fs(n===1?"\u3088\u30FC\u3044":`\u7B2C${n}\u30E9\u30A6\u30F3\u30C9`,"rdy"),At.want!==sn[P.stage].look&&At.stage(sn[P.stage].look)},res({w:n}){Vd=ls();let t=R.meta,e=n&&wi(n);if(n){let i=At.rigs.get(n);e&&(At.zoom.x=e.x-7,At.zoom.y=e.y-6,At.zoom.m=1.5,At.zoom.oy=-.1,At.zoom.to=1),i&&(i.play(ze(n)%2?"win2":"win"),i.expr("happy",99),i.hold=1,P.winner=n);let s=(t.wins[n]||0)>=t.target;setTimeout(()=>{fs(`${Y.nm(n)} \u306E \u52DD\u3061\uFF01`,"win",Xi(n)),Me("rwin"),Me("vo_w"+ze(n),{v:_i.vo,d:.25}),Pr(n,hs(ze(n),s?"v":"w"),.5),__(e)},350)}else fs("\u3072\u304D\u308F\u3051","win","#8a86a0"),Me("draw");Hl(.7,2.2),Gs=0},leave(){At.zoom.to=0,Io("menu")}},Gs=0,Xh=0,x_=0,Vd=0,qh=0;Vt.me=(n,t)=>{let e=At&&At.rigs.get(t),i=P.me[t];if(!i)return;let s=ri(i.x),r=Vi(t)?1:.5,o={place:"place",kick:"kick",lift:"lift",throw:"throw",punch:"throw"}[n];e&&o&&(e.play(o),n!=="place"&&e.expr("angry",.35)),n==="place"?(Me("place",{x:s,v:r*.9}),Yh(i.x,i.y,3),Ws(t,.12,40)):n==="kick"?(Me("kick",{x:s,v:r}),Ws(t,.35,70),Yh(i.x,i.y,5)):n==="lift"?Me("lift",{x:s,v:r}):n==="throw"?(Me("throw",{x:s,v:r}),Ws(t,.3,70)):n==="punch"?(Me("punch",{x:s,v:r}),Ws(t,.4,80)):n==="remote"?Me("beep",{x:s,v:r}):n==="stop"?Me("stop",{x:s,v:r}):n==="no"&&Vi(t)&&Me("no",{v:.5})};var Yh=(n,t,e)=>{for(let i=0;i<e;i++){let s=Math.random()*6.3;At.parts.add({x:n-7+Math.cos(s)*.3,y:.06,z:t-6+Math.sin(s)*.3,vx:Math.cos(s)*1.1,vy:.3,vz:Math.sin(s)*1.1,l:.4,s:.08,s1:.24,k:6,c:[.66,.6,.46],a:.4,dr:3})}},__=n=>{let t=n?n.x-7:0,e=n?n.y-6:0,i=[[1.6,.35,.3],[.3,.7,1.6],[1.6,1.2,.25],[.4,1.4,.5],[1.4,.5,1.2]];for(let s=0;s<90;s++){let r=Math.random()*6.3,o=1+Math.random()*3;At.parts.add({x:t,y:.8,z:e,vx:Math.cos(r)*o,vy:5+Math.random()*4,vz:Math.sin(r)*o,l:1.8+Math.random(),s:.05+Math.random()*.03,k:4,c:i[s%5],g:6,dr:1.1,sw:5,w:4,fl:9,fo:6})}};function Ws(n,t,e){let i=R.local[n];if(!i||Y.set&&!Y.set.rum)return;let s=navigator.getGamepads?navigator.getGamepads():[];for(let r of s){if(!r||!(i.dev==="gp"+r.index||i.dev==="any"))continue;let o=r.vibrationActuator;o&&o.playEffect&&o.playEffect("dual-rumble",{duration:e,strongMagnitude:t,weakMagnitude:Math.min(1,t*1.3)}).catch(()=>{})}}var y_=(n,t)=>{let e=document.createElement("b");e.className="pop";let i=P.me[n];e.innerHTML=`<img src="${Zl.icon(Lo[t])}">${{1:"\u706B\u529B",2:"\u30DC\u30E0",3:"\u306F\u3084\u3055",4:"\u30AD\u30C3\u30AF",5:"\u3064\u3089\u306C\u304D",6:"\u706B\u529B \u3055\u3044\u3060\u3044",7:"\u306A\u3052\u308B\u30FB\u30D1\u30F3\u30C1",8:"\u30EA\u30E2\u30B3\u30F3",9:"\u30E9\u30A4\u30F3\u30DC\u30E0",10:"\u306E\u308D\u3044\u2026",11:"\u304B\u3079\u306C\u3051"}[t]}${t<4?"<i>\uFF0B1</i>":""}`;let s=At.scr(i.x-7,1.7,i.y-6);e.style.left=s[0]+"px",e.style.top=s[1]+"px",document.getElementById("fxl").append(e),setTimeout(()=>e.remove(),1100)},Lo={1:"i_fire",2:"i_bomb",3:"i_speed",4:"i_kick",5:"i_pierce",6:"i_max",7:"i_glove",8:"i_remote",9:"i_line",10:"i_skull",11:"i_wall"},Jl=(n,t)=>{Y.ko&&Y.ko(n,t)};Jl.L=[];function b_(){let n=[],t=P.sim,e=P.ft;for(let i of P.order){let s=wi(i);if(!s)continue;let r=P.me[i],o=Math.round(s.x),a=Math.round(s.y),l=a*V+o,c=s.al&&!s.gh&&P.dm&&P.dm[l]<e+42;n.push({pid:i,who:ze(i),x:s.x,y:s.y,d:s.d,mv:s.m,al:s.al&&!P.dead[i],gh:s.gh,cu:s.cu,iv:s.iv,carry:t.bombs.some(u=>u.held===i),slip:r?r.slip:0,ice:P.map.ice[l],spd:r?r.spd:2,col:Xi(i),me:!!Vi(i),danger:c,win:P.res&&P.res.w===i})}return n}var Hd=0,Gd=0;function Wd(n,t){let e=t??Math.min(.1,(n-Hd)/1e3||0);Hd=n,Mu();let i=P.active&&R.meta&&R.meta.st==="game";if(i){if(!P.menu)for(let s in R.local){let r=Go(s);if(r&&r.pst){Y.pause();break}}if(P.menuGuard&&performance.now()<P.menuGuard)for(let s in pn)pn[s].pa=!1,pn[s].pbb=!1;R.db.hold&&R.db.hold(Y.scr==="pause"||Y.scr==="game"&&document.hidden),Au(e),R.db.frz&&R.db.frz()&&(e=0)}Y.scr==="lobby"&&Bd(),Y.scr!=="game"&&Do(),Xh>0&&(Xh-=e,e*=.35),Y.stop!==2&&(P.sim&&P.active&&At.cur&&(P.ft=(R.db.now()-P.t0)/Ze,(Gd-=e)<0&&(Gd=.1,P.dm=kr(P.sim)),At.sync({s:P.sim,ft:P.ft},e===0?0:e,At.V_=b_()),!qh&&P.ft>Ye-150&&P.ft<Ye+50&&i&&(qh=1,fs("\u77F3\u304C \u3075\u3063\u3066\u304F\u308B\uFF01","warn"),Me("siren"),Gl(1.12))),(Gs-=e)<0&&(Gs=.1,zd()),Y.tick&&Y.tick(e),!Y.stop&&At.draw(e))}var Xd=1,Kl=n=>{if(Xd){try{Wd(n),No(n)}catch(t){console.error(t),Kl.e||(Kl.e=1,setTimeout(()=>{throw t}))}requestAnimationFrame(Kl)}},Gh=0,$l=0,Wh=0;function No(n){if(document.hidden||!At||!At.cur||Y.set.q!=="auto"){Gh=n;return}let t=n-Gh;if(Gh=n,t>250||t<=0||(Wh+=t,$l++,$l<50))return;let e=Wh/$l;if(Wh=$l=0,No.skip>0){No.skip--;return}if(e>21){ee.sc>.72?(ee.sc=Math.max(.7,ee.sc*.86),At.size()):ee.L>0&&(ee.sc=1,At.setQ(ee.L-1)),No.skip=2;try{localStorage.setItem("bb_q",JSON.stringify({L:ee.L,sc:ee.sc}))}catch{}}}No.skip=2;addEventListener("resize",()=>{At&&(Y.layout(),At.size())});async function M_(){let n=document.getElementById("ldb"),t=i=>{n.style.width=i*100+"%"};t(.08),Y.set=Object.assign({q:"auto",shake:1,flash:1,rum:1,rng:1},(()=>{try{return JSON.parse(localStorage.getItem("bb_set")||"{}")}catch{return{}}})());let e=new URLSearchParams(location.search);if(Y.set.q!=="auto")ee.L=+Y.set.q;else{let i=(()=>{try{return JSON.parse(localStorage.getItem("bb_q"))}catch{return null}})(),s=matchMedia("(pointer:coarse)").matches;if(ee.L=s?1:2,i&&i.L>=0)ee.L=i.L,ee.sc=i.sc;else try{let r=document.createElement("canvas").getContext("webgl2"),o=r.getExtension("WEBGL_debug_renderer_info"),a=o?r.getParameter(o.UNMASKED_RENDERER_WEBGL):"";/SwiftShader|llvmpipe|Software|Basic/i.test(a)?(ee.L=0,ee.sc=.7):/Intel.*(HD|UHD)/i.test(a)&&(ee.L=1),r.getExtension("WEBGL_lose_context")?.loseContext()}catch{}}e.get("q")!=null&&(ee.L=+e.get("q"),ee.sc=1,Y.set.q=String(ee.L));try{At=new Ir(v_)}catch{document.getElementById("ldt").textContent="\u3053\u306E\u7AEF\u672B\u3067\u306F 3D\u306E \u8868\u793A\uFF08WebGL2\uFF09\u304C \u4F7F\u3048\u307E\u305B\u3093\u3002";return}At.noShake=!Y.set.shake,At.noFlash=!Y.set.flash;try{await Promise.all([At.load().then(()=>t(.6)),document.fonts.load('40px "Mochiy Pop One"',"\u3042\u52DD"),document.fonts.load('800 20px "M PLUS Rounded 1c"',"\u3042")]),await At.stage(1),t(.95)}catch(i){console.error(i),document.getElementById("ldt").textContent="\u8AAD\u307F\u3053\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u901A\u4FE1\u3092 \u78BA\u304B\u3081\u3066\u3001\u958B\u304D\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002";return}Zl=new Bl(At),Y.g=At,Y.fr=Zl,Y.AUD=Wl,Nd(),t(1),document.getElementById("ld").classList.add("off"),e.get("manual")?Xd=0:requestAnimationFrame(Kl),Y.first(),window.__b={S:R,G:P,addLocal:Zs,UI:Y,g:At,fr:Zl,Q:ee,frame:Wd,openRoom:vs,memDB:Gr,hostStart:Wo,leaveRoom:ai,devs:()=>pn,curTick:Kn,viewOf:wi,addEv:Ys,rp:Bt,AUD:Wl,ready:1}}M_();})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
