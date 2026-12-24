// 画面・メニュー・設定・起動
import * as T from 'three';
import {Stage} from './stage.js';
import {prog} from './gfx.js';
import {loadMotion,Char} from './char.js';
import {Input,store,ACT,kn,PN} from './input.js';
import {Game,LV} from './game.js';
import {pathX} from './world.js';
import {Snd} from './audio.js';
const $=i=>document.getElementById(i),qs=new URLSearchParams(location.search),TEST=qs.has('test');
const COARSE=matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches;
const QN=['low','mid','high','ultra'],QL={low:'軽い',mid:'ふつう',high:'きれい',ultra:'最高'};
const lsGet=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const opt=store.get('hm_opt',{q:'',lv:1,sens:5,inv:0,shake:1,assist:1,full:0});const saveOpt=()=>store.put('hm_opt',opt);
let ql=qs.get('q')||opt.q||lsGet('hm_autoq','')||(COARSE?'low':'high');if(!QN.includes(ql))ql='mid';
const err=m=>{$('load').hidden=false;$('load').style.opacity=1;$('lt').textContent=m};
let S,G,I;const V3=()=>new T.Vector3();
// ---------- メニュー ----------
let cur=null;const stack=[];
class Menu{constructor(el,rows,o={}){this.el=el;this.rows=rows;this.o=o;this.i=0;this.draw()}
  draw(){this.el.innerHTML='';this.vis=this.rows.filter(r=>!r.hide||!r.hide());this.i=Math.min(this.i,this.vis.length-1);this.vis.forEach((r,i)=>{const b=document.createElement(r.href?'a':'button');if(r.href)b.href=r.href;const n=document.createElement('span');n.textContent=r.n;b.append(n);if(r.sub){const s=document.createElement('span');s.className='sub';r.sub.forEach((t,j)=>{const e=document.createElement('em');e.className=j?'ls':'gn';e.textContent=t;s.append(e)});b.append(s)}if(r.val){const v=document.createElement('span');v.className='v'+(r.kv||r.plain?' kv':'');v.textContent=r.val();b.append(v)}b.classList.toggle('f',i===this.i);b.onmouseenter=()=>{if(I&&I.dev!=='touch'&&this.i!==i){this.i=i;this.foc()}};b.onclick=e=>{if(cur!==this||performance.now()<(this.wait||0))return;this.i=i;if(r.adj&&!r.go){const q=b.getBoundingClientRect();this.adj(e.clientX<q.left+q.width*.62&&e.clientX>q.left+q.width*.45&&e.detail?-1:1)}else if(!r.href){e.preventDefault();this.go()}};this.el.append(b)});}
  foc(){[...this.el.children].forEach((b,i)=>b.classList.toggle('f',i===this.i));const b=this.el.children[this.i];b&&b.scrollIntoView&&b.scrollIntoView({block:'nearest'});Snd.ui()}
  adj(d){const r=this.vis[this.i];if(r.adj){r.adj(d);this.draw();Snd.ui()}}
  go(){const r=this.vis[this.i];Snd.init();if(r.href){this.el.children[this.i].click();return}if(r.go){Snd.ui(1);r.go()}else this.adj(1)}
  key(k){if(performance.now()<(this.wait||0))return;const n=this.vis.length,r=this.vis[this.i];if(k==='up'||(k==='left'&&!r.adj)){this.i=(this.i+n-1)%n;this.foc()}else if(k==='down'||(k==='right'&&!r.adj)){this.i=(this.i+1)%n;this.foc()}else if(k==='left')this.adj(-1);else if(k==='right')this.adj(1);else if(k==='ok')this.go();else if(k==='back'&&this.o.back){Snd.ui(2);this.o.back()}else if(k==='pause'&&this.o.pause)this.o.pause()}}
const kan=n=>{const d='〇一二三四五六七八九';return n<10?d[n]:n<20?'十'+(n%10?d[n%10]:''):n<100?d[n/10|0]+'十'+(n%10?d[n%10]:''):String(n)};
const setCur=m=>{cur=m;I&&I.clear()};
function panel(h,body,rows,back){$('menu').classList.remove('fuda');$('menu').hidden=false;$('mh').textContent=h;$('mb').innerHTML=body||'';const m=new Menu($('mm'),rows,{back,pause:back});$('menu').firstElementChild.scrollTop=0;setCur(m);return m}
const home='index.html',noHome=()=>!/himori\.html$/.test(location.pathname); // 単独のページとして置いた時は 一覧が無い
// ---------- 表示 ----------
const mark=(a)=>`<span class="key">${I.dev==='touch'?({fwd:'左がわ',lock:'—'})[a]||(document.querySelector(`#touch [data-a=${a}]`)||{innerHTML:'—'}).innerHTML:I.label(a)}</span>`;
const TIP={fwd:()=>I.dev==='kb'?`<span class="key">${kn(I.keys.fwd[0]||'')}${kn(I.keys.left[0]||'')}${kn(I.keys.back[0]||'')}${kn(I.keys.right[0]||'')}</span>灯りの先へ`:I.dev==='pad'?`<span class="key">左スティック</span>灯りの先へ`:`${mark('fwd')}なぞって 灯りの先へ`,atk:()=>`${mark('atk')}斬る`,saya:()=>`${mark('saya')}押しつづけて納刀 → 相手の刀が<b style="color:#bfe0ff">光った瞬間</b>に離す`,grd:()=>`${mark('grd')}受ける　光った瞬間なら 弾きかえす`,dod:()=>`<b style="color:#ff6a4c">赤い光</b>は受けられない　${mark('dod')}かわす`,heal:()=>`${mark('heal')}灯をひとつ使って 息を整える`};
const tw=h=>h.replace(/^(<span class="key">.*?<\/span>)(.*)$/s,'$1<span>$2</span>');const ebs=[],ars=[],vt=s=>[...s].map(c=>`<i>${c===' '?'&nbsp;':c}</i>`).join('');
const ui={tipK:null,done:{},
  init(){$('ki').innerHTML=[0,1,2].map(()=>`<svg viewBox="0 0 22 30"><path class="sh" d="M7 2h8v2.500c4.500 2 5.500 5 5.500 9.500s-1 7.500-5.500 9.500V28H7v-4.500C2.500 21.500 1.500 18.500 1.500 14S2.500 6.500 7 4.500z"/><path class="fl" d="M11 7.500c3.600 4 4.600 6.300 4.600 9a4.600 4.600 0 0 1-9.200 0c0-2.700 1-5 4.600-9z"/></svg>`).join('');this.k=[...$('ki').children];for(let i=0;i<6;i++){const e=document.createElement('div');e.className='eb';e.innerHTML='<i class="v"></i>';$('ebs').append(e);ebs.push(e);const a=document.createElement('div');a.className='ar';a.innerHTML='<svg viewBox="0 0 34 34"><path d="M17 3 30 28 17 22 4 28z"/></svg>';$('ebs').append(a);ars.push(a)}this.hd=100;this.bd=1},
  tip(k){if(this.done[k]||this.tipK===k)return;this.tipK=k;$('tip').innerHTML=tw(TIP[k]());$('tip').classList.add('on')},retip(){if(this.tipK)$('tip').innerHTML=tw(TIP[this.tipK]())},
  untip(k){if(!k||this.tipK===k){this.tipK=null;$('tip').classList.remove('on')}},
  used(k){if(k==='saya')return;if(k==='grd'&&G.stat.par<1)return;this.done[k]=1;if(this.tipK===k){this.untip(k)}},
  boss(e){this.be=e;$('boss').style.opacity=e?1:0;this.bd=1},guard(b){$('ofu').textContent=b?'護り札が 痛みをやわらげる':''},
  title(a,b){const t=$('ttl');t.children[0].innerHTML=vt(a);t.children[1].innerHTML=vt(b);t.classList.add('on');clearTimeout(this.tt);this.tt=setTimeout(()=>t.classList.remove('on'),2600)},
  pop(s,k){const e=document.createElement('div');e.className='pop k'+k;e.textContent=s;e.append(document.createElement('i'));$('pops').replaceChildren(e);if(k===2){this.done.saya=1;this.untip('saya')}if(k===1){this.done.grd=1;this.untip('grd')}},
  now(){const n=$('now');n.innerHTML=`${mark('saya')}離せ`;n.style.opacity=1;clearTimeout(this.nt);this.nt=setTimeout(()=>n.style.opacity=0,620)},
  hurt(){G.hu=.85;$('hp').animate([{transform:'translateX(-7px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:190})},heal(){$('hp').animate([{filter:'brightness(2.4)'},{filter:'none'}],{duration:600})},noKi(){$('ki').animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:180})},
  clear(a){this.pop(['一つめの灯','二つめの灯','三つめの灯','四つめの灯'][a]||'灯',1)},save(a){lsSet('hm_prog',a)},big(s){const b=$('big');b.textContent=s;b.classList.remove('on');void b.offsetWidth;b.classList.add('on')},
  wave(n){this.pop('第'+kan(n)+'波',1)},survived(n){const b=lsGet('hm_night',0)|0;if(n>b){lsSet('hm_night',n);if(b&&!G.night.nw){G.night.nw=1;this.title('新記録','ここから先は はじめて')}}},
  pick(fs){if(G.mode!=='play')return;G.mode='pause';unlock();Snd.ready();Snd.koto(587,.12);Snd.koto(880,.1,.1);$('touch').classList.remove('on');const m=panel('護り札を ひとつ','',fs.map(f=>({n:f.n,sub:[f.g,f.l],go:()=>{G.take(f);playing();this.title(f.n,'')}})),null);m.wait=performance.now()+550;$('menu').classList.add('fuda')},
  night(){const n=G.night.n,b=lsGet('hm_night',0)|0;$('dead').firstElementChild.innerHTML=`<small>しのいだ波</small><span id="nn">0</span><small>${G.night.nw?'新記録！':'いちばん 多い時 '+b}　倒した数 ${G.stat.kill}</small>`;const e=$('nn');for(let i=1;i<=Math.min(n,30);i++)setTimeout(()=>{e.textContent=Math.round(n*i/Math.min(n,30));Snd.count()},i*70);setTimeout(()=>{e.classList.add('on');Snd.taiko(1.2)},n?Math.min(n,30)*70+120:200)},
  dead(){this.untip();$('dead').classList.toggle('nt',!!G.night);if(!G.night)$('dead').firstElementChild.textContent='倒れた';setTimeout(()=>{if(G.mode!=='dead')return;const d=$('dead');d.hidden=false;void d.offsetWidth;d.classList.add('on');if(G.night)this.night();setCur(new Menu($('dm'),[{n:G.night?'もういちど 挑む':'もういちど 立つ',go:retry},{n:'難しさ',val:()=>LV[opt.lv].n,adj:d=>setLv(d)},{n:'題字へ もどる',go:toTitle}],{back:null}));unlock()},TEST?0:900)},
  result(s){this.untip();unlock();$('hud').classList.add('off');const t=s.t,P=(t<240?3:t<360?2:t<540?1:0)+(s.hit<=4?3:s.hit<=9?2:s.hit<=16?1:0)+(s.mikiri>=9?3:s.mikiri>=5?2:s.mikiri>=2?1:0)-s.dead;const rk=P>=8?'灯守':P>=5?'剣客':P>=2?'剣士':'見習い';lsSet('hm_prog','0');
    const best=store.get('hm_best',{});const nw=!best.t||t<best.t;if(nw)store.put('hm_best',{t,rk});const mm=x=>`${x/60|0}分${String(x%60|0).padStart(2,'0')}秒`;const rows=[['かかった時',t,mm],['見切り',s.mikiri,x=>`${x|0}`],['いちばん長い 連',s.best,x=>`${x|0}`],['弾き',s.par,x=>`${x|0}`],['受けた傷',s.hit,x=>`${x|0}`],['倒れた数',s.dead,x=>`${x|0}`]];$('rd').innerHTML=rows.map(r=>`<dt>${r[0]}</dt><dd>—</dd>`).join('');$('rank').classList.remove('on');$('rank').innerHTML=vt(rk);$('res').hidden=false;cur=null;
    const dd=[...$('rd').querySelectorAll('dd')];let i=0;const go=()=>{if($('res').hidden)return;if(i<rows.length){const r=rows[i],e=dd[i++];const t0=performance.now();const f=()=>{const u=Math.min(1,(performance.now()-t0)/260);e.textContent=r[2](r[1]*u);if(u<1)requestAnimationFrame(f)};f();Snd.count();setTimeout(go,330)}else{$('rank').classList.add('on');Snd.taiko(1.2);Snd.taiko(.8,.12);if(nw&&best.t)this.pop('いちばん 早い',1);setTimeout(()=>{setCur(new Menu($('rm'),[{n:'もういちど はじめから',go:()=>start(0,1)},{n:'題字へ もどる',go:toTitle},{n:'ゲーム一覧（ホーム）へ',href:home,hide:noHome}]))},500)}};setTimeout(go,300)},
  frame(rdt){if(!G)return;const h=G.h,st=$('hp').children;const hp=Math.max(0,h.hp/(h.mx||100));this.hd=this.hd>hp?Math.max(hp,this.hd-rdt*.45):hp;st[0].style.transform=`scaleX(${this.hd})`;st[1].style.transform=`scaleX(${hp})`;$('hp').style.setProperty('--m',(h.mx||100)/100);$('hp').classList.toggle('low',hp<.3);this.k.forEach((e,i)=>{const f=Math.max(0,Math.min(1,h.ki-i));e.classList.toggle('full',f>=1);e.children[1].style.transform=`scale(${f})`;e.children[1].style.opacity=f>=1?1:.6});
    if(this.be){const b=$('boss').querySelectorAll('i'),v=Math.max(0,this.be.hp/this.be.max);this.bd=Math.max(v,this.bd-rdt*.25);b[0].style.transform=`scaleX(${this.bd})`;b[1].style.transform=`scaleX(${v})`}
    const W=innerWidth,H=innerHeight,p=V3();let j=0;for(const e of G.en){if(j>=6)break;const eb=ebs[j],ar=ars[j];j++;if(!e.live){eb.style.opacity=0;ar.style.opacity=0;continue}p.copy(e.c.bone('head'));p.y+=.42;p.project(G.cam);const vis=p.z<1&&Math.abs(p.x)<1&&Math.abs(p.y)<1.1;eb.style.opacity=vis&&e.bar>0&&e.k!=='boss'?Math.min(1,e.bar):0;if(vis){eb.style.transform=`translate(${(p.x*.5+.5)*W}px,${(.5-p.y*.5)*H}px)`;eb.firstChild.style.transform=`scaleX(${Math.max(0,e.hp/e.max)})`}
      const off=!vis&&G.fight&&(e.s==='atk'||G.tok===e);ar.style.opacity=off?1:0;if(off){ar.className='ar'+(e.red?' red':'');const x=e.c.pos.x-G.cam.position.x,z=e.c.pos.z-G.cam.position.z;const rx=-Math.cos(G.cy)*x+Math.sin(G.cy)*z,rz=Math.sin(G.cy)*x+Math.cos(G.cy)*z,a=Math.atan2(rx,rz);ar.style.transform=`translate(${W/2+Math.sin(a)*Math.min(W*.42,H*.62)}px,${H*.52-Math.cos(a)*H*.36}px) rotate(${a}rad)`}}for(;j<6;j++){ebs[j].style.opacity=0;ars[j].style.opacity=0}
    const lk=$('lk');if(G.lock&&G.lock.live){p.copy(G.lock.c.bone('chest')).project(G.cam);lk.style.opacity=p.z<1?.9:0;lk.style.transform=`translate(${(p.x*.5+.5)*W}px,${(.5-p.y*.5)*H}px) rotate(45deg)`}else lk.style.opacity=0;
    // 手ほどき：いま要ることだけ
    if(G.mode==='play'&&!G.finish){const d=this.done;if(!this.tipK){if(h.hp<50&&h.ki>=1&&!d.heal)this.tip('heal');else if(G.fight&&!G.over){if(d.atk&&!d.saya&&G.stat.kill+0>=0&&G.arena<3)this.tip('saya');else if(G.arena===2&&!d.dod)this.tip('dod');else if(G.arena>=1&&!d.grd&&d.saya)this.tip('grd')}else if(!G.fight&&G.arena===0&&!d.fwd)this.tip('fwd')}if(this.tipK==='fwd'&&h.pos.z>5){d.fwd=1;this.untip('fwd')}if(this.tipK&&this.tipK!=='fwd'&&(!G.fight||G.over))this.untip()}}
};
// ---------- 流れ ----------
let lockable=true;function lockP(){if(I.dev!=='kb'||COARSE||!lockable||TEST)return;try{const p=$('c').requestPointerLock();if(p&&p.catch)p.catch(()=>{lockable=false})}catch(e){lockable=false}}
let relT=0;function unlock(){relT=performance.now();try{document.exitPointerLock&&document.pointerLockElement&&document.exitPointerLock()}catch(e){}}
document.addEventListener('pointerlockerror',()=>{lockable=false});document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&performance.now()-relT>400&&G&&G.mode==='play'&&!cur&&!G.finish)pause()});
function hideAll(){for(const k of['title','dead','res','menu'])$(k).hidden=true;$('dead').classList.remove('on')}
function playing(){hideAll();setCur(null);I.on=1;G.mode='play';$('hud').classList.remove('off');lockP();dev(I.dev)}
function start(a,full){Snd.init();G.reset(a,full);if(a>0)ui.done={...ui.done,fwd:1,atk:1};ui.bd=1;playing();if(a>0)ui.tipK=null}
function retry(){Snd.init();if(G.night)G.reset(4,1,1);else G.reset(G.arena);playing()}
function night(){Snd.init();G.reset(4,1,1);ui.done={fwd:1,atk:1,saya:1,grd:1,dod:1,heal:ui.done.heal};playing();ui.tipK=null;ui.title('百鬼の夜','どこまで 灯を守れるか')}
function toTitle(){unlock();hideAll();G.reset(0,1);G.mode='title';ui.untip();$('hud').classList.add('off');I.on=0;$('touch').classList.remove('on');$('title').hidden=false;const p=+lsGet('hm_prog',0)||0,names=['','井戸の前','蔵の前','鳥居の下','社の庭'];const b=store.get('hm_best',{});setCur(new Menu($('tm'),[{n:p?'つづきから　'+names[p]:'はじめる',go:()=>start(p,1)},{n:'はじめから',hide:()=>!p,go:()=>start(0,1)},{n:'百鬼の夜',val:()=>{const b=lsGet('hm_night',0)|0;return b?'最高 '+b+'波':'終わりのない戦い'},plain:1,go:night},{n:'難しさ',val:()=>LV[opt.lv].n,adj:setLv},{n:'あそびかた',go:()=>how(toMenu)},{n:'設定',go:()=>sets(toMenu)},{n:'ゲーム一覧（ホーム）へ',href:home,hide:noHome}]))}
const toMenu=()=>{$('menu').hidden=true;$('title').hidden=false;setCur(titleM())};const titleM=()=>{toTitle();return cur};
function setLv(d){opt.lv=(opt.lv+d+3)%3;G.lv=LV[opt.lv];G.lvI=opt.lv;saveOpt()}
function pause(){if(G.mode!=='play'||G.finish)return;G.mode='pause';unlock();Snd.ui(2);$('touch').classList.remove('on');const res=()=>{G.mode='play';playing()};const open=()=>{panel('ひとやすみ','',[{n:'つづける',go:res},{n:G.night?'はじめから 挑む':'この戦いを はじめから',go:retry},{n:'難しさ',val:()=>LV[opt.lv].n,adj:setLv},{n:'あそびかた',go:()=>how(open)},{n:'設定',go:()=>sets(open)},{n:'題字へ もどる',go:toTitle},{n:'ゲーム一覧（ホーム）へ',href:home,hide:noHome}],res)};open()}
function how(back){$('title').hidden=true;const m=mark;panel('あそびかた',`<p>人の消えた村に、鬼面の一味がいすわっています。倒すと、灯がもどります。</p><div class="how"><span>${m('atk')}</span><span>斬る。つづけて 四連まで</span><span>${m('saya')}</span><span>押しつづけると 刀を鞘に納める。動きは遅く、受ける傷も大きい。相手の刀が光った瞬間に離すと <em>見切り</em>。一撃で倒し、つづけて狙える</span><span>${m('grd')}</span><span>受ける。光った瞬間なら <em>弾き</em>。相手がよろける</span><span>${m('dod')}</span><span>かわす。<em>赤い光</em>は 受けられない</span><span>${m('heal')}</span><span>灯を ひとつ使って 回復。灯は 斬る・弾く・納刀で たまる</span><span>${m('lock')}</span><span>相手を 見すえる</span></div><p style="font-size:.86em;opacity:.75">矢も 光った瞬間なら 射返せる。納刀で待てば、矢を斬って 射手まで一気に届く。<br>素材：Poly Haven（CC0）　動き：CMU Graphics Lab Motion Capture Database　描画：three.js（MIT）</p>`,[{n:'もどる',go:back}],back)}
const vol=()=>Math.round(Snd.vol*10);
function sets(back){$('title').hidden=true;const ad=(k,n)=>d=>{opt[k]=(opt[k]+d+n)%n;apply()};panel('設定','',[
  {n:'画質（変えると 読みこみ直し）',val:()=>QL[nq]+(opt.q?'':'（自動）'),adj:d=>{nq=QN[(QN.indexOf(nq)+d+4)%4];opt.q=nq;saveOpt()}},
  {n:'音の大きさ',val:()=>String(vol()),adj:d=>{const v=Math.max(0,Math.min(10,vol()+d));Snd.setVol(v/10);lsSet('gm_vol',String(v/10))}},
  {n:'視点の速さ',val:()=>String(opt.sens),adj:d=>{opt.sens=Math.max(1,Math.min(10,opt.sens+d));apply()}},{n:'上下の向き',val:()=>opt.inv?'逆':'ふつう',adj:ad('inv',2)},{n:'視点の手伝い',val:()=>opt.assist?'あり':'なし',adj:ad('assist',2)},{n:'画面のゆれ',val:()=>['なし','あり'][opt.shake],adj:ad('shake',2)},
  {n:'全画面',val:()=>document.fullscreenElement?'する':'しない',adj:()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}}},
  {n:'キーボードの割りあて',go:()=>binds('kb',()=>sets(back))},{n:'コントローラーの割りあて',go:()=>binds('pad',()=>sets(back))},{n:'もどる',go:()=>out()}],()=>out());const out=()=>{if(nq!==ql){lsSet('hm_autoq','');location.reload();return}back()}}
let nq=ql;function binds(k,back){const src=()=>k==='kb'?I.keys:I.pads,nm=c=>k==='kb'?kn(c):PN[c]||'B'+c;const rows=ACT.filter(a=>k==='kb'||!/^(fwd|back|left|right)$/.test(a[0])).map(([a,n])=>({n,kv:1,val:()=>I.cap&&I.ca===a?'押してください…':(src()[a]||[]).map(nm).join(' ／ ')||'なし',go:()=>{I.ca=a;setTimeout(()=>{I.bind(k,a,()=>{I.menu.length=0;m.draw()});m.draw()},120)}}));const m=panel(k==='kb'?'キーボード':'コントローラー','',[...rows,{n:'はじめの形に もどす',go:()=>{I.reset();m.draw()}},{n:'もどる',go:back}],back)}
function apply(){G.opt.sens=.35+opt.sens*.13;G.opt.inv=opt.inv;G.opt.shake=opt.shake;G.opt.assist=opt.assist;G.lv=LV[opt.lv];G.lvI=opt.lv;saveOpt()}
function dev(d){$('touch').classList.toggle('on',d==='touch'&&G&&G.mode==='play');ui.retip()}
// ---------- 起動 ----------
let ema=16,slowN=0,tq=0,scT=0;
function perf(ms,rdt){if(TEST||document.hidden)return;ema+=(Math.min(ms,120)-ema)*.05;scT+=rdt;if(scT<1.6)return;scT=0;const s=S.scale;if(ema>18.6&&s>.5){S.scale=Math.max(.5,s*(ema>30?.78:.9));fit()}else if(ema<17.2&&s<1&&(S.upN=(S.upN||0)+1)>4){S.upN=0;S.scale=Math.min(1,s*1.08);fit()}
  // 題字のあいだに、重すぎる端末は一段軽くする（自分で選んだ時は変えない）
  if(G.mode==='title'&&S.scale<=.5&&ema>27&&!opt.q&&ql!=='low'){if(++slowN>1){lsSet('hm_autoq',QN[QN.indexOf(ql)-1]);location.reload()}}}
const fit=()=>S.size(innerWidth,innerHeight,Math.min(devicePixelRatio||1,2));
(async()=>{try{const v=parseFloat(lsGet('gm_vol','1'));Snd.vol=isNaN(v)?1:Math.max(0,Math.min(1,v));
  S=new Stage($('c'),ql);const lt=setInterval(()=>{$('lb').style.width=Math.min(100,(prog.n?prog.d/prog.n:0)*(S.world?100:30))+'%'},80);
  $('c').addEventListener('webglcontextlost',e=>{e.preventDefault();err('絵を描くしくみが止まりました。読みこみ直してください。')});
  await Promise.all([S.load(),loadMotion()]);await new Promise(ok=>{const w=()=>prog.d>=prog.n&&S.world.fall&&S.world.gm&&S.world.splash?ok():setTimeout(w,60);w()});
  fit();S.envMap();I=new Input($('c'));I.on=0;ui.init();G=new Game(S,I,ui);apply();I.onDev=dev;
  // 敵の絵を先に用意して、出てきた時に止まらないようにする
  $('lt').textContent='雨を ふらせています';await new Promise(r=>setTimeout(r,30));if(!TEST||qs.has('warm')){const w=['bandit','spear','brute','boss','archer'].map((k,i)=>{const c=new Char(k,S,{wep:['katana','yari','kanabo','nodachi','yumi'][i]});c.pos.set(G.h.pos.x+(i-1.5)*1.2,G.h.pos.y,G.h.pos.z+4);c.yaw=Math.PI;c.update(.016,S.world);return c});G.mode='title';G.update(.016);w.forEach(c=>c.remove())}
  clearInterval(lt);toTitle();if(COARSE)I.setDev('touch');$('load').style.opacity=0;setTimeout(()=>$('load').hidden=true,TEST?0:800);$('load').style.pointerEvents='none';
  addEventListener('resize',()=>fit());document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode==='play'&&!cur&&!TEST)pause()});addEventListener('pointerdown',()=>Snd.init());addEventListener('keydown',()=>Snd.init());
  $('c').addEventListener('mousedown',()=>{lockable=true;if(G.mode==='play'&&!cur&&!document.pointerLockElement)lockP()});
  const step=(dt)=>{I.poll(dt);for(const k of I.takeMenu()){if(cur)cur.key(k);else if(k==='pause'&&G.mode==='play')pause()}if(G.mode!=='pause')G.update(dt);else{G.fx.update(0,0,S.world);if(!G.skip)S.render(1/60,G.h.pos)}};
  window.__pathX=pathX;window.__hm={S,G,I,ui,step,start,Snd,T,get cur(){return cur},pause,toTitle};window.ready=1;if(TEST)return;let last=performance.now();const loop=t=>{const ms=t-last;last=t;const d=Math.min(.05,Math.max(.001,ms/1000));step(d);perf(ms,d);requestAnimationFrame(loop)};requestAnimationFrame(loop)}catch(e){console.error(e);err('うまく はじめられませんでした。WebGL2 が使える 新しいブラウザで ひらいてください。\n'+e.message)}})();
