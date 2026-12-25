# get.py kind res name... : Poly Haven から取る（並列）
import sys,json,os,urllib.request as U
from concurrent.futures import ThreadPoolExecutor as P
S=os.path.dirname(os.path.abspath(__file__)); 
def dl(u,p):
    if os.path.exists(p) and os.path.getsize(p)>0: return
    os.makedirs(os.path.dirname(p),exist_ok=True)
    for i in range(4):
        try:
            r=U.Request(u,headers={'User-Agent':'asset-fetch'}); d=U.urlopen(r,timeout=120).read(); open(p+'.t','wb').write(d); os.rename(p+'.t',p); return
        except Exception as e: err=e
    print('NG',u,err)
def files(n): 
    p=f'{S}/ph/api/{n}.json'; dl(f'https://api.polyhaven.com/files/{n}',p); return json.load(open(p))
kind,res,names=sys.argv[1],sys.argv[2],sys.argv[3:]
jobs=[]
def one(n):
    f=files(n); r=res
    if kind=='hdr': return [(f['hdri'][r]['hdr']['url'],f'{S}/hdr/{n}_{r}.hdr')]
    if kind=='tex':
        o=[]
        for k,m in (('Diffuse','c'),('nor_gl','n'),('Rough','r'),('Displacement','h'),('AO','a'),('Metal','m')):
            if k in f and r in f[k]: o.append((f[k][r]['jpg' if 'jpg' in f[k][r] else 'png']['url'],f'{S}/tex/{n}/{m}_{r}.jpg'))
        return o
    if kind=='model':
        g=f['gltf'].get(r) or f['gltf']['1k']; g=g['gltf']; o=[(g['url'],f'{S}/mdl/{n}/{n}.gltf')]
        return o+[(v['url'],f'{S}/mdl/{n}/{k}') for k,v in g['include'].items()]
with P(12) as ex:
    for l in ex.map(one,names): jobs+=l
    list(ex.map(lambda a:dl(*a),jobs))
print(len(jobs),'files')
