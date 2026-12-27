// コースの 形を Blender へ わたす：node dump.mjs 番号 出力.json
import * as G from '../web/sim.js';import fs from 'fs';
const c=+process.argv[2],t=G.buildTrack(c,{def:c>=100?G.ARENAS[c-100]:undefined});const r=v=>Math.round(v*1000)/1000;
const F=s=>({x:r(s.x),y:r(s.y),z:r(s.z),tx:r(s.tx),tz:r(s.tz),w:r(s.w),off:r(s.off),open:+s.open,gap:+!!s.gap,fly:+!!s.fly,ice:+!!s.ice,water:+!!s.water,deep:+!!s.deep,tun:+!!s.tun,wood:+!!s.wood,rail:+!!s.rail,canyon:+!!s.canyon,nw:s.nw||0,fw:+!!s.fw,inMain:+!!s.inMain,dirt:+!!s.dirt});
fs.writeFileSync(process.argv[3],JSON.stringify({ci:c,name:t.def.name,theme:t.def.theme,N:t.N,S:t.S.map(F),br:t.br&&{S:t.br.S.map(F),ia:t.br.ia,ib:t.br.ib,side:t.br.side,kind:t.br.kind,open:+t.br.open},ramps:t.ramps,bramps:t.br?t.br.ramps:[],pads:t.pads,springs:t.springs,boxes:t.boxes.map(b=>[r(b.x),r(b.y),r(b.z)]),obs:t.obs,pillars:t.pillars,R:t.def.R,W:t.def.w}));
