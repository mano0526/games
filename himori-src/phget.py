import json,sys,os,urllib.request as u,concurrent.futures as cf
D=os.environ.get('PHD',os.path.join(os.path.dirname(os.path.abspath(__file__)),'.ph',''));H={'User-Agent':'texture-fetch/1.0'};os.makedirs(D,exist_ok=True)
def get(url,p):
    if os.path.exists(p) and os.path.getsize(p)>0:return p
    for i in range(3):
        try:
            b=u.urlopen(u.Request(url,headers=H),timeout=60).read();open(p,'wb').write(b);return p
        except Exception as e:err=e
    print('x',url,err)
def files(n):
    p=get(f'https://api.polyhaven.com/files/{n}',D+n+'.json');return json.load(open(p)) if p else {}
def fetch(n,maps,res='1k'):
    f=files(n);o={}
    for m in maps:
        if m not in f:print(n,'no',m,[k for k in f][:12]);continue
        r=f[m].get(res) or f[m]['1k'];q=r.get('jpg') or r.get('png');o[m]=get(q['url'],f"{D}{n}_{m}_{res}.{q['url'].split('.')[-1]}")
    return o
if __name__=='__main__':
    ns=sys.argv[1].split(',')
    with cf.ThreadPoolExecutor(8) as ex:r=list(ex.map(lambda n:(n,fetch(n,['Diffuse'])),ns))
    from PIL import Image,ImageDraw
    W=8;s=Image.new('RGB',(W*200,((len(r)+W-1)//W)*216));d=ImageDraw.Draw(s)
    for i,(n,o) in enumerate(r):
        if 'Diffuse' in o and o['Diffuse']:s.paste(Image.open(o['Diffuse']).convert('RGB').resize((198,198)),(i%W*200,i//W*216))
        d.text((i%W*200+2,i//W*216+200),n[:32],fill=(255,255,0))
    s.save(D+'sheet.png')
