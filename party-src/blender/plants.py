# 葉・草・花の部品
from lib import *
def leafmat(n,c1,c2,tr=.35,v=.5):
    def f(t):
        r=t.rnd();c=t.mix(r,srgb(c1),srgb(c2));h=t.new('ShaderNodeSeparateXYZ');t.set(h,0,t.new('ShaderNodeTexCoord').outputs['UV']);c=t.mix(t.m('MULTIPLY',t.ramp(h.outputs[1],.7,.0),v),c,t.hsv(c,.5,1.1,.40));b=t.new('ShaderNodeBsdfTranslucent');t.set(b,0,t.hsv(c,.49,1.1,1.25));mx=t.new('ShaderNodeMixShader');t.set(mx,0,tr);t.l.new(t.b.outputs[0],mx.inputs[1]);t.l.new(b.outputs[0],mx.inputs[2]);t.l.new(mx.outputs[0],t.o.inputs[0]);return {'Base Color':c,'Roughness':.55,'Specular IOR Level':.25}
    return mat(n,f)
def tuft(n,h,sp,seed,w=.045):
    r=np.random.RandomState(seed);v=[];f=[];uv=[]
    for i in range(n):
        a=r.uniform(0,6.28);o=np.array([r.normal(0,sp),r.normal(0,sp)]);le=np.array([math.cos(a),math.sin(a)])*r.uniform(.1,.6)*h;hh=h*r.uniform(.6,1.1);pd=np.array([-math.sin(a),math.cos(a)])*w;b=len(v)
        for k,q in((0,1.),(.5,.8),(1,0.)):
            c=o+le*k*k;v+=[(c[0]-pd[0]*q,c[1]-pd[1]*q,hh*k*(1-.12*k)),(c[0]+pd[0]*q,c[1]+pd[1]*q,hh*k*(1-.12*k))]
        for k in range(2):f.append((b+2*k,b+2*k+1,b+2*k+3,b+2*k+2));uv+=[(0,k*.5),(1,k*.5),(1,k*.5+.5),(0,k*.5+.5)]
    return mesh('tuft',v,f,uv)
def flower(col,cen,h,seed,k=6,rs=.13):
    r=np.random.RandomState(seed);v=[];f=[];uv=[];mi=[]
    for q in range(3):
        o=np.array([r.normal(0,.16),r.normal(0,.16)]);hh=h*r.uniform(.8,1.15);b=len(v);v+=[(o[0]-.015,o[1],0),(o[0]+.015,o[1],0),(o[0]+.015,o[1],hh),(o[0]-.015,o[1],hh)];f.append((b,b+1,b+2,b+3));uv+=[(0,0),(1,0),(1,1),(0,1)];mi.append(0)
        tl=np.array([r.normal(0,.25),-.45+r.normal(0,.2),1.]);tl/=np.linalg.norm(tl);ux=np.cross([0,1,0],tl);ux/=np.linalg.norm(ux);uy=np.cross(tl,ux);C=np.array([o[0],o[1],hh])
        for j in range(k):
            a=j/k*6.283;d0=ux*math.cos(a)+uy*math.sin(a);d1=-ux*math.sin(a)+uy*math.cos(a);b=len(v);v+=[C,C+d0*rs*.6+d1*rs*.38+tl*.03,C+d0*rs+tl*.045,C+d0*rs*.6-d1*rs*.38+tl*.03];f.append((b,b+1,b+2,b+3));uv+=[(0,.4),(1,.8),(0,1),(1,.8)];mi.append(1)
        b=len(v);v+=[C+tl*.03+(ux*math.cos(a)+uy*math.sin(a))*rs*.24 for a in np.linspace(0,6.283,7)[:-1]]+[C+tl*.07];f+=[(b+j,b+(j+1)%6,b+6) for j in range(6)];uv+=[(0,1)]*18;mi+=[2]*6
    m=mesh('fl',v,f,uv,True,mi);[m.materials.append(x) for x in(leafmat('stem','#7cbf3a','#4f9a34',.3,.5),leafmat('p'+col,col,col,.35,.25),leafmat('c'+cen,cen,cen,.1,.2))];return m
