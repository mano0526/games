// めあて：前の世界の 番号が ずれないか、町・釣りの めあてが 本筋を ふさがないか
const L=require('./lib.js');(async()=>{const t=await L.open({vp:{width:960,height:540}});await t.start(4242);await t.run(30);
console.log(await t.p.evaluate(async()=>{const h=__h,out=[];const say=()=>{h.S.flags.gv&&0;for(let i=0;i<20;i++)h.step();for(let i=0;i<30;i++)h.UI.hud();return h.S.flags.goal};
for(const [g,want] of [[3,3],[5,5],[6,7],[7,9],[12,15],[19,22]]){const S=h.S;S.flags={goal:g};await h.save();await h.loadGame('w1');out.push((h.S.flags.goal===want?'○ ':'× ')+g+'→'+h.S.flags.goal);await h.loadGame('w1');if(h.S.flags.goal!==want)out.push('× もう1度 読むと ずれる '+h.S.flags.goal)}return out.join('\n')}),t.err);
await t.p.evaluate(()=>{__h.S.flags.goal=6;__h.UI._g=-1;document.querySelector('#goal').classList.remove('done')});await t.run(130);if(process.argv[2])await t.shot(process.argv[2]+'/goal.png');const g=await t.p.evaluate(()=>document.querySelector('#goal').textContent);console.log(g.includes('鍛冶屋')?'○':'×',g);await t.b.close()})()
