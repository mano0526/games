# こわせるブロック1（レンガ積み）。 python soft1.py 出力.bin → 4種×18こ。絵は 出力_a.webp（色×かげ）・_n.webp（面の向き）
from softlib import *
reset(5)
def after(nt,L,b,c,tc,h):
    # 1つずつ 色をかえる
    at=N(nt,'ShaderNodeAttribute',attribute_name='Col');sp=N(nt,'ShaderNodeSeparateColor');L.new(at.outputs[0],sp.inputs[0]);hs=N(nt,'ShaderNodeHueSaturation');mr=N(nt,'ShaderNodeMapRange');mr.inputs[3].default_value=.72;mr.inputs[4].default_value=1.35;L.new(sp.outputs[2],mr.inputs[0]);L.new(mr.outputs[0],hs.inputs[2]);m2=N(nt,'ShaderNodeMapRange');m2.inputs[3].default_value=.485;m2.inputs[4].default_value=.512;L.new(sp.outputs[1],m2.inputs[0]);L.new(m2.outputs[0],hs.inputs[0]);L.new(c,hs.inputs[4])
    e=N(nt,'ShaderNodeMix',data_type='RGBA');e.inputs[7].default_value=(.80,.48,.30,1);ml=N(nt,'ShaderNodeMath',operation='MULTIPLY');ml.inputs[1].default_value=.55;L.new(sp.outputs[0],ml.inputs[0]);L.new(ml.outputs[0],e.inputs[0]);L.new(hs.outputs[0],e.inputs[6]);return e.outputs[2]
M_=pbr('brick','clay_block_wall',1.4,sat=1.15,val=1.30,tint=(1.18,.74,.52),bump=.6,after=after)
def layout(v):
    P=[];h=.186
    for l in range(3):
        for a in range(2):
            for b in range(3):
                x=(a-.5)*.45;y=(b-1)*.302;sx,sy=.436,.288
                if l%2:x,y,sx,sy=y,x,sy,sx
                P.append(((x+rng.normal(0,.006),y+rng.normal(0,.006),l*h+.0),(rng.normal(0,.012),rng.normal(0,.012),rng.normal(0,.025)),(sx,sy,h*.965)))
    return P
bake_soft(sys.argv[1],layout,M_,4,rough=.030,chip=1.,r=.022)
