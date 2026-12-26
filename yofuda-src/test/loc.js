await T.ev(([k])=>{const A=__y;A.force={room:k,desk:k+1,back:1};A.solo('poker',{n:3,lv:1,rate:0,len:0})},[+(process.env.K||0)]);await T.p.waitForFunction(()=>__y.mode==='play',null,{timeout:60000});await T.run(2);
await T.ev(()=>{const A=__y,R=A.room;A.pz=0;const w=A.o.who;w[1].id='x';w[2].id='y';R.on=1;R.tick=()=>{};R.sit('x',1);R.sit('y',2);A.S.place=[[1.0,1.25,1.3],[1.7,.8,3],46];A.S.jump=1});await T.run(1);await T.shot('sofa');
await T.ev(()=>{__y.S.place=[[-4.2,1.35,-1.1],[-5.6,.85,-.7],54];__y.S.jump=1});await T.run(1);await T.shot('booth');
await T.ev(()=>{__y.S.place=[[1.6,1.22,2.75],[-.2,.85,-.6],56];__y.S.jump=1});await T.run(1);await T.shot('fromsofa');await T.ev(()=>{const m=__y.S.seat[2].man.o;m.position.set(-5.45,.02,-2.16);m.rotation.y=0});
await T.ev(()=>{__y.S.place=[[-5.7,1.24,-.5],[-3.6,1.0,-1.35],54];__y.S.jump=1});await T.run(1);await T.shot('frombooth');
