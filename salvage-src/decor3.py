# 3つ目の場所だけの かざり（stage.py の中で 動く）：雪の 魚市場
WH = (.86, .87, .86); RD = (.62, .15, .08); BL = (.12, .26, .42); GR = (.42, .47, .47)
def bx(G, p, s, m='paint', c=WH, R=np.eye(3), b=.012, sc=2): G.box((0, 0, 0), s, m, tuple(np.array(c) * r(.94, 1.06)), R=R, T=np.array(p, float), b=b, scale=sc)
# 市場の屋根：柱6本、三角の はり、波板（まん中は あいていて 空が見える）
Y0, YR = 3.4, 8.3
for x in (-14.4, 0, 14.4):
    for z in (-10.4, .4):
        D.beam((x, Y0, z), (x, YR, z), .3, .3, 'beam', tint(.1), kind='I'); D.box((x, Y0 + .03, z), (.62, .06, .62), 'beam', b=.01); s = 1 if z < -5 else -1; D.beam((x, YR - 1.3, z), (x, YR - .1, z + s * 1.3), .13, .13, 'beam', tint(.1), kind='L')
        bx(D, (x, Y0 + .75, z), (.37, .5, .37), 'paint', (.85, .62, .08), b=.02)
        for q in (-1, 1):
            for w in (-1, 1): rivet(D, (x + q * .24, Y0 + .06, z + w * .24), s=.03)
    a, c = np.array([x, YR, -11.4]), np.array([x, YR, 1.4]); D.beam(a, c, .2, .24, 'beam', tint(.1), kind='I'); n = 10
    tp = lambda q: np.array([x, YR + .35 + 1.55 * (1 - abs(q * 2 - 1)), -11.4 + 12.8 * q])
    for i in range(n):
        u, w = i / n, (i + 1) / n; D.beam(tp(u), tp(w), .13, .13, 'beam', tint(.1), kind='L'); lo = a + (c - a) * u; D.beam(lo, tp(u), .08, .08, 'beam', tint(.1), kind='L'); D.beam(lo, tp(w), .08, .08, 'beam', tint(.1), kind='L')
for z, y in ((-11.2, YR + .38), (-8.4, YR + 1.05), (-5, YR + 1.88), (-1.6, YR + 1.05), (1.2, YR + .38)): D.beam((-15, y, z), (15, y, z), .1, .16, 'beam', tint(.1), kind='C' if 0 else 'I')
def sheet(x0, x1, q0, q1, c):  # 波板：しゃめんに そわせる
    zf = lambda q: -11.7 + 13.4 * q; yf = lambda q: YR + .55 + 1.62 * (1 - abs(q * 2 - 1)); n = int((x1 - x0) / .06); dn = r(0, 50)
    for up in (1, -1): D.grid(n, 5, lambda u, v: (lambda x, q: (x, yf(q) + .022 * math.sin(x * 2 * math.pi / .24) + .05 * noise3(np.array([[x + dn, q * 4, 0]]), .8, 3)[0] + up * .004, zf(q)))(x0 + (x1 - x0) * (u if up > 0 else 1 - u), q1 + (q0 - q1) * v), 'paint', c, uvs=((x1 - x0) / 2, 1.6), smooth=True)
for i, x in enumerate(np.arange(-15.2, 15, 1.9)):
    for q0, q1, k in ((0, .5, .10), (.5, 1, .30)):
        if rng.random() < k or (q0 == .5 and -6 < x + 1 < 6): continue
        sheet(x, x + 1.93, q0, q1, tuple(np.array([(.40, .47, .50), (.46, .50, .50), (.32, .42, .47), (.60, .34, .22)][rng.integers(4) if rng.random() < .5 else 0]) * r(.9, 1.1)))
# つり下げの 電灯：かさ＋玉
def lampS(x, y, z): D.tube([(x, y, z), (x, y - .9, z)], .012, 'cable', n=5); D.lathe([(.03, -.88), (.05, -.92), (.24, -1.06), (.25, -1.09), (.23, -1.075), (.04, -.95)], 'paint', (.16, .30, .28), n=20, T=(x, y, z)); D.lathe([(.01, -1.02), (.055, -1.06), (.06, -1.12), (.01, -1.17)], 'warm', (1, .8, .5), n=12, T=(x, y, z))
# 大きな 看板と のれん
for x in (-7.2, 7.2):
    bx(D, (x, YR - .35, 1.62), (6.4, 1.0, .08), 'plank', (1.1, .95, .8), b=.02, sc=1.6); [bx(D, (x + s * 3.25, YR - .35, 1.62), (.1, 1.14, .14), 'beam', (.6, .6, .6)) for s in (-1, 1)]; [bx(D, (x, YR - .35 + s * .53, 1.62), (6.6, .08, .14), 'beam', (.6, .6, .6)) for s in (-1, 1)]
    for k in range(4):  # 魚の 形の 切りぬき（文字の かわり）
        q = x - 2.3 + k * 1.55; c = (.90, .90, .84); V = [(q + .52 * math.cos(t), YR - .35 + .21 * math.sin(t) * (1 - .25 * math.cos(t)), 1.675) for t in np.linspace(0, 2 * math.pi, 21)[:-1]] + [(q, YR - .35, 1.675)]; D.add(np.array(V), [[20, i, (i + 1) % 20] for i in range(20)], 'paint', c, scale=1); D.add(np.array([(q - .44, YR - .35, 1.675), (q - .80, YR - .12, 1.675), (q - .80, YR - .58, 1.675)]), [[0, 1, 2]], 'paint', c, scale=1)
def cloth(x0, x1, y, z, h, c, sd):
    for up in (1, -1): D.grid(20, 8, lambda u, v: (lambda x, k: (x, y - h * k, z + .07 * k * math.sin(x * 5 + sd) + .05 * k * noise3(np.array([[x, k, sd]]), 1.4, 2)[0]))(x0 + (x1 - x0) * (u if up > 0 else 1 - u), 1 - v), 'float', c, uvs=(2, 1))
for i in range(7): x = -13.6 + i * 1.5; cloth(x, x + 1.42, 6.9, .62, r(.8, 1.0), BL if i % 3 else (.75, .76, .72), i)
D.tube([(-14.4, 6.9, .62), (-3, 6.9, .62)], .022, 'galv', n=7); D.tube([(-3, 6.9, .62), (-3, 8.3, .62)], .012, 'cable', n=5)
# 魚箱（はっぽうスチロール）と 氷と 魚
def fish(p, L, yaw, c=(.55, .62, .70)):
    R = rotY(yaw); V, F = [], []; n, k = 9, 8
    for i in range(n):
        u = i / (n - 1); w = .125 * math.sin(math.pi * min(1, u * 1.12) ** .75) + .008; h = w * 1.25
        for j in range(k): t = 2 * math.pi * j / k; V.append(np.array(p) + R @ np.array([(u - .5) * L * .8, .04 + h * L * .55 * math.sin(t), w * L * math.cos(t)]))
    for i in range(n - 1):
        for j in range(k): F.append([i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j])
    e = len(V); V += [np.array(p) + R @ np.array(q) for q in ((L * .36, .04, 0), (L * .52, .05, L * .13), (L * .52, .05, -L * .13))]; F += [[e, e + 1, e + 2], [e, e + 2, e + 1]]; D.add(np.array(V), F, 'galv', c, scale=.6, smooth=True)
def toro(x, y, z, yaw, full=1):
    R = rotY(yaw); q = lambda a, b, c: np.array([x, y, z]) + R @ np.array([a, b, c]); w, d, h = .78, .46, .24
    for s in (-1, 1): bx(D, q(s * (w / 2 - .02), h / 2, 0), (.04, h, d), 'fconc', (1.5, 1.52, 1.52), R, .008, 1); bx(D, q(0, h / 2, s * (d / 2 - .02)), (w - .08, h, .04), 'fconc', (1.5, 1.52, 1.52), R, .008, 1)
    bx(D, q(0, h * .3, 0), (w - .06, .06, d - .06), 'fconc', (1.45, 1.6, 1.7), R, .004, .5)
    if full:
        for i in range(12): bx(D, q(r(-.33, .33), h * .45 + r(0, .04), r(-.17, .17)), (r(.05, .11),) * 3, 'fconc', (1.4, 1.65, 1.8), R @ rotY(r(0, 3)) @ rotX(r(0, 3)), .006, .3)
        for i in range(int(r(3, 5.9))): fish(q(r(-.05, .05), h * .62, -.15 + i * .075), r(.5, .66), yaw + r(-.14, .14) + (math.pi if rng.random() < .3 else 0), [(.55, .62, .70), (.75, .30, .24), (.42, .50, .60)][rng.integers(3) if rng.random() < .35 else 0])
def stack(n, w=2, h=2, up=3):
    b = BY[n]; Rz = rotY(math.radians(b['yaw'])); W, L = b['s']
    for i in range(w):
        for j in range(h):
            k = up if rng.random() < .7 else up - 1
            for l in range(k): c = Rz @ np.array([(i - (w - 1) / 2) * .82, 0, (j - (h - 1) / 2) * .5]); toro(b['c'][0] + c[0] + r(-.02, .02), b['y'][0] + l * .25, b['c'][1] + c[2] + r(-.02, .02), math.radians(b['yaw']) + r(-.05, .05), l == k - 1)
stack('K1', 2, 2, 4); stack('K3', 2, 2, 4); stack('K7', 2, 2, 4)
for x, y, z, a in ((-14.5, 3.4, -6.8, 1.5), (-14.5, 3.4, -6, 1.62), (-14.5, 3.65, -6.4, 1.5), (14.4, 3.4, -9.2, 1.6), (3.2, 3.4, .5, .1), (4.1, 3.4, .52, -.05), (3.6, 3.65, .5, .04), (-3.2, 1.4, 1.5, .02), (-2.3, 1.4, 1.48, 0), (-1.4, 1.4, 1.5, .05), (-2.8, 1.65, 1.5, 0), (-16.4, 0, 17.6, 1.5), (16.4, 0, 13.4, 1.6), (16.4, 0, 14.3, 1.5), (-23.5, 1.4, -8, 1.57), (4.2, 1.4, 1.46, 0), (5.1, 1.4, 1.5, 0)): toro(x, y, z, a)
# 台ばかり
def scale_(x, y, z, a): R = rotY(a); T = np.array([x, y, z]); D.box((0, .09, 0), (.62, .1, .5), 'galv', R=R, T=T, b=.02); D.tube([T + R @ np.array([0, .1, -.3]), T + R @ np.array([0, 1.15, -.3])], .035, 'beam', n=10); D.lathe([(.01, -.05), (.21, -.05), (.22, 0), (.21, .05), (.01, .055)], 'paint', WH, n=24, R=R @ rotX(math.pi / 2), T=T + R @ np.array([0, 1.32, -.3]))
scale_(12.6, 3.4, -3.8, -1.2); scale_(-8.4, 1.4, 1.6, 0)
# 電線・裸電球・柱
P4 = [(-23.4, 1.4, 5.8), (23.4, 1.4, 3.2), (-16.4, 0, 20.2), (16.4, 0, 20.2)]
for x, y, z in P4: D.tube([(x, y - 1.2, z), (x, y + 5.6, z)], .075, 'beam', n=12, scale=1); D.box((x, y + 5.5, z), (1.1, .07, .07), 'beam', b=.01)
for a, c, g in (((-14.4, 8.2, .6), (-23.4, 6.9, 5.8), .7), ((14.4, 8.2, .6), (23.4, 6.9, 3.2), .7), ((-14.4, 8.2, .6), (-16.4, 5.5, 20.2), 1.5), ((14.4, 8.2, .6), (16.4, 5.5, 20.2), 1.5), ((-16.4, 5.5, 20.2), (16.4, 5.5, 20.2), 1.3), ((0, 8.2, .6), (-16.4, 5.5, 20.2), 1.5), ((0, 8.2, .6), (16.4, 5.5, 20.2), 1.5)):
    Q0 = cat(a, c, g, 44); rope(Q0, .016, 'cable')
    for i, q in enumerate(Q0[3:-2:4]):
        if i % 2: D.lathe([(.01, 0), (.03, -.01), (.03, -.07), (.045, -.10), (.05, -.15), (.01, -.19)], 'warm', n=8, T=q)
        else: cloth(q[0] - .16, q[0] + .16, q[1], q[2], .34, [(1, .35, .12), (.95, .85, .3), (.2, .55, .7), (.92, .92, .88)][(i // 2) % 4], i) if abs(a[0] - c[0]) > 12 else None
for x, z in ((-7.2, -7.6), (7.2, -7.6), (-7.2, -2), (7.2, -2), (-12, -5), (12, -5)): lampS(x, YR + .2, z)
# 係船・ロープ・網・管
for p in ((-16.4, 0, 14.8), (16.4, 0, 16), (-24, 0, 13.8), (24.4, 0, 11.6), (23.4, 1.4, -9.4), (-23.4, 1.4, 1.8), (-14.4, 0, -18.4)): bollard(*p)
rope(cat((-23.4, 1.65, 1.8), (-25.4, .8, 2.6), .2)); rope(cat((16.4, .25, 16), (17.8, .5, 16.4), .15))
for p in ((-10.6, 3.4, -10.2), (12.8, 3.4, -16.2), (22.8, 1.4, -.4), (7.6, 0, 13.2), (-6.6, 0, 20.2), (-23, 0, 8), (24, 0, 5), (-2, 0, -18)): coil(*p)
net([(-24.1, 2.45, -8.8), (-24.1, 2.45, .8), (-24.6, -.6, 1), (-24.5, -.8, -8.6)], .1, 40, 18, 3); net([(5, 4.4, -17.1), (14.4, 4.4, -17.1), (14.2, .4, -17.7), (5.2, .3, -17.6)], .14, 40, 22, 5); net([(24.1, 2.45, -9), (24.1, 2.45, -1), (24.6, .2, -.8), (24.6, .1, -8.8)], .1, 36, 16, 8)
pipe([(-15.13, 2.8, -10.6), (-15.13, 2.8, -9.2)], .1, t=(.6, .7, .8)); pipe([(5.8, 6.7, -9), (5.8, 7.6, -9), (5.8, 7.6, -11.2), (5.8, 3.6, -11.2)], .1, t=(.6, .7, .8)); pipe([(-6, 2.7, 1.13), (6, 2.7, 1.13)], .09, t=(.6, .7, .8))
# つらら：はりと 床の ふち
def ice(p, h): D.lathe([(.002, -h), (.012, -h * .6), (.026, -h * .15), (.03, 0)], 'fconc', (1.5, 1.9, 2.1), n=7, T=p)
for _ in range(110): ice((r(-15, 15), YR + .42, 1.62 if rng.random() < .5 else -11.6), r(.12, .5))
for b in LA.B:
    if b['kind'] == 'container':
        R0 = rotY(math.radians(b['yaw']))
        for _ in range(16): q = R0 @ np.array([r(-2.9, 2.9), 0, (1 if rng.random() < .5 else -1) * 1.23]); ice((b['c'][0] + q[0], b['y'][1] - .02, b['c'][1] + q[2]), r(.08, .3))
    if b['kind'] in ('upper', 'mid'):
        for _ in range(26): s = 1 if rng.random() < .5 else -1; x = b['c'][0] + r(-.49, .49) * b['s'][0]; z = b['c'][1] + s * (b['s'][1] / 2 + .06); (ptop(x, z + s * .3) < b['y'][1] - .5) and ice((x, b['y'][1] - .24, z), r(.1, .34))
# ---------- 遠くの景色：雪山、雪の 屋根の 漁村、つながれた 漁船、灯台
def ridge(R0, H, a0, a1, sd, c):
    N = 150; M = 12
    def f(u, v): a = a0 + (a1 - a0) * u; k = v; n = .55 + .45 * noise3(np.array([[a * 5, 0, sd]]), 1.0, sd, 4)[0]; e = min(1, 5 * u, 5 * (1 - u)); h = H * n * e; q = noise3(np.array([[a * 22, k * 2.5, sd]]), 1., sd + 1, 4)[0]; rr = R0 * (1 + .28 * k + .035 * q); return (rr * math.cos(a), -3 + (h + 3) * k ** .8 + q * H * .13 * k * (1.2 - k), rr * math.sin(a))
    F.grid(N, M, lambda u, v: f(1 - u, v), 'fconc', c, uvs=(40, 6))
ridge(185, 50, -2.95, -.15, 3, (.80, .88, 1.02)); ridge(140, 24, -2.75, -.9, 9, (.62, .70, .82)); ridge(190, 40, .5, 2.4, 14, (.84, .90, 1.02))
def house(x, z, yaw, L, W, H, col, rc=(.95, .97, 1)):
    R0 = rotY(yaw); T = np.array([x, 1, z]); F.box((0, H / 2 - 1, 0), (L, H + 2, W), 'plank', col, R=R0, T=T, b=.05, scale=4)
    for s in (-1, 1): F.box((0, 0, 0), (L + .8, .3, W * .60), 'fconc', rc, R=R0 @ rotX(s * .55), T=T + R0 @ np.array([0, H + W * .13, s * W * .25]), b=.08, scale=5)
    for q in np.linspace(-.35, .35, max(2, int(L / 3))):
        for s in (-1, 1): F.box((q * L, H * .55, s * W / 2), (1.2, H * .34, .1), 'warm' if rng.random() < .5 else 'glass', R=R0, T=T, b=.02); F.box((q * L, H * .55, s * (W / 2 - .02)), (1.5, H * .44, .1), 'fconc', (1.1, 1.05, 1), R=R0, T=T, b=.02)
F.box((0, 0, 0), (170, 4, 22), 'fconc', (.9, .92, .96), R=rotY(-.06), T=(-4, -1, -74), b=.4, scale=8)
for i in range(17):
    x = -74 + i * 9 + r(-2, 2); house(x, -72 + r(-5, 3) + x * .06, r(-.5, .5) + (1.57 if rng.random() < .3 else 0), r(6, 10), r(5, 7), r(3.4, 6), [(1.0, .66, .48), (.62, .74, .78), (1.2, 1.08, .88), (.95, .42, .30)][rng.integers(4)])
lighthouse(62, -58)
wreck(-44, -30, .9, 24, (.02, .02), -1.0, (.40, .55, .68)); wreck(40, -36, 2.2, 20, (-.02, .03), -.8, (.72, .30, .22)); wreck(-52, 26, 2.0, 27, (.03, -.03), -1.1, (.62, .66, .64)); wreck(50, 30, .5, 30, (0, .02), -1.3, (.30, .44, .42))
for i in range(12): F.box((0, 0, 0), (7, 6, 5.5), 'fconc', tint(.1, .95), R=rotY(r(-.03, .03)) @ rotX(r(-.03, .03)), T=(-104 + i * 7.2, -1.3 + r(-.25, .15), 62 + i * .9), b=.25, scale=6)
