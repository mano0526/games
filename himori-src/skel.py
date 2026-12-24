# 骨格の共通定義（正面 +Z、左 +X、上 +Y、メートル）。束縛姿勢は腕を45度下げた形。全部の骨の「休みの向き」は無回転。
import math
_d=math.sqrt(.5)
J=[('hips',None,(0,.95,0)),('spine','hips',(0,1.06,-.012)),('chest','spine',(0,1.22,-.02)),('neck','chest',(0,1.475,-.03)),('head','neck',(0,1.565,-.012))]
for s,x in(('L',1),('R',-1)):
    ax,ay=.178,1.42
    J+=[('clav'+s,'chest',(x*.035,1.425,-.005)),('arm'+s,'clav'+s,(x*ax,ay,-.02)),('fore'+s,'arm'+s,(x*(ax+.285*_d),ay-.285*_d,-.02)),('hand'+s,'fore'+s,(x*(ax+.54*_d),ay-.54*_d,-.02)),
        ('thigh'+s,'hips',(x*.095,.905,0)),('shin'+s,'thigh'+s,(x*.104,.495,.008)),('foot'+s,'shin'+s,(x*.108,.085,-.022)),('toe'+s,'foot'+s,(x*.112,.028,.105))]
# 揺れもの（草摺＝腰の鎧の前後左右、袖＝肩の鎧、鞘）
J+=[('kusF','hips',(0,1.0,.13)),('kusB','hips',(0,1.0,-.14)),('kusL','hips',(.17,1.0,0)),('kusR','hips',(-.17,1.0,0)),('sodeL','clavL',(.20,1.46,-.02)),('sodeR','clavR',(-.20,1.46,-.02)),('saya','hips',(.17,.98,.08))]
N=[j[0] for j in J];PAR={j[0]:j[1] for j in J};POS={j[0]:j[2] for j in J}
