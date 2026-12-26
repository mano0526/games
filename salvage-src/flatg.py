# 干潟の 形（stage.py の中で 読みこまれる）：波の あとの ある 砂、海草、打ち上げられた 舟、杭と 綱
FXx, ZF = LA.FX, LA.ZF; RK = [b for b in LA.B if b.get('rock')]
def sandh(x, z):
    p = np.array([[x, 0, z]]); h = noise3(p, .22, 31)[0] * .07 + noise3(p, .8, 32)[0] * .022
    q = math.sin((z * .9 + x * .22 + noise3(p, .5, 33)[0] * 2.2) * 9.5) * .010 * (0.5 + .5 * noise3(p, .16, 34)[0]); d = max(0, abs(x - FXx) - 15, ZF - z, z - ZF - 12)
    for b in RK: e = math.hypot(x - b['c'][0], z - b['c'][1]) - b['r']; h -= .10 * math.exp(-max(0, e) ** 2 / .16); h += .07 * math.exp(-(e - .75) ** 2 / .10)
    return (h + q) * (1 - .4 * min(1, d))
def sandy(x, z): dx = max(0, abs(x - FXx) - 15); dz = max(0, z - ZF - 12); return LA.FY - .012 + sandh(x, z) * .8 - (lambda d: .5 * d * d / (d + .24) - min(1, d) * .11 * noise3(np.array([[x, 0, z]]), .55, 35)[0])(math.hypot(dx, dz))
st = .17
def sandp(n, x0, x1, z0, z1, kind='top'):
    P.cur = (n, 'top', 0); P.grid(int((x1 - x0) / st), int((z1 - z0) / st), lambda u, v: (lambda x, z: (x, sandy(x, z), z))(x0 + (x1 - x0) * u, z1 + (z0 - z1) * v), 'sand', (1, 1, 1), uvs=((x1 - x0) / 2.3, (z1 - z0) / 2.3))
sandp('F1', FXx - 15, FXx + 15, ZF, ZF + 12); sandp('F2', FXx - 18, FXx - 15, ZF, ZF + 12); sandp('F3', FXx + 15, FXx + 18, ZF, ZF + 12); sandp('F4', FXx - 18, FXx + 18, ZF + 12, ZF + 15)
# 海草：ぬれた 帯が 砂に はりつく
def kelp(x, z, n, L=1.1):
    a0 = r(0, 6.28)
    for k in range(n):
        a = a0 + rng.normal() * .7; w = r(.035, .075); l = L * r(.5, 1.2); c = r(-.8, .8); px, pz = x + rng.normal() * .15, z + rng.normal() * .15; t = tint(.3)
        def f(u, v): b = a + c * v; X = px + math.sin(b) * l * v + math.cos(b) * (u - .5) * w * (1 - v ** 3); Z = pz + math.cos(b) * l * v - math.sin(b) * (u - .5) * w * (1 - v ** 3); return (X, sandy(X, Z) + .012 + .02 * math.sin(v * 9 + k) * v + k * .003, Z)
        D.grid(2, 9, lambda u, v: f(1 - u, v) , 'float', (.13 * t[0], .15 * t[1], .045), uvs=(.1, .6))
for _ in range(34):
    x, z = FXx + r(-15, 15), ZF + r(.6, 13); kelp(x, z, rng.integers(3, 9), r(.6, 1.3))
for b in RK:
    for _ in range(3): a = r(0, 6.28); kelp(b['c'][0] + math.cos(a) * (b['r'] + .3), b['c'][1] + math.sin(a) * (b['r'] + .3), 5, .9)
for _ in range(240):  # 貝がら・小石
    x, z = FXx + r(-16, 16), ZF + r(.3, 13.5); s = r(.014, .045); y = sandy(x, z); c = [(1.5, 1.45, 1.35), (.5, .48, .46), (.9, .7, .55)][rng.integers(3)]; D.lathe([(0, s * .5), (s * .7, s * .34), (s, 0)], 'fconc', c, n=7, scale=.4, T=(x, y, z), R=rotX(r(-.4, .4)))
# 舟：あばら骨の 見えた 木の 舟が 砂に うもれている
W_ = LA.BY['FW'] if hasattr(LA, 'BY') else BY['FW']; Rw = rotY(math.radians(W_['yaw'])); Tw = np.array([W_['c'][0], LA.FY - .16, W_['c'][1]]); LW, WW, HW_ = 6.1, 2.05, 1.3; RL = Rw @ rotX(.15) @ rotZ(.03)
def hullp(t, v, s): f = max(.02, 1 - abs(t) ** 2.6); sh = HW_ * (.80 + .34 * abs(t) ** 2.4); return np.array([t * LW / 2 * (1 + .03 * v * (1 if t > 0 else -.3)), v * sh, s * WW / 2 * f * (1 - max(0, 1 - v) ** 2.6)])
NP = 7
for s in (-1, 1):
    for k in range(NP):  # 外板：板が ところどころ ない
        t0, t1 = -1, 1
        if s > 0 and k in (3, 5): t1 = r(-.1, .35)
        if s < 0 and k == 5: t0 = r(-.3, .1)
        if s > 0 and k == 6: t0 = r(-.4, -.1)
        v0, v1 = k / NP, (k + 1.12) / NP; tt = tint(.22, .62); N_ = 26
        for ins in (0, 1):
            def g(u, w): t = t0 + (t1 - t0) * u; q = hullp(t, v0 + (min(1.02, v1) - v0) * w, s); q[2] += s * ((.028 - w * .02) if not ins else -.012); return q
            D.grid(N_, 1, (lambda u, w: g(u, w)) if (s > 0) != bool(ins) else (lambda u, w: g(1 - u, w)), 'plank', (tt[0], tt[1] * .97, tt[2] * .9), uvs=(LW * (t1 - t0) / 2 / 1.7, .14), R=RL, T=Tw)
for t in np.linspace(-.86, .86, 13):  # あばら
    for s in (-1, 1): D.tube([hullp(t, v, s) - np.array([0, 0, s * .06]) for v in np.linspace(.02, 1.05 + r(-.12, .1), 9)], .042, 'plank', tint(.2, .5), n=6, scale=1, R=RL, T=Tw)
D.beam(tuple(RL @ np.array([-LW / 2, .02, 0]) + Tw), tuple(RL @ np.array([LW / 2, .02, 0]) + Tw), .13, .15, 'plank', tint(.1, .5))
for sg in (-1, 1): D.tube([np.array([sg * LW / 2 * (1 - .0), 0, 0]), np.array([sg * (LW / 2 + .07), .8, 0]), np.array([sg * (LW / 2 + .2), 1.5, 0])], .07, 'plank', tint(.1, .5), n=8, R=RL, T=Tw)
for t in (-.35, .15): q = [hullp(t, .72, s) for s in (-1, 1)]; D.box(tuple((q[0] + q[1]) / 2), (.26, .04, abs(q[1][2] - q[0][2])), 'plank', tint(.2, .6), b=.008, scale=1.7, R=RL, T=Tw)
# 中に たまった 砂
D.grid(18, 6, lambda u, v: tuple(RL @ (lambda t: np.array([t * LW / 2, .30 + .05 * math.sin(t * 7), (.5 - v) * 2 * hullp(t, .24, 1)[2]]))((u - .5) * 1.8) + Tw), 'sand', (1, 1, 1), uvs=(2.4, .7))
# 杭と 綱
for i, (x, z) in enumerate(LA.STAKE):
    lean = rotX(r(-.05, .05)) @ rotZ(r(-.05, .05)); T_ = (x, LA.FY - .3, z); D.lathe([(.15, 0), (.145, 1.2), (.13, 2.5), (.11, 2.62), (0, 2.63)], 'plank', tint(.1, .5), n=12, scale=1.2, R=lean, T=T_)
    for k in range(4): D.tube([(math.cos(a) * .15, 1.9 + k * .035, math.sin(a) * .15) for a in np.linspace(0, 6.283, 13)], .017, 'rope', tint(.1), n=5, R=lean, T=T_)
    for _ in range(26): a = r(0, 6.283); barn((x + math.cos(a) * .15, LA.FY + r(.05, 1.4), z + math.sin(a) * .15), np.array([math.cos(a), 0, math.sin(a)]), r(.012, .034))
