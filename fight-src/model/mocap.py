"""動きの記録（CMU の BVH）→ このゲームの姿勢の形。手足の先の位置（腕・脚の長さを1）＋ひじ・ひざの向き＋体の回転（四元数）で書き出すので、どのモデルにも あてはめられる。
   使い方： python3 -I mocap.py BVHのdataフォルダ list 135/135_07       … 打撃の候補をならべる
            python3 -I mocap.py BVHのdataフォルダ bake clips.json 出力.bin … clips.json に書いた場面を切り出す"""
import sys,re,json,struct
import numpy as np
def rot(ax,d):
    c,s=np.cos(d),np.sin(d);o,z=np.ones_like(c),np.zeros_like(c)
    M={'X':[[o,z,z],[z,c,-s],[z,s,c]],'Y':[[c,z,s],[z,o,z],[-s,z,c]],'Z':[[c,-s,z],[s,c,z],[z,z,o]]}[ax]
    return np.moveaxis(np.array(M),-1,0)
def load(path):
    L=open(path).read().split('\n');J=[];st=[];i=0;col=0
    while not L[i].startswith('MOTION'):
        w=L[i].split()
        if w and w[0] in('ROOT','JOINT'):J.append(dict(n=w[1],p=st[-1] if st else -1,o=None,c=[],i=col));st.append(len(J)-1)
        elif w and w[0]=='End':st.append(None)
        elif w and w[0]=='OFFSET' and st[-1] is not None:J[st[-1]]['o']=np.array(w[1:4],float)
        elif w and w[0]=='CHANNELS':J[st[-1]]['c']=w[2:];col+=int(w[1])
        elif w and w[0]=='}':st.pop()
        i+=1
    n=int(L[i+1].split()[1]);D=np.array(' '.join(L[i+3:i+3+n]).split(),float).reshape(n,-1)
    R={};P={}
    for k,j in enumerate(J):
        r=np.tile(np.eye(3),(n,1,1));t=np.tile(j['o'],(n,1))
        for a,c in enumerate(j['c']):
            v=D[:,j['i']+a]
            if c.endswith('rotation'):r=r@rot(c[0],np.radians(v))
            else:t[:,'XYZ'.index(c[0])]=v+(0 if j['p']<0 else t[:,'XYZ'.index(c[0])])
        if j['p']<0:R[k],P[k]=r,t
        else:q=j['p'];R[k]=R[q]@r;P[k]=P[q]+np.einsum('nij,nj->ni',R[q],t)
    N={j['n']:k for k,j in enumerate(J)}
    return {n_:P[k] for n_,k in N.items()},{n_:R[k] for n_,k in N.items()}
def quat(M):
    q=np.empty((len(M),4))
    for i,m in enumerate(M):
        t=np.trace(m)
        if t>0:s=np.sqrt(t+1)*2;v=[(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4]
        else:
            a=int(np.argmax(np.diag(m)));b,c=(a+1)%3,(a+2)%3;s=np.sqrt(max(1e-9,1+m[a,a]-m[b,b]-m[c,c]))*2;v=[0]*4;v[a]=s/4;v[b]=(m[b,a]+m[a,b])/s;v[c]=(m[c,a]+m[a,c])/s;v[3]=(m[c,b]-m[b,c])/s
        if i and np.dot(v,q[i-1])<0:v=[-x for x in v]
        q[i]=v
    return q
nz=lambda v:v/np.maximum(1e-9,np.linalg.norm(v,axis=-1,keepdims=True))
def smooth(a,k=5):
    w=np.hanning(k+2)[1:-1];w/=w.sum();p=k//2;b=np.pad(a,((p,p),)+((0,0),)*(a.ndim-1),mode='edge');return sum(b[i:i+len(a)]*w[i] for i in range(k))
def pose(P,R,yaw=0,org=None):
    """→ dict。yaw=正面にする向き(rad)、org=足もとの原点(x,z)。f 前 u 上 s 左"""
    A=rot('Y',np.array([-yaw]))[0];n=len(P['Hips']);T=lambda v:np.einsum('ij,nj->ni',A,v)
    dl=lambda k:np.einsum('ij,njk->nik',A,R[k]@R[k][0].T);d=lambda a,b:np.linalg.norm(P[a][0]-P[b][0])
    leg=d('LeftUpLeg','LeftLeg')+d('LeftLeg','LeftFoot');arm=d('LeftArm','LeftForeArm')+d('LeftForeArm','LeftHand')
    gy=min(np.percentile(P['LeftFoot'][1:,1],3),np.percentile(P['RightFoot'][1:,1],3))
    lo=np.minimum(P['LeftFoot'][1:,1],P['RightFoot'][1:,1]);gy=np.median(lo[lo<np.percentile(lo,5)+.1*leg])
    org=np.zeros(2) if org is None else org;O=np.zeros((n,3));O[:,0],O[:,2]=org[...,0],org[...,1]
    rest=P['Hips'][0,1]-min(P['LeftFoot'][0,1],P['RightFoot'][0,1]);o={}
    w=lambda v:v[:,[2,1,0]]
    H=T(P['Hips']-O);H[:,1]=P['Hips'][:,1]-gy-rest*.985;o['h']=w(H)/leg
    o['hr'],o['t'],o['hd']=quat(dl('Hips')),quat(dl('Spine1')),quat(dl('Head'))
    for s,S,g in(('l','Left',1),('r','Right',-1)):
        a,b,c=(P[S+x] for x in('Arm','ForeArm','Hand'));v=T(c-a);e=T(b-a);dv=nz(v);pp=e-dv*(e*dv).sum(1,keepdims=True)
        o[s]=w(v)/arm;o['e'+s]=w(nz(pp/arm+.06*np.einsum('nij,j->ni',dl(S+'Arm'),np.array([0,0,-1.]))));o['c'+s]=quat(dl(S+'Shoulder'))
        f='a' if s=='l' else 'b';a,b,c=(P[S+x] for x in('UpLeg','Leg','Foot'));v=T(c-a);e=T(b-a);dv=nz(v);pp=e-dv*(e*dv).sum(1,keepdims=True)
        X=T(c-O);hx=(P[S+'UpLeg'][0]-P['Hips'][0])[0];q=np.stack([X[:,2]/leg,(c[:,1]-gy)/leg,(X[:,0]-hx)/leg/.6],1);o[f]=q
        o['k'+f]=w(nz(pp/leg+.06*np.einsum('nij,j->ni',dl(S+'UpLeg'),np.array([0,0,1.]))));o['f'+f]=quat(dl(S+'Foot'))
    return o,leg
LIMB=dict(LH=('LeftHand','LeftArm',1),RH=('RightHand','RightArm',1),LF=('LeftFoot','LeftUpLeg',0),RF=('RightFoot','RightUpLeg',0))
def strikes(P,R):
    out=[];d=lambda a,b:np.linalg.norm(P[a][0]-P[b][0]);leg=d('LeftUpLeg','LeftLeg')+d('LeftLeg','LeftFoot');gy=min(np.percentile(P['LeftFoot'][1:,1],3),np.percentile(P['RightFoot'][1:,1],3))
    for k,(e,b,hand) in LIMB.items():
        m={'LH':('LeftArm','LeftForeArm','LeftHand'),'RH':('RightArm','RightForeArm','RightHand'),'LF':('LeftUpLeg','LeftLeg','LeftFoot'),'RF':('RightUpLeg','RightLeg','RightFoot')}[k];L=d(m[0],m[1])+d(m[1],m[2])
        v=P[e]-P[b];ext=np.linalg.norm(v,axis=1)/L;hz=np.hypot(v[:,0],v[:,2])/L;sp=np.zeros(len(v));rel=P[e]-P['Hips'];sp[2:-2]=np.linalg.norm(rel[4:]-rel[:-4],axis=1)/4*120/leg;y=(P[e][:,1]-gy)/leg
        i=2
        while i<len(v)-40:
            w=slice(max(1,i-20),i+40);j=w.start+int(np.argmax(hz[w]))
            if j==i and hz[i]>(.8 if hand else .55) and (hand or y[i]>.35):
                ms=sp[max(1,i-30):i+1].max()
                if ms>(3 if hand else 5):
                    f=np.array([v[i,0],v[i,2]]);hp=R['Hips'][i]@R['Hips'][0].T@np.array([0,0,1.]);out.append((i,k,round(float(hz[i]),2),round(float(y[i]),2),round(float(ms),1),int(np.degrees(np.arctan2(*f))),int(np.degrees(np.arctan2(hp[0],hp[2])))))
                i+=30
            else:i+=1
    return sorted(out)
if __name__=='__main__':
    root,cmd=sys.argv[1:3]
    if cmd=='list':
        for f in sys.argv[3:]:
            P,R=load(f'{root}/{f}.bvh');print(f);print('  コマ 手足 のび 高さ 速さ(脚/秒) 向き° 腰の向き°');[print('  ',*x) for x in strikes(P,R)]
KEYS=[('h',3),('hr',4),('t',4),('hd',4),('l',3),('r',3),('el',3),('er',3),('cl',4),('cr',4),('a',3),('b',3),('ka',3),('kb',3),('fa',4),('fb',4)]
MIR=dict(l='r',r='l',el='er',er='el',cl='cr',cr='cl',a='b',b='a',ka='kb',kb='ka',fa='fb',fb='fa')
def cut(root,c,cache={}):
    f=c['src'];P,R=cache.get(f) or cache.setdefault(f,load(f'{root}/{f}.bvh'));a,b=c['a'],c['b'];ix=np.r_[0,np.arange(a,b+1)]
    P2={k:v[ix] for k,v in P.items()};R2={k:v[ix] for k,v in R.items()};n=len(ix)-1
    gy=min(np.percentile(P['LeftFoot'][1:,1],3),np.percentile(P['RightFoot'][1:,1],3))
    mid=lambda i:((P['LeftFoot'][i]+P['RightFoot'][i])/2)[[0,2]]
    if c.get('root')=='hip':
        h=P['Hips'][a:b+1][:,[0,2]];k=min(31,n//2*2-1);g=smooth(h,k);o=g-(g[0]-mid(a))*np.linspace(1,0,n)[:,None]-(g[-1]-mid(b))*np.linspace(0,1,n)[:,None]
    else:o=mid(a)+(mid(b)-mid(a))*np.linspace(0,1,n)[:,None]
    q,_=pose(P2,R2,np.radians(c.get('yaw',0)),np.r_[o[:1],o])
    if c.get('gy') is not None:pass
    for k in('a','b'):q[k][:,1]=np.maximum(0,q[k][:,1])
    q={k:smooth(v[1:],3)[::2] for k,v in q.items()}
    if c.get('mir'):
        s=lambda v:v*(np.array([1,-1,-1,1]) if v.shape[1]==4 else np.array([1,1,-1]));q={MIR.get(k,k):s(v) for k,v in q.items()}
    return np.concatenate([q[k] for k,_ in KEYS],1)
def bake(root,spec,out):
    C=json.load(open(spec)) if isinstance(spec,str) else spec;head=[];data=[];o=0
    for k,c in C.items():
        m=cut(root,c);head.append([k,o,len(m),[(x-c['a'])/2 for x in c.get('hit',[])]]);o+=len(m);data.append(np.clip(np.round(m*8000),-32767,32767).astype('<i2'))
    j=json.dumps(head,ensure_ascii=False).encode();j+=b' '*((-len(j)-4)%4)
    open(out,'wb').write(struct.pack('<I',len(j))+j+np.concatenate(data).tobytes());print(out,o,'コマ',o*110//1000,'KB')
if __name__=='__main__' and cmd=='bake':bake(root,sys.argv[3],sys.argv[4])
