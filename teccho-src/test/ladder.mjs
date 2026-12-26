// はしご：のぼる・おりる・途中で はなれる・COMが 道として 使えるか（画面なし）
import {Phys,Nav,HARB} from '../web/phys.js';import {Game} from '../web/game.js';
const C={...HARB,nh:8};const col=[[0,2,-5,3,2,2,0,0]];/* 高さ4の 台 */const ramp=[[0,0,-2.5,0,4,-3.6,1,1]];
const W={col,ramp,brk:[],lamp:[]};const ph=new Phys(col,ramp,C),nav=new Nav(ph);let ng=0;const ok=(n,v,x='')=>{console.log(v?'○':'×',n,x);if(!v)ng++};
const a=nav.node(0,0,3),b=nav.node(0,4,-5),p=nav.path(a,b);ok('道が つながる',!!p&&p.some(n=>n.lad),p&&p.length);
const G=new Game(W,ph,nav);G.start({mode:'kill',n:1,lv:1,time:600,score:99,demo:1});const m=G.men[0];G.men[1].alive=false;G.men[1].resT=1e9;m.cpu=false;m.alive=true;
const go=(n,inp,yaw)=>{for(let i=0;i<n;i++){m.yaw=yaw;Object.assign(m.in,{mx:0,mz:0,jump:0,crouch:0,sprint:0,fire:0,ads:0},inp);G.move(m,1/60)}};
Object.assign(m,{x:.1,y:0,z:-1.5,vx:0,vz:0,vy:0,air:false,ldr:null,vault:null});go(30,{mz:1},0);ok('つかまる',!!m.ldr,m.y.toFixed(2));go(130,{mz:1},0);ok('上に 着く',Math.abs(m.y-4)<.05&&!m.ldr,m.y.toFixed(2)+' z'+m.z.toFixed(2));
Object.assign(m,{x:0,z:-4.2});go(90,{mz:1},Math.PI);ok('上から おりはじめる',!!m.ldr||m.y<3.9,m.y.toFixed(2));go(90,{mz:1},Math.PI);ok('下に 着く',m.y<.05&&!m.ldr,m.y.toFixed(2));
Object.assign(m,{x:0,y:0,z:-2.4,ldT:0});go(50,{mz:1},0);const y=m.y;go(1,{},0);go(1,{jump:1},0);ok('途中で とびおりる',y>.8&&!m.ldr,y.toFixed(2));go(60,{},0);ok('地面に もどる',m.y<.05,m.y.toFixed(2));
process.exit(ng?1:0);
