"""人の動きの記録（CMU の BVH）→ 兵士の 足どり。くり返せる 1歩き分（1周期）を さがして 切り出す。読む部品は fight-src/model/mocap.py
 python3 cyc.py BVHの場所 find 16_35 …      … くり返しの 候補（速さ m/秒・向き・ずれ）
 python3 cyc.py BVHの場所 bake cyc.json 出力.bin"""
import sys,os,json,struct
import numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../fight-src/model'))
_a=sys.argv;sys.argv=['x','','none'];import mocap as M;sys.argv=_a
LEG=.86  # この兵士の 足の長さ m（もも＋すね）
def path(root,f): s=f.split('_')[0];return f'{root}/{int(s):03d}/{f}'
def state(P,R):
    d=lambda a,b:np.linalg.norm(P[a][0]-P[b][0]);leg=d('LeftUpLeg','LeftLeg')+d('LeftLeg','LeftFoot');k=LEG/leg
    P={n:v*k for n,v in P.items()};h=P['Hips']
    F=np.einsum('nij,j->ni',R['Hips']@R['Hips'][0].T,[0,0,1.]);F2=np.einsum('nij,j->ni',R['Spine1']@R['Spine1'][0].T,[0,0,1.]);f=F+F2
    a=np.unwrap(np.arctan2(f[:,0],f[:,2]));a=M.smooth(a[:,None],61)[:,0] if len(a)>80 else a
    return P,a
def loc(P,yaw,keys):
    c,s=np.cos(yaw),np.sin(yaw);o=[]
    for k in keys:
        v=P[k]-P['Hips']*[1,0,1];o.append(np.stack([v[:,0]*c-v[:,2]*s,v[:,1],v[:,0]*s+v[:,2]*c],1))
    return np.concatenate(o,1)
def find(root,f):
    P,R=M.load(path(root,f)+'.bvh');P,yaw=state(P,R);n=len(yaw);X=loc(P,yaw,['LeftFoot','RightFoot','LeftLeg','RightLeg','Hips','Head']);V=np.gradient(X,axis=0)*8;S=np.concatenate([X,V],1);h=P['Hips'][:,[0,2]];out=[]
    for a in range(3,n-60,4):
        for T in range(60,min(230,n-a-1),2):
            e=np.sqrt(((S[a]-S[a+T])**2).mean());
            if e>.09:continue
            d=(h[a+T]-h[a])/(T/120);sp=np.hypot(*d);L=np.linalg.norm(np.diff(h[a:a+T+1:4],axis=0),axis=1).sum()/(T/120);y=yaw[(a+a+T)//2];turn=yaw[a+T]-yaw[a]
            # 1周期＝右足が 1回だけ 前に出る
            z=X[a:a+T,2]-X[a:a+T,5];w=np.sign(z-z.mean());cr=(np.diff(w)!=0).sum()
            if cr>3:continue
            fw=d[0]*np.sin(y)+d[1]*np.cos(y);lf=d[0]*np.cos(y)-d[1]*np.sin(y)
            out.append((e+abs(turn)*.12+max(0,L/sp-1.04 if sp>.3 else 0)*.3,a,T,round(fw,2),round(lf,2),round(float(np.degrees(turn)),1),round(e,3),round(float(X[a:a+T,13].mean()/1),2)))
    out.sort();r=[];
    for q in out:
        if all(abs(q[1]-p[1])>30 for p in r): r.append(q)
        if len(r)>=3:break
    print(f,n,'コマ');[print('   a%d T%d 前%.2f 左%.2f m/s まがり%s ずれ%s 腰%.2f 点%.3f'%(q[1],q[2],q[3],q[4],q[5],q[6],q[7],q[0])) for q in r]
if __name__=='__main__':
    root,cmd=_a[1:3]
    if cmd=='find':
        for f in _a[3:]: find(root,f)
N=32
def bake1(root,c):
    f,a,T=c['src'],c['a'],c['T'];P,R=M.load(path(root,f)+'.bvh');P,yaw=state(P,R);idx=np.arange(a-1,a+T+2);rest0=P['Hips'][0,1]-min(P['LeftFoot'][0,1],P['RightFoot'][0,1])
    lo=np.minimum(P['LeftFoot'][1:,1],P['RightFoot'][1:,1]);gy=np.percentile(np.r_[P['LeftFoot'][a:a+T,1],P['RightFoot'][a:a+T,1]],6)
    h=P['Hips'][:,[0,2]];v=(h[a+T]-h[a])/T;t=np.arange(T+1);seg=slice(a,a+T+1);mid=h[a:a+T].mean(0)-v*(T-1)/2;line=mid+v*t[:,None]
    y=float(yaw[a:a+T].mean());cy,sy=np.cos(y),np.sin(y);A=M.rot('Y',np.array([-y]))[0]
    def L(k): d=P[k][seg].copy();d[:,0]-=line[:,0];d[:,2]-=line[:,1];return d@A.T
    dl=lambda k:np.einsum('ij,njk->nik',A,R[k][seg]@R[k][0].T)
    cl_=lambda x:x-(x[-1:]-x[:1])*np.linspace(0,1,len(x))[:,None]
    H=L('Hips');H[:,1]=P['Hips'][seg,1]-gy-rest0;o=[H]
    q=[M.quat(dl('Hips')),M.quat(dl('Spine1')),M.quat(dl('Head'))]
    ft=[]
    for S in('Left','Right'):
        F=L(S+'Foot');F[:,1]=np.maximum(0,P[S+'Foot'][seg,1]-gy);ab,kn=L(S+'UpLeg'),L(S+'Leg');d=M.nz(F-ab);pp=(kn-ab)-d*((kn-ab)*d).sum(1,keepdims=True);pp=M.nz(pp+np.array([0,0,.05]));ft.append((F,M.quat(dl(S+'Foot')),pp))
    ch=[H,q[0],q[1],q[2],*ft[0],*ft[1]];out=[]
    for x in ch:
        if x.shape[1]==4 and np.dot(x[0],x[-1])<0:x[-1]*=-1
        out.append(cl_(x))
    # 左足が 着く 瞬間＝世界で 左足が 止まり始める所
    dv=v@np.array([[cy,sy],[-sy,cy]]);dv=np.array([v[0]*cy-v[1]*sy,v[0]*sy+v[1]*cy]);sp=np.hypot(*dv)
    def stance(F): # 足の 世界での 速さが 遅い ＋ 低い
        w=np.gradient(np.r_[F[-4:-1],F[:-1],F[:3]][:,[0,2]],axis=0)[3:-3]+dv;s=np.hypot(*w.T);z=F[:-1,1];g=(s<sp*.55)&(z<.13)
        k=np.r_[g,g,g].astype(float);k=np.convolve(k,np.ones(5)/5,'same')[len(g):2*len(g)]>.5;return k
    s0,s1=stance(out[4]),stance(out[7]);st=[i for i in range(T) if s0[i] and not s0[i-1]];st=max(st,key=lambda i:next((j for j in range(T) if not s0[(i+j)%T]),T)) if st else 0
    ph=(st+np.arange(N)*T/N)%T;m=[]
    for x in out:
        xx=np.r_[x[:-1],x[:1]];i=np.floor(ph).astype(int);u=(ph-i)[:,None];m.append(xx[i]*(1-u)+xx[i+1]*u)
    I=np.round(ph).astype(int)%T;m.append(np.stack([s0[I],s1[I]],1).astype(float))
    off=lambda s:round(float(next((j for j in range(T) if s[(st+j)%T] and not s[(st+j-1)%T]),0)/T),3)
    print(c['n'],f,'速さ 前%.2f 左%.2f'%(dv[1]*120,dv[0]*120),'周期%.2f秒'%(T/120),'着いている 割合 左%.2f 右%.2f'%(s0.mean(),s1.mean()),'右足が 着く',off(s1),'腰の高さ %.3f〜%.3f'%(m[0][:,1].min(),m[0][:,1].max()))
    return dict(n=c['n'],T=round(T/120,3),v=[round(float(dv[0]*120),3),round(float(dv[1]*120),3)]),np.concatenate(m,1)
def bakeall(root,spec,out):
    import base64
    C=json.load(open(spec));h=[];D=[]
    for c in C:a,b=bake1(root,c);h.append(a);D.append(np.clip(np.round(b*10000),-32767,32767).astype('<i2'))
    open(out,'w').write('// 足どりの 記録（mocap/cyc.py が 作る。手で 直さない）。出どころ：CMU Motion Capture Database（mocap.cs.cmu.edu、NSF EIA-0196217）\nexport const CYN=%d,CYH=%s,CYD="%s";\n'%(N,json.dumps(h),base64.b64encode(np.stack(D).tobytes()).decode()));print(out,os.path.getsize(out)//1000,'KB 値の数',D[0].shape)
if __name__=='__main__' and _a[2]=='bake':bakeall(_a[1],_a[3],_a[4])
