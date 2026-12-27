# 効果音：録音（VSCO 2 CE）と 計算の音を 重ねて 1本の mp3 に まとめる。python3 sfx.py 出力先 → fx.mp3・fx.json
import sys,json; from music import *
F={}
def T(s): return np.arange(int(s*SR))/SR
def st(x): return np.stack([x,x],1) if x.ndim==1 else x
def mix(L,*q):
    y=np.zeros((int(L*SR),2))
    for x,g,d in q: x=st(x); i=int(d*SR); m=min(len(x),len(y)-i); y[i:i+m]+=x[:m]*g
    f=min(len(y),int(.04*SR)); y[-f:]*=np.linspace(1,0,f)[:,None]; return y
def nt(i,m,s=.5,g=1): return inst(i).note(m,s,.25)*g
def nz(L,a,b,d,at=.002): t=T(L); x=sosfilt(butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),R.standard_normal(len(t))); return x/np.abs(x).max()*np.minimum(1,t/at)*np.exp(-t*d)
def sw(f0,f1,L,d,k=1.): t=T(L); u=(t/L)**k; f=f0*(f1/f0)**u; p=2*np.pi*np.cumsum(f)/SR; return (np.sin(p)+.25*np.sin(2*p))*np.minimum(1,t/.004)*np.exp(-t*d)
def P(k,L=.6): return hitp(k,L)
def add(n,x,g=1.): F[n]=(x,g)
add('blip',mix(.12,(nt('xy',84,.1),.5,0),(pluck(84,.06),.35,0)),.42)
add('ok',mix(.42,(nt('gl',84,.3),.5,0),(nt('gl',91,.3),.6,.06),(pluck(79,.08),.4,0),(pluck(84,.12),.4,.06)),.62)
add('back',mix(.2,(nt('mr',67,.1),.7,0),(nt('mr',60,.12),.7,.06)),.5)
add('coin',mix(.55,(nt('gl',88,.4),.55,0),(nt('gl',95,.5),.75,.055),(P('tr',.4),.22,.05),(pluck(100,.1),.3,.055)),.6)
add('lose',mix(.7,(nt('tbs',58,.2),.6,0),(nt('tb',54,.35),.7,.15),(sw(420,180,.4,5),.22,.1)),.62)
add('tick',mix(.07,(nz(.05,2500,9000,90),.5,0),(sw(1700,1100,.04,60),.4,0)),.3)
add('hit',mix(.28,(P('lh',.2),.6,0),(sw(300,620,.12,14),.45,0),(nz(.08,800,5000,40),.4,0)),.62)
add('hop',mix(.2,(sw(330,720,.14,11,.7),.6,0),(nz(.05,600,2500,60),.18,0)),.45)
add('step',mix(.12,(nt('mr',64,.08),.55,0),(nz(.05,300,1400,70),.35,0)),.42)
add('star',mix(2.2,*[(nt('gl',m+12,.9),.42,i*.07) for i,m in enumerate((72,76,79,84,88,91))],(nt('tp',72,.9),.28,.42),(nt('tp',76,.9),.28,.42),(nt('tp',79,.9),.3,.42),(nt('hp',60,1),.4,0),(nt('hp',67,1),.4,.08),(P('tr',1.6),.2,.42),(hitp('cy',1.8),.16,.40),(nt('vn',84,1),.3,.42)),.85)
add('boom',mix(1.1,(kick(),1,0),(P('bd2',.9),.8,0),(nz(.9,60,900,5),.7,0),(nz(.3,1200,6000,14),.3,0)),.9)
add('go',mix(.8,(nt('tps',72,.1),.5,0),(nt('tp',84,.4),.5,.1),(nt('tp',79,.4),.4,.1),(nt('tp',76,.4),.35,.1),(P('bd',.5),.5,.1),(hitp('cy',.7),.12,.1)),.8)
add('beep',mix(.3,(nt('xy',79,.2),.5,0),(P('ll',.25),.45,0),(pluck(79,.12),.4,0)),.62)
def whistle(L=.55): t=T(L); f=2350+90*np.sin(2*np.pi*27*t); p=2*np.pi*np.cumsum(f)/SR; return (np.sin(p)+.12*np.sin(2*p)+.1*nz(L,1800,4200,.1))*np.minimum(1,t/.015)*np.minimum(1,(L-t)/.05)
add('whistle',mix(.6,(whistle(),.6,0)),.42)
add('fanfare',mix(2.3,*[(nt('tps' if i<3 else 'tp',m,l),.4,w) for i,(m,w,l) in enumerate(((72,0,.1),(72,.13,.1),(72,.26,.1),(77,.39,.3),(75,.72,.2),(77,.95,.9)))],*[(nt('tb',m,l),.22,w) for m,w,l in((53,.39,.3),(57,.39,.3),(51,.72,.2),(55,.72,.2),(53,.95,.9),(60,.95,.9),(57,.95,.9))],*[(P('sn',.3),.25,w) for w in(0,.13,.26)],(P('bd',.6),.5,.39),(P('bd',.6),.6,.95),(hitp('cr',1.3),.25,.95),*[(nt('gl',m,.5),.2,.95+i*.06) for i,m in enumerate((89,93,96,101))]),.85)
add('evil',mix(1.2,*[(nt('bns',m,.2),.6,i*.15) for i,m in enumerate((52,51,50,46))],*[(nt('tbs',m-12,.2),.5,i*.15) for i,m in enumerate((52,51,50,46))],(P('bd2',.6),.5,.45)),.75)
add('thud',mix(.4,(P('bd',.35),.7,0),(nz(.12,80,700,22),.6,0),(sw(130,60,.18,13),.5,0)),.75)
q=[]; t=0; k=0
while t<1.95: q.append((P('sn1' if t<1.3 else 'sn',.25),.10+.24*(t/2)**1.5*(1.15 if k%2 else .9),t)); t+=.052+R.uniform(-.004,.004); k+=1
add('drum',mix(2.4,*q,(hitp('cr',.5),.3,1.98),(P('bd2',.4),.6,1.98)),.75)
add('don',mix(.45,(P('bd2',.4),.8,0),(P('ll',.3),.5,0),(nt('xy',84,.2),.25,0)),.75)
def rattle(L,n):  # サイコロが 転がる：木の 短い 音を ばらばらに
    return [(P('cv',.06) if i%2 else P('lh',.08),R.uniform(.15,.4),x) for i,x in enumerate(np.sort(R.uniform(0,L,n)))]
add('roll',mix(.34,*rattle(.26,7)),.38)
add('dice',mix(.75,(P('ll',.3),.7,0),(P('bd',.4),.5,0),(nt('xy',84,.2),.4,.03),(nt('gl',91,.5),.4,.05),(nt('gl',96,.6),.4,.11)),.8)
add('land',mix(.16,(nz(.09,180,1100,45),.6,0),(P('bd',.12),.25,0)),.42)
add('swish',mix(.4,(nz(.34,700,4500,7,.09),.6,0)),.4)
add('pop',mix(.16,(sw(300,1200,.07,18,.6),.7,0),(nz(.03,1500,6000,90),.3,0)),.5)
add('sad',mix(1.5,*[(nt('tb',m,l),.5,w) for m,w,l in((58,0,.25),(57,.3,.25),(56,.6,.25),(55,.9,.5))]),.6)
add('cheer',mix(2.2,(sum(nz(2.1,f,f*1.5,1.1,.25)*g for f,g in((420,.5),(700,.7),(1100,.6),(1800,.35)))*(1+.25*np.sin(2*np.pi*5.3*T(2.1))),.55,0),*[(clap(),R.uniform(.12,.34),x) for x in R.uniform(0,1.9,52)]),.5)
def ld(x): k=hp1(x,400); e=np.convolve((k**2).mean(1),np.ones(int(.09*SR))/int(.09*SR),'same'); return np.sqrt(e.max())
ir=hall(.7,7); Y=[]; J={}; t=.15; z=np.zeros((int(.15*SR),2)); z[int(.02*SR):int(.02*SR)+6]=.9; Y.append(z)   # 0.02秒の 合図で、mp3 の 頭の ずれ（ブラウザで ちがう）を 測る
for n,(x,g) in F.items():
    x=hp1(x,45); w=np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)+int(.18*SR)] for c in(0,1)],1); y=np.zeros((len(w),2)); y[:len(x)]=x; y+=w*.05; y[-int(.05*SR):]*=np.linspace(1,0,int(.05*SR))[:,None]
    y*=.19*g/ld(y); pk=np.abs(y).max(); y=np.tanh(y/.85)*.85 if pk>.7 else y; J[n]=[round(t,4),round(len(y)/SR,4)]; Y+= [y,np.zeros((int(.06*SR),2))]; t+=(len(y)+int(.06*SR))/SR; print(n,round(len(y)/SR,2),'山',round(min(pk,.85),2))
y=np.concatenate(Y); o=sys.argv[1]; subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',o+'/fx.mp3'],input=y.astype('<f4').tobytes(),check=True); json.dump(J,open(o+'/fx.json','w')); print('長さ',t)
