# あとから 足す音（録音なし・計算だけ）。いまの fx.bin の うしろに 足す／同じ名前なら 入れかえる：VS=x python3 add.py ../../salvage/snd
import sys, json, os; os.environ.setdefault('VS', 'x'); from lib import *
O = sys.argv[1]; buf = open(O + '/fx.bin', 'rb').read(); J = json.load(open(O + '/fx.json')); D = {}
def add(k, db, *v): D[k] = (db, v)
def many(f, n): return [f(i) for i in range(n)]
# ヤグラ：ポンプを こぐ きしみ → ふくらむ（ねらい）／墨が 太く 吹き出す 2秒／空の 樽が はじけとぶ／のどの 奥で 水が 鳴る 声
def aim(): t = T(1.5); return mix(*[(bp(nz(int(.16 * SR)), 500 + 90 * k, 1500 + 160 * k) * env(T(.16), .03, .05), .7, k * .24) for k in range(6)], (np.sin(sw(150 * 3.2 ** (t / 1.5))) * (t / 1.5) ** 1.4 * np.minimum(1, (1.5 - t) * 30) * (1 + .5 * np.sin(2 * np.pi * 15 * t)), .55, 0), (nrm(bub(1.4, 26, 200, 900, .5, .5)), .45, 0))
def blow(): t = T(2.15); a = np.minimum(1, t / .05) * np.minimum(1, (2.15 - t) / .25); return mix((bp(nz(len(t)), 260, 1700) * a * (1 + .35 * lp(nz(len(t)), 30) * 8), 1, 0), (lp(nz(len(t)), 220) * a * 3, .8, 0), (bp(nz(len(t)), 2400, 7000) * a, .28, 0), (nrm(bub(2.0, 70, 240, 1400, .5, .35)), .5, .05), (thump(170, 50, .35, 26, .1), 1.2, 0))
def taru(i): t = T(.42); f = 150 + 22 * i; return mix((sum(np.sin(2 * np.pi * f * m * t) * np.exp(-t * d) * g for m, d, g in ((1, 15, 1), (1.72, 22, .6), (2.63, 34, .4), (4.1, 55, .25))) * np.minimum(1, t * 900), 1, 0), (spit(.05, 700, 3800, .010), .7, 0), (thump(120, 60, .16), .7, 0), (sum(np.sin(2 * np.pi * f * 1.3 * m * t) * np.exp(-t * d) * g for m, d, g in ((1, 20, 1), (1.72, 30, .6))), .35, .13))
def yv(i): return mix((growl(.7, 150 + 14 * i, 220 + 20 * i, [(420, 760, .3, 1), (1100, 1700, .25, .6)], 33, .35, .08, .2), .9, 0), (nrm(bub(.75, 24, 260, 1300, .6, .5)), .7, .08))
add('aim', -21, aim()); add('blow', -18, blow()); add('taru', -20, *many(taru, 3)); add('v19', -20, *many(yv, 2))
# ツヅラ：ふたの ちょうつがいが きしんで ばたんと 開く／筒から ぽんと 出る／重い 箱を ゆする 声。カラカサ：雨玉を 押した 布の 音／墨の 雨 2.4秒／のどを ころがす 高い声
def futo(): t = T(.5); return mix((bp(nz(len(t)), 700, 2600) * (np.sin(sw(9 + 26 * t)) > .3) * np.minimum(1, t * 12) * np.exp(-t * 3), .5, 0), (thump(150, 62, .34), 1, .34), (sum(np.sin(2 * np.pi * f * T(.3)) * np.exp(-T(.3) * d) for f, d in ((310, 22), (733, 30), (1190, 44))), .35, .34), (thump(140, 60, .3), .8, .40))
def pon(i): t = T(.4); return mix((thump(230 + 20 * i, 74, .34, 24), 1.1, 0), (bp(nz(len(t)), 180, 900) * env(t, .003, .07), .9, 0), (lp(nz(len(t)), 260) * env(t, .02, .12) * 3, .4, .03), (np.sin(sw(420 + 700 * np.exp(-t * 9))) * env(t, .004, .10), .22, .01))
def poyo(i): t = T(.2); return mix((thump(260 + 30 * i, 120, .16, 34), 1, 0), (bp(nz(len(t)), 500, 1800) * env(t, .002, .03), .6, 0), (nrm(bub(.16, 3, 300, 900)), .35, .02))
def amef(): t = T(2.5); a = np.minimum(1, t / .5) * np.minimum(1, (2.5 - t) / .6); return mix((bp(nz(len(t)), 900, 5200) * a, .5, 0), (lp(nz(len(t)), 420) * a * 2.4, .4, 0), (nrm(bub(2.4, 120, 500, 2400, .25, .3)), .5, .02))
def v30(i): return mix((growl(1.0, 72 + 7 * i, 60, [(260, 460, .3, 1), (700, 1050, .25, .6)], 21, .5, .12, .3), 1, 0), (sum(np.sin(2 * np.pi * f * T(.25)) * np.exp(-T(.25) * d) for f, d in ((180, 18), (402, 26), (655, 40))), .4, .25), (sum(np.sin(2 * np.pi * f * T(.25)) * np.exp(-T(.25) * d) for f, d in ((196, 18), (431, 26))), .35, .48))
def v31(i): t = T(.85); f = 390 + 40 * i; return mix((growl(.8, f, f * .72, [(700, 1200, .3, 1), (1900, 2600, .25, .5)], 26, .3, .06, .25), .9, 0), (np.sin(sw(f * 1.5 * (1 + .05 * np.sin(2 * np.pi * 17 * t)) * (1 - .25 * t))) * env(t, .08, .22), .35, .05), (nrm(bub(.6, 12, 500, 1800, .4, .4)), .3, .1))
add('futo', -18, futo()); add('pon', -18, *many(pon, 2)); add('poyo', -21, *many(poyo, 3)); add('amef', -25, amef()); add('v30', -19, *many(v30, 2)); add('v31', -20, *many(v31, 2))
if not os.environ.get('ALL'): D = {k: v for k, v in D.items() if k not in J or k in os.environ.get('REDO', '').split(',')}  # いまある音は そのまま（ALL=1 で 全部）
for k, (db, v) in D.items():
    L = []
    for x in v:
        x = hp(np.asarray(x, float), 24); x = nrm(x); g = 10 ** ((db - loud(x)) / 20)
        if g > .97: x = ds(x, 1 + (g - .97) * 1.6); g = min(10 ** ((db - loud(x)) / 20), .97)
        m = int(.004 * SR); x[-m:] *= np.linspace(1, 0, m); b = mp3(x * g, '80k'); L.append([len(buf), len(b)]); buf += b
    J[k] = L; print(k, [round(len(x) / SR, 2) for x in v], '山 %.2f' % np.abs(x * g).max())
open(O + '/fx.bin', 'wb').write(buf); json.dump(J, open(O + '/fx.json', 'w'), separators=(',', ':'))
