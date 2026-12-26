# 音の 大きさを はかる（遊ぶ時と 同じ 出口で。耳の感じ方に 合わせた dB、いちばん大きい 0.12秒）。8799番の配信が いる。VS=録音 python level.py [前の audio.js]
import sys, os, re; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../sound'); import base64; from lib import *; from playwright.sync_api import sync_playwright
OLD = open(sys.argv[1]).read() if len(sys.argv) > 1 else None
Q = [('fire0', .9, 0), ('fire1', .9, 0), ('fire2', .9, 1), ('fire3', .9, 0), ('fire4', .9, 0), ('fire5', .9, 1), ('fire6', .9, 1), ('fire7', .9, 0), ('fire8', .9, 0), ('fire9', .9, 1), ('fire10', .9, 0), ('fire11', .9, 0), ('splat', .5, 0), ('slop', .9, 0), ('hit', .6, 0), ('hit', .6, 1), ('kill', 1, 0), ('killb', 1, 0), ('clang', .5, 0), ('step', .5, 0), ('step', .5, 1), ('jump', .6, 0), ('land', .6, 6), ('hurt', 1, 0), ('pick', 1, 0), ('egg', .6, 0), ('deliver', 1, 3), ('quota', 1, 0), ('blast', .9, 0), ('boom', 1, 0), ('slam', 1.1, 0), ('roar', 1.1, 0), ('dash', 1, 0), ('bite', 1, 0), ('snarl', .7, 0), ('horn', 1, 2.6), ('sp', 1, 0), ('ray', .9, 0), ('splash', 1, 0), ('tick', .8, 1), ('sig', 1, 1), ('revive', .9, 0), ('ui', 1, 0), ('ok', .7, 0), ('empty', 1, 0), ('gull', 1, 0), ('clear', 1, 0), ('near', 1, 0), ('put', 1, 0), ('hurtb', 1, 0), ('heart', .8, 0), ('step', .5, 2), ('step', .5, 3), ('step', .5, 4)] + [('v%d' % i, 1, 0) for i in (1, 2, 3, 4, 7, 8, 9, 11, 14, 15)] + [(n, .9, 0) for n in ('tumb', 'rain', 'ball', 'calm', 'dome', 'whirl', 'bellx', 'spok')]
if os.environ.get('ONLY'): Q = [q for q in Q if q[0] in os.environ['ONLY'].split(',')] # ONLY=fire0,hit で その音だけ（全部だと 約2分）
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--autoplay-policy=no-user-gesture-required']); g = b.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.on('console', lambda m: m.type in ('error', 'warning') and er.append(m.text))
    if OLD: g.route('**/audio.js', lambda r: r.fulfill(body=OLD, content_type='text/javascript'))
    g.route('**/blank.html', lambda r: r.fulfill(body='<!DOCTYPE html><title>x</title>' + re.search(r'<script type="importmap">.*?</script>', open('salvage.html').read(), re.S)[0], content_type='text/html')); g.goto('http://127.0.0.1:8799/blank.html')
    g.evaluate("""async()=>{const {SND}=await import('/salvage/src/audio.js');SND.mode='none';SND.init();window.S=SND;const c=SND.out.context;window.ctx=c;await c.resume();const sp=c.createScriptProcessor(4096,2,2);SND.out.connect(sp);sp.connect(c.destination);window.R=null;sp.onaudioprocess=e=>{if(R)R.push(e.inputBuffer.getChannelData(0).slice(),e.inputBuffer.getChannelData(1).slice())}}""")
    g.wait_for_timeout(3000)
    def rc(js, s):
        q = g.evaluate("""async([j,s])=>{R=[];eval(j);await new Promise(r=>setTimeout(r,s*1000));const q=R;R=null;const n=q.length/2,a=new Float32Array(n*4096);for(let i=0;i<n;i++)for(let k=0;k<4096;k++)a[i*4096+k]=(q[i*2][k]+q[i*2+1][k])*.5;const u=new Uint8Array(a.buffer);let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(t)}""", [js, s]); return np.frombuffer(base64.b64decode(q), np.float32)
    print('海だけ', round(loud(rc('1', 3)), 1)); O_ = []
    for k, v, a in Q: x = rc(f"S.play('{k}',null,{v},{a})", 1.1 if k not in ('horn', 'roar', 'clear') else 2.4); O_.append(f'{k}{a or ""} {loud(x):.0f}')
    print('　'.join(O_))
    for m, h in (('title', 0), ('rest', 0), ('play', 0), ('play', 1), ('boss', 0)):
        g.evaluate(f"S.mode='{m}';S.heat={h}"); g.wait_for_timeout(3500); x = rc('1', 5); n = SR // 2; print('曲', m, h, 'ふだん', round(float(np.median([loud(x[i:i + n]) for i in range(0, len(x) - n, n)])), 1), '山', round(float(np.abs(x).max()), 2))
    print(er[:4], g.evaluate("[ctx.sampleRate,Object.keys(S.B||{}).length,S.nv]")); b.close()
