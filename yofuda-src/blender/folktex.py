# 人の 絵：肌（夜鳴き軒の skintex と 同じ 作り方）・しわと毛穴・服・髪 → yofuda/t/k_〜.webp と folk.json
# S= MH= python3 folktex.py yofudaの場所
import sys,os,json,glob,numpy as np,cv2;from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));D=sys.argv[1];sys.path.insert(0,H+'/../../yonaki-src/blender');S=os.environ['S'];TX=os.environ['MH'].rstrip('/')+'/textures/'
os.makedirs(S+'/sk/t',exist_ok=True);sys.argv[1]=S+'/sk'
import skintex as K
K.TX=TX;J={};done=set()
def save(im,n,q=86,sz=None):
    im=Image.fromarray(im) if isinstance(im,np.ndarray) else im
    if sz and max(im.size)>sz:im=im.resize((sz,sz),Image.LANCZOS)
    im.save(f'{D}/t/k_{n}.webp',quality=q,method=5)
def nrm(h,k):
    h=h.astype(np.float32);gx=cv2.Sobel(h,cv2.CV_32F,1,0)/8;gy=cv2.Sobel(h,cv2.CV_32F,0,1)/8;v=np.stack([-gx*k,gy*k,np.ones_like(h)],-1);v/=np.linalg.norm(v,axis=2,keepdims=True);return ((v*.5+.5)*255+.5).clip(0,255).astype('u1')
def skin(n):
    if n in done:return
    done.add(n);o=K.make(n);save((o*255+.5).clip(0,255).astype('u1'),n,88)
    t=np.asarray(Image.open(TX+n+'.jpg').convert('RGB').resize((2048,2048),1),np.float32)@np.array([.3,.5,.2],np.float32);age=.34 if 'middle' in n else .16;G=lambda s:cv2.GaussianBlur(t,(0,0),s);h=np.clip((G(1.)-G(9))/9,-1.2,1.2)*1.3*age;rg=np.random.default_rng(5);z=cv2.GaussianBlur(rg.standard_normal((2048,2048)).astype(np.float32),(0,0),1.1);z/=z.std();h+=-np.maximum(z-.6,0)*.10;save(nrm(h,1.7),n+'_n',84)
for f in sorted(glob.glob(S+'/ppl/*.json')):
    w=os.path.basename(f)[:-5];M=json.load(open(f));o={}
    for k,m in M.items():
        q={'col':[round(float(c),4) for c in m['col']]};t=m['tex']
        if t:
            b=t.rsplit('.',1)[0];q['t']='k_'+b
            if k=='skin':skin(b);q['n']='k_'+b+'_n'
            elif b not in done:
                done.add(b);im=Image.open(TX+t);im=im.convert('RGBA' if k in('hair','brow','lash','eye') else 'RGB')
                if k in('hair','brow','lash'): # すき間の 色を 近くの 毛の色で うめる（ふちが 白く ならないように）
                    a=np.asarray(im).astype(np.float32);al=a[...,3:]/255;x=cv2.GaussianBlur(a[...,:3]*al,(0,0),6);y=cv2.GaussianBlur(al[...,0],(0,0),6)[...,None];a[...,:3]=np.where(al>.5,a[...,:3],x/np.maximum(y,1e-3));im=Image.fromarray(a.clip(0,255).astype('u1'))
                im.thumbnail((1024,1024),Image.LANCZOS);im.save(f'{D}/t/k_{b}.webp',quality=88,method=5,exact=True)
            if k=='hair': # 毛の すじの でこぼこ
                nb=b+'_n';q['n']='k_'+nb
                if nb not in done:done.add(nb);im=Image.open(TX+t).convert('RGBA').resize((1024,1024),1);a=np.asarray(im).astype(np.float32);l=a[...,:3]@np.array([.3,.55,.15],np.float32);G=lambda s:cv2.GaussianBlur(l,(0,0),s);h=(G(.8)-G(7));h/=h[a[...,3]>128].std()+1e-3;save(nrm(np.clip(h,-2.5,2.5)*.55,3.2),nb)
            if k=='cloth':
                nb=b+'_n';q['n']='k_'+nb
                if nb not in done:
                    done.add(nb);nt=TX+(m['nt'] or '-');im=np.asarray(Image.open(TX+t).convert('RGB').resize((1024,1024),1),np.float32)@np.array([.3,.55,.15],np.float32)
                    if os.path.isfile(nt):Image.open(nt).convert('RGB').resize((1024,1024),1).save(f'{D}/t/k_{nb}.webp',quality=86,method=5)
                    else:save(nrm((cv2.GaussianBlur(im,(0,0),1.2)-cv2.GaussianBlur(im,(0,0),24))/22,2.4),nb) # 凹凸の 絵が ない 服：しわの 明暗から おこす
        o[k]=q
    J[w]=o
json.dump(J,open(D+'/folk.json','w'),separators=(',',':'));print(len(done),'枚',sum(os.path.getsize(x) for x in glob.glob(D+'/t/k_*'))>>10,'KB')
