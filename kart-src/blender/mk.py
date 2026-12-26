# 形づくりの 共通部品（numpy で 点と面を ためて、最後に Blender の メッシュへ）
# 座標は ゲームと 同じ x右・y上・z手前。Blender へ わたす時だけ (x,-z,y) にする
import numpy as np, math
def rotY(a):
    c,s=math.cos(a),math.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rotX(a):
    c,s=math.cos(a),math.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def rotZ(a):
    c,s=math.cos(a),math.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
class Mk:
    def __init__(s): s.V=[];s.F=[];s.mt=[];s.col=[];s.uv=[];s.n=0;s.st=[(np.eye(3),np.zeros(3))];s.tint=(1,1,1)
    # --- 置き場所の 入れ子
    def push(s,p=(0,0,0),ry=0,R=None,sc=1):
        A,b=s.st[-1];Q=(rotY(ry) if R is None else R)*sc;s.st.append((A@Q,A@np.array(p,float)+b));return s
    def pop(s): s.st.pop()
    def __enter__(s): return s
    def __exit__(s,*a): s.pop()
    def raw(s,V,F,mat,uv=None,tint=None):
        A,b=s.st[-1];V=np.asarray(V,float)@A.T+b;s.V.append(V);t=tint or s.tint
        for i,f in enumerate(F): s.F.append([q+s.n for q in f]);s.mt.append(mat);s.col.append(t);s.uv.append(uv[i] if uv is not None else None)
        s.n+=len(V)
    # --- 角を おとした箱（中心の 底が 原点）
    def box(s,c,size,mat,ch=.04,tint=None,taper=1,R=None):
        x,y,z=size[0]/2,size[1],size[2]/2;ch=min(ch,x*.45,y*.45,z*.45);P=[]
        lv=[(0,ch),(ch,0),(y-ch,0),(y,ch)]
        for h,i in lv:
            k=1+(taper-1)*h/y;a,b=x*k-i,z*k-i;e=ch if i==0 else 0
            P+=[(a-e if i==0 else a,h,-b),(a,h,-b+e),(a,h,b-e),(a-e,h,b),(-a+e,h,b),(-a,h,b-e),(-a,h,-b+e),(-a+e,h,-b)]
        F=[]
        for l in range(3):
            for i in range(8): j=(i+1)%8;F.append([l*8+i,(l+1)*8+i,(l+1)*8+j,l*8+j])
        F+=[[7,6,5,4,3,2,1,0][::-1],list(range(24,32))[::-1]]
        V=np.array(P)
        if R is not None: V=V@np.asarray(R).T
        s.raw(V+np.array(c),[f for f in F],mat,tint=tint)
    # --- まわす形：prof=[(半径,高さ)…]
    def lathe(s,c,prof,mat,n=20,a0=0,a1=None,tint=None,cap=True):
        full=a1 is None;a1=a0+2*math.pi if full else a1;m=n if full else n+1;V=[];F=[]
        for r,h in prof:
            for i in range(m): a=a0+(a1-a0)*i/n;V.append((c[0]+math.cos(a)*r,c[1]+h,c[2]+math.sin(a)*r))
        for l in range(len(prof)-1):
            for i in range(n): j=(i+1)%m;F.append([l*m+i,(l+1)*m+i,(l+1)*m+j,l*m+j])
        rm=max(r for r,_ in prof);cl=[0]
        for l in range(1,len(prof)): cl.append(cl[-1]+math.hypot(prof[l][0]-prof[l-1][0],prof[l][1]-prof[l-1][1]))
        UV=[[(i*(a1-a0)/n*rm,cl[l]),(i*(a1-a0)/n*rm,cl[l+1]),((i+1)*(a1-a0)/n*rm,cl[l+1]),((i+1)*(a1-a0)/n*rm,cl[l])] for l in range(len(prof)-1) for i in range(n)]
        if cap and full:
            if prof[-1][0]>1e-3: UV.append(None);F.append([(len(prof)-1)*m+i for i in range(n)][::-1])
            if prof[0][0]>1e-3: UV.append(None);F.append([i for i in range(n)])
        s.raw(V,F,mat,uv=UV,tint=tint)
    def cyl(s,c,r,h,mat,n=16,r2=None,ch=.03,tint=None):
        r2=r if r2 is None else r2;ch=min(ch,r*.4,h*.4);s.lathe(c,[(r-ch,0),(r,ch),(r2,h-ch),(max(r2-ch,0),h)],mat,n,tint=tint)
    # --- 線にそう 管
    def tube(s,pts,r,mat,n=8,tint=None,cap=True):
        P=np.array(pts,float);m=len(P);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9;u=np.cross(T[0],[0,1,0]);u=u if np.linalg.norm(u)>.1 else np.cross(T[0],[1,0,0]);u/=np.linalg.norm(u);V=[];F=[];rr=r if hasattr(r,'__len__') else [r]*m
        for k in range(m):
            u=u-T[k]*np.dot(u,T[k]);u/=np.linalg.norm(u);w=np.cross(T[k],u)
            for i in range(n): a=2*math.pi*i/n;V.append(P[k]+rr[k]*(math.cos(a)*u+math.sin(a)*w))
        for k in range(m-1):
            for i in range(n): j=(i+1)%n;F.append([k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i])
        if cap: F+=[list(range(n))[::-1],[(m-1)*n+i for i in range(n)]]
        s.raw(V,F,mat,tint=tint)
    # --- 断面を 線にそって のばす。 prof=[(外へ,上へ)…]、line=[(x,y,z,nx,nz)…]
    def sweep(s,line,prof,mat,closed=False,flip=False,caps=True,tint=None,mats=None):
        L=np.array(line,float);m=len(L);q=len(prof);V=[]
        pa=np.array(prof,float);ar=.5*float(np.sum(pa[:,0]*np.roll(pa[:,1],-1)-np.roll(pa[:,0],-1)*pa[:,1]));dv=L[min(1,m-1),:3]-L[0,:3];sg=float(np.cross([0,1,0],dv)@np.array([L[0,3],0,L[0,4]]))
        if abs(ar)>1e-6 and abs(sg)>1e-9: flip=(sg>0)!=(ar>0)# 外が 表になる 向きを 自分で 決める
        for x,y,z,nx,nz in L:
            for o,h in prof: V.append((x+nx*o,y+h,z+nz*o))
        F=[];M=[]
        for k in range(m if closed else m-1):
            k2=(k+1)%m
            for i in range(q-1):
                f=[k*q+i,k*q+i+1,k2*q+i+1,k2*q+i];F.append(f[::-1] if flip else f);M.append(mats[i] if mats else mat)
        if caps and not closed: F+=[[i for i in range(q)][::(1 if flip else -1)],[(m-1)*q+i for i in range(q)][::(-1 if flip else 1)]];M+=[mat]*2
        A,b=s.st[-1];Va=np.asarray(V)@A.T+b;s.V.append(Va);t=tint or s.tint
        for f,mm in zip(F,M): s.F.append([i+s.n for i in f]);s.mt.append(mm);s.col.append(t);s.uv.append(None)
        s.n+=len(V)
    # --- 平らな 形に あつみ： poly=[(x,y)…]（反時計まわり）、厚み d（z 方向）
    def slab(s,poly,d,mat,z=0,tint=None,side=None):
        n=len(poly);V=[(x,y,z+d/2) for x,y in poly]+[(x,y,z-d/2) for x,y in poly];s.raw(V,[list(range(n)),list(range(n,2*n))[::-1]],mat,tint=tint);s.raw(V,[[i,i+n,(i+1)%n+n,(i+1)%n] for i in range(n)],side or mat,tint=tint)
    # --- アーチの 口が あいた 壁：はば W 高さ H あつみ d、口 はば w 高さ h（てっぺんは 半円）
    def archwall(s,W,H,d,w,h,mat,z=0,n=14,inner=None,tint=None,point=0):
        r=w/2;sp=h-r*(1+point);A=[(-r,0),(-r,sp)]+[(-r*math.cos(a),sp+r*(1+point)*math.sin(a)) for a in np.linspace(0,math.pi,n)[1:-1]]+[(r,sp),(r,0)];out=[]
        for x,y in A:
            if y<=1e-6: out.append((math.copysign(W/2,x),0))
            elif abs(x)>=r-1e-6 and y<=sp+1e-6: out.append((math.copysign(W/2,x),min(H,y)))
            else: out.append((x*W/w,H))
        m=len(A)
        for zz,fl in ((z+d/2,0),(z-d/2,1)):
            V=[(x,y,zz) for x,y in A]+[(x,y,zz) for x,y in out];F=[]
            for i in range(m-1):
                f=[i,i+m,i+1+m,i+1];F.append(f if fl else f[::-1])
            # 角を うめる
            V+=[(-W/2,H,zz),(W/2,H,zz)];L=[i for i in range(m-1) if out[i][1]<H and out[i+1][1]>=H and out[i][0]<0];Rr=[i for i in range(m-1) if out[i][1]>=H and out[i+1][1]<H]
            for i in L: f=[i+m,2*m,i+1+m];F.append(f if fl else f[::-1])
            for i in Rr: f=[i+m,2*m+1,i+1+m];F.append(f if fl else f[::-1])
            s.raw(V,F,mat,tint=tint)
        V=[(x,y,z+d/2) for x,y in A]+[(x,y,z-d/2) for x,y in A];s.raw(V,[[i,i+m,i+1+m,i+1] for i in range(m-1)],inner or mat,tint=tint)
        s.raw([(-W/2,0,z+d/2),(-W/2,0,z-d/2),(-W/2,H,z-d/2),(-W/2,H,z+d/2),(W/2,0,z+d/2),(W/2,0,z-d/2),(W/2,H,z-d/2),(W/2,H,z+d/2)],[[1,0,3,2],[4,5,6,7],[3,7,6,2]],mat,tint=tint)
    def arrays(s): return (np.concatenate(s.V) if s.V else np.zeros((0,3))),s.F,s.mt,s.col,s.uv
# ----- ノイズ
def _h(ix,iy,seed):
    n=(ix.astype(np.int64)*374761393+iy.astype(np.int64)*668265263+seed*1274126177)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return ((n^(n>>16))&0xffffff)/0xffffff
def vnoise(x,y,seed=0):
    x=np.asarray(x,float);y=np.asarray(y,float);ix=np.floor(x);iy=np.floor(y);fx=x-ix;fy=y-iy;fx=fx*fx*fx*(fx*(fx*6-15)+10);fy=fy*fy*fy*(fy*(fy*6-15)+10)
    a,b,c,d=_h(ix,iy,seed),_h(ix+1,iy,seed),_h(ix,iy+1,seed),_h(ix+1,iy+1,seed);return (a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy
def fbm(x,y,oct=5,seed=0,gain=.5,ridge=False):
    s=0;a=1;t=0
    for o in range(oct):
        n=vnoise(x*2**o+o*17.3,y*2**o-o*9.1,seed+o)*2-1
        if ridge: n=1-np.abs(n)*2
        s=s+n*a;t+=a;a*=gain
    return s/t
def sstep(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
