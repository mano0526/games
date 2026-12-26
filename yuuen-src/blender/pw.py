# 園の入れ物：置いた物・くり返す物・電球・灯り・当たり・地面の 区画 を ためる
import numpy as np,json
from mk import *
class W_:
    def __init__(s): s.st=[];s.gl=[];s.gr=[];s.pr={};s.pg={};s.ins={};s.bulbs=[];s.lights=[];s.cols=[];s.ramps=[];s.pave=[];s.meta={}
    def put(s,m,t=(0,0,0),R=None,glass=0): # 動かない物
        o=M();o.add(m,t,R);(s.gr if glass==2 else s.gl if glass else s.st).append(o);return s
    def proto(s,n,m,glass=None): s.pr[n]=m;s.ins.setdefault(n,[]);
    def pglass(s,n,m): s.pg[n]=m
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
