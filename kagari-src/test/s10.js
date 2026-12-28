// 題名と、4人の協力の戦い・1人ずつの戦い
export default async({p})=>{await p.waitForTimeout(300);await p.run(50);await p.shot('t_title');
const f=async(n,ch,es,act)=>{await p.evaluate(([ch,es,act])=>{__k.run.start(ch.map((c,i)=>({ch:c,name:['ほのか','そら','みなと','つむぎ'][i]})),0,5);const G=__k.run.G,S=G.S;S.act=act;S.floor=act*14+3;G.fight(es,'m');G.ev=[];__k.run.shown='';__k.run.show()},[ch,es,act]);await p.waitForTimeout(1400);await p.run(60);await p.idle();await p.shot('t_'+n)};
await f('co4',['igusa','shikimi','tobari','iwane'],['kane','usagi','haguma'],2);await f('co2',['tobari','iwane'],['shisho','sumi'],1);await f('shi',['shikimi'],['maki'],1);await f('iwa',['iwane'],['tengu'],2);await f('tob',['tobari'],['tako'],1)}
