# 空の写真 5枚（昼・夕方・日の入り・夕やみ・夜）→ k番号.webp（上半分）、env.webp（ざらつき6段×5）、sky.json（まわりの光の 式の 数）。python sky.py 素材置き場 出力先
import sys,os,json,numpy as np,cv2
S,O=sys.argv[1:3];L=['kloofendal_48d_partly_cloudy_puresky','kloppenheim_06_puresky','belfast_sunset_puresky','qwantani_dusk_2_puresky','kloppenheim_02_puresky']
enc=lambda c:np.sqrt(np.clip(c,0,249)/(1+np.clip(c,0,249)))
W,H=128,64;v,u=np.mgrid[0:H,0:W];th=(v+.5)/H*np.pi;ph=(u+.5)/W*2*np.pi;D=np.stack([np.sin(th)*np.cos(ph),np.cos(th),np.sin(th)*np.sin(ph)],-1).reshape(-1,3);dw=(np.sin(th)*(np.pi/H)*(2*np.pi/W)).ravel()
J=[];E=[]
for i,n in enumerate(L):
    a=cv2.imread(f'{S}/hdr/{n}_4k.hdr',-1)[...,::-1].astype('f4');h,w,_=a.shape;l=a@np.array([.2126,.7152,.0722],'f4');b=cv2.GaussianBlur(l,(0,0),6);p=np.unravel_index(b[:h//2+20].argmax(),b.shape);su=float((p[1]+.5)/w)
    med=np.median(l[:h//2]);
    if i==4: # 夜：写真の 月は ぼかして 消す（自分の月を 描く）
        yy,xx=np.mgrid[0:h,0:w];d=np.hypot((xx-p[1])*np.sin(np.pi*p[0]/h),yy-p[0]);k=np.clip(1.6-d/420,0,1)[...,None];a=a*(1-k)+np.array([.9,1.,1.25],'f4')*med*1.3*k;l=a@np.array([.2126,.7152,.0722],'f4')
    c=np.minimum(a,med*60);up=c[:h//2];wt=np.sin((np.arange(h//2)+.5)/h*np.pi)[:,None,None];m=float((up*wt).sum((0,1))@[.2126,.7152,.0722]/(wt.sum()*w));c/=m;a=a/m
    sa=1.0 if i!=4 else .8
    g=(c@np.array([.2126,.7152,.0722],'f4'))[...,None];c=g+(c-g)*sa
    q=enc(cv2.resize(c[:h//2],(4096,1024),interpolation=cv2.INTER_AREA));q=np.clip(q*255+np.random.default_rng(1).random(q.shape)-.5,0,255).round().astype('u1');cv2.imwrite(f'{O}/k{i}.webp',q[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90])
    s=cv2.resize(np.minimum(c,30),(W,H),interpolation=cv2.INTER_AREA).copy();up=s[:H//2].reshape(-1,3).mean(0);s2=s.copy();s2[H//2:]=up*.35
    F=s2.reshape(-1,3);ro=[0,.04,.16,.36,.64,1.] # sqrt の 段
    for r in ro:
        if r<.01: E.append(s2);continue
        al=max(r*r,.02);C=D@D.T;nh=np.sqrt(np.clip((1+C)/2,0,1));f=nh*nh*(al*al-1)+1;w_=(al*al/(f*f))*np.clip(C,0,1)*dw[None];E.append(((w_@F)/w_.sum(1,keepdims=True)).reshape(H,W,3).astype('f4'))
    s0=s.copy();s0[H//2:]=0;F0=s0.reshape(-1,3);N=D[::7];Ir=(np.clip(N@D.T,0,1)*dw)@F0;x,y,z=N.T;Bs=np.stack([np.ones_like(x),y,z,x,x*y,y*z,3*z*z-1,x*z,x*x-y*y],1);sh=np.linalg.lstsq(Bs,Ir,rcond=None)[0]
    hz=c[int(h*.47):int(h*.497)].mean((0,1));J.append(dict(n=n,su=round(su,4),sh=sh.round(4).tolist(),hz=hz.round(3).tolist(),mean=up.round(3).tolist()));print(n,su,J[-1]['hz'],J[-1]['mean'],flush=True)
im=enc(np.vstack(E));cv2.imwrite(f'{O}/env.webp',np.clip(im*255+.5,0,255).astype('u1')[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,100]);json.dump(J,open(f'{O}/sky.json','w'))
