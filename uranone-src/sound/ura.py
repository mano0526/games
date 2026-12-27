# 裏ボスの 5曲（2026-12-27 ユーザー「緩急・リズム・曲調を もっと。裏ボスは 特に 凝って」）
# 決まり：①口ずさめる 短い 合言葉（1つの 曲に 1つ）②静か→ためる→爆発→べつの 曲の ような 場面→息を のむ 静けさ→調が 上がって 帰ってくる ③太鼓の 型を 場面ごとに 変える
# 1拍の 長さは ずっと 同じ（攻撃が 拍で 動く）。遅く 聞かせたい 所は 半分の きざみに する
from ikusa2 import *
from songs5 import E5
def Q(key,mode,q,n,sh=0):   # 長さを 数えて まちがいを 止める
    L=round(sum(d for _,d in cells(q)),4); assert L==n,(L,n,q[:40]); return G(key,mode,q,sh)
def yure(s,P):   # 小節ごとの 大きさの 流れ：[(小節, 倍率)…]。間は なめらかに
    xs=np.array([a*s.bpb*s.sp*SR for a,_ in P]); ys=np.array([b for _,b in P])
    for k in s.B:
        f0_=s.B[k]['fx']; s.B[k]['fx']=(lambda x,f=f0_:(f(x) if f else x)*np.interp(np.arange(len(x)),xs,ys)[:,None])
def nuke(s,L,dep=.5,d=.11,up_=1.25):   # 太鼓が ぬけて 聞こえる：太鼓の 瞬間だけ のびる 音を ひっこめる（まぜる 前に。盛り上がる 所で 太鼓が うもれていた）
    H=[]; p0=s.put
    def put(k,x,sec,g=1.):
        if k in('kd','sn') and g>.45: H.append(sec)
        p0(k,x,sec,g)
    s.put=put
    for k in('kd','sn'): s.B[k]['g']*=up_
    def f(x):
        g=np.ones(len(x)); n=int(d*SR); c=1-dep*(1-np.linspace(0,1,n))**1.3
        for h in H:
            i=max(0,int(h*SR)); q=min(n,len(g)-i)
            if q>0: g[i:i+q]=np.minimum(g[i:i+q],c[:q])
        return x*g[:,None]
    for k in L: s.B[k]['fx']=f
def tr(ch,n):   # 和音を 上げる
    r=[]
    for c in ch: r.append('~'.join('/'.join((lambda g:NN[(NM[g[1]]+n)%12]+g[2])(re.match(r'([A-G][#b]?)(.*)$',p)) for p in q.split('/')) for q in c.split('~')))
    return r
NN='C C# D Eb E F F# G Ab A Bb B'.split(); T8=[0]
def roll(s,k,b,n=4,v=.8):   # たたみかけ：だんだん 細かく 強く
    for i,q in enumerate(['x|x|x|x','x x|x x|x x|x x','x x x x|x x x x|x x x x|x x x x','x x x x|x x x x|x x x x x x x x|x x x x x x x x'][-n:]): hit(s,k,SNr,q,b+i*4,1,v*(.55+.45*(i+1)/n))
def dan(s,L,ins_,k,v=1.,d=.4):   # 全員で「ダン！」：[(拍, 和音)…]
    for b,c in L:
        for z in voi(c,50,76,5): s.n(k,ins_,b,z,d,v,.08)
BR=[['x 0 0 0|0 0 0 0|0 0 x 0|0 0 0 0','0|X 0 0 g|0 g 0 0|X 0 0 g'],['x 0 x 0|0 0 0 0|0 0 x 0|0 0 0 0','0|X 0 0 g|0 g 0 x|0 0 X g'],['x 0 0 0|0 0 0 0|0 0 x x|0 0 0 0','0|X 0 0 g|0 g 0 0|0 0 X 0'],['0 0 x 0|0 0 0 0|0 0 x 0|0 x 0 0','0 0 0 X|0 0 g 0|0 X 0 0|X 0 x x']]
def ware(s,a,n,k='kd',q='sn'):   # 割れた 太鼓
    for i in range(n): hit(s,k,KICK(52,170,12,.75),BR[i%4][0],(a+i)*4); hit(s,q,SN,BR[i%4][1],(a+i)*4)
def yotsu(s,a,n,k='kd',q='sn'):
    for i in range(n): hit(s,k,KICK(50,200,11,.9),'x|x|x|x',(a+i)*4); hit(s,q,d_clap,'0|x|0|x',(a+i)*4)
def han(s,a,n,k='kd',q='sn'):   # 半分の きざみ（重い）
    for i in range(n): hit(s,k,KICK(42,170,7,.95),['X|0|0|0 x','X|0 x|0|0'][i%2],(a+i)*4,1,1.1); hit(s,q,SN,'0|0|X|0',(a+i)*4,1,1.25); hit(s,q,d_clap,'0|0|x|0',(a+i)*4,1,1.1)

def hidden(o):   # 忘れもの番『かえさない』：がらくたの 遊園地。オルゴールが まわりだし、割れた 太鼓で 走る。まん中は 重い 行進
    s=Song('hidden',174,64); buses(s,'a',dict(kd=dict(g=.95),sn=dict(g=.8,rv='room',rg=.16),hh=dict(g=.42,rv='room',rg=.1,p=.2),bs=dict(g=.8),ac=dict(g=.62,rv='room',rg=.15,p=-.3,w=1),gt=dict(g=.62,rv='room',rg=.12,w=1.2),pd=dict(g=.5,rv='big',rg=.4,w=1.2),tk=dict(g=.5,rv='room',rg=.25,p=.35)))
    buses(s,'b',dict(mb=dict(g=.9,rv='hall',rg=.45,dl=.75,dg=.2,p=.15),pn=dict(g=.95,rv='room',rg=.2,p=-.1),cv=dict(g=.6,rv='room',rg=.15,p=.3),st=dict(g=.85,rv='hall',rg=.32,w=1),br=dict(g=.8,rv='hall',rg=.25,p=.1),ch=dict(g=.7,rv='big',rg=.4,w=1.2),cr=dict(g=.42,rv='hall',rg=.25)))
    nuke(s,('st','br','ch','pd','gt','pn'))
    A=bars('Am Am F E7 Am Am Dm~E7 Am'); B=bars('FM7 G Am Am FM7 G C E7'); C=bars('Am Am Bb Bb F F E7 E7'); A2,B2=tr(A,2),tr(B,2)
    a='5 5|0 8|_ 7#|8 5|10 _|9 8|_ 5|0|6 6|0 8|_ 7|8 6|7# _|9 7#|5 _|0 4#|5 5|0 8|_ 7#|8 5|10 _|12 10|_ 8|0|11 _|10 9|7# 9|_ 11|8 5|3 5|8 _|0'
    b='10|_ 8|_ 10|12|11|_ 9|_ 7|9|8|_|_ 5|8 9|10|_|9 8|7 8|6|_ 8|_ 10|13|12|_ 11|_ 9|11|10|_|_ 12|_|11|9|7#|_'
    an='0|0|0|0|0|0|5 5|8 0|0|0|0|0|0|0|7# 7#|11 0|0|0|0|0|0|0|5 5|10 0|0|0|0|0|0|0|8 7#|8 0'
    # しずかな はじまり：時計と オルゴール → 低い弦が しのびこむ
    hit(s,'tk',lambda:d_tick(f=1500),'x|o|x|o',0,8,1.); s.mel('mb',I.mbox,0,Q('A5','min',a,32),.85,ring=True); s.mel('mb',Det(I.mbox,30),16.5,Q('A5','min',a,32)[len(Q('A5','min',a,32))//2:],.45,ring=True)
    chg(s,'ac',I.acc,A[4:],'0|x|0|x',57,71,3,.45,16,.35); bs(s,'bs',I.cbp,A[4:],'0|0|2|0',1,.85,16,.8); hit(s,'sn',SNr,'0|0|0|0|0|0|0|0|x|x|x x|x x|x x x x|x x x x|x x x x|0',16,1,.8)
    # A：走る
    for q,ch,k,n in((8,A,'A4',2),(48,A2,'B4',1)):
        ware(s,q,8*n); hit(s,'hh',lambda:d_ride(),'x o|x o|x o|x o',q*4,8*n,.8); bs(s,'bs',I.slap,ch*n,'0 0|7 0|0 7|- 2',1,.95,q*4,.42); chg(s,'ac',I.acc,ch*n,'0 x|0 x|0 x|0 x',57,72,3,.6,q*4,.3)
        for r in range(n): s.mel('pn',I.upr,q*4+r*32,Q(k,'min',a,32),.95,leg=.75,rel=.07); s.mel('pn',I.upr,q*4+r*32,up(Q(k,'min',a,32)),.75,leg=.75,rel=.07)
        s.mel('cv',I.clav,q*4+(32 if n>1 else 0),Q(k,'min',a,32),.9,leg=.6); s.mel('br',I.tbs,q*4+(32 if n>1 else 0),Q(k,'min',an,32,-12),1.,leg=.7,rel=.06); s.mel('br',I.tps,q*4+(32 if n>1 else 0),Q(k,'min',an,32),.95,leg=.7,rel=.06)
    # B：ひらける 空
    for q,ch,k in((24,B,'A4'),(56,B2,'B4')):
        n=8 if q<40 else 7; ware(s,q,n); hit(s,'hh',lambda:d_hat(op=1),'0 x|0 x|0 x|0 x',q*4,n,.8); bs(s,'bs',I.bass,ch[:n],'0|0 7|0|7 2',1,.95,q*4,.8); chg(s,'ac',I.ep,ch[:n],'x|0 x|_ x|0',57,74,4,.7,q*4,.6); pads(s,'pd',I.pad,ch[:n],55,72,4,.6,q*4,.3)
        z=Q(k,'min',b,32); z=z if n==8 else [e for i,e in enumerate(z) if sum(d for _,d in z[:i])<28]; s.mel('st',I.vln,q*4,up(z),.95,rel=.16); s.mel('st',I.vla,q*4,z,.9,rel=.16); s.mel('br',I.hn,q*4,z,.7,rel=.12); s.mel('mb',I.gl,q*4,up(z),.45,ring=True)
    # 重い 行進：半分の きざみ。合言葉が 低く わらう
    han(s,32,8); 
    for r in range(4):
        d_=[0,1,-4,-5][r]
        for t_,z,l in((0,45,1.5),(1.5,45,.5),(2,46,1),(3,45,.5),(3.5,45,.5),(4,48,1.5),(5.5,47,.5),(6,46,1),(7,44,1)): s.n('gt',I.gt,128+r*8+t_,z+d_-(12 if z+d_>50 else 0),l*.9,.95,.04); s.n('bs',I.reese,128+r*8+t_,z+d_-12,l*.9,.8,.04)
    s.mel('ch',I.choir,128,Q('A3','min','8|_|_|_|10|_|8|_|9b|_|_|_|11b|_|9b|_|6|_|8|_|7#|_|6|_|5|_|_|_|7|_|9|11',32),1.,rel=.3); s.mel('cv',I.clav,128,[e for e in Q('A4','min','0|0|5 5|0 8|_|0|0|0|0|0|6 6|0 9b|_|0|0|0|0|0|8 8|0 10|_|0|0|0|0|0|5 5|0 7|0|0|0|0',32)],.9)
    # 息を のむ：こわれた オルゴールと 心臓の 音 → たたみかけ
    s.mel('mb',I.mbox,160,Q('A5','min','3|5|8|_|7|5|6|_|4|6|5|3|2|_|_|_',16),.8,ring=True); s.mel('mb',Det(I.mbox,45),160.5,Q('A4','min','3|5|8|_|7|5|6|_|4|6|5|3|2|_|_|_',16),.5,ring=True); hit(s,'kd',KICK(44,80,9,.1),'x x|0|0|0',160,4,.8); pads(s,'pd',I.dpad,['Am','F','Dm','E7'],45,60,3,.6,160,.8)
    roll(s,'sn',176); bs(s,'bs',I.bass,['A','Bb','C','C#'],'0 0|0 0|0 0|0 0',1,.85,176,.3); s.mel('st',I.vlnt,176,[(69,4),(70,4),(72,4),(73,4)],.9,rel=.1); s.mel('br',I.tb,176,[(57,4),(58,4),(60,4),(61,4)],.8,rel=.1)
    dan(s,[(252,'C#m'),(252.75,'F#7')],I.tps,'br',1.,.35); s.mel('mb',I.mbox,253.5,[(88,.5),(85,1),(76,1)],.8,ring=True)   # ダン ダン。…カラン
    crs(s,(32,64,96,128,192,224),1.); sws(s,(28,92,188)); yure(s,[(0,.62),(4,.62),(7.9,.85),(8,1.),(31.9,1.),(32,1.08),(39.9,1.05),(40,.62),(44,.6),(47.9,1.05),(48,.98),(56,.95),(64,.95)]); return s.render(o,-15)

def limit(o):   # シメキリ『あと 五分』：四つ打ちの 電子の 曲。止まる・走る・8小節ごとに 半音ずつ 上がって せまる
    s=Song('limit',186,64); H=[]; buses(s,'a',dict(kd=dict(g=.98),sn=dict(g=.72,rv='plate',rg=.18),hh=dict(g=.45,p=.15),ty=dict(g=.6,rv='room',rg=.15,p=.35),tk=dict(g=.55,p=-.35,rv='room',rg=.2),ac=dict(g=.6,rv='room',rg=.08,dl=.75,dg=.18),sb=dict(g=.85),pd=dict(g=.42,rv='hall',rg=.3,w=1.3)))
    buses(s,'b',dict(pn=dict(g=.92,rv='plate',rg=.22,w=1),sq=dict(g=.5,rv='plate',rg=.25,dl=.75,dg=.3,p=-.2),ld=dict(g=.66,rv='plate',rg=.22,dl=.75,dg=.22),st=dict(g=.72,rv='hall',rg=.3,w=1),bl=dict(g=.55,rv='hall',rg=.4),cr=dict(g=.42,rv='hall',rg=.2)))
    nuke(s,('st','pn','sq','ld'),.35)
    P=bars('Bm Bm G A Bm Bm Em F#7'); V=bars('G A Bm D G A F#7 F#7'); R_=bars('GM7 F#m7 Em7 D GM7 F#m7 Em7 F#7')
    BELL=ONE('Percussion/Triangle3-HitM_v1_rr1_Sum.wav' if os.path.exists(f'{VS}/Percussion/Triangle3-HitM_v1_rr1_Sum.wav') else 'Percussion/temp/Triangle3-HitM_v1_rr1_Sum.wav',1.,1.3,.6); TY=['x 0 x x|0 x 0 x|x x 0 x|0 x x 0','x x x 0|x 0 x x|0 x x x|x x 0 0']
    seq=[0,0,12,0,0,3,0,12,0,0,7,0,10,0,12,7]
    def acid(a,ch,v0,v1):
        for i,c in enumerate(ch):
            B_=low(c,1); B_=B_+12 if B_<33 else B_; r,_,ps=chord(c)[1],0,chord(c)[2]; v=v0+(v1-v0)*i/max(1,len(ch)-1)
            for j,q in enumerate(seq): s.n('ac',I.acid,(a+i)*4+j*.25,B_+(q if q in(0,12) else (ps[1]-r)%12 if q==3 else (ps[2]-r)%12 if q==7 else 10),.22,v*(1.15 if j%4==0 else .92),.03,hum=0)
    h='8 _|8 7|_ 8|10 _|9 8|7 _|5 _|0|6 _|6 5|_ 6|8 _|7 _|9 7|_ 5|0|8 _|8 7|_ 8|10 _|12 _|10 8|_ 5|0|11 _|10 8|_ 6|8 _|7# _|9 7#|_ 11|0'
    v_='10|_ 9|_ 8|6|7|_ 9|_ 11|9|8|_|_ 5|8|12|_ 10|_ 8|5|10|_ 9|_ 8|13|11|_ 9|_ 7|11|7#|_|_ 9|11|_|_|0|0'
    # 0-16：時計 → タイプの 手が 増える → ぴたり「チン」
    hit(s,'tk',lambda:d_tick(f=1700),'x|o|x|o',0,15,1.1); hit(s,'ty',WOOD,TY[0],16,11,.7); acid(0,P+P[:7],.12,.85); s.mel('sq',I.sq,0,Q('B4','min','3 5|8 _|7 5|6 _|4 6|5 3|2 _|0|3 5|8 _|7 5|6 _|8 9|7# _|5 _|0',16),.55,leg=.6)
    for i in range(8,15): hit(s,'kd',KICK(50,200,11,.9),'x|x|x|x',i*4); H+=[i*4+j for j in range(4)]
    roll(s,'sn',44); hit(s,'sn',SNr,'x x x x|x x x x',58,1,.9); s.mel('sq',I.sq,32,Q('B4','min','3 5|8 _|7 5|6 _|4 6|5 3|2 _|0|3 5|8 _|7 5|6 _|8 9|10 _|9 8|7 _|3 5|8 _|7 5|6 _|8 9|11 _|13 _|_',24),.8,leg=.7); hit(s,'ty',BELL,'x',61,1,1.2)
    # 16-32：合言葉
    def drop(a,ch,k,n,v,hi_=0):
        yotsu(s,a,n); H.extend((a+i)*4+j for i in range(n) for j in range(4)); hit(s,'hh',lambda:d_hat(op=1),'0 x|0 x|0 x|0 x',a*4,n,.85); hit(s,'ty',WOOD,TY[1],a*4,n,.7); acid(a,ch,v,v+.12); chg(s,'pn',I.pno,ch,'x|0 x|_ x|0 x',59,76,4,.85,a*4,.4); pads(s,'pd',I.pad,ch,54,71,4,.5,a*4,.3)
        z=Q(k,'min',h,32); s.mel('ld',I.lead,a*4,z,.95,leg=.8); s.mel('sq',I.sq,a*4,up(z),.8,leg=.7); hi_ and s.mel('st',I.vlns,a*4,up(z),.95,leg=.7,rel=.08); hi_>1 and s.mel('pn',I.pno,a*4,up(z),.85,leg=.8)
    drop(16,P,'B4',8,.7); 
    yotsu(s,24,8); H+=[(24+i)*4+j for i in range(8) for j in range(4)]; hit(s,'hh',lambda:d_hat(),'x x x x|x x x x|x x x x|x x x x',96,8,.55); acid(24,V,.8,.95); chg(s,'pn',I.pno,V,'x|0 x|_ x|0 x',59,76,4,.85,96,.4); s.mel('st',I.vln,96,up(Q('B4','min',v_,32)),.9,rel=.14); s.mel('ld',I.lead,96,Q('B4','min',v_,32),.9,leg=.95); hit(s,'sn',SNr,'x x x x|x x x x|x x x x|x x x x',124,1,.8)
    # 32-40：ねむい 夜明け。半分の きざみと 深い 低音、ひとりごとの ピアノ
    for i,c in enumerate(R_): b0=low(c,1); hit(s,'kd',KICK(44,150,6,.8),['X|0 x|0|0','X|0|0 x|0'][i%2],128+i*4); hit(s,'sn',d_clap,'0|0|x|0',128+i*4,1,.9); s.n('sb',I.sub,128+i*4,b0 if b0>=30 else b0+12,2.6,.95,.2); hit(s,'hh',lambda:d_hat(),['x x|x x|x x|x x x','x x|x x x x|x x|x x x x x x'][i%2],128+i*4,1,.6)
    pads(s,'pd',I.ep,R_,54,70,4,.7,128,.5); s.mel('pn',I.pno,128,Q('B4','min','0|5 8|_ 10|_ 9|8|_ 7|5|_|0|6 8|_ 10|_ 12|10|_|_|0|0|5 8|_ 10|_ 13|12|_ 10|9|_|8 _|_ 7|6|_ 8|7#|_|_|_',32),.85,leg=.98,rel=.3)
    # 40-48：時計だけ。だれも 書いて いない → せきたてる
    hit(s,'tk',lambda:d_tick(f=1700),'x|o|x|o',160,4,1.3); s.mel('bl',I.glass,160,Q('B5','min','3|5|8|_|7|5|6|_|4|6|5|3|2|_|_|_',16),.8); hit(s,'tk',lambda:d_tick(f=1700),'x x|x x|x x|x x',176,2,1.3); hit(s,'tk',lambda:d_tick(f=1900),'x x x x|x x x x|x x x x|x x x x',184,1,1.3)
    acid(44,['F#7']*3,.15,.95); roll(s,'sn',176,3); s.mel('st',I.vlnt,176,[(66,4),(70,4),(76,4)],.95,rel=.08); hit(s,'ty',BELL,'x',189,1,1.3)   # 47小節目：ぴたり、チン
    drop(48,tr(P,1),'C5',8,.85,1); drop(56,tr(P[:7],2),'C#5',7,.95,2); dan(s,[(252,'G#7'),(252.5,'G#7'),(253,'G#7')],I.pno,'pn',1.,.25); hit(s,'ty',BELL,'0|0|0 x|0',252,1,1.4)
    # さいごの 小節は 音を けずる
    crs(s,(32,64,96,128,192,224),.9); sws(s,(28,92,188),4)
    for k in('pd','ac'): s.B[k]['fx']=lambda x:s.side(x,H,.2,.65)
    f_=s.B['ld']; 
    for k in('ld','sq','st','pn'): g_=s.B[k]['fx']; s.B[k]['fx']=(lambda x,g_=g_:gate(s,[(253.6,256)])(g_(x) if g_ else x))
    mix(s,1.35); yure(s,[(0,1.7),(7,1.7),(8,1.),(15,1.),(16,1.),(31.9,1.),(32,.85),(39.9,.85),(40,1.7),(43.9,1.5),(44,1.),(47,1.),(48,1.),(56,1.06),(64,1.06)]); return s.render(o,-14.8)

def maigo(o):   # 迷子の お知らせ『ぴんぽんぱんぽん』：明るい 園内放送が、とつぜん 切れて 暗い 館内に かわる。さいごは ふたつが 重なる
    s=Song('maigo',182,64); buses(s,'a',dict(kd=dict(g=.95),sn=dict(g=.8,rv='room',rg=.15),hh=dict(g=.42,p=.2),bs=dict(g=.82),pd=dict(g=.5,rv='hall',rg=.3,w=1.1),ar=dict(g=.45,rv='plate',rg=.2,p=.3,w=1),gt=dict(g=.66,rv='room',rg=.12,w=1.2)))
    buses(s,'b',dict(gl=dict(g=.7,rv='hall',rg=.35,p=-.2),sq=dict(g=.55,rv='plate',rg=.22,dl=.75,dg=.18),st=dict(g=.75,rv='hall',rg=.28,w=1),fl=dict(g=.7,rv='room',rg=.25,p=.25),mb=dict(g=.9,rv='hall',rg=.5),ch=dict(g=.75,rv='big',rg=.4,w=1.2),cr=dict(g=.4,rv='hall',rg=.2)))
    nuke(s,('st','sq','ch','pd','gt','gl'))
    A=bars('A F#m D E A F#m D~E A'); B=bars('D E C#m F#m Bm E A A'); K_=bars('Am F Dm E7'); 
    a='5 5|0 6|5 3|0 1|3 3|0 5|3 1|0|6 6|0 8|6 4|0 6|7 7|0 9|7 5|0|5 5|0 6|5 3|0 5|8 8|0 10|8 6|0|6 8|_ 4|7 9|_ 5|8|3 5|8|0'
    b='8|_ 6|4 6|8|9|_ 7|5 7|9|10|_ 9|7 5|_|8|_ 6|3 _|0|6|_ 8|11|9|7|_ 9|12|11|10 _|_ 9|8|_|_|0|5 6|7 _'
    Pp='3|1|-3|1'
    def pop(q,ch,n,mel,k='A4',t=0):   # はねる 明るい 放送
        yotsu(s,q,n); hit(s,'hh',lambda:d_hat(),'x x x x|x x x x|x x x x|x x x x',q*4,n,.5); hit(s,'hh',TMB,'0 x|0 x|0 x|0 x',q*4,n,.8); bs(s,'bs',I.slap,ch,'0 0|7 0|2 0|7 0',1,.95,q*4,.36); chg(s,'pd',I.ep,ch,'0 x|0 x|0 x|0 x',60,76,4,.75,q*4,.3); arp(s,'ar',I.sq,ch,[0,1,2,3,2,1,2,1],69,86,4,.5,.25,.16,q*4)
        z=Q(k,'maj',mel,32); s.mel('sq',I.sq,q*4,z,.95,leg=.7); s.mel('gl',I.gl,q*4,up(z),.8,ring=True); s.mel('st',I.vlnp if t==0 else I.vlns,q*4,up(z),.95,leg=.6,rel=.06); t>1 and s.mel('fl',I.pic,q*4,up(z),.8,leg=.6)
    def yami(q,n,k=0):   # 切れた：重い 半分の きざみ・ひずんだ 低音・合唱・ずれた チャイム
        han(s,q,n)
        for i in range(n):
            c=tr(K_,k)[i%4]; z=low(c,1); z=z-12 if z>40 else z
            for t_,d_,l in((0,0,1.5),(1.5,0,.5),(2.5,1,.5),(3,0,1)): s.n('gt',I.gt,(q+i)*4+t_,z+12+d_,l*.9,.95,.04); s.n('bs',I.reese,(q+i)*4+t_,z+d_,l*.9,.85,.04)
        for i in range(0,n,4): s.mel('ch',I.choir,(q+i)*4,Q('A3','min','8|_|_|7|6|_|_|8|6|_|_|8|7#|_|9|11',16,k),1.,rel=.3); s.mel('gl',Det(I.gl,-60),(q+i)*4+2,Q('A5','maj',Pp+'|0|0|0|0',8,k),.8,ring=True)
    s.mel('gl',I.gl,0,Q('A5','maj',Pp+'|_|0|0|0',8),1.,ring=True); s.mel('gl',I.gl,8,Q('A5','maj','1|3|5|8|_|0|0|0',8),1.,ring=True); pads(s,'pd',I.pad,['A','A','E','E'],57,73,4,.5,0,.6); hit(s,'sn',d_clap,'x|x|x x|x',12,1,1.)
    pop(4,A,8,a); yami(12,4); pop(16,B,8,b,t=1); yami(24,4); pop(28,A,8,a,t=2)
    # だれも いない 館内
    X=bars('Am F Am F Dm Dm E7 E7'); hit(s,'hh',lambda:d_tick(f=900),'x|0|0|0',144,8,.8); q_='3|5|8|_|7|5|6|_|3|5|8|_|7|5|6|_|4|6|5|3|2|_|_|_|4|6|5|7#|9|_|_|_'
    s.mel('mb',I.mbox,144,Q('A5','min',q_,32),.95,ring=True); s.mel('mb',Det(I.mbox,38),144.5,Q('A4','min',q_,32),.65,ring=True); pads(s,'pd',I.dpad,X,45,62,4,.9,144,.6); s.mel('fl',I.fl,160,Q('A4','min','0|0|5|8|7|_|_|5|6|_|_|4|5|_|_|_',16),.7,rel=.3)
    s.mel('gl',Det(I.gl,-45),176,Q('A5','maj',Pp,4),1.,ring=True); s.mel('gl',Det(I.gl,-20),180,Q('A5','maj',Pp,4),1.,ring=True); s.mel('gl',I.gl,184,Q('A5','maj','3 3|1 1|-3 -3|1 1',4),1.,ring=True); s.mel('gl',I.gl,188,Q('A5','maj','3 1 -3 1|3 1 -3 1|3 1 -3 1|0',4),1.,ring=True); roll(s,'sn',176); s.mel('st',I.vlnt,176,[(64,4),(68,4),(71,4),(74,3),('-',1)],.95,rel=.05)
    # 重なる：暗い 土台に、明るい 節が 短調で のる
    yami(48,8); s.mel('sq',I.sq,192,Q('A4','min',a,32),1.,leg=.7); s.mel('st',I.vlns,192,up(Q('A4','min',a,32)),1.,leg=.65,rel=.06); s.mel('gl',I.gl,192,up(Q('A4','min',a,32)),.8,ring=True); hit(s,'hh',lambda:d_hat(),'x x|x x|x x|x x',192,8,.8)
    pop(56,tr(B[:7],3)+tr(B[7:],3),7,b,'C5',2); s.mel('st',I.tp,224,Q('C5','maj',b,32),.75,rel=.1)
    s.mel('gl',I.gl,252,Q('C6','maj','3|1|-3|1',4),1.,ring=True)
    crs(s,(16,64,112,192,224),1.); [s.put('cr',GONG(),s.t(b),.5) for b in(48,96)]; sws(s,(188,),4)
    yure(s,[(0,1.2),(3.9,1.1),(4,.92),(11.9,.92),(12,1.12),(15.9,1.12),(16,.95),(23.9,.95),(24,1.12),(27.9,1.12),(28,1.),(35.9,1.),(36,.6),(44,.62),(47.9,1.),(48,1.),(56,.88),(64,.88)]); return s.render(o,-14.8)

def jusan(o):   # 十三時『ない はずの 時間』：1小節 13拍。かぞえる 時計 → 13拍の 機械 → 教会 → 走る ピアノ → 全員で 同じ 節を 打つ
    s=Song('jusan',188,24,13); buses(s,'a',dict(kd=dict(g=1.),sn=dict(g=.9,rv='room',rg=.2),cy=dict(g=.45,rv='room',rg=.12,w=1),gt=dict(g=.8,rv='room',rg=.1,w=1.2),bs=dict(g=.8),tk=dict(g=.65,rv='room',rg=.25,p=.3),pd=dict(g=.6,rv='big',rg=.4,w=1.2)))
    buses(s,'b',dict(og=dict(g=.8,rv='hall',rg=.3,w=1),gs=dict(g=.78,rv='plate',rg=.22,dl=.75,dg=.2),pn=dict(g=.95,rv='room',rg=.2),ch=dict(g=.75,rv='big',rg=.4,w=1.2),bl=dict(g=.85,rv='big',rg=.5),br=dict(g=.8,rv='hall',rg=.25),cr=dict(g=.45,rv='hall',rg=.25)))
    nuke(s,('og','gs','ch','br','gt','pd'),.6,.13,1.35)
    RF='0 _ 0m 0m|0m 0m 3 _|0m 0m 5 _|3 _ 0 _|0 _ 0m 0m|0m 0m 3 _|0m 0m 6 _|5 _ 3 _|0 _ 0m 0m|7 _ 0m 0m|8 _ 0m 0m|7 _ 5 _|3 _ 2 _'
    def riff(a,L,v=.9,mu=0):
        for i,h_ in enumerate(L):
            b=0
            for x,d in cells(RF): z=36+int(x.strip('m'))+h_; s.n('gt',I.gm if x.endswith('m') or mu else I.gt,(a+i)*13+b,z,d*.95,v,.03,hum=.002); s.n('bs',I.bass,(a+i)*13+b,z-12 if z-12>=27 else z,d*.9,v,.03,hum=.002); b+=d
    def dr(a,n,r=0): hit(s,'kd',KICK(52,190,12,.9),'x|0 x|0|0 x|x|0 x|0|0 x|x|0|x|0 x|x x',a*13,n); hit(s,'sn',SN,'0|X|0|X|0|X|0|X|0|X|0|X|X x',a*13,n); hit(s,'cy',(lambda:d_ride()) if r else (lambda:d_hat()),'|'.join(['x x']*13),a*13,n,.9)
    a='3|5|8|_|7|5|6|_|4|6|5|3|2|3|5|8|_|10|8|6|_|7#|9|11|9|7#|3|5|8|_|7|5|6|_|10|8|6|5|3|2|4|7#|_|9|7#|11|_|13|11|9|7#|5'; W=Q('C5','min',a,52)
    # 0-4：十三まで 数える。鐘が 1つ 多い
    for i in range(4): hit(s,'tk',lambda:d_tick(f=1300),'x|o|o|o|x|o|o|o|x|o|o|o|X',i*13,1,1.4); [s.n('bl',I.gl,i*13+j,m('C5')+(0 if j<12 else 1),2,.35+.05*i if j<12 else .95,1.,True) for j in((0,4,8,12) if i<2 else range(13))]
    s.mel('ch',I.choir,26,Q('C3','min','1|_|_|_|_|_|_|_|3|_|_|_|2|1|_|_|_|_|_|_|_|6|_|_|5|4',26),.7,rel=.4); riff(3,[0],.45,1)
    dr(4,8); riff(4,[0,0,-4,-5]*2); 
    s.mel('og',I.org,52+26,Q('C5','min','0|0|0|0|0|0|0|0|8|8|9b|8|7#|0|0|0|0|0|0|0|0|11|9|7#|5|2',26),.95,leg=.7,rel=.06)
    s.mel('og',I.org,104,W,.95,leg=.85,rel=.06); s.mel('gs',I.gs,104,dn(W),.95,leg=.97,rel=.05)
    # 12-16：教会。太鼓なし、大きな 息
    CH=['Cm','Ab','Fm','G7']; 
    for i,c in enumerate(CH):
        for z in voi(c,48,67,4): s.n('pd',I.org,(12+i)*13,z,12.6,.6,.4)
        s.n('bs',I.ped,(12+i)*13,low(c,1)+(12 if low(c,1)<30 else 0),12.6,.85,.4); hit(s,'kd',KICK(44,90,8,.1),'x|0|0|0|0|0|0|0|0|0|0|0|x',(12+i)*13,1,.8)
    s.mel('ch',I.choir,156,Q('C4','min','5|_|_|_|8|_|_|_|7|_|_|5|_|6|_|_|_|10|_|_|_|8|_|_|6|_|4|_|_|_|8|_|_|_|11|_|_|10|_|9|_|_|_|7#|_|_|_|5|_|7#|9|11',52),1.,rel=.4); s.mel('bl',I.mbox,182,Q('C6','min','3|5|8|_|7|5|6|_|4|6|5|3|2|4|6|8|_|7#|9|11|_|_|_|_|_|_',26),.8,ring=True)
    # 16-18：ひとりで 走る ピアノ（太鼓は ふち だけ） → たたみかけ
    r='1 3 5 8|7 5 3 5|1 3 5 8|10 8 7 5|1 4 6 8|7 6 4 6|1 4 6 8|9 8 6 4|-7# 2 4 5|7# 5 4 2|5 7# 9 11|9 7# 5 4|2 4 5 7#'; s.mel('pn',I.upr,208,Q('C5','min',r,13),.95,leg=.9,rel=.06); s.mel('pn',I.upr,221,Q('C5','min',r,13),1.,leg=.9,rel=.06); s.mel('pn',I.pno,208,[(36,4),(41,4),(43,5),(36,4),(41,4),(43,5)],.9,rel=.1); hit(s,'tk',RIM,'x|0|x x|0|x|0|x x|0|x|0|x|x|x x',208,2,1.); hit(s,'sn',SNr,'0|0|0|0|0|x|x|x|x x|x x|x x x x|x x x x|x x x x x x',221,1,.95)
    # 18-20：全員で 同じ 節（音の ない 拍が こわい）
    U_=[(0,0),(.5,3),(1.5,5),(2.5,6),(3,5),(4,0),(4.5,3),(5.5,5),(6.5,8),(7,7),(8,11),(9,8),(10,7),(11,3),(12,2),(12.5,-1)]
    for i in range(2):
        for b,z in U_:
            t_=(18+i)*13+b; s.n('gt',I.gt,t_,36+z,.45,1.,.03); s.n('bs',I.bass,t_,36+z,.45,.95,.03); s.n('br',I.tbs,t_,48+z,.4,1.,.05); s.n('br',I.tps,t_,60+z,.4,1.,.05); s.n('pn',I.pno,t_,72+z,.4,.9,.06); hit(s,'kd',KICK(52,190,12,.9),'x',t_); hit(s,'sn',SN,'x',t_,1,.8)
    # 20-24：2つ 上の 調で ぜんぶ
    dr(20,4,1); riff(20,[2,2,-2,-3]); X2=Q('C5','min',a,52,2); s.mel('og',I.org,260,X2,1.,leg=.85,rel=.06); s.mel('gs',I.gs,260,X2,1.,leg=.97,rel=.05); s.mel('ch',I.choir,260,X2,.9,rel=.15); s.mel('br',I.tp,260,X2,.7,rel=.1)
    crs(s,(52,104,156,234,260),1.); sws(s,(152,230),4); s.put('cr',GONG(),s.t(156),.5); yure(s,[(0,1.5),(2,1.6),(3,1.1),(4,.98),(12,.95),(12.01,.72),(16,.95),(18,1.05),(18.01,.98),(20,.84),(24,.84)]); return s.render(o,-14.8)

def encore(o):   # アンコール『もう いっかい』：手拍子で よび出す。五つの 章の 戦いを 早がわり → うその おわり → しずかな ピアノ → 客席ごと 帰ってくる
    s=Song('encore',194,80); H=[]; buses(s,'a',dict(kd=dict(g=.95),sn=dict(g=.8,rv='room',rg=.18),hh=dict(g=.45,rv='room',rg=.1,p=.2),cl=dict(g=.95,rv='hall',rg=.3,w=1.1),bs=dict(g=.8),pd=dict(g=.45,rv='hall',rg=.3,w=1.2),cp=dict(g=.62,rv='room',rg=.2,p=-.2,w=1),gt=dict(g=.5,rv='room',rg=.1,w=1.2)))
    buses(s,'b',dict(pn=dict(g=.95,rv='plate',rg=.22,p=.1),ld=dict(g=.55,rv='plate',rg=.2,dl=.75,dg=.2),st=dict(g=.85,rv='hall',rg=.3,w=1),br=dict(g=.85,rv='hall',rg=.28,p=-.1),mb=dict(g=.7,rv='hall',rg=.3,p=-.3),ch=dict(g=.8,rv='hall',rg=.35,w=1.2),fl=dict(g=.7,rv='room',rg=.25,p=.3),cr=dict(g=.45,rv='hall',rg=.2)))
    nuke(s,('st','br','ch','pd','ld','mb'))
    E_='x|x|x x|x'   # アン・コー・ルを・よぶ
    A=bars('F#m D E A Bm F#m G#m7b5 C#7'); B=bars('D E C#m F#m D E F#m F#m'); BM=lambda k,sh=0:[(z+sh if z!='-' else z,d) for z,d in dg(k,'min',E5)]
    b='10|_ 9|_ 8|6|7|_ 8|_ 9|11|12|_ 11|_ 9|7|8|_|_ 5|8|10|_ 9|_ 8|13|12|_ 11|_ 9|11|10|_|12|_|8|_|_|_'; bz=lambda k,sh=0:Q(k,'min',b,32,sh)
    hit(s,'cl',d_clap,E_,0,2,1.); hit(s,'cl',d_clap,E_,8,2,1.3); hit(s,'kd',BIG,'x|0|x|0',8,2,.8); s.mel('ch',I.choir,8,Q('F#4','min','1|1|3 1|0|1|1|5 7#|0',8),.9,rel=.08)
    # 第1章：走る 電子の 太鼓
    ware(s,4,8); hit(s,'hh',lambda:d_ride(),'x o|x o|x o|x o',16,8,.8); bs(s,'bs',I.reese,A,'0 0|- 0|0 -|0 2',1,.9,16,.42); chg(s,'cp',I.pno,A,'x|0 x|0|x',57,73,4,.75,16,.5); s.mel('ld',I.lead,16,BM('F#4'),.9,leg=.88); s.mel('st',I.vlns,16,BM('F#5'),.95,leg=.8,rel=.08)
    # 第2章：タイプの 四つ打ち
    yotsu(s,12,6); hit(s,'hh',WOOD,'x 0 x x|0 x 0 x|x x 0 x|0 x x 0',48,6,1.6); bs(s,'bs',I.acid,A[:6],'0 0 7 0|0 0 7 0|0 7 0 0|7 0 0 7',1,.7,48,.2); chg(s,'cp',I.ep,A[:6],'0 x|0 x|0 x|0 x',57,73,4,.8,48,.3); s.mel('pn',I.pno,48,[e for e in Q('F#5','min','3 5|8 _|7 5|6 _|4 6|5 3|2 _|0|3 5|8 _|7 5|6 _|8 9|10 _|9 8|7 _|6 8|11 _|10 8|6 _|5 8|10 _|8 5|3 _',24)],1.,leg=.75,rel=.07); s.mel('mb',I.gl,48,Q('F#5','min','3 5|8 _|7 5|6 _|4 6|5 3|2 _|0|3 5|8 _|7 5|6 _|8 9|10 _|9 8|7 _|6 8|11 _|10 8|6 _|5 8|10 _|8 5|3 _',24),.7,ring=True)
    # 第3章：あらしの 3連
    T3=['Bm','Bm','F#m','F#m','C#7','C#7']; hit(s,'kd',KB,'x|0|x|0',72,6,1.2); hit(s,'sn',SN,'0|X 0 g|0|X g g',72,6); hit(s,'hh',TMB,'x o o|x o o|x o o|x o o',72,6,1.); bs(s,'bs',I.cbs,T3,'0 0 0|2 2 2|0 0 0|7 2 0',1,1.,72,.3); chg(s,'cp',I.acc,T3,'0 x x|0 x x|0 x x|0 x x',57,72,3,.7,72,.25); s.mel('st',I.solp,72,Q('F#5','min','4 6 8|11 10 8|6 8 10|8 _ _|4 6 8|13 11 10|11 _ _|0|1 3 5|8 7# 8|10 8 5|8 _ _|5 8 10|12 10 8|10 _ _|0|2 4 5|7# 9 7#|5 7# 9|11 _ _|12 11 9|7# 9 11|9 _ _|0',24),1.,rel=.06); s.mel('fl',I.pic,72,Q('F#5','min','4 6 8|11 10 8|6 8 10|8 _ _|4 6 8|13 11 10|11 _ _|0|1 3 5|8 7# 8|10 8 5|8 _ _|5 8 10|12 10 8|10 _ _|0|2 4 5|7# 9 7#|5 7# 9|11 _ _|12 11 9|7# 9 11|9 _ _|0',24),.8,leg=.6)
    # 第4章：ラグタイム（長調に 化ける）
    R4=bars('A F#7 B7 E7 A F#7 B7~E7 A'); 
    for i,c in enumerate(R4):
        for h_ in(0,2):
            cc=hf(c,h_/4); s.n('bs',I.tu,96+i*4+h_,low(cc,1) if h_==0 else fif(cc,1),.6,.95,.08); [s.n('cp',I.upr,96+i*4+h_+1,z,.35,.8,.05) for z in voi(cc,57,71,3)]
        hit(s,'hh',COW if i%4==3 else WOOD,'0|x|0|x x',96+i*4,1,1.4); hit(s,'sn',SNr,'0|x|0 g|x',96+i*4,1,.8)
    rg=Q('A4','maj','0 1 3 5|_ 1 3 5|_ 6 5 3|5 _ 3 _|1# _ 3 5|_ 1# 3 5|_ 6 5 3|1# _ 3 _|2 _ 4# 6|_ 2 4# 6|_ 9 8 6|4# _ 2 _|7 _ 5 7|_ 9 7 5|4 _ 2 _|0|0 1 3 5|_ 1 3 5|_ 6 8 6|5 _ 3 _|1# _ 3 5|_ 6 5 3|1# _ 3 _|5 _ 8 _|9 _ 8 6|_ 4# 6 _|7 _ 9 _|11 _ 9 _|8 _ 5 3|1 _ 8 _|8|0',32); s.mel('pn',I.upr,96,rg,1.,leg=.85,rel=.07); s.mel('pn',I.upr,96,up(rg),.8,leg=.85,rel=.07); s.mel('fl',I.cls,112,up(rg)[len(rg)//2:],.8,leg=.7,rel=.06)
    # 第5章：客席の 大合唱
    yotsu(s,32,8); H+=[128+i for i in range(32)]; hit(s,'cl',d_clap,E_,128,8,1.); hit(s,'hh',TMB,'x x|x x|x x|x x',128,8,.9); bs(s,'bs',I.bass,B,'0 7|0 7|0 7|2 7',1,.95,128,.32); pads(s,'pd',I.org,B,57,73,4,.6,128,.15); s.mel('ch',I.choir,128,bz('F#4'),1.,rel=.12); s.mel('st',I.vln,128,up(bz('F#4')),1.,rel=.14); s.mel('br',I.tp,128,bz('F#4'),.8,rel=.1)
    # うその おわり：ジャーン。……しん。
    dan(s,[(160,'D'),(161.5,'E'),(163,'F#')],I.tb,'br',1.,.9); dan(s,[(160,'D'),(161.5,'E'),(163,'F#')],I.vln,'st',1.,.9); [hit(s,'kd',BIG,'x',t_,1,1.2) for t_ in(160,161.5,163)]; s.n('bs',I.bass,163,30,3.5,.95,.4); [s.n('br',I.hn,163,z,3.6,.95,.5) for z in(54,58,61,66)]; [s.n('st',I.vlnt,163,z,3.6,1.,.5) for z in(66,70,73,78)]
    # しずかな ピアノ。ひとり、また ひとり 手拍子が もどる
    s.mel('pn',I.pno,176,Q('F#4','min','3|5|8|_|7|5|6|_|4|6|5|3|2|_|_|_|3|5|8|_|7|5|6|_|8|9|10|_|11|_|_|_',32),.62,leg=1.,rel=.5); [s.n('pn',I.pno,176+i*4,low(c,2),3.6,.4,.5) for i,c in enumerate(bars('F#m D E A F#m D Bm C#7'))]
    hit(s,'cl',ONE('VSCO 1 Percussion/varWood/wood_click3.wav',.12) if 0 else d_clap,E_,192,1,.3); hit(s,'cl',d_clap,E_,196,1,.5); hit(s,'cl',d_clap,E_,200,1,.8); hit(s,'cl',d_clap,E_,204,1,1.1); s.mel('ch',I.choir,200,Q('F#4','min','1|1|3 1|0|5|5|7# 9|0',8),.9,rel=.08); roll(s,'sn',200,2)
    # 帰ってくる：2つ 上の 調で ぜんぶ
    A2,B2=tr(A,2),tr(B,2)
    for q,ch in((52,A2),(60,B2),(68,tr(B,3))):
        n=8; ware(s,q,n); hit(s,'kd',KICK(50,200,11,.8),'x|x|x|x',q*4,n,.7); H+=[(q+i)*4+j for i in range(n) for j in range(4)]; hit(s,'hh',lambda:d_hat(op=1),'0 x|0 x|0 x|0 x',q*4,n,.8); hit(s,'cl',d_clap,E_,q*4,n,1.); bs(s,'bs',I.reese,ch,'0 0|7 0|0 7|0 2',1,.92,q*4,.42); chg(s,'cp',I.pno,ch,'x|0 x|_ x|0 x',57,75,4,.9,q*4,.4); pads(s,'pd',I.pad,ch,55,72,4,.6,q*4,.3)
    s.mel('ld',I.lead,208,BM('G#4'),.95,leg=.88); s.mel('st',I.vlns,208,BM('G#5'),1.,leg=.8,rel=.08); s.mel('br',I.tps,208,BM('G#4'),.9,leg=.8,rel=.06)
    for q,k in((240,2),(272,3)): z=bz('F#4',k); s.mel('st',I.vln,q,up(z),1.,rel=.14); s.mel('st',I.vla,q,z,.9,rel=.14); s.mel('br',I.tp,q,z,.95,rel=.1); s.mel('br',I.tb,q,dn(z),.85,rel=.1); s.mel('ch',I.choir,q,z,1.,rel=.12); s.mel('mb',I.gl,q,up(z),.6,ring=True); k>2 and s.mel('ld',I.lead,q,up(z),.7,leg=.9)
    # しめ：ジャン ジャン ジャン！ → 手拍子が まだ 鳴って いる（はじめへ）
    L_=[(304,'F'),(305.5,'G'),(307,'A'),(308.5,'A'),(309,'A'),(310,'A')]; dan(s,L_,I.tps,'br',1.,.5); dan(s,L_,I.tbs,'br',1.,.5); dan(s,L_,I.vlns,'st',1.,.5); [hit(s,'kd',BIG,'x',t_,1,1.2) for t_,_ in L_]; hit(s,'cl',d_clap,E_,312,2,1.)
    crs(s,(16,48,72,96,128,160,163,208,240,272,304,310),.9); sws(s,(204,268),4)
    for k in('bs','pd'): s.B[k]['fx']=lambda x:s.side(x,H,.12,.5)
    mix(s,1.7); yure(s,[(0,.9),(4,.95),(17.9,1.),(18,1.8),(24,1.8),(31.9,1.7),(32,1.),(40,1.3),(43.5,1.3),(44,3.),(48,2.6),(51,1.2),(52,1.),(60,1.05),(68,1.1),(78,1.1),(80,.62)]); return s.render(o,-14.8)
NEW='hidden limit maigo jusan encore'.split()
if __name__=='__main__':
    o=sys.argv[1]
    for k in sys.argv[2:] or NEW: J=globals()[k](o); DRY or json.dump(J,open(f'{o}/{k}.json','w'))
