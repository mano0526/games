import fs from 'fs';import {World,Sim,HZ} from '../web/sim.js';import {build} from '../web/level.js';
const kd='/tmp/claude-0/s/307920143818/scratchpad/kit';const kit={};for(const f of fs.readdirSync(kd))if(f.endsWith('.json'))Object.assign(kit,JSON.parse(fs.readFileSync(kd+'/'+f)));
const L=build(kit,{solo:1});const W=new World(L);const s=new Sim(W,{n:1,chain:0});for(let i=0;i<100;i++)s.step([]);const p=s.P[0];console.log(p.x,p.y,p.z,p.vy,p.gr,W.S.n);
for(const [D,k] of s.gather(p.x-.4,p.y-.4,p.z-.4,p.x+.4,p.y+2,p.z+.4))console.log([...D.slice(k,k+12)].map(v=>v.toFixed(2)).join());
