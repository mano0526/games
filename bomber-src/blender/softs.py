# こわせるブロック2〜6。 python softs.py 番号 出力.bin
from softlib import *
NO=int(sys.argv[1]);OUT=sys.argv[2];reset(30+NO)
def tone_(lo=.72,hi=1.35,h=(.485,.512),edge=(.8,.6,.4),ek=.5,paint=None):
    """1こずつ 色をかえる・角の すれ・paint＝色のついた板（Col.b の 大小で わける）"""
    def f(nt,L,b,c,tc,h_):
        at=N(nt,'ShaderNodeAttribute',attribute_name='Col');sp=N(nt,'ShaderNodeSeparateColor');L.new(at.outputs[0],sp.inputs[0])
        if paint:
            g=N(nt,'ShaderNodeMath',operation='GREATER_THAN');g.inputs[1].default_value=.5;L.new(sp.outputs[2],g.inputs[0]);k=N(nt,'ShaderNodeMix',data_type='RGBA');k.inputs[6].default_value=(*paint[0],1);k.inputs[7].default_value=(*paint[1],1);L.new(g.outputs[0],k.inputs[0]);bw=N(nt,'ShaderNodeRGBToBW');L.new(c,bw.inputs[0]);mr=N(nt,'ShaderNodeMapRange');mr.inputs[1].default_value=.05;mr.inputs[2].default_value=.35;mr.inputs[3].default_value=.55;mr.inputs[4].default_value=1.2;L.new(bw.outputs[0],mr.inputs[0]);m=N(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY');m.inputs[0].default_value=1;L.new(k.outputs[2],m.inputs[6]);L.new(mr.outputs[0],m.inputs[7]);c=m.outputs[2]
        hs=N(nt,'ShaderNodeHueSaturation');mr=N(nt,'ShaderNodeMapRange');mr.inputs[3].default_value=lo;mr.inputs[4].default_value=hi;L.new(sp.outputs[1],mr.inputs[0]);L.new(mr.outputs[0],hs.inputs[2]);m2=N(nt,'ShaderNodeMapRange');m2.inputs[3].default_value=h[0];m2.inputs[4].default_value=h[1];L.new(sp.outputs[1],m2.inputs[0]);L.new(m2.outputs[0],hs.inputs[0]);L.new(c,hs.inputs[4])
        e=N(nt,'ShaderNodeMix',data_type='RGBA');e.inputs[7].default_value=(*edge,1);ml=N(nt,'ShaderNodeMath',operation='MULTIPLY');ml.inputs[1].default_value=ek;L.new(sp.outputs[0],ml.inputs[0]);L.new(ml.outputs[0],e.inputs[0]);L.new(hs.outputs[0],e.inputs[6]);return e.outputs[2]
    return f
def crate_(np_=4,top=4,band=False):
    """木箱：横板の 四面・上の板・角の 柱"""
    def f(v):
        P=[];h=.56;w=.88;t=.05;j=lambda a:rng.normal(0,a)
        for sx in(-1,1):
            for sy in(-1,1):P.append(((sx*(w/2-.055),sy*(w/2-.055),0),(0,0,0),(.13,.13,h+.012)))
        ph=(h-.03)/3
        for q in range(3):
            for s in(-1,1):
                P.append(((j(.004),s*(w/2-.03),.012+q*ph),(0,j(.012),0),(w-.10,t,ph*.94)));P.append(((s*(w/2-.03),j(.004),.012+q*ph),(j(.012),0,0),(t,w-.10,ph*.94)))
        pw=(w-.02)/top
        for q in range(top):P.append((((q-(top-1)/2)*pw,j(.004),h-.055),(j(.006),j(.008),j(.008)),(pw*.95,w-.02,.05)))
        if band:
            for s in(-1,1):P.append(((0,s*.24,h-.012),(0,0,0),(w+.012,.085,.026)))
        return P
    return f
if NO==2:M_=pbr('m','hinoki_planks',1.1,sat=1.05,val=1.30,tint=(1.0,.80,.52),bump=.5,after=tone_(.70,1.25,edge=(.85,.62,.36)));bake_soft(OUT,crate_(),M_,4,rough=.012,chip=.6,r=.012)
if NO==3:
    M_=pbr('m','large_sandstone_blocks_01',.9,sat=.85,val=1.7,tint=(1,.86,.62),bump=.6,after=tone_(.70,1.2,edge=(.9,.8,.6),ek=.4))
    def lay(v):
        P=[];h=.285
        for l in range(2):
            for a in range(2):
                for b in range(2):
                    k=.10*(1 if (l+v)%2 else -1);x0,x1=((-.45,k) if a==0 else (k,.45));y0,y1=((-.45,-k) if b==0 else (-k,.45));P.append((((x0+x1)/2,(y0+y1)/2,l*h),(rng.normal(0,.01),rng.normal(0,.01),rng.normal(0,.018)),(x1-x0-.016,y1-y0-.016,h*.975)))
        return P
    bake_soft(OUT,lay,M_,4,rough=.045,chip=1.6,r=.035,nl=4)
if NO==4:
    M_=pbr('m','rough_wood',1.1,sat=1.1,val=1.15,tint=(1.1,.80,.56),bump=.8,after=tone_(.65,1.25,edge=(.92,.70,.42),ek=.3))
    def lay(v):
        P=[];r=.205
        for l,n in enumerate((4,4,4)):
            for k in range(n):P.append(((rng.normal(0,.02),(k-(n-1)/2)*.222+(.0 if l%2==0 else .0),l*.186),(rng.normal(0,.5),0,rng.normal(0,.018)),(.90+rng.normal(0,.02),r,r)))
        return P
    # 丸太：木口は 明るい 年輪
    def shape(p,nr,d,i,v,s,q):return p,d
    m=M_;nt=m.node_tree;L=nt.links;b=nt.nodes['Principled BSDF'];old=b.inputs['Base Color'].links[0].from_socket;tc=N(nt,'ShaderNodeTexCoord');g=N(nt,'ShaderNodeNewGeometry');sp=N(nt,'ShaderNodeSeparateXYZ');L.new(g.outputs['Normal'],sp.inputs[0]);ab=N(nt,'ShaderNodeMath',operation='ABSOLUTE');L.new(sp.outputs[0],ab.inputs[0]);mr=N(nt,'ShaderNodeMapRange');mr.inputs[1].default_value=.75;mr.inputs[2].default_value=.95;L.new(ab.outputs[0],mr.inputs[0]);nz=N(nt,'ShaderNodeTexNoise');nz.inputs['Scale'].default_value=26;nz.inputs['Detail'].default_value=5;L.new(tc.outputs['Object'],nz.inputs[0]);cr=N(nt,'ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(.50,.30,.14,1);cr.color_ramp.elements[1].color=(.80,.58,.34,1);cr.color_ramp.elements[0].position=.35;cr.color_ramp.elements[1].position=.65;L.new(nz.outputs[0],cr.inputs[0]);x=N(nt,'ShaderNodeMix',data_type='RGBA');L.new(mr.outputs[0],x.inputs[0]);L.new(old,x.inputs[6]);L.new(cr.outputs[0],x.inputs[7]);L.new(x.outputs[2],b.inputs['Base Color'])
    bake_soft(OUT,lay,M_,4,rough=.020,chip=.5,r=.088,nl=4)
if NO==5:M_=pbr('m','hinoki_planks',1.1,sat=.9,val=1.5,tint=(1,.9,.75),bump=.4,after=tone_(.82,1.15,h=(.497,.503),edge=(.88,.70,.46),ek=.55,paint=((.60,.40,.20),(.78,.62,.40))));bake_soft(OUT,crate_(top=5),M_,4,rough=.010,chip=.5,r=.012)
if NO==6:M_=pbr('m','wood_planks',1.1,sat=1.1,val=1.6,tint=(1.1,.82,.50),bump=.5,after=tone_(.68,1.25,edge=(.86,.62,.34)));bake_soft(OUT,crate_(top=4,band=True),M_,4,rough=.012,chip=.6,r=.012)
