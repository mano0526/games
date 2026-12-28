# 空（Poly Haven の 360度写真 CC0）→ 上半分だけの 絵 S/out/sky/名.webp と、明かりの 係数 sky.json
import os,sys,json,cv2,numpy as np
S=os.environ['S'];O=S+'/out/sky';os.makedirs(O,exist_ok=True)
L=dict(a='kloppenheim_06_puresky',b='kloofendal_48d_partly_cloudy_puresky',c='table_mountain_1_puresky',d='belfast_sunset_puresky',e='qwantani_dusk_2_puresky',f='kloppenheim_02_puresky')
J={}
for k,n in L.items():
    a=cv2.imread(f'{S}/ph4/h/{n}.hdr',-1)[...,::-1].astype('f4');h,w=a.shape[:2];up=a[:h//2]
    el=(.5-(np.arange(h//2)+.5)/h)*np.pi;az=(np.arange(w)+.5)/w*2*np.pi-np.pi;lum=up@np.array([.2126,.7152,.0722],'f4')
    sm=cv2.GaussianBlur(lum,(0,0),w/700);i=np.unravel_index(sm.argmax(),sm.shape);sel,saz=el[i[0]],az[i[1]]
    W=np.cos(el)[:,None]*(np.pi/h)*(2*np.pi/w)
    d=np.stack(np.broadcast_arrays(np.cos(el)[:,None]*np.sin(az),np.sin(el)[:,None]*np.ones(w),np.cos(el)[:,None]*np.cos(az)),2)
    sd=np.array([np.cos(sel)*np.sin(saz),np.sin(sel),np.cos(sel)*np.cos(saz)]);ca=d@sd
    # 太陽の まわり 4度の 明るさ＝直接光。空の 絵は 太陽ぬきの 明るさで
    core=ca>np.cos(np.radians(4));bg=np.median(up[(ca>np.cos(np.radians(9)))&~core],0);ex=np.clip(up-bg,0,None);E=(ex*W[...,None]*core[...,None]).sum((0,1))
    sky=np.where(core[...,None],np.minimum(up,bg*2.5),up);sky=np.minimum(sky,np.percentile(sky,99.9))
    m=np.median(sky.mean(2));ex=.42/m   # 空の まん中の 明るさを .42 に
    sky=sky*ex;E=E*ex;sky=np.where(sky>2.2,2.2+3.0*(1-np.exp(-(sky-2.2)/3.0)),sky)
    # 係数（L1）。下半分は 雲の海＝空の 明るさを はねかえす
    Y=[np.ones_like(d[...,0])*.282095,.488603*d[...,1],.488603*d[...,2],.488603*d[...,0]];C=np.array([(sky*(y*W)[...,None]).sum((0,1)) for y in Y])
    irr=(sky*(W*d[...,1])[...,None]).sum((0,1))/np.pi*.8+E*max(sd[1],0)/np.pi*.7;dn=d*[1,-1,1];Y2=[np.ones_like(d[...,0])*.282095,.488603*dn[...,1],.488603*dn[...,2],.488603*dn[...,0]];C+=np.array([((y*W)[...,None]*irr).sum((0,1)) for y in Y2])
    hz=sky[-h//60:].mean((0,1));dif=sky[-h//30:];c2=np.cos(az-saz);hs=dif[:,c2>.7].mean((0,1));ho=dif[:,c2<-.5].mean((0,1))
    q=cv2.resize(sky,(4096,1024),interpolation=cv2.INTER_AREA);en=(q/(q+1.2))**(1/2.2);cv2.imwrite(f'{O}/{k}.webp',(np.clip(en[...,::-1],0,1)*255+.5).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,93])
    q=cv2.resize(sky,(2048,512),interpolation=cv2.INTER_AREA);en=(q/(q+1.2))**(1/2.2);cv2.imwrite(f'{O}/{k}_s.webp',(np.clip(en[...,::-1],0,1)*255+.5).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,90])
    J[k]=dict(sel=float(np.degrees(sel)),saz=float(np.degrees(saz)),sun=[round(float(x),3) for x in E],sh=[[round(float(x),4) for x in c] for c in C],hz=[round(float(x),4) for x in hz],hs=[round(float(x),4) for x in hs],ho=[round(float(x),4) for x in ho],irr=[round(float(x),4) for x in irr])
    print(k,n,'高さ%.0f 向き%.0f 太陽%s 地平%s'%(np.degrees(sel),np.degrees(saz),E.round(2),hz.round(2)),os.path.getsize(f'{O}/{k}.webp')//1024,flush=True)
json.dump(J,open(O+'/sky.json','w'))
