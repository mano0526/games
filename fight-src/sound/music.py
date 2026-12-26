# 曲。本物の 楽器の 録音（VSCO 2 CE、CC0）を 鳴らして 作る。 VS=録音の置き場 python3 music.py [m_alley m_shrine m_title]
# 対戦の曲は 2枚（ふだん＋「あとが ない時」の 上のせ _h）。同じ長さで いっしょに 回し、audio.js が 大きさを 変える。
# 曲の先頭に 合図（1つぶ）を 入れて、mp3の ずれを 合わせる。くり返しの つなぎ目は 余韻を 頭へ 回して 消してある
import sys,os,subprocess,numpy as np
from inst import *
R=np.random.default_rng(7);ir=hall(1.6,3.6);OUT='../assets'
class Tr:
    def __init__(s,n): s.n=n;s.d=np.zeros((n,2))
    def add(s,x,t,g=1.,p=0.,hum=.004):
        i=int((t+R.normal()*hum)*SR)%s.n;x=pan(x,p)*g
        while len(x): m=min(len(x),s.n-i);s.d[i:i+m]+=x[:m];x=x[m:];i=0
def rev(d,g):
    n=len(d);w=np.stack([np.fft.irfft(np.fft.rfft(d[:,c])*np.fft.rfft(ir[:,c],n),n) for c in(0,1)],1);return d+w*g
I={}
def ins(k):
    if k not in I:
        a={'bass':('Strings/Solo Contrabass/Pizz','_v3_|_v1_',30,300),'vc':('Strings/Cello Section/spic','_v2_',60,700),'vcs':('Strings/Cello Section/susvib','_v1_',60,700),
           'vn':('Strings/Violin Section/Spic','_v2_',180,2500),'vns':('Strings/Violin Section/susVib','_v2',180,2500),'vp':('Strings/Violin Section/Pizz','',180,2500),
           'tp':('Brass/Trumpet/stac','_v3_',150,1200),'tps':('Brass/Trumpet/sus','_v3_',150,1200),'tb':('Brass/Tenor Trombone/stac','_v3_',50,600),
           'fl':('Woodwinds/Flute/susvib','',200,2200),'fs':('Woodwinds/Flute/stac','_v3_',200,2200)}[k];I[k]=Inst(*a)
        print(k,'範囲',min(I[k].L)+I[k].o,max(I[k].L)+I[k].o)
    return I[k]
class Harp:   # ハープは 名前の形が ちがう（KSHarp_A4_mf）ので 自分で読む
    def __init__(s):
        s.L={}
        for f in os.listdir(VS+'/Strings/Harp'):
            m=re.match(r'KSHarp_([A-G]#?)(\d)_',f)
            if m:s.L[NM.index(m[1])+12*(int(m[2])+1)]=wav(VS+'/Strings/Harp/'+f)
    def note(s,n,sec=1.2):
        k=min(s.L,key=lambda q:abs(q-n));x=s.L[k];r=2**((n-k)/12);t=np.arange(0,len(x)-1,r);y=np.stack([np.interp(t,np.arange(len(x)),x[:,c]) for c in(0,1)],1)[:int(sec*SR)].copy();m=int(sec*.5*SR);m=min(m,len(y));y[-m:]*=np.linspace(1,0,m)[:,None]**2;return y/np.abs(x).max()
V1='VSCO 1 Percussion/';GI=V1+'drums/other/ethnic/giant/'
def P(*a,L=1.,r=1.): return [one(x,L,r) for x in a]
def pat(tr,s,B,bars,snd,g,p=0,st=.25,acc=None):   # 'x..o' ＝ x 強い / o 弱い
    for b in bars:
        for i,c in enumerate(s):
            if c in'xo':tr.add(snd[(b+i)%len(snd)],(b*4+i*st)*B,g*(1 if c=='x' else .45)*R.uniform(.92,1.06),p)
def out(name,d,rv,loud,kb,air=.5):
    n=len(d);d=rev(d,rv);F=np.fft.rfft(d,axis=0);f=np.fft.rfftfreq(n,1/SR);d=np.fft.irfft(F*(1/(1+(38/np.maximum(f,1))**4)*(1+air*np.clip((f-2200)/3000,0,1)))[:,None],n,axis=0)
    d=np.tanh(d/np.sqrt((d**2).mean())*loud);h=np.zeros((int(.10*SR),2));h[int(.05*SR)]=.98;h[int(.05*SR)+1]=-.98
    p=f'{OUT}/{name}.mp3';subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a',f'{kb}k','-map_metadata','-1',p],input=np.concatenate([h,d,d[:int(.15*SR)]]).astype('<f4').tobytes(),check=True)
    print(name,round(n/SR,4),'秒',os.path.getsize(p)//1024,'KB 大きさ',round(20*np.log10(np.sqrt((d**2).mean())),1),'最大',round(np.abs(d).max(),2))
def mel(tr,L,B,t0,f,g,p=0):   # [(音,長さ)…]、音 0＝休み
    t=t0
    for n,d in L:
        if n:f(tr,n,d*B,t*B,g,p)
        t+=d
def hold(k,tail=.12,k2=None):   # のばす音。頭に 短い音を 重ねて 立ち上がりを はっきり
    def f(tr,n,s,t,g,p):
        if s<.26 and k2:tr.add(ins(k2).note(n,s,.10),t,g*1.1,p);return
        tr.add(ins(k).note(n,s*.94,tail),t,g,p)
        if k2:tr.add(ins(k2).note(n,min(s,.22),.12),t,g*.8,p)
    return f

# ───── 路地：ニ短調。ウッドベースと ラッパ、手で たたく 太鼓。けんか祭りの 前の ざわざわ
def alley():
    BPM=138;B=60/BPM;BARS=24;N=int(round(BARS*4*B*SR));a,h=Tr(N),Tr(N)
    CH=[38,38,38,38,43,43,46,45]*3;CH[8:16]=[46,48,38,38,46,48,45,45];MIN={38:(50,53,57),43:(50,55,58),46:(50,53,58),45:(49,52,57),48:(52,55,60)}
    kick=P('Percussion/BDrumNewhit_v5_rr1_Sum.wav','Percussion/BDrumNewhit_v5_rr2_Sum.wav',L=.45);sn=P('Percussion/Snare2-HitSN_v7_rr1_Sum.wav','Percussion/Snare2-HitSN_v7_rr2_Sum.wav',L=.4)
    co=P('Percussion/Conga-HitN_v2_rr1_Sum.wav','Percussion/Conga-HitN_v2_rr2_Sum.wav',L=.4,r=.891);qu=P('Percussion/Quinto-HitN_v2_rr1_Sum.wav','Percussion/Quinto-HitN_v2_rr2_Sum.wav',L=.3,r=1.022);mr=P('Percussion/Tamb1-Hit_v1_rr1_Sum.wav','Percussion/Tamb1-Hit_v1_rr2_Sum.wav',L=.18)
    cb=P('Percussion/Cowbell1_Hit_v2_rr1_Sum.wav','Percussion/Cowbell1_Hit_v2_rr2_Sum.wav',L=.3);cr=P(V1+'varMetal/Cymbals/clash/crash_hit_ff_loose.wav',L=2.6);cl=P('Percussion/Claves1_Hit_v2_rr1_Sum.wav',L=.2)
    al=range(BARS);pat(a,'x..x..x.x.......',B,al,kick,.62);pat(a,'....x.......x..o',B,al,sn,.55,.05);pat(a,'..o.x.o...o.x.x.',B,al,co,.42,-.35);pat(a,'x.oo..o.x.oo.o..',B,al,qu,.24,.4);pat(a,'x.o.x.o.x.o.x.o.',B,al,mr,.13,.55);pat(a,'x..x..x...x.x...',B,al,cl,.10,-.6)
    for b in(7,15,23):pat(a,'........x.xxx.xx',B,[b],sn,.5);
    for b in(0,8,16):a.add(cr[0],b*4*B,.30,.2)
    RI=[(0,0,1),(3,0,.6),(5,3,.8),(7,5,1),(10,6,.7),(11,5,.9),(13,3,.7),(14,0,.8)]   # 低音の くり返し（レ・ファ・ソ・ラ♭）
    for b in al:
        rt=CH[b]
        for i,s,g in(RI if rt in(38,43) else [(0,0,1),(3,0,.6),(6,7,.8),(8,12,.8),(11,7,.7),(12,0,.9),(14,-2,.7)]):
            n=rt+s-(12 if rt>43 else 0);a.add(ins('bass').note(n,.36,.12),(b*4+i*.25)*B,.52*g);a.add(ins('vc').note(n+12,.18,.10),(b*4+i*.25)*B,.26*g,-.2)
        for i in((3,6,11) if b%2==0 else (2,6,10,14)):
            for j,n in enumerate(MIN[rt]):a.add(ins('vn').note(n+12,.14,.08),(b*4+i*.25)*B,.09,.35-.2*j)
        if b>=8 or b%4==3:
            for i in((0,6) if b%2==0 else (0,3,8)):
                for j,n in enumerate(MIN[rt][:2]):a.add(ins('tb').note(n,.20,.12),(b*4+i*.25)*B,.20,.3+.15*j)
    A=[(0,.5),(69,.5),(74,1),(77,.5),(76,.5),(74,.5),(69,.5), (72,.5),(74,2.5),(0,1), (0,.5),(69,.5),(74,1),(77,.5),(79,.5),(80,.5),(79,.5), (77,.5),(74,2.5),(0,1),
       (0,.5),(70,.5),(74,1),(79,1.5),(77,.5), (77,.5),(74,2.5),(0,1), (77,1),(74,.5),(77,.5),(79,1),(77,1), (76,1),(73,1),(69,1),(0,1)]
    M=[(74,3),(77,1),(76,3),(79,1),(81,4),(77,2),(76,1),(74,1), (74,3),(77,1),(79,2),(76,1),(79,1),(76,2),(79,2),(81,3),(0,1)]
    tp=hold('tps',.10,'tp');mel(a,A,B,0,tp,.60,-.15);mel(a,M,B,32,hold('vns',.2),.62,-.3);mel(a,[(n and n-12,d) for n,d in M],B,32,hold('vcs',.2),.24,.25);mel(a,A,B,64,tp,.62,-.15);mel(a,A,B,64,hold('vns',.12,'vn'),.30,.35)
    # 上のせ：16分の 弦・カウベル・大太鼓の 裏・金管の 合いの手
    big=P(GI+'sticks/EthnicLargeSticks_hit_f_1.wav',GI+'sticks/EthnicLargeSticks_hit_mf_1.wav',L=.7,r=.985);pat(h,'x...x...x...x...',B,al,cb,.17,.5);pat(h,'x.xxx.xxx.xxx.xx',B,al,big,.42,-.1);pat(h,'..x...x...x...x.',B,al,mr,.30,-.5)
    for b in al:
        c=MIN[CH[b]];q=[c[0]+12,c[1]+12,c[2]+12,c[1]+12]
        for i in range(16):h.add(ins('vn').note(q[i%4]+(12 if i%8>3 else 0),.10,.07),(b*4+i*.25)*B,.22 if i%4 else .32,.3)
        for i in((7,15) if b%2 else (14,)):h.add(ins('tb').note(c[2],.18,.12),(b*4+i*.25)*B,.34,-.3);h.add(ins('tp').note(c[0]+12,.16,.1),(b*4+i*.25)*B,.22,.2)
    out('m_alley',a.d,.16,.17,96,.35);out('m_alley_h',h.d,.12,.12,64,.3)

# ───── 神社：都節（レ・ミ♭・ソ・ラ・シ♭）。大太鼓と 笛、つまびく 弦
FUE=[(81,1.5),(82,.5),(81,1),(79,1), (75,1.5),(79,.5),(74,2), (74,.5),(75,.5),(79,1),(81,1),(79,.5),(81,.5), (82,1),(81,3),
     (86,1.5),(84,.5),(82,1),(81,1), (79,1),(82,1),(81,2), (79,.5),(81,.5),(79,.5),(75,.5),(74,1),(75,1), (74,3),(0,1)]
KO=[62,63,67,69,70,74,75,79,81,82,86]
def shrine():
    BPM=146;B=60/BPM;BARS=24;N=int(round(BARS*4*B*SR));a,h=Tr(N),Tr(N);H=Harp();al=range(BARS)
    # 太鼓も 曲の高さに 合わせる（大太鼓＝レ、ばち＝ラ。合わせないと 濁る）
    big=P(GI+'mallet/EthnicLargeMallet_hit_ff_1.wav',GI+'mallet/EthnicLargeMallet_hit_ff_2.wav',L=1.5,r=.561);st=P(*[GI+f'sticks/EthnicLargeSticks_hit_{k}.wav' for k in('f_1','mf_1','mf_2')],L=.7,r=.985);rim=P(*[GI+f'EthnicLargeStick_rimshot_{i}.wav' for i in(1,2,3)],L=.25)
    kn=P('Percussion/Triangle6-Hit_v2_rr1_Sum.wav','Percussion/Triangle6-Hit_v2_rr2_Sum.wav',L=.16,r=.8);cl=P('Percussion/Claves1_Hit_v3_rr1_Sum.wav',L=.4,r=.8)
    pat(a,'x.......x.......',B,al,big,.72);pat(a,'x..xo.x...xxo.x.',B,al,st,.50,-.15);pat(a,'....x..o....x.oo',B,al,rim,.26,.3);pat(a,'x.xo.x.ox.xo.x.o',B,al,kn,.065,.6)
    for b in(7,15,23):pat(a,'x.x.x.x.xxxxxxxx',B,[b],st,.42,.1)
    for b in(0,8,16):a.add(cl[0],(b*4)*B,.35,0)
    RT=[38,39,43,45,38,43,39,38]*3;RT[8:16]=[43,43,38,38,39,39,45,45]
    for b in al:
        rt=RT[b];f=rt+7
        for i,n,g in((0,rt,1),(2,rt,.6),(3,f,.7),(6,rt+12,.8),(8,rt,.95),(10,f,.65),(11,rt,.6),(14,f,.8)):
            a.add(ins('bass').note(n,.34,.12),(b*4+i*.25)*B,.50*g);a.add(ins('vc').note(n+12,.16,.1),(b*4+i*.25)*B,.27*g,-.25)
        k0=[0,1,2,3,0,2,1,0][b%8]                          # つまびく弦（琴の かわり）：16分で のぼり おり
        S=[0,2,3,4,3,2,4,5,3,2,1,2,3,4,3,1] if b%2==0 else [5,4,3,2,3,4,5,6,5,3,2,1,2,3,2,0]
        for i,s in enumerate(S):
            if 8<=b<16 or i%2==0 or i in(3,7,13):a.add(H.note(KO[min(len(KO)-1,s+k0)],.7),(b*4+i*.25)*B,.20 if i%4 else .30,.35)
    fu=hold('fl',.12,'fs');mel(a,FUE,B,0,fu,.42,-.1)
    M=[(67,3),(70,1),(69,2),(67,2),(74,3),(75,1),(74,4), (75,3),(74,1),(70,2),(67,2),(69,2),(70,1),(69,1),(69,3),(0,1)]
    mel(a,M,B,32,hold('vcs',.2),.36,-.2);mel(a,[(n and n+12,d) for n,d in M],B,32,hold('vns',.2),.22,.2);mel(a,FUE,B,64,fu,.44,-.1);mel(a,[(n and n-12,d) for n,d in FUE],B,64,hold('vns',.12,'vn'),.26,.3)
    # 上のせ：太鼓の 乱れ打ち・きざむ弦・拍子木
    pat(h,'xoxxxoxxxoxxxoxx',B,al,st,.55,.2);pat(h,'..x...x...x...x.',B,al,rim,.40,-.3);pat(h,'x.....x...x.....',B,al,big,.6)
    for b in al:
        rt=RT[b]
        for i in range(16):h.add(ins('vn').note(rt+24+(7 if i%4 in(1,2) else 12 if i%4==3 else 0),.10,.07),(b*4+i*.25)*B,.22 if i%4 else .34,-.35)
    out('m_shrine',a.d,.24,.17,96,.4);out('m_shrine_h',h.d,.18,.12,64,.3)

# ───── 武道場：陽旋法（レ・ミ・ソ・ラ・ド）。組太鼓が 主役、8小節ごとに「間」。ふしは ラッパと 笛、低い弦の きざみ
DJ=[(69,1.5),(72,.5),(74,2), (76,1),(74,1),(72,1),(69,1), (67,1.5),(69,.5),(72,2), (69,4), (69,1.5),(72,.5),(74,2), (76,1),(79,1),(81,2), (79,1),(76,1),(74,1),(72,1), (74,3),(0,1)]
DM=[(62,4),(67,3),(69,1),(72,2),(69,2),(67,4),(64,3),(67,1),(69,4),(72,2),(74,2),(74,4)]
def dojo():
    BPM=132;B=60/BPM;BARS=24;N=int(round(BARS*4*B*SR));a,h=Tr(N),Tr(N);al=range(BARS);ma=(7,15,23);go=[b for b in al if b not in ma]
    big=P(GI+'mallet/EthnicLargeMallet_hit_ff_1.wav',GI+'mallet/EthnicLargeMallet_hit_ff_2.wav',L=1.7,r=.561);st=P(*[GI+f'sticks/EthnicLargeSticks_hit_{k}.wav' for k in('f_1','mf_1','mf_2')],L=.7,r=.985);rim=P(*[GI+f'EthnicLargeStick_rimshot_{i}.wav' for i in(1,2,3)],L=.25,r=.917)
    cl=P('Percussion/Claves1_Hit_v3_rr1_Sum.wav',L=.4,r=.713);kn=P('Percussion/Triangle6-Hit_v2_rr1_Sum.wav','Percussion/Triangle6-Hit_v2_rr2_Sum.wav',L=.16,r=.8)
    pat(a,'x.....x.x...x...',B,go,big,.72);pat(a,'x.xxo.x.x.xxo.xo',B,[b for b in go if not 8<=b<16],st,.40,-.2);pat(a,'x.....o.x...o.o.',B,range(8,15),st,.34,-.2);pat(a,'....x.......x..o',B,go,rim,.30,.3);pat(a,'..x...x...x...x.',B,go,kn,.055,.6)
    for b in ma:   # 間：大太鼓 1つ → 静けさ → 乱れ打ちで もどる
        a.add(big[0],b*4*B,.95);a.add(cl[0],(b*4+1.5)*B,.32,.2);a.add(cl[0],(b*4+2)*B,.22,.2);pat(a,'..........xoxxxx',B,[b],st,.55,-.1);pat(a,'............x.x.',B,[b],big,.6)
    RT=[38,38,36,45,38,45,36,38, 38,43,45,43,36,45,36,38]+[38,38,36,45,38,45,36,38]
    for b in al:
        rt=RT[b]
        for i,n,g in((0,0,1),(3,0,.6),(4,12,.7),(6,7,.8),(8,0,.95),(11,0,.6),(12,7,.75),(14,12,.7)):
            if b in ma and 2<i<12:continue
            a.add(ins('bass').note(rt+n,.36,.12),(b*4+i*.25)*B,.50*g);a.add(ins('vc').note(rt+n+12,.18,.1),(b*4+i*.25)*B,.30*g,-.25)
        if b not in ma:
            for i in(2,5,10,13):a.add(ins('vp').note(rt+24+(7 if i%4==2 else 12),.3,.15),(b*4+i*.25)*B,.20,.4)
    tp=hold('tps',.10,'tp');fu=hold('fl',.12,'fs');mel(a,DJ,B,0,tp,.40,.05);mel(a,[(n and n-12,d) for n,d in DJ],B,0,hold('vcs',.15),.24,-.3)
    mel(a,DM,B,32,hold('vcs',.2),.62,-.2);mel(a,[(n+12,d) for n,d in DM],B,32,hold('vns',.2),.70,.2)
    mel(a,DJ,B,64,tp,.36,.05);mel(a,[(n and n+12,d) for n,d in DJ],B,64,fu,.26,-.15);mel(a,DJ,B,64,hold('vns',.12,'vn'),.24,.3)
    pat(h,'xxoxxxoxxxoxxoxx',B,al,st,.55,.2);pat(h,'....x..x....x.xx',B,al,rim,.40,-.3);pat(h,'x...x...x...x...',B,al,big,.6)
    for b in al:
        rt=RT[b]
        for i in range(16):h.add(ins('vn').note(rt+24+(7 if i%4 in(1,2) else 12 if i%4==3 else 0),.10,.07),(b*4+i*.25)*B,.22 if i%4 else .34,-.35)
    out('m_dojo',a.d,.24,.17,96,.4);out('m_dojo_h',h.d,.18,.12,64,.3)

# ───── 題名・結末：神社の ふしを ゆっくり。ハープと 笛と 低い弦
def title():
    BPM=84;B=60/BPM;BARS=16;N=int(round(BARS*4*B*SR));a=Tr(N);H=Harp();RT=[38,39,43,45,38,43,39,38];big=P(GI+'mallet/EthnicLargeMallet_hit_mf_1.wav',L=2.4,r=1.108);kn=P('Percussion/Triangle6-Hit_v2_rr1_Sum.wav',L=1.2)
    for b in range(BARS):
        rt=RT[b%8];a.add(ins('vcs').note(rt+12,3.8*B,.7),b*4*B,.30,-.2);a.add(ins('vcs').note(rt+19,3.7*B,.8),(b*4+.1)*B,.18,.25);a.add(big[0],b*4*B,.42);
        if b%2:a.add(big[0],(b*4+3)*B,.22);a.add(kn[0],(b*4+2)*B,.05,.5)
        k0=[0,1,2,3,0,2,1,0][b%8]
        for i,s in enumerate([0,2,3,4,5,4,3,2] if b%2==0 else [1,2,3,5,4,3,2,1]):a.add(H.note(KO[min(10,s+k0)],2.2),(b*4+i*.5)*B,.26 if i%4==0 else .17,.3)
    mel(a,FUE,B,0,hold('fl',.3),.58,-.1);mel(a,[(n and n-12,d) for n,d in FUE],B,32,hold('vns',.35),.26,.15);mel(a,FUE,B,32,hold('fl',.3),.42,-.2)
    out('m_title',a.d,.42,.13,80,.3)
if __name__=='__main__':
    for k in sys.argv[1:] or['m_alley','m_shrine','m_dojo','m_title']:dict(m_alley=alley,m_shrine=shrine,m_dojo=dojo,m_title=title)[k]()
