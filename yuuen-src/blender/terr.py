# 地面の 高さと 道の 区画（ほかの部品も ここを 見る）
import numpy as np
from shapely.geometry import box,Point,Polygon,LineString,MultiPolygon
from shapely.ops import unary_union as UU
from shapely import contains_xy,distance,points
rd=lambda p,a=3,b=2:p.buffer(a).buffer(-a-b).buffer(b)
def path(pts,w):
    from mk import spline
    q=spline([(x,0,z) for x,z in pts],10);return LineString([(a[0],a[2]) for a in q]).buffer(w/2,cap_style=2)
PLZ=Point(0,0).buffer(24,64)
STREET=box(18,-9.15,90,9.15);GATE=box(86,-17,113,17)
AVE=box(-58,-8.6,-18,8.6);MID=UU([box(-54,-13.6,-27,13.6),box(-48,-16.4,-30,-13)]);WHEEL=box(-95,-23,-54,23)
DECK=box(-104.2,-36,-94,99)
ST_F=box(-21,-33.2,17,-26.5);NPATH=box(-6.5,-31,4.5,-18)
SPATH=box(-5,18,5,38);CAR=Point(0,50).buffer(15.5,48)
KPATH=box(12,45,27,55);HPATH=path([(-10,50),(-24,51),(-36,56),(-46,57)],6);HF=box(-58,48,-42,68)
SP2=path([(-54,60),(-68,68),(-82,72),(-97,72)],5);BK=path([(6,64),(4,78),(-16,88),(-44,86),(-60,80),(-70,70)],3.4)
EP=path([(20,14),(34,16),(52,15.5),(74,16),(88,14)],4.2) # 店の裏の 道
def _trk():
    from mk import spline
    q=spline([(41.4,54,0),(41.4,38,0),(46,30.2,0),(58,28.6,0),(74,29.6,0),(89,28.8,0),(97.2,35,0),(97,46,0),(95.6,58,0),(98.4,72,0),(96,85.5,0),(86,91.4,0),(74,89,0),(67.4,79,0),(66.6,66,0),(65.4,53,0),(69,43,0),(78,40.4,0),(85.4,46.4,0),(85,57.5,0),(77.4,66.6,0),(65,71.6,0),(56.4,78.6,0),(51.6,87.6,0),(44,87.4,0),(41.2,78,0),(41.4,66,0)],24,loop=True);return q[:,:2]
TRK=_trk();TW=3.3 # カートの 道の まん中の 線・半分の はば
KART=UU([Polygon(TRK).exterior.buffer(TW+1.5) if Polygon(TRK).is_valid else LineString(np.vstack([TRK,TRK[:1]])).buffer(TW+1.5),box(26.5,42,40,59)]).buffer(1.5).buffer(-1.5)
PAVE=rd(UU([PLZ,STREET,GATE,AVE,MID,WHEEL,ST_F,NPATH,SPATH,CAR,KPATH,HPATH,HF,SP2,BK]),3.2,1.0).difference(DECK)
LAND=box(-104.2,-107,116,107)
ALLP=UU([PAVE,DECK,KART])
def nz(x,z,s=0):
    x=np.asarray(x,float);z=np.asarray(z,float);return (np.sin(x*.113+s)*np.cos(z*.131+s*2)+.6*np.sin(x*.27+z*.19+s)+.4*np.sin(z*.41-x*.33+s*3))/2
def shore(z): # 浜（北）の 水ぎわの x
    return -99.+2.2*np.sin(np.asarray(z)*.11)+1.2*np.sin(np.asarray(z)*.31+1)
def H(x,z):
    x=np.asarray(x,float);z=np.asarray(z,float);d=distance(points(x,z),ALLP);k=np.clip(d/7,0,1);k=k*k*(3-2*k);h=k*(.45+.75*np.clip(nz(x,z)+.35,0,2))
    # コースターの 下は 平らめ
    c=np.clip((-z-34)/6,0,1)*np.clip((z+92)/4,0,1);h=h*(1-.75*c)
    # まわりの 丘
    o=np.maximum(np.maximum(np.abs(z)-104,x-114),0);h=h+np.clip(o/90,0,1)**1.5*(26+16*nz(x*.25,z*.25,2))+np.clip(o/260,0,1)**2*45*(1+.5*nz(x*.1,z*.1,4))
    s=shore(z);b=np.maximum(np.clip((-z-33)/4,0,1),np.clip((s-x-2)/8,0,1));sl=np.clip((s-x)/26,0,1);h=np.where(z<-33,h*np.clip((x-s+6)/8,0,1)-b*(sl**.75)*8.5,h)
    h=np.where((z>=-33)&(x<-104.2),-8.5,h);h=np.where((z>104)&(x<-104.2+(z-104)*.2),np.minimum(h,-8.5*np.clip((-104.2+(z-104)*.2-x)/14,0,1)+h*.2),h)
    return h
SEA=-2.3
