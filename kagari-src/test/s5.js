// 4人それぞれ：えらぶ画面と 戦闘（2手 使った所）。CHS=…
export default async({p})=>{for(const ch of(process.env.CHS||'shikimi,tobari,iwane').split(',')){await p.evaluate(ch=>{__k.Sc.choose(__k.run,{ch})},ch);await p.run(40);await p.shot('ch_'+ch);
 await p.evaluate(ch=>{__k.run.start([{ch,name:''}],0,7);const G=__k.run.G,S=G.S;G.enter(+Object.keys(S.map.N).find(x=>S.map.N[x].k==='m'));__k.run.shown="";__k.run.show()},ch);await p.waitForTimeout(500);await p.run(90);await p.shot('f_'+ch);
 await p.evaluate(()=>{const r=__k.run,G=r.G,q=G.F.pl[0];const c=q.hand.find(c=>/hit|tobi|doku|tate/.test(c.id));r.do(['card',c.u,G.foes()[0].i])});await p.run(9);await p.shot('a_'+ch);await p.run(30)}}
