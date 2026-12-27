# 空の神殿：白い 大理石（arch.py の 道具を 使う）
import os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'arch.py')).read();i=src.index("curve('twA'");exec(src[:i]);
def part(a,b):s=src.index(a);return src[s:src.index(b,s)]
exec(part("# ---- 床：","floor('flA'"));exec(part("# ---- 階段：","stair('stA'"));exec(part("# ---- アーチ：","arch('arA'"));exec(part("# ---- 柱（みぞ","column('clA'"))
M='marble'
floor('mfA',2.5,2.0,M,13,mt=8,cut=.0,lo=1.0,hi=1.3);floor('mfB',4.4,2.6,M,14,mt=8,cut=.0,lo=1.0,hi=1.5);floor('mfC',1.5,1.5,M,15,mt=8,cut=0,lo=.7,hi=.8);floor('mfD',9.2,8.0,M,16,mt=8,cut=0,lo=1.4,hi=1.8);stair('msA',M,8,17);arch('maA',M,8,19)
column('mcA',M,8,5.0,.44);column('mcB',M,8,5.0,.44,2,7)
# 屋根の けた（柱の 上に のる。長さ 4.4、上 z=0）
r=random.Random(5);L=[((x+w/2-2.2,0,-.26),(w-.01,.95,.52),None) for x,w in split(r,4.4,1.3,1.7)]+[((x+w/2-2.3,0,-.60),(w-.01,.80,.18),None) for x,w in split(r,4.6,1.2,1.7)]+[((-2.2+.36*i+.2,-.50,-.36),(.17,.05,.24),None) for i in range(12)];o=blocks(L,M,'mbA',.015,.004,seed=5);put('mbA',o,col=cbox((4.4,.95,.7),(0,0,-.35)),mt=8,nlo=.5)
# 金の 輪（回る。上 z=0。外 3.6 内 2.5）：星見の 台
def ringp(name,R1,R0,th):
    n=72;pr=[(R0,-.02),(R0+.05,.0),(R1-.05,0),(R1,-.02),(R1+.06,-.09),(R1,-th),(R0,-th),(R0-.05,-.09)];vs=[];fs=[];uv=[];k=len(pr)
    for i in range(n):
        a=i/n*math.tau
        for r_,z in pr:vs.append((r_*math.cos(a),r_*math.sin(a),z))
    for i in range(n):
        for j in range(k):
            i2=(i+1)%n;j2=(j+1)%k;fs.append((i*k+j,i2*k+j,i2*k+j2,i*k+j2)[::-1]);U=lambda x,y:(x*math.tau*3*.25/n*1.,y*.13);uv+=[U(i,j),U(i+1,j),U(i+1,j+1),U(i,j+1)][::-1]
    o=mesh(name,vs,fs,'gold',uv);shade(o,30);O=[o]
    for i in range(24):# 目もり
        a=i/24*math.tau;l=.7 if i%6==0 else .4;q=blocks([(((R0+R1)/2*math.cos(a),(R0+R1)/2*math.sin(a),.008),(l,.05,.03),Rz(a))],'bronze','q',.006,.0,seed=i);O.append(q)
    for a in(0,math.pi/2,math.pi,math.pi*1.5):O.append(blocks([((R0*.5*math.cos(a),R0*.5*math.sin(a),-.11),(R0,.16,.12),Rz(a))],'gold','q',.03,.0,seed=3))
    O.append(lathe([(0,.55),(.05,.52),(.08,.42),(.20,.30),(.26,.12),(.24,-.05),(.34,-.12),(.30,-.5),(.12,-.8),(.05,-1.3),(0,-1.5)],'gold'));o=join(O,name)
    K=28;v=[];f=[]
    for i in range(K):
        a=i/K*math.tau
        for r_,z in((R0,0),(R1,0),(R1,-th),(R0,-th)):v.append((r_*math.cos(a),r_*math.sin(a),z))
    for i in range(K):
        for j in range(4):i2=(i+1)%K;j2=(j+1)%4;f.append((i*4+j,i2*4+j,i2*4+j2,i*4+j2)[::-1])
    K2=len(v)
    c=mesh('c',v,f);c=join([c,cbox((R0*2,.16,.1),(0,0,-.11)),cbox((.16,R0*2,.1),(0,0,-.11))],'c');put(name,o,col=c,mt=7,nlo=.5,ncol=400)
ringp('rgA',3.5,2.2,.18)
# 灯り台・大きな 鐘
o=lathe([(0,.02),(.34,.02),(.36,.10),(.20,.18),(.10,.30),(.08,.95),(.14,1.02),(.10,1.08),(.20,1.16),(.42,1.30),(.46,1.42),(.42,1.42),(.30,1.32),(0,1.28)],'bronze',name='lpA');put('lpA',o,mt=7,ncol=50)
o=lathe([(0,.0),(.10,.0),(.30,-.04),(.44,-.18),(.52,-.45),(.58,-.9),(.68,-1.25),(.84,-1.48),(.86,-1.56),(.78,-1.56),(.62,-1.3),(.45,-.6),(0,-.2)],'bronze',56,'blA',3.);q=lathe([(0,.35),(.06,.35),(.12,.22),(.10,.02),(0,-.02)],'bronze',16);t=lathe([(.0,-.9),(.03,-.9),(.03,-1.5),(.13,-1.6),(.13,-1.74),(0,-1.82)],'iron',16);o=join([o,q,t],'blA');put('blA',o,mt=7,ncol=80)
# 像（スキャン。CC0）を 白い石に
def stat(n,ob,name,H,tri):
    try:
        o=ph(n,[ob])[0];a=bb(o);k=H/(a[:,2].max()-a[:,2].min());o.data.transform(Matrix.Scale(k,4));center(o,'bot');dec(o,tri);paint(o,{'gothic_statue':'stt','horse_head':'hrs','marble_bust_01':'bst'}[n]);shade(o,60);put(name,o,mt=8,ncol=90);print(name,bb(o).max(0)-bb(o).min(0))
    except Exception as e:print('NG',n,e)
import bpy as _b
def objs(n):
    with bpy.data.libraries.load(f'{PH}/m/{n}/{n}.blend') as (a,b):return list(a.objects)
for n,nm,H,t in(('gothic_statue','sttA',2.6,6000),('horse_head','sttB',1.9,5000),('marble_bust_01','sttC',1.1,4000)):
    O=objs(n);print(n,O);q=[x for x in O if 'LOD1' in x] or [x for x in O if 'LOD0' in x] or O;stat(n,q[0],nm,H,t)
save('temple')
