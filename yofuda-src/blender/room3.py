# 奥の個室（1対1の 勝負の部屋。金屏風）を 作る。 W=作業場所 python3 room3.py   ← 道具は room.py の 前半を そのまま 使う
import os,sys;sys.argv=[sys.argv[0],'3'];_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'room.py')).read();exec(_s[:_s.index("WL=['brick'")])
T['byobu']=('byobu',1,(.667,.667,.667),1,0,1.);T['navy']=('clay_plaster',2.1,(.17,.225,.31),1,0,1.);H=2.72;X=2.35;Y0,Y1=-2.35,2.55
# 床：畳の まわりに 板。天井：棹ぶち
box('planks',-X,X,Y0,Y1,-.05,0,0)
box('wool',-1.75,1.75,-1.72,1.62,-.002,.012,.004)
box('wal2',-X,X,Y0,Y1,H,H+.05,0)
for i in range(9):x=-X+.25+i*(2*X-.5)/8;box('lat',x-.018,x+.018,Y0,Y1,H-.035,H,.004,1)
for y in(-1.0,1.0):box('wal',-X,X,y-.06,y+.06,H-.12,H-.03,.008,0)
# 壁：紺の 土壁と 低い 腰板、黒い 柱
def wl(a,b,fix,hz,inn):
    def bx(m,s,e,d0,d1,z0,z1,bv=.004,ax=None):
        lo,hi=sorted((fix+inn*d0,fix+inn*d1));return box(m,s,e,lo,hi,z0,z1,bv,ax) if hz else box(m,lo,hi,s,e,z0,z1,bv,ax)
    bx('navy',a,b,-.10,0,.62,H,0);bx('wal',a,b,-.1,-.012,0,.62,0,0 if hz else 1);bx('wal',a,b,-.02,.03,.60,.66,.008);bx('wal',a,b,-.02,.026,0,.13,.006);n=int((b-a)/.075)
    for i in range(n+1):q=a+(b-a)*i/n;bx('lat',max(a,q-.011),min(b,q+.011),-.012,.012,.13,.60,.003,2)
    bx('wal',a,b,-.02,.045,H-.16,H-.03,.01)
wl(-X,X,Y1,1,-1);wl(-X,X,Y0,1,1);wl(Y0,Y1,-X,0,1);wl(Y0,Y1,X,0,-1)
for x in(-X+.05,X-.05):
    for y in(Y1-.05,Y0+.05,.35):box('wal',x-.055,x+.055,y-.055,y+.055,0,H,.012,2)
# 金屏風：6曲。1面 62cm×1.72m、じぐざぐに 立つ
pw,ph_=.60,1.70;px,py=-1.735,2.17
for i in range(6):
    an=(1 if i%2 else -1)*.26;dx,dy=math.cos(an)*pw,math.sin(an)*pw;bm=bmesh.new();u=bm.loops.layers.uv.verify();V=[bm.verts.new((px+dx*a,py+dy*a,.03+b*ph_)) for a,b in((0,0),(1,0),(1,1),(0,1))];f=bm.faces.new(V)
    for l,(a,b) in zip(f.loops,((0,0),(1,0),(1,1),(0,1))):l[u].uv=((i+.035+a*.93)/6,.02+b*.96)
    bm.normal_update();me=bpy.data.meshes.new('byobu');bm.to_mesh(me);bm.free();obj(me,'byobu')
    M=Matrix.Translation((px+dx/2,py+dy/2,0))@Matrix.Rotation(an,4,'Z')
    for q in((-pw/2,pw/2,.004,.020,0,ph_+.06),):
        o=box('black',q[0],q[1],q[2],q[3],q[4],q[5],.003);o.data.transform(M)
    for q in((-pw/2,-pw/2+.02,0,ph_+.06),(pw/2-.02,pw/2,0,ph_+.06),(-pw/2,pw/2,.0,.03),(-pw/2,pw/2,ph_+.03,ph_+.06)):
        o=box('black',q[0],q[1],-.012,.006,q[2],q[3],.003);o.data.transform(M)
    for z in(.35,ph_-.25):
        o=box('brass',-pw/2,-pw/2+.035,-.015,-.010,z,z+.05,.002);o.data.transform(M)
    px+=dx;py+=dy
# 行灯：左右に 1つずつ
def andon(x,y,s=1.,p=15,rot=0.):
    w=.15*s;h=.62*s;L=[box('shoji2',-w+.008,w-.008,-w+.008,w-.008,.10,h-.03,0)]
    for a in(-w,w):
        for b in(-w,w):L.append(box('lat',a-.012,a+.012,b-.012,b+.012,0,h+.03,.003,2))
    for z in(.085,h-.03):
        L+=[box('lat',-w,w,b-.009,b+.009,z,z+.02,.002,0) for b in(-w,w)]+[box('lat',a-.009,a+.009,-w,w,z,z+.02,.002,1) for a in(-w,w)]
    for k in range(1,3):
        q=-w+2*w*k/3;L+=[box('lat',q-.004,q+.004,b-.006,b+.006,.10,h-.03,.0,2) for b in(-w,w)]+[box('lat',a-.006,a+.006,q-.004,q+.004,.10,h-.03,.0,2) for a in(-w,w)]
    for z in(.24*s,.40*s):L+=[box('lat',-w,w,b-.006,b+.006,z,z+.008,0,0) for b in(-w,w)]+[box('lat',a-.006,a+.006,-w,w,z,z+.008,0,1) for a in(-w,w)]
    M=Matrix.Translation((x,y,0))@Matrix.Rotation(rot,4,'Z')
    for o in L:o.data.transform(M)
    for dx,dy in((0,-.27),(.27*(-1 if x>0 else 1),0)):light(x+dx*s,y+dy*s,.36*s,p*.5,(1.,.60,.29),.10)
andon(-1.98,1.50,1.15,17,.25);andon(1.98,1.42,1.15,17,-.3)
# 床の間がわり：右の 飾り棚と 花入れ、左に 茶の道具
ph('chinese_cabinet',2.02,.0,0,-math.pi/2,.62);ph('antique_ceramic_vase_01',2.02,-.12,1.30*.62/.92,0,.62)
ph('chinese_console_table',-2.02,.1,0,math.pi/2,.80);ph('tea_set_01',-2.02,.1,.53,math.pi/2,.8);ph('brass_vase_01',-2.02,.72,.53,0,.6)
box('scroll',2.29,2.30,-.40,.36,1.35,2.25,0) if 0 else None
ph('ceramic_vase_03',-1.98,2.2,0,0,2.4)
# 間接光：屏風の 上と、天井の すみ
for x in(-1.1,0,1.1):light(x,1.72,2.45,7.5,(1.,.72,.42),.10)

light(-1.7,-1.4,2.2,6,WARM,.2);light(1.7,-1.4,2.2,6,WARM,.2)
json.dump(dict(k=3,L=[[round(v,3) for v in l] for l in LI],H=H,em={n:[round(v*m['em'],3) for v in m['c']] for n,m in MT.items() if m.get('em')},mt={n:[list(m['c']),m['r'],m['me']] for n,m in MT.items() if 'me' in m.keys()}),open(f'{W}/room3.json','w'))
bpy.ops.wm.save_as_mainfile(filepath=f'{W}/room3.blend');print('奥の個室 物',len(bpy.data.objects),'灯り',len(LI))
