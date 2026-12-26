import json,urllib.request,sys,os,concurrent.futures as F
# 使い方: phget.py 解像度 名前…（色・粗さ・法線・高さ）
def g(n):
    j=json.loads(urllib.request.urlopen(urllib.request.Request("https://api.polyhaven.com/files/"+n,headers={'User-Agent':'texture-fetch'}),timeout=60).read())
    for k,s in(('Diffuse','d'),('Rough','r'),('nor_gl','n'),('Displacement','h'),('Metal','m')):
        if k in j:
            u=j[k][sys.argv[1]]['jpg']['url'];o=f"ph/{n}_{s}.jpg"
            if not os.path.exists(o):open(o,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'texture-fetch'}),timeout=120).read())
    return n
with F.ThreadPoolExecutor(6) as ex:print(list(ex.map(g,sys.argv[2:])))
