from lib import *
import lib
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../model')
from geo import Pack
import cv2
def box6(n,sx,sy,sz,r):
    """6面とも ある 角丸の箱。uv は 面ごと（0〜1 と 面の番号）"""
    g=np.linspace(-1,1,n+1);P=[];Q=[];U=[];o=0
    for k,(ax,sg) in enumerate(((0,1),(0,-1),(1,1),(1,-1),(2,1),(2,-1))):
        a,b=[q for q in range(3) if q!=ax];A,B=np.meshgrid(g,g,indexing='ij');p=np.zeros((n+1,n+1,3));p[...,ax]=sg;p[...,a]=A;p[...,b]=B;P.append(p.reshape(-1,3));i=np.arange((n+1)**2).reshape(n+1,n+1)+o;q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4)
        if (sg<0)^(ax==1):q=q[:,::-1]
        Q.append(q);U.append(np.stack([(A+1)/2,(B+1)/2,A*0+k],-1).reshape(-1,3));o+=(n+1)**2
    P=np.concatenate(P);h=np.array([sx/2,sy/2,sz/2]);p=P*h;c=np.clip(p,-(h-r),h-r);d=p-c;d=np.where(np.abs(P)>.9999,np.sign(P)*np.maximum(np.abs(d),1e-6),d);l=np.linalg.norm(d,axis=1,keepdims=True);N_=d/np.maximum(l,1e-9);return c+N_*r+[0,0,sz/2],N_,np.concatenate(Q),np.concatenate(U)
def erot(r):return np.array(M.Euler(r).to_matrix())
def bake_soft(out,layout,mt,nv,rough=.03,chip=1.,r=.02,nh=22,nl=3,res=1024,shape=None,top=.0,fs=None):
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=False;world(col=(1,1,1));PK=Pack();A=[];B=[]
    for v in range(nv):
        L=layout(v);n=len(L);cols=int(math.ceil(math.sqrt(n*6*1.0)));rows=int(math.ceil(n*6/cols));gu,gv=1/cols,1/rows;pad=.006
        def geo(m,i,hi):
            (x,y,z),ro,(sx,sy,sz)=L[i][:3];p,nr,f,uv=box6(m,sx,sy,sz,r);q=p+np.array([i*3.1+v*7,i*1.7,0]);ed=np.clip(1-np.max(np.abs(nr),1),0,1)/.42
            # 面の 境目で ずれないように、ずらす量は 位置だけで きめる
            c_=np.clip((fbm(q,5.,3,v*9+3)-.55)*7,0,1)*np.clip(ed*1.8,0,1)*chip;d=-(fbm(q,9,3,v+1))*rough*.7-c_*rough*1.2
            if shape:p,d=shape(p,nr,d,i,v,(sx,sy,sz),q)
            p=p+nr*d[:,None];w=np.clip(ed*1.1,0,1)*np.clip((vn(q,7,2)-.2)*2,0,1)*.7+c_*.5;R=erot(ro);k=i*6+uv[:,2].astype(int);U=np.stack([(k%cols+pad*cols*.5+uv[:,0]*(1-pad*cols))*gu,(k//cols+pad*rows*.5+uv[:,1]*(1-pad*rows))*gv],1);r1=vn(np.array([[i*5.3,v*3.7,.5]]),1.37,7)[0];r2=vn(np.array([[i*2.9,v*8.1,.5]]),1.71,3)[0];return p@R.T+[x,y,z],f,U,np.stack([w,np.full(len(p),r1),np.full(len(p),r2)],1),k
        VV=[];FF=[];UU=[];CC=[];o=0
        for i in range(n):p,f,U,c,_=geo(nh,i,1);VV.append(p);FF.append(f+o);UU.append(U);CC.append(c);o+=len(p)
        me=mesh('hi',np.concatenate(VV),np.concatenate(FF),[mt],uv=np.concatenate(UU),col=np.concatenate(CC))
        ob=obj('hi',me);fl=obj('fl',mesh('pl',[(-3,-3,-.001),(3,-3,-.001),(3,3,-.001),(-3,3,-.001)],[(0,1,2,3)]))
        im=bpy.data.images.new('b',res,res,float_buffer=True);im.colorspace_settings.name='Non-Color';nt=mt.node_tree;tn=nt.nodes.get('BK') or nt.nodes.new('ShaderNodeTexImage');tn.name='BK';tn.image=im;nt.nodes.active=tn
        bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob;R_={}
        for ty,kw in(('DIFFUSE',dict(pass_filter={'COLOR'})),('NORMAL',dict(normal_space='OBJECT')),('AO',{})):
            sc.cycles.samples=4 if ty!='AO' else 32;bpy.ops.object.bake(type=ty,margin=6,**kw);a=np.empty(res*res*4,np.float32);im.pixels.foreach_get(a);R_[ty]=a.reshape(res,res,4)[...,:3].copy()
        bpy.data.objects.remove(ob);bpy.data.objects.remove(fl)
        ao=cv2.GaussianBlur(R_['AO'][...,0],(0,0),1.2);col=np.clip(R_['DIFFUSE'],0,1)**(1/2.2);nm=R_['NORMAL'];A.append(col);
        nn=nm*2-1;nn=np.stack([nn[...,0],nn[...,2],-nn[...,1]],-1);B.append(np.concatenate([np.clip(nn*.5+.5,0,1),np.clip(ao,0,1)[...,None]],-1))
        # ゲーム用の 粗い形
        VV=[];FF=[];UU=[];II=[];o=0
        for i in range(n):
            p,f,U,c,k=geo(nl,i,0);VV.append(p);UU.append(U);II.append(np.full(len(p),i));FF.append(np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]])+o);o+=len(p)
        p=np.concatenate(VV);p=np.stack([p[:,0],p[:,2],-p[:,1]],1);ctr=np.array([[l[0][0],l[0][2]+l[2][2]/2,-l[0][1]] for l in L]);PK.add(f'v{v}',p=(p,'f'),u=(np.concatenate(UU),'f'),i=(np.concatenate(II),'B'),f=(np.concatenate(FF).ravel(),'H'),c=(ctr,'f'),h=(np.array([[l[2][0]/2,l[2][2]/2,l[2][1]/2] for l in L]),'f'))
    # 4枚を 1枚に
    k=int(math.ceil(math.sqrt(nv)));a=np.zeros((res*k,res*k,3),np.float32);b=np.zeros((res*k,res*k,4),np.float32)
    for v in range(nv):y,x=v//k,v%k;a[y*res:(y+1)*res,x*res:(x+1)*res]=A[v];b[y*res:(y+1)*res,x*res:(x+1)*res]=B[v]
    PK.write(out,dict(nv=nv,k=k,n=[len(layout(0))]));base=out[:-4]
    ao=b[...,3:];a2=np.concatenate([a,ao],-1)
    from PIL import Image
    # 上下は GL の 向き（下が0）→ 画像は 上下ひっくり返して 保存
    Image.fromarray((a[::-1]*255+.5).astype(np.uint8)).save(base+'_a.webp',quality=88);Image.fromarray((b[::-1,:,:3]*255+.5).astype(np.uint8)).save(base+'_n.webp',quality=88);Image.fromarray((b[::-1,:,3]*255+.5).astype(np.uint8)).save(base+'_o.webp',quality=80)
    print('面',sum(len(x)//4*0 for x in FF)+len(np.concatenate(FF)),'×',nv,[os.path.getsize(base+s)//1024 for s in('_a.webp','_n.webp','_o.webp')])
