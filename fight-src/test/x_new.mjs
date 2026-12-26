// 新キャラ（ツバキ・ゴウザン）の しくみの試験
import{newMatch,step,CH,L,R,U,D,P1,P2,P3,SP,TH,AS,SMAX}from'../src/sim.js';import{TRIAL}from'../src/training.js';
const ok=(c,m,x='')=>{console.log(c?'OK ':'NG ',m,x);if(!c)process.exitCode=1};
const near=(c0,c1,gap=800,x=0)=>{const S=newMatch(c0,c1);for(let i=0;i<70;i++)step(S,0,0);S.f[0].x=x-gap/2;S.f[1].x=x+gap/2;return S};
const go=(S,n,a,b)=>{const e=[];for(let i=0;i<n;i++){step(S,typeof a==='function'?a(i):a,typeof b==='function'?b(i):b);e.push(...S.ev)}return e};
const has=(e,k,f=()=>1)=>e.some(z=>z.k===k&&f(z)),at=(k,b)=>i=>i===k?b:0;
for(const c of[2,3]){const N=CH[c].name;let S,e;
 for(const o of[0,1,2,3])for(const[mv,i]of[['l',P1],['m',P2],['h',P3],['dl',P1|D],['dm',P2|D],['dh',P3|D],['fm',P2|R],['n',SP],['f',SP|R],['d',SP|D],['b',SP|L]]){S=near(c,o);e=go(S,110,at(0,i),0);ok(has(e,'hit',z=>z.i===1),N+'→'+CH[o].name+' '+CH[c].mv[mv].n,S.f[1].hp-CH[o].hp)}
 for(const[lv,d]of[[1,0],[2,L],[3,D]]){S=near(c,1);S.sg[0]=SMAX;e=go(S,220,at(0,SP|P3|d),0);ok(has(e,'super',z=>z.lv===lv)&&S.f[1].dealt!==undefined&&CH[1].hp-S.f[1].hp>=1500,N+' 超必殺'+lv,CH[1].hp-S.f[1].hp)}
 ok(TRIAL[c]?.length>=9,N+' コンボ課題 9つ以上')}
{let S,e;
 // 空中で必殺：下がって落ちる・着地のスキ・地上では出ない
 S=near(2,0,1900);e=go(S,90,i=>i===0?U|R:i===22?SP:0,0);ok(has(e,'hit',z=>/^a/.test(z.mv||z.base||'')),'急降下げりが当たる');
 S=near(2,0,1900);let air=0;go(S,90,i=>{if(S.f[0].st==='atk')air++;return i===0?U|R:i===22?SP:0},R);ok(air>3&&air<60,'急降下は すぐ着地（ガードされて はね返っても）',air);
 S=near(2,0,1900);go(S,120,i=>i===0?U|R:i===22?SP:0,0);ok(S.f[0].x<S.f[1].x,'当たったら はね返る（すりぬけない）',S.f[0].x-S.f[1].x);
 S=near(2,0,3400);let y=0;go(S,90,i=>{y=Math.max(y,S.f[0].y);return i===0?U:i===22?SP|AS:0},0);ok(S.f[0].dg<60000,'強化の急降下は 気力を使う',S.f[0].dg);
 S=near(0,1,1900);e=go(S,90,i=>i===0?U|R:i===22?SP:0,0);ok(!has(e,'sp'),'ハヤトは 空中必殺が出ない');
 // つかみ技
 for(const g of[0,R,R|D]){S=near(3,0,900);e=go(S,130,at(0,SP|R),g);ok(has(e,'hit',z=>z.thr),'岩おとしは ガードできない '+g,CH[0].hp-S.f[1].hp)}
 S=near(3,0,900);e=go(S,130,at(0,SP|R),i=>i>4&&i<14?TH:0);ok(has(e,'hit',z=>z.thr),'岩おとしは 投げぬけできない');
 S=near(3,0,900);e=go(S,130,at(0,SP|R),i=>i<3?U:0);ok(!has(e,'hit',z=>z.thr),'とべば よけられる');
 S=near(3,0,2100);e=go(S,40,at(0,SP|R),0);ok(!has(e,'grab')&&S.f[0].st==='atk','遠いと 空ぶり・大きなスキ',S.f[0].st);
 S=near(3,0,900);let hy=0;go(S,130,i=>{hy=Math.max(hy,S.f[1].y);return i===0?SP|R:0},0);ok(hy>=700,'高く 持ち上げる',hy);ok(S.f[1].y===0&&['idle','down','wake'].includes(S.f[1].st),'その後 ちゃんと立つ',S.f[1].st);
 // 壁ぎわ・両向き
 for(const x of[-9000,9000]){S=near(3,0,900,x);e=go(S,200,at(0,SP|R),0);ok(has(e,'hit',z=>z.thr)&&Number.isInteger(S.f[1].x)&&S.f[1].y===0,'壁ぎわの つかみ '+x)}
 // 奥義のつかみで とどめ
 S=near(3,0,900);S.sg[0]=SMAX;S.f[1].hp=100;e=go(S,420,at(0,SP|P3|D),0);ok(has(e,'ko')&&S.f[0].st!=='throw','つかみの奥義で KO',S.f[0].st+'/'+S.f[1].st);
 // がまん：1発は たえる、2発目は くらう
 S=near(3,0,800);e=go(S,60,at(0,P3),at(2,P1));ok(has(e,'armor')&&has(e,'hit',z=>z.i===1),'大なぎは 1発がまんして なぐり返す');
 S=near(3,0,800);S.f[1].x-=0;e=go(S,60,at(0,P3),i=>i%7===1?P1:0);console.log('   連打あいて',e.filter(z=>z.k==='armor').length,'回がまん');
 ok(near(0,1).f[0].hp===CH[0].hp&&!CH[0].mv.h.ar,'ハヤトに がまんは ない')}
