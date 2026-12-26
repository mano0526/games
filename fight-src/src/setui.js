/* 目で見て いじる 設定の 部品：つまみ・コントローラーの絵・キーボードの絵 */
import{ACT,get,KN,BN}from'./input.js';
/* つまみ：k＝名前、v＝0〜10。左右の キー・引っぱる・おす、の どれでも 動く（main.js の slPut） */
export const slider=(k,nm,v,t='')=>`<div class="row"><b>${nm}</b><button class="sld" data-a="sl:${k}" data-sl="${k}" data-v="${v}" aria-label="${nm}" style="--p:${v/10}"><i></i><u></u></button><em class="vn">${v||(t||'0')}</em></div>`;
const SH={'弱パンチ':'弱P','中パンチ':'中P','強パンチ':'強P','弱キック':'弱K','中キック':'中K','強キック':'強K','弱攻撃':'弱','中攻撃':'中','強攻撃':'強','必殺技':'必殺','超必殺技':'超必殺'},short=n=>SH[n]||n;
export const CLS=n=>/^弱/.test(n)?'cl':/^中/.test(n)?'cm':/^強/.test(n)?'ch':/必殺/.test(n)?'cs':'cd';
/* コントローラー：[番号, 横%, たて%, はば%]（番号は ブラウザーの 決まり） */
const PB=[[6,17,8,17],[4,17,22,17],[7,83,8,17],[5,83,22,17],[3,76,36,11.5],[2,65.5,50,11.5],[1,86.5,50,11.5],[0,76,64,11.5],[10,24,46,13],[11,60,76,13]];
const who=(ty,c,v)=>ACT[ty].findIndex((a,i)=>get(ty,i,c)===v);
const cell=(v,x,y,w,ty,c,sel,lb,h='')=>{const i=who(ty,c,v),n=i<0?'':short(ACT[ty][i][1]);return`<button class="pb ${n?CLS(ACT[ty][i][1]):'no'} ${i>=0&&i===sel?'sel':''}" tabindex="-1" data-a="kp:${v}" data-pb="${v}" style="left:${x}%;top:${y}%;width:${w}%;${h}"><small>${lb}</small><b>${n}</b></button>`},fix=(x,y,w,lb,n,h='')=>`<span class="pb fx" style="left:${x}%;top:${y}%;width:${w}%;${h}"><small>${lb}</small><b>${n}</b></span>`;
export const padPic=(ty,sel)=>`<div class="pic pad"><svg viewBox="0 0 100 62" aria-hidden="true"><path d="M20 9Q50 5 80 9Q90 10 94 26Q99 45 96 55Q92 64 84 58L73 53Q50 55 27 53L16 58Q8 64 4 55Q1 45 6 26Q10 10 20 9Z"/></svg>${PB.map(([b,x,y,w])=>cell(b,x,y,w,ty,4,sel,b>9?'スティック押し':BN(b),b===10||b===11?'aspect-ratio:1.5;border-radius:50%;':b<4?'aspect-ratio:1;border-radius:50%;':'')).join('')}${fix(40,72,12,'十字キー','移動')}${fix(43,40,11,'SELECT','')}${fix(56,40,11,'START','中断')}</div>`;
const RW=[['KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP'],['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL','Semicolon'],['KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN','KeyM','Comma','Period','Slash']],MV={KeyW:'上',KeyA:'左',KeyS:'下',KeyD:'右'};
const NP=[['Numpad7','Numpad8','Numpad9'],['Numpad4','Numpad5','Numpad6'],['Numpad1','Numpad2','Numpad3'],['Numpad0','NumpadDecimal','NumpadEnter']];
const kn=k=>KN(k).replace('テンキー ','').replace('（れ）','');
export const keyPic=(ty,c,sel)=>c===2?`<div class="pic kbd">${RW.map((r,y)=>r.map((k,x)=>MV[k]?fix(7+x*9.4+y*1.6,16+y*25,8.6,kn(k),MV[k]):cell(k,7+x*9.4+y*1.6,16+y*25,8.6,ty,2,sel,kn(k))).join('')).join('')}${fix(42,91,34,'スペース','上')}</div>`:`<div class="pic kbd">${NP.map((r,y)=>r.map((k,x)=>cell(k,57+x*15,14+y*24,13.5,ty,3,sel,kn(k))).join('')).join('')}${fix(22,38,10,'↑','上')}${fix(11,62,10,'←','左')}${fix(22,62,10,'↓','下')}${fix(33,62,10,'→','右')}</div>`;
/* 実物を おすと 絵も 光る */
export const lit=(root,down)=>root.querySelectorAll('[data-pb]').forEach(e=>e.classList.toggle('lit',down(e.dataset.pb)));
/* 画面の ボタン（スマホ）：[字, 何番目か（ACT ではなく この表の順）, 右から, 下から, 大きさ]。たて持ちは スティックと 重ならない ならび */
export const TP={
 0:[['弱P',196,156,60],['中P',122,172,60],['強P',46,186,60],['弱K',182,86,60],['中K',108,100,60],['強K',34,114,60],['投',262,120,50],['衝',120,28,54],['受',48,34,58]],
 1:[['弱',190,150,66],['中',118,176,66],['強',44,190,66],['必殺',150,74,72],['超',68,104,56],['投',250,96,54],['衝',228,28,54],['受',44,30,60],['助',300,30,54]]},
 TV={0:{'弱P':[166,170],'中P':[102,184],'強P':[38,196],'弱K':[156,108],'中K':[92,120],'強K':[30,132],'投':[150,238],'衝':[96,56],'受':[38,64]},
 1:{'弱':[166,152],'中':[104,176],'強':[40,190],'必殺':[130,90],'超':[56,118],'投':[166,222],'衝':[104,244],'受':[40,46],'助':[42,258]}};
