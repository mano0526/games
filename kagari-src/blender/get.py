# Poly Haven（CC0）の素材を 置き場 PH へ取ってくる： python get.py t:名前[:2k] m:名前[:2k] …
import sys,os,json,urllib.request,concurrent.futures as cf
PH=os.environ['PH'];H={'User-Agent':'asset-fetch'}
def G(u):return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=120).read()
def dl(u,p):
    if os.path.exists(p):return
    os.makedirs(os.path.dirname(p),exist_ok=True);b=G(u);open(p,'wb').write(b)
def one(a):
    k,n,*r=a.split(':');res=r[0] if r else '2k';f=json.loads(G(f'https://api.polyhaven.com/files/{n}'));J=[]
    if k=='t':
        for m,key in(('diff','Diffuse'),('rough','Rough'),('nor','nor_gl'),('disp','Displacement')):
            if key in f:
                q=f[key].get(res) or f[key]['2k'];x='jpg' if 'jpg' in q else 'png';J.append((q[x]['url'],f'{PH}/t/{n}/{m}.{x}'))
    else:
        q=f['blend'].get(res) or f['blend']['1k'];b=q['blend'];J.append((b['url'],f'{PH}/m/{n}/{n}.blend'))
        for p,v in b['include'].items():
            if '..' in p:continue
            J.append((v['url'],f'{PH}/m/{n}/{p}'))
    return n,J
with cf.ThreadPoolExecutor(8) as ex:
    A=list(ex.map(one,sys.argv[1:]));list(ex.map(lambda j:dl(*j),[j for _,J in A for j in J]))
print('ok',[n for n,_ in A])
