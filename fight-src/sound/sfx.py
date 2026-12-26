# 効果音：本物の 録音（CC0。npm の game-sound-effects 0.2.6 ＋ VSCO 2 CE）を 重ねて 1本の mp3 に まとめる
# 使い方：SFX=…/package/public/sounds VS=録音の置き場 python3 sfx.py   → ../assets/fx.mp3 と ../src/fxmap.js（切り出す位置。手で 直さない）
# 考え方：当たり＝「頭の はじけ（高い）＋ 肉の 打撃（中）＋ 体に ひびく 低音」。弱→強→奥義で 低音と 長さを ふやす。守りは 高い はじけを 入れず こもらせる＝聞き分けられる
import os,subprocess,json,numpy as np
from inst import wav,VS
from scipy.signal import butter,sosfilt
SR=44100;SRC=os.environ['SFX'];R=np.random.default_rng(5);D=os.path.dirname(os.path.abspath(__file__))
def flt(x,f,ty,o=2):return sosfilt(butter(o,np.clip(np.asarray(f)/(SR/2),1e-4,.98),ty,output='sos'),x)
lo=lambda x,f,o=2:flt(x,f,'low',o);hi=lambda x,f,o=2:flt(x,f,'high',o);bp=lambda x,a,b,o=2:flt(x,[a,b],'band',o)
def norm(x):return x/max(1e-6,np.abs(x).max())
def k(n,r=1.,L=None):   # 名前の 録音。頭の 静けさを けずり、r で 高さ、L で 長さ
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{SRC}/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float);return fit(x,r,L)
def v(p,r=1.,L=None):return fit(wav(f'{VS}/{p}').mean(1),r,L)
def fit(x,r,L):
    e=np.abs(x);i=int(np.argmax(e>.05*e.max()));x=norm(x[max(0,i-40):])
    if r!=1:
        if r>1:x=lo(x,SR/2/r*.92,6)
        x=np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
    if L and len(x)>L*SR:x=x[:int(L*SR)].copy();m=int(L*.5*SR);x[-m:]*=np.linspace(1,0,m)**1.8
    return norm(x)
def thump(f0,f1,d,L):t=np.arange(int(L*SR))/SR;return np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*30))/SR)*np.exp(-t/d)*np.minimum(1,t*900)
def mix(L,*p,drive=1.2):   # (音, 大きさ, 何秒後)
    d=np.zeros(int(L*SR))
    for q in p:
        x,g=q[0],q[1];i=int((q[2] if len(q)>2 else 0)*SR);n=min(len(x),len(d)-i);d[i:i+n]+=x[:n]*g
    m=int(L*.25*SR);d[-m:]*=np.linspace(1,0,m)**1.5;return norm(np.tanh(norm(d)*drive))
def whoo(a,b,L,q=.9):   # 風を切る音（計算）。高さが 上がって 下がる
    n=int(L*SR);x=R.standard_normal(n);t=np.arange(n)/n;f=a+(b-a)*np.sin(np.pi*np.clip(t*1.15,0,1))**1.5;y=np.zeros(n);l=s=0.
    for i in range(n):
        g=2*np.sin(np.pi*f[i]/SR);h=x[i]-l-q*s;s+=g*h;l+=g*s;y[i]=s
    return norm(y*np.sin(np.pi*t**.75)**2)
im,og,rp='impact-sounds/','opengameart/','rpg-audio/';GI='VSCO 1 Percussion/drums/other/ethnic/giant/';WD='VSCO 1 Percussion/varWood/';CY='VSCO 1 Percussion/varMetal/Cymbals/';GG='VSCO 1 Percussion/varMetal/Gong/'
C={}
sl=v(WD+'slapstick1.wav',1.1,.12);sq=v(WD+'slapstick_quiet1.wav',1.,.12)
for i in range(3):
    pm=k(im+f'impactPunch_medium_00{i}',1.05-.05*i);ph=k(im+f'impactPunch_heavy_00{i}',.95-.04*i)
    C[f'hit1_{i}']=mix(.22,(hi(sq,900),.40),(pm,.9),(thump(190,85,.035,.15),.45))
    C[f'hit2_{i}']=mix(.42,(hi(sl,1200),.55),(ph,1.),(lo(k(im+f'impactSoft_heavy_00{i}',.8),900),.5,.004),(thump(170,52,.09,.4),.85),drive=1.7)
    C[f'block_{i}']=mix(.20,(lo(k(im+f'impactSoft_medium_00{i}',1.15),1500),1.),(bp(k(im+f'impactPlank_medium_00{i}',.9,.12),300,1600),.42),(thump(150,95,.03,.12),.35))
for i in range(2):
    ph=k(im+f'impactPunch_heavy_00{i+3}',.78)
    C[f'hit3_{i}']=mix(.95,(hi(sl,900),.75),(ph,1.),(k(im+f'impactPlank_medium_00{i}',.8,.2),.35,.006),(v(GI+f'mallet/EthnicLargeMallet_hit_ff_{i+1}.wav',.85,.9),.75,.004),(thump(150,38,.20,.8),1.),(lo(k(og+f'ground_slam-{i+1}',.9,.8),2500),.4,.02),drive=2.1)
    C[f'fall_{i}']=mix(.5,(lo(k(im+f'impactSoft_heavy_00{i+2}',.75),1800),1.),(k(im+f'footstep_concrete_00{i}',.7),.35,.01),(k(rp+'cloth1',.9,.3),.22,.03),(thump(110,45,.10,.4),.7),(lo(k(im+f'impactSoft_medium_00{i}',.8),1200),.35,.14))
for i in range(4):C[f'step_{i}']=mix(.14,(k(im+f'footstep_concrete_00{i}',.92),1.),(thump(120,70,.02,.1),.25))
for i in range(3):
    C[f'sw0_{i}']=whoo(700+90*i,2300+250*i,.13,1.1);C[f'sw1_{i}']=mix(.30,(whoo(330+50*i,1350+150*i,.27),1.),(k(rp+f'cloth{i+1}',1.1,.2),.35,.03))
C['parry']=mix(.55,(k(im+'impactMetal_light_001',1.35,.5),.9),(k(im+'impactBell_heavy_000',2.0,.5),.35),(v(WD+'claves_mf.wav',1.2,.1),.6),(hi(sq,1500),.4))
C['just']=mix(1.2,(k(im+'impactBell_heavy_002',1.5,1.1),.8),(k(im+'impactMetal_medium_001',1.2,.5),.5),(hi(sl,1200),.6),(v(GI+'mallet/EthnicLargeMallet_hit_ff_1.wav',.9,.6),.6),(thump(140,45,.12,.5),.7),drive=1.5)
C['armor']=mix(.45,(k(im+'impactPlate_heavy_001',.75,.4),.6),(k(im+'impactPunch_heavy_002',.7),.9),(thump(130,50,.10,.4),.9),drive=1.9)
C['grab']=mix(.30,(k(rp+'clothBelt',1.,.25),.8),(k(im+'impactPunch_medium_003',.85),.8,.03),(k(rp+'handleSmallLeather',1.,.2),.3))
C['land']=mix(.18,(k(im+'footstep_concrete_004',.8),.9),(lo(k(im+'impactSoft_medium_004',.9),900),.6))
C['jump']=mix(.22,(k(rp+'cloth3',1.1,.2),.7),(whoo(500,1500,.18),.5),(k(im+'footstep_concrete_002',1.),.4))
C['splat']=mix(.9,(C['hit3_0'],.9),(k(im+'impactWood_heavy_001',.7,.4),.7),(k(im+'impactPlank_medium_003',.75,.4),.5,.05),drive=1.8)
C['ko']=mix(3.4,(C['hit3_1'],1.),(v(GI+'mallet/EthnicLargeMallet_hit_ff_1.wav',.6,2.0),.9,.02),(v(GG+'gong_hit_f.wav',.75,3.2),.55,.05),(v(CY+'clash/crash_hit_fff_loose.wav',.8,2.4),.30,.03),(thump(95,32,.5,1.6),.8),drive=2.)
big=v(GI+'mallet/EthnicLargeMallet_hit_ff_2.wav',.75,1.1);rim=v(GI+'EthnicLargeStick_rimshot_2.wav',1.,.3);cl=v(WD+'claves_ff.wav',.72,.35)
C['ready']=mix(.95,(cl,.9),(cl,.75,.34),(big,.35))
C['go']=mix(1.3,(big,1.),(rim,.6),(v(CY+'clash/crash_hit_ff_tight.wav',1.,.7),.4),(cl,.4),drive=1.6)
from music import Inst,ins
def fan():   # 勝ち：太鼓の 打ちこみ＋ラッパと 弦の 5音（レ・ソ・ラ・ド・レ）
    p=[(big,.9,0),(rim,.4,0)];ti=[0,.16,.32,.48,.72]
    for j,(t,n) in enumerate(zip(ti,(62,67,69,72,74))):
        s=.14 if j<4 else 1.1
        for nm,o,g in(('tp' if j<4 else 'tps',0,.55),('vn' if j<4 else 'vns',12,.35),('tb',-12,.35)):p.append((ins(nm).note(n+o,s,.12 if j<4 else .6).mean(1),g,t))
    p+=[(big,1.,.72),(v(CY+'clash/crash_hit_ff_loose.wav',1.,1.8),.4,.72),(rim,.35,.48),(rim,.3,.6)];return mix(2.6,*p,drive=1.4)
C['win']=fan()
C['ui']=mix(.06,(v(WD+'wood_click_mp.wav',1.25,.06),1.));C['ok']=mix(.30,(v(WD+'claves_mf.wav',.8,.22),.8),(v(GI+'sticks/EthnicLargeSticks_hit_mf_1.wav',1.3,.28),.8))
C['crash']=mix(1.7,(C['hit3_0'],.8),*[(k(im+f'impactPlank_medium_00{i%5}',.7+.13*(i%4),.35),.55*(1-i*.06),.02+i*.055+.02*R.random()) for i in range(12)],*[(k(im+f'impactWood_medium_00{i%5}',.9+.1*i,.25),.35,.25+i*.13) for i in range(5)],drive=1.8)
# 大きさ：聞こえ方（1〜4kHzを 重く見た 50ミリ秒の いちばん 強い所）を 下の表に そろえる
LV=dict(hit1=-13,hit2=-9.5,hit3=-7.5,block=-15.5,fall=-14,step=-25,sw0=-23,sw1=-20,parry=-13.5,just=-10,armor=-12,grab=-14,land=-22,jump=-22,splat=-8,ko=-6.5,ready=-14,go=-9.5,win=-11,ui=-23,ok=-17,crash=-9)
def loud(x):y=x*.45+bp(x,900,4500);n=int(.05*SR);e=np.convolve(y**2,np.ones(n)/n,'valid') if len(y)>n else np.array([np.mean(y**2)]);return 10*np.log10(e.max())
pos,o,M=[],[np.zeros(int(.05*SR))],{};o[0]=np.concatenate([o[0],[.98,-.98],np.zeros(int(.05*SR))]);at=len(o[0])
for n,x in C.items():
    b=n.split('_')[0];l,h=.01,60.
    for _ in range(18):g=(l*h)**.5;q=.97*np.tanh(x*g);l,h=(g,h) if loud(q)<LV[b] else (l,g)   # 目標の 大きさに なるまで 押しこむ（はみ出す 分は 丸める）
    x=q
    M.setdefault(b,[]).append([round((at-int(.05*SR))/SR,4),round(len(x)/SR,3)]);o+=[x,np.zeros(int(.05*SR))];at+=len(x)+int(.05*SR);print(n,'大きさ %.1f 最大 %.2f'%(loud(x),np.abs(x).max()))
y=np.concatenate(o);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','96k','-map_metadata','-1',D+'/../assets/fx.mp3'],input=y.astype('<f4').tobytes(),check=True)
open(D+'/../src/fxmap.js','w').write('\n// sound/sfx.py が 作る（合図からの 秒, 長さ）。手で 直さない\nexport default '+json.dumps(M,separators=(',',':'))+';\n');print(round(len(y)/SR,1),'秒',os.path.getsize(D+'/../assets/fx.mp3')//1024,'KB')
