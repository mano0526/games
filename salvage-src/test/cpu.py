# 画面側の 計算（絵を 描くのを のぞく）を 敵が 多い時に 測る：cpu.py 荒れ 秒 [場所]（1コマの まん中・99%・最大と、重い 関数）
import sys, collections; from shot import *
hz, sec, st = sys.argv[1], int(sys.argv[2]), sys.argv[3] if len(sys.argv) > 3 else '0'
with sync_playwright() as p:
    b, g, e = open_page(p, f'salvage.html?manual=1&q=low&st={st}', 1280, 720); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000); c = g.context.new_cdp_session(g); c.send('Profiler.enable'); c.send('Profiler.setSamplingInterval', dict(interval=200))
    g.evaluate("""async hz=>{const m=await import('./salvage/src/com.js'),V=__sv.V;V.render=()=>{};const P=__sv.PICK;P.sr=0;__sv.start(0,0);const M=__sv.sim;M.o.diff=(await import('./salvage/src/diff.js')).hz(+hz);M.D=(await import('./salvage/src/diff.js')).hz&&M.D;
      __sv.bot=(S,c)=>{const s=S.P[S.me],I=m.think(S,s,1/60);if(!I)return{};const f=[Math.sin(c.yaw),Math.cos(c.yaw)];return{mx:-(I.mx*f[1]-I.mz*f[0]),mz:I.mx*f[0]+I.mz*f[1],fire:I.fire,swim:I.swim,jump:I.jump,at:I.at}};
      window.run=n=>{const M=__sv.sim,A=[],sp=[0,0,0,6,12,1,2,3,4,7,8,14];let k=0;for(let i=0;i<n;i++){for(const q of M.P)q.hp=Math.max(q.hp,60);if(M.E.length<30&&i%6===0){const a=Math.random()*6.28,e=M.spawn(sp[k++%12],Math.sin(a)*9,Math.cos(a)*9);}const t=performance.now();__sv.step(1/60);A.push(performance.now()-t)}A.sort((a,b)=>a-b);return ['まん中',A[n>>1],'99%',A[n*.99|0],'最大',A[n-1],'敵',M.E.length,M.phase].map(x=>typeof x==='number'?+x.toFixed(2):x).join(' ')}}""", hz)
    print(g.evaluate('run(400)')); c.send('Profiler.start'); print(g.evaluate(f'run({sec*60})')); r = c.send('Profiler.stop')['profile']
    N = {n['id']: n for n in r['nodes']}; par = {q: n['id'] for n in r['nodes'] for q in n.get('children', [])}; me, al, T = collections.Counter(), collections.Counter(), 0
    nm = lambda i: (N[i]['callFrame']['functionName'] or '(無名)') + ':' + N[i]['callFrame']['url'].split('/')[-1] + ':' + str(N[i]['callFrame']['lineNumber'] + 1)
    for s, d in zip(r['samples'], r['timeDeltas']):
        me[nm(s)] += d; T += d; seen = set(); i = s
        while i in par:
            k = nm(i)
            if k not in seen: al[k] += d; seen.add(k)
            i = par[i]
    print('自分だけ'); [print(' ', round(v / T * 100, 1), k) for k, v in me.most_common(18)]; print('中身こみ'); [print(' ', round(v / T * 100, 1), k) for k, v in al.most_common(28)]; print('エラー', e[:3]); b.close()
