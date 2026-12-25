# 島の人 6人の 体つき・顔つき・髪（hero_mh.py が WHO=名前 の時に つかう。WHO なし＝主人公は 前と まったく 同じ）
#  t 体の 変形／hc 髪の色／sk 肌の かけ算／age しわの 濃さ／hair band 短い髪＋はちまき・bun 結い髪・top まげ／beard [長さ, 本数]／ju 白い 肌着（えりの中）
def T(sex, old, body, **k):
    d = {}
    for a, w in (('young', 1 - old), ('old', old)):
        if w <= 0: continue
        d[f'macrodetails/asian-{sex}-{a}'] = w
        for b, v in body.items(): d[f'macrodetails/universal-{sex}-{a}-{b}'] = w * v
    for n, v in k.items():
        for q in ([n] if n[1:3] != '__' else [n]):
            p = n.replace('__', '/', 1).replace('_', '-')
            if p.split('/')[0] in ('eyes', 'cheek'): d[p.replace('/', '/l-', 1)] = v; d[p.replace('/', '/r-', 1)] = v
            else: d[p] = v
    return d
AV, ST, SL = 'averagemuscle-averageweight', 'maxmuscle-averageweight', 'minmuscle-minweight'
FOLKS = {
 'kinu': dict(t=T('female', .72, {AV: .7, 'averagemuscle-maxweight': .3}, eyes__eye_scale_incr=.2, eyes__eye_bag_incr=.35, mouth__mouth_laugh_lines_in=.6, mouth__mouth_angles_up=.35, cheek__cheek_volume_incr=.3, head__head_round=.35, nose__nose_volume_incr=.15), hc=(.26, .25, .235), sk=(.93, .84, .77), age=1, hair='bun', bun=.036, pin=1, ju=1),
 'sugi': dict(t=T('male', .45, {ST: .8, 'maxmuscle-maxweight': .2}, chin__chin_width_incr=.5, chin__chin_prominent_incr=.4, head__head_square=.5, nose__nose_volume_incr=.45, nose__nose_width2_incr=.3, eyes__eye_scale_incr=.15, eyes__eye_height2_incr=.2, eyes__eye_bag_incr=.3, cheek__cheek_bones_incr=.5), hc=(.10, .085, .07), sk=(.86, .74, .66), age=.6, hair='band', beard=(.020, 620)),
 'natsume': dict(t=T('female', 0, {AV: .6, SL: .4}, eyes__eye_scale_incr=.35, eyes__eye_height2_incr=.1, mouth__mouth_scale_horiz_decr=.2, head__head_oval=.4, chin__chin_width_decr=.3, mouth__mouth_angles_up=.3, nose__nose_scale_horiz_decr=.2), hc=(.05, .034, .026), sk=(.84, .70, .60), age=0, hair='bun', bun=.033, low=1, ju=1),
 'yukiwa': dict(t=T('female', .4, {AV: .4, SL: .6}, eyes__eye_scale_incr=.25, eyes__eye_corner2_down=.3, head__head_oval=.5, chin__chin_height_incr=.2, mouth__mouth_angles_up=.2, nose__nose_scale_horiz_decr=.3, cheek__cheek_bones_incr=.35), hc=(.58, .58, .57), sk=(1, .97, .95), age=.5, hair='bun', bun=.040, ju=1),
 'tetsu': dict(t=T('male', .3, {'maxmuscle-maxweight': .75, ST: .25}, head__head_fat_incr=.4, chin__chin_width_incr=.6, nose__nose_width3_incr=.4, nose__nose_hump_incr=.4, eyes__eye_scale_incr=.1, eyes__eye_height2_incr=.1, eyebrows__eyebrows_angle_down=.6, cheek__cheek_volume_incr=.3), hc=(.030, .024, .021), sk=(.74, .58, .49), age=.4, hair='band', beard=(.030, 1050)),
 'hoshimi': dict(t=T('male', 1, {SL: .6, AV: .4}, head__head_oval=.4, eyes__eye_scale_incr=.25, eyes__eye_bag_incr=.6, mouth__mouth_laugh_lines_in=.6, nose__nose_hump_incr=.3, cheek__cheek_inner_decr=.3, mouth__mouth_angles_up=.3), hc=(.60, .59, .57), sk=(.95, .87, .80), age=1.2, hair='top', bun=.022, beard=(.085, 760)),
}
for n, sm, br in (('kinu', .55, .3), ('sugi', .25, .15), ('natsume', .6, .5), ('yukiwa', .4, .35), ('tetsu', .1, 0), ('hoshimi', .5, .45)):   # ほほえみと まゆ
    FOLKS[n]['t'].update({'expression/units/asian/mouth-corner-puller': sm, 'expression/units/asian/eyebrows-left-up': br, 'expression/units/asian/eyebrows-right-up': br})
