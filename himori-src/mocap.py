import numpy as np,json,re,sys
from scipy.spatial.transform import Rotation as R
from skel import *
D='/home/user/una-dinosauria/cmu-mocap/data/'
def load(f):
    s=open(f).read().split('MOTION');names=[];par=[];off=[];ch=[];st=[];cur=None
    for l in s[0].splitlines():
        t=l.split()
        if not t:continue
        if t[0] in('ROOT','JOINT'):names.append(t[1]);par.append(st[-1] if st else -1);ch.append([]);off.append(None);cur=len(names)-1
        elif t[0]=='End':cur=-9
        elif t[0]=='{':st.append(cur)
        elif t[0]=='}':st.pop()
        elif t[0]=='OFFSET' and cur!=-9:off[cur]=np.array(list(map(float,t[1:])))
        elif t[0]=='CHANNELS':ch[cur]=t[2:]
    L=s[1].strip().splitlines();M=np.array([list(map(float,x.split())) for x in L[2:]])[1:]
    n=len(M);G={};P={};k=0
    for i,nm in enumerate(names):
        o=np.tile(off[i],(n,1));r=R.identity(n);ax='';an=[]
        for c in ch[i]:
            v=M[:,k];k+=1
            if c.endswith('position'):o[:,'XYZ'.index(c[0])]+=v
            else:ax+=c[0];an.append(v)
        if ax:r=R.from_euler(ax,np.array(an).T,degrees=True)
        if par[i]<0:G[nm]=r;P[nm]=o
        else:
            p=names[par[i]];G[nm]=G[p]*r;P[nm]=P[p]+G[p].apply(o)
    return names,dict(zip(names,off)),G,P,n
MAP={'hips':'Hips','spine':'Spine','chest':'Spine1','neck':'Neck1','head':'Head'}
for s,b in(('L','Left'),('R','Right')):
    MAP.update({'clav'+s:b+'Shoulder','arm'+s:b+'Arm','fore'+s:b+'ForeArm','hand'+s:b+'Hand','thigh'+s:b+'UpLeg','shin'+s:b+'Leg','foot'+s:b+'Foot','toe'+s:b+'ToeBase'})
def align(a,b):
    a=np.array(a,float);b=np.array(b,float);a/=np.linalg.norm(a);b/=np.linalg.norm(b);v=np.cross(a,b);c=a@b;s=np.linalg.norm(v)
    return R.identity() if s<1e-6 else R.from_rotvec(v/s*np.arctan2(s,c))
def Q(j,off):
    ch={'arm':'fore','fore':'hand','thigh':'shin','shin':'foot','foot':'toe'}
    k=j[:-1]
    if k=='hand':k2='fore'
    elif k in ch:k2=k
    else:return R.identity()
    s=j[-1];c=ch[k2]+s;return align(np.array(POS[c])-np.array(POS[k2+s]),off[MAP[c]])
SC=.82/14.9
def clip(f,want=None,N_=32,skip=20):
    names,off,G,P,n=load(D+f)
    h=P['Hips'];v=h[-1]-h[0]
    lf=P['LeftFoot'];rf=P['RightFoot'];
    d=v.copy();d[1]=0;d/=np.linalg.norm(d)
    best=None;pr=[]
    for ft in(lf,rf):
        s=((ft-h)@d);pk=[i for i in range(8,n-8) if s[i]==s[i-8:i+9].max()];pr+=list(zip(pk,pk[1:]))
    for a,b in pr:
        if b-a<50 or a<2:continue
        dd=h[b]-h[a];dd[1]=0;yaw=R.from_euler('y',-np.degrees(np.arctan2(dd[0],dd[2])),degrees=True)
        e=sum((G[k][a].inv()*G[k][b]).magnitude() for k in('LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','Spine1','LeftArm','RightArm'))
        side=np.abs(((G['Hips'][a:b]).apply([0,0,1])@np.array([d[2],0,-d[0]]))).mean()
        if best is None or e+side*2<best[0]:best=(e+side*2,a,b,yaw,np.linalg.norm(dd)/(b-a)*120*SC)
    if best is None:print(f,'なし',n,pr);return
    e,a,b,yaw,sp=best;T=b-a
    out={}
    w=int(T*.2);t=np.linspace(0,T,N_,endpoint=False)
    def blend(g):
        q=[]
        for x in t:
            i=int(x);r=(yaw*g[a+i])
            if x>T-w and a+i-T>=0:
                k=(x-(T-w))/w;k=k*k*(3-2*k)*1.0;r2=yaw*g[a+i-T];dq=(r.inv()*r2).as_rotvec();r=r*R.from_rotvec(dq*k)
            q.append(r)
        return R.concatenate(q)
    GG={j:blend(G[MAP[j]])*Q(j,off) for j in MAP}
    # 左足がいちばん前に出た所を0にそろえる（歩き⇔走りをまぜるため）
    lz=[(GG['thighL'][i].apply(np.array(POS['shinL'])-np.array(POS['thighL']))+GG['shinL'][i].apply(np.array(POS['footL'])-np.array(POS['shinL'])))[2] for i in range(N_)]
    ro=-int(np.argmax(lz));GG={j:R.from_quat(np.roll(GG[j].as_quat(),ro,0)) for j in GG}
    res={}
    for j in MAP:
        l=GG[j] if PAR[j] is None else GG[PAR[j]].inv()*GG[j]
        q=l.as_quat()
        for i in range(1,len(q)):
            if q[i]@q[i-1]<0:q[i]*=-1
        res[j]=[round(float(x),4) for x in q.ravel()]
    # 腰の位置の揺れ
    hp=yaw.apply(h[a:b+1]);lin=hp[0]+np.outer(np.arange(T+1)/T,hp[-1]-hp[0]);dv=(hp-lin)*SC;
    ht=np.interp(t,np.arange(T+1),dv[:,1]+hp[0,1]*SC);xs=np.interp(t,np.arange(T+1),dv[:,0]);zs=np.interp(t,np.arange(T+1),dv[:,2])
    ht,xs,zs=[np.roll(v,ro) for v in(ht,xs,zs)]
    fl=min(P['LeftToeBase'][a:b,1].min(),P['RightToeBase'][a:b,1].min())*SC
    # 足の接地で高さを合わせる：自作骨格でFKした最低点
    def fk(i):
        p={};g={}
        for j in N:
            if j not in MAP:continue
            pr=PAR[j]
            if pr is None:p[j]=np.zeros(3)
            else:p[j]=p[pr]+GG[pr][i].apply(np.array(POS[j])-np.array(POS[pr]))
        return min(min(p['toe'+s][1]-.028,p['foot'+s][1]-.085) for s in'LR')
    low=np.array([fk(i) for i in range(N_)]);y=ht-fl;y=y-y.mean()+(-low).mean()
    if sp<2.2:y=.35*y+.65*(-low)  # 歩きは必ずどちらかの足が付く
    else:y=y-(y+low).min()
    res['_pos']=[round(float(x),4) for x in np.stack([xs-xs.mean(),y,zs-zs.mean()],1).ravel()]
    print(f,'loop err %.2f'%e,'T %.2fs speed %.2f y %.2f'%(T/120,sp,y.mean()),pk[:6]);return dict(dur=round(T/120,4),speed=round(sp,3),n=N_,tr=res)
if __name__=='__main__':
    for f in sys.argv[1:]:clip(f)
    if len(sys.argv)<2:
        C={'walk':clip('035/35_01.bvh'),'jog':clip('016/16_36.bvh'),'run':clip('009/09_01.bvh')}
        json.dump(C,open('../himori/data/motion.json','w'),separators=(',',':'))
