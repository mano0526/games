# 岩：Poly Haven の スキャン（CC0）を、のれる形に ととのえる
from lib import *
reset()
def flat(o,h,k=.10,sk=0):
    """上を けずって 平らに（のれる所）。もとの でこぼこを 少しだけ のこす"""
    a=bb(o);z=a[:,2];up=z>h;a[up,2]=h+(z[up]-h)*k;setv(o,a);return o
def level(o,q=62,k=.38):
    """広い 棚：上向きの 面を ならす。のれる 高さを 0 に"""
    a=bb(o);n=np.empty(len(a)*3,'f');o.data.vertices.foreach_get('normal',n);nz=n.reshape(-1,3)[:,2];lo,hi=a.min(0),a.max(0);c=(lo+hi)/2;r=np.hypot((a[:,0]-c[0])/(hi[0]-lo[0])*2,(a[:,1]-c[1])/(hi[1]-lo[1])*2);t=(nz>.5)&(r<.8);h=np.percentile(a[t,2],q);z=a[:,2];e=(z>h-.55)&(r<1.2);w=np.clip((1.08-r)/.3,0,1);z2=np.where(e,h+(z-h)*(1-w*(1-k)),z);z2=np.where(z2>h+.16,h+.16+(z2-h-.16)*.35,z2);a[:,2]=z2-h;a[:,0]-=c[0];a[:,1]-=c[1];setv(o,a)
def get(n,ob,m,hi,sc=1.,rot=(0,0,0),mode='top',fl=None,name=None,ncol=220,k=.1,smin=None):
    o=ph(n,[ob])[0];o.data.transform(Euler([math.radians(r) for r in rot]).to_matrix().to_4x4()@Matrix.Scale(sc,4));center(o,'mid')
    if fl=='lv':level(o);dec(o,hi);paint(o,m);shade(o,60);put(name,o,mt=0,ncol=ncol);a=bb(bpy.data.objects[name]);print(name,np.round(a.min(0),2),np.round(a.max(0),2));return o
    if fl is not None:
        a=bb(o);H=a[:,2].max();flat(o,H-fl,k)
    dec(o,hi);center(o,mode);paint(o,m);shade(o,60);put(name,o,mt=0,ncol=ncol);a=bb(bpy.data.objects[name]);print(name,np.round(a.max(0)-a.min(0),2),tris(bpy.data.objects[name]));return o
get('namaqualand_boulder_03','namaqualand_boulder_03_LOD1','b03',3000,1.,(0,0,0),fl=.22,name='rkA')
get('namaqualand_boulder_04','namaqualand_boulder_04_LOD1','b04',3000,1.,(0,0,20),fl=.42,name='rkB')
get('namaqualand_boulder_05','namaqualand_boulder_05_LOD1','b05',2600,2.,(0,0,0),fl=.26,name='rkC')
get('namaqualand_boulder_02','namaqualand_boulder_02_LOD1','b02',4000,1.3,(0,0,0),fl=.35,name='rkD',ncol=300)
get('coast_land_rocks_03','coast_land_rocks_03_LOD2','clr3',5000,1.,(0,0,0),fl='lv',name='rkE',ncol=520)
get('coast_land_rocks_02','coast_land_rocks_02_LOD2','clr2',5000,1.,(0,0,0),fl='lv',name='rkF',ncol=520)
for i,(s,f) in enumerate([('rock01',.22),('rock02',.2),('rock03',.2),('rock04',.12),('rock05',.12),('rock06',.2)]):
    get('rock_moss_set_01','rock_moss_set_01_'+s,'moss1',1800,1.15,fl=f,name='ms%d'%(i+1),ncol=140)
for i,s in enumerate(['rock07','rock08','rock10','rock11','rock13']):
    get('rock_moss_set_02','rock_moss_set_02_'+s,'moss2',1500,1.2,fl=.15,name='mt%d'%(i+1),ncol=130)
# 崖：まん中が 手前（−y）を むく。奥は 岩柱の 中に うまる
for n,ob,m,hi,r in (('namaqualand_cliff_01','namaqualand_cliff_01_LOD2','cl1',9000,(0,0,0)),('namaqualand_cliff_02','namaqualand_cliff_02_LOD2','cl2',14000,(0,0,0)),('mountainside','mountainside_LOD2','msd',11000,(0,0,0)),('rock_face_01','rock_face_01','rf1',9000,(0,0,0)),('rock_face_02','rock_face_02','rf2',9000,(0,0,0))):
    get(n,ob,m,hi,1.,r,mode='mid',name={'cl1':'cfA','cl2':'cfB','msd':'cfC','rf1':'cfD','rf2':'cfE'}[m],ncol=700)
save('rocks')
