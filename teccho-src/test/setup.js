// 「試合の 用意」の 画面を、キーだけ・マウスだけ・指だけで 本当に 動かす。押した物が えらばれるか、全部に 行けるか、はみ出しが ないか
const {chromium}=require('playwright');const PORT=process.env.PORT||8790;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let ng=0;const ok=(n,v,x='')=>{if(!v)ng++;console.log(v?'○':'×',n,v?'':x)};
const p=await b.newPage({viewport:{width:960,height:540},hasTouch:true});p.on('pageerror',e=>{ng++;console.log('エラー',e.message)});
await p.goto(`http://127.0.0.1:${PORT}/teccho.html?test=1&q=0`);await p.waitForFunction(()=>window.__t&&!window.__t.busy(),null,{timeout:60000});
const st=()=>p.evaluate(()=>{const t=window.__t,u=t.ui;return {s:u.s,i:u.i,k:u.L&&u.L[u.i]&&(u.L[u.i].k===1?u.L[u.i].l:u.L[u.i].k||u.L[u.i].l),tb:u.tb.match||0,S:JSON.parse(JSON.stringify(t.S)),n:u.L?u.L.length:0}});
const key=async k=>{await p.keyboard.down(k);await p.evaluate(()=>window.__t.step(1));await p.keyboard.up(k);await p.evaluate(()=>window.__t.step(1))};
await p.evaluate(()=>{const t=window.__t;t.step(5);Object.assign(t.S,{mode:'kill',map:0,n:1,tod:0,law:{}});t.scr('match')});
let a=await st();ok('はじめは 遊び方の 札',a.k==='mode',a.k);
await key('ArrowRight');a=await st();ok('右で 次の 遊び方',a.S.mode==='zone',a.S.mode);
await key('ArrowDown');a=await st();ok('下で 下の段の 札',a.S.mode==='tag'&&a.k==='mode',a.S.mode+a.k);
await key('ArrowDown');a=await st();ok('もう1つ 下で 次の行',a.k==='lv',a.k);
await key('ArrowUp');await key('ArrowUp');a=await st();ok('上で もどる',a.S.mode==='zone'&&a.k==='mode',a.S.mode+a.k);
await key('KeyE');a=await st();ok('E で 場所と 人数',a.tb===1&&a.k==='map',a.tb+a.k);
for(let i=0;i<9;i++)await key('ArrowRight');a=await st();ok('右はしで 止まる',a.S.map===2,a.S.map);
// どの札でも、下を 押しつづければ 出撃に 着く
for(const tb of[0,1,2,3]){await p.evaluate(k=>{const t=window.__t;t.scr('match');t.ui.tb.match=k;t.scr('match')},tb);const seen=new Set;for(let i=0;i<24;i++){a=await st();seen.add(a.i);await key('ArrowDown')}ok(`札${tb}：下だけで 全部に 行ける`,seen.size===a.n,seen.size+'/'+a.n)}
// マウスで 見えている 値を ぜんぶ 押す
let bad=[];for(const tb of[0,1,2,3]){await p.evaluate(k=>{const t=window.__t;t.scr('match');t.ui.tb.match=k;t.scr('match')},tb);const n=await p.locator('#menu [data-v]').count();for(let q=0;q<n;q++){const e=p.locator('#menu [data-v]').nth(q);if(!await e.count())continue;await e.scrollIntoViewIfNeeded();const lab=await e.innerText();await e.click();const on=await p.locator('#menu [data-v]').nth(q).getAttribute('class').catch(()=>'');if(!/\bon\b/.test(on||''))bad.push(tb+':'+lab)}}
ok('見えている値を 押すと えらばれる',!bad.length,bad.join(' / '));
await p.evaluate(()=>{const t=window.__t;Object.assign(t.S,{mode:'kill',map:0,n:1,law:{}});t.ui.tb.match=1;t.scr('match')});await p.locator('#menu .mp').nth(1).tap();a=await st();ok('指で 場所を えらぶ',a.S.map===1,a.S.map);
for(const [w,h] of[[1920,1080],[1280,720],[1024,768],[844,390],[667,375]]){await p.setViewportSize({width:w,height:h});let r=[];for(const tb of[0,1,2,3]){r.push(...await p.evaluate(k=>{const t=window.__t;t.scr('match');t.ui.tb.match=k;t.scr('match');const o=[];for(const e of document.querySelectorAll('#menu button,#menu h4,#menu .it>span,.sd p')){const c=e.getBoundingClientRect();if(e.scrollWidth>e.clientWidth+1&&e.clientWidth)o.push('字:'+e.innerText.slice(0,12));if(e.closest('.bar_')&&(c.bottom>innerHeight||c.right>innerWidth))o.push('外:'+e.innerText.slice(0,12))}const s=document.querySelector('.sd'),q=document.querySelector('.pn');if(s&&q&&s.getBoundingClientRect().left<q.getBoundingClientRect().right-1)o.push('重なり');return o},tb))}ok(`はみ出し ${w}x${h}`,!r.length,[...new Set(r)].join(' / '))}
await p.setViewportSize({width:960,height:540});await p.evaluate(()=>{const t=window.__t;Object.assign(t.S,{map:0,tod:0,mode:'kill'});t.scr('match')});await p.locator('#menu .big').click();a=await st();ok('出撃で 始まる',a.s==='play',a.s);
await b.close();console.log(ng?`×${ng}`:'よし 全部');process.exit(ng?1:0)})();
