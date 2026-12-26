# 夕凪サルベージ：ステージの配置表（当たり判定と 形づくりの 両方が これを使う）
# 座標は three.js と同じ（x 右・y 上・z 手前）。単位 m
import json, os
ID = int(os.environ.get('STG', '1'))  # 場所の番号
TIDE = dict(low=-1.2, mid=0.4, high=2.0)
B = []  # solids
def box(n, cx, cz, sx, sz, y0, y1, yaw=0, kind='deck', **k): B.append(dict(n=n, t='box', c=[cx, cz], s=[sx, sz], y=[y0, y1], yaw=yaw, kind=kind, **k))
def cyl(n, cx, cz, r, y0, y1, kind='tank', **k): B.append(dict(n=n, t='cyl', c=[cx, cz], r=r, y=[y0, y1], kind=kind, **k))
# dir: 登る向き '+x' '-x' '+z' '-z'
def ramp(n, cx, cz, sx, sz, y0, y1, dir): B.append(dict(n=n, t='ramp', c=[cx, cz], s=[sx, sz], y=[y0, y1], yaw=0, dir=dir, kind='ramp'))
BOT = -5
box('U1', 0, -1, 24, 14, BOT, 3.4, kind='upper'); box('U2', 8, -11, 10, 7, BOT, 3.4, kind='upper')
box('M1', 0, 10.5, 32, 9, BOT, 1.4, kind='mid'); box('M2', -16.5, 0, 9, 18, BOT, 1.4, kind='mid'); box('M3', 16.5, 1.5, 9, 15, BOT, 1.4, kind='mid')
box('L1', -2, 18.5, 24, 7, BOT, 0, kind='low'); box('L2', -7.5, -12.5, 19, 9, BOT, 0, kind='low'); box('L3', 23.5, 4, 5, 12, BOT, 0, kind='low')
ramp('R1', -6, 8.5, 3.6, 5, 1.4, 3.4, '-z'); ramp('R2', 7, 8.5, 3.6, 5, 1.4, 3.4, '-z')
ramp('R3', -14.5, -3, 5, 3.2, 1.4, 3.4, '+x'); ramp('R4', 14.5, 4, 5, 3.2, 1.4, 3.4, '-x')
ramp('R5', -9, 17, 4, 4, 0, 1.4, '-z'); ramp('R6', 5, 17, 4, 4, 0, 1.4, '-z')
ramp('R7', -10.6, -11.6, 3, 7.2, 0, 3.4, '+z'); ramp('R8', -14.9, -11, 3, 4, 0, 1.4, '+z'); ramp('R9', 22.5, 1, 3, 3, 0, 1.4, '-x')
CL, CW, CH = 6.06, 2.44, 2.59
def cont(n, cx, cz, y, yaw, col): box(n, cx, cz, CL, CW, y, y + CH, yaw, 'container', col=col)
cont('C1', -7.4, -4.6, 3.4, 9, [.16, .33, .42]); cont('C2', 9.6, -11.2, 3.4, 97, [.50, .15, .08]); cont('C3', -18.2, 5, 1.4, 76, [.55, .36, .08])
cont('C4', 11.2, 12.2, 1.4, -13, [.14, .30, .20]); cont('C6', 18, -3.2, 1.4, 84, [.42, .43, .40])
cyl('T1', 3.6, -5, 1.5, 3.4, 6.7); cyl('T2', -18.4, -5.6, 1.3, 1.4, 4.4); cyl('T3', 0.8, -5.6, 1.1, 3.4, 5.6)
box('CR', 10.2, -5.2, 1.7, 1.7, 3.4, 19, kind='mast', noink=1)
box('K1', -2.6, 2.6, 1.9, 1.3, 3.4, 4.5, 14, 'crate'); box('K2', 5.6, 1.6, 1.2, 1.8, 3.4, 4.28, -20, 'crate'); box('K3', -3, 10.6, 1.9, 1.3, 1.4, 2.5, 38, 'crate')
box('K4', -14.6, 6.8, 1.35, 1.35, 1.4, 2.33, 12, 'crate'); box('K5', -4.2, 19.6, 1.6, 1.1, 0, 1.0, -24, 'crate'); box('K6', -4, -13.4, 1.7, .8, 0, 1.15, 31, 'crate')
cyl('OB', -13.6, 10.4, .5, 1.4, 3.9, 'prop'); box('FL', -10.6, 1.2, 1.0, 1.0, 3.4, 5.0, 0, 'prop'); box('GN', 11.1, 1.6, .85, .6, 3.4, 4.0, 15, 'prop'); box('UB', 12.4, -.4, .55, .5, 1.4, 2.5, 90, 'prop')
[cyl('G%d%d' % (i, j), x, z, .2, 1.4, 6.2, 'prop') for i, x in enumerate((-8.25, 4.25)) for j, z in enumerate((9.6, 14.6))]
# 浮き足場（水位について上下する）
PONT = [dict(n='P1', c=[-23.6, 8.4], s=[5, 6]), dict(n='P2', c=[13.4, 18], s=[6, 5]), dict(n='P3', c=[16.4, -9.4], s=[5, 6])]
RAILS = [  # 手すり [x0,z0,x1,z1,y]
 [-12, -8, -12.2, -4.8, 3.4], [-4, 6, 4, 6, 3.4], [12, -7.4, 12, -.5, 3.4], [3, -14.4, 13, -14.4, 3.4], [-21, -8.8, -21, 1, 1.4], [21, 3.4, 21, 8.8, 1.4], [-15.9, 14.9, -11.6, 14.9, 1.4], [-6, 14.9, 2, 14.9, 1.4]]
SPAWN = [[-10, 26], [6, 26], [-29, 2], [-28, -10], [-8, -22], [6, -21], [21, -13], [30, 4], [21, 17]]
GOAL = dict(low=[-2, 12.2, 1.4], mid=[1.2, 1.6, 3.4], high=[-1, -1.4, 3.4])
START = [[-0.9, 0.6], [-2.2, -0.6], [3.4, 0.2], [-3.6, 0.8]]
LOAD = BELT = TGT = SPAWNL = LIGHT = VENT = None; BZ = 0  # BZ：ぬしが 顔を出す z（0=11.6）
SUN = dict(az=-108, el=11, col=[1, .55, .26], i=5.2)
if ID > 1: B.clear(); exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'layout%d.py' % ID)).read())
if ID < 9: exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'flat.py')).read())
def dump(p): json.dump(dict(tide=TIDE, solids=B, pont=PONT, rails=RAILS, spawn=SPAWN, goal=GOAL, start=START, sun=SUN, **({'belt': BELT} if BELT else {}), **({'bz': BZ} if BZ else {}), **({'tgt': TGT} if TGT else {}), **({'light': LIGHT} if LIGHT else {}), **({'vent': VENT} if VENT else {}), **({'spl': SPAWNL} if SPAWNL else {}), **({'load': LOAD, 'crane': BY['CR']['c'] if 0 else [b['c'] for b in B if b['n'] == 'CR'][0]} if LOAD else {})), open(p, 'w'), separators=(',', ':'))
if __name__ == '__main__': dump(os.path.join(os.path.dirname(__file__), '../salvage/' + ('s%d/' % ID if ID > 1 else '') + 'layout.json'))
