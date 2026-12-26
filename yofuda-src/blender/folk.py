# 卓を かこむ 8人：MakeHuman（CC0）の 体・肌・服・髪から。組み立ては 夜鳴き軒の people.py を そのまま 使う
# S=作業場所 MH=素体 python3 folk.py 名前…  → S/ppl/名前.glb と 名前.json（絵の 名前・色）
import sys, os; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../yonaki-src/blender')
import people as Q
from people import T, AV, ST, SL, FT, P, E_, LR, MORPH
MORPH.update({'smirk': [(E_ + 'mouth-corner-puller', .30), (LR('mouth-*')[0] if False else E_ + 'mouth-pressing', .25)] if False else [(E_ + 'mouth-corner-puller', .45)] + [(q, .15) for q in LR('eye-*-slit')] + [(LR('eyebrows-*-up')[0], .8)],
              'squint': [(q, .8) for q in LR('eye-*-slit')], 'sad': [(E_ + 'mouth-depression', .6)] + [(q, .5) for q in LR('eyebrows-*-up')] + [(q, .3) for q in LR('eye-*-slit')]})
B = {
 # 店の人：黒の 三つぞろい、うしろの 短い ボブ
 'towa': dict(h=1.66, t=T('female', 0, {AV: .5, ST: .2, SL: .3}, head__head_oval=.5, eyes__eye_scale_incr=.45, eyes__eye_height2_incr=.15, nose__nose_scale_horiz_decr=.3, nose__nose_hump_incr=.08, chin__chin_width_decr=.25, cheek__cheek_inner_decr=.25, mouth__mouth_scale_horiz_incr=.08), skin='young_asian_female', hair='toigo_inverted_bob', hc=(.055, .046, .045), cl=('toigo_female_suit', (.34, .33, .36)), sh='shoes05', brow='eyebrow011', bc=(.07, .055, .05)),
 # 勝負師：黒の 夜会服、白髪まじり、めがね
 'jin': dict(h=1.80, t=T('male', .13, {SL: .4, AV: .6}, head__head_oval=.5, nose__nose_hump_incr=.3, nose__nose_scale_horiz_decr=.3, cheek__cheek_inner_decr=.5, eyes__eye_scale_incr=.25, eyes__eye_bag_incr=.12, chin__chin_height_incr=.3, mouth__mouth_angles_down=.12), skin='middleage_asian_male', hair='culturalibre_hair_02', hc=(.19, .19, .20), cl=('toigo_suit_with_dinner_jacket', (.62, .62, .70)), sh='shoes01', brow='eyebrow010', bc=(.13, .12, .12), acc='glass'),
 # はじめての 夜遊び：えんじの 上着
 'koharu': dict(h=1.58, t=T('female', 0, {AV: .7, SL: .3}, eyes__eye_scale_incr=.65, eyes__eye_height2_incr=.25, head__head_round=.2, nose__nose_point_up=.2, nose__nose_scale_horiz_decr=.2, chin__chin_width_decr=.25, mouth__mouth_angles_up=.25, cheek__cheek_volume_incr=.15), skin='young_asian_female', hair='toigo_curled_under_bob_with_bangs', hc=(.136, .073, .047), cl=('female_elegantsuit01', (.95, .42, .44)), sh='shoes05', brow='eyebrow005', bc=(.17, .11, .08)),
 # 大工の 棟梁：がっしり、短い髪
 'gou': dict(h=1.76, t=T('male', .18, {'maxmuscle-maxweight': .45, ST: .55}, head__head_square=.45, nose__nose_width3_incr=.3, nose__nose_volume_incr=.2, chin__chin_width_incr=.5, eyes__eye_scale_incr=.25, eyebrows__eyebrows_angle_down=.15, neck__neck_scale_horiz_incr=.4, mouth__mouth_scale_horiz_incr=.25, mouth__mouth_laugh_lines_in=.4), skin='middleage_asian_male', hair='short04', hc=(.045, .04, .038), cl=('male_casualsuit05', (.50, .34, .28)), sh='shoes03', brow='eyebrow002', bc=(.05, .045, .04)),
 # 古書店の 主：紺の 上着、めがね
 'mio': dict(h=1.63, t=T('female', .06, {AV: .5, SL: .5}, head__head_oval=.6, eyes__eye_scale_incr=.45, eyes__eye_height2_incr=.12, nose__nose_scale_horiz_decr=.3, nose__nose_width1_decr=.2, chin__chin_height_incr=.15, cheek__cheek_inner_decr=.25, mouth__mouth_scale_horiz_decr=.1), skin='young_asian_female', hair='toigo_blunt_bob', hc=(.060, .050, .052), cl=('toigo_female_double-breasted_suit', (.40, .46, .78)), sh='shoes05', brow='eyebrow006', bc=(.08, .065, .06), acc='glass'),
 # 音楽屋：明るめの 髪、くだけた 上着
 'luka': dict(h=1.76, t=T('male', .02, {SL: .6, AV: .4}, head__head_oval=.45, eyes__eye_scale_incr=.45, eyes__eye_height2_incr=.08, nose__nose_scale_horiz_decr=.25, cheek__cheek_inner_decr=.2, chin__chin_width_decr=.15), skin='young_asian_male', hair='short02', hc=(.245, .155, .095), cl=('male_casualsuit06', (.52, .56, .60)), sh='shoes02', brow='eyebrow001', bc=(.13, .10, .08)),
 # 着物の 女将
 'shino': dict(h=1.61, t=T('female', .13, {AV: .7, SL: .3}, head__head_oval=.45, eyes__eye_scale_incr=.40, eyes__eye_height2_incr=.08, nose__nose_scale_horiz_decr=.2, mouth__mouth_angles_up=.2, mouth__mouth_laugh_lines_in=.2, chin__chin_width_decr=.15), skin='middleage_asian_female', hair='rehmanpolanski_hair_bun_brown', hc=(.085, .072, .072), cl=('mindfront_kimono', (.30, .235, .47)), sh='shoes05', brow='eyebrow006', bc=(.09, .075, .07)),
 # 役者：蝶ねくたい、波うつ 髪
 'leo': dict(h=1.82, t={**T('male', .08, {ST: .5, AV: .5}, head__head_square=.2, nose__nose_hump_incr=.15, nose__nose_scale_horiz_decr=.2, chin__chin_width_incr=.2, chin__chin_prominent_incr=.25, mouth__mouth_scale_horiz_incr=.2, mouth__mouth_angles_up=.2, eyes__eye_scale_incr=.20)}, skin='young_caucasian_male', hair='short01', hc=(.1905, .1095, .0524), cl=('toigo_suit_with_jacket_and_bowtie', (.80, .42, .44)), sh='shoes01', brow='eyebrow010', bc=(.16, .10, .06)),
}
for k in ('macrodetails/asian-male-young', 'macrodetails/asian-male-old'):
    v = B['leo']['t'].pop(k, 0); B['leo']['t'][k.replace('asian', 'caucasian')] = v
P.update(B)
if __name__ == '__main__':
    for n in (sys.argv[1:] or B): Q.build(n)
