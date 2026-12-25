# 衛星写真（Sentinel-2）の 雲の少ない日を さがす
import urllib.request,re,json,sys,concurrent.futures as F
B="https://sentinel-cogs.s3.us-west-2.amazonaws.com/"
def ls(p):
    x=urllib.request.urlopen(B+"?list-type=2&delimiter=/&prefix="+p,timeout=30).read().decode();return re.findall(r"<CommonPrefixes><Prefix>([^<]+)",x)
def go(t):
    z,b,s=t; r=[]
    def m(ym):
        o=[]
        for d in ls(f"sentinel-s2-l2a-cogs/{z}/{b}/{s}/{ym}/"):
            n=d.rstrip('/').split('/')[-1]
            try:
                j=json.loads(urllib.request.urlopen(B+d+n+".json",timeout=30).read());p=j['properties'];o.append((round(p.get('eo:cloud_cover',99),1),round(p.get('s2:nodata_pixel_percentage',0),1),round(p.get('view:sun_elevation',0)),n))
            except Exception as e: pass
        return o
    yms=[f"{y}/{mo}" for y in (2021,2022,2023) for mo in sys.argv[2].split(',')]
    with F.ThreadPoolExecutor(12) as ex:
        for o in ex.map(m,yms): r+=o
    r.sort(key=lambda a:a[0]+a[1]*2);return r[:6]
t=sys.argv[1].split('/');print(sys.argv[1],*go(t),sep='\n ')
