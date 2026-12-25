import {Gfx} from './gfx.js';
const q=new URLSearchParams(location.search);const g=new Gfx(document.querySelector('canvas'),+(q.get('q')||2),'teccho/');window.g=g;await g.load(x=>window.__p=x);g.bakeLights();window.ready=1;
