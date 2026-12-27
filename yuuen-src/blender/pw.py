# 園の入れ物：置いた物・くり返す物・電球・灯り・当たり・地面の 区画 を ためる
import numpy as np,json
from mk import *
class W_:
    def __init__(s): s.st=[];s.gl=[];s.gr=[];s.fo=[];s.pf={};s.flag={};s.bufs={};s.flw=[];s.pr={};s.pg={};s.ins={};s.bulbs=[];s.lights=[];s.cols=[];s.ramps=[];s.pave=[];s.meta={}
    def put(s,m,t=(0,0,0),R=None,glass=0): # 動かない物
        o=M();o.add(m,t,R);(s.fo if glass==3 else s.gr if glass==2 else s.gl if glass else s.st).append(o);return s
    def proto(s,n,m,glass=None): s.pr[n]=m;s.ins.setdefault(n,[]);
    def pglass(s,n,m): s.pg[n]=m
    def pleaf(s,n,m): s.pf[n]=m # 葉の 板
    def fl(s,n,**k): s.flag.setdefault(n,{}).update(k) # sw 風で ゆれる / sh 影 0〜2 / far この距離で 消す
    def inst(s,n,t,ry=0,sc=1,tint='#ffffff',R=None):
        A=(rotY(ry) if R is None else R)*sc;s.ins.setdefault(n,[]).append([*A[0],t[0],*A[1],t[1],*A[2],t[2],*hexc(tint)])
    # 電球：色の番号 c、組 g（光り方）、ならび p（0〜1）、大きさ
    def bulb(s,p,c=0,g=0,ph=0.,r=.032): s.bulbs.append([*p,c,g,ph,r])
    def bulbs_on(s,path,step,c=0,g=0,r=.032,ph0=0):
        path=np.asarray(path,float);l=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))]);n=max(1,int(l[-1]/step))
        for i in range(n+1):
            q=[np.interp(l[-1]*i/n,l,path[:,k]) for k in range(3)];s.bulb(q,c[i%len(c)] if isinstance(c,(list,tuple)) else c,g,(ph0+i)%64/64,r)
    # 灯り：場所・色・強さ(cd くらい)・届く はんい。d＝下向きの 灯り（1 で 下半分だけ）
    def light(s,p,col='#ffd9a0',I=60,r=16,d=0.,g=0): c=hexc(col)**2.2;s.lights.append(dict(p=[round(float(v),2) for v in p],c=(c/max(c.max(),1e-3)*I).round(3).tolist(),r=r,d=d,g=g))
    # 当たり：箱（まん中x,z・半分の はば・向き・下と上）、円柱
    def cbox(s,x,z,hx,hz,y0=0,y1=3,ry=0,k=0): s.cols.append([0,round(x,3),round(z,3),round(hx,3),round(hz,3),round(ry,4),round(y0,2),round(y1,2),k])
    def ccyl(s,x,z,r,y0=0,y1=3,k=0): s.cols.append([1,round(x,3),round(z,3),round(r,3),0,0,round(y0,2),round(y1,2),k])
    # 坂・階段：まん中・半分のはば・向き。z- の はし y0 → z+ の はし y1（向きを かける前）
    def ramp(s,x,z,hx,hz,y0,y1,ry=0): s.ramps.append([round(v,3) for v in (x,z,hx,hz,ry,y0,y1)])
PAL=dict(cream='#efe2c8',white='#f4f0e6',teal='#1f7f80',coral='#cf4a38',must='#dba02c',navy='#1f3352',pink='#e29aa0',sky='#7fb4c9',mint='#8cc2a8',plum='#6b3a5c',gold='#c9952f',wood='#8a6844',iron='#2b2f35',green='#3b6b45',lav='#a79acb',orange='#dd7a35',brown='#5a3c28')
BULB=['#ffc67a','#ff5a48','#5ec8ff','#ffe27a','#7dff9c','#ff8fd0','#ffffff','#ff9a3c'] # 電球の 色
import os
SG=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sign.json')))
SM=Mt('planks',emi=5)
# 看板の 絵を 貼った 板。c＝まん中、h＝高さ（はばは 絵の 比）、+z 向き。glow 夜の 明るさ、w はげ
def sign(m,n,c,h,R=None,glow=.5,wear=.35,back=None,w=None,th=.05,frame=None):
    u0,v0,u1,v1,a=SG[n];b=w or h*a;P=[[-b/2,-h/2,0],[b/2,-h/2,0],[b/2,h/2,0],[-b/2,h/2,0]];k=SM(wear=wear);k.c=np.array([glow,glow,glow])
    with m.at(c,R):
        m.raw(P,np.tile([0,0,1.],(4,1)),[[u0,v1],[u1,v1],[u1,v0],[u0,v0]],[[0,1,2],[0,2,3]],k)
        if back: m.box((0,0,-th/2-.004),(b,h,th),back,.008)
        if frame:
            t=.05
            for y in (h/2,-h/2): m.box((0,y,-.01),(b+2*t,t,.09),frame,.01)
            for x in (b/2,-b/2): m.box((x,0,-.01),(t,h,.09),frame,.01)
    return b
def quad(m,P,n,mt,uv=None,**k):
    P=np.asarray(P,float);
    if uv is None: B=basis(n);uv=P@B[:,:2]*mt.u
    F=[[0,1,2],[0,2,3]];F=F if np.cross(P[1]-P[0],P[2]-P[0])@np.asarray(n,float)>0 else [[0,2,1],[0,3,2]];return m.raw(P,np.tile(np.asarray(n,float),(4,1)),uv,F,mt,**k)
# 穴の あいた 壁（z=0、+z 向き）。hs＝[(x0,x1,y0,y1)…]、奥行き d の ふち
def wall(m,x0,x1,y0,y1,hs,mt,d=.16,rv=None):
    xs=sorted({x0,x1}|{v for h in hs for v in h[:2]});ys=sorted({y0,y1}|{v for h in hs for v in h[2:4]});rv=rv or mt
    for a,b in zip(xs,xs[1:]):
        for c,e in zip(ys,ys[1:]):
            cx,cy=(a+b)/2,(c+e)/2
            if any(h[0]<cx<h[1] and h[2]<cy<h[3] for h in hs): continue
            quad(m,[(a,c,0),(b,c,0),(b,e,0),(a,e,0)],(0,0,1),mt)
    for a,b,c,e in [h[:4] for h in hs]:
        quad(m,[(a,c,0),(a,e,0),(a,e,-d),(a,c,-d)],(1,0,0),rv);quad(m,[(b,c,0),(b,e,0),(b,e,-d),(b,c,-d)],(-1,0,0),rv);quad(m,[(a,e,0),(b,e,0),(b,e,-d),(a,e,-d)],(0,-1,0),rv);quad(m,[(a,c,0),(b,c,0),(b,c,-d),(a,c,-d)],(0,1,0),rv)
# しま もようの 布の ひさし：はば w、出 d、下がり h。(0,0,0)＝壁の 上はし まん中
def awning(m,w,d,h,c1,c2,n=9,val=.22,seg=6,wear=.0):
    t=np.linspace(0,1,seg);z=d*t;y=-h*t-.10*np.sin(t*np.pi)*-1*.35
    for i in range(n):
        a,b=-w/2+w*i/n,-w/2+w*(i+1)/n;mt=Mt('canvas',PAL.get(c1,c1) if i%2==0 else PAL.get(c2,c2));P=np.stack([np.stack([np.full(seg,a),y,z],1),np.stack([np.full(seg,b),y,z],1)],1);m.grid(P,mt,flip=False)
        k=np.linspace(0,1,7);e=np.stack([a+(b-a)*k,-h-val*(.72+.28*np.sin(k*np.pi)),np.full(7,d+.01)],1);u=np.stack([a+(b-a)*k,np.full(7,-h),np.full(7,d)],1);m.grid(np.stack([u,e]),mt)
    fr=Mt('paint','#3a3d40',wear=.4)
    for x in (-w/2+.03,w/2-.03): m.rod((x,-h-.01,d-.02),(x,-h*1.05,0.02),.012,fr,6);m.rod((x,-.03,0.02),(x,-h-.02,d-.02),.012,fr,6)
    m.rod((-w/2,-h-.012,d-.02),(w/2,-h-.012,d-.02),.013,fr,6)
