# Poly Haven（CC0）の素材を取る。 PH=置き場 python fetch.py m:名前 t:名前 …（m 形、t 面の絵。2k は m2: t2:）
import os,sys,json,urllib.request as U
from concurrent.futures import ThreadPoolExecutor as E
PH=os.environ['PH'];H={'User-Agent':'asset-fetch'}
def get(u,p):
    if os.path.exists(p) and os.path.getsize(p)>0:return
    os.makedirs(os.path.dirname(p),exist_ok=True)
    for k in range(4):
        try:d=U.urlopen(U.Request(u,headers=H),timeout=90).read();open(p,'wb').write(d);return
        except Exception as e:er=e
    print('だめ',u,er)
def one(a):
    k,n=a.split(':');r='2k' if k.endswith('2') else '1k';J=json.loads(U.urlopen(U.Request('https://api.polyhaven.com/files/'+n,headers=H),timeout=60).read())
    if k[0]=='m':
        b=J['blend'][r]['blend'];get(b['url'],f'{PH}/m/{n}/{n}.blend');return [(v['url'],f'{PH}/m/{n}/{q}') for q,v in b['include'].items()]
    L=[]
    for key,s in(('Diffuse','diff'),('nor_gl','nor'),('Rough','rough'),('Displacement','disp'),('AO','ao')):
        kk=next((x for x in J if x.lower()==key.lower()),None)
        if kk is None:continue
        f=J[kk][r];f=f.get('jpg') or f.get('png');L.append((f['url'],f"{PH}/t/{n}/{s}.{f['url'].split('.')[-1]}"))
    return L
with E(12) as ex:
    fs=[]
    def safe(a):
        try:return one(a)
        except Exception as e:print('だめ',a,e);return []
    for L in ex.map(safe,sys.argv[1:]):fs+=L
    list(ex.map(lambda a:get(*a),fs));print(len(fs),'こ')
