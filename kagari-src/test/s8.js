// 戦い以外の画面：地図・報酬・店・休憩・宝箱（ACT=0〜2）
export default async({p})=>{const act=+(process.env.ACT||0);await p.evaluate(a=>{__k.run.start([{ch:'igusa',name:'a'}],0,5);const G=__k.run.G,S=G.S;if(a){S.act=a;S.floor=a*14;G.mkmap();S.act=a}S.ps[0].gold=300;__k.run.shown='';__k.run.show()},act);await p.run(40);await p.shot('z_map');
const go=async(k,f)=>{await p.evaluate(f);await p.evaluate(()=>{__k.run.G.S.floor++;__k.run.show()});await p.run(40);await p.waitForTimeout(500);await p.run(10);await p.shot('z_'+k)};
await go('shop',"__k.run.G.shop()");await go('rest',"{const S=__k.run.G.S;S.ph='rest';S.rs={0:0};S.ps[0].hp=40}");await go('chest',"{const S=__k.run.G.S;S.ph='chest';S.ct={0:{r:'suzu',g:25,op:0}}}");
await go('rw',"{const G=__k.run.G,S=G.S;G.fight(['nezu','nezu'].filter(x=>0).concat(Object.keys({}))||[],'m')||0;S.F.es=[];G.reward('e')}")}
