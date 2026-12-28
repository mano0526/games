# 旋律が 伴奏より 聞こえるか（500〜5000Hz の 大きさの 差 dB）と、長い音・頭の音が 和音と ぶつかる所
import sys; from songs import *; import music
O={k:getattr(Song,k) for k in('mel','comp','drum')}; CH={}
def comp(s,b,c,kind,g=1): CH[b]=c; (O['comp'](s,b,c,kind,g) if MODE=='acc' else None)
def drum(s,*a,**k): MODE=='acc' and O['drum'](s,*a,**k)
def mel(s,bar,txt,ins,*a,**k):
    MEL.append((bar,txt,k.get('harm'))); MODE=='mel' and O['mel'](s,bar,txt,ins,*a,**k)
Song.mel,Song.comp,Song.drum=mel,comp,drum
bp=lambda x:sosfilt(butter(2,[500/(SR/2),5000/(SR/2)],'band',output='sos'),x.mean(1))
for n in sys.argv[1:]:
    r={}
    for MODE in('mel','acc'):
        music.R=np.random.default_rng(5); globals()['MODE']=MODE; MEL=[]; CH.clear(); s=ALL[n](); r[MODE]=bp(s.d)
    L=int(s.b*4*SR); K=s.N//L; d=[20*np.log10(np.sqrt((r['mel'][i*L*8:(i+1)*L*8]**2).mean()/(r['acc'][i*L*8:(i+1)*L*8]**2).mean())) for i in range(K//8)]
    bad=[]
    for bar,t,h in MEL:
        if h: continue
        for b,q in enumerate(toks(t)):
            for e,x in enumerate(q):
                if x in'.-' : continue
                ln=1
                while e+ln<len(q) and q[e+ln]=='-': ln+=1
                c=chord(CH[bar+b])[1]; w=mid(x)%12
                if w not in c and (ln>=2 or e in(0,4)): 
                    k=min((w-z)%12 for z in c); bad.append(f'{bar+b+1}小節{e+1} {x}/{CH[bar+b]}'+('！' if k==1 and ln>=2 else ''))
    print(n,'旋律−伴奏',[round(x,1) for x in d],'ぶつかり',len(set(bad)),sorted({x for x in bad if '！' in x}))
