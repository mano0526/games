# Poly Haven（CC0）の素材を取る。 PH=置き場 python3 get.py m:モデル名[:2k] t:材質名[:2k] h:空の名[:2k] …
import sys,os,json,urllib.request,concurrent.futures as cf
PH=os.environ['PH'] or sys.exit('PH が ない');UA={'User-Agent':'asset-fetch/1.0'}
def rd(u):return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=90).read()
def sv(u,f):
    if os.path.exists(f):return
    os.makedirs(os.path.dirname(f),exist_ok=True)
    for k in range(4):
        try:d=rd(u);break
        except Exception as e:
            if k==3:print('NG',u,e);return
    open(f+'.part','wb').write(d);os.rename(f+'.part',f)
J=[]
for a in sys.argv[1:]:
    k,n,*r=a.split(':');r=r[0] if r else '2k';F=json.loads(rd('https://api.polyhaven.com/files/'+n))
    if k=='m':
        if r not in F['blend']:r='1k'
        b=F['blend'][r]['blend'];J.append((b['url'],f'{PH}/m/{n}/{n}.blend'))
        for p,q in b.get('include',{}).items():J.append((q['url'],f'{PH}/m/{n}/{p}'))
    elif k=='t':
        for m,s in(('Diffuse','diff'),('nor_gl','nor'),('Rough','rough'),('Displacement','disp'),('AO','ao')):
            if m in F:
                q=F[m][r];q=q.get('jpg') or q.get('png');J.append((q['url'],f'{PH}/t/{n}/{s}.jpg'))
    else:J.append((F['hdri'][r]['hdr']['url'],f'{PH}/h/{n}.hdr'))
with cf.ThreadPoolExecutor(12) as x:list(x.map(lambda j:sv(*j),J))
print(len(J))
