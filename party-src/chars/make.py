# 形の式 → 面（点・向き・骨の重み・色の境目までの距離）。 使い方：python make.py 出力先 [名前…]
import sys,json,struct,time,numpy as np
from skimage.measure import marching_cubes
import cast
from cast import *
VX=.0115
def mesh(f,lo,hi,vx):
    n=np.ceil((hi-lo)/vx).astype(int)+1;ax=[lo[i]+np.arange(n[i])*vx for i in range(3)]
    G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(np.float32);d=np.empty(G.shape[:3],np.float32)
    for i in range(0,n[0],24):d[i:i+24]=f(G[i:i+24])
    if d.min()>0:return None
    w=np.argwhere(d<vx*2);return marching_cubes(d,0,spacing=(vx,)*3)
def grad(f,P,e=.0012):
    g=np.stack([f(P+np.eye(3,dtype=np.float32)[i]*e)-f(P-np.eye(3,dtype=np.float32)[i]*e) for i in range(3)],-1)/(2*e);return g
def run(id,out):
    m=make(id);lo=V(-.52,-.03,-.62);hi=V(.52,1.40,.46);meta=dict(parts=[]);blob=b'';tot=0
    for p in m['parts']:
        f=p['f'];thin=p['n'] in('fin','wing','tassel','beak','horn','bell','goggle','shell','leaf','strap');vx=VX*(.72 if thin else 1)
        # 粗く探して はんいを しぼる
        c=.03;n=np.ceil((hi-lo)/c).astype(int)+1;G=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*c for i in range(3)],indexing='ij'),-1).astype(np.float32);d=f(G);w=np.argwhere(d<c*1.2);l2=lo+(w.min(0)-1)*c;h2=lo+(w.max(0)+1)*c
        r=mesh(f,l2.astype(np.float32),h2.astype(np.float32),vx);v,t,_,_=r;v=(v+l2).astype(np.float32)
        for _ in range(3):  # 式の面へ ぴったり寄せる
            g=grad(f,v);g2=np.maximum((g*g).sum(-1),.08);s=f(v)/g2;v=v-np.clip(s,-vx*.5,vx*.5)[:,None]*g
        g=grad(f,v,.0025);N=g/np.maximum(np.linalg.norm(g,axis=-1,keepdims=True),1e-6)
        a,b,c_=v[t[:,0]],v[t[:,1]],v[t[:,2]];fn=np.cross(b-a,c_-a)
        if ((fn*N[t[:,0]]).sum(-1)).mean()<0:t=t[:,[0,2,1]]
        bad=np.linalg.norm(fn,axis=-1)<1e-9;t=t[~bad]
        if p['bone'] is None:
            D=np.stack([h(v) for _,h in m['groups']],-1);bi=np.array([k for k,_ in m['groups']])
            W=np.exp(-np.maximum(D-D.min(-1,keepdims=True),0)/.018);full=np.zeros((len(v),16),np.float32)
            for j,k in enumerate(bi):full[:,k]=np.maximum(full[:,k],W[:,j])
            # 首から下の 上半分は 胸の骨へ
            up=np.clip((v[:,1]-.2)/.16,0,1);full[:,1]+=full[:,0]*up;full[:,0]*=1-up
        else:
            full=np.zeros((len(v),16),np.float32);full[:,p['bone']]=1
            if p['bone']==0:up=np.clip((v[:,1]-.2)/.16,0,1);full[:,1]=up;full[:,0]=1-up
        ix=np.argsort(-full,-1)[:,:4];w=np.take_along_axis(full,ix,-1);w/=w.sum(-1,keepdims=True);wq=np.round(w*255).astype(int);wq[:,0]+=255-wq.sum(-1)
        R=np.full((len(v),4),-1.,np.float32)
        for k,rf in enumerate(p['reg'][:4]):R[:,k]=rf(v)
        ao=np.zeros(len(v),np.float32)  # くぼみの影：少し外で 体までの距離が どれだけ 縮むか
        allf=[q['f'] for q in m['parts']]
        for e,k in((.03,.5),(.07,.5)):
            dd=np.min([h(v+N*e) for h in allf],0);ao+=k*np.clip(1-dd/e,0,1)
        q=np.clip(np.round(v*20000),-32767,32767).astype('<i2');nq=np.clip(np.round(N*127),-127,127).astype('i1');rq=np.clip(np.round(R/.05*127),-127,127).astype('i1')
        off=len(blob)
        blob+=q.tobytes();blob+=b'\0'*(-len(blob)%4);o1=len(blob);blob+=np.concatenate([nq,np.round(np.clip(ao,0,1)*127).astype('i1')[:,None]],1).tobytes();o2=len(blob);blob+=ix.astype('u1').tobytes();o3=len(blob);blob+=wq.astype('u1').tobytes();o4=len(blob);blob+=rq.tobytes();o5=len(blob)
        blob+=t.astype('<u2' if len(v)<65536 else '<u4').tobytes();blob+=b'\0'*(-len(blob)%4)
        meta['parts'].append(dict(n=p['n'],pal=p['pal'],face=p['face'],nv=len(v),ni=int(t.size),o=[off,o1,o2,o3,o4,o5],w32=int(len(v)>=65536)));tot+=len(t)
    js=json.dumps(meta).encode();js+=b' '*(-len(js)%4)
    import gzip;raw=struct.pack('<I',len(js))+js+blob
    open(f'{out}/{id}.bin.gz','wb').write(gzip.compress(raw,9,mtime=0));print(id,tot,'tri',len(raw)//1024,'KB ->',len(gzip.compress(raw,9))//1024,flush=True)
if __name__=='__main__':
    for id in(sys.argv[2:] or CAST):t=time.time();run(id,sys.argv[1]);print(round(time.time()-t,1),'s')
