# 篝ノ塔の 曲。ピアノと 弦。1つの 主題 TH が 形を 変えて もどって来る。旋律・進行は ここで 作った
#   DST=出力 python3 music.py 曲名…      → m_曲.mp3 と m_曲.json（くり返しの 位置）
import sys,json,subprocess
from lib import *
import lib
DST=os.environ['DST']
P=lambda s:[nn(x) for x in s.split()]
CH={'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'m7':[0,3,7,10],'M7':[0,4,7,11],'sus':[0,5,7],'sus2':[0,2,7],'dim':[0,3,6],'m6':[0,3,7,9],'m9':[0,3,7,10,14],'aug':[0,4,8],'m7b5':[0,3,6,10],'add9':[0,4,7,14],'madd9':[0,3,7,14],'dim7':[0,3,6,9]}
def cp(c):
    a=re.match(r'([A-G][#b]?)(.*?)(?:/([A-G][#b]?))?$',c);r=nn(a[1]+'0')%12;return r,[(r+i)%12 for i in CH[a[2]]],(nn(a[3]+'0')%12 if a[3] else r)
class Vo:  # 和音の 声部を なめらかに つなぐ
    def __init__(s,n,lo,hi):s.n=n;s.lo=lo;s.hi=hi;s.v=None
    def __call__(s,c):
        r,q,b=cp(c);C=[p for p in range(s.lo,s.hi+1) if p%12 in q];import itertools as it
        best=None
        for v in it.combinations(C,s.n):
            if len({p%12 for p in v})<min(s.n,len(q),3):continue
            if min(b2-a2 for a2,b2 in zip(v,v[1:]))<3 if s.n>1 else False:continue
            k=sum(abs(a-b) for a,b in zip(v,s.v)) if s.v else abs(np.mean(v)-(s.lo+s.hi)/2)*2
            if best is None or k<best[0]:best=(k,v)
        s.v=best[1] if best else tuple(C[:s.n]);return list(s.v)
low=lambda pc,lo:((pc-lo)%12)+lo
TH=[('D4',2),('A4',1.5),('G4',.5),('F4',3),('E4',1),('F4',1.5),('G4',.5),('A4',1),('C5',1),('A4',4),('Bb4',2),('A4',1),('G4',1),('A4',1.5),('F4',.5),('D4',2),('G4',1),('F4',1),('E4',1),('C#4',1),('D4',4)]
TC=['Dm','Bb','F','Am','Gm','Dm','A7','Dm']
def J(s=.012):return float(lib.rng.normal()*s)
def line(M,ins,mel,t,b,v=.6,g=1,tr=0,leg=1.02,hum=.012,cres=None,**k):
    for n,d in mel:
        if n!='-':M.n(ins,(nn(n) if isinstance(n,str) else n)+tr,max(0,t+J(hum)),d*b*leg,min(1,max(.05,v+J(.04))),g,cres,**k)
        t+=d*b
    return t
def pad(M,c,V,t,d,v=.4,g=1,ins=('vc','va','va','vn'),bass=None,cres=(.7,1)):
    for i,p in enumerate(V(c)):M.n(ins[min(i,len(ins)-1)],p,max(0,t+J(.02)),d,v,g,cres)
    if bass:M.n(bass,low(cp(c)[2],28),t,d,v+.1,g*1.0,cres)
def save(n,x,N,loop=True):
    pre=int(.6*SR)
    if loop:x=np.concatenate([x[-pre:],x,x[:pre]])
    else:x=x[:N];e=int(1.2*SR);x[-e:]*=np.linspace(1,0,e)[:,None]
    pk=np.abs(x).max();x=x*min(1,.97/pk);r=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-codec:a','libmp3lame','-b:a','128k',f'{DST}/m_{n}.mp3'],input=x.tobytes());json.dump([.6,N/SR] if loop else [0,0],open(f'{DST}/m_{n}.json','w'));print(n,round(N/SR,1),'秒 最大',round(float(pk),2),'平均',round(float(np.sqrt((x**2).mean())),3))
def arp(M,c,t,b,pat,ins='pi',lo=50,v=.38,g=.8,st=.5,hold=3):
    r,q,bs=cp(c);A=[p for p in range(low(bs,lo),low(bs,lo)+30) if p%12 in q]
    for i,k in enumerate(pat):
        if k is not None:M.n(ins,A[min(k,len(A)-1)],max(0,t+i*st*b+J(.010)),min(hold,len(pat)-i)*st*b,v+(.08 if i==0 else 0)+J(.03),g)
# ────────────────────────────────
def title():  # 塔の 前：ピアノが 主題を ゆっくり、2度目は チェロ、さいごに 弦が ひろがる
    b=60/58;S=[TC,['Dm','Bb','Gm','A7'],TC,['Bb','F/A','Gm7','Dm/F','Eb','Bb/D','A7sus' if 0 else 'Asus','A7']];n=sum(map(len,S));M=Mix(n*4*b,8);V=Vo(4,48,74);t=0
    for si,sec in enumerate(S):
        for i,c in enumerate(sec):
            T=t+i*4*b;pat=[0,2,4,3,5,4,2,3] if si!=1 else [0,None,2,None,3,None,2,None];arp(M,c,T,b,pat,v=.30+.06*(si>1),g=.62,lo=38)
            if si:pad(M,c,V,T,4*b,.25+.12*(si==3)+.04*i/len(sec),.55 if si<3 else .85,bass='cb' if si!=1 else None,cres=(.6,1))
        if si==0:line(M,'pi',TH,t,b,.52,.95,tr=12)
        if si==1:line(M,'hp',[('A5',1),('D5',1),('F5',2),('D5',1),('F5',1),('Bb5',2),('G5',1),('Bb5',1),('D6',2),('C#6',2),('A5',2)],t,b,.4,.5)
        if si==2:line(M,'vc',TH,t,b,.62,1.5,cres=(.75,1));line(M,'pi',[('-',6),('E5',.5),('F5',.5),('D5',1),('-',6),('C5',1),('E5',1),('-',6),('A5',1),('F5',1),('-',6),('A5',2)],t,b,.35,.6)
        if si==3:line(M,'vn',[('D5',3),('F5',1),('C5',4),('Bb4',2),('D5',2),('F5',4),('G5',3),('Eb5',1),('D5',2),('F5',2),('E5',4),('C#5',4)],t,b,.62,1.3,cres=(.7,1));M.hit('susCymb1-cresc-Long*',t+7*4*b-1,.10)
        t+=len(sec)*4*b
    for k in(0,8,12,20):M.hit('gongHit_p.wav',k*4*b,.16)
    save('title',M.out(.60,.085),M.N)
def maps(n,key,bpm,color):  # 地図：考える間の 静かな 曲。主題の かけら
    b=60/bpm;V=Vo(3,50,72);tr=key;Q={'map1':['Dm','Dm','Bb','Bb','Gm','Gm','A7sus' if 0 else 'Asus','A7']*2,'map2':['Dm9' if 0 else 'Dm7','G','Dm7','G','Bb','C','Am7','Dm7']*2,'map3':['Dm','Eb','Dm','Eb','Bb','Gm','Edim','A7']*2}[n];M=Mix(len(Q)*4*b,8)
    tp=lambda c:c
    for i,c in enumerate(Q):
        T=i*4*b;pad(M,c,V,T,4*b,.26,.55,bass='cb' if i%2==0 or n!='map2' else None)
        if n=='map1':
            for k,x in enumerate([0,None,None,2,None,3,None,None]):
                if x is not None:arp(M,c,T+k*.5*b,b,[x],ins='cbp' if x==0 else 'vcp',lo=28 if x==0 else 43,v=.45,g=.7,hold=2)
        elif n=='map2':arp(M,c,T,b,[0,2,3,4,5,4,3,2],ins='hp',lo=45,v=.4,g=.55)
        else:arp(M,c,T,b,[0,None,3,None,2,None,4,None],lo=38,v=.3,g=.6);(M.n('gl',nn('A5'),T,3,.4,.6) if i%2==0 else None)
    A=[('-',2),('D5',1),('A5',1),('G5',.5),('F5',2.5),('-',1),('-',2),('F5',1),('E5',1),('D5',4),('-',2),('Bb4',1),('D5',1),('G5',1.5),('F5',.5),('E5',2),('-',1),('E5',1),('D5',1),('E5',1),('C#5',4)]
    B2=[('F5',3),('E5',1),('D5',4),('-',2),('D5',1),('F5',1),('Bb5',3),('A5',1),('G5',2),('D5',2),('Bb4',4),('A4',2),('D5',2),('C#5',4)]
    if n=='map3':A=[('A5',2),('D5',2),('Bb5',2),('G5',2),('A5',2),('D5',2),('Eb5',4),('F5',2),('D5',2),('G5',1),('F5',1),('D5',2),('E5',2),('Bb4',2),('A4',4)]
    if n=='map2':A=[('A5',1.5),('G5',.5),('F5',1),('D5',1),('B4',4),('-',1),('A4',1),('D5',1),('F5',1),('G5',4),('F5',1.5),('D5',.5),('Bb4',2),('E5',1),('G5',1),('C5',2),('E5',1),('C5',1),('A4',2),('D5',4)];B2=[('D5',1),('F5',1),('A5',1),('C6',1),('B5',4),('A5',1),('F5',1),('D5',2),('G5',2),('D5',2),('F5',3),('D5',1),('E5',3),('G5',1),('A5',2),('E5',2),('D5',4)]
    line(M,color[0],A,0,b,.46,color[2]);line(M,color[1],B2,32*b,b,.5,color[3],cres=(.7,1))
    if n=='map1':line(M,'pi',B2,32*b,b,.34,.5,tr=0)
    save(n,M.out(.60,.075),M.N)
def battle(n,bpm,secs,lead,drive,sig,tr=0,extra=None,rms=.115):
    """戦い：弦の きざみ・ピアノの 低音・太鼓・主題。secs＝[(和音の ならび, 旋律, 厚さ)]"""
    b=60/bpm;L=sig;N=sum(len(s[0]) for s in secs);M=Mix(N*L*b,7);t=0;V=Vo(3,50,71);V2=Vo(3,55,76)
    for si,(C,mel,th) in enumerate(secs):
        for i,c in enumerate(C):
            T=t+i*L*b;r,q,bs=cp(c);root=low((bs+tr)%12,28);c2=c
            A=[p+tr for p in V(c)];D2=drive[(i+si)%len(drive)] if isinstance(drive[0],list) else drive
            for k,x in enumerate(D2):   # きざみ
                if x is None:continue
                w,ac=x if isinstance(x,tuple) else (x,0);tt=T+k*L*b/len(D2)+J(.006);vv=.42+.30*ac+.05*th
                p=[root+12,A[0],A[1],A[2]][w%4]+(12 if w>3 else 0);M.n('vcs' if p<57 else 'vas',p,tt,.16,vv,.95);
                if th>1 and p<72:M.n('vns',p+12,tt,.14,vv*.9,.55)
                if ac and th:M.n('cbs',root,tt,.22,vv+.1,.9)
            if th>0:
                for k,f in ([(0,1),(1.5,.55),(3,.7)] if L==4 else [(0,1),(L-1,.6)]):M.n('pi',root,T+k*b,b*1.1,.5+.3*f,.85);M.n('pi',root+12,T+k*b,b*1.1,.45+.25*f,.55)
            else:M.n('pi',root,T,L*b*.9,.55,.9);M.n('pi',root+7,T+L*b*.5,L*b*.4,.4,.5)
            if th>1:
                for p in A:M.n('va' if p<65 else 'vn',p,T,L*b,.42+.08*th,.55,(.7,1))
                M.hit('Timpani/Timpani1_Hit_v4*' if 0 else 'Timpani/Timpani2_Hit_v3*',T,.22,.1,.5);M.hit('BDrumNewhit_v4*',T,.30,0,.4)
                if i%2:M.hit('BDrumNewhit_v2*',T+(L-1)*b,.20,0,.4);M.hit('BDrumNewhit_v3*',T+(L-.5)*b,.22,0,.4)
            elif th==1:M.hit('BDrumNewhit_v2*',T,.22,0,.5)
            if th>2:
                for p in (root+24,root+31):M.n('tb',p,T,b*.9,.7,.5);M.n('hn',p+12 if p<52 else p,T,L*b*.9,.6,.5)
        for (ins,ml,oc,g,v) in mel:line(M,ins,ml,t,b,v,g,tr=tr+oc,cres=(.8,1) if ins in('vn','va','vc','sv') else None)
        t+=len(C)*L*b
        if th>1 or (si+1<len(secs) and secs[si+1][2]>1):M.hit('susCymb1-cresc-Short*',t-1.1,.10,.2)
        if si+1<len(secs) and secs[si+1][2]>1:M.hit('susCymb1-hit_f_rr*',t,.10,.2)
    if extra:extra(M,b,L)
    save(n,M.out(.50,rms,hp=34),M.N)
half=lambda m,k=.5:[(n,d*k) for n,d in m]
def act1():  # 石牢：4分の4、低い弦が 歩く。主題は ピアノ→バイオリン
    C1=['Dm','Dm','Bb','Bb','Gm','Gm','A7','A7'];C2=TC;C3=['Bb','C','Dm','Dm','Gm','Dm/F','Edim','A7']
    dr=[[(0,1),1,2,1,(3,0),1,2,1],[(0,1),1,2,(3,1),1,2,(1,1),2]]
    hook=[('D5',.5),('F5',.5),('A5',1),('G5',.5),('F5',.5),('E5',1),('F5',1),('D5',3),('D5',.5),('F5',.5),('Bb5',1),('A5',.5),('G5',.5),('F5',1),('G5',1),('D5',3),('Bb4',.5),('D5',.5),('G5',1),('F5',.5),('E5',.5),('D5',1),('E5',1),('Bb4',3),('C#5',1),('E5',1),('G5',1),('E5',1),('C#5',4)]
    ct=[('F5',3),('G5',1),('E5',3),('C5',1),('A5',3),('G5',1),('F5',2),('D5',2),('Bb5',2),('A5',1),('G5',1),('A5',2),('F5',2),('G5',2),('E5',2),('C#5',4)]
    battle('act1',104,[(C1,[],0),(C1,[('pi',hook,0,.95,.62)],1),(C2,[('vn',TH,12,1.2,.66),('hn',TH,0,.5,.5)],2),(C3,[('vn',ct,0,1.2,.7)],2),(['Dm','Bb','Gm','A7'],[('pi',half(hook[:20],1)[:14],0,.7,.5)],0)],None,dr,4)
def act2():  # 沈んだ書庫：8分の6の ように ゆれる。木管と ハープ
    C1=['Em','Em','C','C','Am','Am','B7','B7'];C2=['Em','D','C','B7','Am','Em/G','F#m7b5','B7'];dr=[[(0,1),2,3,(1,0),2,3],[(0,1),2,3,(4,1),3,2]]
    m1=[('B4',1),('E5',1),('G5',1),('F#5',2),('E5',1),('G5',2),('B5',1),('E5',3),('E5',1),('G5',1),('C6',1),('B5',2),('G5',1),('A5',2),('G5',1),('E5',3)][:8]+[('C5',1),('E5',1),('A5',1),('G5',2),('E5',1),('F#5',2),('A5',1),('D#5',3)]
    m2=[('E5',2),('B5',1),('A5',2),('F#5',1),('G5',2),('E5',1),('D#5',3),('C5',1),('E5',1),('A5',1),('B5',2),('G5',1),('A5',1),('G5',1),('F#5',1),('F#5',2),('D#5',1)]
    def ex(M,b,L):
        for i,c in enumerate((C1+C1+C2+C2)):arp(M,c,i*3*b,b,[0,2,3,4,3,2],ins='hp',lo=52,v=.42,g=.42)
    battle('act2',126,[(C1,[('fl',m1,0,.9,.5)],0),(C1,[('ob',m1,0,.9,.55)],1),(C2,[('vn',m2,0,1.2,.68),('cl',m2,-12,.7,.5)],2),(C2,[('vn',m2,0,1.2,.75),('fl',m2,12,.5,.6)],2),(C1,[('pi',m1,0,.7,.45)],0)],None,dr,3,extra=ex)
def act3():  # 月の鐘楼：冷たく 速い。鐘と 半音の ゆれ
    C1=['Cm','Cm','Db','Db','Cm','Cm','Abm' if 0 else 'Ab','G7'];C2=['Ab','Bb','Cm','Cm','Fm','Cm/Eb','Ddim','G7'];dr=[[(0,1),1,2,1,(0,1),1,2,3],[(0,1),1,(2,1),1,0,(3,1),2,1]]
    m1=[('G5',2),('C5',1),('Eb5',1),('D5',.5),('C5',.5),('G4',3),('Ab5',2),('Db5',1),('F5',1),('Eb5',.5),('Db5',.5),('Ab4',3),('G5',1.5),('F5',.5),('Eb5',1),('D5',1),('Eb5',2),('C5',2),('C6',1),('Bb5',1),('Ab5',1),('Eb5',1),('G5',1),('F5',1),('D5',1),('B4',1)]
    m2=[('Eb5',3),('F5',1),('D5',3),('Bb5',1),('C6',3),('Bb5',1),('G5',4),('Ab5',2),('G5',1),('F5',1),('G5',2),('Eb5',2),('F5',2),('D5',2),('B4',2),('D5',2)]
    def ex(M,b,L):
        for i in range(40):
            if i%2==0:M.n('gl',nn('C6') if i%4 else nn('G6'),i*4*b,3,.6,.6)
            if i%8==0:M.hit('gongHit_mf.wav',i*4*b,.12)
    battle('act3',126,[(C1,[],0),(C1,[('pi',m1,0,.95,.66)],1),(C2,[('vn',m2,0,1.25,.72),('hn',m2,-12,.6,.6)],2),(C1,[('vn',m1,0,1.0,.7),('pi',m1,12,.5,.6)],2),(C2,[('vn',m2,0,1.2,.8),('tb',m2,-24,.5,.7)],3)],None,dr,4,extra=ex)
def elite():  # 強敵：5拍子の つんのめる きざみ
    C1=['Dm','Dm','Eb','Dm','Dm','Dm','Bb','A7'];C2=['Gm','A7','Dm','Bb','Gm','Eb','Edim','A7'];dr=[(0,1),1,2,(0,1),1,2,(0,1),1,(3,1),2]
    m1=[('D5',1),('Eb5',.5),('D5',.5),('A4',1),('F4',2),('D5',1),('Eb5',.5),('D5',.5),('A5',3),('G5',1),('F5',.5),('Eb5',.5),('Bb4',3),('A4',5),('D5',1),('Eb5',.5),('D5',.5),('F5',1),('A5',2),('Bb5',1),('A5',1),('F5',3),('D5',1),('F5',1),('Bb5',1),('A5',2),('G5',1),('E5',1),('C#5',3)]
    m2=[('Bb5',3),('A5',1),('G5',1),('C#5',3),('E5',2),('F5',2),('E5',1),('D5',2),('D5',3),('F5',2),('G5',3),('Bb5',2),('G5',3),('Eb5',2),('Bb4',2),('E5',3),('A5',3),('G5',1),('E5',1)]
    battle('elite',138,[(C1,[],1),(C1,[('pi',m1,0,.9,.72),('hn',m1,-12,.5,.6)],2),(C2,[('vn',m2,0,1.25,.8)],2),(C1,[('vn',m1,0,1.0,.8),('tb',m1,-24,.55,.7)],3)],None,dr,5,rms=.125)
def boss1():  # 千錠の獄卒：重い 足どり。くさりの 打音と 主題の さかさま
    C1=['Dm','Dm','Dm','Eb','Dm','Dm','Bb','A7'];C2=TC;C3=['Bb','C','Dm','A7/C#','Bb','C','Eb','A7'];dr=[[(0,1),0,1,(0,1),2,1,(0,1),1],[(0,1),0,1,(0,1),(3,1),2,1,0]]
    m1=[('D4',1.5),('D4',.5),('Eb4',1),('D4',1),('A3',4),('D4',1.5),('F4',.5),('A4',1),('G4',1),('Eb4',4),('D4',1.5),('D4',.5),('F4',1),('A4',1),('D5',3),('C5',1),('Bb4',2),('F4',2),('E4',2),('C#4',2)]
    m3=[('D5',2),('F5',2),('E5',2),('G5',2),('A5',3),('F5',1),('E5',4),('F5',2),('D5',2),('G5',2),('C6',2),('Bb5',3),('G5',1),('A5',4)]
    def ex(M,b,L):
        for i in range(40):M.hit('Anvil_Hit1_v1*',(i*4+2)*b,.055,.4,.7);(M.hit('gongHit_f.wav',i*4*b,.15) if i in(8,24) else None)
    battle('boss1',112,[(C1,[('tb',m1,-12,.8,.75),('hn',m1,0,.6,.6)],2),(C1,[('tb',m1,0,.6,.8),('pi',m1,12,.7,.7)],3),(C2,[('vn',TH,12,1.4,.85),('hn',TH,0,.8,.75)],3),(C3,[('vn',m3,0,1.35,.85)],2),(C2,[('vn',TH,12,1.3,.95),('tb',TH,-12,.7,.85)],3)],None,dr,4,extra=ex,rms=.13)
def boss2():
    C1=['Em','Em','F','Em','C','C','F#dim','B7'];C2=['C','D','Em','Em','Am','Em/G','F','B7'];dr=[[(0,1),1,2,(3,0),2,1],[(0,1),2,(3,1),2,(3,1),2]]
    m1=[('E5',2),('F5',1),('E5',2),('B4',1),('C5',2),('A4',1),('B4',3),('E5',1),('G5',1),('C6',1),('B5',2),('G5',1),('A5',1),('F#5',1),('C5',1),('B4',3)];m2=[('G5',2),('E5',1),('A5',2),('F#5',1),('B5',2),('C6',1),('B5',3),('C6',1),('B5',1),('A5',1),('B5',2),('G5',1),('A5',1),('G5',1),('F5',1),('D#5',3)]
    def ex(M,b,L):
        for i in range(48):
            if i%4==0:M.hit('gongHit_mf.wav',i*3*b,.12)
            arp(M,(C1+C1+C2+C1+C2+C2)[i],i*3*b,b,[0,3,2,4,3,5],ins='hp',lo=52,v=.55,g=.35)
    battle('boss2',144,[(C1,[],1),(C1,[('sv',m1,0,1.0,.7)],2),(C2,[('vn',m2,0,1.3,.8)],2),(C1,[('ob',m1,0,.9,.7),('bn',m1,-24,.7,.6)],1),(C2,[('vn',m2,0,1.3,.85),('hn',m2,-12,.6,.7)],3),(C2,[('vn',m2,0,1.2,.9),('fl',m2,12,.5,.8),('tb',m2,-24,.5,.8)],3)],None,dr,3,extra=ex,rms=.13)
def boss3():  # さいごの 主：主題が 長調を のぞいて 落ちる
    C1=['Dm','Dm','Eb','Eb','Gm','Dm/F','Edim','A7'];C2=TC;C3=['Bb','C','F','Dm','Bb','C','D','D'];dr=[[(0,1),1,2,1,(0,1),1,2,1],[(0,1),1,2,(0,1),1,2,(0,1),3]]
    m1=[('D5',1),('A5',1),('G#5',1),('A5',1),('D5',1),('F5',1),('E5',1),('D5',1),('Eb5',1),('Bb5',1),('A5',1),('Bb5',1),('G5',2),('Eb5',2),('D5',1),('G5',1),('Bb5',1),('D6',1),('A5',2),('F5',2),('E5',1),('G5',1),('Bb5',1),('G5',1),('A5',2),('C#5',2)];m3=[('F5',2),('Bb5',2),('G5',2),('C6',2),('A5',3),('G5',1),('F5',2),('A5',2),('Bb5',2),('D6',2),('C6',2),('E6',2),('D6',4),('F#5',2),('A5',2)]
    def ex(M,b,L):
        for i in range(48):
            if i%4==0:M.n('gl',nn('D6'),i*4*b,3,.8,.7);M.hit('gongHit_f.wav' if i%16==0 else 'gongHit_mf.wav',i*4*b,.13)
    battle('boss3',140,[(C1,[('pi',m1,0,.9,.75)],1),(C1,[('vn',m1,0,1.1,.8),('hn',m1,-12,.5,.6)],2),(C2,[('vn',TH,12,1.4,.9),('hn',TH,0,.8,.8)],3),(C3,[('vn',m3,0,1.4,.9),('fl',m3,0,.5,.8)],3),(C1,[('pi',m1,12,.8,.7)],1),(C2,[('vn',TH,12,1.3,.95),('tb',TH,-12,.7,.9)],3)],None,dr,4,extra=ex,rms=.13)
def rest():  # 休憩：火の そばの ピアノ。長調の 主題
    b=60/62;C=['D','A/C#','Bm7','G','D/F#','Em7','Asus','A7']*2;M=Mix(len(C)*4*b,8);V=Vo(3,52,72);mj=[('D4',2),('A4',1.5),('G4',.5),('F#4',3),('E4',1),('F#4',1.5),('G4',.5),('A4',1),('D5',1),('B4',4),('A4',2),('F#4',1),('D4',1),('G4',1.5),('F#4',.5),('E4',2),('D4',2),('E4',2),('C#4',4)]
    for i,c in enumerate(C):arp(M,c,i*4*b,b,[0,2,4,3,4,2,3,None],v=.28,g=.6,lo=43);(pad(M,c,V,i*4*b,4*b,.24,.6,bass='cb') if i>7 else None)
    line(M,'pi',mj,0,b,.45,.9,tr=12);line(M,'vc',mj,32*b,b,.5,1.2,cres=(.7,1));save('rest',M.out(.6,.075),M.N)
def shop():  # 店：つまびきと クラリネット。すこし おどける
    b=60/96;C=['Gm','D7','Gm','Eb','Cm','Gm','A7','D7']*2;M=Mix(len(C)*4*b,6)
    for i,c in enumerate(C):
        r,q,bs=cp(c);T=i*4*b;M.n('cbp',low(bs,28),T,b,.6,.9);M.n('cbp',low((bs+7)%12,28),T+2*b,b,.5,.8)
        for k in(1,3):
            for p in [p for p in range(55,70) if p%12 in q][:3]:M.n('vnp' if p>60 else 'vcp',p,T+k*b+J(.008),.3,.5,.6)
    m=[('D5',.5),('G5',.5),('Bb5',.5),('A5',.5),('G5',1),('D5',1),('F#5',.5),('A5',.5),('C6',.5),('A5',.5),('F#5',2),('G5',.5),('F#5',.5),('G5',.5),('A5',.5),('Bb5',1),('G5',1),('Eb5',1),('G5',1),('Bb5',2),('C6',.5),('Bb5',.5),('A5',.5),('G5',.5),('Eb5',1),('C5',1),('D5',.5),('G5',.5),('Bb5',.5),('D6',.5),('Bb5',2),('C#5',.5),('E5',.5),('A5',1),('G5',.5),('E5',.5),('C#5',1),('D5',4)]
    line(M,'cl',m,0,b,.55,.95,tr=-12,leg=.8);line(M,'pi',m,32*b,b,.5,.7,leg=.7);line(M,'cl',m,32*b,b,.4,.5,tr=-12,leg=.8);save('shop',M.out(.5,.08),M.N)
def over():
    b=60/54;M=Mix(8*4*b,6);V=Vo(3,48,70)
    for i,c in enumerate(['Dm','Bb','Gm','A7','Dm','Eb','Asus','Dm']):pad(M,c,V,i*4*b,4*b,.28,.7,bass='cb');arp(M,c,i*4*b,b,[0,None,2,None,3,None,None,None],lo=38,v=.3,g=.6)
    line(M,'pi',[('A5',2),('G5',1),('F5',1),('F5',3),('D5',1),('G5',2),('F5',1),('D5',1),('E5',4),('D5',2),('A5',2),('G5',3),('Eb5',1),('E5',2),('C#5',2),('D5',4)],0,b,.42,.85);save('over',M.out(.65,.075),M.N)
def win():  # 登頂：主題が 長調に ひらく
    b=60/84;C=['D','G','D/F#','A','Bm','G','Asus','A','Bb','C','D','D'];M=Mix(len(C)*4*b,7);V=Vo(4,50,76)
    for i,c in enumerate(C):pad(M,c,V,i*4*b,4*b,.45+.03*i,.9,bass='cb',cres=(.7,1));arp(M,c,i*4*b,b,[0,2,3,4,5,4,3,2],ins='hp',lo=45,v=.55,g=.5);M.hit('Timpani/Timpani2_Hit_v3*',i*4*b,.2)
    line(M,'vn',[('D5',2),('A5',1.5),('G5',.5),('F#5',3),('E5',1),('F#5',1.5),('G5',.5),('A5',1),('D6',1),('C#6',4),('D6',2),('B5',1),('A5',1),('B5',1.5),('A5',.5),('G5',2),('A5',2),('D6',2),('E6',4),('F6',2),('D6',2),('E6',2),('G6',2),('F#6',8)],0,b,.75,1.4,cres=(.8,1))
    for ps,t in((('D3','A3','D4','F#4'),0),(('Bb2','F3','Bb3','D4'),32),(('C3','G3','C4','E4'),36),(('D3','A3','D4','A4'),40)):
        for p in ps:M.n('tb' if nn(p)<57 else 'hn',nn(p),t*b,3.8*b,.75,.6)
    for t in(0,32,40):M.hit('cymbal-crash1_mf*',t*b,.14)
    save('win',M.out(.55,.11),M.N)
F=dict(title=title,map1=lambda:maps('map1',0,66,('pi','vc',.85,1.0)),map2=lambda:maps('map2',0,72,('fl','ob',.8,.75)),map3=lambda:maps('map3',0,60,('pi','sv',.8,.9)),act1=act1,act2=act2,act3=act3,elite=elite,boss1=boss1,boss2=boss2,boss3=boss3,rest=rest,shop=shop,over=over,win=win)
for n in sys.argv[1:] or F:lib.rng=np.random.default_rng(sum(map(ord,n)));F[n]()
