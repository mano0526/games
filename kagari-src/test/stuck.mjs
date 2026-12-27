// 終わらない試合をさがして その場を見せる。node stuck.mjs キャラ はじめ 数
import {run} from './think.mjs';const [ch,a,n]=process.argv.slice(2);
for(let i=+a;i<+a+ +n;i++){const l=run({ch:ch.split('+'),seed:i,acts:9});if(l.stuck){const S=l.S,F=S.F;console.log(i,S.ph,S.act,S.floor,F&&JSON.stringify({t:F.t,es:F.es.map(e=>[e.id,e.hp,e.mhp,e.st,e.block]),p:F.pl.map(p=>({hp:S.ps[p.i].hp,e:p.e,st:p.st,cnt:p.cnt,hand:p.hand.map(c=>c.id),dr:p.draw.length,di:p.disc.length,ask:p.ask,b:p.block}))}).slice(0,1500))}}
