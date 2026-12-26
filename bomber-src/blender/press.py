# 時間切れ前に 落ちてくる 石（どの舞台でも 使う）。1こ×2種
from softlib import *
reset(9)
def after(nt,L,b,c,tc,h):
    at=N(nt,'ShaderNodeAttribute',attribute_name='Col');sp=N(nt,'ShaderNodeSeparateColor');L.new(at.outputs[0],sp.inputs[0]);e=N(nt,'ShaderNodeMix',data_type='RGBA');e.inputs[7].default_value=(.52,.50,.47,1);ml=N(nt,'ShaderNodeMath',operation='MULTIPLY');ml.inputs[1].default_value=.8;L.new(sp.outputs[0],ml.inputs[0]);L.new(ml.outputs[0],e.inputs[0]);L.new(c,e.inputs[6]);return e.outputs[2]
M_=pbr('pst',sys.argv[2],.9,sat=.55,val=.62,tint=(.92,.95,1.08),bump=.9,after=after)
def shape(p,n,d,i,v,s,q):
    # 上の面に 丸い ほりこみ
    r=np.hypot(p[:,0],p[:,1]);u=np.clip(n[:,2],0,1);g=np.exp(-((r-.27)/.022)**2)+np.exp(-((np.maximum(abs(p[:,0]),abs(p[:,1]))-.375)/.018)**2)+np.where(r<.15,.8,0);s_=np.clip(np.maximum(abs(n[:,0]),abs(n[:,1])),0,1);b=np.exp(-((p[:,2]-.12)/.02)**2)+np.exp(-((p[:,2]-.80)/.02)**2);return p,d-.026*g*u-.02*b*s_
bake_soft(sys.argv[1],lambda v:[((0,0,0),(0,0,0),(.95,.95,.92))],M_,2,rough=.022,chip=1.,r=.035,nh=130,nl=6,res=768,shape=shape)
