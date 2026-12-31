import {rig} from './rig.js';
export function rigShow(c,P,REST,L){c.width=1500;c.height=1100;const g=c.getContext('2d');g.fillStyle='#2b2a3e';g.fillRect(0,0,1500,1100);L.forEach(([e,p],i)=>{g.save();g.translate(260+i*480,600);g.scale(.8,.8);rig(g,P,{...REST,...p},e);g.restore()})}
