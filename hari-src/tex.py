# 木・石・布・金属の 材質（色／向き／あらさ）。どれも つなぎ目なし
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from common import *
n=2048; y,x=np.mgrid[0:n,0:n]/n
def wood(name,seed,rings,weather,tint,knots=5):
    r=np.random.default_rng(seed); w=fnoise(n,5.0,1,3.2,seed)*.05+fnoise(n,4.2,1,9,seed+1,lo=3)*.010
    u=x+w
    kn=np.zeros((n,n)); 
    for _ in range(knots):
        kx,ky,s=r.random(),r.random(),r.uniform(.010,.026); dx=(x-kx+.5)%1-.5; dy=((y-ky+.5)%1-.5); d=np.sqrt(dx**2+(dy*.42)**2)
        u=u+np.sign(dx)*s*1.5*np.exp(-(d/(s*2.2))**2)*np.exp(-np.abs(dx)*8); kn=np.maximum(kn,np.exp(-(d/s)**4))
    # 端から端で 年輪の数が 整数になるように
    ph=u*rings; f=ph-np.floor(ph); wd=fnoise(n,2.0,1,30,seed+9,lo=6)*.09; late=smooth(.30,.90,f+wd)*(1-smooth(.93,1.,f))*(.55+.45*smooth(-1,1,fnoise(n,2.5,1,22,seed+10,lo=2))); var=fnoise(n,2.2,1,14,seed+2)
    fib=fnoise(n,1.0,1,40,seed+3,lo=30); fib2=fnoise(n,.6,1,90,seed+4,lo=120); big=fnoise(n,3.0,1,3,seed+5); stain=fnoise(n,2.6,1,1.6,seed+6)
    crackn=fnoise(n,1.25,1,46,seed+7,lo=14); crack=smooth(2.35,3.1,crackn+late*.35)
    fresh=mix(np.broadcast_to(lin(tint[0]),(n,n,3)),np.broadcast_to(lin(tint[1]),(n,n,3)),np.clip(late*.75+.12*var+.1,0,1))
    grey=mix(np.broadcast_to(lin(tint[2]),(n,n,3)),np.broadcast_to(lin(tint[3]),(n,n,3)),np.clip(late*.6+.12*fib+.2,0,1))
    c=mix(fresh,grey,np.clip(weather+.22*big+.16*stain,0,1)); c=c*(1+.10*fib+.07*fib2+.10*var)[...,None]
    c=mix(c,np.broadcast_to(lin([.13,.085,.055]),c.shape),kn*.82); c*=(1-.35*smooth(.6,2.2,stain))[...,None]; c*=(1-.82*crack)[...,None]
    h=-late*.0+late*.5+fib*.17+fib2*.08-crack*3.4+var*.2-kn*.4
    ro=np.clip(.80-.10*late+.05*fib+.1*crack-.06*big,.4,1)
    save(name+'_c',srgb(c),86); save(name+'_n',normal(h,1.15),88); save(name+'_r',ro,80)
wood('plank',11,23,.62,([.50,.405,.30],[.345,.255,.175],[.485,.45,.405],[.315,.285,.25]))
wood('beam',42,17,.30,([.345,.265,.195],[.215,.155,.11],[.345,.305,.26],[.205,.175,.145]),3)
# 石：細かい割れとしみ
a=fnoise(n,2.3,seed=70); b=fnoise(n,1.5,seed=71,lo=20); c0=fnoise(n,3,seed=72); pit=smooth(1.5,2.6,fnoise(n,1.2,seed=73,lo=40))
c=mix(np.broadcast_to(lin([.52,.49,.44]),(n,n,3)),np.broadcast_to(lin([.33,.315,.29]),(n,n,3)),smooth(-1.2,1.2,a)); c=mix(c,np.broadcast_to(lin([.50,.40,.28]),c.shape),smooth(.5,2,c0)*.55)*(1+.11*b)[...,None]*(1-.5*pit)[...,None]
lich=smooth(1.15,1.6,fnoise(n,2.1,seed=75,lo=5)+.25*b); c=mix(c,np.broadcast_to(lin([.60,.61,.50]),c.shape),lich*.55)
save('stone_c',srgb(c),84); save('stone_n',normal(a*2.2+b*.8-pit*2.4+lich*.35,1.),86)
# 布：あや織り（作業着・麻袋に共用。白っぽく作り 色は かける）
m=1024; yy,xx=np.mgrid[0:m,0:m]/m; k=96
wy=fnoise(m,2.2,seed=80)*.0011; wx=fnoise(m,2.2,seed=81)*.0011; X=(xx+wx)*k; Y=(yy+wy)*k
warp=np.abs(np.sin(np.pi*X)); weft=np.abs(np.sin(np.pi*Y)); over=((np.floor(X)+np.floor(Y))%2)
hh=np.where(over>0,warp**.6*(.55+.45*weft),weft**.6*(.55+.45*warp)); sl=fnoise(m,1.3,1,30,82,lo=10)*.5+fnoise(m,1.3,30,1,83,lo=10)*.5
v=.62+.30*hh+.05*sl+.05*fnoise(m,2.5,seed=84); save('cloth_c',np.repeat(np.clip(v,0,1)[...,None],3,2),82); save('cloth_n',normal(hh*2.6+sl*.5,1.),84)
# さびた鉄
a=fnoise(m,2.4,seed=90); b=fnoise(m,1.4,seed=91,lo=10); rust=smooth(-1.2,1.3,a+.45*b)
c=mix(np.broadcast_to(lin([.30,.30,.31]),(m,m,3)),np.broadcast_to(lin([.27,.165,.105]),(m,m,3)),rust); c=mix(c,np.broadcast_to(lin([.135,.08,.055]),c.shape),smooth(.4,2,b)*rust)
save('metal_c',srgb(c*(1+.1*b)[...,None]),84); save('metal_n',normal(rust*2.0+b*rust*1.6+b*.25,1.),84); save('metal_rm',np.stack([np.zeros((m,m)),np.clip(.36+.5*rust+.04*b,0,1),1-rust],-1),84)
# 藁1本の表面：たての すじ・ふし・しみ（横=まわり、縦=長さ）
s=fnoise(512,1.1,1,60,95,lo=6); s2=fnoise(512,2,3,6,96); yy=np.mgrid[0:512,0:512][0]/512; nd=np.exp(-((yy-.27)/.008)**2)+np.exp(-((yy-.74)/.008)**2)
c=np.stack([.80+.075*s+.06*s2,.80+.08*s+.06*s2,.80+.085*s+.06*s2],-1)*(1-.42*np.clip(nd,0,1))[...,None]; sp=smooth(1.9,2.6,fnoise(512,1.6,1,3,97,lo=8)); c*=(1-.4*sp)[...,None]
save('straw_c',c,86); save('straw_n',normal(s*.9+nd*3,1.),86)
