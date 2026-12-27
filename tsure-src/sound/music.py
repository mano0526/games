# 曲 → tsure/s/m_名前.mp3。自作（ニ長調・4拍子・80・32小節＝96秒）を 本物の楽器の録音（VSCO 2 CE＝CC0）で。VS=録音 python3 music.py 出力先 名前…
# 6枚は 同じ長さ：いっしょに 回して、高さと 緊張で 重ね方を かえる  p 静かなピアノ／a 流れるピアノ／s 弦／m バイオリンの 歌／t きざむ弦・太鼓（緊張）／h ハープ・鐘（高い空）
import sys, re; from lib import *
NN = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
INS = dict(vn='Strings/Solo Violin/Arco Vib', vl='Strings/Violin Section/susVib', vs='Strings/Violin Section/Spic', vp='Strings/Violin Section/Pizz', vt='Strings/Violin Section/Trem', al='Strings/Viola Section/susvib', cl='Strings/Cello Section/susvib', cs='Strings/Cello Section/spic', cp='Strings/Cello Section/pizzT', bp='Strings/Solo Contrabass/Pizz', bs='Strings/Solo Contrabass/Spic', hp='Strings/Harp', ho='Brass/F Horn/sus', hs='Brass/F Horn/stac', tb='Brass/Tenor Trombone/sus', ts='Brass/Tenor Trombone/stac', tu='Brass/Tuba/stac', us='Brass/Tuba/sus', fl='Woodwinds/Flute/susvib', ct='Woodwinds/Clarinet/susLong', bn='Woodwinds/Bassoon/sus', bk='Woodwinds/Bassoon/stac', mb='Percussion/Marimba', gl='Percussion/Glock', tm='Percussion/Timpani', pn='Keys/Upright Nr1')
PAN = dict(vn=-.2, vl=-.45, vs=-.45, vp=-.4, vt=-.4, al=.15, cl=.4, cs=.4, cp=.35, bp=.1, bs=.15, hp=-.35, ho=-.25, hs=-.25, tb=.3, ts=.3, tu=.1, us=.1, fl=.2, ct=.25, bn=.15, bk=.15, mb=.35, gl=-.2, tm=.1, pn=0); B = {}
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
    def __init__(s, bpm, bars): s.b = 60 / bpm; s.bars = bars; s.N = int(bars * 4 * s.b * SR); s.L = np.zeros((s.N + SR * 8, 2), np.float32); s.S = np.zeros_like(s.L)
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
        p==p and open(f'{O}/m_{name}.mp3', 'wb').write(mp3(y.ravel(), br, 2)); print('曲', name, round(s.N / SR, 3), '秒 山', round(float(np.abs(y).max()), 2), flush=True)
        return s.N / SR

O = sys.argv[1]
MEL = [[78, 2], [81, 1.5], [79, .5], [76, 3], [74, .5], [73, .5], [74, 2], [78, 2], [73, 4], [71, 1.5], [73, .5], [74, 2], [81, 2], [78, 2], [79, 1.5], [78, .5], [76, 2], [76, 2], [73, 1], [76, 1],
 [78, 3], [76, 1], [74, 2], [83, 2], [81, 3], [79, .5], [78, .5], [76, 4], [79, 1.5], [81, .5], [83, 2], [85, 2], [83, 1], [81, 1], [83, 3], [78, 1], [78, 4],
 [86, 2], [83, 2], [85, 2], [81, 2], [81, 2], [78, 2], [74, 2], [78, 2], [79, 2], [78, 1], [76, 1], [78, 2], [81, 2], [83, 3], [81, 1], [81, 4],
 [78, 2], [81, 1.5], [79, .5], [76, 2], [81, 2], [86, 3], [85, 1], [83, 4], [79, 1], [81, 1], [83, 1], [79, 1], [81, 2], [76, 1], [79, 1], [78, 4], [0, 4]]
assert sum(d for _, d in MEL) == 128
# 低い音, 和音
Dm = (62, 66, 69); X = dict(D=(50, Dm), Ac=(49, (61, 64, 69)), Bm=(47, (62, 66, 71)), Fm=(42, (61, 66, 69)), G=(43, (62, 67, 71)), Df=(42, (62, 66, 69)), Em=(40, (59, 64, 67)), As=(45, (62, 64, 69)), A=(45, (61, 64, 69)), Ag=(43, (61, 64, 69)))
CH = 'D Ac Bm Fm G Df Em A Bm G D A G A Bm Bm G Ag Fm Bm Em Fm G A D Ac Bm G Em A D D'.split()
swell = lambda i: .55 + .25 * np.sin(np.pi * ((i % 8) + .5) / 8) + (.12 if 16 <= i < 24 else 0)
def notes():
    b = 0
    for p, d in MEL:
        if p: yield p, b, d
        b += d
def p_():  # まばらな ピアノ：低い音・和音・歌を ところどころ
    M = Mix(80, 32)
    for i, c in enumerate(CH):
        r, q = X[c]; b = i * 4; M.n('pn', r, b, 3.8, .50, .34, .5); M.n('pn', q[0], b + 1, 2.6, .30, .28, .5)
        if i % 2 == 0: M.n('pn', q[1], b + 2, 1.8, .28, .25, .5); M.n('pn', q[2], b + 3, 1, .26, .22, .5)
        else: M.n('pn', q[2], b + 2.5, 1.4, .26, .24, .5)
    for p, b, d in notes():
        if (b // 16) % 2 == 0 or b >= 96: M.n('pn', p, b, d + .6, .52, .50 + .1 * (b % 4 == 0), .55, .012)
    M.out('p', db=-23, br='80k')
def a_():  # 流れる 8分
    M = Mix(80, 32)
    for i, c in enumerate(CH):
        r, q = X[c]; t = [r, q[0], q[2], q[1] + 12, q[2], q[0] + 12, q[1], q[2]] if i % 2 == 0 else [r, q[1], q[2], q[0] + 12, q[1] + 12, q[0] + 12, q[2], q[1]]; v = swell(i) * .72
        for k, p in enumerate(t): M.n('pn', p, i * 4 + k * .5, .9, .36, v * (1.0 if k in (0, 4) else .72), .45, .010)
        M.n('pn', r - 12 if r > 45 else r, i * 4, 3.6, .42, v, .4)
    for p, b, d in notes(): M.n('pn', p, b, d + .4, .58, .72, .5, .010); d >= 2 and M.n('pn', p + 12, b, d, .20, .4, .5)
    M.out('a', db=-22, br='88k')
def s_():
    M = Mix(80, 32)
    for i, c in enumerate(CH):
        r, q = X[c]; b = i * 4; v = swell(i); M.n('cl', r, b - .1, 4.25, .46, v, .5); M.n('bp', r, b, 1.5, .30, .4, .3); M.n('al', q[0], b - .1, 4.25, .30, v, .5); M.n('al', q[1], b - .1, 4.25, .26, v, .5); M.n('vl', q[2], b - .1, 4.25, .26, v, .55)
        if i >= 16: M.n('vl', q[1] + 12, b - .1, 4.25, .17, v * .8, .6); M.n('cl', q[0] - 12 if q[0] - 12 != r else r + 7, b, 4.2, .22, v, .5)
    M.out('s', db=-23, br='88k')
def m_():
    M = Mix(80, 32)
    for p, b, d in notes(): M.n('vn', p, b - .04, d * 1.02, .5, .70 if b < 64 else .85, .7); M.n('vl', p, b - .06, d * 1.03, .22, .6, .7); 64 <= b < 96 and M.n('vl', p - 12, b - .06, d * 1.03, .22, .7, .7)
    for i, c in enumerate(CH):  # 答えの チェロ
        if i % 4 == 3: q = X[c][1]; M.n('cl', q[0], i * 4 + 1, 1, .26, .6, .5); M.n('cl', q[1], i * 4 + 2, 1, .26, .65, .5); M.n('cl', q[2], i * 4 + 3, 1.1, .28, .7, .5)
    M.out('m', db=-23, br='88k')
def t_():
    M = Mix(80, 32)
    for i, c in enumerate(CH):
        r, q = X[c]; b = i * 4
        for k in range(16): M.n('cs', r if k % 4 != 3 else r + (7 if k % 8 == 3 else 12), b + k * .25, .22, .40, .82 if k % 4 == 0 else .42, .3, .004)
        for k in range(8): M.n('vs', q[2 if k % 2 else 1], b + k * .5 + .25, .2, .20, .5, .35, .004)
        M.h('BDrumNewhit_v4_rr1_Sum.wav', b, .42, 0, .3); M.h('BDrumNewhit_v3_rr1_Sum.wav', b + 2.5, .26, 0, .3); i % 2 and M.h('BDrumNewhit_v3_rr2_Sum.wav', b + 3.5, .28, 0, .3)
        if i % 4 == 3: M.h('susCymb1-cresc-Median_v1.wav', b + .5, .10, .2, .4)
        M.n('vt', q[2] + 12, b - .05, 4.15, .13, .5, .5); M.n('bs', r - 12 if r - 12 >= 28 else r, b, .4, .4, .8, .3)
    M.out('t', db=-22, br='88k')
def h_():
    M = Mix(80, 32)
    for i, c in enumerate(CH):
        r, q = X[c]; b = i * 4; t = [q[0], q[1], q[2], q[0] + 12, q[1] + 12, q[2] + 12]
        for k in range(8): M.n('hp', t[(0, 1, 2, 3, 4, 5, 4, 3)[k]] + (12 if i % 4 == 3 else 0), b + k * .5 + .02, 2, .36, .55, .6, .008)
        i % 2 == 0 and M.n('gl', q[2] + 24, b, 3, .07, .4, .8); M.n('vl', q[1] + 24 if q[1] + 24 < 93 else q[1] + 12, b - .1, 4.2, .10, .3, .8)
    for p, b, d in notes(): d >= 2 and M.n('fl', p, b, d, .20, .5, .7)
    M.out('h', db=-24, br='88k')
def J(name, bars, f, bpm=96):
    M = Mix(bpm, bars); f(M); M.out('j_' + name, loop=False, db=-17, br='88k')
def up_(M):  # 登れた：短い ファンファーレ
    for i, p in enumerate((62, 66, 69, 74)): M.n('hp', p, i * .25, 2, .5, .8, .5, .002); M.n('vs', p, i * .25, .3, .35, .9, .4, .002)
    for p in (62, 69, 74, 78): M.n('vl', p, 1, 1.6, .26, .9, .6, .002)
    M.n('ho', 62, 1, 1.5, .28, .7, .6); M.n('ho', 69, 1, 1.5, .28, .7, .6); M.n('pn', 50, 1, 2, .5, .8, .5); M.n('pn', 74, 1, 2, .5, .8, .5); M.h('Triangle3-Hit_v2_rr1_Sum.wav', 1, .14)
def zone_(M):  # つぎの 高さ
    for i, (p, d) in enumerate(((62, .5), (69, .5), (74, 1), (73, .5), (74, .5), (76, 1), (78, 3))): b = (0, .5, 1, 2, 2.5, 3, 4)[i]; M.n('ho', p, b, d, .40, .85, .6, .003); M.n('vl', p + (12 if p < 74 else 0), b, d, .28, .9, .6, .003)
    for b, c in ((0, (50, 57, 66)), (2, (45, 57, 64)), (4, (43, 59, 67)), (5.5, (50, 57, 66))): [M.n('cl' if q < 55 else 'al', q, b, 2 if b != 4 else 1.5, .30, .8, .5, .003) for q in c]; M.n('pn', c[0], b, 2, .4, .8, .5)
    M.h('susCymb1-cresc-Short_v1.wav', 2.6, .16); M.h('cymbal-crash1_mp_rr1.wav', 4, .16); [M.n('hp', 62 + k, 4 + i * .12, 2, .3, .7, .6) for i, k in enumerate((0, 4, 7, 12, 16, 19, 24))]
def top_(M):  # 頂上：歌の 最後の 8小節を 全員で
    S = [(78, 2), (81, 1.5), (79, .5), (76, 2), (81, 2), (86, 3), (85, 1), (83, 4), (79, 1), (81, 1), (83, 1), (79, 1), (81, 2), (85, 2), (86, 8)]; b = 0
    for p, d in S: [M.n(i, p + o, b, d * 1.02, g, .92, .6, .003) for i, o, g in (('vl', 0, .34), ('vn', 0, .30), ('ho', -12, .34), ('fl', 0 if p > 80 else 12, .18), ('pn', 0, .4))]; b += d
    for i, c in enumerate('D Ac Bm G Em A D D'.split()):
        r, q = X[c]; b = i * 4; last = i >= 6; [M.n('cl', r, b, 4.1, .4, .9, .5), M.n('bs', r, b, .5, .3, .8), M.n('tb', r + 12 if r < 46 else r, b, 4, .2, .7, .5)]; [M.n('al', x, b, 4.1, .24, .9, .5) for x in q]
        for k in range(8): M.n('hp', (q * 3)[k] + 12 * (k // 3), b + k * .5, 2, .28, .7, .5) if not last or k < 7 else None
        i != 7 and M.h('BDrumNewhit_v6_rr1_Sum.wav', b, .5); i in (0, 4, 6) and M.h('cymbal-crash1_mf_rr1.wav', b, .22); i in (3, 5) and M.h('susCymb1-cresc-Median_v1.wav', b + 1, .2)
def fell_(M):  # 大きく 落ちた
    for i, p in enumerate((69, 65, 62, 57)): M.n('pn', p, i * .5, 1.5, .5, .5, .6); M.n('cl', p - 12, i * .5, .6, .3, .6, .5)
    M.n('cl', 38, 2, 2.4, .4, .5, .6); M.n('pn', 38, 2, 3, .5, .4, .6)
F = dict(p=p_, a=a_, s=s_, m=m_, t=t_, h=h_, j_up=lambda: J('up', 1, up_, 112), j_zone=lambda: J('zone', 2, zone_, 100), j_top=lambda: J('top', 8, top_, 84), j_fell=lambda: J('fell', 1, fell_, 92))
for a in sys.argv[2:]: seed(5); F[a]()
