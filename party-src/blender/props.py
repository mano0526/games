# ミニゲームに出てくる物の絵（透ける絵）。 python3 props.py [名前…] → $S/w/pr/名前_番号.png、 python3 props.py pack 出力先
import sys
from arena import *
from arena import _rk
V=Vector
def sph(r,c=(0,0,0),s=(1,1,1),m=None,rot=(0,0,0),n=28):
    o=obj('s',lathe([(.001 if k in(0,n//2) else math.sin(k/(n//2)*math.pi)*r,-math.cos(k/(n//2)*math.pi)*r) for k in range(n//2+1)],n),'T',m,V(c),rot);o.scale=s;return o
def cyl(r,h,c=(0,0,0),rot=(0,0,0),m=None,b=.04,n=40):return bev(obj('c',lathe([(.001,-h/2),(r-b,-h/2),(r,-h/2+b),(r,h/2-b),(r-b,h/2),(.001,h/2)],n),'T',m,V(c),rot),0.001) if 0 else obj('c',lathe([(.001,-h/2),(r-b,-h/2),(r,-h/2+b),(r,h/2-b),(r-b,h/2),(.001,h/2)],n),'T',m,V(c),rot)
def bx(w,d,h,c=(0,0,0),rot=(0,0,0),m=None,b=.05):return bev(obj('b',boxm(w,d,h,-h/2),'T',m,V(c),rot),b,3)
def gold(n='gold',c='#ffc62e'):return mat(n,lambda t:{'Base Color':t.mix(t.ramp(t.noise(1.4,3),.3,.7),srgb(c),srgb('#ffdc6a')),'Metallic':.62,'Roughness':.26,'Normal':bump(t,t.noise(9,3),.06,.02)})
def dark(n='iron2',c='#2b2f3c'):return mat(n,lambda t:{'Base Color':t.mix(t.ramp(t.noise(2.4,4),.4,.7),srgb(c),srgb('#444a5c')),'Metallic':.35,'Roughness':t.m('ADD',.24,t.m('MULTIPLY',t.noise(3,3),.2)),'Coat Weight':.4,'Coat Roughness':.12,'Normal':bump(t,t.noise(5,4),.08,.03)})
def star2d(r1,r2,h,m,c=(0,0,0),rot=(0,0,0),n=5,b=.05):
    p=[(math.sin(k/n*math.pi)*(r2 if k%2 else r1),math.cos(k/n*math.pi)*(r2 if k%2 else r1)) for k in range(2*n)];v=[(x,y,-h/2) for x,y in p]+[(x,y,h/2) for x,y in p];N=2*n;f=[tuple(range(N)),tuple(range(N,2*N))[::-1]]+[(i,N+i,N+(i+1)%N,(i+1)%N) for i in range(N)];return bev(obj('st',mesh('st',v,f,None,False),'T',m,V(c),rot),b,3)
def coin(k,n,star=0):
    a=k/n*math.pi*2;G=lambda n_,c_:mat(n_,lambda t:{'Base Color':srgb(c_),'Metallic':.15,'Roughness':.22,'Coat Weight':.5,'Emission Color':srgb(c_),'Emission Strength':.28});g=G('cg','#ffd23a');g2=G('cg2','#ffa81f');M=Matrix.Rotation(a,4,'Z')@Matrix.Rotation(math.pi/2,4,'X');P=[cyl(1,.26,m=g,b=.09),*[cyl(.80,.02,(0,0,e*.127),m=g2,b=.005) for e in(-1,1)],*[star2d(.60,.27,.10,g,(0,0,e*.15),(0,0,0),b=.03) for e in(-1,1)]]
    for o in P:o.matrix_world=M@o.matrix_basis
def rock(s,col='#9a8b86'):o=obj('u',crag(col,s),'T',None,(0,0,0),(s*.7,.3,s),(1,1,1))
def fuse(z,r,on=1):
    m=flat('fz','#d9c39a',.9);pt=[V((0,0,z)),V((.05,0,z+.18*r)),V((.18*r,0,z+.36*r)),V((.40*r,0,z+.46*r))]
    for a,b in zip(pt,pt[1:]):o=obj('f',lathe([(.055*r,-.02),(.055*r,(b-a).length+.02)],8),'T',m,a);o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    if on:
        fm=mat('spk',lambda t:{'Base Color':(0,0,0),'Emission Color':(1,.62,.12),'Emission Strength':7});star2d(.26*r,.10*r,.08,fm,pt[-1]+V((.05,0,.05)),(.7,0,.2),6,.01)
def bomb(red=0):
    m=dark() if not red else mat('rb',lambda t:{'Base Color':srgb('#d8322a'),'Roughness':.25,'Coat Weight':.5,'Emission Color':(1,.12,.05),'Emission Strength':.9});sph(1,m=m);cyl(.36,.34,(0,0,1.0),m=flat('cap','#b9bdca',.35,.7));fuse(1.15,1.)
def mole(kind=0,hit=0):
    c={0:'#8d6242',1:'#f2b52c',2:'#6d5a86'}[kind]
    fur=mat('fur'+c,lambda t:{'Base Color':t.mix(t.ramp(t.noise(7,4),.35,.7),srgb(c),t.hsv(srgb(c),.5,1.,.72)),'Roughness':.9,'Sheen Weight':.5,'Normal':bump(t,t.noise(16,3,.6),.35,.04)});bel=flat('bel','#f3d3a4',.85);pk=flat('nose','#ff7f9f',.3);bk=flat('eye','#1c1424',.08);wh=flat('wht','#ffffff',.4)
    obj('bd',lathe([(.92,-1.7),(.98,-.8),(.95,0),(.80,.62),(.50,.98),(.20,1.10),(.001,1.12)],36),'T',fur)
    sph(.62,(0,-.60,.02),(1.05,.62,.82),bel);sph(.21,(0,-1.02,.28),(1.2,.9,.9),pk)
    for e in(-1,1):
        if hit:
            for q in(-1,1):bx(.34,.05,.085,(e*.38,-.80,.60),(-.35,q*.75,0),bk,.02)
        else:sph(.165,(e*.38,-.74,.56),(.85,.6,1.25),bk);sph(.055,(e*.38-.05,-.85,.68),(1,1,1),wh)
        sph(.17,(e*.70,.0,.86),(1,.7,1),fur);p=sph(.30,(e*.80,-.62,-.22),(1.,.8,.75),pk if 0 else bel)
        for q in(-1,0,1):sph(.075,(e*.80+q*.15,-.86,-.27),(1,1.3,1),wh)
        bx(.17,.10,.24,(e*.095,-.98,-.10),(0,0,0),wh,.03)
    if kind==0:
        h=flat('hel','#ffd02e',.35);obj('hl',lathe([(.94,.70),(.80,.76),(.74,1.0),(.52,1.28),(.001,1.38)],32),'T',h,(0,.05,0),(-.1,0,0));bx(.22,1.3,.16,(0,.02,1.28),(-.1,0,0),h,.07)
    if kind==1:
        g=gold()
        for k in range(5):a=k/5*6.283-1.57;bx(.28,.1,.5,(math.cos(a)*.42,math.sin(a)*.42,1.28),(0,0,a+1.57),g,.04);sph(.09,(math.cos(a)*.44,math.sin(a)*.44,1.6),m=flat('jw','#ff4d6d',.2))
        obj('cr',lathe([(.5,1.0),(.5,1.2),(.44,1.2),(.44,1.0)],30),'T',g)
    if kind==2:
        sp=flat('spk2','#e9e2f2',.4)
        for k in range(22):
            a=k*2.4;z=.15+.85*(k/22);r=.98*math.sqrt(max(0,1-(z*.82)**2));d=V((math.cos(a)*r,math.sin(a)*r+.12,z*.85))
            if d.y<-.35 and z<.72:continue
            o=obj('sp',lathe([(.15,0),(.001,.62)],10),'T',sp,d*.92);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
def hole(c='#8a5f3c'):
    r=np.random.RandomState(2);so=tinted('hsoil','rocky_terrain_02',.3,c,.8,dirt=.4);obj('hb',lathe([(2.95,-.12),(2.75,.18),(2.35,.42),(1.98,.38),(1.86,.05),(1.8,-1.2)],56,wob=.06,seed=3),'T',so);cyl(1.9,.05,(0,0,-1.1),m=flat('hd','#1d110b',1))
    for k in range(26):a=k/26*6.283+r.normal(0,.1);sph(r.uniform(.12,.30),(math.cos(a)*r.uniform(2.3,2.9),math.sin(a)*r.uniform(2.3,2.9),r.uniform(.15,.38)),(1,1,.7),so,n=10)
def heap():
    so=tinted('snd2','coast_sand_01',.3,'#f3cd86',.85,dirt=.2);obj('hp',lathe([(1.9,-.1),(1.55,.15),(1.0,.62),(.5,.95),(.001,1.05)],48,wob=.09,seed=4),'T',so);w=wood('xw','#b8472f',.9)
    for q in(-1,1):bx(.9,.16,.12,(0,-.15,1.22),(.35,0,q*.75),w,.03)
def dug():
    so=tinted('snd2','coast_sand_01',.3,'#f3cd86',.85,dirt=.2);obj('db',lathe([(2.1,-.1),(1.9,.16),(1.55,.30),(1.3,.12),(1.15,-.5),(.6,-.8),(.001,-.86)],52,wob=.05,seed=6),'T',so)
def stump():
    br=wood('bk','#7d5636',.4);tp=mat('ring',lambda t:(lambda d:{'Base Color':t.mix(t.ramp(t.m('SINE',t.m('MULTIPLY',d,34.)),-.4,.6),srgb('#e3b878'),srgb('#b9834a')),'Roughness':.8})((lambda v:(t.l.new(t.new('ShaderNodeTexCoord').outputs['Object'],v.inputs[0]),v.outputs['Value'])[1])(t.new('ShaderNodeVectorMath',operation='LENGTH'))))
    obj('sb',lathe([(1.35,-.2),(1.12,.12),(1.0,.5),(1.0,.82),(.93,.9)],40,wob=.07,seed=2),'T',br);cyl(.93,.06,(0,0,.88),m=tp,b=.02);lf=flat('stl','#6fbf3c',.7);[sph(.25,(math.cos(a)*1.15,math.sin(a)*1.1,.02),(1,1,.35),lf,n=12) for a in(-2.3,-.9,-1.7,.3)]
def chest(op):
    w=wood('chw','#a8552f',1.1);g=gold();bx(2.6,1.7,1.2,(0,0,.6),m=w,b=.06)
    for x in(-1.05,0,1.05):bx(.22,1.78,1.26,(x,0,.6),m=g,b=.03)
    bx(2.7,1.8,.16,(0,0,1.16),m=g,b=.04);pr=[(-.85,0)]+[(-math.cos(a)*.85,math.sin(a)*.72) for a in np.linspace(0,math.pi,15)]+[(.85,0)]
    def lid(x0,x1,s,m):
        n=len(pr);v=[(x0,y*s,z*s) for y,z in pr]+[(x1,y*s,z*s) for y,z in pr];f=[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)];return obj('ld',mesh('ld',v,f,None,False),'T',m)
    M=Matrix.Translation((0,.85,1.24))@Matrix.Rotation(-1.75 if op else 0,4,'X')@Matrix.Translation((0,-.85,0))
    for a in((-1.3,1.3,1,w),(-1.17,-.94,1.05,g),(.94,1.17,1.05,g),(-.11,.11,1.05,g)):o=lid(*a);o.matrix_world=M
    if op:
        r=np.random.RandomState(1)
        for _ in range(60):o=cyl(.20,.06,(r.uniform(-1.05,1.05),r.uniform(-.62,.62),1.16+r.uniform(0,.35)),(r.uniform(-.7,.7),r.uniform(-.7,.7),0),g,.015,16)
    else:bx(.42,.16,.5,(0,-.92,1.12),m=g,b=.05)
def cannon(k,n):
    a=-math.pi/2+(k/(n-1)-.5)*math.pi*.98;ir=dark('cni','#3a3f52');g=gold();w=wood('cnw','#8a4a30',.8);M=Matrix.Rotation(a,4,'Z');P=[]
    b=obj('br',lathe([(.001,-1.35),(.55,-1.25),(.86,-.9),(.92,-.2),(.78,1.2),(.70,2.6),(.92,2.7),(.96,3.0),(.88,3.15),(.62,3.15),(.56,2.7),(.5,1.5),(.001,1.5)],44),'T',ir);b.matrix_world=M@Matrix.Translation((0,0,1.35))@Matrix.Rotation(math.pi/2-.10,4,'Y')
    for z,r in((-.55,.97),(.8,.90),(1.9,.82)):o=obj('bd',lathe([(r-.04,z-.12),(r+.05,z-.08),(r+.05,z+.08),(r-.04,z+.12)],44),'T',g);o.matrix_world=b.matrix_world.copy()
    for e in(-1,1):
        o=bx(2.3,.24,1.0,(.0,e*.98,.95),m=w);o.matrix_world=M@o.matrix_basis
        o=obj('wh',lathe([(.35,-.14),(.95,-.16),(1.0,-.1),(1.0,.1),(.95,.16),(.35,.14)],36),'T',w,(.2,e*1.24,.95),(math.pi/2,0,0));o.matrix_world=M@o.matrix_basis;o=obj('wg',lathe([(.99,-.13),(1.07,-.1),(1.07,.1),(.99,.13)],36),'T',g,(.2,e*1.24,.95),(math.pi/2,0,0));o.matrix_world=M@o.matrix_basis;o=sph(.30,(.2,e*1.3,.95),(1,.6,1),g);o.matrix_world=M@o.matrix_basis@Matrix.Diagonal((1,.6,1,1))
def dosun(mad=0):
    st=tinted('dst2','rock_face_03',.22,'#a9a2b4',.78,dirt=.35);bk=flat('eye','#1c1424',.08);wh=flat('wht','#ffffff',.4);bx(6,4.4,4.7,(0,0,2.45),m=st,b=.42);d2=tinted('dst3','rock_face_03',.22,'#817a92',.8,dirt=.4);bx(6.3,4.7,.8,(0,0,.45),m=d2,b=.2);bx(6.3,4.7,.8,(0,0,4.6),m=d2,b=.2);ir=dark()
    for e in(-1,1):
        sph(.72,(e*1.25,-2.2,2.7),(1,.35,.95),wh);sph(.34,(e*1.1,-2.45,2.6),(1,.35,1.1),bk);sph(.1,(e*1.1-.12,-2.62,2.78),(1,.5,1),wh);bx(1.8,.35,.42,(e*1.3,-2.42,3.52),(0,-e*.32,0),d2,.12)
        for q in(-1,1):sph(.24,(e*2.6,-2.35,2.5+q*1.45),(1,.5,1),ir)
    if mad:
        bx(2.6,.25,.95,(0,-2.2,1.35),m=bk,b=.2)
        for q in range(4):[bx(.5,.2,.34,(-.9+q*.6,-2.36,1.35+e*.26),m=wh,b=.05) for e in(-1,1)]
    else:bx(1.8,.2,.2,(0,-2.24,1.4),m=bk,b=.08)
def hammer():
    w=wood('hm','#b9834a',.8);r=mat('hmr',lambda t:{'Base Color':srgb('#ee3f34'),'Roughness':.35,'Coat Weight':.4});y=flat('hmy','#ffd02e',.4);cyl(.17,3.2,(0,0,1.5),m=w);cyl(.75,1.7,(0,0,3.2),(0,math.pi/2,0),r,.12);[cyl(.82,.26,(e*.85,0,3.2),(0,math.pi/2,0),y,.08) for e in(-1,1)]
def balloon():
    A=['#ef4a3f','#fff6e4'];v=[];f=[];mi=[];N=48;pr=[(.35,-3.2),(.9,-2.9),(1.9,-1.9),(2.6,-.6),(2.75,.5),(2.4,1.7),(1.5,2.6),(.5,2.98),(.001,3.02)]
    for r,z in pr:v+=[(math.cos(i/N*6.283)*r*(1+.035*abs(math.sin(i/N*6.283*8))),math.sin(i/N*6.283)*r*(1+.035*abs(math.sin(i/N*6.283*8))),z) for i in range(N)]
    for j in range(len(pr)-1):
        for i in range(N):f.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i));mi.append((i//3)%2)
    obj('bl',mesh('bl',v,f,None,True,mi),'T',[flat('b0',A[0],.45),flat('b1',A[1],.5)],(0,0,2.6));w=wood('bk2','#c08a4a',1.6);obj('bs',lathe([(.001,-2.7),(.75,-2.7),(.95,-1.6),(1.02,-1.5),(.86,-1.5),(.68,-2.5),(.001,-2.5)],28),'T',w);rp=flat('rp','#6b4a2a',.9)
    for k in range(6):
        a=k/6*6.283;p=V((math.cos(a)*.9,math.sin(a)*.9,-1.55));q=V((math.cos(a)*.95,math.sin(a)*.95,-.35));o=obj('r',lathe([(.04,0),(.04,(q-p).length)],6),'T',rp,p);o.rotation_euler=(q-p).to_track_quat('Z','Y').to_euler()
def snow():s=snowm();o=sph(1,m=s);bev(o,0.001)
def starp(k,n):o=star2d(1.15,.55,.55,mat('gst',lambda t:{'Base Color':srgb('#ffc928'),'Metallic':.1,'Roughness':.22,'Coat Weight':.6,'Emission Color':srgb('#ffc21a'),'Emission Strength':.45}),b=.16);o.matrix_world=Matrix.Rotation(k/n*math.pi*2/1,4,'Z')@Matrix.Rotation(math.pi/2,4,'X')
# 名前:(形, 何枚, 絵の点, 写す広さ[1BU＝20点], まん中の高さ)
ELEV_=ELEV;EL_={}
P_=dict(coin=(lambda k:coin(k,12),12,128,2.5,0),bomb=(lambda k:bomb(k),2,256,4.2,.55),rock=(lambda k:rock(k),3,256,2.9,0),mole=(lambda k:mole(k%3,k//3),6,256,4.4,.1),hole=(lambda k:hole(),1,320,6.6,0),heap=(lambda k:heap(),1,224,4.4,.3),dug=(lambda k:dug(),1,224,4.6,0),stump=(lambda k:stump(),1,224,3.4,.3),chest=(lambda k:chest(k),2,256,5.6,1.5),cannon=(lambda k:cannon(k,17),17,256,8.4,.7),ball=(lambda k:sph(1,m=dark()),1,128,2.4,0),dosun=(lambda k:dosun(k),2,448,9.4,2.4),hammer=(lambda k:hammer(),1,224,5.2,2.),balloon=(lambda k:balloon(),1,448,8.4,1.4),snowb=(lambda k:snow(),1,128,2.5,0),star=(lambda k:starp(k,12),12,160,3.,0),crate=(lambda k:crate(0,0,.35,1.,0),1,224,3.6,.8))
def go1(n,k):
    fn,N,px,bu,cz=P_[n];reset();COL.clear();lib._as.clear();lib._im.clear();lib._mn.clear();_rk.clear();fn(k);sun(e=3.6);world(k=1.);s=bpy.context.scene;c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=bu;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);s.camera=o;d=V((0,CE,-SE));o.location=V((0,0,cz))-d*50;o.rotation_euler=(math.pi/2-ELEV,0,0)
    s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('TH','1'));s.render.resolution_x=s.render.resolution_y=px;s.render.resolution_percentage=100;s.cycles.samples=24 if Q=='lo' else 90;s.render.film_transparent=True;s.render.image_settings.file_format='OPEN_EXR';s.render.image_settings.color_depth='16';s.render.image_settings.color_mode='RGBA';os.makedirs(f'{S}/w/pr',exist_ok=True);f=f'{S}/w/pr/{n}_{k}.exr';s.render.filepath=f;bpy.ops.render.render(write_still=True)
    import OpenEXR;from PIL import Image;from comp import tone
    a=OpenEXR.File(f).channels();a=(a['RGBA'].pixels if 'RGBA' in a else np.dstack([a[q].pixels for q in 'RGBA'])).astype('f4');al=np.clip(a[...,3:],0,1);rgb=np.where(al>1e-3,a[...,:3]/np.maximum(al,1e-3),0);im=np.clip(tone(np.maximum(rgb,0)*.95),0,1)**.84;Image.fromarray((np.dstack([im,al])*255+.5).astype('uint8'),'RGBA').save(f[:-3]+'png');os.remove(f)
def pack(out):
    from PIL import Image;I=[(n,k,Image.open(f'{S}/w/pr/{n}_{k}.png')) for n in P_ for k in range(P_[n][1]) if os.path.exists(f'{S}/w/pr/{n}_{k}.png')];I.sort(key=lambda q:-q[2].height);W=2048;x=y=h=0;pos=[]
    for n,k,i in I:
        if x+i.width>W:x=0;y+=h;h=0
        pos.append((n,k,x,y,i));x+=i.width;h=max(h,i.height)
    A=Image.new('RGBA',(W,y+h));T={}
    for n,k,x,y,i in pos:A.paste(i,(x,y));T.setdefault(n,dict(w=i.width,u=P_[n][3]*20,cy=round(P_[n][4]*math.cos(EL_.get(n,ELEV_))*20,2),f={}))['f'][k]=[x,y]
    for n in T:T[n]['f']=[T[n]['f'][k] for k in sorted(T[n]['f'])]
    import json;A.save(out+'/props.webp',quality=88,alpha_quality=92,method=6);json.dump(T,open(out+'/props.json','w'),separators=(',',':'));print(A.size,os.path.getsize(out+'/props.webp')//1024,'KB')
if __name__=='__main__':
    if sys.argv[1]=='pack':pack(sys.argv[2])
    else:
        for n in sys.argv[1:]:
            t=time.time()
            for k in range(P_[n][1]):go1(n,k)
            print('できた',n,round(time.time()-t),flush=True)
