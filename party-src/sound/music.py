# パーティの曲（オーケストラの 録音 VSCO 2 CE＝CC0 ＋ 計算の 電子音）。python3 music.py 出力先 曲名…
# 旋律は 1小節8つ（8分音符）。「-」のばす「.」休み。どの曲も くり返しの つなぎ目が 切れないよう、前後に 60ミリ秒ずつ のりしろを 付ける
import sys,os,re,subprocess,numpy as np
from inst import *
HD=.06; R=np.random.default_rng(5)
def mid(n): m=re.match(r'([A-G])([#b]?)(-?\d)',n); return {'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[m[1]]+(m[2]=='#')-(m[2]=='b')+12*(int(m[3])+1)
Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'M7':(0,4,7,11),'dim':(0,3,6),'sus':(0,5,7)}
def chord(s): m=re.match(r'([A-G][#b]?)(.*)',s); r=mid(m[1]+'2'); return r,[(r+k)%12 for k in Q[m[2]]]
I={}
def inst(n):
    if n in I: return I[n]
    D=dict(vn=('Strings/Violin Section/susVib',180,3000),vns=('Strings/Violin Section/Spic',180,3000),vnp=('Strings/Violin Section/Pizz',180,3000),va=('Strings/Viola Section/susvib',110,1500),vas=('Strings/Viola Section/spic',110,1500),vap=('Strings/Viola Section/pizz',110,1500),vc=('Strings/Cello Section/susvib',55,900),vcs=('Strings/Cello Section/spic',55,900),vcp=('Strings/Cello Section/pizzT',55,900),
      hn=('Brass/F Horn/sus',50,900),tp=('Brass/Trumpet/sus',150,1500),tps=('Brass/Trumpet/stac',150,1500),tb=('Brass/Tenor Trombone/sus',50,700),tbs=('Brass/Tenor Trombone/stac',50,700),tu=('Brass/Tuba/stac',28,400),fl=('Woodwinds/Flute/susvib',220,3000),fls=('Woodwinds/Flute/stac',220,3000),ob=('Woodwinds/Oboe/Vib',220,2000),cl=('Woodwinds/Clarinet/susLong',110,2000),cls=('Woodwinds/Clarinet/stac',110,2000),bn=('Woodwinds/Bassoon/sus',50,800),bns=('Woodwinds/Bassoon/stac',50,800),pc=('Woodwinds/Piccolo/Sus',450,4500),pcs=('Woodwinds/Piccolo/Stac',450,4500),
      gl=('Percussion/Glock',900,6000),mr=('Percussion/Marimba',80,3000),xy=('Percussion/Xylo',400,5000),hp=('Strings/Harp',50,3000))[n]
    I[n]=Inst(D[0],'',D[1],D[2]); return I[n]
PC=dict(bd='Percussion/BDrumNewhit_v5_rr1_Sum.wav',bd2='Percussion/BDrumNewhit_v7_rr1_Sum.wav',sn='Percussion/Snare2-HitSN_v2_rr1_Sum.wav',sn1='Percussion/Snare2-HitSN_v1_rr1_Sum.wav',tm='Percussion/Tamb1-Hit_v2_rr1_Sum.wav',tr='Percussion/Triangle6-HitM_v1_rr1_Sum.wav',cy='VSCO 1 Percussion/susCymb1-hit_f_rr1.wav',cr='VSCO 1 Percussion/cymbal-crash1_mf_rr1.wav',cg='Percussion/Conga-HitN_v2_rr1_Sum.wav',qt='Percussion/Quinto-HitN_v2_rr1_Sum.wav',cw='Percussion/Cowbell1_Hit_v2_rr1_Sum.wav',cv='Percussion/Claves1_Hit_v2_rr1_Sum.wav',lh='Percussion/LogDrumHi_MedM_v2_rr1_Sum.wav',ll='Percussion/LogDrumLo_MedM_v2_rr1_Sum.wav',sb='Percussion/Sleighbells_Hit_v2_rr1_Sum.wav',an='Percussion/Anvil_Hit1_v2_Sum.wav')
ONE={}
def pf(k):   # 名前の 版ちがいは 自動で さがす
    p=f'{VS}/{PC[k]}'
    if os.path.exists(p): return PC[k]
    b=re.sub(r'_v\d.*','',p); g=sorted(glob.glob(glob.escape(b)+'*')) or sorted(glob.glob(f'{VS}/**/'+os.path.basename(p),recursive=True)); assert g,p; return os.path.relpath(g[len(g)//2],VS)
def hitp(k,L): 
    if (k,L) not in ONE: ONE[k,L]=one(pf(k),L)
    return ONE[k,L]
def sg(f,n): t=np.arange(n)/SR; return t,2*np.pi*f*t
def lp1(x,a): return sosfilt(butter(2,min(.95,a/(SR/2)),output='sos'),x,axis=0)
def hp1(x,a): return sosfilt(butter(2,a/(SR/2),'high',output='sos'),x,axis=0)
def pluck(m,s,g=1):   # 電子音の はじき（やわらかい 三角＋少しの ずれ）
    f=440*2**((m-69)/12); n=int((s+.25)*SR); t,p=sg(f,n); y=np.stack([sum(np.sin(p*k*(1+d))/k**1.7 for k in(1,2,3,4,5)) for d in(.0016,-.0016)],1); return y*(np.minimum(1,t/.003)*np.exp(-t*7))[:,None]*g*.4
def sbass(m,s,g=1):
    f=440*2**((m-69)/12); n=int((s+.05)*SR); t,p=sg(f,n); y=np.sin(p)+.35*np.sin(2*p)+.16*np.sin(3*p)+.08*np.sin(4*p); e=np.minimum(1,t/.004)*np.exp(-t*2.6)*np.minimum(1,(n/SR-t)/.04); return np.tanh(np.stack([y,y],1)*e[:,None]*1.2)*g*.6
def lead(m,s,g=1):   # 電子音の 旋律の うす重ね
    f=440*2**((m-69)/12); n=int((s+.08)*SR); t=np.arange(n)/SR; v=1+.004*np.sin(2*np.pi*5.5*t)*np.minimum(1,t/.25); o=[]
    for d in(1.003,.997): p=2*np.pi*np.cumsum(f*d*v)/SR; o.append(sum(np.sin(p*k)/k for k in(1,3,5,7)))
    return lp1(np.stack(o,1),4200)*(np.minimum(1,t/.008)*np.minimum(1,(n/SR-t)/.07)*(.55+.45*np.exp(-t*5)))[:,None]*g*.3
def kick(g=1): t=np.arange(int(.28*SR))/SR; y=np.sin(2*np.pi*(48*t+ (1-np.exp(-t*38))*2.9))*np.exp(-t*13); return np.stack([y,y],1)*g
def hat(L=.05,g=1): n=int((L*3)*SR); x=hp1(R.standard_normal((n,2)),7500); return x*np.exp(-np.arange(n)/SR/L*2.2)[:,None]*g*.35
def clap(g=1): n=int(.2*SR); t=np.arange(n)/SR; x=sosfilt(butter(2,[900/(SR/2),4200/(SR/2)],'band',output='sos'),R.standard_normal((n,2)),axis=0); e=np.exp(-t*24)+sum(np.exp(-np.abs(t-d)*260)for d in(.0,.011,.022)); return x*e[:,None]*g*.55
def toks(s): return [b.split() for b in s.strip().split('|')]
class Song:
    def __init__(s,bpm,bars,sw=.5): s.b=60/bpm; s.mg=1.; s.N=int(round(bars*4*s.b*SR)); s.d=np.zeros((s.N,2)); s.w=np.zeros((s.N,2)); s.sw=sw; s.duck=np.ones(s.N); s.R=np.random.default_rng(9)
    def at(s,bar,e): # e＝8分の いくつめ（小数も）。はずむ 曲は うらを 少し おくらせる
        k=int(e//1); f=e-k; p=(k//2)+(s.sw if k%2 else 0)+f*((1-s.sw) if k%2 else s.sw); return (bar*4+p)*s.b
    def put(s,y,t,g,p=0,w=.25):
        i=int(t*SR)%s.N; y=pan(y,p)*g; k=0
        while k<len(y): m=min(len(y)-k,s.N-i); s.d[i:i+m]+=y[k:k+m]; s.w[i:i+m]+=y[k:k+m]*w; k+=m; i=0
    def mel(s,bar,txt,ins,g=1,p=0,up=0,w=.25,gate=.92,st=None,harm=None,ch=None):
        B=toks(txt); L=[(b,e,x) for b,q in enumerate(B) for e,x in enumerate(q)]
        for j,(b,e,x) in enumerate(L):
            if x in'.-': continue
            n=1
            while j+n<len(L) and L[j+n][2]=='-': n+=1
            m=mid(x)+up
            if harm: # 下の 和音の 音へ（3度くらい 下）
                c=chord(ch[b%len(ch)])[1]; m-=3
                while m%12 not in c: m-=1
            t=s.at(bar+b,e); T1=s.at(bar+b+(e+n)//8,(e+n)%8)-t; a=1+.10*(e%4==0)+s.R.uniform(-.05,.05); t+=s.R.uniform(-.004,.006)
            if ins=='lead': y=lead(m,T1*gate)
            elif ins=='pluck': y=pluck(m,T1)
            elif st and n<=1: y=inst(st).note(m,max(.12,T1),.12)
            elif ins in('gl','xy','mr','hp','vnp','vap'): y=inst(ins).note(m,1.4,.6)
            else: y=inst(ins).note(m,T1*gate,.11)
            s.put(y,t,g*a*s.mg,p,w)
    def drum(s,bar,k,pat,g=1,p=0,w=.12,L=.6):   # x 強 o 中 , 弱 。16こ（16分）か 8こ
        n=len(pat)
        for i,c in enumerate(pat):
            if c in'. ': continue
            a={'x':1,'o':.65,',':.36}[c]*(1+s.R.uniform(-.06,.06)); t=s.at(bar,i*8/n); y=kick() if k=='kick' else hat() if k=='hat' else hat(.16) if k=='ohat' else clap() if k=='clap' else hitp(k,L); s.put(y,t,g*a,p,w)
            if k=='kick' and c=='x': j=int(t*SR); q=np.arange(int(.22*SR)); s.duck[(j+q)%s.N]=np.minimum(s.duck[(j+q)%s.N],.72+.28*q/len(q))
    def comp(s,bar,ch,kind,g=1):
        r,c=chord(ch); near=lambda lo:sorted((lo+((k-lo)%12)) for k in c)
        if kind=='oom':   # ぶん・ちゃっ
            for e,m in((0,r),(4,r-5 if r-5>=28 else r+7)): s.put(inst('tu').note(m if m>=29 else m+12,s.b*.8,.12),s.at(bar,e),.5*g,-.1,.2); s.put(inst('vcp').note(m+12,.9,.4),s.at(bar,e),.34*g,.3)
            for e in(2,6):
                for i,m in enumerate(near(55)): s.put(inst('vap').note(m,.6,.3),s.at(bar,e),.26*g,.25-.2*i); 
        elif kind=='tick':  # 8分の きざみ（弦）
            q=near(60); 
            for e in range(8): m=q[[0,2,1,2,0,2,1,2][e]%len(q)]; s.put(inst('vas').note(m,.2,.1),s.at(bar,e),.26*g*(1.2 if e%4==0 else .85),.3,.2); s.put(inst('vcs').note(r+12 if r<43 else r,.2,.1),s.at(bar,e),.24*g*(1.2 if e%4==0 else .7),-.3,.2) if e%2==0 else 0
        elif kind=='pad':
            for i,m in enumerate(near(58)): s.put(inst(['va','vn','vn','vn'][i]).note(m,s.b*3.9,.35),s.at(bar,0),.16*g,-.35+.3*i,.5)
            s.put(inst('vc').note(r if r>=36 else r+12,s.b*3.9,.35),s.at(bar,0),.2*g,.35,.4)
        elif kind=='brass':  # うちこみ
            for e in(0,3,6):
                for i,m in enumerate(near(58)): s.put(inst('tps' if i>1 else 'tbs').note(m,.2,.1),s.at(bar,e),.22*g*(1.15 if e==0 else .9),.45-.12*i,.3)
        elif kind=='horn':
            for i,m in enumerate(near(53)[:3]): s.put(inst('hn').note(m,s.b*3.7,.3),s.at(bar,0),.15*g,-.4+.1*i,.45)
        elif kind=='arp':   # 電子音の きらめき（16分）
            q=near(72); q=q+[q[0]+12]
            for i in range(16): s.put(pluck(q[[0,1,2,3,2,1,2,3][i%8]%len(q)],.12),s.at(bar,i/2),.13*g*(1.2 if i%4==0 else .8),.55*np.sin(i*.8),.35)
        elif kind=='sb':
            for e,o,l in((0,0,1.4),(3,0,.8),(4,12,.8),(6,0,.8),(7,12,.7)): s.put(sbass(r+o,s.b*.5*l),s.at(bar,e),.34*g,0,.03)
        elif kind=='sb4':
            for e in(0,4): s.put(sbass(r,s.b*1.6),s.at(bar,e),.36*g,0,.03)
        elif kind=='harp':
            q=near(48); q=q+[k+12 for k in q]+[q[0]+24]
            for e in range(8): s.put(inst('hp').note(q[[0,2,3,4,6,4,3,2][e]%len(q)],2,.8),s.at(bar,e),.3*g,-.3+.08*e,.45)
        elif kind=='mar':
            q=near(60)
            for e in(0,1.5,3,4,5.5,6.5):
                for i in(0,1): s.put(inst('mr').note(q[(int(e*2)+i)%len(q)],.6,.3),s.at(bar,e),.22*g,-.3+.5*i,.25)
        elif kind=='bnoom':
            for e,m in((0,r+12),(2,r+19),(4,r+7),(6,r+16 if len(c)<4 else r+19)): s.put(inst('bns').note(m if m>36 else m+12,.25,.12),s.at(bar,e),.5*g,-.15,.25)
    def out(s,ir,wetg=.5):
        n=s.N; w=np.concatenate([s.w,s.w]); y=np.stack([fftconvolve(w[:,c],ir[:,c])[n:2*n] for c in(0,1)],1); x=(s.d*s.duck[:,None])+hp1(y,220)*wetg*.10
        x=hp1(np.concatenate([x,x]),32)[n:]; return x
def save(x,p,lv=-17.):
    # 耳の 感じ方に 近い 大きさを そろえてから、頭打ちを やわらかく
    k=hp1(x,500); r=np.sqrt((k**2).mean()+.35*(x**2).mean()); x=x*10**(lv/20)/r; a=np.abs(x).max(1); from scipy.ndimage import maximum_filter1d,uniform_filter1d
    e=maximum_filter1d(a,int(.012*SR),mode='wrap'); g=np.minimum(1,.82/np.maximum(e,1e-6)); g=uniform_filter1d(g,int(.012*SR),mode='wrap'); x=np.clip(x*g[:,None],-.98,.98)
    h=int(HD*SR); y=np.concatenate([x[-h:],x,x[:h]]); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',p],input=y.astype('<f4').tobytes(),check=True); return len(x)/SR,20*np.log10(np.sqrt((x**2).mean())),np.abs(x).max(),float((g<.7).mean())
