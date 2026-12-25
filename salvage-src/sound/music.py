# 曲 → salvage/snd/m_名前.mp3。もとの 船歌（ニ短調・8分の6拍子）を 本物の楽器の録音で 演奏する。VS=録音 python3 music.py 出力先 曲名…
# play と hot は 同じ長さ：いっしょに 鳴らして、せっぱつまるほど hot（太鼓・金管・きざむ弦）を 大きくする
import sys, re; from lib import *
NN = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
INS = dict(vn='Strings/Solo Violin/Arco Vib', vl='Strings/Violin Section/susVib', vs='Strings/Violin Section/Spic', vp='Strings/Violin Section/Pizz', vt='Strings/Violin Section/Trem', al='Strings/Viola Section/susvib', cl='Strings/Cello Section/susvib', cs='Strings/Cello Section/spic', cp='Strings/Cello Section/pizzT', bp='Strings/Solo Contrabass/Pizz', bs='Strings/Solo Contrabass/Spic', hp='Strings/Harp', ho='Brass/F Horn/sus', hs='Brass/F Horn/stac', tb='Brass/Tenor Trombone/sus', ts='Brass/Tenor Trombone/stac', tu='Brass/Tuba/stac', us='Brass/Tuba/sus', fl='Woodwinds/Flute/susvib', ct='Woodwinds/Clarinet/susLong', bn='Woodwinds/Bassoon/sus', bk='Woodwinds/Bassoon/stac', mb='Percussion/Marimba', gl='Percussion/Glock', tm='Percussion/Timpani')
PAN = dict(vn=-.2, vl=-.45, vs=-.45, vp=-.4, vt=-.4, al=.15, cl=.4, cs=.4, cp=.35, bp=.1, bs=.15, hp=-.35, ho=-.25, hs=-.25, tb=.3, ts=.3, tu=.1, us=.1, fl=.2, ct=.25, bn=.15, bk=.15, mb=.35, gl=-.2, tm=.1); B = {}
def pit(p, lo=20, hi=100):
    x = rec(p); x = x[min(3000, len(x) // 8):][:44100]; F = np.abs(np.fft.rfft(x * np.hanning(len(x)), 1 << 18)); F = np.log(1e-3 + F / F.max()); q = SR / (1 << 18); best = -1e9, 0
    for m in range(lo, hi):
        v = 440 * 2 ** ((m - 69) / 12); s = 0
        for k in range(1, 7):
            if v * k < 16000: s += F[int(v * k * .982 / q):int(v * k * 1.018 / q) + 1].max() - .5 * F[int(v * (k + .45) / q):int(v * (k + .55) / q) + 1].max()
        if s > best[0]: best = s, m
    return best[1]
def bank(i):
    if i in B: return B[i]
    b = {}; F = sorted(glob.glob(f'{VS}/{INS[i]}/*.wav'))
    for f in F:
        n = os.path.basename(f); a = re.findall(r'[_ -]([A-G]#?)(-?\d)(?=[_. ])', n); v = re.search(r'_v(\d)', n) or re.search(r'_(pp|p|mp|mf|f|ff)[_.]', n); r = f[len(VS) + 1:]
        if i == 'tm': k = pit(r, 36, 62)
        elif a: k = NN[a[-1][0][0]] + ('#' in a[-1][0]) + 12 * int(a[-1][1]) + 12
        else: continue
        w = v[1] if v else '1'; w = int(w) if w.isdigit() else dict(pp=1, p=1, mp=2, mf=3, f=4, ff=5)[w]; b.setdefault(k, {}).setdefault(w, []).append(r)
    if i != 'tm':  # 名前の オクターブが 本当か、何本か はかって そろえる
        ks = sorted(b); o = [pit(b[k][max(b[k])][0]) - k for k in ks[::max(1, len(ks) // 7)]]; m = [x for x in o if x % 12 == 0]; s = int(np.median(m)) if len(m) > len(o) / 2 else 0; s = 12 * round(s / 12); print(i, len(b), 'ずれ', o, '→', s, 'はば', ks[0] + s, ks[-1] + s, flush=True); b = {k + s: v for k, v in b.items()}
    B[i] = b; return b
class Mix:
    def __init__(s, bpm, bars): s.b = 60 / bpm; s.bars = bars; s.N = int(bars * 6 * s.b * SR); s.L = np.zeros((s.N + SR * 8, 2), np.float32); s.S = np.zeros_like(s.L)
    def add(s, x, t, g, pan=0, wet=.3):
        i = max(0, int(t * SR)); n = min(len(x), len(s.L) - i)
        if n > 0: q = np.stack([x[:n] * np.cos((pan + 1) * np.pi / 4) * g, x[:n] * np.sin((pan + 1) * np.pi / 4) * g], 1); s.L[i:i + n] += q; s.S[i:i + n] += q * wet
    def n(s, i, p, b, d, g=.4, vel=.7, wet=.35, hum=.007):
        K = bank(i); k = min(K, key=lambda a: abs(a - p) + (0 if a >= p - 3 else 2)); V = sorted(K[k]); x = rec(K[k][V[min(len(V) - 1, int(vel * len(V) * .999))]][R.integers(9) % len(K[k][V[min(len(V) - 1, int(vel * len(V) * .999))]])]); r = 2 ** ((p - k) / 12) * (1 + R.normal() * .001)
        long_ = i in ('vn', 'vl', 'vt', 'al', 'cl', 'ho', 'tb', 'us', 'fl', 'ct', 'bn'); l = d * s.b + (.10 if long_ else 1.6); m = int(min(l * SR, len(x) / r - 2)); y = np.interp(np.arange(m) * r, np.arange(len(x)), x); f = min(m, int((.16 if long_ else .5) * SR)); y[-f:] *= np.linspace(1, 0, f) ** 1.5
        if long_: a = min(m, int(.03 * SR)); y[:a] *= np.linspace(0, 1, a)
        s.add(y, b * s.b + R.normal() * hum, g * (.5 + .5 * vel), PAN[i], wet)
    def h(s, f, b, g=.4, pan=0, wet=.25, c=None, k=1): x = rec(f if '/' in f else 'Percussion/' + f); x = rt(x, k) if k != 1 else x; s.add(cut(x, c, .15) if c else x, b * s.b + R.normal() * .004, g, pan, wet)
    def out(s, name, loop=True, db=-20, br='112k'):
        n = int(2.0 * SR); ir = R.normal(size=(n, 2)) * np.exp(-np.arange(n) / SR * 3.6)[:, None]; ir = bp(ir, 160, 5200, 1); ir /= np.sqrt((ir ** 2).sum(0)); w = np.stack([fftconvolve(s.S[:, k], ir[:, k])[:len(s.L)] for k in (0, 1)], 1); x = s.L + w * .9
        if loop: y = x[:s.N].copy(); t = x[s.N:]; y[:len(t)] += t[:s.N]
        else: y = x[:s.N + int(2.2 * SR)]; y[-SR:] *= np.linspace(1, 0, SR)[:, None]
        y = hp(y, 32, 1); y = y / np.sqrt((y ** 2).mean()) * 10 ** (db / 20) * 1.0; y = np.tanh(y * 1.2) / 1.2; p = int(.3 * SR)
        if loop: y = np.concatenate([y[-p:], y, y[:p]])
        open(f'{O}/m_{name}.mp3', 'wb').write(mp3(y.ravel(), br, 2)); print('曲', name, round(s.N / SR, 3), '秒 山', round(float(np.abs(y).max()), 2), flush=True)
        return s.N / SR
MEL = [[74, 3], [77, 2], [76, 1], [74, 3], [69, 3], [72, 2], [74, 1], [76, 2], [72, 1], [69, 6], [70, 3], [74, 2], [72, 1], [70, 2], [69, 1], [67, 3], [69, 2], [71, 1], [73, 2], [76, 1], [74, 6], [81, 3], [79, 2], [77, 1], [76, 2], [77, 1], [74, 3], [79, 3], [77, 2], [76, 1], [72, 6], [74, 2], [77, 1], [82, 3], [81, 2], [79, 1], [77, 2], [76, 1], [73, 3], [69, 2], [73, 1], [74, 6]]
CH = [[50, 3], [50, 3], [48, 4], [45, 3], [46, 4], [43, 3], [45, 4], [50, 3], [50, 3], [46, 4], [43, 3], [48, 4], [46, 4], [43, 3], [45, 4], [50, 3]]
def ch(i): r, q = CH[i % 16]; return r, (0, q, 7), q
def tone(i, k):  # 進行 i の 和音を 下から k 番目
    r, c, _ = ch(i); return r + c[k % 3] + 12 * (k // 3)
def mel(M, ins, b0, g, tr=0, vel=.75, wet=.4, third=None, stac=1.):  # third＝和音の中で すぐ下の音を そえる
    b = 0
    for p, d in MEL:
        M.n(ins, p + tr, b0 + b, d * stac, g, min(.98, vel + (.08 if b % 6 == 0 else 0)), wet)
        if third: r, c, _ = ch(b // 6); q = max(x for x in [r + y + 12 * o for o in range(-1, 5) for y in c] if x < p - 1); M.n(third[0], q + tr + third[2], b0 + b, d * stac, g * third[1], vel, wet)
        b += d
LOW = lambda r: r - 12 if r - 12 >= 31 else r
def title():
    M = Mix(196, 32)
    for i in range(32):
        r, c, q = ch(i); b = i * 6; S = i // 16; ar = [0, 2, 3, 4, 3, 2]
        for k in range(6): M.n('hp', tone(i, ar[k]), b + k, 2, .34 if k == 0 else .24, .55 if k else .75, .4)
        M.n('bp', LOW(r), b, 4, .42, .5, .2); M.n('bp', LOW(r) + (7 if LOW(r) < 36 else -5), b + 3, 2, .26, .35, .2) if i % 2 or S else None
        for k in (0, 1, 2): M.n('al' if k else 'cl', tone(i, k) + (0 if k else 0), b, 6, .10 + .05 * S, .35, .6)
        if S: M.h('Tumba-HitN_v1_rr1*', b, .20, .2, .4); M.h('Tumba-Tap1*', b + 3, .12, .2, .4); M.h('Tamb1-Hit*', b + 4.5, .035, -.4, .4); M.n('ho', tone(i, 1), b, 6, .10, .3, .6)
    mel(M, 'vn', 0, .40, 0, .5, .55); mel(M, 'fl', 96, .32, 0, .7, .5, ('ct', .8, 0)); mel(M, 'vl', 96, .17, 0, .6, .6)
    for i in range(8, 16): M.n('gl', tone(i, 4) + 12, i * 6 + 3, 2, .07, .3, .7)
    M.h('susCymb1-cresc-Long*', 96 - 11, .16, .2, .5); return M.out('title', db=-21)
def rest():
    M = Mix(200, 16)
    for i in range(16):
        r, c, q = ch(i); b = i * 6
        for k, o in ((0, 0), (2, 2), (3, 3), (4, 5)): M.n('hp', tone(i, o), b + k, 2, .30, .5, .45)
        M.n('bp', LOW(r), b, 4, .42, .4, .25); [M.n('cl', tone(i, k), b, 6, .10, .3, .6) for k in (0, 2)]; M.n('mb', tone(i, 4), b + 3, 1, .12, .5, .4); M.n('mb', tone(i, 5), b + 5, 1, .09, .5, .4)
    mel(M, 'ct', 0, .27, 0, .45, .5); return M.out('rest', db=-23)
PB, PN = 312, 48
def play():
    M = Mix(PB, PN)
    for i in range(PN):
        r, c, q = ch(i); b = i * 6; S = i // 16
        M.n('bs', LOW(r), b, 1, .50, .8, .15); M.n('bp', LOW(r), b, 2, .40, .7, .15); M.n('bp', LOW(r) + (7 if LOW(r) < 36 else -5), b + 3, 2, .36, .6, .15)
        for k, o in enumerate((3, 4, 5, 4, 5, 3)): M.n('mb', tone(i, o), b + k, 1, .20 if k % 3 == 0 else .13, .6, .2)
        for k in (1, 2, 4, 5): [M.n('vp', tone(i, o), b + k, 1, .075, .5, .2) for o in (3, 4)]
        M.h('LogDrumLo_MedM_v2_rr%d*' % (i % 2 + 1), b, .24, -.35); M.h('Tumba-HitN_v3_rr%d*' % (i % 2 + 1), b, .30, .1); M.h('Quinto-HitN_v2_rr%d*' % (i % 2 + 1), b + 3, .24, .3); M.h('LogDrumHi_MedM_v1_rr1*', b + 2, .12, .35); M.h('LogDrumHi_MedM_v2_rr1*', b + 5, .15, .35)
        for k in range(6): M.h('Tamb1-Shake*', b + k, .035 if k % 3 else .06, -.5, .1, .10)
        if S == 1: M.n('bk', tone(i, 2), b, 1, .22, .7, .3); M.n('bk', tone(i, 1), b + 3, 1, .20, .7, .3)
        if i % 8 == 7: [M.h('Quinto-HitN_v%d_rr1*' % (2 + k // 3), b + 3 + k * .5, .16 + .03 * k, .3) for k in range(6)]
    mel(M, 'ct', 0, .27, 0, .8, .3, stac=.92); mel(M, 'vs', 0, .16, 0, .7, .3); mel(M, 'ho', 96, .24, -12, .6, .4); mel(M, 'vn', 192, .26, 0, .9, .4, ('ct', .7, 0), .95); mel(M, 'fl', 192, .14, 12, .8, .4)
    return M.out('play', db=-22)
def hot():
    M = Mix(PB, PN)
    for i in range(PN):
        r, c, q = ch(i); b = i * 6; S = i // 16
        M.h('BDrumNewhit_v5_rr%d*' % (i % 2 + 1), b, .62, 0, .3); M.h('BDrumNewhit_v3_rr1*', b + 4.5 if i % 2 else b + 3, .34, 0, .3); [M.h('Snare2-HitSN_v%d_rr1*' % v, b + k, g, .1, .25) for k, g, v in ((3, .26, 3), (5, .10, 1), (5.5, .10, 1))]
        for k in range(12): M.n('vs', tone(i, (6, 5, 4, 5)[k % 4]), b + k * .5, .5, .15 if k % 6 == 0 else .10, .85 if k % 6 == 0 else .5, .2)
        for k in (0, 1.5, 3, 4.5): M.n('cs', r, b + k, .8, .26, .85, .2)
        M.n('tu', LOW(r), b, 1, .36, .8, .25); M.n('tu', LOW(r), b + 3, 1, .26, .7, .25)
        if i % 4 == 3: [M.n('hs', tone(i, o) + 0, b + k, 1, .20, .9, .4) for o in (3, 4, 5) for k in (3, 4.5)]; [M.n('tm', 45 if k % 2 else 38, b + 3 + k * .5, 1, .24, .8, .4) for k in range(6)]
        elif i % 2 == 0: M.n('tm', 38 if r in (50, 46, 43) else 45, b, 2, .32, .8, .4)
    mel(M, 'ho', 0, .30, 0, .85, .4); mel(M, 'tb', 96, .30, -12, .85, .4, ('ho', .8, 12)); mel(M, 'vl', 192, .26, 0, .9, .4); mel(M, 'ho', 192, .30, -12, .9, .4)
    for k in (0, 96, 192): M.h('cymbal-crash1_ff_rr1*', k, .22, .2, .4); M.h('susCymb1-cresc-Median*', (k - 9) % 288, .20, .2, .4)
    return M.out('hot', db=-22)
def boss():
    M = Mix(332, 48)
    for i in range(48):
        r, c, q = ch(i); b = i * 6; S = i // 16; L = LOW(r)
        M.h('BDrumNewhit_v7_rr%d*' % (i % 2 + 1), b, .72, 0, .35); M.h('BDrumNewhit_v5_rr1*', b + 3, .5, 0, .35); M.h('BDrumNewhit_v4_rr1*', b + 5, .3, 0, .35)
        for k in range(12): M.n('cs', r + (12 if k % 6 == 3 else 0), b + k * .5, .5, .26 if k % 3 == 0 else .17, .9 if k % 3 == 0 else .55, .2)
        for k in (0, 2, 3, 5): M.n('tu', L, b + k, .8, .36, .9, .25); M.n('bs', L, b + k, .8, .4, .9, .2)
        [M.n('vt', tone(i, o) + 12, b, 6, .09, .7, .5) for o in (2, 3)] if S != 1 else [M.n('vs', tone(i, (6, 7, 8, 7)[k % 4]), b + k * .5, .5, .13, .7, .3) for k in range(12)]
        M.n('tm', 38 if r in (50, 46, 43) else 45, b, 2, .4, .95, .4); [M.n('tm', 45, b + 4 + k * .5, 1, .22, .8, .4) for k in range(4)] if i % 2 else None
        if i % 4 == 3: M.h('Anvil_Hit1_v3*', b + 3, .20, .35, .4, 1.2, .8); [M.n('ts', tone(i, o), b + 3, 1.4, .26, .95, .4) for o in (0, 1, 2, 3)]
        if S == 1: [M.n('ts', tone(i, o), b + k, .8, .20, .9, .35) for o in (0, 2) for k in (0, 1.5, 4)]
    mel(M, 'tb', 0, .42, -12, .95, .4, ('us', .8, -12)); mel(M, 'ho', 0, .20, -12, .9, .4); mel(M, 'ho', 192, .42, 0, .95, .45, ('tb', .7, 0)); mel(M, 'vl', 192, .30, 0, .95, .45); mel(M, 'tb', 192, .24, -12, .9, .4)
    M.h('gongHit_f*', 0, .30, 0, .5)
    for k in (0, 96, 192): M.h('cymbal-crash1_ff_rr1*', k, .26, .2, .4); M.h('susCymb1-cresc-Median*', (k - 9) % 288, .24, .2, .4)
    return M.out('boss', db=-20)
def win():
    M = Mix(300, 4); V = [(0, (46, 53, 62, 65, 70)), (3, (48, 55, 64, 67, 72)), (6, (50, 57, 66, 69, 74))]
    for b, c in V: d = 2.6 if b < 6 else 16; [M.n(i, p, b, d, g, .95, .5) for p in c[1:4] for i, g in (('ho', .22), ('tb', .16))]; M.n('us', c[0] - 12, b, d, .4, .9, .5); [M.n('vl', p, b, d, .22, .9, .5) for p in c[2:]]; M.h('BDrumNewhit_v7_rr1*', b, .6, 0, .4); M.n('tm', 38 if b == 6 else 45, b, 3, .4, .9, .5)
    for k, p in enumerate((62, 66, 69, 74, 78, 81, 86)): M.n('hp', p, 6 + k * .5, 6, .36, .8, .5); M.n('gl', p + (0 if p > 71 else 12), 6 + k * .5, 4, .12, .6, .6)
    [M.n('vn', p, b, d, .34, .9, .5) for p, b, d in ((77, 0, 1.5), (74, 1.5, 1.5), (79, 3, 1.5), (76, 4.5, 1.5), (81, 6, 3), (86, 9, 13))]; M.h('cymbal-crash1_ff_rr1*', 6, .30, .2, .5); return M.out('win', False, -20)
def lose():
    M = Mix(200, 4); [M.n(i, p, b, d, .34, .5, .7) for p, b, d in ((62, 0, 3), (60, 3, 3), (58, 6, 3), (57, 9, 9)) for i in ('cl', 'bn')]; [M.n('al', p, b, d, .16, .4, .7) for b, d, c in ((0, 6, (53, 57)), (6, 3, (53, 50)), (9, 10, (50, 53))) for p in c]; [M.n('hp', p, 9 + k * 1.2, 6, .24, .4, .7) for k, p in enumerate((50, 57, 62, 65))]; M.h('BDrumNewhit_v3_rr1*', 0, .4, 0, .6); M.h('BDrumNewhit_v3_rr1*', 9, .5, 0, .6); return M.out('lose', False, -23)
O = sys.argv[1]
for n in sys.argv[2:]: seed(len(n) * 7 + 3); globals()[n]()
