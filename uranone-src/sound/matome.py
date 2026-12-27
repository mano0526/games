# 書き出した 曲の json を web/songs.json へ まとめ、曲ごとの 調（ky・md）・拍ごとの 和音（h）・はね（sw）を 足す：python3 matome.py [置き場]
# 拍あそび（battle.js の rhythm）が これを 見て、曲に 合う 音を 鳴らす。曲を 足す・直したら 必ず
import os,sys,re,json,glob,collections; os.environ['DRY']='1'
import numpy as np, ikusa, ikusa2, songs5, machi, ura
from lib import NM
J=json.load(open('../web/songs.json')); D=sys.argv[1] if len(sys.argv)>1 else None
NEW=set(ikusa.NEW)
src=''.join(open(f).read() for f in('songs.py','songs2.py','songs3.py','songs4.py','songs5.py','ikusa.py','ikusa2.py','machi.py','ura.py'))
for k in J:
    if D and os.path.exists(f'{D}/{k}.json'): J[k]=json.load(open(f'{D}/{k}.json'))
    fn=getattr(ura,k,None) if k in ura.NEW else getattr(ikusa2,k,None) or getattr(machi,k,None) or getattr(songs5,k,None)
    if fn is None or k.startswith('amb'): continue
    s=fn('/tmp')
    if not hasattr(s,'log') or not s.log: continue
    b=[q for q in re.split(r'\ndef ',src) if q.startswith(k+'(')]; b=b[-1] if b else re.findall(r'\n'+k+r'=.*',src)[-1:] or ''; b=b if isinstance(b,str) else ''
    c=collections.Counter((a.rstrip('0123456789'),q) for a,q in re.findall(r"(?:dg|G|Q)\('([A-G][#b]?\d)','(\w+)'",b)); ky,md=c.most_common(1)[0][0] if c else ('C','maj')
    if k in('boss3','black3','horn3','bell3'): md='maj'; ky=[a for (a,q),_ in c.most_common() if q=='maj'][0]
    n=int(round(s.bars*s.bpb)); H=np.zeros((n,12)); L=[[] for _ in range(n)]
    for (_,t,p,d,v) in s.log:
        for i in range(max(0,int(t+.02)),min(n,int(np.ceil(t+d-.02)))):
            o=min(t+d,i+1)-max(t,i); H[i,p%12]+=o*v; L[i].append(p)
    h=''
    for i in range(n):
        w=H[i]+.35*(H[i-1]+H[(i+1)%n]); w=w/(w.max()+1e-9); b_=min(L[i])%12 if L[i] else None; best=(-9,0)
        for r in range(12):
            for q,t3 in((0,4),(1,3)): 
                f=w[r]+w[(r+t3)%12]+w[(r+7)%12]*.8+(.5 if b_==r else 0)-.5*sum(w[z] for z in range(12) if z not in(r,(r+t3)%12,(r+7)%12)); best=max(best,(f,r*2+q))
        h+=chr(97+best[1])
    J[k].update(h=h,ky=NM[ky],md={'har':'min','dor':'min'}.get(md,md)); 
    if s.sw: J[k]['sw']=round(.5*(1+s.sw),3)
if 'boss2' in NEW: J['boss2']['sw']=.667
import zlib
for k in J:   # 中身が 変わったら 古い 控えを 読ませない
    if os.path.exists(f'../../uranone/s/{k}_b.mp3'): J[k]['v']='%05x'%(zlib.crc32(open(f'../../uranone/s/{k}_b.mp3','rb').read()+open(f'../../uranone/s/{k}_a.mp3','rb').read())&0xfffff)
json.dump(J,open('../web/songs.json','w'),ensure_ascii=False,separators=(',',':'),sort_keys=True); print(len(J),{k:(J[k].get('ky'),J[k].get('md'),J[k].get('sw')) for k in J if 'h' in J[k]})
