# 客：MakeHuman（CC0）の 体・肌・服・髪から 1人ずつ別の人を作る。 S= MH= python people.py 名前… → S/ppl/名前.glb
import sys, os, json, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np; from mhlib import *
from mathutils import Vector, Matrix
S = os.environ['S']; TX = os.environ['MH'].rstrip('/') + '/textures/'; os.makedirs(S + '/ppl', exist_ok=True)
AV, ST, SL, FT = 'averagemuscle-averageweight', 'maxmuscle-averageweight', 'minmuscle-minweight', 'averagemuscle-maxweight'
def T(sex, old, body, **k):
    d = {}
    for a, w in (('young', 1 - old), ('old', old)):
        if w <= 0: continue
        d[f'macrodetails/asian-{sex}-{a}'] = w
        for b, v in body.items(): d[f'macrodetails/universal-{sex}-{a}-{b}'] = w * v
    for n, v in k.items():
        p = n.replace('__', '/', 1).replace('_', '-')
        if p.split('/')[0] in ('eyes', 'cheek', 'ears'): d[p.replace('/', '/l-', 1)] = v; d[p.replace('/', '/r-', 1)] = v
        else: d[p] = v
    return d
# hair 髪 / hc 髪の色 / cl 服（色のかけ算）/ sh くつ / skin 肌 / h 身長
P = {
 'tadokoro': dict(h=1.63, t=T('male', .95, {AV: .6, FT: .4}, head__head_round=.3, nose__nose_volume_incr=.35, nose__nose_width2_incr=.3, eyes__eye_bag_incr=.6, mouth__mouth_laugh_lines_in=.7, mouth__mouth_angles_up=.35, cheek__cheek_volume_incr=.2, ears__ear_lobe_incr=.6), skin='old_asian_male', hair='short04', hc=(.62, .61, .59), cl=('male_casualsuit05', (.86, .80, .72)), sh='shoes03', brow='eyebrow009', bc=(.55, .54, .52), acc='cap'),
 'mori': dict(h=1.72, t=T('male', .25, {AV: .5, SL: .5}, head__head_oval=.4, nose__nose_scale_horiz_decr=.2, eyes__eye_bag_incr=.5, chin__chin_width_decr=.2, cheek__cheek_inner_decr=.3, eyes__eye_scale_incr=.15), skin='middleage_asian_male', hair='short02', hc=(.09, .075, .065), cl=('male_elegantsuit01', (2.0, 2.05, 2.3)), sh='shoes01', brow='eyebrow010', bc=(.12, .10, .09)),
 'kuga': dict(h=1.75, t=T('male', .55, {AV: .5, FT: .5}, head__head_square=.4, nose__nose_hump_incr=.4, chin__chin_width_incr=.4, mouth__mouth_angles_down=.35, eyes__eye_height2_decr=.2, neck__neck_double_incr=.4, cheek__cheek_volume_incr=.35, forehead__forehead_scale_vert_incr=.3), skin='middleage_asian_male', hair='short02', hc=(.36, .35, .34), cl=('toigo_male_double-breasted_suit', (.95, .85, .80)), sh='shoes01', brow='eyebrow009', bc=(.14, .12, .11), acc='glass'),
 'haruka': dict(h=1.60, t=T('female', .12, {AV: .6, SL: .4}, eyes__eye_scale_incr=.3, head__head_oval=.4, chin__chin_width_decr=.3, mouth__mouth_angles_up=.2, nose__nose_scale_horiz_decr=.25, mouth__mouth_scale_horiz_decr=.15), skin='young_asian_female', hair='toigo_curled_under_bob_with_bangs', hc=(.17, .115, .085), cl=('toigo_female_suit', (.95, .92, .95)), sh='shoes05', brow='eyebrow005', bc=(.16, .11, .09)),
 'kenta': dict(h=1.74, t=T('male', 0, {AV: .6, ST: .4}, head__head_oval=.2, eyes__eye_scale_incr=.35, eyes__eye_height2_incr=.2, nose__nose_point_up=.2, mouth__mouth_scale_horiz_incr=.15, chin__chin_prominent_incr=.15), skin='young_asian_male', hair='short01', hc=(.105, .08, .068), cl=('male_casualsuit03', (.62, .85, 1.35)), sh='shoes02', brow='eyebrow001', bc=(.11, .085, .075)),
 'gouda': dict(h=1.70, t=T('male', .4, {'maxmuscle-maxweight': .5, ST: .5}, head__head_square=.4, nose__nose_width3_incr=.4, chin__chin_width_incr=.5, eyes__eye_height2_incr=.1, eyebrows__eyebrows_angle_down=.4, neck__neck_scale_horiz_incr=.4), skin='middleage_asian_male', hair='short04', hc=(.05, .045, .04), cl=('male_worksuit01', (.72, .78, .72)), sh='shoes03', brow='eyebrow002', bc=(.07, .06, .055), acc='towel'),
 'mitsuko': dict(h=1.52, t=T('female', .9, {AV: .5, FT: .5}, head__head_round=.4, eyes__eye_bag_incr=.4, mouth__mouth_laugh_lines_in=.6, mouth__mouth_angles_up=.4, cheek__cheek_volume_incr=.4), skin='old_asian_female', hair='toigo_curled_under_bob', hc=(.50, .48, .46), cl=('female_elegantsuit01', (.95, .70, .80)), sh='shoes05', brow='eyebrow006', bc=(.45, .42, .40)),
 'rin': dict(h=1.57, t=T('female', 0, {SL: .5, AV: .5}, eyes__eye_scale_incr=.45, eyes__eye_height2_incr=.2, head__head_oval=.3, nose__nose_point_up=.3, chin__chin_width_decr=.4, mouth__mouth_scale_horiz_decr=.2), skin='young_asian_female', hair='ponytail01', hc=(.13, .085, .062), cl=('female_casualsuit01', (1, 1, 1)), sh='shoes04', brow='eyebrow012', bc=(.13, .09, .07)),
 'saeki': dict(h=1.78, t=T('male', .15, {SL: .7, AV: .3}, head__head_oval=.6, nose__nose_scale_horiz_decr=.35, cheek__cheek_inner_decr=.4, eyes__eye_height2_decr=.1, chin__chin_height_incr=.3), skin='young_asian_male', hair='culturalibre_hair_02', hc=(.075, .062, .055), cl=('male_casualsuit01', (.72, .68, .66)), sh='shoes02', brow='eyebrow011', bc=(.10, .08, .07), acc='glass'),
}
# 思いがけない客：泥棒（手ぬぐいの ほっかむりは 画面の がわで かぶせる）と 目利き
P['doro'] = dict(h=1.66, t=T('male', .3, {AV: .6, SL: .4}, head__head_oval=.3, nose__nose_point_down=.3, cheek__cheek_inner_decr=.3, eyes__eye_bag_incr=.4), skin='middleage_asian_male', hair='short02', hc=(.05, .045, .04), cl=('male_casualsuit06', (.055, .06, .075)), sh='shoes02', brow='eyebrow009', bc=(.06, .05, .045))
P['hyo'] = dict(h=1.69, t=T('male', .72, {AV: .6, SL: .4}, head__head_oval=.5, nose__nose_hump_incr=.25, nose__nose_scale_horiz_decr=.2, mouth__mouth_laugh_lines_in=.5, cheek__cheek_inner_decr=.35, eyes__eye_height2_decr=.15, eyes__eye_bag_incr=.4, chin__chin_height_incr=.25, forehead__forehead_scale_vert_incr=.2), skin='old_asian_male', hair='short04', hc=(.34, .335, .33), cl=('toigo_suit_with_dinner_jacket', (.62, .50, .42)), sh='shoes01', brow='eyebrow010', bc=(.30, .29, .28), acc='glass')
P['haya'] = dict(h=1.65, t=T('female', .30, {SL: .6, AV: .4}, head__head_oval=.55, nose__nose_scale_horiz_decr=.25, nose__nose_hump_incr=.1, cheek__cheek_inner_decr=.25, eyes__eye_height2_decr=.05, eyebrows__eyebrows_angle_down=.25, chin__chin_width_decr=.3, mouth__mouth_scale_horiz_decr=.1), skin='middleage_asian_female', hair='ponytail01', hc=(.065, .055, .055), cl=('toigo_female_double-breasted_suit', (1.55, .42, .40)), sh='shoes05', brow='eyebrow011', bc=(.07, .06, .055), acc='glass')
P['ooyama'] = dict(h=1.84, t=T('male', .16, {FT: .55, 'maxmuscle-maxweight': .45}, head__head_round=.9, neck__neck_double_incr=1., neck__neck_scale_horiz_incr=.9, cheek__cheek_volume_incr=1., nose__nose_width2_incr=.4, chin__chin_width_incr=.7, mouth__mouth_angles_up=.6, eyes__eye_height2_decr=.1), skin='young_asian_male', hair='short01', hc=(.06, .05, .045), cl=('male_casualsuit05', (1.35, .62, .20)), sh='shoes02', brow='eyebrow002', bc=(.07, .055, .05))
# 団体さん：角の 印刷所の 4人（大きな卓に すわる）
P['okouchi'] = dict(h=1.66, t=T('male', .72, {AV: .4, FT: .6}, head__head_round=.45, nose__nose_width2_incr=.35, nose__nose_volume_incr=.3, eyes__eye_bag_incr=.35, mouth__mouth_laugh_lines_in=.6, mouth__mouth_angles_up=.45, neck__neck_double_incr=.5, cheek__cheek_volume_incr=.45, forehead__forehead_scale_vert_incr=.4), skin='middleage_asian_male', hair='short04', hc=(.20, .195, .19), cl=('male_casualsuit05', (.42, .50, .95)), sh='shoes01', brow='eyebrow009', bc=(.16, .15, .14))
P['hamaguchi'] = dict(h=1.56, t=T('female', .55, {AV: .7, FT: .3}, head__head_oval=.3, eyes__eye_scale_incr=.15, eyes__eye_bag_incr=.2, nose__nose_width1_decr=.2, mouth__mouth_angles_up=.15, cheek__cheek_volume_incr=.15, chin__chin_width_decr=.15), skin='middleage_asian_female', hair='toigo_blunt_bob', hc=(.13, .10, .085), cl=('toigo_female_double-breasted_suit', (.80, .84, .80)), sh='shoes05', brow='eyebrow006', bc=(.14, .11, .09), acc='glass')
P['jinnai'] = dict(h=1.80, t=T('male', .18, {ST: .7, AV: .3}, head__head_square=.35, nose__nose_hump_incr=.2, chin__chin_width_incr=.3, chin__chin_prominent_incr=.2, eyes__eye_height2_decr=.15, eyebrows__eyebrows_angle_down=.15), skin='middleage_asian_male', hair='short01', hc=(.07, .058, .05), cl=('male_casualsuit02', (1, 1, 1)), tex='outfit_jinnai', sh='shoes03', brow='eyebrow002', bc=(.08, .065, .055))
P['misaki'] = dict(h=1.54, t=T('female', 0, {AV: .8, SL: .2}, eyes__eye_scale_incr=.4, eyes__eye_height2_incr=.15, head__head_round=.35, nose__nose_point_up=.25, chin__chin_width_decr=.25, mouth__mouth_angles_up=.4, cheek__cheek_volume_incr=.2), skin='young_asian_female', hair='toigo_blunt_bob_with_bangs', hc=(.20, .125, .08), cl=('female_casualsuit01', (1, 1, 1)), tex='outfit_misaki', sh='shoes04', brow='eyebrow005', bc=(.17, .11, .08))
# 町の人：商店街で はたらく 8人（奥の間の 予約と、店が 広くなった時の ふつうの客）
P['tomoe'] = dict(h=1.59, t=T('female', .35, {AV: .7, SL: .3}, head__head_oval=.35, eyes__eye_scale_incr=.2, mouth__mouth_angles_up=.35, cheek__cheek_volume_incr=.2, nose__nose_width1_decr=.15), skin='middleage_asian_female', hair='toigo_curled_under_bob', hc=(.15, .10, .075), cl=('female_casualsuit01', (1, 1, 1)), tex='outfit_tomoe', sh='shoes04', brow='eyebrow005', bc=(.14, .10, .08))
P['senba'] = dict(h=1.67, t=T('male', .80, {AV: .5, SL: .5}, head__head_oval=.4, nose__nose_hump_incr=.3, eyes__eye_bag_incr=.45, mouth__mouth_laugh_lines_in=.6, cheek__cheek_inner_decr=.25, ears__ear_lobe_incr=.4), skin='old_asian_male', hair='short02', hc=(.42, .41, .40), cl=('male_worksuit01', (.55, .68, 1.05)), sh='shoes03', brow='eyebrow010', bc=(.35, .34, .33), acc='glass')
P['tokuda'] = dict(h=1.71, t=T('male', .50, {AV: .6, FT: .4}, head__head_round=.35, nose__nose_width2_incr=.2, eyes__eye_bag_incr=.25, mouth__mouth_angles_up=.3, chin__chin_width_incr=.2, cheek__cheek_volume_incr=.3), skin='middleage_asian_male', hair='culturalibre_hair_02', hc=(.11, .10, .095), cl=('male_casualsuit02', (1, 1, 1)), tex='outfit_tokuda', sh='shoes01', brow='eyebrow009', bc=(.10, .09, .08))
P['nagi'] = dict(h=1.61, t=T('female', .03, {AV: .5, ST: .5}, eyes__eye_scale_incr=.3, head__head_oval=.2, nose__nose_point_up=.15, chin__chin_width_decr=.2, mouth__mouth_angles_up=.25), skin='young_asian_female', hair='toigo_inverted_bob', hc=(.24, .14, .085), cl=('female_casualsuit01', (1, 1, 1)), tex='outfit_nagi', sh='shoes02', brow='eyebrow012', bc=(.17, .11, .08))
P['isao'] = dict(h=1.76, t=T('male', .28, {ST: .8, AV: .2}, head__head_square=.3, nose__nose_width3_incr=.2, chin__chin_width_incr=.2, eyes__eye_height2_decr=.1, mouth__mouth_scale_horiz_incr=.2), skin='middleage_asian_male', hair='short04', hc=(.09, .07, .06), cl=('male_casualsuit03', (1.25, .72, .42)), sh='shoes02', brow='eyebrow002', bc=(.09, .07, .06), acc='towel')
P['kiyo'] = dict(h=1.49, t=T('female', .97, {AV: .5, SL: .5}, head__head_oval=.3, eyes__eye_bag_incr=.5, mouth__mouth_laugh_lines_in=.7, mouth__mouth_angles_up=.45, cheek__cheek_inner_decr=.2), skin='old_asian_female', hair='rehmanpolanski_hair_bun_brown', hc=(.66, .65, .63), cl=('female_elegantsuit01', (.70, 1.0, .85)), sh='shoes05', brow='eyebrow006', bc=(.55, .53, .51), acc='glass')
P['ryoko'] = dict(h=1.63, t=T('female', .48, {AV: .6, SL: .4}, head__head_oval=.5, nose__nose_hump_incr=.15, cheek__cheek_inner_decr=.2, eyes__eye_height2_decr=.1, chin__chin_height_incr=.2), skin='middleage_asian_female', hair='toigo_blunt_bob', hc=(.10, .08, .07), cl=('toigo_female_suit', (1.5, 1.15, 1.0)), sh='shoes05', brow='eyebrow011', bc=(.10, .08, .07))
P['makoto'] = dict(h=1.70, t=T('male', .33, {AV: .8, SL: .2}, head__head_oval=.35, eyes__eye_scale_incr=.15, nose__nose_volume_incr=.15, mouth__mouth_angles_up=.15, chin__chin_width_decr=.1), skin='middleage_asian_male', hair='short01', hc=(.12, .095, .08), cl=('male_elegantsuit01', (2.3, 1.75, 1.25)), sh='shoes01', brow='eyebrow001', bc=(.12, .095, .08), acc='glass')
# 店員（いっしょに 働く人と アルバイト）。前かけと はちまきの 色は 画面の がわで かえる
P['ten_m'] = dict(h=1.72, t=T('male', .05, {AV: .7, ST: .3}, head__head_oval=.3, eyes__eye_scale_incr=.2, nose__nose_scale_horiz_decr=.15, chin__chin_width_decr=.1, mouth__mouth_angles_up=.2), skin='young_asian_male', hair='short02', hc=(.075, .06, .052), cl=('male_casualsuit04', (1, 1, 1)), tex='outfit_ten_m', sh='shoes02', brow='eyebrow010', bc=(.09, .075, .065), apron=1)
P['ten_f'] = dict(h=1.60, t=T('female', .05, {AV: .7, SL: .3}, eyes__eye_scale_incr=.35, head__head_round=.25, chin__chin_width_decr=.3, mouth__mouth_angles_up=.3, nose__nose_scale_horiz_decr=.25, mouth__mouth_scale_horiz_decr=.1), skin='young_asian_female', hair='ponytail01', hc=(.10, .07, .055), cl=('female_casualsuit01', (1, 1, 1)), tex='outfit_ten_f', sh='shoes02', brow='eyebrow012', bc=(.12, .085, .07), apron=1)
P['me'] = dict(h=1.73, t=T('male', .2, {AV: .7, ST: .3}), skin='young_asian_male', arms=1)   # 店主の うで（自分の目線）
E_ = 'expression/units/asian/'; LR = lambda n: [f'{E_}{n.replace("*", s)}' for s in ('left', 'right')]
MORPH = {'smile': [(E_ + 'mouth-corner-puller', .9)] + [(q, .30) for q in LR('eye-*-slit')], 'blink': [(q, 1.) for q in LR('eye-*-closure')], 'open': [(E_ + 'mouth-open', .75)], 'frown': [(E_ + 'mouth-depression', .7)] + [(q, .9) for q in LR('eyebrows-*-down')], 'wow': [(q, 1.) for q in LR('eyebrows-*-up')] + [(q, .6) for q in LR('eye-*-opened-up')], 'purse': [(E_ + 'mouth-pursing', .9)]}
CAT = json.load(open(os.environ['MH'].rstrip('/') + '/catalog.json'))
def apron(X, F, W, H, q, mesh, mat, sc):   # 胸あてつきの 前かけ：体に そわせてから 布の計算で たらす
    from scipy.spatial import cKDTree; from mathutils.bvhtree import BVHTree
    zw = H['spine03'][2] + .035; zc = H['spine01'][2] + .075; zk = H['lowerleg01.L'][2] + .02; ax = lambda z: float(np.median(X[np.abs(X[:, 2] - z) < .03][:, 1])); tr = BVHTree.FromPolygons(X.tolist(), [list(map(int, f)) for f in F]); nu, nv = 56, 74; V_ = np.zeros((nv + 1, nu + 1, 3))
    c0 = np.array([0, ax(zw), 0])
    for j in range(nv + 1):
        v = j / nv; z = zc + (zk - zc) * v; b = z > zw   # b＝胸あて
        k = np.clip((zw + .055 - z) / .085, 0, 1); k = k * k * (3 - 2 * k); vb = np.clip((zc - z) / (zc - zw), 0, 1); xb = .128 + .030 * vb ** 2
        for i in range(nu + 1):
            u_ = i / nu * 2 - 1; hf = tr.ray_cast(Vector((u_ * xb, -1, z)), Vector((0, 1, 0)), 1.2); yb = (hf[0].y if hf[0] else c0[1]) - c0[1]; a = (1 - k) * math.atan2(u_ * xb, -yb) + k * u_ * 1.62; d = Vector((math.sin(a), -math.cos(a), 0)); o = Vector((0, c0[1], z)); h = tr.ray_cast(o + d * .6, -d, .6); r = .6 - h[3] if h[0] else 0; V_[j, i] = (a, r, z)
    r = V_[..., 1].copy(); lo = V_[:, 0, 2] < zw + .012; r[lo] = np.maximum.accumulate(r[lo], 0)
    import cv2; r = np.maximum(cv2.GaussianBlur(cv2.dilate(r, np.ones((3, 5))), (0, 0), 2.2), r) + .010; A = V_[..., 0]; Q_ = np.stack([np.sin(A) * r, c0[1] - np.cos(A) * r, V_[..., 2]], -1); n = (nu + 1) * (nv + 1); P_ = Q_.reshape(-1, 3); f_ = [[j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i] for j in range(nv) for i in range(nu)]
    # 布の計算
    me = bpy.data.meshes.new('ap'); me.from_pydata(P_.tolist(), [], f_); ob = bpy.data.objects.new('ap', me); sc.collection.objects.link(ob); bd = bpy.data.meshes.new('bd'); bd.from_pydata(X.tolist(), [], [list(map(int, f)) for f in F]); bo = bpy.data.objects.new('bd', bd); sc.collection.objects.link(bo); cm = bo.modifiers.new('c', 'COLLISION'); bo.collision.thickness_outer = .006; bo.collision.cloth_friction = 12
    g = ob.vertex_groups.new(name='pin'); jw = int(round((zc - zw) / (zc - zk) * nv)); g.add([i for i in range(nu + 1)] + [jw * (nu + 1) + i for i in range(nu + 1)] + [(jw + 1) * (nu + 1) + i for i in range(nu + 1)], 1, 'REPLACE'); m = ob.modifiers.new('c', 'CLOTH'); s = m.settings; s.quality = 7; s.mass = .28; s.tension_stiffness = s.compression_stiffness = 25; s.shear_stiffness = 8; s.bending_stiffness = .9; s.vertex_group_mass = 'pin'; s.shrink_min = -.012; m.collision_settings.distance_min = .006; m.point_cache.frame_end = 45; sc.frame_start = 1; sc.frame_end = 45
    for f in range(1, 46): sc.frame_set(f)
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; Y = np.zeros(n * 3); e.vertices.foreach_get('co', Y); Y = Y.reshape(-1, 3); sc.frame_set(1); bpy.data.objects.remove(ob); bpy.data.objects.remove(bo)
    # 重み：近い服から。ひざの方は 左右の足を まぜて なめらかに
    T_ = cKDTree(X); d, ix = T_.query(Y, 12); w = 1 / (d + .01); w /= w.sum(1, keepdims=True); WA = (W[ix] * w[..., None]).sum(1); WA = WA.reshape(nv + 1, nu + 1, -1); 
    for _ in range(14): B = np.pad(WA, ((1, 1), (1, 1), (0, 0)), 'edge'); WA = (B[1:-1, 1:-1] * 2 + B[:-2, 1:-1] + B[2:, 1:-1] + B[1:-1, :-2] + B[1:-1, 2:]) / 6
    WA = WA.reshape(n, -1); nm = {b: i for i, b in enumerate(q['bn'])}; tl, tr_ = nm['thighL'], nm['thighR']; sw = WA[:, tl] + WA[:, tr_] + WA[:, nm['shinL']] + WA[:, nm['shinR']]; low = np.clip((zw - Y[:, 2]) / (zw - zk), 0, 1); s = np.clip(Y[:, 0] / .16, -1, 1); sw = np.maximum(sw, low * .9); rest = np.ones(n) - sw; o_ = WA.copy(); o_[:, [tl, tr_, nm['shinL'], nm['shinR']]] = 0; o_ /= np.maximum(o_.sum(1, keepdims=True), 1e-6); o_[o_.sum(1) < .5, nm['hips']] = 1; WA = o_ * rest[:, None]; WA[:, tl] = sw * (.5 + .5 * s); WA[:, tr_] = sw * (.5 - .5 * s)
    uv = np.stack([(Q_[..., 0] * 0 + A * .165) / .35, (zc - V_[..., 2]) / .35], -1).reshape(-1, 2); th = .0022; e1 = np.gradient(Y.reshape(nv + 1, nu + 1, 3), axis=0); e2 = np.gradient(Y.reshape(nv + 1, nu + 1, 3), axis=1); N_ = np.cross(e1, e2).reshape(-1, 3); N_ /= np.linalg.norm(N_, axis=1, keepdims=True) + 1e-9; N_ *= np.sign((N_ * (Y - [0, c0[1], 0]) * [1, 1, 0]).sum(1))[:, None]
    L = [Y + N_ * th, Y]; VV = np.concatenate(L); ed = [i for i in range(nu + 1)] + [j * (nu + 1) + nu for j in range(1, nv + 1)] + [nv * (nu + 1) + i for i in range(nu - 1, -1, -1)] + [j * (nu + 1) for j in range(nv - 1, -1, -1)]; FF = [f[::-1] for f in f_] + [[i + n for i in f] for f in f_] + [[ed[k], ed[k + 1], ed[k + 1] + n, ed[k] + n] for k in range(len(ed) - 1)]; UU = np.concatenate([uv, uv]); WW = np.concatenate([WA, WA])
    # ひも：腰を ひとまわり、首へ 2本
    def strap(P_, hw, up):
        k = len(P_); T3 = np.gradient(P_, axis=0); T3 /= np.linalg.norm(T3, axis=1, keepdims=True); v0 = []; 
        for sg in (-1, 1): v0.append(P_ + up * (sg * hw))
        return np.concatenate(v0), [[i, i + 1, k + i + 1, k + i] for i in range(k - 1)]
    a = np.linspace(-math.pi, math.pi, 73); R_ = []
    for t in a: d_ = Vector((math.sin(t), -math.cos(t), 0)); h = tr.ray_cast(Vector((0, c0[1], zw)) + d_ * .6, -d_, .6); R_.append(.6 - h[3])
    R_ = np.maximum(cv2.GaussianBlur(np.array(R_, 'f4')[None], (0, 0), 1.5)[0], np.array(R_)) + np.where(np.abs(a) < 1.70, .0165, .008); w1, f1 = strap(np.stack([np.sin(a) * R_, c0[1] - np.cos(a) * R_, np.full(73, zw)], 1), .016, np.array([0, 0, 1.]))
    parts = [(w1, f1)]; nk = H['neck01']
    for sg, i0 in ((1, nu - 1), (-1, 1)):
        p0 = Y[i0]; p2 = np.array([sg * .015, nk[1] + .070, nk[2] - .022]); L_ = []
        for t in np.linspace(0, 1, 26):
            c = np.array([sg * (.052 * math.sin(min(1, t * 1.35) * math.pi / 2) if t < .74 else .052 * (1 - (t - .74) / .26 * .8)) + p0[0] * (1 - t) * .55, p0[1] + (p2[1] - p0[1]) * t ** 1.7, p0[2] + (p2[2] + .012 - p0[2]) * math.sin(min(t * 1.18, 1) * math.pi / 2)]); near = tr.find_nearest(Vector(c)); 
            if near[0] is not None and (Vector(c) - near[0]).dot(near[1]) < .006: c = np.array(near[0] + near[1] * .006)
            L_.append(c)
        L_ = np.array(L_); parts.append(strap(L_, .008, np.array([1., 0, 0])))
    for v0, f0 in parts:
        k = len(VV); d, ix = T_.query(v0, 6); ww = W[ix].mean(1); VV = np.concatenate([VV, v0]); FF += [[i + k for i in f] for f in f0]; m_ = len(v0) // 2; UU = np.concatenate([UU, np.stack([np.tile(np.linspace(0, 3, m_), 2), np.repeat([0, .1], m_)], 1)]); WW = np.concatenate([WW, ww])
    mesh('apron', VV, FF, FF, UU, WW, mat('apron', None, (.06, .08, .16), ro=.9)); print('前かけ', len(VV))
def build(who):
    q = P[who]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; meta, A, V = base(); NV = len(V)
    for k, w in q['t'].items(): add(V, k, w)
    VM = {}
    for n, L in MORPH.items():
        v = V.copy(); [add(v, k, w) for k, w in L]; VM[n] = v
    k_ = V[:13380, 1]; y0 = k_.min(); SC = q['h'] / (k_.max() - y0); pt = lambda X: np.stack([X[:, 0], -X[:, 2], X[:, 1] - y0], 1) * SC   # Blender：z上・−y前
    MB = meta['bones']; MI = {b['name']: i for i, b in enumerate(MB)}; J = lambda n: pt(V[meta['joints'][n]].mean(0)[None])[0]; hd = {b['name']: J(b['head']) for b in MB}; tl = {b['name']: J(b['tail']) for b in MB}
    W0 = np.zeros((NV, len(MB))); wo = A['wOff']; W0[np.repeat(np.arange(NV), np.diff(wo.astype(int))), A['wBone']] = A['wVal']; bad = W0.sum(1) < .01; W0[bad, MI['root']] = 1; W0 /= W0.sum(1, keepdims=True)
    BN, MP = [], {}
    def bone(n, par, h, t, *src): BN.append((n, par, h, t)); [MP.__setitem__(s, n) for s in src]
    H, Q = hd, tl; mid = (H['upperleg01.L'] + H['upperleg01.R']) / 2
    bone('hips', None, np.array([0, mid[1], mid[2] + .05]), H['spine03'], 'root'); bone('spine', 'hips', H['spine03'], H['spine01'], 'spine03'); bone('chest', 'spine', H['spine01'], H['neck01'], 'spine01'); bone('neck', 'chest', H['neck01'], H['head'], 'neck01'); bone('head', 'neck', H['head'], H['head'] + [0, 0, .18], 'head'); bone('jaw', 'head', H['jaw'], Q['jaw'], 'jaw')
    for s, m in (('L', '.L'), ('R', '.R')):
        bone('eye' + s, 'head', H['eye' + m], H['eye' + m] + [0, -.03, 0], 'eye' + m); bone('clav' + s, 'chest', H['clavicle' + m], H['upperarm01' + m], 'clavicle' + m); bone('arm' + s, 'clav' + s, H['upperarm01' + m], H['lowerarm01' + m], 'upperarm01' + m); bone('fore' + s, 'arm' + s, H['lowerarm01' + m], H['wrist' + m], 'lowerarm01' + m); bone('hand' + s, 'fore' + s, H['wrist' + m], H['finger3-1' + m], 'wrist' + m)
        for f in range(1, 6):
            for j in range(1, 4): bone(f'f{f}{j}{s}', 'hand' + s if j == 1 else f'f{f}{j-1}{s}', H[f'finger{f}-{j}{m}'], Q[f'finger{f}-{j}{m}'], f'finger{f}-{j}{m}')
        bone('thigh' + s, 'hips', H['upperleg01' + m], H['lowerleg01' + m], 'upperleg01' + m, 'pelvis' + m); bone('shin' + s, 'thigh' + s, H['lowerleg01' + m], H['foot' + m], 'lowerleg01' + m); bone('foot' + s, 'shin' + s, H['foot' + m], H['toe2-1' + m], 'foot' + m)
    ID = {b[0]: i for i, b in enumerate(BN)}; q['bn'] = [b[0] for b in BN]; own = []
    for b in MB:
        n = b['name']
        while n not in MP: n = MB[MI[n]]['parent']
        own.append(ID[MP[n]])
    fold = lambda W: (lambda R: (np.add.at(R.T, np.array(own), W.T), R)[1])(np.zeros((len(W), len(BN))))
    ad = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('rig', ad); sc.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
    for n, p, h, t in BN: e = ad.edit_bones.new(n); e.head = h; e.tail = t if np.linalg.norm(np.array(t) - h) > .004 else np.array(h) + [0, 0, .02]; e.parent = ad.edit_bones[p] if p else None
    bpy.ops.object.mode_set(mode='OBJECT'); M = {}
    def mat(n, tex, col=(1, 1, 1), nt=None, alpha=False, ro=.6):
        m = bpy.data.materials.new(n); N = m.node_tree.nodes; K = m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = ro
        if tex:
            t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(TX + tex, check_existing=True); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*col, 1); K.new(t.outputs[0], x.inputs[6]); K.new(x.outputs[2], b.inputs['Base Color'])
            if alpha: K.new(t.outputs[1], b.inputs['Alpha'])
        else: b.inputs['Base Color'].default_value = (*col, 1)
        if nt and os.path.exists(TX + nt): t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(TX + nt); t.image.colorspace_settings.name = 'Non-Color'; r = N.new('ShaderNodeNormalMap'); K.new(t.outputs[0], r.inputs[1]); K.new(r.outputs[0], b.inputs['Normal'])
        m['tex'] = tex or ''; m['col'] = list(col); m['nt'] = nt or ''; return m
    def mesh(n, X, F, U, uv, W, m, XM=None, keep=None):
        if keep is not None: F, U = [f for f, k in zip(F, keep) if k], [u for u, k in zip(U, keep) if k]
        us = np.unique(np.concatenate([np.array(f) for f in F])); mp = -np.ones(len(X), int); mp[us] = np.arange(len(us)); me = bpy.data.meshes.new(n); me.from_pydata(X[us].tolist(), [], [[int(mp[i]) for i in f] for f in F]); l = me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', np.array([uv[i] for u in U for i in u], np.float32).ravel()); me.materials.append(m); o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); me.shade_smooth()
        if XM:
            o.shape_key_add(name='Basis')
            for k, Y in XM.items(): s = o.shape_key_add(name=k, from_mix=False); s.value = 0; s.data.foreach_set('co', Y[us].astype(np.float32).ravel())
        w = W[us]; w = np.where(w < .02, 0, w); w /= w.sum(1, keepdims=True)
        for j, b in enumerate(BN):
            ii = np.nonzero(w[:, j])[0]
            if len(ii): g = o.vertex_groups.new(name=b[0]); [g.add([int(i)], float(w[i, j]), 'REPLACE') for i in ii]
        o.modifiers.new('a', 'ARMATURE').object = rig; o.parent = rig; return o
    def proxy(f):
        m, E, X, r, w = fit(V, f); W = np.maximum((W0[r] * w[..., None]).sum(1), 0); W /= W.sum(1, keepdims=True); F, U = faces(E); return m, E, pt(X), {k: pt(fit(VM[k], f)[2]) for k in VM}, fold(W), F, U, E['uvs'].reshape(-1, 2)
    if q.get('arms'):
        Wf = fold(W0); BF, BU = faces(A); X = pt(V); nm = {n[0]: i for i, n in enumerate(BN)}; ar = np.zeros(NV); up = np.zeros(NV); lo = np.zeros(NV)
        for n, i in nm.items():
            if n[:-1] in ('arm', 'fore', 'hand') or n[0] == 'f' and n[1].isdigit(): ar += Wf[:, i]
            if n[:-1] == 'arm' or n[:-1] == 'clav': up += Wf[:, i]
        keep = [f[0] < 13380 and all(ar[i] > .35 for i in f) and not all(up[i] > .93 for i in f) for f in BF]; mesh('skin', X, BF, BU, A['uvs'].reshape(-1, 2), Wf, mat('skin', f"skin_{q['skin']}.jpg", (1, 1, 1), ro=.45), None, keep)
        # そで（作務衣）：上うでの 皮ふから 外へ ふくらませる
        N = np.zeros_like(X)
        for f in BF: a = np.cross(X[f[1]] - X[f[0]], X[f[2]] - X[f[0]]); N[f] += a
        N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
        for s_ in 'LR':
            p, e = H[f'upperarm01.{s_}'], H[f'lowerarm01.{s_}']; d = e - p; ln = np.linalg.norm(d); d = d / ln; t = ((X - p) @ d) / ln; c = p + ((X - p) @ d)[:, None] * d; r = X - c; rn = np.linalg.norm(r, axis=1); ok = (Wf[:, nm['arm' + s_]] + Wf[:, nm['fore' + s_]] + Wf[:, nm['clav' + s_]] > .6) & (rn < .12) & (t > .10); n_, m_ = 26, 40; a1 = np.cross(d, [0, 0, 1]); a1 /= np.linalg.norm(a1); a2 = np.cross(d, a1); V_, F_, U_, W_ = [], [], [], []
            for side in (0, 1):
                k0 = len(V_)
                for i in range(n_ + 1):
                    u = i / n_; tt = .15 + u * .98; cc = p + d * ln * tt; R = .062 + .026 * u ** 1.5
                    for j in range(m_ + 1):
                        an = j / m_ * 2 * math.pi; rr = R + (.0022 * math.sin(an * 5 + u * 3) + .0030 * math.sin(an * 3 - u * 5) + .0018 * math.sin(an * 9 + u * 12)) * (.4 + u) + .0025 * math.sin(u * 22 + 2 * math.sin(an)) * (1 - u) - side * .0022; V_.append(cc + rr * (math.cos(an) * a1 + math.sin(an) * a2)); U_.append((an * R / .35, u * ln / .35)); w = np.zeros(len(BN)); k = min(1, max(0, (tt - .93) / .35)) * .30; w[nm['arm' + s_]] = 1 - k; w[nm['fore' + s_]] = k; W_.append(w)
                for i in range(n_):
                    for j in range(m_): f = [k0 + i * (m_ + 1) + j, k0 + i * (m_ + 1) + j + 1, k0 + (i + 1) * (m_ + 1) + j + 1, k0 + (i + 1) * (m_ + 1) + j]; F_.append(f[::-1] if side == 0 else f)
            k1 = (n_ + 1) * (m_ + 1); [F_.append([n_ * (m_ + 1) + j, n_ * (m_ + 1) + j + 1, k1 + n_ * (m_ + 1) + j + 1, k1 + n_ * (m_ + 1) + j][::-1]) for j in range(m_)]; mesh('sleeve' + s_, np.array(V_), F_, F_, np.array(U_), np.array(W_), mat('sleeve' + s_, None, (.030, .042, .085)))
        mj = {}; [m.node_tree.nodes.clear() for m in bpy.data.materials]; bpy.ops.export_scene.gltf(filepath=f'{S}/ppl/{who}.glb', export_format='GLB', export_yup=True, export_skins=True, export_animations=False, export_normals=True); json.dump({'skin': dict(tex=f"skin_{q['skin']}.jpg", col=[1, 1, 1], nt='')}, open(f'{S}/ppl/{who}.json', 'w')); bpy.ops.wm.save_as_mainfile(filepath=f'{S}/ppl/{who}.blend'); print(who, os.path.getsize(f'{S}/ppl/{who}.glb') >> 10, 'KB'); return
    item = lambda c, i: next(x for x in CAT[c] if x['id'] == i); dead = np.zeros(NV, bool)
    cm, E, X, XM, W, F, U, uv = proxy('outfit_' + q['cl'][0]); mt = item('outfits', q['cl'][0])['material']; dead[E['deleteVerts']] = True; dl = mt['diffuse']; so = dl.rsplit('.', 1); so = so[0] + '_solid.' + so[1]; use = so if q.get('solid') and os.path.exists(TX + so) else dl; use, mt = (q['tex'] + '.jpg', {}) if q.get('tex') else (use, mt)
    XC, FC_, WC = X.copy(), F, W.copy(); mesh('cloth', X, F, U, uv, W, mat('cloth', use, q['cl'][1], mt.get('normal') or use.rsplit('.', 1)[0] + '_normal.jpg', ro=.85))
    _, E, X, XM, W, F, U, uv = proxy('shoes_' + q['sh']); mt = item('shoes', q['sh'])['material']; dead[E['deleteVerts']] = True; mesh('shoe', X, F, U, uv, W, mat('shoe', mt['diffuse'], (.8, .8, .8), None, ro=.4))
    BF, BU = faces(A); keep = [f[0] < 13380 and not all(dead[i] for i in f) for f in BF]; mesh('skin', pt(V), BF, BU, A['uvs'].reshape(-1, 2), fold(W0), mat('skin', f"skin_{q['skin']}.jpg", (1, 1, 1), ro=.45), {k: pt(v) for k, v in VM.items()}, keep)
    _, E, X, XM, W, F, U, uv = proxy('eyes_high-poly'); mesh('eye', X, F, U, uv, W, mat('eye', 'eyes_blackbrown.png' if q['h'] > 1.6 else 'eyes_darkbrown.png', ro=.08, alpha=True), XM)
    _, E, X, XM, W, F, U, uv = proxy('eyebrows_' + q['brow']); mesh('brow', X, F, U, uv, W, mat('brow', f"eyebrows_{q['brow']}.png", q['bc'], alpha=True, ro=.8), XM)
    _, E, X, XM, W, F, U, uv = proxy('eyelashes_eyelashes0' + ('2' if 'female' in q['skin'] else '1')); mesh('lash', X, F, U, uv, W, mat('lash', f"eyelashes_eyelashes0{'2' if 'female' in q['skin'] else '1'}.png", (.05, .04, .04), alpha=True, ro=.8), XM)
    _, E, X, XM, W, F, U, uv = proxy('teeth_teeth_base'); mesh('teeth', X, F, U, uv, W, mat('teeth', 'teeth_teeth_base.png', (.8, .74, .66), ro=.2), XM)
    hm, E, X, XM, W, F, U, uv = proxy('hair_' + q['hair']); mt = item('hair', q['hair'])['material']; dy = mt['diffuse'].rsplit('.', 1)[0] + '_dye.png'; mesh('hair', X, F, U, uv, W, mat('hair', dy if os.path.exists(TX + dy) else mt['diffuse'], tuple(c * (.55 if max(q['hc']) < .3 else 1.05) for c in q['hc']), alpha=True, ro=.5))
    if q.get('apron'): apron(XC, FC_, WC, H, q, mesh, mat, sc)
    hz = pt(V[:13380])[:, 2].max(); rig['info'] = json.dumps(dict(h=q['h'], skin=q['skin'])); 
    if q.get('acc') == 'glass':   # めがね：細い金属の わく
        import bmesh; e = [(H['eye.L'] + 0), (H['eye.R'] + 0)]; V_, F_ = [], []; from math import cos, sin, pi
        def tb(P_, r, n=6):
            P_ = np.array(P_); T_ = np.gradient(P_, axis=0); T_ /= np.linalg.norm(T_, axis=1)[:, None]; k0 = len(V_); a = np.cross(T_[0], [.1, .3, .9]); a /= np.linalg.norm(a)
            for i in range(len(P_)):
                a = a - T_[i] * (a @ T_[i]); a /= np.linalg.norm(a); b = np.cross(T_[i], a); V_.extend([P_[i] + r * (cos(t) * a + sin(t) * b) for t in np.arange(n) / n * 2 * pi])
                if i: F_.extend([[k0 + (i - 1) * n + j, k0 + (i - 1) * n + (j + 1) % n, k0 + i * n + (j + 1) % n, k0 + i * n + j] for j in range(n)])
        fy = min(e[0][1], e[1][1]) - .026
        for s, c in ((1, e[0]), (-1, e[1])): tb([(c[0] + .0235 * cos(t) * (1 + .1 * (sin(t) > 0)), fy + .004 * abs(cos(t)), c[2] - .004 + .0185 * sin(t)) for t in np.linspace(0, 2 * pi, 30)], .0011); tb([(c[0] + s * .024, fy + .003, c[2] + .004), (c[0] + s * .038, fy + .012, c[2] + .005), (c[0] + s * .043, fy + .06, c[2] + .004), (c[0] + s * .042, fy + .115, c[2] - .006)], .0011)
        tb([(e[1][0] + .022, fy, e[0][2] + .002), (0, fy - .003, e[0][2] + .005), (e[0][0] - .022, fy, e[0][2] + .002)], .0011); X = np.array(V_); W = np.zeros((len(X), len(BN))); W[:, ID['head']] = 1; mesh('glass', X, F_, F_, np.zeros((len(X), 2)), W, mat('metal', None, (.10, .085, .07), ro=.25))
    bpy.ops.wm.save_as_mainfile(filepath=f'{S}/ppl/{who}.blend')
    mj = {m.name: dict(tex=m['tex'], col=list(m['col']), nt=m['nt']) for m in bpy.data.materials if 'tex' in m}
    for m in bpy.data.materials: m.node_tree.nodes.clear()   # 絵は べつに わたす
    bpy.ops.export_scene.gltf(filepath=f'{S}/ppl/{who}.glb', export_format='GLB', export_yup=True, export_morph=True, export_morph_normal=False, export_skins=True, export_apply=False, export_animations=False, export_normals=True); json.dump(mj, open(f'{S}/ppl/{who}.json', 'w')); print(who, sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'), os.path.getsize(f'{S}/ppl/{who}.glb') >> 10, 'KB')
if __name__ == '__main__': [build(n) for n in (sys.argv[1:] or P)]
