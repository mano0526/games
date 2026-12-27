// のぞきこみ：壁ぎわで ねらった時に 体が かたむくか。 peek.mjs 戦場 回数
// 目が 壁の中に 入らない・ふらつかない・出した頭には 弾が 当たる・体は かくれたまま、を 数える
import {Game,TLT} from '../web/game.js';import fs from 'fs';const [,,mp='pier',N=4000]=process.argv;let s=11;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const g=new Game(JSON.parse(fs.readFileSync((process.env.TC||'/home/user/games/teccho')+'/'+mp+'.json')));g.ev=()=>{};g.start({n:1,mode:'kill',lv:0,time:999,lim:0,hr:0,law:{hr:1,sp:0}});g.st='play';const m=g.me,e=g.men.find(o=>o.team);const nd=g.nav.N.filter(n=>!n.out&&!n.lad);
let near=0,tl=0,inw=0,fl=0,hit=0,saw=0,body=0,shot=0;for(let q=0;q<+N;q++){const n=nd[Math.random()*nd.length|0],y=Math.random()*6.283;m.reset([n.x,n.y,n.z,y]);m.in.ads=1;m.in.crouch=q%3===0?1:0;let c=0,l=0;for(let i=0;i<50;i++){m.crouch=!!m.in.crouch;m.cr=m.in.crouch;m.vx=m.vz=0;g.gun(m,1/60);const t=m.tlG||0;if(t!==l)c++;l=t}
 const f=[-Math.sin(y),-Math.cos(y)],r=(o,L)=>g.ph.ray(o[0],o[1],o[2],o[0]+f[0]*L,o[1],o[2]+f[1]*L,0);const o0=[n.x,n.y+m.eye,n.z];if(r(o0,1.5)<1)near++;if(!l)continue;tl++;if(c>1)fl++;const p=m.eyeP;if(g.ph.ray(o0[0],o0[1],o0[2],p[0],p[1],p[2],0)<1)inw++;shot++;
 // 相手を 6m 先（出した目の まっすぐ前）に 置いて、頭と 腹を ねらう
 const E=[p[0]+f[0]*4.6,p[1],p[2]+f[1]*4.6];const go=(x,y2,z)=>{const d=[x-E[0],y2-E[1],z-E[2]],L=Math.hypot(...d);const M=g.men;return g.shot(e,E,d.map(v=>v/L),{pel:1})};const lf=.13;const hx=m.x-Math.sin(y)*lf+Math.cos(y)*TLT*m.tlt,hz=m.z-Math.cos(y)*lf-Math.sin(y)*TLT*m.tlt;const h=go(hx,m.y+m.ht-.15+.10*m.cr,hz);if(h.man===m&&h.head)hit++;const b=go(m.x,m.y+m.ht*.35,m.z);if(b.man===m)body++}
console.log(mp,`目の前が 壁 ${near}　かたむいた ${tl}　目が 壁の中 ${inw}　ふらつき ${fl}　出した頭に 当たる ${hit}/${shot}　腰に 当たる ${body}/${shot}`);process.exit(inw||fl?1:0)
