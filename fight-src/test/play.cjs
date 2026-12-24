// 使い方: node test/play.cjs 絵の出力フォルダ keys|match|model|phone [モデル] … 画面・キー操作・さわる操作・試合の通し・モデルの保存を確かめる
const{chromium,devices}=require('playwright'),path=require('path'),out=process.argv[2],part=process.argv[3],model=process.argv[4],fs=require('fs');const ok=(c,m,x='')=>{console.log(c?'OK ':'NG ',m,x);if(!c)process.exitCode=1};
const url='file://'+path.resolve(__dirname,'../../fight.html');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']}),er=[];
const open=async o=>{const c=await b.newContext(o),g=await c.newPage();g.on('pageerror',e=>er.push(String(e)));g.on('console',m=>m.type()==='error'&&er.push(m.text()));await g.goto(url);await g.waitForSelector('[data-a=start]');return g};
let g;if(part==='keys'||part==='match'||part==='model')g=await open({viewport:{width:1280,height:720}});
if(part==='keys'){await g.waitForTimeout(1500);await g.screenshot({path:out+'/menu.jpg'});
await g.click('[data-a=help]');await g.waitForTimeout(300);await g.screenshot({path:out+'/help.jpg'});await g.keyboard.press('Escape');ok(await g.isVisible('[data-a=start]'),'Escで もどる');
await g.focus('[data-a="mode:0"]');await g.keyboard.press('ArrowRight');await g.keyboard.press('Enter');ok(await g.evaluate('__fg.cfg.mode')===1,'矢印と決定で えらべる');await g.click('[data-a="mode:2"]');
// ここから コマを手で進める
await g.evaluate('window.__manual=1');await g.click('[data-a=start]');const T=n=>g.evaluate(n=>{for(let i=0;i<n;i++)__fg.tick()},n),shot=async f=>{await g.evaluate('for(let i=0;i<6;i++)__fg.draw(1/60)');await g.screenshot({path:out+'/'+f+'.jpg'})};
await T(80);const st=()=>g.evaluate('({st:__fg.G.f[0].st,mv:__fg.G.f[0].mv,x:__fg.G.f[0].x,o:__fg.G.f[1].st})');
for(const[k,mv]of[['u','l'],['i','m'],['o','h'],['j','n'],['p','s1']]){await g.evaluate('__fg.G.f[0].x=-400;__fg.G.f[1].x=400');await g.keyboard.down(k);await T(3);const s=await st();await g.keyboard.up(k);ok(s.mv===mv&&s.st==='atk','キー '+k,s.mv);await T(k==='p'?44:k==='j'?16:12);if(k!=='i')await shot('mv_'+mv);await T(130)}
for(const[k,s0]of[['k','im'],['l','parry'],['h','throw']]){await g.keyboard.down(k);await T(3);const s=await st();ok(s.st===s0||s.mv===s0,'キー '+k,s.st);await g.keyboard.up(k);await T(100)}
await g.keyboard.press('Escape');ok(await g.isVisible('[data-a=resume]'),'ポーズ')}
// COM と 最後まで
const shot2=async f=>{await g.evaluate('for(let i=0;i<6;i++)__fg.draw(1/60)');await g.screenshot({path:out+'/'+f+'.jpg'})};if(part==='match'){await g.evaluate('window.__manual=1');await g.click('[data-a="mode:0"]');await g.click('[data-a="lv:2"]');await g.click('[data-a=start]');await g.evaluate(()=>{window.__c=__fg.S.newCpu(2);const s=__fg.S.step});
let r=await g.evaluate(()=>{const{S}=__fg;let n=0;while(__fg.scene==='game'&&n++<30000){const v=S.cpu(__fg.G,0,__c),m={KeyA:S.L,KeyD:S.R,KeyS:S.D,KeyU:S.P1,KeyI:S.P2,KeyO:S.P3,KeyJ:S.SP,KeyK:S.IM,KeyL:S.PA,KeyH:S.TH};for(const k in m)dispatchEvent(new KeyboardEvent(v&m[k]?'keydown':'keyup',{code:k}));__fg.tick();if(n%40===0)__fg.draw(1/20);if(n===900)window.__s=1}return[n,__fg.scene]});ok(r[1]==='over','試合が最後まで終わる',(r[0]/60|0)+'秒');await g.waitForTimeout(100);await shot2('over');
await g.click('[data-a=start]');ok(await g.evaluate('__fg.scene')==='game','すぐ もう一度')}
// モデルの保存
if(part==='model'){const[fc]=await Promise.all([g.waitForEvent('filechooser'),g.click('[data-a="file:0"]')]);await fc.setFiles(model);await g.waitForFunction('__fg.files[0]&&__fg.look[0].rig.by.fingers.L.length>0');await g.reload();await g.waitForSelector('[data-a=start]');ok(await g.evaluate('!!__fg.files[0]&&__fg.look[0].rig.by.fingers.L.length>0'),'モデルが 読みこみ直しても のこる');await g.click('[data-a="del:0"]');await g.waitForTimeout(300);ok(await g.evaluate('!__fg.files[0]'),'モデルを外す')}
// スマホ横・縦
if(part==='phone'){g=await open({...devices['iPhone 13 landscape']});await g.waitForTimeout(1000);await g.screenshot({path:out+'/ph_menu.jpg'});{const q=await g.locator('[data-a=start]').boundingBox(),vh=await g.evaluate('innerHeight');ok(q.y+q.height<=vh&&await g.evaluate(([x,y])=>!!document.elementFromPoint(x,y).closest('[data-a=start]'),[q.x+q.width/2,q.y+q.height-3]),'スマホ横で はじめるが見える')}await g.tap('[data-a=start]');await g.waitForTimeout(2500);const bx=await g.locator('.tb',{hasText:'弱'}).boundingBox();await g.evaluate('window.__manual=1');await g.evaluate('for(let i=0;i<80;i++)__fg.tick()');
const cx=bx.x+bx.width/2,cy=bx.y+bx.height/2,cd=await g.context().newCDPSession(g);await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy}]});ok(await g.evaluate('(__fg.G.f[0].st="idle",__fg.G.stop=0,__fg.tick(),__fg.tick(),__fg.G.f[0].mv)')==='l','さわって 弱');await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await g.evaluate('for(let i=0;i<9;i++)__fg.draw(1/30)');await g.screenshot({path:out+'/ph_play.jpg'});
g=await open({...devices['iPhone 13']});await g.waitForTimeout(900);await g.screenshot({path:out+'/ph_tate.jpg'})}
ok(!er.length,'エラーなし',er.slice(0,3));await b.close()})();
