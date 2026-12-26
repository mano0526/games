// 連続技の さがし出し：いちばん強い れんぞくと「終わらない れんぞく（無限）」がないかを 幅をしぼった総当たりで調べる
import{newMatch,step,CH,L,R,U,D,P1,P2,P3,SP,PA,IM,AS,WALL,SMAX}from'../src/sim.js';
const clone=S=>structuredClone(S);const A={'弱':P1,'中':P2,'強':P3,'下弱':D|P1,'下中':D|P2,'下強':D|P3,'必':SP,'前必':SP|R,'下必':SP|D,'後必':SP|L,'前中':R|P2,'ラッシュ':PA|R,'衝':IM};
const FREE={idle:1,walkF:1,walkB:1,crouch:1};
export function search(c0,c1,{corner=0,meter=0,sa=0,width=30,max=26}={}){
  const S0=newMatch(c0,c1);while(S0.ph!=='fight')step(S0,0,0);const x=corner?WALL:400;S0.f[1].x=x;S0.f[0].x=x-800;S0.f[1].hp=1e7;S0.f[0].dg=meter;S0.sg[0]=sa;
  const acts={...A};if(sa){acts['超1']=SP|P3;acts['超3']=SP|P3|D}
  let beam=[{S:S0,seq:[],dmg:0}],best={dmg:0,seq:[]},depth=0;
  for(;depth<max&&beam.length;depth++){const nx=[];
    for(const b of beam)for(const k in acts)for(const wait of b.seq.length?[0,1]:[0]){ // 0=すぐ（キャンセル） 1=動けるようになってから
      const S=clone(b.S),p=S.f[0],d=S.f[1],h0=d.cmb,la0=d.la;let ok=1,g=0;
      if(wait){while(!FREE[p.st]&&p.st!=='rush'&&g++<90){step(S,0,R|D);if(FREE[d.st]||d.st==='block'){ok=0;break}}if(!ok)continue}
      const inp=acts[k];step(S,inp,b.seq.length?R|D:0);let hit=0;
      const block=!S.f[1].cmb?0:S.f[0].x<S.f[1].x?R|D:L|D;
      for(g=0;g<70;g++){step(S,k==='ラッシュ'&&g<3?PA|R:0,d.cmb?block:0);if(d.cmb>h0&&d.la!==la0&&b.seq.length||(!b.seq.length&&d.cmb>0)){hit=1;break}
        if(b.seq.length&&(FREE[d.st]||d.st==='block'||d.st==='down'||d.st==='up'))break;if(k==='ラッシュ'&&p.st==='rush'&&S.fr-(p.rf||0)>9&&g>10){hit=2;break}}
      if(!hit)continue;const seq=[...b.seq,(wait?'・':'→')+k],dmg=d.dealt;if(dmg>best.dmg)best={dmg,seq,hits:d.cmb};nx.push({S,seq,dmg,key:[Math.round((d.x-p.x)/60),p.dg/500|0,p.st,p.mv,d.st,d.jug].join()})}
    nx.sort((a,b)=>b.dmg-a.dmg||a.S.fr-b.S.fr);const seen=new Set();beam=nx.filter(n=>!seen.has(n.key)&&seen.add(n.key)).slice(0,width)}
  return{...best,depth,endless:depth>=max}}
if(process.argv[1].endsWith('combo.mjs')){const only=process.argv[2];let bad=0;for(const c of only?[+only]:[0,1,2,3])for(const corner of[0,1])for(const[meter,sa]of[[0,0],[6000,0],[6000,SMAX]]){const r=search(c,c?0:1,{corner,meter,sa});if(r.endless||r.dmg>6500)bad++;console.log(r.endless||r.dmg>6500?'NG':'OK',CH[c].name,corner?'壁':'中央','気力'+meter/1000,'超'+sa/1e4,'最大',r.dmg,r.hits+'発',r.endless?'★終わらない':'',r.seq.slice(0,14).join(' '))}process.exitCode=bad?1:0}
