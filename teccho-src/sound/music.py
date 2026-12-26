# 曲：同じ 長さの 3枚（静か・さぐり合い・撃ち合い）を 重ねて 鳴らす。強さは audio.js が 試合の ようすで 変える。本物の 楽器の 録音だけ
# 使い方：VS=… python music.py 出力先(teccho)  → s/m0〜m2.mp3
import sys,os,subprocess,numpy as np
from inst import *
OUT=sys.argv[1]; R=np.random.default_rng(11); BPM=104; B=60/BPM; BARS=24; N=int(round(BARS*4*B*SR))
ir=hall()
class Tr:
    def __init__(s): s.d=np.zeros((N,2))
    def add(s,x,beat,g=1.,p=0.,hum=.006):   # はみ出した 余韻は 頭へ まわす（くり返しの つなぎ目が 聞こえない）
        i=int((beat*B+R.normal()*hum)*SR)%N; x=pan(x,p)*g
        while len(x): m=min(len(x),N-i); s.d[i:i+m]+=x[:m]; x=x[m:]; i=0
def rev(d,g):
    w=np.stack([np.fft.irfft(np.fft.rfft(d[:,c])*np.fft.rfft(ir[:,c],N),N) for c in(0,1)],1); return d+w*g
VC=Inst('Strings/Cello Section/spic','_v2_',60,700); VCs=Inst('Strings/Cello Section/susvib','_v1_',60,700); VCt=Inst('Strings/Cello Section/trem','_v1_',60,700)
CB=Inst('Strings/Solo Contrabass/Spic','_v[13]_',30,300); CBs=Inst('Strings/Solo Contrabass/SusVib','_v3_',30,300); VA=Inst('Strings/Viola Section/spic','_v2_',120,1200); VAs=Inst('Strings/Viola Section/susvib','_v1_',120,1200); VLt=Inst('Strings/Violin Section/Trem','_v[12]',180,1600)
HN=Inst('Brass/F Horn/sus','_v[23]_|_[DF]4_v1_',50,800); TB=Inst('Brass/Tenor Trombone/stac','_v3_',50,600); TU=Inst('Brass/Tuba/sus','_v2_',30,300)
for n,i in dict(VC=VC,VCs=VCs,CB=CB,CBs=CBs,VA=VA,VAs=VAs,VLt=VLt,HN=HN,TB=TB,TU=TU).items(): print(n,'ずれ',i.o,'範囲',min(i.L)+i.o,max(i.L)+i.o)
GI='VSCO 1 Percussion/drums/other/ethnic/giant/'; BD='VSCO 1 Percussion/drums/bass/'; TN='VSCO 1 Percussion/drums/tenor/tenor_lower/'; GG='VSCO 1 Percussion/varMetal/Gong/'; CY='VSCO 1 Percussion/varMetal/Cymbals/susp/'
# 太鼓の 高さも 曲に 合わせる：大太鼓＝レ、ばちの 太鼓＝ラ（合わせないと ずっと 濁る）
def pad_(x,L,r,i): n=len(one(GI+f'mallet/EthnicLargeMallet_hit_ff_{i}.wav',L,r)); y=np.zeros((n,2)); k=min(n,len(x)); y[:k]=x[:k]; return y
big=[one(GI+f'mallet/EthnicLargeMallet_hit_ff_{i}.wav',2.6,.578)+.5*pad_(one(GI+f'sticks/EthnicLargeSticks_hit_f_{i}.wav',1.2,.644),2.6,.578,i) for i in(1,2)]; stk=[one(GI+f'sticks/EthnicLargeSticks_hit_{k}.wav',1.2,.965) for k in('f_1','f_2','mf_1','mf_2')]; soft=[one(BD+f'bdrum_muted_{k}.wav',1.4,.944) for k in('mp_1','mp_2','pp_1','pp_2')]; bd=[one(BD+f'bdrum_ff_1.wav',2.6),one(BD+'bdrum_f_1.wav',2.6)]; tn=[one(TN+f'tenor_{k}.wav',.7) for k in('mf_1','mf_2','mf_3','pp_1','pp_2')]
gong=one(GG+'gong_hit_mp.wav',7,.556); scr=one(GG+'gong_scrape_1.wav',6,.55); crs=one(CY+'susp_hit_softmall_roll2_cresc.wav')
# 和音（2小節ずつ）：低い 根の音と 上の 3つ。ニ短調
CH=[(38,(50,57,65)),(38,(50,57,64)),(34,(50,58,65)),(36,(52,55,64)),(38,(50,57,65)),(41,(53,57,60)),(31,(50,55,58)),(33,(49,52,57)),(38,(53,57,62)),(34,(53,58,62)),(31,(50,55,62)),(33,(49,55,57))]
a,b,c=Tr(),Tr(),Tr()
for k,(rt,up) in enumerate(CH):
    t=k*8
    # 静か：低い 弦が 息をするように 入れかわる・遠い 太鼓・どらの こすれ
    for x in(0,4): a.add(CBs.note(rt,4*B,.9),t+x,.34,.15); a.add(VCs.note(rt+12,4*B,.9),t+x+.02,.22,-.2)
    a.add(VCs.note(up[0],8*B,1.4),t,.17,-.35); a.add(VAs.note(up[1],8*B,1.4),t+.5,.13,.35); a.add(VAs.note(up[2],7*B,1.6),t+1,.10,.1)
    for x,g in((0,.5),(.75,.26),(4,.42),(4.75,.22)): a.add(soft[int(x)%2],t+x,g)
    if k%4==0: a.add(gong,t,.20,.3)
    if k%4==2: a.add(scr,t+2,.13,-.4)
    # さぐり合い：低い 弦の きざみ。拍を ずらした 強い音で 前へ 進める
    P=[0,0,12,0,0,7,0,12,0,0,12,0,3 if k%4!=3 else 4,0,10,7]; AC={0,3,6,10,12}
    for bar in(0,1):
        for i in range(16):
            q=t+bar*4+i*.25; ac=i in AC
            if ac or i%2==0 or (bar and i>11): b.add(VC.note(rt+12+P[i],.22,.12),q,(.44 if ac else .20)*R.uniform(.9,1.08),-.25)
            if ac: b.add(CB.note(rt,.3,.15),q,.40,.12)
            if ac and k>3: b.add(VA.note(up[(i+bar)%3],.22,.12),q,.17,.4)
            if i in(2,7,9,14,15): b.add(tn[(i+bar)%5],q,.13+.05*(i==14),.5)
        for i,g in((0,.62),(6,.34),(10,.46)): b.add(soft[i%4],t+bar*4+i*.25,g)
    # 撃ち合い：大太鼓・金管の 短い 打ちこみ・ホルンの 旋律・ふるえる 弦
    for bar in(0,1):
        for i,g in((0,.9),(3,.5),(6,.62),(10,.74),(12,.42),(14,.5)): c.add(big[(i+bar)%2] if i in(0,10) else stk[(i+bar)%4],t+bar*4+i*.25,g*.85,(-.3 if i%4 else 0))
        for i in((0,3,10) if bar==0 else (0,6,10,14)): c.add(TB.note(rt+12,.24,.14),t+bar*4+i*.25,.19,.35); c.add(TB.note(up[0] if up[0]-rt>12 else up[1],.24,.14),t+bar*4+i*.25,.11,.45)
    c.add(TU.note(rt if rt>33 else rt+12,3.4*B,.5),t,.30,.2); c.add(bd[0],t,.75)
    c.add(VLt.note(up[2]+12,7.6*B,.8),t,.09,-.5); c.add(VCt.note(up[1],7.6*B,.8),t,.14,-.2)
# 旋律（8小節ごと。レ・ラ・ソ・ファ・ミ…）：覚えられる 4音の かたまりを くり返して のぼる
ME={0:[(0,50,3),(3,57,1),(4,56,2),(6,53,2)],8:[(0,53,3),(3,57,1),(4,58,3.6)],16:[(0,58,2),(2,57,2),(4,55,2),(6,52,2)],32:[(0,50,3),(3,57,1),(4,56,2),(6,53,2)],40:[(0,57,3),(3,60,1),(4,62,3.6)],48:[(0,62,2),(2,58,2),(4,57,2),(6,55,2)],56:[(0,57,3),(3,55,1),(4,57,3.6)],64:[(0,62,3),(3,57,1),(4,65,2),(6,64,2)],72:[(0,62,3),(3,58,1),(4,57,3.6)],80:[(0,58,2),(2,57,2),(4,55,2),(6,53,2)],88:[(0,52,4),(4,49,3.4)]}
for t,L in ME.items():
    for x,n,d in L: c.add(HN.note(n,d*B*.96,.22),t+x,.36,-.15)
for t in(32,64,96): c.add(crs[-int(4*B*SR):],t-4,.22,.1,0)
def fin(d,rv,g,sh):
    d=rev(d,rv); F=np.fft.rfft(d,axis=0); f=np.fft.rfftfreq(N,1/SR); d=np.fft.irfft(F*(1/(1+(32/np.maximum(f,1))**4)*(1+sh*np.clip((f-1800)/2500,0,1)))[:,None],N,axis=0); r=np.sqrt((d**2).mean()); return np.tanh(d/r*g)
for n,(d,rv,g,sh) in enumerate(((a.d,.55,.10,.3),(b.d,.30,.13,.9),(c.d,.34,.16,.9))):
    x=fin(d,rv,g,sh); h=np.zeros((int(.10*SR),2)); h[int(.05*SR)]=.98; h[int(.05*SR)+1]=-.98; x=np.concatenate([h,x,x[:int(.2*SR)]]); p=f'{OUT}/s/m{n}.mp3'   # 先頭の 合図 → 曲 → 少し 余分
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k','-map_metadata','-1',p],input=x.astype('<f4').tobytes(),check=True); print(p,os.path.getsize(p)//1024,'KB','最大',round(np.abs(x[h.shape[0]:]).max(),2),'平均dB',round(20*np.log10(np.sqrt((x[h.shape[0]:]**2).mean())),1))
for n,i in dict(VC=VC,VCs=VCs,CB=CB,CBs=CBs,VA=VA,VAs=VAs,HN=HN,TB=TB,TU=TU).items(): v=list(i.t.values()); print(n,'直した ずれ（セント）',' '.join(f'{c:.0f}' for c in v)[:150])
print('1周',N/SR,'秒')
