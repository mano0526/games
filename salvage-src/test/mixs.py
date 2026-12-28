# NI=1 夜通し7回目の 雷雲の大群・BO=1 ぬしの夜・VOL=共通の音量
# 混戦の 音を 計算で まぜて 測る（実時間で 待たない）：mixs.py 荒れ% 場所 秒 [大事な音の正規表現]。割れないか（山）・大事な音が ほかの音と 曲に 埋もれないか（その音の 一番 出ている 高さで、ほかより 何dB 大きいか。マイナス＝埋もれる）
import sys, re, json, base64, collections, numpy as np; from shot import *
pc, st, sec = int(sys.argv[1]), sys.argv[2], int(sys.argv[3]); KEY = sys.argv[4] if len(sys.argv) > 4 and sys.argv[4][0] != '-' else r'^(v(?!10$)\d+|bite|futa|rear|gurgle|bell|deliver|near|hurtb|down|sos|revive|dash)$'
OFF = """()=>{const O=window.OfflineAudioContext;window.AudioContext=window.webkitAudioContext=function(){const c=new O(2,window.LEN_*44100,44100);Object.defineProperty(c,'state',{get:()=>'running'});c.resume_=c.resume.bind(c);c.resume=()=>Promise.resolve();window.OC=c;return c}}"""
with sync_playwright() as p:
    b, g, e = open_page(p, f'salvage.html?manual=1&q=low&st={st}', 320, 200); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=60000)
    OLD = __import__('os').environ.get('OLD') # SEA=海の番号（10〜13も）／OLD=前の audio.js で くらべる
    EV = __import__('os').environ.get('EV') # EV=ファイル：1回目に 場面を 書き、2回目から 同じ 場面を 使う
    if EV and __import__('os').path.exists(EV): ev = json.load(open(EV))
    else:
        ev = g.evaluate("""async([pc,sec])=>{const m=await import('./salvage/src/com.js'),d=await import('./salvage/src/diff.js'),{SND}=await import('./salvage/src/audio.js');{let r=12345;Math.random=()=>(r=r*16807%2147483647)/2147483647}__sv.V.render=()=>{};__sv.PICK.lv=d.hz(pc);__sv.start(0,%s);const L=[],P=SND.play.bind(SND);if(SEA_){const S=__sv.sim;S.mod=SEA_;S.tide0();S.goal=S.gp(S.wi.tide);S.newL()}let T=-20,on=0;SND.play=(k,p,v=1,a=0)=>{if(on)L.push([T,k,p?[...p]:null,v,a,{...SND.lis},SND.heat||0])};
          __sv.bot=(S,c)=>{const s=S.P[S.me??0],I=m.think(S,s,1/60)||{};if(I.at){const q=Math.atan2(I.at[0]-s.p.x,I.at[2]-s.p.z);c.yaw+=Math.atan2(Math.sin(q-c.yaw),Math.cos(q-c.yaw))*.12}const f=[Math.sin(c.yaw),Math.cos(c.yaw)];return{...I,mx:-((I.mx||0)*f[1]-(I.mz||0)*f[0]),mz:(I.mx||0)*f[0]+(I.mz||0)*f[1]}};
          for(let i=0;i<(20+sec)*60;i++){on=i>=1200;T=(i-1200)/60;for(const q of __sv.sim.P)q.hp=Math.max(q.hp,50);__sv.step(1/60)}return L}""".replace('SEA_', __import__('os').environ.get('SEA', '0')).replace('__sv.start(0,%s)', 'BO' in __import__('os').environ and "__sv.start(0,3)" or '__sv.start(0,1)' + (";{const S=__sv.sim;S.o.end=1;S.wave=5;S.modW=()=>{S.sm2=3;return 1};S.phase='rest';S.pt=5;S.nx=0}" if 'NI' in __import__('os').environ else '')), [pc, sec])
        EV and json.dump(ev, open(EV, 'w'))
    cnt = collections.Counter(x[1] for x in ev); print('鳴らした 数', len(ev), dict(cnt.most_common(40)))
    q = b.new_context().new_page(); q.on('pageerror', lambda x: e.append(str(x))); q.route('**/blank.html', lambda r: r.fulfill(body='<!DOCTYPE html><title>x</title><script type="importmap">{"imports":{"three":"/salvage/src/three.module.js"}}</script>', content_type='text/html')); base = g.url.split('/salvage.html')[0]
    OLD and q.route('**/audio.js', lambda r: r.fulfill(body=open(OLD).read(), content_type='text/javascript'))
    def mix(sel, music):
        q.goto(base + '/blank.html'); q.evaluate(f'window.LEN_={sec + 1}'); q.evaluate(OFF); q.evaluate('v=>{window.MD_=v[0];v[1]&&localStorage.setItem("gm_vol",v[1])}', [__import__('os').environ.get('BO') and 'boss' or '', __import__('os').environ.get('VOL', '')]); r = q.evaluate("""async([ev,mu,mid])=>{const {SND}=await import('/salvage/src/audio.js');SND.mode='none';SND.want=(w=>function(k){return w.call(this,k)})(SND.want);SND.mus_=SND.mus;SND.mus=()=>{};SND.init();const C=window.OC;for(let i=0;i<200&&!(SND.B.boom&&SND.B.hit);i++)await new Promise(r=>setTimeout(r,60));await Promise.all((window.MD_?[window.MD_]:['play','hot']).map(k=>SND.want(k)));SND.set&&0;SND.mode=window.MD_||'play';
          const by={};for(const x of ev)(by[Math.round(x[0]*60/2)]||=[]).push(x);const real=Math.random;const ks=new Set(Object.keys(by).map(Number));if(mu)for(let i=1;i<window.LEN_*4;i++)ks.add(i*7);
          for(const k of ks){const t=.05+k/30;if(t<window.LEN_-.05)C.suspend(t).then(()=>{if(mu&&k%7===0)SND.mus_();for(const x of by[k]||[]){let s=x[7]+1;Math.random=()=>(s=s*16807%2147483647)/2147483647;Object.assign(SND.lis,x[5]);SND.heat=x[6];SND.cue=x[8]?C.currentTime+.5:0;SND.play(x[1],x[2],x[3],x[4])}Math.random=real;C.resume_()})}
          const B=await C.startRendering(),a=B.getChannelData(0),c=B.getChannelData(1),o=new Float32Array(a.length);let pk=0,n=0;for(let i=0;i<a.length;i++){o[i]=(a[i]+c[i])/2;const m=Math.max(Math.abs(a[i]),Math.abs(c[i]));pk=Math.max(pk,m);if(m>1)n++}const u=new Uint8Array(o.buffer);let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));return[btoa(t),pk,n]}""", [sel, music, 0])
        return np.frombuffer(base64.b64decode(r[0]), np.float32), r[1], r[2]
    ev = [x + [i, 0] for i, x in enumerate(ev)]; lc = -9
    for x in ev:
        if re.match(r'^(v\d+|bell|horn|hurtb|near|bite|futa|rear|gurgle|dash)$', x[1]) and x[1] != 'v10': lc = x[0]
        x[8] = 1 if 0 <= x[0] - lc < .55 else 0
    A, pk, n = mix(ev, 1); print(f'ぜんぶ 山 {pk:.2f}・1を こえた 点 {n}（{n / len(A) * 100:.3f}%）・ならした大きさ {20 * np.log10(np.sqrt((A ** 2).mean()) + 1e-9):.1f}dB')
    R, _, _ = mix([x for x in ev if not re.match(KEY, x[1])], 1); K, _, _ = mix([x for x in ev if re.match(KEY, x[1])], 0); MU, _, _ = mix([], 1); big = collections.defaultdict(list)
    ed = [150, 300, 600, 1000, 1600, 2500, 4000, 6500, 11000]; res = collections.defaultdict(list)
    def bands(x): w = x * np.hanning(len(x)); f = np.abs(np.fft.rfft(w)) ** 2; h = np.fft.rfftfreq(len(x), 1 / 44100); return np.array([f[(h >= a) & (h < c)].sum() + 1e-9 for a, c in zip(ed, ed[1:])])
    for x in ev:
        if re.match(KEY, x[1]) and 0 < x[0] < sec - .5:
            i = int((x[0] + .05) * 44100); k, r = bands(K[i:i + 15000]), bands(R[i:i + 15000]); w = k > k.max() * .1; big[x[1]].append(10 * np.log10((k / bands(MU[i:i + 15000]))[w].max())); res[x[1]].append(10 * np.log10((k / r)[w].max()))
    for k, v in sorted(res.items(), key=lambda q: np.median(q[1])): print(f'{k}：{len(v)}回　まん中 {np.median(v):.0f}dB　悪い方 {np.percentile(v, 20):.0f}dB　埋もれた {np.mean(np.array(v) < 0) * 100:.0f}%　曲だけと くらべて {np.median(big[k]):.0f}dB')
    if '--who' in sys.argv: # 隠している 音さがし：1種類ずつ 抜くと 何dB よくなるか
        T = [(x, int((x[0] + .05) * 44100)) for x in ev if re.match(KEY, x[1]) and 0 < x[0] < sec - .5 and x[1] != 'deliver']
        def sc(R): o = []; [o.append(10 * np.log10((bands(K[i:i + 15000]) / bands(R[i:i + 15000]))[bands(K[i:i + 15000]) > bands(K[i:i + 15000]).max() * .1].max())) for x, i in T]; return np.mean(o)
        z = sc(R); print('平均', round(z, 1)); own = lambda x: x[2] is None
        for n, f in [('自分の銃', lambda x: own(x) and x[1].startswith('fire')), ('仲間の銃', lambda x: not own(x) and x[1].startswith('fire')), ('足音', lambda x: x[1] == 'step'), ('塗り splat slop', lambda x: x[1] in ('splat', 'slop')), ('水 splash dive rise', lambda x: x[1] in ('splash', 'dive', 'rise')), ('倒す kill snarl hit clang', lambda x: x[1] in ('kill', 'killb', 'snarl', 'hit', 'clang')), ('爆発', lambda x: x[1] in ('blast', 'boom', 'slam', 'tar', 'spit')), ('horn horde sp heart', lambda x: x[1] in ('horn', 'horde', 'sp', 'heart', 'hurt'))]:
            Q, _, _ = mix([x for x in ev if not re.match(KEY, x[1]) and not f(x)], 1); print(f'  {n} を 抜くと +{sc(Q) - z:.1f}dB', flush=True)
    print(e[:3]); b.close()
