# 効果音 → salvage/snd/fx.bin＋fx.json。VS=録音の置き場 python3 sfx.py 出力先。まとまり：名前＝何の音か、[音の大きさ（耳の感じ・dB）, 形の一覧]
import sys, json; from lib import *; import lib
D = {}
def add(k, db, *v): D[k] = (db, v)
P = 'Percussion/'; M1 = 'Miscellania Raw/Misc 1/'
def wet(l=.18, n=22, lo=420, hi=2600, g=1): return nrm(bub(l, n, lo, hi)) * g
def many(f, n): return [f(i) for i in range(n)]
# ── 自分の道具 ── しくみの音（かたい）＋ 空気の ぬける音 ＋ 液体の 飛び出す音
def f0(i): return mix((thump(330 + 25 * i, 120, .09, 60, .018), .8, 0), (spit(.10, 900, 5200, .020), .5, 0), (cut(rt(rec(P + 'Claves1_Hit_v1_rr1*'), .62 + .03 * i), .04), .22, 0), (wet(.07, 9, 700, 2600), .55, .012))
add('fire0', -23, *many(f0, 4))
add('fire1', -19, *many(lambda i: mix((spit(.34, 260, 1500, .10, .05), 1, 0), (wet(.30, 46, 300, 1900), .9, .05), (thump(150, 55, .2), .6, .03)), 2))
def f2(i): return mix((thump(700, 48, .42, 34, .10), 1, 0), (spit(.34, 700, 9000, .07), .75, 0), (cut(rt(rec(P + 'BrakeDrum1_Hammer_v3*'), 1.7), .5, .3), .16, 0), (wet(.34, 30, 400, 2200), .55, .05))
add('fire2', -17, f2(0), f2(1))
add('fire3', -19, *many(lambda i: mix((spit(.3, 200, 1200, .09, .03), .8, 0), (wet(.34, 60, 220, 1300), 1, .03), (cut(rt(rec(P + 'LogDrumLo_MedM_v2_rr%d*' % (i + 1)), .7), .2), .35, 0)), 2))
add('fire4', -18, *many(lambda i: mix((thump(240, 46, .36, 28, .085), 1, 0), (spit(.22, 300, 3800, .05), .7, 0), (cut(rec(P + 'Tumba-HitN_v3_rr%d*' % (i + 1)), .3), .5, 0), (wet(.2, 18, 300, 1400), .45, .04)), 2))
add('fire5', -25, *many(lambda i: mix((thump(420, 150, .06, 70, .012), .7, 0), (spit(.06, 1500, 7000, .011), .6, 0), (cut(rt(rec(P + 'Claves1_Hit_v2_rr1*'), .8 + .05 * i), .03), .25, 0), (wet(.05, 5, 900, 2600), .5, .008)), 4))
add('fire6', -19, *many(lambda i: mix((cut(rt(rec('Strings/Solo Contrabass/Pizz/*E1_v3_rr%d.wav' % (i + 1)), 2.1), .3, .2), .8, 0), (spit(.16, 1200, 6000, .035), .5, .004), (thump(190, 80, .12), .6, 0), (cut(rec(P + 'Claves1_Hit_v3_rr%d*' % (i + 1)), .05), .3, 0)), 2))
add('fire7', -22, *many(lambda i: mix((spit(.16, 1400, 6500, .035, .03), .7, 0), (spit(.14, 300, 1400, .035, .02), .7, 0), (wet(.12, 16, 500, 2400), .6, .02)), 3))
add('fire8', -21, *many(lambda i: mix((thump(300 + 20 * i, 84, .13, 50, .030), .9, 0), (spit(.17, 1100, 7000, .032), .65, 0), (cut(rt(rec(P + 'Claves1_Hit_v3_rr1*'), .52 + .03 * i), .06), .30, 0), (wet(.12, 10, 700, 2600), .45, .02)), 4))
add('fire9', -27, *many(lambda i: mix((spit(.13, 500, 3600, .06, .03), 1, 0), (wet(.12, 14, 400, 2200), .6, .01)), 4))
add('fire10', -17, *many(lambda i: mix((thump(190, 44, .34, 26, .08), 1, 0), (spit(.22, 500, 4200, .05), .6, 0), *[(cut(rt(rec(P + 'Claves1_Hit_v2_rr1*'), 1.5 + .13 * ((j * 3 + i) % 4)), .03), .22, .05 + j * .045) for j in range(9)]), 2))
add('fire11', -24, *many(lambda i: mix((thump(470 + 30 * i, 170, .055, 70, .012), .7, 0), (spit(.07, 1300, 6400, .014), .6, 0), (cut(rt(rec(P + 'Claves1_Hit_v1_rr1*'), .92 + .05 * i), .03), .22, 0), (wet(.05, 6, 900, 2800), .5, .008)), 4))
add('tumb', -22, *many(lambda i: mix((spit(.30, 300, 2200, .10, .08), .8, 0), (thump(150, 70, .14), .5, .02), (wet(.26, 22, 400, 2200), .6, .04), (thump(120, 60, .12), .5, .24)), 2))
t = T(.95); u = t / .95; add('charge', -27, (np.sin(sw(110 * 4 ** u)) + .5 * np.sin(sw(165 * 4 ** u)) + .35 * np.sin(sw(330 * 4 ** u + 5 * np.sin(2 * np.pi * 9 * t)))) * u ** .6 * np.minimum(1, (.95 - t) * 40) + bp(nz(len(t)), 500, 3000) * .10 * u)
GL = lambda f, l=1.2: cut(rt(rec('Percussion/Glock/*C5*' if glob.glob(VS + '/Percussion/Glock/*C5*') else 'Percussion/Glock/*'), f), l, .4)
add('full', -24, mix((GL(1.5, .5), .8, 0), (GL(2, .7), .7, .045)))
add('empty', -26, mix((cut(rt(rec(P + 'Claves1_Hit_v1_rr2*'), .5), .06), .7, 0), (spit(.09, 900, 4000, .02), .3, .03), (cut(rt(rec(P + 'Claves1_Hit_v1_rr1*'), .42), .06), .5, .08)))
add('wind', -28, spit(.30, 300, 1800, .06, .14)); add('throw', -25, spit(.2, 500, 2600, .04, .07))
# ── インク ──
add('splat', -26, *many(lambda i: mix((spit(.07, 240, 1700, .014), 1, 0), (thump(210, 90, .06), .5, 0), (wet(.11, 14, 500, 2400), .75, .006)), 5))
add('slop', -20, *many(lambda i: mix((spit(.18, 160, 1300, .035), 1, 0), (thump(150, 55, .16), .8, 0), (wet(.26, 44, 280, 1900), .9, .01)), 3))
add('blast', -14, *many(lambda i: mix((thump(170, 36, .7, 22, .16), 1, 0), (spit(.5, 120, 3200, .10), .9, 0), (cut(rec(P + 'BDrumNewhit_v6_rr%d*' % (i + 1)), .7, .3), .6, 0), (wet(.7, 110, 240, 2300), .75, .06)), 2))
add('splash', -20, *many(lambda i: mix((spit(.6, 500, 7000, .13, .012), .8, 0), (thump(130, 60, .2), .5, 0), (wet(.7, 120, 260, 2600), 1, .05)), 2))
add('dive', -24, mix((spit(.18, 200, 1300, .04), .8, 0), (wet(.26, 34, 260, 900), 1, .02))); add('rise', -24, mix((spit(.16, 500, 3500, .04, .03), .6, 0), (wet(.22, 34, 600, 2600), 1, 0)))
add('plop', -20, mix((bub(.02, 1, 330, 340, up=2.5), 1, 0), (wet(.22, 14, 500, 1700), .5, .05)))
t = T(7.0); q_ = np.minimum(1, t / .7) * np.minimum(1, (7 - t) / 1.2); add('rain', -21, mix((lp(hp(nz(len(t)), 700), 5200) * q_ * .5, 1, 0), (nrm(bub(6.6, 60, 700, 2600)), .5, .3), (lp(nz(len(t)), 300) * q_ * 1.2, .5, 0)))
t = T(3.7); q_ = np.minimum(1, t / .15) * np.minimum(1, (3.7 - t) / .3); add('ball', -18, mix((lp(nz(len(t)), 190) * (1 + .7 * np.sin(2 * np.pi * 2.4 * t)) * q_ * 3, 1, 0), (np.sin(sw(52 + 4 * np.sin(2 * np.pi * 2.4 * t))) * q_, .6, 0), (nrm(bub(3.5, 16, 200, 900)), .4, .1)))
add('calm', -17, mix(*[(GL(k, 2.2), .8, d) for k, d in ((2, 0), (1.5, .24), (1.19, .48), (1, .78))], (lp(nz(int(2.6 * SR)), 500) * env(T(2.6), 1.0, .7) * .9, .5, 0)))
t = T(4.2); add('whirl', -17, mix((lp(nz(len(t)), 700) * (1 + .5 * np.sin(2 * np.pi * 1.7 * t)) * np.minimum(1, t / .5) * np.minimum(1, (4.2 - t) / .8) * 1.4, 1, 0), (nrm(bub(4, 520, 160, 1500)), .8, .1), (np.sin(sw(48 + 30 * t / 4.2)) * np.minimum(1, t / .6) * np.minimum(1, (4.2 - t) / .8), .6, 0)))
# ── 当たった・たおした ── 自分に かえす 手ごたえ（短く かたい あたま）
add('hit', -23, *many(lambda i: mix((cut(rt(rec(P + 'Claves1_Hit_v3_rr1*'), .9 + .06 * i), .035), .6, 0), (thump(520, 210, .05, 60, .012), .7, 0), (spit(.04, 1800, 7000, .008), .5, 0)), 3))
add('hitc', -20, mix((cut(rt(rec(P + 'Claves1_Hit_v3_rr2*'), 1.35), .05), .6, 0), (GL(1.5, .22), .55, 0), (thump(620, 240, .06), .6, 0)))
def kl(i): return mix((thump(260, 70, .2, 40, .045), .9, 0), (spit(.16, 260, 3200, .035), .9, 0), (wet(.30, 46, 350, 2400), .9, .015), (cut(rt(rec('Percussion/Marimba/*C4*'), 2 ** ((0, 2, 4)[i] / 12)), .35, .25), .5, .02))
add('kill', -19, *many(kl, 3))
add('killb', -13, mix((thump(150, 32, .9, 14, .22), 1, 0), (cut(rec(P + 'BDrumNewhit_v7_rr1*'), 1.0, .5), .8, 0), (spit(.7, 150, 3600, .12), .8, 0), (wet(.9, 150, 200, 2300), .7, .05), (cut(rec(P + 'cymbal-crashshort*'), .9, .6), .22, 0), (GL(1, 1.2), .3, .10), (GL(1.5, 1.2), .3, .18), (GL(2, 1.2), .3, .26)))
add('clang', -21, *many(lambda i: mix((cut(rt(rec(P + 'Anvil_Hit1_v%d*' % (i + 1)), .8 + .1 * i), .5, .35), 1, 0), (spit(.03, 2500, 9000, .006), .3, 0)), 3))
add('glass', -16, *many(lambda i: mix((cut(rt(rec(M1 + 'glass_break2*'), 1.1 + .12 * i), .9, .5), 1, 0), (thump(420, 160, .08), .5, 0), (GL(1.7 + .2 * i, .3), .35, .02)), 2))
add('bellx', -15, mix((cut(rt(rec(P + 'BrakeDrum1_Hammer_v3*'), .62), 1.4, .9), 1, 0), (cut(rt(rec(P + 'Anvil_Hit1_v3*'), .7), .8, .5), .6, .01), (cut(rec(M1 + 'glass_break2*'), .6, .4), .3, .03), (thump(140, 50, .3), .7, 0)))
add('break', -15, mix((cut(rt(rec(P + 'Anvil_Hit1_v3*'), .55), 1.0, .6), .9, 0), (cut(rt(rec(P + 'BrakeDrum1_Hammer_v3*'), .7), 1.0, .6), .7, .03), (cut(rec(M1 + 'glass_break2*'), 1.0, .4), .45, .02), (thump(120, 40, .4), .8, 0), (cut(rt(rec(P + 'BrakeDrum1_Hammer_v1*'), 1.1), .5, .3), .35, .30), (cut(rt(rec(P + 'BrakeDrum1_Hammer_v1*'), 1.3), .5, .3), .22, .46)))
add('jam', -20, mix((cut(rt(rec(P + 'Ratchet1-Fast*'), .7), .45, .1), .8, 0), (thump(130, 50, .3), .7, 0), (spit(.5, 1500, 7000, .15, .05), .4, .1)))
add('bash', -17, mix((cut(rt(rec(P + 'BrakeDrum1_Hammer_v3*'), .6), .7, .4), .7, 0), (thump(100, 36, .35, 24, .09), 1, 0)))
add('tock', -21, *many(lambda i: mix((cut(rec(P + 'LogDrumHi_MedM_v3_rr%d*' % (i + 1)), .25, .15), 1, 0), (cut(rt(rec(P + 'Claves1_Hit_v1_rr1*'), .6), .04), .3, 0)), 2))
add('hurt', -17, *many(lambda i: mix((thump(180, 60, .2, 30, .05), 1, 0), (spit(.14, 200, 2200, .03), .8, 0), (cut(rec(P + 'Tumba-HitN_v2_rr%d*' % (i + 1)), .2), .5, 0)), 2))
VL = 'Strings/Violin Section/'; CB = 'Strings/Cello Section/'
t = T(.9); add('down', -19, mix((np.sin(sw(420 * np.exp(-t * 2) + 40)) * env(t, .01, .3), .5, 0), (wet(.8, 60, 200, 1200), .8, .1), (cut(rec(P + 'BDrumNewhit_v4_rr1*'), .6, .3), .7, 0)))
HP = lambda n, k=1, l=1.4: cut(rt(rec('Strings/Harp/KSHarp_%s_*' % n), k), l, .5)
add('revive', -20, mix(*[(HP('G3' if i < 2 else 'D4', 2 ** (s / 12)), .7, i * .055) for i, s in enumerate((0, 7, 5, 12))], (wet(.4, 40, 400, 2600), .5, 0), (GL(1.12, .9), .25, .2)))
# ── 敵 ── のどの 声
F1 = [(420, 300, .25, 1), (1100, 800, .2, .6), (2500, 2100, .2, .25)]
add('snarl', -23, *many(lambda i: growl(.42 + .06 * i, 150 + 18 * i, 95, F1, 44, .5, .04, .16), 3))
add('bite', -18, *many(lambda i: mix((cut(rt(rec(P + 'Claves1_Hit_v3_rr%d*' % (i + 1)), .55), .06), .8, 0), (cut(rt(rec(P + 'LogDrumLo_MedM_v3_rr1*'), 1.2), .12), .5, 0), (spit(.09, 300, 2600, .02), .8, .01), (wet(.12, 14, 400, 1800), .5, .02)), 2))
add('rear', -16, mix((thump(260, 70, .16, 40, .04), .9, 0), (cut(rt(rec(P + 'LogDrumLo_MedM_v3_rr1*'), .55), .25, .15), .9, .01), (growl(1.0, 62, 110, [(260, 520, .3, 1), (700, 1200, .25, .7), (1900, 2600, .2, .2)], 30, .6, .3, .12), 1, .03))); add('dash', -16, mix((growl(1.1, 120, 58, [(500, 280, .3, 1), (1300, 700, .25, .6)], 36, .6, .03, .5), 1, 0), (spit(1, 80, 500, .3, .05), 1, 0)))
add('thud', -16, *many(lambda i: mix((thump(95, 34, .4, 26, .10), 1, 0), (cut(rec(P + 'BDrumNewhit_v5_rr%d*' % (i + 1)), .5, .3), .8, 0), (spit(.12, 100, 900, .03), .5, 0)), 2))
add('gurgle', -20, *many(lambda i: mix((nrm(bub(.6, 26, 130, 620, 1, .8, 1.6)), 1, 0), (growl(.5, 90, 120, [(380, 520, .3, 1)], 24, .4, .1, .2), .45, .02)), 2))
add('spit', -19, *many(lambda i: mix((spit(.12, 500, 4200, .025, .02), .8, 0), (thump(230, 90, .14), .7, .02), (wet(.24, 24, 260, 1300), .7, .03)), 2)); add('tar', -18, mix((spit(.24, 90, 900, .05), 1, 0), (thump(110, 44, .25), .9, 0), (wet(.4, 40, 150, 700), .9, .02)))
add('horde', -21, mix((growl(.9, 130, 170, F1, 40, .6, .2, .3), .7, 0), (growl(.8, 170, 140, F1, 47, .6, .2, .3), .6, .12), (growl(.8, 210, 180, F1, 52, .6, .2, .3), .5, .22)))
add('roar', -12, mix((growl(2.1, 66, 46, [(320, 460, .3, 1), (780, 980, .25, .8), (2100, 1700, .25, .35)], 27, .7, .22, .7), 1, 0), (growl(2.0, 41, 33, [(150, 210, .4, 1)], 19, .3, .2, .7), .8, 0), (cut(rt(rec('Brass/Tuba/sus/*'), .5), 2.0, .8), .35, .05)))
add('dig', -18, mix((lp(nz(int(1.1 * SR)), 240) * (1 + .7 * np.sign(np.sin(2 * np.pi * 7 * T(1.1)))) * 3, 1, 0), (cut(rt(rec(P + 'Ratchet1-Slow*'), .45), 1.0, .3), .5, 0), (thump(70, 45, 1.0, 3, .5), .6, 0)))
add('flop', -16, mix(*[(mix((spit(.12, 200, 2200, .025), 1, 0), (thump(150, 60, .12), .7, 0), (wet(.14, 18, 300, 1500), .6, .01)), g, d) for g, d in ((1, 0), (.6, .19), (.7, .37))]))
add('steal', -20, mix((growl(.34, 420, 700, [(900, 1500, .3, 1), (2200, 2900, .2, .5)], 60, .3, .02, .1), .8, 0), (wet(.4, 30, 500, 2400), .6, .06)))
# ── 爆発・重い物・雷 ──
add('boom', -11, *many(lambda i: mix((thump(120, 28, 1.2, 14, .26), 1, 0), (ds(spit(1.1, 60, 2600, .20), 1.6), .9, 0), (cut(rec(P + 'BDrumNewhit_v7_rr%d*' % (i + 1)), 1.2, .6), .8, 0), (cut(rt(rec(P + 'gongHit_f.wav'), .7), 1.4, .9), .2, .01), (wet(.8, 60, 240, 1600), .3, .15)), 2))
add('slam', -11, mix((thump(80, 24, 1.3, 14, .30), 1, 0), (cut(rt(rec(P + 'BDrumNewhit_v7_rr1*'), .8), 1.3, .7), .9, 0), (cut(rt(rec(P + 'Anvil_Hit1_v3*'), .4), 1.4, .9), .45, 0), (cut(rt(rec(P + 'gongHit_mf*'), .6), 1.6, 1.0), .35, 0), (spit(.4, 100, 1800, .08), .7, 0)))
t = T(3.2); r = lp(nz(len(t)), 7); r = nrm(np.abs(r)); add('bolt', -10, mix((hp(nz(int(.12 * SR)), 1800) * np.exp(-T(.12) * 30), .9, 0), (ds(bp(nz(int(.5 * SR)), 300, 6000) * np.exp(-T(.5) * 9) * (.5 + R.random(int(.5 * SR))), 2), .8, .01), (lp(nz(len(t)), 260) * (.3 + r) * np.exp(-t * 1.3) * 9, .8, .04), (thump(60, 26, 1.2, 8, .4), .8, .02)))
t = T(2.0); fz = np.cumsum(np.r_[0, .24 * .88 ** np.arange(12)]); add('fuse', -19, mix(*[(cut(rt(rec(P + 'Claves1_Hit_v2_rr1*'), .8 + .05 * i), .05), .8, float(d)) for i, d in enumerate(fz) if d < 1.9], (hp(nz(int(1.9 * SR)), 3000) * np.linspace(.1, .4, int(1.9 * SR)) * (.4 + R.random(int(1.9 * SR))), .35, 0)))
# ── 船と 合図 ── 汽笛は 本物の チューバと トロンボーン
def brass(l, ps): return mix(*[(cut(rt(rec('Brass/Tuba/sus/*'), k), l, .25), g, 0) for k, g in ps])
def tone_of(p):  # 録音の 高さを はかる
    x = rec(p)[4000:40000]; F = np.abs(np.fft.rfft(x * np.hanning(len(x)), 1 << 18)); q = np.fft.rfftfreq(1 << 18, 1 / SR); H = [sum(np.log(1e-4 + F[(q > v * k * .985) & (q < v * k * 1.015)].max()) for k in (1, 2, 3, 4, 5)) for v in 440 * 2 ** ((np.arange(20, 84) - 69) / 12)]; return 440 * 2 ** ((int(np.argmax(H)) + 20 - 69) / 12)
hb = tone_of('Brass/Tuba/sus/*'); t = T(2.7); hz = lambda f: cut(rt(rec('Brass/Tuba/sus/*'), f / hb), 2.7, .4)
hs = sum(nrm(ds(np.sin(sw(f + 0 * t)) + .6 * np.sin(sw(2 * f + 0 * t)) + .4 * np.sin(sw(3 * f + 0 * t)), 2.5)) * g for f, g in ((110, .5), (110.6, .4), (164.8, .45), (220.5, .25))); hs = lp(hs, 1500) * np.minimum(1, t / .10) * np.minimum(1, (2.7 - t) / .5)
add('horn', -16, mix((nrm(hs), 1, 0), (hz(110), .7, 0), (hz(165), .5, .01), (bp(nz(len(t)), 300, 2200) * np.minimum(1, t / .05) * np.minimum(1, (2.7 - t) / .4) * .12, 1, 0)))
add('bell', -16, mix(*[(cut(rt(rec(P + 'BrakeDrum1_Hammer_v3*'), .92), 1.4, 1.1), .7, d) for d in (0, .32, .64)], *[(sum(np.sin(2 * np.pi * f * T(1.6)) * np.exp(-T(1.6) * k) * g for f, k, g in ((523, 2.2, 1), (1046 * 1.01, 3, .6), (1258, 3.6, .5), (1569, 4.5, .4), (2100, 6, .3), (2790, 9, .2))) * np.minimum(1, T(1.6) * 2000), .5, d) for d in (0, .32, .64)]))
add('tick', -25, cut(rt(rec(P + 'Claves1_Hit_v2_rr1*'), 1), .09)); add('tick1', -21, mix((cut(rec(P + 'Claves1_Hit_v3_rr1*'), .09), .8, 0), (GL(1, .3), .35, 0)))
# ── 灯り玉・ほうび ── 木きん・鉄きん・ハープ（音の高さは 遊ぶ側で かえる。もとは C）
add('pick', -23, mix((cut(rt(rec('Percussion/Marimba/*C4*'), 2), .4, .3), .8, 0), (GL(1.5, .5), .35, .045), (bub(.02, 2, 700, 900, up=2), .4, 0)))
add('egg', -30, mix((cut(rt(rec('Percussion/Marimba/*C4*'), 2.4), .2, .15), .8, 0), (wet(.05, 3, 700, 1500), .4, 0)))
add('deliver', -19, mix((cut(rec('Percussion/Marimba/*C4*'), .9, .6), .9, 0), (GL(1, 1.3), .55, .008), (HP('C5', .5, 1.2), .5, 0), (thump(130, 65, .16), .4, 0), (spit(.3, 1500, 7000, .08, .02), .12, .02)))
add('quota', -16, mix(*[(mix((GL(k, 1.8), .55, 0), (HP('C5', k, 1.8), .6, 0), (cut(rec('Percussion/Marimba/*C4*') if k == 1 else rt(rec('Percussion/Marimba/*C4*'), k), .9, .5), .5, 0)), .8, i * .085) for i, k in enumerate((1, 1.26, 1.498, 2, 2.52))], (cut(rec(P + 'BellTree_Stroke1*'), 2.0, 1.2), .16, .25)))
add('spok', -21, mix(*[(GL(k, 1.0), .6, i * .06) for i, k in enumerate((1.5, 2, 2.52, 3))])); add('dome', -19, mix(*[(HP('C5', k, 2.2), .6, i * .08) for i, k in enumerate((.5, .749, 1, 1.26))], (cut(rec(P + 'susCymb1-bow-1*'), 2.2, 1), .12, 0)))
add('sp', -14, mix((cut(rec(P + 'timp-snare_f*') if glob.glob(VS + '/Percussion/timp-snare_f*') else rec(P + 'BDrumNewhit_v7_rr1*'), .7, .4), .9, 0), (cut(rec(P + 'cymbal-crash1_ff_rr1*'), 1.6, 1.2), .45, 0), (hz(147)[:int(.6 * SR)] * np.linspace(1, 0, int(.6 * SR)), .8, 0), (hz(220)[:int(.6 * SR)] * np.linspace(1, 0, int(.6 * SR)), .6, 0), (wet(.7, 80, 250, 2400), .5, .05), (GL(1.12, 1), .3, .2), (GL(1.68, 1), .3, .26)))
add('ray', -18, *many(lambda i: mix((spit(.26, 500, 6000, .06), .9, 0), (thump(520, 110, .24, 18, .07), .8, 0), (wet(.24, 36, 400, 2300), .6, .02)), 2))
add('fail', -19, mix(*[(cut(rt(rec('Brass/Tuba/sus/*'), f / hb), l, .3), .8, d) for f, l, d in ((147, .5, 0), (131, .5, .34), (117, .5, .68), (110, 1.6, 1.02))]))
# ── 体 ──
add('jump', -27, *many(lambda i: mix((spit(.14, 500, 2600, .03, .03), .5, 0), (thump(170, 260, .10, 20, .03), .5, 0), (spit(.05, 200, 1200, .012), .6, 0)), 2)); add('land', -23, *many(lambda i: mix((thump(120, 60, .14), .8, 0), (cut(rt(rec(P + 'LogDrumLo_MedM_v1_rr%d*' % (i + 1)), .6), .16), .5, 0), (spit(.08, 200, 1800, .018), .6, 0)), 2))
add('step', -33, *many(lambda i: mix((thump(130 + 14 * i, 75, .06), .7, 0), (spit(.05, 300, 2400, .010), .6, 0), (cut(rt(rec(P + 'BrakeDrum1_Hammer_v1*'), .5 + .04 * i), .09, .07), .10, 0)), 4)); add('stepw', -30, *many(lambda i: mix((spit(.07, 300, 2200, .015), .8, 0), (wet(.10, 10, 500, 2200), .8, .01)), 4))
add('ui', -30, mix((cut(rt(rec(P + 'Claves1_Hit_v1_rr1*'), .75), .05), .8, 0), (cut(rt(rec('Percussion/Marimba/*C4*'), 2), .1, .08), .5, 0))); add('ok', -24, mix((cut(rt(rec('Percussion/Marimba/*C4*'), 1.5), .4, .3), .8, 0), (cut(rt(rec('Percussion/Marimba/*C4*'), 2), .5, .35), .8, .06), (GL(1, .6), .2, .06))); add('no', -26, mix((cut(rec(P + 'LogDrumLo_MedM_v2_rr1*'), .15), .8, 0), (cut(rt(rec(P + 'LogDrumLo_MedM_v2_rr2*'), .84), .2), .8, .09)))
# カモメ：のどの 高い声（倍音つき・上がって 下がる）
def gull(i):
    y = [];
    for k in range((3, 5, 2)[i]): l = .20 + .16 * (k == 0) - .012 * k; t = T(l); u = t / l; f = (880 + 60 * i) * (1 + .55 * np.sin(np.pi * u ** .6)) * (1 + .012 * np.sin(2 * np.pi * 38 * t)); p = sw(f); s = sum(np.sin(p * h) * g for h, g in ((1, .5), (2, 1), (3, .8), (4, .45), (5, .25), (6, .12))) + .25 * bp(nz(len(t)), 1500, 5000); y.append((nrm(s) * np.sin(np.pi * u ** .7) ** .8, .9 - .1 * k, sum([.40] * min(k, 1) + [.27] * max(0, k - 1))))
    return mix(*y)
add('gull', -30, *many(gull, 3))
# 桟橋の きしみ
add('creak', -30, cut(rt(rec(P + 'bassdrum_rub1*'), .7), 1.6, .6), cut(rt(rec(P + 'bassdrum_rub3*'), .6), 1.6, .6), cut(rt(rec(M1 + 'chain_grind*'), .6), 1.8, .8))
# 海（くり返し 14秒・左右ちがう）：よせる波・ひく あわ・杭を なめる水
def sea():
    n = 14 * SR; q = np.fft.rfftfreq(n, 1 / SR); per = lambda f: np.fft.irfft(f(q) * np.exp(2j * np.pi * R.random(len(q))), n); t = np.arange(n) / SR; o = []
    for c in range(2):
        w = lambda k, ph, s: np.clip(np.sin(2 * np.pi * k * t / 14 + ph + c * .5), 0, 1) ** s; a = nrm(per(lambda f: (f > 40) / (1 + (f / 160) ** 1.3))); b = nrm(per(lambda f: np.exp(-((np.log2(np.maximum(f, 1) / 900)) / 1.1) ** 2))); h = nrm(per(lambda f: np.exp(-((np.log2(np.maximum(f, 1) / 4200)) / .9) ** 2)))
        y = a * (.55 + .5 * w(2, 0, 1.4)) + b * (.08 + .42 * w(2, -.5, 2) + .25 * w(3, 1.3, 2)) + h * (.02 + .18 * w(2, -1.1, 2.4)); z = np.zeros(n + 2 * SR); B = nrm(bub(13.8, 420, 260, 1500, .5, .35)); z[:len(B)] += B; z[:2 * SR] += z[n:]; o.append(y + .30 * z[:n] * (.4 + .6 * w(3, .6 + c, 1)))
    return np.stack(o, 1)
S_ = sea()
# ── 大物の 声（種類ごとに ちがう。見えなくても 何が どちらに いるか 分かるように）。敵の番号＝sim.js の KIND
gr = lambda *q, **k: growl(*q, **k)
add('v1', -19, *many(lambda i: gr(.95, 60 + 6 * i, 78, [(300, 560, .3, 1), (800, 1300, .25, .7), (2000, 2500, .2, .2)], 25, .5, .14, .35), 2))
add('v2', -20, *many(lambda i: mix(*[(gr(.17, 128 - 8 * j + 6 * i, 104 - 8 * j, [(360, 300, .25, 1), (900, 760, .2, .5)], 40, .3, .02, .06), .8, .02 + .19 * j) for j in range(3)], (cut(rt(rec(P + 'LogDrumLo_MedM_v3_rr1*'), .7), .3, .2), .7, .56)), 2))
def fl(i): l = .8; t = T(l); return mix((bp(nz(len(t)), 500, 2600) * (np.sin(2 * np.pi * (21 + 2 * i) * t) > .1) * env(t, .1, .4), .6, 0), (gr(l, 300 + 30 * i, 430, [(900, 1500, .25, 1), (2400, 3000, .2, .5)], 58, .25, .1, .25), .9, 0))
add('v3', -21, *many(fl, 2))
add('v4', -19, *many(lambda i: mix((cut(rt(rec(P + 'BrakeDrum1_Hammer_v2*'), .5), .5, .35), .9, 0), (cut(rt(rec(P + 'BrakeDrum1_Hammer_v3*'), .47), .6, .4), 1, .24), (gr(.5, 96, 74 + 5 * i, F1, 34, .4, .05, .2), .7, .3)), 2))
def ka(i): t = T(1.1); return mix((lp(nz(len(t)), 260) * (1 + .7 * np.sin(2 * np.pi * (9 + i) * t)) * env(t, .15, .5) * 3, 1, 0), (bp(nz(len(t)), 2600, 8000) * env(t, .5, .25), .35, 0), (gr(.8, 72, 60, [(240, 200, .3, 1)], 21, .3, .1, .3), .7, .05))
add('v7', -19, *many(ka, 2))
add('v8', -21, *many(lambda i: mix((gr(.32, 240, 330 + 20 * i, [(700, 1100, .25, 1), (1900, 2400, .2, .4)], 48, .2, .04, .08), .8, 0), (gr(.4, 330, 270, [(1000, 640, .25, 1), (2300, 1700, .2, .4)], 48, .2, .02, .2), .8, .3), (cut(rt(rec(P + 'Cowbell1_Hit_v2_rr%d*' % (i + 1)), 1.3), .4, .3), .5, .1), (cut(rt(rec(P + 'Cowbell1_Hit_v2_rr1*'), 1.3), .4, .3), .5, .42)), 2))
add('v9', -23, mix(*[(GL(k, .7), .7, j * .07) for j, k in enumerate((2, 2.52, 3, 4, 3, 4))], (wet(.4, 18, 700, 2600), .4, .1)))
def mo_(i): t = T(1.1); return mix((lp(nz(len(t)), 170) * (1 + .8 * np.sin(2 * np.pi * (6 + i) * t)) * env(t, .3, .5) * 4, 1, 0), (nrm(bub(1.0, 26, 90, 380, .9, .6, 1.4)), .9, .05), (thump(62, 40, .9, 4, .4), .7, 0))
add('v11', -19, *many(mo_, 2))
def fu_(i): t = T(1.0); return mix((lp(nz(len(t)), 420) * (.4 + .6 * np.minimum(1, t / .7)) * env(t, .35, .25) * 3, .8, 0), (np.sin(sw(70 + (60 + 15 * i) * t)) * env(t, .3, .3) * (1 + .7 * np.sin(2 * np.pi * 23 * t)), .8, 0), (nrm(bub(.7, 12, 160, 420, .9, .6, 1.6)), .5, .2))
add('v14', -19, *many(fu_, 2))
# オビナガ：長い うなり＋ 帯がねの ならぶ音／カマドの ふた：鉄の ふたが はね上がり、蒸気が ぬける
add('v17', -19, *many(lambda i: mix((gr(1.15, 150 + 12 * i, 84, [(420, 760, .3, 1), (1100, 700, .25, .7), (2300, 2700, .2, .25)], 31, .4, .12, .4), 1, 0), *[(cut(rt(rec(P + 'BrakeDrum1_Hammer_v2*'), 1.15 + .05 * j), .09, .06), .22, .10 + .085 * j) for j in range(8)]), 2))
# 潮の穴：地の底で 泡だつ／吹き上がる
add('vnt', -23, mix((nrm(bub(1.05, 40, 90, 520, .9, .6, 1.5)), 1, 0), (growl(1.0, 46, 74, [(180, 300, .4, 1)], 14, .5, .5, .1), .5, 0)))
add('spout', -16, mix((spit(1.25, 260, 3400, .42, .05), 1, 0), (spit(1.0, 1800, 9000, .30, .04), .45, .03), (thump(130, 40, .4, 30, .12), 1, 0), (wet(.9, 60, 300, 2400), .7, .15)))
add('futa', -17, mix((cut(rt(rec(P + 'BrakeDrum1_Hammer_v3*'), .62), .45, .3), 1, 0), (cut(rt(rec(P + 'BrakeDrum1_Hammer_v2*'), .8), .3, .2), .7, .17), (spit(1.0, 900, 6500, .35, .06), .8, .06), (thump(120, 50, .3, 20, .1), .8, 0)))
def kn_(i): return mix(*[(cut(rt(rec(P + 'LogDrumLo_MedM_v3_rr1*'), 1.5 + .25 * (j % 2)), .12, .08), .8, .02 + .085 * j) for j in range(4 + i)], (nrm(bub(.8, 30, 500, 1500, .7, .5)), .45, .1), (gr(.6, 58, 46, [(260, 180, .3, 1)], 19, .4, .1, .25), .7, .36))
add('v15', -19, *many(kn_, 2))
# かわした・重い一撃・胸の音
add('near', -19, mix((spit(.28, 500, 5200, .07, .07), .8, 0), (GL(1.5, .5), .7, .07), (GL(2, .8), .8, .13), (wet(.2, 14, 700, 2600), .5, .06)))
add('hurtb', -14, *many(lambda i: mix((thump(130, 34, .5, 20, .13), 1, 0), (cut(rec(P + 'BDrumNewhit_v7_rr%d*' % (i + 1)), .6, .4), .8, 0), (spit(.22, 150, 1500, .05), .9, 0), (wet(.35, 40, 180, 1000), .8, .02)), 2))
add('heart', -26, mix((thump(78, 46, .16, 24, .05), 1, 0), (thump(70, 42, .18, 24, .055), .75, .19)))
# 足音：板・鉄・雪
add('stepp', -31, *many(lambda i: mix((cut(rt(rec(P + 'LogDrumLo_MedM_v1_rr%d*' % (i % 2 + 1)), .62 + .05 * i), .12, .09), .9, 0), (thump(115 + 9 * i, 66, .07), .7, 0), (spit(.05, 300, 1800, .010), .4, 0)), 4))
add('stepk', -32, *many(lambda i: mix((cut(rt(rec(P + 'BrakeDrum1_Hammer_v1*'), .40 + .04 * i), .16, .13), .55, 0), (thump(150 + 12 * i, 80, .06), .7, 0), (spit(.04, 900, 4200, .007), .35, 0)), 4))
def yu(i): t = T(.15); return bp(nz(len(t)), 700, 4600) * (np.abs(lp(nz(len(t)), 90)) * 9) * env(t, .03, .045)
add('steps', -32, *many(yu, 4))
# 灯り玉を 入れる：手をはなす「ぽいっ」→ 炉の 鉄に あたる「ガコッ」＋火が うける「ボッ」＋音階の すずしい音（deliver は 上の 音階の しくみで 高くなる）
add('put', -22, mix((spit(.16, 400, 2600, .035, .03), .7, 0), (bub(.02, 1, 420, 440, up=2.4), 1, .01), (wet(.10, 8, 600, 2200), .5, .02)))
add('deliver', -15, mix((cut(rt(rec(P + 'BrakeDrum1_Hammer_v3*'), .62), .5, .35), .55, 0), (cut(rec(P + 'LogDrumLo_MedM_v3_rr2*'), .3, .2), .6, 0), (thump(150, 52, .25, 26, .08), .9, 0), (wet(.12, 12, 400, 1600), .5, .01), (spit(.55, 140, 1500, .16, .05), .55, .04), (cut(rec('Percussion/Marimba/*C4*'), .9, .6), .9, .06), (GL(1, 1.4), .8, .07), (HP('C5', .5, 1.2), .5, .07)))
# 回を のりきった（ノルマの 音より 大きい 決め）：金管 変ロ→ハ→ニ長調 ＋ ティンパニ・シンバル
def clr():
    import music as mu; M = mu.Mix(330, 3)
    for b, c, d in ((0, (46, 53, 58, 62, 65), 1.4), (1.5, (48, 55, 60, 64, 67), 1.4), (3, (50, 57, 62, 66, 69), 7)):
        M.n('us', c[0] - 12, b, d, .42, .95, .5); [M.n(i, q, b, d, g, .95, .5) for q in c[1:4] for i, g in (('ho', .30), ('tb', .22))]; [M.n('vl', q + 12, b, d, .20, .9, .5) for q in c[2:]]; M.n('tm', 46 if b == 0 else 48 if b < 3 else 50, b, 1.5, .5, .95, .4)
    M.h('BDrumNewhit_v7_rr1*', 3, .7, 0, .4); M.h('cymbal-crash1_ff_rr1*', 3, .30, .2, .5); [M.n('gl', q, 3 + k * .5, 4, .16, .7, .5) for k, q in enumerate((74, 78, 81, 86))]
    x = (M.L + M.S * .25).mean(1)[:int(2.6 * SR)]; x[-int(.9 * SR):] *= np.linspace(1, 0, int(.9 * SR)) ** 1.4; return x
add('clear', -15, clr())
O = sys.argv[1]; os.makedirs(O, exist_ok=True); p = int(.3 * SR); y = S_ / np.sqrt((S_ ** 2).mean()) * .10; open(O + '/sea.mp3', 'wb').write(mp3(np.concatenate([y[-p:], y, y[:p]]).ravel(), '96k', 2))
buf = b''; J = {}
for k, (db, v) in D.items():
    L = []
    for x in v:
        x = hp(np.asarray(x, float), 24); x = nrm(x); g = 10 ** ((db - loud(x)) / 20)
        if g > .97: x = ds(x, 1 + (g - .97) * 1.6); g = min(10 ** ((db - loud(x)) / 20), .97)
        m = int(.004 * SR); x[-m:] *= np.linspace(1, 0, m); b = mp3(x * g, '80k'); L.append([len(buf), len(b)]); buf += b
    J[k] = L; print(f'{k:8s} {len(v)}形 {len(v[0])/SR:.2f}秒 ねらい{db} できた{loud(x*g):.1f} 山{np.abs(x*g).max():.2f}')
open(O + '/fx.bin', 'wb').write(buf); json.dump(J, open(O + '/fx.json', 'w'), separators=(',', ':')); print(len(buf))
