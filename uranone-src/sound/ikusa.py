# 戦闘曲の 作り直し（2026-12-27 ユーザー「曲毎に もっと変えて。はずれた音たち は そのまま」）
# 前は どの曲も 太鼓・16分の低音・A A B A・B1 を 弦で…が 共通だった → 曲ごとに 拍子・リズムの 種類・主役の 楽器・形を 変える。1拍の 速さは 前と ほぼ 同じ（敵の 攻撃が 拍で 動くため）
import ins
from songs4 import *
from songs import _noise
from songs2 import buses,mar,MIR,MIR2
from songs3 import up
SC['fry']=(0,1,4,5,7,8,10)
ONE=lambda p,L=None,r=1.,g=1.:(lambda:st(one(p,L,r))*g)
PW='VSCO 1 Percussion/varWood/'; PM='VSCO 1 Percussion/varMetal/various/'
# ---- 書き方：'3 5|8 _|0' ＝ | で 1拍、空白で 等分、_ のばす、0 休み。# b ＝半音、- ＝下
def cells(q):
    o=[]
    for c in q.replace('\n',' ').strip().strip('|').split('|'):
        t=c.split(); d=1/len(t)
        for a in t:
            if a=='_' and o: o[-1][1]+=d
            else: o.append([a,d])
    return o
def G(key,mode,q,sh=0):
    k=m(key); L=SC[mode]; o=[]
    for a,d in cells(q):
        if a in('0','_'): o.append(('-',d)); continue
        ac=a.count('#')-a.count('b'); v=int(a.strip('#b')); i=v-1 if v>0 else v; o.append((k+L[i%7]+12*(i//7)+ac+sh,d))
    return o
def hit(s,k,fn,q,start=0,n=1,v=1.):   # 太鼓：'x o|x x x|0'
    L=sum(d for _,d in cells(q))
    for r in range(n):
        c=0
        for a,d in cells(q):
            if a!='0': s.put(k,fn(),s.t(start+r*L+c)+s.R.normal(0,.0015),{'X':1.2,'x':1.,'o':.6,'g':.3}[a]*v*(1+s.R.normal(0,.05)))
            c+=d
def chg(s,k,ins_,ch,q,lo_,hi_,n=4,v=.6,start=0,len_=None,rel=.08):   # 和音を きざむ（1小節の 形 q）
    for i,c in enumerate(ch):
        b=0
        for a,d in cells(q):
            if a!='0':
                for z in voi(hf(c,min(.99,b/s.bpb)),lo_,hi_,n): s.n(k,ins_,start+i*s.bpb+b,z,min(d,len_ or d),v*(.7 if a=='o' else 1),rel)
            b+=d
def bs(s,k,ins_,ch,q,o=1,v=.85,start=0,len_=None,rel=.06):   # 低音：0 根 1 三度 2 五度 7 上 n 次へ すべる。- で 休み
    for i,c in enumerate(ch):
        nx=low(ch[(i+1)%len(ch)],o); b=0
        for a,d in cells(q):
            if a!='-':
                cc=hf(c,min(.99,b/s.bpb)); r,bb,ps=chord(cc); B=low(cc,o)
                z={'0':B,'1':B+((ps[1]-bb)%12),'2':fif(cc,o),'7':B+12,'n':nx-1 if nx>B else nx+1,'m':nx+2 if nx<B else nx-2}[a]; s.n(k,ins_,start+i*s.bpb+b,z,min(d,len_ or d)*.95,v*(1.08 if b==0 else 1),rel,hum=.003)
            b+=d
def bop(s,k,ins_,ch,mode_key,lo_,hi_,start=0,seed=1,v=.75,rest=.16):   # 8分で 走る 独奏：拍の 頭は 和音の 音、裏は つぎの 音へ となりから 入る
    R=np.random.default_rng(seed); key,mode=mode_key; sc={(m(key)+z)%12 for z in SC[mode]}; cur=(lo_+hi_)//2; di=1; T_=[]
    for i,c in enumerate(ch):
        for b in range(s.bpb):
            ps=chord(hf(c,b/s.bpb))[2]; C=[z for z in range(lo_,hi_+1) if z%12 in ps]
            if cur>hi_-4: di=-1
            if cur<lo_+4: di=1
            if R.random()<.14: di=-di
            N_=[z for z in C if 0<(z-cur)*di<=5] or [z for z in C if abs(z-cur)<=4 and z!=cur] or C
            cur=int(R.choice(N_)); T_.append(cur)
    for j,z in enumerate(T_):
        nx=T_[(j+1)%len(T_)]
        if (j%16)>=13 or R.random()<rest*.5: s.n(k,ins_,start+j,z,.5,v,.08); continue
        w=[q for q in range(min(z,nx)-2,max(z,nx)+3) if q%12 in sc and q not in(z,nx)] or [nx-1]; y=min(w,key=lambda q:abs(q-(z+nx)/2)) if abs(z-nx)>2 else (nx+1 if R.random()<.5 else nx-1)
        s.n(k,ins_,start+j,z,.48,v,.06); s.n(k,ins_,start+j+.5,y,.42,v*.82,.06)
    return T_
# ---- 足した 楽器
def _gt(f,d,v,mute=0):   # ひずんだ ギター（5度の 和音）
    t=T(min(d,.13)+.12 if mute else d+.12); L=saw(f*.998,t,.1)+saw(f*1.498,t,.4)*.8+saw(f*2.003,t,.2)*.5; R_=saw(f*1.003,t,.6)+saw(f*1.502,t,.7)*.8+saw(f*1.996,t,.9)*.5
    x=np.stack([L,R_],1); x=hi(x,110,1); x=lo(x,900 if mute else 3200,1); x=np.tanh(x*(5 if mute else 7)); x=lo(hi(x,95),3900,3); x=x+bp(x,1400,2800,1)*.5
    return x*(np.exp(-t*16) if mute else env(len(t),.003,1.6,.72,.03,d))[:,None]*.34
def _gl(f,d,v):   # ギターの 独奏
    t=T(d+.18); g=1+.007*np.sin(2*np.pi*5.8*t)*np.clip((t-.16)*4,0,1); g=g*(1-.03*np.exp(-t*50)); p=np.cumsum(f*g)/SR; x=(2*(p%1)-1)+.6*(2*((p*1.004+.3)%1)-1); x=np.tanh(lo(x,2600,1)*6); x=lo(hi(x,240),4300,3); return x*env(len(t),.004,2.,.85,.06,d)*.34
def _acid(f,d,v):   # うねる 電子の 低音（倍音の 山が 動く）
    t=T(d+.06); fc=260+3400*v**2*np.exp(-t*9); y=np.zeros(len(t))
    for h in range(1,int(min(34,9000/f))+1): q=f*h/fc; y+=np.sin(2*np.pi*f*h*t)/h*(1/(1+q**4)+2.4*np.exp(-((q-1)/.22)**2))
    return np.tanh(y*1.5)*env(len(t),.003,.5,.6,.03,d)*.5
def _acc(f,d,v):   # 手風琴
    t=T(d+.1); y=np.zeros((len(t),2))
    for c in(0,1):
        for k,g in((1,1),(1.0068,.8),(.9936,.8),(2.003,.35)): y[:,c]+=pulse(f*k,t,.36+.05*c,.2*k)*g
    return hi(lo(y,4200),180)*(env(len(t),.025,3,.9,.05,d)*(1+.05*np.sin(2*np.pi*5*t)))[:,None]*.24
def _clav(f,d,v): t=T(min(d,.5)+.05); y=pulse(f,t,.14); y=bp(y,300,5200,1); return y*np.exp(-t*7)*env(len(t),.001,9,1,.02,d)*.75
def _slap(f,d,v): t=T(min(d,.5)+.06); y=np.sin(2*np.pi*f*t+(1+4*v)*np.exp(-t*26)*np.sin(2*np.pi*f*2*t))+.5*np.sin(2*np.pi*f*2*t)*np.exp(-t*9); return (np.tanh(y*1.4)+hi(_noise(len(t)),2500)*np.exp(-t*300)*.3)*np.exp(-t*3)*env(len(t),.002,9,1,.03,d)*.6
def _ko(f,d,v): t=T(1.4); y=sum(np.sin(2*np.pi*f*h*t*(1+.0004*h*h))/h**1.1*np.exp(-t*(2.4+h*1.3)) for h in range(1,12)); return (y+hi(_noise(len(t)),1500)*np.exp(-t*160)*.35)*np.minimum(1,t/.0012)*.5   # はじく 弦（琴のような）
class _Org(Samp):   # 教会の パイプオルガン（01＝C2、半音ずつ）
    def __init__(s,ped=0):
        s.lay=[{}]; s.rr={}; s.cn={}; s.o=0; s.g=1.; s.atk=.03; s.pk=[]
        for p in sorted(glob.glob(f"{VS}/Keys/Organ/Loud/Rode_{'Pedal' if ped else 'Man3Open'}_*.wav")): s.lay[0][35+int(re.search(r'_(\d+)\.wav',p)[1])]=[p]
        L=s.lay[0]; c=[]
        for k in sorted(L)[3:8]: f=f0(get(L[k][0]),20,2000); c.append(12*round((12*np.log2(f/440)+69-k)/12))
        s.o=int(np.median(c)); s.pk=[np.median([np.abs(get(L[k][0])).max() for k in sorted(L)[::3]])]; s.o=0 if ped else s.o
    def cents(s,p,k): return 0
class Det:   # わざと ずらした 楽器
    def __init__(s,i,c): s.i=i; s.c=c
    def note(s,*a,**k): return pitch(s.i.note(*a,**k),2**(s.c/1200))
ins._D.update(gt=lambda:Syn(_gt),gm=lambda:Syn(lambda f,d,v:_gt(f,d,v,1)),gs=lambda:Syn(_gl),acid=lambda:Syn(_acid),acc=lambda:Syn(_acc),clav=lambda:Syn(_clav),slap=lambda:Syn(_slap),koto=lambda:Syn(_ko),org=lambda:_Org(),ped=lambda:_Org(1),
 mrb=lambda:Samp('Percussion/Marimba',('',)),timp=lambda:Syn(lambda f,d,v:_timp(f,v)),upr=lambda:Samp('Keys/Upright Nr1',('_pp_','_mf_','_f_')),solp=lambda:Samp('Strings/Solo Violin/spic',('',)),mtp=lambda:Samp('Brass/Trumpet/harmonM-sus',('',)),obs=lambda:Samp('Woodwinds/Oboe/Stacc',('',)),pic=lambda:Samp('Woodwinds/Piccolo/Stac',('',)))
def _timp(f,v):
    x=get(f'{VS}/Percussion/Timpani/Timpani3_Hit_v{4 if v>.6 else 3}_rr1_Sum.wav'); 
    if not hasattr(_timp,'f'): _timp.f=f0(x,60,260)
    y=pitch(x/np.abs(x).max(),f/_timp.f); y=y[:int(1.3*SR)].copy(); k=len(y)//2; y[-k:]*=(np.linspace(1,0,k)**1.6)[:,None]; return y
SN=ONE('Percussion/Snare2-HitSN_v7_rr1_Sum.wav',.32,1.,.8); SNr=ONE('Percussion/Snare2-HitSN_v3_rr1_Sum.wav',.22,1.05,.8); RIM=ONE('Percussion/Claves1_Hit_v2_rr1_Sum.wav',.15,.8,.5); TMB=ONE('Percussion/Tamb1-Hit_v2_rr1_Sum.wav',.25,1,.6)
WOOD=ONE(PW+'wood_click3.wav',.14); ANV=ONE('Percussion/Anvil_Hit1_v2_Sum.wav',.7,1,.45); COW=ONE('Percussion/Cowbell1_Hit_v3_rr1_Sum.wav',.25,1,.45); GONG=ONE('Percussion/gongHit_f.wav',4.,1,.6)
crs=lambda s,L,v=.9:[s.put('cr',crash()(),s.t(b),v) for b in L]
sws=lambda s,L,n=4:[s.put('cr',swell(s.sp*n),s.t(b),1.) for b in L]
def mix(s,r):   # 伴奏（a）と 旋律（b）の つりあい
    for k in s.B: s.B[k]['g']*=r if s.B[k]['stem']=='a' else 1
gate=lambda s,L:(lambda x:_gate(s,x,L))
def _gate(s,x,L):   # 音が ぬりつぶされる 所
    g=np.ones(len(x)); 
    for a,b in L: g[int(s.t(a)*SR):int(s.t(b)*SR)]=0
    return x*np.convolve(g,np.ones(300)/300,'same')[:,None]

def mid(o):   # 442.6 ヘルツ：5拍子。はじく弦の 機械。音の ずれた ピアノが、さいごに ぴたりと 合う
    s=Song('mid',136,28,5)
    buses(s,'a',dict(tk=dict(g=.5,rv='room',rg=.2,p=-.3),wd=dict(g=.5,rv='room',rg=.2,p=.35),pz=dict(g=.8,rv='room',rg=.25,p=.2,w=1),pz2=dict(g=.7,rv='room',rg=.25,p=-.25,w=1),cb=dict(g=.85,rv='room',rg=.18),tm=dict(g=.55,rv='hall',rg=.25)))
    buses(s,'b',dict(pn=dict(g=.8,rv='room',rg=.25,p=-.12),p2=dict(g=.7,rv='room',rg=.25,p=.18),st=dict(g=.6,rv='hall',rg=.3,w=1),vc=dict(g=.7,rv='hall',rg=.3),gl=dict(g=.22,rv='hall',rg=.5),cr=dict(g=.3,rv='hall',rg=.2)))
    A=bars('Dm Dm Bb A7 Gm Dm Em7b5 A7'); C=bars('Bb C Dm Dm'); ch=A+A+C+A
    hit(s,'tk',lambda:d_tick(f=2100),'X|o|x|o|o',0,28,1.); hit(s,'wd',WOOD,'0|0 x|0|x|x 0',0,28,.6); hit(s,'wd',RIM,'x|0|x|0|0 x',40,20,.7); hit(s,'tm',ANV,'0|0|0|0|x',80,12,.5)
    arp(s,'pz',I.vlnp,ch,[0,2,1,2,3,2,1,2,3,1],62,79,4,.75,.5,.3); arp(s,'pz2',I.vlap,ch[8:],[None,3,None,2,None,3,None,2,None,2],55,72,4,.7,.5,.3,40); arp(s,'cb',I.cbp,ch,[0,None,None,2,None,None,0,None,1,None],33,50,3,.9,.5,.4)
    for i,c in enumerate(ch): 
        if i>=8: s.n('tm',I.timp,i*5,low(c,2),1,.8,.2,True); s.n('tm',I.timp,i*5+3,low(c,2),1,.6,.2,True)
    th='3 5|8 _|_ 7|5 3|5 _|3 5|8 _|_ 9|10 8|5 _|6 8|11 _|_ 10|8 6|8 _|7# _|9 8|7# 5|4 3|5 _|4 6|8 _|_ 7|6 4|6 _|5 3|1 _|_ 3|5 8|5 _|2 4|6 _|_ 4|8 6|4 _|5 7#|9 _|_ 11|9 7#|5 _'
    a=G('D4','min',th)
    s.mel('pn',I.upr,0,a,.8,leg=.85,rel=.1); s.mel('p2',Det(I.upr,26),0,a,.7,leg=.85,rel=.1)   # ずれて いる
    s.mel('pn',I.upr,40,up(a),.8,leg=.85,rel=.1); s.mel('p2',Det(I.upr,12),40,a,.75,leg=.85,rel=.1); s.mel('vc',I.vc,40,G('D3','min','1|_|_|5|_|3|_|_|1|_|6|_|_|3|_|7#|_|_|5|_|4|_|_|6|_|5|_|_|1|_|2|_|_|4|_|5|_|_|7#|_'),.7,rel=.25)
    s.mel('st',I.vlnt,80,G('D5','min','3|_|_|6|_|4|_|_|7|_|5|_|8|_|_|8|_|9|10|_'),.8,rel=.2); s.mel('gl',I.gl,80,G('D5','min','10 6|3 6|10 6|3 6|10 0|9 7|4 7|9 7|4 7|9 0|8 5|3 5|8 5|3 5|8 0|12 0|10 0|8 0|5 0|3 0'),.7,ring=True); s.mel('vc',I.tb,80,G('D3','min','-3|_|_|1|_|-2|_|_|2|_|1|_|_|5|_|1|_|3|5|_'),.6,rel=.15)
    s.mel('pn',I.pno,100,a,.9,leg=.9,rel=.1); s.mel('p2',I.pno,100,up(a),.8,leg=.9,rel=.1); s.mel('st',I.vln,100,up(a),.7,rel=.14); s.mel('st',I.vlas,100,a,.8,leg=.8,rel=.1)   # ぴたり
    crs(s,(40,80,100),.7); sws(s,(95,),5); return s.render(o,-16)

def boss1(o):   # 閉ざす ふた：3拍子の パイプオルガン。同じ 8小節の 低音の 上で 5回 すがたを 変える
    s=Song('boss1',120,40,3)
    buses(s,'a',dict(og=dict(g=.75,rv='big',rg=.3,w=1),pd=dict(g=.8,rv='big',rg=.22),tm=dict(g=.6,rv='big',rg=.3),bl=dict(g=.45,rv='big',rg=.4)))
    buses(s,'b',dict(tp=dict(g=.8,rv='big',rg=.32,w=1),br=dict(g=.85,rv='big',rg=.3,p=.1),st=dict(g=.7,rv='hall',rg=.3,w=1),ch=dict(g=.55,rv='big',rg=.45,w=1.2),cr=dict(g=.35,rv='big',rg=.25)))
    Q=bars('Cm Cm/Bb Ab Cm/G Fm Cm/Eb Dm7b5 G7'); ch=Q*5
    for i,c in enumerate(ch): s.n('pd',I.ped,i*3,low(c,2),2.8 if i%8<7 else 2.4,.85,.3); s.n('pd',I.cb,i*3,low(c,1),2.9,.7,.3)
    pads(s,'og',I.org,Q+Q,55,69,4,.45,0,.3)
    for i in range(16,40):
        for j,z in((0,.9),(2,.5)) if i<24 else ((0,1),(1,.5),(1.5,.6),(2,.8)): s.n('tm',I.timp,i*3+j,low(ch[i],2),1,z,.3,True)
    for i in range(0,40,8): s.put('bl',ONE('VSCO 1 Percussion/drums/bass/bdrum_fff_1.wav',2.4,.8)(),s.t(i*3),1.)
    T1='3|5|8|7 _|_|5|6|_ 8|6|5|_|3|4|6|8|7|5|3|2|4|6|5|_|7#'; a=G('C4','min',T1)
    s.mel('tp',I.org,0,up(a),.7,rel=.3)
    arp(s,'tp',I.org,Q,[0,1,2,3,2,1],60,79,4,.6,.5,.48,24,.12); s.mel('br',I.hn,24,a,.75,rel=.3)
    s.mel('br',I.tb,48,[(k-12 if k!='-' else k,d) for k,d in a],.9,rel=.25); s.mel('br',I.tp,48,a,.65,rel=.2); arp(s,'st',I.vlns,Q,[0,1,2,3,2,1]*2,60,79,4,.7,.25,.2,48); pads(s,'og',I.org,Q,55,67,3,.4,48,.3)
    s.mel('tp',I.org,72,G('C5','min','8 7|5 3|5 8|10 8|7 5|7 10|8 6|3 6|8 10|8 7|5 3|1 3|4 6|8 6|4 6|5 7|8 7|5 3|2 4|6 8|6 4|5 7#|9 7#|11 9'),.75,leg=.95,rel=.12); s.mel('st',I.vc,72,G('C3','min','3|_|_|5|_|_|6|_|_|5|_|_|4|_|_|3|_|_|2|_|4|5|_|_'),.8,rel=.3); pads(s,'ch',I.choir,Q,55,72,4,.55,72,.5)
    s.mel('tp',I.org,96,up(a),.85,rel=.2); arp(s,'og',I.org,Q,[0,1,2,3,2,1]*2,60,79,4,.5,.25,.24,96,.08); s.mel('ch',I.choir,96,up(a),.9,rel=.4); s.mel('br',I.tp,96,a,.85,rel=.2); s.mel('br',I.tb,96,[(k-12 if k!='-' else k,d) for k,d in a],.95,rel=.2); s.mel('st',I.vln,96,up(a),.8,rel=.25)
    crs(s,(48,96),.9); sws(s,(45,93),3); mix(s,1.25); return s.render(o,-16)

def boss2(o):   # あけるな：3連の 早駆け。「コンコンコン」の 太鼓が 追いたてる
    s=Song('boss2',168,40)
    buses(s,'a',dict(lp=dict(g=.8,rv='room',rg=.2,p=-.1),tm=dict(g=.8,rv='hall',rg=.25),kd=dict(g=.8),sn=dict(g=.6,rv='room',rg=.2),cs=dict(g=.8,rv='hall',rg=.2,w=1,p=.1),kn=dict(g=.8,rv='hall',rg=.2,p=.2)))
    buses(s,'b',dict(st=dict(g=.9,rv='hall',rg=.28,w=1),br=dict(g=.75,rv='hall',rg=.28,p=.1),wd=dict(g=.24,rv='hall',rg=.3,p=-.2),pn=dict(g=.7,rv='plate',rg=.2),cr=dict(g=.4,rv='hall',rg=.2)))
    A=bars('Cm Cm Ab Bb Cm Cm Fm G7'); B=bars('Fm Bb7 Eb Ab Dm7b5 G7 Cm G7'); K_=bars('Cm Cm Db Db Cm Cm G7 G7'); ch=A+A+B+K_+A
    for i,c in enumerate(ch):
        if 24<=i<28: continue
        b=low(c,1); [s.n('lp',I.pno,i*4+j+q,b+(12 if q else 0),.25,.85 if q==0 else .6,.06) for j in range(4) for q in(0,2/3)]; [s.n('cs',I.vcs,i*4+j+q,voi(c,40,55,3)[(j+k)%2],.25,.85 if k==0 else .6,.1) for j in range(4) for k,q in enumerate((0,1/3,2/3))]
    hit(s,'kd',KICK(48,160,9,.6),'x 0 0|0 0 x|x 0 0|0',0,24); hit(s,'kd',KICK(48,160,9,.6),'x 0 0|0 0 x|x 0 0|0',112,12)
    KN=ONE(PW+'claves_ff.wav',.2,.5,1.); KB=ONE('VSCO 1 Percussion/drums/bass/bdrum_muted_ff_1.wav',.5,1.2)
    for i in range(1,40,2):
        for j in(3,3+1/3,3+2/3): s.put('kn',KB(),s.t(i*4+j),.9); s.put('kn',KN(),s.t(i*4+j),.5); s.n('tm',I.timp,i*4+j,low(ch[i],2),.3,.9,.2,True)
    hit(s,'sn',SN,'0|x 0 g|0 0 g|x 0 g',32,16,.9); hit(s,'sn',SN,'0|x 0 g|0 0 g|x 0 g',128,8,1.)
    q='3 2 3|5 3 5|8 7 8|5 0 0|3 2 3|5 3 5|10 9 8|7 0 0|8 7 8|10 8 6|3 6 8|10 0 0|9 8 9|11 9 7|4 7 9|7 0 0|8 7 8|5 3 5|8 9 10|8 0 0|12 11 10|9 8 7|8 7 5|3 0 0|4 3 4|6 4 6|8 7 6|8 0 0|7# 6 7#|9 7# 9|11 9 7#|5 0 0'
    a=G('C5','min',q); dn=lambda q,n=12:[(k-n if k!='-' else k,d) for k,d in q]
    s.mel('st',I.vlns,0,a,.9,leg=.8,rel=.08); s.mel('st',I.vlas,0,dn(a),.85,leg=.8,rel=.08)
    s.mel('st',I.vlns,32,a,.9,leg=.8,rel=.08); s.mel('wd',I.fls,32,up(a),.8,leg=.7,rel=.08); s.mel('wd',I.cls,32,a,.8,leg=.7,rel=.08); s.mel('br',I.hn,32,G('C3','min','3|5|8|_|7|5|3|_|6|8|10|_|9|_|7|_|3|5|8|_|10|_|8|_|6|_|4|_|7#|_|5|_'),.85,rel=.15)
    b=G('C4','min','8 _ 7|6 _ 4|8|_|9 _ 8|7 _ 4|9|_|10 _ 9|7 _ 5|10|_|8 _ 7|6 _ 3|8|_|6 _ 4|2 _ 4|6|8|7# _ 5|4 _ 2|7#|9|8 _ 5|3 _ 5|8|10|9|7#|5|0'); s.mel('br',I.tp,64,b,.85,rel=.12); s.mel('br',I.tb,64,dn(b),.9,rel=.12); s.mel('st',I.vln,64,up(b),.75,rel=.15)
    s.mel('pn',I.pno,96,G('C5','min','8|_|0|0|0 0 8|7|5|0|9b|_|0|0|0 0 9b|8|6|0|8|_|0|0|0 0 8|10|8|0|7#|_|9|_|11|_|0|0'),.75,ring=True)   # 止まる：ノックだけ
    pads(s,'st',I.vlnt,ch[24:32],60,74,3,.55,96,.3)
    s.mel('st',I.vlns,128,up(a),.9,leg=.8,rel=.08); s.mel('st',I.vlas,128,a,.9,leg=.8,rel=.08); s.mel('br',I.tps,128,a,.7,leg=.7,rel=.06); s.mel('pn',I.pno,128,a,.8,leg=.8,rel=.08); s.mel('br',I.tb,128,G('C3','min','1|_|5|_|3|_|1|_|-3|_|1|_|-2|_|2|_|1|_|3|_|5|_|3|_|4|_|6|_|5|_|7#|_'),.9,rel=.15)
    crs(s,(0,64,96,128)); sws(s,(60,124)); mix(s,1.9); return s.render(o,-15.3)

def hidden(o):   # 閉館 中：細かく 割れた 太鼓の 上で、電気ピアノと オルゴールが ゆっくり 歩く
    s=Song('hidden',174,48)
    buses(s,'a',dict(br=dict(g=.85,rv='room',rg=.14),hh=dict(g=.4,rv='room',rg=.1,p=.2),sb=dict(g=.85),ep=dict(g=.6,rv='plate',rg=.3,dl=.75,dg=.25,w=1.2),pd=dict(g=.3,rv='big',rg=.4,w=1.2)))
    buses(s,'b',dict(mb=dict(g=.5,rv='hall',rg=.45,dl=1.5,dg=.3,p=.2),pn=dict(g=.85,rv='plate',rg=.25,p=-.1),st=dict(g=.6,rv='hall',rg=.35,w=1),rs=dict(g=.35),cr=dict(g=.35,rv='hall',rg=.2)))
    P=bars('Am9 Am9 FM7 FM7 Dm9 Dm9 E7b9 E7b9'); D=bars('FM7 FM7 G G Am9 Am9 E7b9 E7b9'); ch=P+P+D+P+D+P
    BK=['x 0 0 0|0 0 0 0|0 0 x 0|0 0 0 0','x 0 0 0|0 0 0 0|0 0 x x|0 0 0 0','x 0 x 0|0 0 0 0|0 0 x 0|0 0 0 0','0 0 x 0|0 0 0 0|0 0 x 0|0 x 0 0']; BS=['0|X 0 0 g|0 g 0 0|X 0 0 g','0|X 0 0 g|0 g 0 0|0 0 X 0','0|X 0 0 g|0 g 0 x|0 0 X g','0 0 0 X|0 0 g 0|0 X 0 0|X 0 x x']   # 割れた 太鼓
    for i in range(48):
        if 24<=i<30: continue
        hit(s,'br',KICK(52,170,12,.7),BK[i%4],i*4); hit(s,'br',SN,BS[i%4],i*4,1,.95)
        if i%8==7: hit(s,'br',SNr,'0|0|x x x x|x x x x x x',i*4,1,.8)
    hit(s,'hh',lambda:d_ride(),'x 0|x o|x 0|x o',0,24,.9); hit(s,'hh',lambda:d_ride(),'x 0|x o|x 0|x o',120,18,.9); hit(s,'hh',lambda:d_hat(),'0 o 0 x|0 o 0 o|0 o 0 x|0 o 0 o',32,16,.7)
    bs(s,'sb',I.sub,ch,'0|_|- 0|_ 2',1,.95,len_=1.6)
    for i in range(0,48,2):
        V=voi(ch[i],52,69,5); 
        for b in(0,2.5,5): [s.n('ep',I.ep,i*4+b,z,1.6,.5 if b else .62,.3) for z in V]
    pads(s,'pd',I.dpad,ch[::2],48,64,4,.6,0,.8,2)
    t8=[(k,d*2) for k,d in G('A5','min','3|5|8|_|7|5|6|_|4|6|5|3|2|_|_|_')]; s.mel('mb',I.mbox,0,t8,.85); s.mel('mb',I.mbox,96,t8,.85); s.mel('mb',I.glass,160,t8,.7)   # うたは 2倍に のびて 上を 流れる
    r=G('A4','min','0 8 0 5|8 _ 7 5|0 3 5 _|_ 0 0 0|0 5 0 8|10 _ 9 8|5 _ _ _|0|0 8 0 10|12 _ 10 8|0 6 8 _|0|0 5 6 8|10 _ 8 6|3 _ _ _|0|0 4 0 6|8 _ 11 _|10 8 6 _|0|0 4 6 8|11 _ 13 11|8 _ _ _|0|0 7# 0 9|11 _ 9 7#|5 _ 7# _|0|0 12 11 9|7# _ 9 11|9 _ _ _|0')
    s.mel('pn',I.pno,32,r,.85,leg=.95,rel=.1); s.mel('pn',I.pno,96,up(r),.7,leg=.95,rel=.1); s.mel('pn',I.pno,160,r,.9,leg=.95,rel=.1); s.mel('pn',I.pno,160,up(r),.75,leg=.95,rel=.1)
    for b in(64,128): s.mel('st',I.vln,b,G('A4','min','8|_|_|10|12|_|10|8|9|_|_|7|11|_|9|_|10|_|_|8|5|_|8|_|9|_|7#|_|11|_|_|_'),.85,rel=.4); s.mel('st',I.vc,b,G('A3','min','6|_|_|_|8|_|_|_|7|_|_|_|9|_|_|_|8|_|_|_|10|_|_|_|7#|_|_|_|9|_|_|_'),.7,rel=.4)
    bs(s,'rs',I.reese,ch[32:40],'0|_|0|2',1,.9,128); crs(s,(0,32,64,120,160)); sws(s,(28,116,156)); return s.render(o,-15.5)

def battle2(o):   # まちがい さがし：はねる ジャズ。12小節の ブルースを 4回。クラリネットと 弱音器の トランペット
    s=Song('battle2',162,48,4,swing=.33)
    buses(s,'a',dict(rd=dict(g=.62,rv='room',rg=.2,p=.25),dr=dict(g=.55,rv='room',rg=.25),bs=dict(g=1.05,rv='room',rg=.12),pn=dict(g=.62,rv='room',rg=.25,p=-.25),ty=dict(g=.4,rv='room',rg=.15,p=.4)))
    buses(s,'b',dict(cl=dict(g=1.35,rv='room',rg=.3,p=.1),tp=dict(g=.34,rv='room',rg=.3,p=-.15),pl=dict(g=1.5,rv='room',rg=.25,p=-.05),br=dict(g=1.1,rv='room',rg=.28,w=1),mb=dict(g=.7,rv='room',rg=.3,p=.3),cr=dict(g=.35,rv='room',rg=.25)))
    Q=bars('Dm7 Gm7 Dm7 Dm7 Gm7 Gm7 Dm7 Dm7 Em7b5 A7 Dm7 Em7b5~A7'); ch=Q*4
    for i in range(48):
        if 36<=i<44: 
            s.put('dr',KICK(50,120,9,.5)(),s.t(i*4),.9); s.put('dr',SNr(),s.t(i*4),.8); hit(s,'dr',RIM,'0|0|0|0 x' if i%2 else '0|0|0|0',i*4,1,.7); continue
        hit(s,'rd',lambda:d_ride(),'x|x o|x|x o',i*4,1,.95); hit(s,'dr',lambda:d_hat(op=0),'0|x|0|x',i*4,1,.8); hit(s,'dr',SNr,['0|0 g|0|0','0|0|0 o|0','0 g|0|0|0 o','0|0 o|0|0 g'][i%4],i*4,1,.6); hit(s,'dr',KICK(50,110,9,.3),['x|0|0|0','x|0|0 o|0','0|0|x|0','x|0 o|0|0'][i%4],i*4,1,.6)
        if i%12==11: hit(s,'dr',SN,'0|0|x x|x x x',i*4,1,.75)
    for i,c in enumerate(ch):
        if 36<=i<44: s.n('bs',I.cbp,i*4,low(c,2),.6,.95,.2); continue
        _walk(s,'bs',I.cbp,i,ch)
    for i,c in enumerate(ch):
        if 36<=i<44: [s.n('pn',I.pno,i*4,z,.35,.75,.08) for z in voi(c,53,67,4)]; continue
        for b,d in([(1.5,.4),(3,.3)],[(.5,.3),(2.5,1.)],[(0,.3),(1.5,.4)],[(2.5,.4),(3.5,.3)])[i%4]: [s.n('pn',I.pno,i*4+b,z,d,.5,.08) for z in voi(hf(c,b/4),53,67,4)]
    hit(s,'ty',WOOD,'0|0 x|0|x x',0,36,.6); hit(s,'ty',lambda:d_tick(f=2600),'0|0|0|0 x',0,48,.6)
    h=G('D4','min','0 3|5 8|_ 7|5 0|0 6|8 _|6 4|6 _|5 _|3 5|4# 4|3 1|_ _|_ 0|0|0|0 4|6 8|11 _|10 8|0 6|8 10|_ 8|6 _|5 8|_ 5|5b 4|3 _|1 _|_ 0|0|0|0 9|8 6|4 _|2 _|0 7#|9 11|_ 9|7# _|8 _|_ 10|8 _|5 _|5 7#|9 _|0|0')
    s.mel('cl',I.cl,0,up(h),.85,leg=.92,rel=.1); s.mel('tp',I.mtp,0,h,.8,leg=.9,rel=.1)
    bop(s,'cl',I.cl,Q,('D5','min'),62,86,48,5,.85); s.mel('tp',I.mtp,48,G('D4','min','0|0|0|5 _|_ 3|0|0|0|0|0|0|8 _|_ 7|5 0|0|0'),.7,rel=.1)
    bop(s,'pl',I.pno,Q,('D5','min'),64,88,96,12,.85); shout='0|0 5|0|8 _|0|0 6|0|8 _|0|0 5|0|8 7|5 0|0|0|0'; w=G('D4','min',shout)
    for q in(0,16): s.mel('br',I.tps,96+q,w,.75,leg=.7,rel=.08); s.mel('br',I.tbs,96+q,[(k-12 if k!='-' else k,d) for k,d in w],.8,leg=.7,rel=.08)
    s.mel('cl',I.cl,144,up(h),.9,leg=.92,rel=.1); s.mel('tp',I.tp,144,h,.95,leg=.9,rel=.1); s.mel('mb',I.mrb,144,up(h),.8,ring=True); s.mel('br',I.tbs,144,[(k-12 if k!='-' else k,d) for k,d in h],.7,leg=.7,rel=.08)
    crs(s,(0,96,144),.7); mix(s,2.4); return s.render(o,-16)
def _walk(s,k,ins_,i,ch):   # 歩く 低音
    c=ch[i]; n=ch[(i+1)%len(ch)]; r,b,ps=chord(c); B=low(c,2); B=B-12 if B>47 else B; N=low(n,2); N=N-12 if N>47 else N; h=c.split('~')
    if len(h)>1: B2=low(h[1],2); B2=B2-12 if B2>47 else B2; L=[B,B+((ps[1]-r)%12),B2,N+1 if N<=B2 else N-1]
    else: L=[B,B+((ps[1]-r)%12),B+((ps[2]-r)%12),N-1 if N>B+4 else N+1] if i%2==0 else [B+12 if B<42 else B,B+((ps[2]-r)%12),B+((ps[1]-r)%12),N+1 if N<=B else N-1]
    for j,z in enumerate(L): s.n(k,ins_,i*4+j,z,.92,.95 if j%2==0 else .85,.15)

def stamp(o):   # 延滞 総合窓口：東の国の 踊り。4小節ごとに 全員 止まって 判こを「ドン、ドン」
    s=Song('stamp',128,40)
    buses(s,'a',dict(tu=dict(g=1.,rv='room',rg=.15),ac=dict(g=.6,rv='room',rg=.2,p=-.3),bm=dict(g=.7,rv='room',rg=.2),sn=dict(g=.5,rv='room',rg=.2,p=.15),st_=dict(g=1.,rv='hall',rg=.2),tb=dict(g=.4,rv='room',rg=.2,p=.35)))
    buses(s,'b',dict(cl=dict(g=.95,rv='room',rg=.25,p=.12),vn=dict(g=.85,rv='room',rg=.25,p=-.12),bn=dict(g=.85,rv='room',rg=.22,p=-.2),br=dict(g=.75,rv='room',rg=.25,p=.1),pc=dict(g=.35,rv='hall',rg=.3,p=.3)))
    A=bars('D D Cm D Gm Cm Eb D'); B=bars('Gm Bb~Eb Cm~Gm D Gm Bb~Eb Cm~D D'); ch=A+A+B+A+A
    stop=lambda i:i%8==3
    for i,c in enumerate(ch):
        if stop(i): 
            for b in(2,3): s.put('st_',boom(),s.t(i*4+b),1.1); s.put('st_',ANV(),s.t(i*4+b),.7); s.put('st_',d_clap(),s.t(i*4+b),.8); s.n('tu',I.tu,i*4+b,low(c,1),.5,1.,.1)
            s.n('tu',I.tu,i*4,low(c,1),.5,.9,.1); continue
        e=hf(c,.5); [s.n('tu',I.tu,i*4+j,z,.5,.9,.08) for j,z in((0,low(c,1)),(2,low(e,1) if '~' in c else fif(c,1)))]
        for b in(1,3) if i<24 else (.5,1.5,2.5,3.5): [s.n('ac',I.acc,i*4+b,z,.3,.75,.05) for z in voi(hf(c,b/4),57,71,3)]
        hit(s,'bm',KICK(55,110,8,.3),'x|0|x|0',i*4,1,.85); hit(s,'sn',SNr,'0|x|0|x g' if i<16 else 'g g|x g|g x|x g',i*4,1,.9)
        if i>=8: hit(s,'tb',TMB,'0 x|0 x|0 x|0 x',i*4,1,.8)
    a=G('D5','fry','5 4|3 4|5|5|6 5|4 3|2|1|7 7|9 7|6 4|2|1|_|0|0|8 8|6 8|11|8|9 8|7 6|4|7|6 4|2 4|6 5|4 2|3 2|1|0|0'); a2=G('D5','fry','5 4 3 4|5 4 3 4|5 5|5 0|6 5 4 5|4 3 2 3|2 2|1 0|7 6 7 9|7 6 4 6|4 2|4 2|1|_|0|0|8 7 6 8|11 9 8 6|11 11|8 0|9 8 7 8|7 6 4 6|7 7|4 0|6 4 2 4|6 5 4 2|6 6|8 6|3 2|1|0|0')
    dn=lambda q,n=12:[(k-n if k!='-' else k,d) for k,d in q]
    s.mel('bn',I.bns,0,dn(a,24),.9,leg=.7,rel=.06); s.mel('cl',I.cls,0,dn(a),.8,leg=.75,rel=.08)
    s.mel('cl',I.cl,32,a,.9,leg=.88,rel=.08); s.mel('vn',I.solp,32,a,.8,leg=.7,rel=.08)
    TH=dg('G3','min',A1+A2[:-1]+[(5,1),(5,4)]); s.mel('bn',I.vc,64,TH,.9,rel=.2); s.mel('br',I.tb,64,TH,.7,rel=.15); arp(s,'cl',I.cls,B,[0,2,1,2,3,2,1,2],67,84,4,.6,.5,.35,64); s.mel('vn',I.solo,64,G('G4','min','10|_|8|_|10|9|8|_|8|_|10|8|9|_|7#|_|10|_|12|_|12|11|10|_|8|10|9|7#|9|_|_|_'),.7,rel=.2)
    s.mel('vn',I.solp,96,a2,.9,leg=.75,rel=.06); s.mel('cl',I.cls,96,a2,.8,leg=.75,rel=.06); s.mel('br',I.tbs,96,dn(a,24),.85,leg=.7,rel=.06)
    s.mel('cl',I.cls,128,a2,.95,leg=.75,rel=.06); s.mel('vn',I.solp,128,a2,.9,leg=.75,rel=.06); s.mel('pc',I.pic,128,up(a),.8,leg=.7,rel=.06); s.mel('br',I.tps,128,dn(a),.85,leg=.7,rel=.06); s.mel('br',I.tbs,128,dn(a,24),.9,leg=.7,rel=.06)
    mix(s,2.9); return s.render(o,-16)

def black1(o):   # 読むな：半分の 速さの 重い 太鼓。合唱と 独奏の 弦。ときどき 全部の 音が ぬりつぶされる
    s=Song('black1',126,32); CUT=[(30,32),(62,64),(94.5,96),(126,128)]
    buses(s,'a',dict(bd=dict(g=1.,rv='big',rg=.25),sn=dict(g=.8,rv='big',rg=.35),gr=dict(g=.6,rv='room',rg=.1),tk=dict(g=.7,rv='big',rg=.3,w=1),bw=dict(g=.4,rv='big',rg=.4,w=1.2),pd=dict(g=.45,rv='big',rg=.4,w=1.2)))
    buses(s,'b',dict(ch=dict(g=.9,rv='big',rg=.5,w=1.2),so=dict(g=.85,rv='big',rg=.45,p=.15),vc=dict(g=.8,rv='hall',rg=.35,p=-.2),br=dict(g=.8,rv='big',rg=.35),pn=dict(g=.7,rv='big',rg=.45),cr=dict(g=.4,rv='big',rg=.25)))
    A=bars('Em Em C C Am Am B7 B7'); D=bars('Em F Em F Am Am B7 B7'); ch=A+A+D+A
    BD=ONE('VSCO 1 Percussion/drums/bass/bdrum_fff_1.wav',2.,.75); TK=ONE('VSCO 1 Percussion/drums/bass/bdrum_muted_ff_1.wav',.6,1.1)
    for i in range(32):
        s.put('bd',BD(),s.t(i*4),1.); s.put('bd',KICK(38,120,4.5,.4)(),s.t(i*4),.9)
        if i%2: s.put('bd',KICK(38,120,5,.4)(),s.t(i*4+1.5),.7)
        if i>=8: s.put('sn',SN(),s.t(i*4+2),1.1); s.put('sn',ONE(PW+'slapstick1.wav',.3)(),s.t(i*4+2),.5)
        if i%2: hit(s,'tk',TK,'0|0|0 x|x x x' if i%4==1 else '0|0|x x x|x x x x',i*4,1,.85)
        w=[3,3,4,4,3,6,4,8][i%8]; b=low(ch[i],1); t_=T(s.sp*4); q=np.tanh(lo(np.stack([saw(hz(b)*.994,t_)+saw(hz(b)*1.006,t_,.4),saw(hz(b)*1.004,t_,.6)+saw(hz(b)*.991,t_,.1)],1),1400)*1.6)*(.12+.88*(.5-.5*np.cos(2*np.pi*w*t_/s.sp/2))**1.5)[:,None]*.5; q[-800:]*=np.linspace(1,0,800)[:,None]
        if i>=8: s.put('gr',q,s.t(i*4),1.)
    hit(s,'bw',ONE('Percussion/susCymb1-bow-1.wav',5.,.7),'x|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0',0,8,.8); pads(s,'pd',I.dpad,ch,45,62,4,.7,0,.8)
    M_=dg('E4','min',MIR+MIR2); s.mel('ch',I.choir,0,M_,.85,rel=.6); s.mel('ch',I.choir,0,[(k-12 if k!='-' else k,d) for k,d in M_],.7,rel=.6)   # さかさまの うた
    s.mel('so',I.solo,32,G('E5','min','8|_|7|8|9|_|8|5|6|_|_|5|3|_|_|_|4|_|6|8|10|_|8|6|7#|_|_|5|4|_|2|_'),.85,rel=.5); s.mel('vc',I.vc,32,M_[:] and [(k-24 if k!='-' else k,d) for k,d in M_],.9,rel=.4)
    s.mel('br',I.tb,64,G('E3','min','1|_|_|5|2b|_|_|6|1|_|_|5|2b|_|_|_|4|_|6|_|8|_|6|_|5|_|7#|_|9|_|7#|_'),.95,rel=.2); s.mel('br',I.hn,64,G('E4','min','1|_|_|5|2b|_|_|6|1|_|_|5|2b|_|_|_|4|_|6|_|8|_|6|_|5|_|7#|_|9|_|7#|_'),.8,rel=.2); pads(s,'ch',I.choir,D,57,74,4,.8,64,.5); s.mel('pn',I.pno,64,G('E6','min','8 0|0|0|0 7|6b 0|0|0|0'+'|8 0|0|0|0 7|6b 0|0|0|0'),.6,ring=True)
    s.mel('ch',I.choir,96,up(M_),.95,rel=.4); s.mel('ch',I.choir,96,M_,.85,rel=.4); s.mel('br',I.tb,96,[(k-12 if k!='-' else k,d) for k,d in M_],.95,rel=.2); s.mel('so',I.vln,96,up(M_),.85,rel=.3); s.mel('br',I.tp,96,M_,.7,rel=.2)
    crs(s,(32,64,96),1.)
    for k in s.B: s.B[k]['fx']=gate(s,CUT)
    mix(s,2.1); return s.render(o,-16)

def black2(o):   # ぬりつぶす：ひずんだ ギターの 激しい 曲。2つの太鼓が 走る
    s=Song('black2',174,40)
    buses(s,'a',dict(kd=dict(g=.85),sn=dict(g=.85,rv='room',rg=.22),cy=dict(g=.42,rv='room',rg=.15,w=1),gt=dict(g=.85,rv='room',rg=.08,w=1.3),bs=dict(g=.7)))
    buses(s,'b',dict(gs=dict(g=.85,rv='plate',rg=.28,dl=.75,dg=.25),g2=dict(g=.6,rv='plate',rg=.25,p=.3),st=dict(g=.6,rv='hall',rg=.3,w=1),ch=dict(g=.45,rv='big',rg=.4,w=1.2),cr=dict(g=.42,rv='hall',rg=.2)))
    RF=['0m 0m 0m 0m|3 _ 0m 0m|5 _ 0m 0m|6 5 3 _','0m 0m 0m 0m|3 _ 0m 0m|7 _ 6 _|5 _ 3 _','0m 0m 0m 0m|3 _ 0m 0m|5 _ 0m 0m|6 5 3 _','8 _ _ _|7 _ _ _|3 _ _ _|-1 _ _ _']   # 低い 弦の 決まり文句（半音の数）
    def riff(i,L=RF,sh=0):
        b=0
        for a,d in cells(L):
            if a!='0':
                mu=a.endswith('m'); z=40+int(a.strip('m'))+sh; s.n('gt',I.gm if mu else I.gt,i*4+b,z,d*.95,.9 if not mu else (.95 if b%1==0 else .75),.03,hum=.002); s.n('bs',I.bass,i*4+b,z-12,d*.9,.85,.03,hum=.002)
            b+=d
    SG=bars('C D Em Em C D B7 B7'); HD=bars('Em Em F F Em Em B B')
    for i in range(16): riff(i,RF[i%4])
    def pw(i0,ch,q):
        for i,c in enumerate(ch):
            b=0; r=low(c,2); r=r-12 if r>48 else r
            for a,d in cells(q):
                if a!='0': s.n('gt',I.gm if a=='m' else I.gt,(i0+i)*4+b,r,d*.95,.85,.03,hum=.002); s.n('bs',I.bass,(i0+i)*4+b,r-12 if r-12>27 else r,d*.9,.85,.03,hum=.002)
                b+=d
    pw(16,SG,'x _|_ x|_ x|x _'); pw(24,HD,'x|_|_|0 m m m'); pw(32,SG,'x _|_ x|_ x|x _')
    hit(s,'kd',KICK(52,190,13,1.),'x 0 x x|0 0 x x|x 0 x x|0 0 x x',0,16); hit(s,'kd',KICK(52,190,13,1.),'x x x x|x x x x|x x x x|x x x x',64,8,.85); hit(s,'kd',KICK(48,170,8,.9),'x|0|0 0 x 0|0',96,8,1.1); hit(s,'kd',KICK(52,190,13,1.),'x x x x|x x x x|x x x x|x x x x',128,8,.85)
    hit(s,'sn',SN,'0|X|0|X',0,24); hit(s,'sn',SN,'0|0|X|0',96,8,1.2); hit(s,'sn',SN,'0|X|0|X',128,8); hit(s,'sn',lambda:d_snare(tone=180,dk=13),'0|x|0|x',0,24,.5); [hit(s,'sn',SN,'0|0|x x x x|x x x x',b,1,.9) for b in(28,60,92,124,156)]
    hit(s,'cy',lambda:d_hat(op=1),'x|x|x|x',0,16,.8); hit(s,'cy',lambda:d_ride(),'X|X|X|X',64,8,1.2); hit(s,'cy',lambda:d_hat(op=1),'x|x|x|x',96,8,.9); hit(s,'cy',lambda:d_ride(),'X|X|X|X',128,8,1.2)
    l=G('E4','min','8 _ _ 7|5 _ 7 8|_ _ 10 _|9 8 7 _|5 _ _ 3|5 _ 6# 7|_ _ 8 _|_|8 _ _ 7|5 _ 7 8|_ _ 12 _|11 10 9 _|8 _ _ _|_ _ 7 5|3 _ 2 _|1 _ _ _'); s.mel('gs',I.gs,32,l,.9,leg=.97,rel=.05); s.mel('gs',I.gs,48,up(l),.9,leg=.97,rel=.05); s.mel('g2',I.gs,48,l,.8,leg=.97,rel=.05)
    M_=dg('E5','min',MIR+MIR2)
    v=G('E5','min','8 _ 7 _|5 _ 3 _|5|_|7 _ 6 _|4 _ 6 _|7|_|8 _ 9 _|10|_|8|5|_|_|_|6 _ 8 _|10 _ 8 _|10|_|9 _ 7 _|9 _ 11 _|11|_|9|_|7#|_|5|_|7#|9'); s.mel('gs',I.gs,64,v,.9,leg=.97,rel=.05); s.mel('st',I.vln,64,v,.8,rel=.15); pads(s,'ch',I.choir,SG,57,74,4,.7,64,.3)
    s.mel('ch',I.choir,96,[(k-12 if k!='-' else k,d) for k,d in G('E5','min','8|_|7|8|5|_|_|_|9b|_|8|9b|6|_|_|_|8|_|7|8|10|_|8|_|9|_|11|_|9|_|7#|_')],.95,rel=.4)
    for q in range(2): s.mel('gs',I.gs,112+q*8,G('E5','min','8 5 3 5|8 5 3 5|10 8 5 8|10 8 5 8|12 10 8 10|12 10 8 10|15 12 10 12|15 14 13 12') if q==0 else G('E5','min','11 9 7# 9|11 9 7# 9|13 11 9 11|13 11 9 11|14 13 11 13|14 13 11 13|16|_'),.85,leg=.95,rel=.03)
    s.mel('gs',I.gs,128,v,.95,leg=.97,rel=.05); s.mel('g2',I.gs,128,[(k-12 if k!='-' else k,d) for k,d in v],.85,leg=.97,rel=.05); s.mel('st',I.vln,128,up(v),.8,rel=.15); pads(s,'ch',I.choir,SG,57,74,4,.8,128,.3)
    crs(s,(0,32,64,96,112,128),1.); return s.render(o,-14.8)

def limit(o):   # 締め切り 五分前：四つ打ちの 電子の 曲。タイプの 音・時計・うねる低音。ピアノの 和音が せかす
    s=Song('limit',186,56); H=[]
    buses(s,'a',dict(kd=dict(g=.95),hh=dict(g=.45,p=.1),cp=dict(g=.55,rv='plate',rg=.2),ty=dict(g=.55,rv='room',rg=.15,p=.35),tk=dict(g=.5,p=-.35,rv='room',rg=.2),ac=dict(g=.62,rv='room',rg=.08,dl=.75,dg=.18),pd=dict(g=.4,rv='hall',rg=.3,w=1.3)))
    buses(s,'b',dict(pn=dict(g=.9,rv='plate',rg=.25,w=1),sq=dict(g=.42,rv='plate',rg=.3,dl=.75,dg=.35,p=-.15),ld=dict(g=.62,rv='plate',rg=.25,dl=.75,dg=.25),st=dict(g=.6,rv='hall',rg=.3,w=1),bl=dict(g=.4,rv='hall',rg=.4),cr=dict(g=.4,rv='hall',rg=.2)))
    P=bars('Bm Bm G G Em Em F#7 F#7'); Q=bars('G A Bm Bm Em F#7 Bm Bm'); ch=P+P+Q+Q+P+Q+Q
    for i in range(56):
        if 32<=i<40:   # せまる 時計だけ
            if i>=38: hit(s,'cp',d_clap,'x x|x x|x x x x|x x x x',i*4,1,.6)
            continue
        hit(s,'kd',KICK(50,200,11,.9),'x|x|x|x',i*4); H+=[i*4+j for j in range(4)]
        hit(s,'hh',lambda:d_hat(op=1),'0 x|0 x|0 x|0 x',i*4,1,.8)
        if i>=8: hit(s,'cp',d_clap,'0|x|0|x',i*4,1,.9)
    hit(s,'ty',WOOD,'x 0 x x|0 x 0 x|x x 0 x|0 x x 0',0,56,.7); hit(s,'ty',ONE('Percussion/Triangle3-HitM_v1_rr1_Sum.wav' if os.path.exists(f'{VS}/Percussion/Triangle3-HitM_v1_rr1_Sum.wav') else 'Percussion/temp/Triangle3-HitM_v1_rr1_Sum.wav',1.,1.3,.5),'|'.join(['0']*31+['x']),0,7,.8); hit(s,'tk',lambda:d_tick(f=1700),'x|o|x|o',0,56,1.)
    seq=[0,0,12,0,0,3,0,12,0,0,7,0,10,0,12,7]
    for i,c in enumerate(ch):
        b=low(c,1); b=b+12 if b<33 else b; f=.35+.6*(.5-.5*np.cos(i/16*2*np.pi)); ps=chord(c)[2]; r=chord(c)[1]
        for j,q in enumerate(seq):
            z=b+(q if q in(0,12) else (ps[1]-r)%12 if q==3 else (ps[2]-r)%12 if q==7 else 12); s.n('ac',I.acid,i*4+j*.25,z,.22,(f if i<32 or i>=40 else .25+.09*(i-32))*(1.15 if j%4==0 else .95),.03,hum=0)
    pads(s,'pd',I.pad,ch,54,71,4,.5,0,.3)
    chg(s,'pn',I.pno,P,'x|0 x|_ x|0 x',59,75,4,.75,32,.4); chg(s,'pn',I.pno,Q+Q,'x|0 x|_ x|0 x',59,75,4,.85,64,.4); chg(s,'pn',I.pno,Q+Q,'x|0 x|_ x|0 x',59,75,4,.9,160,.4)
    a=G('B4','min','3 5|8 _|7 5|6 _|4 6|5 3|2 _|0|3 5|8 _|7 5|6 _|8 9|10 _|9 8|7 _|4 6|8 _|11 _|10 8|6 8|4 _|_|0|5 7#|9 _|11 _|9 7#|12 _|11 9|7# _|5 _'); s.mel('sq',I.sq,0,a,.8,leg=.7); s.mel('sq',I.sq,32,up(a),.7,leg=.7)
    l=G('B4','min','10|_ 8|_ 6|8 _|9|_ 7|_ 4|9 _|8|_ 10|_ 12|_|11 _|10 9|8 _|5 _|6|_ 8|_ 11|10 _|9|_ 7#|_ 9|11 _|12|_|_|0|0 5|8 9|10 _|0'); l2=l
    for b in(64,96): s.mel('ld',I.lead,b,l,.9,leg=.95); s.mel('st',I.vln,b,up(l) if b==96 else l,.7,rel=.12)
    for b in(160,192): s.mel('ld',I.lead,b,l,.95,leg=.95); s.mel('ld',I.lead,b,up(l),.6,leg=.95); s.mel('st',I.vln,b,up(l),.8,rel=.12)
    s.mel('pn',I.pno,128,G('B5','min','3|5|8|_|7|5|6|_|4|6|5|3|2|_|_|_|3|5|8|_|7|5|6|_|9|_|7#|_|5|_|0|0'),.8,ring=True); s.mel('bl',I.glass,128,G('B5','min','3|5|8|_|7|5|6|_|4|6|5|3|2|_|_|_'),.6)
    crs(s,(0,64,96,160,192)); sws(s,(60,152),8)
    for k in('pd','ac'): s.B[k]['fx']=lambda x:s.side(x,H,.2,.65)
    mix(s,1.15); return s.render(o,-14.8)
NEW='mid boss1 boss2 hidden battle2 stamp black1 black2 limit'.split()
if __name__=='__main__':
    o=sys.argv[1]; J={}
    for k in sys.argv[2:] or NEW: J[k]=globals()[k](o); DRY or json.dump(J[k],open(f'{o}/{k}.json','w'))
