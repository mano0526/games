# 園を 組み立てて 書き出す： python park.py 出力先
import sys,time,json,gzip,os
from pw import *
O=sys.argv[1];os.makedirs(O,exist_ok=True);W=W_();t0=time.time()
import importlib
for n in (sys.argv[2].split(',') if len(sys.argv)>2 else ['p_wheel','p_coaster','p_ground','p_town','p_prop']):
    importlib.import_module(n).make(W);print(n,round(time.time()-t0,1),'秒',len(W.st),flush=True)
# ---- ます目（40m）ごとに まとめる
CELL=40.
def pack(ms): 
    a=[m.fin() for m in ms];o=0;F=[]
    for x in a: F.append(x[5]+o);o+=len(x[0])
    return [np.concatenate([x[i] for x in a]) for i in range(5)]+[np.concatenate(F)]
buf=[];off=0;J=dict(cell=[],proto={},inst={},cols=W.cols,ramps=W.ramps,lights=W.lights,meta=W.meta)
def wr(a):
    global off
    b=a.tobytes();b+=b'\0'*(-len(b)%4);buf.append(b);r=[off,len(a) if a.ndim==1 else a.size];off+=len(b);return r
def emit(P,N,U,C,A,F):
    P=P.astype('<f4');n=np.clip(np.round(N*127),-127,127).astype('i1');e=np.clip(np.round(A[:,3]*127),0,127).astype('i1');n=np.c_[n,e]
    c=np.clip(C*255+.5,0,255).astype('u1');a=np.c_[A[:,0],np.clip(A[:,1]*127+128,0,255),np.where(A[:,2]>=2,200+(A[:,2]-2)*4,np.clip(A[:,2],0,1)*100),np.zeros(len(A))].round().astype('u1')
    lo=P.min(0);hi=P.max(0);I=F.astype('<u4').ravel()
    return dict(p=wr(P.ravel()),n=wr(n.ravel()),u=wr(U.astype('<f4').ravel()),c=wr(c.ravel()),a=wr(a.ravel()),i=wr(I),lo=lo.round(2).tolist(),hi=hi.round(2).tolist())
tot=0
for gl,L in ((0,W.st),(1,W.gl),(2,W.gr),(3,W.fo)):
    D={}
    for m in L:
        P=m.fin()[0];c=(P.min(0)+P.max(0))/2;D.setdefault((int(c[0]//CELL),int(c[2]//CELL)),[]).append(m)
    for k,ms in sorted(D.items()): x=pack(ms);e=emit(*x);e['g']=gl;J['cell'].append(e);tot+=len(x[5])
for n,m in W.pr.items(): J['proto'][n]=[emit(*m.fin()) if m.n else None,emit(*W.pg[n].fin()) if n in W.pg else None,emit(*W.pf[n].fin()) if n in W.pf else None,W.flag.get(n,{})];print(' ',n,m.tris,'x',len(W.ins.get(n,[])))
for n,l in W.ins.items():
    if l: J['inst'][n]=wr(np.array(l,'<f4').ravel())
for n,a in W.bufs.items(): J[n]=wr(a)
J['bulbs']=wr(np.array(W.bulbs or [[0]*7],'<f4').ravel())
open(O+'/w.bin','wb').write(b''.join(buf));json.dump(J,open(O+'/w.json','w'),separators=(',',':'),default=lambda o:o.tolist());print('動かない物',tot,'三角',off/1e6,'MB 電球',len(W.bulbs),'灯り',len(W.lights),round(time.time()-t0,1),'秒')
