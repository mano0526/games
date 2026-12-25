# 曲・まわりの音の確認：昼・夜・洞窟で 曲が変わるか、とぎれないか、音われしないか。 KK_WAV=1 で /tmp/kk/music_*.wav に書き出す
import asyncio, base64, os
from lib import Sess
K = 'window.__kk'; bad = 0
def ok(n, v, x=''):
    global bad; print('OK ' if v else 'NG ', n, x); bad += 0 if v else 1
REC = """async (kind) => { const k = window.__kk, A = k.audio, sr = 44100, sec = 50; const save = [A.ctx, A.musG, A.rev, A.noiseBuf, A.pb, A.scene];
  const real = A.tickMusic.bind(A), NG = ['play', 'ambient', 'bed', 'tickMusic'].filter(n => typeof A[n] === 'function'), own = NG.map(n => [n, Object.prototype.hasOwnProperty.call(A, n), A[n]]); for (const n of NG) A[n] = () => {};   // 録音の間は ゲームのほうから 音を鳴らさせない
  const o = new OfflineAudioContext(2, sr * sec, sr); let now = 0; const mus = o.createGain(); mus.gain.value = 0.56; mus.connect(o.destination);
  const rv = o.createConvolver(); rv.buffer = A.rev.buffer; const rg = o.createGain(); rg.gain.value = 0.42; rv.connect(rg); rg.connect(mus);
  const fake = new Proxy(o, { get: (t, p) => p === 'currentTime' ? now : p === 'state' ? 'running' : typeof t[p] === 'function' ? t[p].bind(t) : t[p] });
  A.ctx = fake; A.musG = mus; A.rev = rv; A.scene = { k: '', b: null, bar: 0, next: 0, loop: 0, th: null }; A.pb = {};
  const need = new Set(); for (const T of k.SONGS[kind]) for (const n of T.used) need.add(Math.round((n - 36) / 3) * 3 + 36); for (const b of need) A.pianoBuf(b);
  for (let i = 0; i < 200 && [...need].some(b => !A.pb[b]); i++) await new Promise(r => setTimeout(r, 50));
  for (now = 0; now < sec - 2; now += 0.25) real(kind);
  [A.ctx, A.musG, A.rev, A.noiseBuf, A.pb, A.scene] = save; for (const [n, h, f] of own) if (h) A[n] = f; else delete A[n]; const buf = await o.startRendering(), d = buf.getChannelData(0); let pk = 0, quiet = 0, q = 0; const W = sr / 10, rms = [];
  for (let i = 0; i + W < d.length; i += W) { let s = 0; for (let j = 0; j < W; j++) { const v = d[i + j]; s += v * v; if (Math.abs(v) > pk) pk = Math.abs(v); } rms.push(Math.sqrt(s / W)); }
  for (let i = 25; i < rms.length - 30; i++) { if (rms[i] < 0.0012) { q++; quiet = Math.max(quiet, q); } else q = 0; }
  const pcm = new Int16Array(d.length); for (let i = 0; i < d.length; i++) pcm[i] = Math.max(-1, Math.min(1, d[i])) * 32000; let s = ''; const u = new Uint8Array(pcm.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  return { peak: pk, quiet: quiet / 10, mean: rms.reduce((a, b) => a + b) / rms.length, pcm: btoa(s) }; }"""
async def main():
    s = await Sess().start(480, 270); await s.ev(f"()=>{{{K}.gfxSet(0);{K}.settings.viewDist=3}}"); await s.new_world('777')
    await s.ev(f"()=>{{const k={K};k.game.rules.mobs=false;k.R.skip=true;k.audio.unlock();}}"); await s.wait(1500)
    st = await s.ev(f"()=>{K}.audio.ctx.state"); ok('音の仕組みが 動いている', st == 'running', st)
    async def scene(js, want, name):
        await s.ev(f"()=>{{const k={K},w=k.world,p=k.player;p.flying=true;{js}}}")
        for i in range(24):
            await s.wait(500); r = await s.ev(f"()=>[{K}.audio.scene.k,!!{K}.audio.scene.th]")
            if r[0] == want: break
        ok(name, r[0] == want and r[1], r)
    await scene("w.time=3000;", 'day', '昼の曲'); await scene("w.time=16000;", 'night', '夜の曲')
    await scene("w.time=3000;const x=Math.floor(p.x),z=Math.floor(p.z);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let y=20;y<24;y++)w.setBlock(x+a,y,z+b,0);p.y=20.1;p.vy=0;", 'cave', '洞窟の曲')
    for kd in ['day', 'night', 'cave']:
        r = await s.pg.evaluate(REC, kd); ok(f'{kd} とぎれない・われない', r['quiet'] < 3 and 0.03 < r['peak'] < 0.98, {k: round(v, 3) for k, v in r.items() if k != 'pcm'})
        if os.environ.get('KK_WAV'):
            import wave; w = wave.open(f'/tmp/kk/music_{kd}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100); w.writeframes(base64.b64decode(r['pcm'])); w.close()
    n = await s.ev(f"""()=>{{const A={K}.audio;let n=0;for(const o of [{{wood:1}},{{night:1,wood:1}},{{cave:1}},{{under:1}},{{high:1,fall:1}},{{dim:1}}])for(let i=0;i<60;i++){{A.ambient(Object.assign({{wood:0,high:0,fall:0}},o));n++}}return n}}"""); ok('まわりの音で 止まらない', n == 360)
    e = [l for l in s.logs if 'rror' in l.lower()]; ok('エラーなし', not e, e[:3]); await s.close(); raise SystemExit(1 if bad else 0)
asyncio.run(main())
