# Poly Haven（CC0）の実写スキャンを、ゲーム用にまとめる： tex/(1K) tex2/(2K) tex4/(4K)
import sys,os,numpy as np;from PIL import Image;Image.MAX_IMAGE_PIXELS=None
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from phget import fetch
import concurrent.futures as cf
# 名前: (素材, 平均の色(リニアでなく見た目の値), 元の色みを残す割合, 色の強さ)
P={'wood':('rough_wood',(.30,.27,.235),.35,1.05),'beam':('fine_grained_wood',(.155,.115,.085),.4,1.5),'thatch':('thatch_roof_angled',(.285,.245,.175),.15,1.15),'wall':('worn_mossy_plasterwall',(.50,.465,.39),.7,1.0),'stone':('rock_boulder_dry',(.285,.285,.27),.35,.95),
 'bark':('japanese_cedar_bark',(.185,.135,.10),.6,1.25),'mud':('brown_mud_02',(.165,.130,.098),.5,1.1),'gravel':('river_small_rocks',(.25,.23,.205),.6,1.15),'litter':('dry_decay_leaves',(.20,.115,.065),.7,1.1),'moss':('forest_leaves_02',(.125,.150,.055),.45,1.0),'fabric':('rough_linen',(.78,.77,.755),.0,1.6)}
def one(k,res):
    n,mc,keep,ct=P[k];o=fetch(n,['Diffuse','nor_gl','arm','Displacement'],'4k');sz={1:1024,2:2048,4:4096}[res];L=lambda p,m:np.asarray(Image.open(p).convert(m).resize((sz,sz),3 if sz<4096 else 0),dtype=np.float32)/255
    d=L(o['Diffuse'],'RGB');m=d.mean((0,1));l=d.mean(-1,keepdims=True);ml=l.mean();hue=d/np.maximum(l,1e-3)/(m/ml);q=np.array(mc)*(np.maximum(1+(l/ml-1)*ct,.05))*(1+(hue-1)*keep)
    q=np.clip(q,0,1);D=os.environ.get('PHO') or f'../himori/tex{res if res>1 else ""}/';os.makedirs(D,exist_ok=True);sv=lambda a,s,ql:Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).save(D+k+s+'.webp',quality=ql,method=4)
    sv(q,'_d',{1:84,2:80,4:74}[res]);
    if os.environ.get('PHO'):return
    if res==4 and k!='stone' and k!='wood' and k!='thatch':return
    sv(L(o['nor_gl'],'RGB'),'_n',{1:86,2:80,4:72}[res]);
    if res==4:return
    a=L(o['arm'],'RGB');h=np.asarray(Image.open(o['Displacement']) if 'Displacement' in o else Image.open(o['Diffuse']).convert('L'));h=h.astype(np.float32);h=h[...,0] if h.ndim>2 else h;h=np.asarray(Image.fromarray(h).resize((sz,sz),2));lo,hi=np.percentile(h,[1,99]);h=np.clip((h-lo)/(hi-lo+1e-9),0,1);sv(np.stack([a[...,0],a[...,1],h],-1),'_r',78)
if __name__=='__main__':
    ks=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='all' else list(P)
    if '--get' in sys.argv:
        with cf.ThreadPoolExecutor(6) as ex:list(ex.map(lambda k:fetch(P[k][0],['Diffuse','nor_gl','arm','Displacement'],'4k'),ks));sys.exit()
    for k in ks:
        for r in (4,) if os.environ.get('PHO') else (1,2)+((4,) if k in('wood','stone','thatch') else ()):one(k,r)
        print(k)
