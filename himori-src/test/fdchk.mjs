// 筆の字の表に 無い字がないか：題・技・試練・装い・見出しに使う字を ぜんぶ通す。node --experimental-default-type=module fdchk.mjs
import fs from 'fs';globalThis.document={documentElement:{style:{setProperty(){}},classList:{add(){}}}};globalThis.Image=class{};
const T=await import('../../himori/js/trials.js'),F=await import('../../himori/js/fude.js');const m=fs.readFileSync(new URL('../../himori/js/main.js',import.meta.url),'utf8'),g=fs.readFileSync(new URL('../../himori/js/game.js',import.meta.url),'utf8');
const L=[];for(const s of[m,g]){for(const r of s.matchAll(/(?:\.title|\.pop|\.big|panel|\bfd)\(\[?'([^']+)'/g))L.push(r[1])}
for(const k of['TRI','WAZA','FIT','MICHI','JIN','OSHI'])for(const x of T[k])L.push(x.n);L.push(T.DOJO.n,...T.URT.map(x=>x[0]));for(const r of g.matchAll(/ui\.big\(\[([^\]]+)\]/g))L.push(r[1].replace(/'|,/g,''));for(const r of(m.match(/const N=\{[^}]+\}/g)||[]))L.push(...[...r.matchAll(/\['([^']*)'/g)].map(x=>x[1]));
for(const r of g.slice(g.indexOf('FUDA=[')).split('\n];')[0].matchAll(/\{k:'\w+',n:'([^']+)'/g))L.push(r[1]);
for(const s of L){const b=F.miss.size;F.fd(s);if(F.miss.size>b)console.log('無い字を使う題：',s)}console.log(L.length+'こ調べた　無い字：',[...F.miss].join('')||'なし');
