# 使い方： node shot.js x.png 320 200 0 "$(python3 walk.py 面 種,種 big|tap)"
# 人のまね：瞬間移動せず、歩いて・視点を少しずつ動かして 上から順に掘る。針の場所は 見えるまで使わない
import sys
lv,seeds=sys.argv[1],sys.argv[2];big=len(sys.argv)<4 or sys.argv[3]=='big'
print("""const out=[];const ad=(a,b)=>{let d=(b-a)%6.28319;if(d>3.14159)d-=6.28319;if(d<-3.14159)d+=6.28319;return d};
for(const sd of ["""+seeds+"""]){await g.start("""+lv+""",sd);g.intro=0;S(3,.05);const L=g.L,R=2.0*L.s,W=g.SV.keys;let lost=0,digs=0,frames=0,maxd=0;
 const vis=()=>g.items.find(i=>!i.got&&i.ex&&i.role!=='junk');
 const go=(p,tolv,max)=>{let n=0,st=0,lx=0,lz=0;for(;n<max&&g.st==='play'&&!g.win;n++){const h=g.hu.pos,c=g.cam.position,dx=p.x-h.x,dz=p.z-h.z,d=Math.hypot(dx,dz),wy=Math.atan2(dx,dz);
   if(Math.hypot(h.x-lx,h.z-lz)<.02)st++;else st=0;lx=h.x;lz=h.z;const far=d>1.25&&st<7;const cx=p.x-c.x,cz=p.z-c.z,cd=Math.hypot(cx,cz);const ty=far||cd<.08?wy:Math.atan2(cx,cz),tp=-Math.atan2(p.y-c.y,Math.max(.05,cd));
   const ey=ad(g.yaw,ty),ep=tp-g.pitch;g.IN.lx+=-Math.max(-.35,Math.min(.35,ey*.35));g.IN.ly+=Math.max(-.3,Math.min(.3,ep*.35));
   g.K[W.fwd]=far&&Math.abs(ey)<.6;g.K[W.back]=d<.7;g.step(.05);if(!far&&d>=.7&&g.aim.distanceTo(p)<tolv){g.K[W.fwd]=g.K[W.back]=false;return true}}g.K[W.fwd]=g.K[W.back]=false;return false};
 const pts=[];for(const dep of [0,1,2,3])for(let r=R*.92;r>0;r-=.38){const n=Math.max(1,Math.round(6.283*r/.40));for(let i=0;i<n;i++)pts.push([Math.cos(i/n*6.283)*r,-.8+Math.sin(i/n*6.283)*r])}
 for(let pi=0;pi<pts.length&&g.st==='play';){if(g.win){g.step(.05);continue}const v=vis();let p;if(v&&(v.tr=(v.tr||0)+1)<9)p=v.o.position.clone();else{const q=pts[pi++];p=new g.T.Vector3(q[0],g.hay.H(q[0],q[1]),q[1]);if(p.y<.05)continue}
  const ok=go(p,v?.03:.10,90);if(!ok)lost++;maxd=Math.max(maxd,g.hd);g.digDown();S(v?1:"""+('10' if big else '1')+""",.05);g.digUp();S(8,.05);digs++;await new Promise(r=>setTimeout(r,1))}
 for(let i=0;i<60&&g.st==='play';i++)g.step(.05);
 out.push(['lv',"""+lv+""",'seed',sd,g.st,'t',g.time.toFixed(0),'lim',g.limit,'digs',g.digs,'pr',g.prick,'left',g.left,'lost',lost+'/'+digs,'yawerr',ad(g.hu.yaw,g.yaw).toFixed(2)].join(' '))}return out.join('\\n')""")
