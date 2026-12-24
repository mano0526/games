import sys
lv,seeds,mode=sys.argv[1:4]
print("""const out=[];const look=p=>{const c=g.cam.position,dx=p.x-c.x,dy=p.y-c.y,dz=p.z-c.z;g.yaw=Math.atan2(dx,dz);g.pitch=-Math.atan2(dy,Math.hypot(dx,dz))};const W2=ms=>new Promise(r=>setTimeout(r,ms));
for(const sd of ["""+seeds+"""]){await g.start("""+lv+""",sd);g.intro=0;S(3);g.__p=0;const L=g.L,R=2.0*L.s;const vis=()=>g.items.filter(i=>!i.got&&(i.ex||i.sp.visible&&i.g>.3)&&i.role!=='junk').sort((a,b)=>a.role==='needle'?-1:1)[0];let k=0;const pts=[];
 for(const dep of [0,1,2,3])for(let r=R*.92;r>0;r-=.38){const n=Math.max(1,Math.round(6.283*r/.40));for(let i=0;i<n;i++)pts.push([Math.cos(i/n*6.283)*r,-.8+Math.sin(i/n*6.283)*r])}
 let pi=0;while(g.st==='play'&&k<230&&pi<pts.length){k++;if(g.win){S(12,.05);continue}const v=vis();let t;if(g.prick>(g.__p||0)){g.__p=g.prick;const u=g.items.find(i=>i.role==='needle'&&!i.got);for(const[a,b]of[[.12,0],[-.12,.05],[0,-.12],[0,.1]])pts.splice(pi,0,[u.p.x+a,u.p.z+b])}if(v){t={x:v.o.position.x,y:v.o.position.y,z:v.o.position.z}}else{const q=pts[pi++];t={x:q[0],y:g.hay.H(q[0],q[1]),z:q[1]};if(t.y<.05)continue}
  const a=Math.atan2(t.z+.8,t.x);const c=g.hu.pos,tx=t.x+Math.cos(a)*1.0,tz=t.z+Math.sin(a)*1.0,d=Math.hypot(tx-c.x,tz-c.z);if(d>.3){g.hu.place(tx,tz,0);g.time+=Math.min(3.2,d/1.3)}look(t);S(6,.05);look(t);S(3,.05);g.digDown();S(v?1:"""+('10' if mode=='big' else '1')+""",.05);g.digUp();S(8,.05);await W2(1)}
 out.push(['lv',"""+lv+""",'seed',sd,g.st,'t',g.time.toFixed(0),'lim',L.t,'digs',g.digs,'pr',g.prick].join(' '))}return out.join('\\n')""")
