# 編み直し：もとの 曲（songs*.py・ikusa*.py）の 音は かえず、場面の 強弱だけ つける（2026-12-27「緩急」）
# cut＝(始め, 終わり, 音の 入れ物, 残す 大きさ)、roll＝たたみかけ (始めの小節, 何小節)、tome＝全員が 止まる 所 (拍, 拍)、yo＝全体の 流れ
from ura import *
import songs5,lib
PLAN=dict(
 last1=dict(m='songs5',cut=[(0,4,'kd dr bm bs',0),(16,20,'kd dr bm',0),(16,20,'pd bs st br',.45),(20,24,'kd dr bm',.0)],roll=[(20,4)],tome=[(95,96)],yo=[(0,.75),(8,.95),(16,.8),(20,.8),(23.9,1.05),(24,1.12),(32,1.12)],nk='pd st ch br hp'),
 last2=dict(m='songs5',cut=[(0,4,'kd dr cp bs br',0),(24,32,'kd dr cp bl ld',0),(24,28,'bs br pd',.35),(28,32,'bs br',.8)],roll=[(28,4)],tome=[(127,128),(222,224)],yo=[(0,.8),(4,.98),(23.9,1.),(24,.75),(28,.75),(31.7,1.1),(32,1.05),(40,1.08),(56,1.12)],nk='pd st ch br mb'),
 tact=dict(m='songs5',cut=[(0,4,'kd dr tk bs',0),(20,28,'kd dr tk',0),(20,24,'bs st br pn',.5)],roll=[(24,4)],tome=[(83,84)],yo=[(0,.75),(4,.95),(20,.8),(27.9,1.05),(28,1.1),(48,1.12)],nk='st br'),
 stamp=dict(m='ikusa',cut=[(0,4,'bm sn st_ tb',0),(20,24,'bm sn st_ tb tu',0),(20,24,'ac cl',.6)],roll=[(22,2)],tome=[(95,96)],yo=[(0,.8),(4,.95),(20,.75),(24,1.05),(40,1.12)],nk='vn br cl'),
 mid=dict(m='ikusa',cut=[(0,4,'wd tk',0),(16,20,'wd tk cb tm',0),(16,18,'pz pz2 vc',.35)],tome=[(99,100)],yo=[(0,.75),(4,.95),(16,.75),(19.9,1.05),(20,1.12),(28,1.12)],nk=''),
 black1=dict(m='ikusa',cut=[(12,16,'bd sn gr',0),(12,14,'bw pd',.5)],roll=[(14,2)],tome=[(63,64)],yo=[(0,.85),(12,.75),(15.9,1.),(16,1.1),(32,1.1)],nk='pd ch br'),
 boss1=dict(m='ikusa',cut=[(24,28,'tm pd br',.25),(28,32,'tm',.6)],roll=[(28,4)],tome=[(95,96)],yo=[(0,.8),(8,.95),(24,.75),(31.9,1.05),(32,1.12),(40,1.12)],nk='og ch st'),
 horn1=dict(m='songs3',cut=[(12,16,'bm dr fh bs',0),(12,14,'br st cs',.55)],roll=[(14,2)],tome=[(63,64)],yo=[(0,.85),(12,.8),(16,1.05),(32,1.1)],nk='st br ch pd'),
 bell1=dict(m='songs4',cut=[(12,16,'bm dr bs',0),(12,14,'br st cs',.55)],roll=[(14,2)],tome=[(63,64)],yo=[(0,.85),(12,.8),(16,1.05),(32,1.1)],nk='st br ch pd'))
def make(k,o):
    P=PLAN[k]; f=getattr(sys.modules[P['m']],k); r0=lib.Song.render; got={}
    lib.Song.render=lambda s,out,lu=-17.,*a,**q:got.update(s=s,lu=lu) or s
    try: f(o)
    finally: lib.Song.render=r0
    s=got['s']; b1=s.bpb*s.sp*SR; dk=[q for q in s.B if q in('kd','dr','bm','sn','bd','tm')]
    for a,b,L,g in P['cut']:   # もう 並べた 音を その 小節だけ 小さく（ひびきの しっぽは のこる）
        for q in L.split(): x=s.B[q]['x']; i,j=int(a*b1),int(b*b1); e=np.full(j-i,g,float); n=min(len(e)//4,int(.03*SR)); e[:n]=np.linspace(1,g,n) if a else g; e[-n:]=np.linspace(g,1,n); x[i:j]*=e[:,None]
    for a,b in P.get('tome',()):
        for q in s.B:
            if q=='cr': continue
            x=s.B[q]['x']; i,j=int(s.t(a)*SR),int(s.t(b)*SR); n=int(.02*SR); e=np.zeros(j-i); e[:n]=np.linspace(1,0,n); e[-n//2:]=np.linspace(0,1,len(e[-n//2:])); x[i:j]*=e[:,None]
    s.bus('rl_',stem='a',g=.6,rv='room',rg=.2)
    if 'cr' not in s.B: s.bus('cr',stem='b',g=.35,rv='hall',rg=.2)
    for a,n in P.get('roll',()):
        N_=n*s.bpb
        for i in range(N_):
            if any(x<=a*s.bpb+i<y for x,y in P.get('tome',())): continue
            u=i/N_; m_=1 if u<.25 else 2 if u<.6 else 4
            for j in range(m_): s.put('rl_',SNr(),s.t(a*s.bpb+i+j/m_),.4+.65*u)
        s.put('cr',crash()(),s.t((a+n)*s.bpb),1.); s.put('cr',swell(s.sp*3),s.t((a+n)*s.bpb-3),.9)
    # 太鼓が ぬけるように
    if P['nk']:
        d=sum(np.abs(s.B[q]['x']).max(1)*s.B[q]['g'] for q in dk); h=256; e=d[:len(d)//h*h].reshape(-1,h).max(1); e=e/(np.percentile(e,99)+1e-6); y=np.zeros(len(e)); c=0
        for i,v in enumerate(e): c=max(min(1,v),c*.93); y[i]=c
        g=1-.38*np.interp(np.arange(len(d)),np.arange(len(e))*h,y)
        for q in P['nk'].split():
            f0_=s.B[q]['fx']; s.B[q]['fx']=(lambda x,f=f0_:(f(x) if f else x)*g[:,None])
    yure(s,P['yo']); s.name=k; return r0(s,o,got['lu'])
if __name__=='__main__':
    o=sys.argv[1]
    for k in sys.argv[2:]: json.dump(make(k,o),open(f'{o}/{k}.json','w'))
