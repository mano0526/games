import numpy as np,subprocess,json,os,glob,re
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;rng=np.random.default_rng(5)
def T(d):return np.arange(int(d*SR))/SR
def hz(m):return 440*2**((m-69)/12)
def env(n,a,d,s=0,r=.02,g=None):# a=立ち上がり d=しぼむ速さ
    t=np.arange(n)/SR;e=np.minimum(1,t/max(a,1e-4))*(s+(1-s)*np.exp(-np.maximum(0,t-a)/d));k=min(n,int(r*SR));e[-k:]*=np.linspace(1,0,k);return e
def filt(x,f,kind='low',o=2):return sosfilt(butter(o,np.clip(np.array(f)/(SR/2),1e-4,.99),kind,output='sos'),x,axis=0)
def saw(f,t,det=0,n=24):# 角の ない のこぎり（倍音を 足す）
    f=np.asarray(f,float);ph=2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/SR if f.ndim else 2*np.pi*f*t;F=f.max() if f.ndim else f;n=int(min(n,15000/F));return sum(np.sin(ph*k*(1+det))/k for k in range(1,n+1))*.6
def pulse(f,t,w=.25,n=24):
    f=np.asarray(f,float);ph=2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/SR if f.ndim else 2*np.pi*f*t;F=f.max() if f.ndim else f;n=int(min(n,15000/F));return sum(np.sin(np.pi*k*w)*np.cos(ph*k)/k for k in range(1,n+1))*.8
def bell(f,t,d=.5,b=1):return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/(d*q)) for r,a,q in[(1,1,1),(2.0,.45*b,.6),(3.01,.25*b,.4),(4.2,.16*b,.25),(5.43,.1*b,.16)])
def noise(n):return rng.normal(size=n)*.35
def verb(x,d=1.2,wet=.2,seed=3):
    r=np.random.default_rng(seed);n=int(d*SR);ir=r.normal(size=(n,2))*np.exp(-np.arange(n)/SR*(6/d))[:,None];ir=filt(ir,[250,6500],'band',1);ir/=np.sqrt((ir**2).sum(0));y=np.zeros((len(x)+n-1,2));
    for k in(0,1):y[:,k]=fftconvolve(x[:,k],ir[:,k]);y*=wet;y[:len(x)]+=x;return y
def st(x):return np.stack([x,x],1) if x.ndim==1 else x
