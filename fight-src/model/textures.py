"""床板・柱の絵（色＋高さ）を計算で作る → ../assets/*.jpg"""
import numpy as np,os
from PIL import Image
rng=np.random.default_rng(5);N=1024
def nz(fx,fy,seed):
    r=np.random.default_rng(seed).random((fy,fx));y=np.arange(N)/N*fy;x=np.arange(N)/N*fx;i=np.floor(y).astype(int);j=np.floor(x).astype(int);u=y-i;v=x-j;u=(u*u*(3-2*u))[:,None];v=v*v*(3-2*v)
    g=lambda a,b:r[(i+a)%fy][:,(j+b)%fx];return g(0,0)*(1-u)*(1-v)+g(1,0)*u*(1-v)+g(0,1)*(1-u)*v+g(1,1)*u*v
y,x=np.mgrid[0:N,0:N]/N;K=8;pl=np.floor(x*K).astype(int);fx=x*K%1;off=rng.random(K);cut=((y+off[pl]*1.0)%1);ln=np.floor((y+off[pl])*1).astype(int)
tone=rng.normal(0,1,(K,2))[pl,ln%2];hue=rng.normal(0,1,(K,2))[pl,ln%2]
warp=nz(16,3,1)*.9+nz(40,8,2)*.35+tone*3;ring=np.sin((fx*5.2+warp*2.1+nz(8,2,3)*2)*6.283)*.5+.5;fine=nz(512,24,4)*.6+nz(1024,48,5)*.4
kn=np.zeros((N,N))
for _ in range(9):
    cx,cy=rng.random(2);d=np.hypot((x-cx)*K*1.1,(y-cy)*K*.75);kn=np.maximum(kn,np.exp(-(d/.16)**2))
wear=nz(5,5,6)*.6+nz(18,18,7)*.4;v=.62+.13*(ring-.5)+.16*(fine-.5)+.055*tone+.16*(wear-.5)-.3*kn
gap=np.minimum(fx,1-fx);gp=np.clip(gap/.018,0,1);ce=np.minimum(cut,1-cut);gp*=np.clip(ce/.0022,0,1);nail=np.zeros((N,N))
for s in(.22,.78):
    for e in(.02,.98):nail=np.maximum(nail,(np.hypot((fx-s)/K,(cut-e))<.0042)*1.)
scr=np.clip(nz(300,14,9)-.86,0,1)*2;v=v*(.25+.75*gp)+scr*.12;v*=1-.75*nail
c=np.stack([v*.78+.02*hue,v*.55+.006*hue,v*.37-.008*hue],-1)
Image.fromarray((np.clip(c,0,1)*255).astype('u1')).save('../assets/wood.jpg',quality=84)
h=.7+.12*(fine-.5)+.08*(ring-.5)-.1*kn;h=h*np.clip(gap/.035,0,1)**.4*np.clip(ce/.004,0,1)**.4;h=h-.15*nail+.0*wear
r=np.clip(.38+.35*wear+.18*(1-fine)-.0*ring,0,1);Image.fromarray(np.stack([np.clip(h,0,1)*255,r*255,0*r],-1).astype('u1')).save('../assets/wood_hr.jpg',quality=82)
print([ (f,os.path.getsize('../assets/'+f)//1024) for f in('wood.jpg','wood_hr.jpg')])
