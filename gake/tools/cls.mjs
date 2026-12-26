// 見た目の名前（class）が 1つの言葉だけで きまりを 持ち（.fin{…} など）、別々の行から 使われていないか。名前を 足したら 走らせる： node cls.mjs
import fs from 'fs';const D=new URL('../../',import.meta.url).pathname,css=fs.readFileSync(D+'gake.html','utf8'),L=fs.readFileSync(D+'gake/js/main.js','utf8').split('\n');
const solo={};for(const m of css.matchAll(/(?:^|[},\n])(?:#ui )?\.([a-z][\w-]*)(?=[,{:])/g))solo[m[1]]=(solo[m[1]]||0)+1;
const use={};L.forEach((l,i)=>{const add=(s)=>{for(const c of s.replace(/\$\{[^}]*\}/g,' ').split(/[^\w-]+/))if(solo[c])(use[c]||(use[c]=new Set())).add(i+1);};for(const m of l.matchAll(/class="([^"]*)"/g))add(m[1]);for(const m of l.matchAll(/classList\.(?:add|toggle)\('([^']*)'/g))add(m[1]);for(const m of l.matchAll(/className[+=]+'([^']*)'/g))add(m[1]);for(const m of l.matchAll(/class="[^"]*\$\{([^"]*)"/g))for(const q of m[1].matchAll(/'([^']*)'/g))add(q[1]);});
for(const [c,s]of Object.entries(use).sort())if(s.size>1)console.log(c.padEnd(10),'行 '+[...s].join(' '));
