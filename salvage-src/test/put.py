# 灯り玉を 本物の ボタンで 入れられるか： python put.py kb|pad 絵の出力先 [場所0〜2]
import sys; from shot import *
m = sys.argv[1]; st = sys.argv[3] if len(sys.argv) > 3 else '0'
with sync_playwright() as p:
    b, g, errs = open_page(p, 'salvage.html?manual=1&q=low&st=' + st, 1280, 720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    if m == 'pad': g.evaluate("()=>{window.PB=Array.from({length:17},()=>({pressed:false,value:0}));const P={axes:[0,0,0,0],buttons:PB,connected:true,index:0,id:'t',mapping:'standard'};navigator.getGamepads=()=>[P]}")
    g.evaluate("""()=>{const V=__sv.V;window.R0=V.render.bind(V);V.render=()=>{};__sv.start(0,0);for(let i=0;i<430;i++)__sv.step(1/60);const S=__sv.sim;S.flow=()=>{};S.phase='play';S.pt=60;S.E.length=0;S.P.forEach((q,i)=>{if(i){q.com=false;q.p.x=S.goal.x-9}});const s=S.P[0];s.p=S.L.belt?{x:S.L.start[0][0]+5,y:3.45,z:S.L.start[0][1]}:{x:S.goal.x+7,y:3.45,z:S.goal.z};s.carry=2;s.ink=50;window.N={};const e=S.e.bind(S);S.e=(...a)=>{N[a[0]]=(N[a[0]]||0)+1;return e(...a)}}""")
    adv = lambda n: g.evaluate("n=>{for(let i=0;i<n;i++)__sv.step(1/60)}", n)
    def key(on): (g.keyboard.down if on else g.keyboard.up)('e') if m == 'kb' else g.evaluate(f"PB[2].pressed={'true' if on else 'false'}")
    see = lambda: g.evaluate("[__sv.sim.P[0].carry,__sv.sim.got,document.querySelector('#putp').hidden,document.querySelector('#putp').textContent,N.toss|0]")
    ok = lambda n, c, v: print('○' if c else '×', n, v)
    g.evaluate("()=>{const S=__sv.sim,s=S.P[0];localStorage.clear();s.ink=100;if(S.L.belt)return;for(let a=0;a<6.3;a+=.2){const x=S.goal.x+Math.cos(a)*7,z=S.goal.z+Math.sin(a)*7,y=S.W.ground(x,z,S.goal.y+1),q={x,y,z};if(Math.abs(y-S.goal.y)<.3&&!S.W.push(q,.5,1.6,.5)){s.p.x=x;s.p.z=z;s.p.y=y+.05;break}}__sv.cam.yaw=Math.atan2(S.goal.x-s.p.x,S.goal.z-s.p.z);__sv.cam.pitch=-.1}")
    adv(5); v = see(); ok('遠い時は 入れる案内なし', v[2], v); key(1); adv(2); key(0); adv(14); g.evaluate('()=>{for(let i=0;i<3;i++)R0(1/60)}'); g.screenshot(path=sys.argv[2] + f'/lob_{m}{st}.png'); adv(70); v = see(); ok('はなれて おすと 1こ 投げて 入る（ベルトの場所は 向きしだい）・ボムは 出ない', v[0] == 1 and v[1] == 1 and v[4] == 0, (v, g.evaluate("__sv.sim.P[0].ink")))
    g.evaluate("()=>{const S=__sv.sim;S.P[0].carry=2;S.got=0;S.eg=[]}")
    g.evaluate("()=>{const S=__sv.sim,s=S.P[0];for(let a=0;a<6.3;a+=.2){const x=S.goal.x+Math.cos(a)*1.9,z=S.goal.z+Math.sin(a)*1.9,y=S.W.ground(x,z,S.goal.y+1);if(Math.abs(y-S.goal.y)<.3&&S.beltAt(x,y,z)<0){s.p.x=x;s.p.z=z;s.p.y=y+.05;break}}__sv.cam.yaw=Math.atan2(S.goal.x-s.p.x,S.goal.z-s.p.z)+.5}")
    adv(60); v = see(); ok('近くに 立っただけでは 入らない・案内が出る', v[0] == 2 and v[1] == 0 and not v[2], v); g.evaluate('()=>{for(let i=0;i<3;i++)R0(1/60)}'); g.screenshot(path=sys.argv[2] + f'/put_{m}{st}.png')
    key(1); adv(3); key(0); adv(50); v = see(); ok('1回 おすと 1こ', v[0] == 1 and v[1] == 1, v); key(1); adv(60); key(0); adv(40); v = see(); ok('おしつづけると 全部', v[0] == 0 and v[1] == 2 and v[2], v)
    for i in range(7): g.evaluate("()=>{__sv.sim.P[0].carry=2}"); adv(5); key(1); adv(3); key(0); adv(20)
    g.evaluate("()=>{__sv.sim.P[0].carry=0}"); adv(5); g.evaluate("()=>{__sv.sim.P[0].carry=2}"); adv(5); v = see(); ok('8回 つかったら 札は ボタンだけに なる', not v[2] and '入れる' not in v[3] and v[3], v); g.evaluate('()=>{for(let i=0;i<3;i++)R0(1/60)}'); g.screenshot(path=sys.argv[2] + f'/sm_{m}{st}.png')
    print('エラー', errs[:3]); b.close()
