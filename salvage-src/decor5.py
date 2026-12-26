# 5つ目の場所だけの かざり（stage.py の中で 動く）：潮吹きの洞くつ港
RK5 = (.82, .80, .78); LAMPS = []; LE = 210
def bx(G, p, s, m='plank', c=(1, 1, 1), R=np.eye(3), b=.015, sc=1.7): G.box((0, 0, 0), s, m, tuple(np.array(c) * r(.9, 1.1)), R=R, T=np.array(p, float), b=b, scale=sc)
# ほら穴の から：手前（z 25）が 大きな口、奥で とじる。日の さす 穴が 1つ
SN = np.array([math.cos(math.radians(LA.SUN['az'])) * math.cos(math.radians(LA.SUN['el'])), math.sin(math.radians(LA.SUN['el'])), math.sin(math.radians(LA.SUN['az'])) * math.cos(math.radians(LA.SUN['el']))]); HC = np.array([0., 2., 4.])  # 光の 落ちる所
NZ, NA = 96, 132; zs = np.linspace(0, 1, NZ + 1); an = np.linspace(-.10, math.pi + .10, NA + 1); G5 = []
for v in zs:
    z = -25.5 + 53 * v ** .92; q = min(1, (z + 25.6) / 21); s = math.sqrt(max(0, 1 - (1 - q) ** 2.1)); fl = 1 + .10 * max(0, (z - 14) / 13) ** 2
    G5.append(np.stack([(36.5 * s + .4) * fl * np.cos(an), -3.4 + (21.5 * s ** .8 + .4) * np.sin(an) ** .82 if 0 else -3.4 + (21.5 * s ** .8 + .4) * np.sign(np.sin(an)) * np.abs(np.sin(an)) ** .82, np.full(NA + 1, z)], 1))
G5 = np.array(G5); V5 = G5.reshape(-1, 3); ct = np.array([0, 2, 0]); nv = V5 - np.stack([V5[:, 0] * .15, np.full(len(V5), 1.), V5[:, 2] * .8], 1); nv /= np.linalg.norm(nv, axis=1)[:, None] + 1e-6
rg = 1 - np.abs(noise3(V5, .16, 41, 3)); dsp = 3.0 * noise3(V5, .085, 31, 4) + 1.7 * (rg ** 3 - .5) + .55 * noise3(V5, .62, 33, 3) + .22 * noise3(V5 * np.array([1, 3.2, 1]), .8, 35, 2)  # 横に走る 地層の 段
V5 = V5 + nv * (dsp + 1.3)[:, None]; lim = 31.6; k = (np.abs(V5[:, 0]) < lim) & (V5[:, 1] < 6.5) & (V5[:, 2] > -16); V5[k, 0] = np.sign(V5[k, 0]) * lim
def hol(p): w = p - HC; t = w @ SN; d = np.linalg.norm(w - np.outer(t, SN), axis=1); return d - (6.6 + 1.9 * noise3(p, .22, 51, 3))
H5 = hol(V5); F5 = []; W_1 = NA + 1
near = (H5 > -1.6) & (H5 < 0) & (V5[:, 1] > 9)
for j in range(NZ):
    for i in range(NA):
        a = j * W_1 + i; f = [a, a + 1, a + W_1 + 1, a + W_1]
        if V5[f, 1].mean() > 9 and H5[f].max() < 0: continue
        F5.append(f[::-1])
uv = np.stack([np.tile(np.linspace(0, 15, W_1), NZ + 1), np.repeat(np.cumsum(np.r_[0, np.full(NZ, 53 / NZ / 5.2)]), W_1)], 1); lo = np.clip((V5[:, 1] + 1) / 3.5, 0, 1)
D.add(V5, F5, 'rock', RK5, uv=uv, smooth=True)
# 穴の ふちの 厚み（外へ のびる 筒）
ed = {}
for f in F5:
    for a, b in zip(f, f[1:] + f[:1]): ed[(a, b)] = 1
rim = [(a, b) for (a, b) in ed if (b, a) not in ed and V5[a, 1] > 9 and V5[b, 1] > 9 and V5[a, 2] < 24 and H5[a] < 3 and H5[b] < 3]
for a, b in rim:
    A5, B5 = V5[a], V5[b]; up = np.array([0, 2.6, 0]) + SN * 1.2; o = lambda p: (p - HC - ((p - HC) @ SN) * SN); q = [A5, B5, B5 + up + o(B5) * .10, A5 + up + o(A5) * .10]; D.add(np.array(q) + noise3(np.array(q), .9, 71, 2)[:, None] * .5 * np.array([[0], [0], [1], [1]]), [[1, 0, 3, 2]], 'rock', RK5, scale=5)
# つらら石・石筍
def spike(p, L, rad, up): n = 9; D.lathe([(rad * (1 - k / n) ** 1.25 * r(.88, 1.12) + .015, (k / n) * L * (1 if up else -1)) for k in range(n + 1)][:: 1 if up else -1], 'rock', tuple(np.array((1.0, .97, .90)) * r(.75, 1.05)), n=11, scale=2.4, T=p, R=rotX(r(-.05, .05)) @ rotZ(r(-.05, .05)))
gd = np.where((V5[:, 1] > 9.5) & (H5 > 1.5) & (V5[:, 2] < 22))[0]
for i in rng.choice(gd, 105, replace=False): p = V5[i]; spike((p[0], p[1] + .5, p[2]), r(.9, 3.6), r(.16, .42), 0)
for x, z, y, h in ((-18.2, -13.6, 3.4, 1.5), (-17.4, -13.8, 3.4, .8), (18.3, -12.2, 3.4, 1.3), (17.5, -12.4, 3.4, .7), (-24.2, 8.4, 1.4, 1.1), (23.6, 9, 1.4, 1.2), (14.4, 20.4, 0, .9)): spike((x, y - .05, z), h, .26 + h * .1, 1)
# 地面から 立つ 岩柱（海の中。歩く所の 外）
for x, z, R0, h in ((-27, 13, 1.9, 17), (26.6, 17.4, 1.6, 16), (-12.5, -21.6, 2.0, 16), (15.4, -20.6, 1.5, 15)):
    n = 22; pr = []
    for k in range(n + 1): u = k / n; pr.append((R0 * (1.0 + .9 * abs(u * 2 - 1) ** 2.6) * (1 + .22 * noise3(np.array([[x, u * 9, z]]), 1., 61, 2)[0]), -4 + (h + 5) * u))
    D.lathe(pr, 'rock', RK5, n=26, scale=5, T=(x, 0, z))
# 潮の 穴：ぬれて 黒い 石の ふち
for v in {tuple(v) for t in LA.VENT.values() for v in t}:
    D.lathe([(.98, -.02), (.90, .05), (.70, .085), (.52, .05), (.46, -.02)], 'rock', (.42, .44, .46), n=26, scale=1.4, T=(v[0], v[2], v[1])); D.lathe([(.50, .016), (.001, .014)], 'dark', (.35, .35, .35), n=20, scale=1, T=(v[0], v[2], v[1]))
    for k in range(9): a = k / 9 * 6.283 + r(-.2, .2); bx(D, (v[0] + math.cos(a) * 1.0, v[2] + .01, v[1] + math.sin(a) * 1.0), (r(.14, .3), .09, r(.12, .24)), 'rock', (.6, .6, .6), R=rotY(r(0, 3)), b=.04)
# つり下げた 電球の 列（漁師が 引いた 線）
def bulbs(a, c, sag, n):
    pts = cat(a, c, sag, 26); rope(pts, .018, 'cable')
    for i in range(1, n + 1):
        k = i / (n + 1) * 25; j = int(k); p = np.array(pts[j]) + (np.array(pts[min(25, j + 1)]) - np.array(pts[j])) * (k - j); D.lathe([(.015, 0), (.045, -.02), (.05, -.13), (.03, -.14)], 'dark', n=10, T=tuple(p)); D.lathe([(.012, -.33), (.05, -.30), (.068, -.23), (.045, -.14)], 'warm', n=12, T=tuple(p))
        if i % 2: LAMPS.append(tuple(p + [0, -.35, 0]))
def pole(x, y, z, h): D.tube([(x, y - .1, z), (x + .04, y + h, z)], .075, 'plank', tint(.2, .7), n=10, scale=1.2)
for p in ((-18.6, 3.4, -3, 4.2), (-7, 3.4, -13.2, 4.4), (6.8, 3.4, -12.4, 4.4), (18.6, 3.4, -.6, 4.2), (13.6, 1.4, 9.4, 4.4), (-13.6, 1.4, 8.8, 4.4), (-24.4, 1.4, .2, 4.2)): pole(*p)
T4 = lambda x, y, z, h: (x + .04, y + h - .1, z)
bulbs(T4(-18.6, 3.4, -3, 4.2), T4(-7, 3.4, -13.2, 4.4), .9, 5); bulbs(T4(-7, 3.4, -13.2, 4.4), T4(6.8, 3.4, -12.4, 4.4), .8, 5); bulbs(T4(6.8, 3.4, -12.4, 4.4), T4(18.6, 3.4, -.6, 4.2), 1, 5); bulbs(T4(18.6, 3.4, -.6, 4.2), T4(13.6, 1.4, 9.4, 4.4), .5, 3); bulbs(T4(-18.6, 3.4, -3, 4.2), T4(-13.6, 1.4, 8.8, 4.4), .7, 4); bulbs(T4(-18.6, 3.4, -3, 4.2), T4(-24.4, 1.4, .2, 4.2), .4, 1)
# 奥の 小さな ほこら：赤い鳥居と しめ縄（岩棚の 上）
hx, hy, hz = 0, 5.2, -18.6; VR = (.62, .13, .07)
D.lathe([(3.1, -9.5), (2.7, -3), (2.5, -.4), (2.2, -.06), (0, 0)], 'rock', RK5, n=22, scale=3.2, T=(hx, hy, hz))
for s in (-1, 1): D.lathe([(.115, 0), (.10, 2.5)], 'paint', VR, n=16, scale=1.4, T=(hx + s * .95, hy, hz + 1.1), R=rotZ(s * .035)); D.lathe([(.18, 0), (.18, .16), (.13, .18)], 'dark', n=16, T=(hx + s * .95, hy, hz + 1.1))
bx(D, (hx, hy + 2.52, hz + 1.1), (2.9, .16, .2), 'paint', VR, b=.03); bx(D, (hx, hy + 2.64, hz + 1.1), (3.1, .08, .28), 'dark', (.6, .6, .6)); bx(D, (hx, hy + 2.08, hz + 1.1), (2.3, .12, .11), 'paint', VR)
rope(cat((hx - .9, hy + 2.0, hz + 1.2), (hx + .9, hy + 2.0, hz + 1.2), .16, 18), .055)
for u in (-.5, 0, .5): bx(D, (hx + u, hy + 1.72 + abs(u) * .12, hz + 1.22), (.11, .30, .008), 'white', (1, 1, 1), R=rotZ(r(-.1, .1)), b=.002)
bx(D, (hx, hy + .3, hz - .3), (1.1, .6, .9), 'swall', b=.04); bx(D, (hx, hy + 1.0, hz - .3), (.86, .86, .7), 'plank', (.8, .7, .6)); bx(D, (hx, hy + 1.0, hz + .06), (.30, .42, .02), 'warm', (1, 1, 1))
for s in (-1, 1): bx(D, (hx + s * .34, hy + 1.56, hz - .3), (.86, .06, 1.15), 'plank', (.55, .5, .45), R=rotZ(-s * .55))
LAMPS.append((hx, hy + 1.1, hz + .7))
# 綱・網・係船柱・はしご
for p in ((-24, 1.4, 4), (23.4, 1.4, 4.2), (-14.4, 0, 14), (14.4, 0, 12.4), (-23.6, 0, -10.6), (23.6, 0, -2)): bollard(*p)
net([(-5.9, 3.3, -9.2), (-5.9, 3.3, -6.2), (-5.7, 1.5, -6.2), (-5.7, 1.5, -9.3)], .10, 26, 14, 3); net([(24.02, 1.3, 2), (24.02, 1.3, 6), (24.3, -.6, 6), (24.3, -.6, 2)], .12, 26, 14, 5)
for p in ((-16.4, 3.4, -4.2), (17, 3.4, -4), (12.2, 1.4, 1.6), (-21, 1.4, 8), (-12.6, 0, 19.4), (4.4, 0, 20), (22.4, 0, -9)): coil(*p)
for a, c, g in (((-24, 1.65, 4), (-27, 6, 9), .5), ((14.4, .25, 12.4), (25.4, 5, 16.6), .9)): rope(cat(a, c, g, 30), .034)
# 天井から たれる 根と こけの ひも（穴の ふち）
for a, b in rim[::2]:
    p = V5[a]; L = r(1.2, 4.6); D.tube([p + np.array([math.sin(k * 1.3) * .08, -L * k / 7, math.cos(k * 1.1) * .08]) for k in range(8)], r(.014, .03), 'rope', (.35, r(.5, .7), .25), n=5, scale=.5)
# ---------- 外の 景色：口の 向こうの 島と 岩
def isle(x, z, R0, h, sd):
    def f(u, v): a = u * 2 * math.pi; q = noise3(np.array([[math.cos(a) * 2, v * 2.4, math.sin(a) * 2 + sd]]), 1.1, sd, 4)[0]; rr = R0 * (1 - v) ** .55 * (1 + .34 * q) + .02; return (x + rr * math.cos(a), -2 + (h + 2) * v * (1 + .1 * q), z + rr * math.sin(a))
    F.grid(56, 16, lambda u, v: f(1 - u, v), 'rock', (.62, .78, .55), uvs=(9, 3))
isle(-34, 118, 20, 17, 3); isle(48, 150, 30, 24, 7); isle(12, 92, 7, 9, 12); isle(-70, 170, 34, 20, 18)
