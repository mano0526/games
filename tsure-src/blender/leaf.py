# 葉・花・草の 1まいの 絵（4×4 ます、2048）：スキャンの 葉や 花を ならべて 平行に 撮る → $S/tx/leaf_d.webp・leaf_n.webp
from lib import *
import cv2
reset();sc=bpy.context.scene;C=512
def mats():
    for m in bpy.data.materials:
        if m.get('done'):continue
        m['done']=1;m.use_nodes=True;nt=m.node_tree;im=[n for n in nt.nodes if n.type=='TEX_IMAGE' and n.image];f=lambda *k:next((n for n in im if any(q in (n.image.filepath+n.image.name).lower() for q in k)),None)
        d=f('diff','col');a=f('alpha','opac');out=next((n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'),None) or nt.nodes.new('ShaderNodeOutputMaterial')
        e=nt.nodes.new('ShaderNodeEmission');ao=nt.nodes.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.10;ao.samples=8
        g=nt.nodes.new('ShaderNodeMath');g.operation='MULTIPLY_ADD';g.inputs[1].default_value=.62;g.inputs[2].default_value=.38;nt.links.new(ao.outputs['AO'],g.inputs[0])
        t=TINT.get(m.name.split('.')[0]);h=nt.nodes.new('ShaderNodeMix');h.data_type='RGBA';h.blend_type='MULTIPLY';h.inputs[0].default_value=1
        src=None
        if d:src=d.outputs[0]
        if t and src:src=t(nt,src)
        if src:nt.links.new(src,h.inputs[6])
        nt.links.new(g.outputs[0],h.inputs[7]);nt.links.new(h.outputs[2],e.inputs[0])
        if a:
            tr=nt.nodes.new('ShaderNodeBsdfTransparent');mx=nt.nodes.new('ShaderNodeMixShader');nt.links.new(a.outputs[0],mx.inputs[0]);nt.links.new(tr.outputs[0],mx.inputs[1]);nt.links.new(e.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],out.inputs[0])
        else:nt.links.new(e.outputs[0],out.inputs[0])
def pinkish(nt,s):# 桃色の 花 → うすい 桜色（緑の 葉は そのまま）
    q=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(s,q.inputs[0]);m=nt.nodes.new('ShaderNodeMath');m.operation='SUBTRACT';nt.links.new(q.outputs[2],m.inputs[0]);nt.links.new(q.outputs[1],m.inputs[1]);k=nt.nodes.new('ShaderNodeMath');k.operation='MULTIPLY';k.use_clamp=True;k.inputs[1].default_value=6;nt.links.new(m.outputs[0],k.inputs[0])
    r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.62,.16,.24,1);r.color_ramp.elements[1].color=(1,.82,.84,1);r.color_ramp.elements[1].position=.62;nt.links.new(q.outputs[0],r.inputs[0]);x=nt.nodes.new('ShaderNodeMix');x.data_type='RGBA';nt.links.new(k.outputs[0],x.inputs[0]);nt.links.new(s,x.inputs[6]);nt.links.new(r.outputs[0],x.inputs[7]);return x.outputs[2]
TINT={'periwinkle_plant':pinkish}
def objs(n):
    with bpy.data.libraries.load(f'{PH}/m/{n}/{n}.blend') as (a,b):return list(a.objects)
def get(n,ob):
    o=ph(n,[ob])[0];a=bb(o);setv(o,a-[(a[:,0].max()+a[:,0].min())/2,(a[:,1].max()+a[:,1].min())/2,a[:,2].min()]);return o
def inst(o,loc,rot=(0,0,0),s=1):q=copy(o);q.matrix_world=Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4()@Matrix.Scale(s,4);return q
cam=link(bpy.data.objects.new('c',bpy.data.cameras.new('c')));sc.camera=cam;cam.data.type='ORTHO';cam.data.clip_end=100
sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=C;sc.view_settings.view_transform='Standard';sc.render.image_settings.color_mode='RGBA';sc.cycles.transparent_max_bounces=24
w=bpy.data.worlds.new('w');sc.world=w
A=np.zeros((C*4,C*4,4),'f4')
def shot(cell,objs_,size,side=1,cz=None):
    mats()
    for o in bpy.data.objects:
        if o.type=='MESH':o.hide_render=o not in objs_
    cam.data.ortho_scale=size
    if side:cam.location=(0,-20,size/2-.01 if cz is None else cz);cam.rotation_euler=(math.pi/2,0,0)
    else:cam.location=(0,0,20);cam.rotation_euler=(0,0,0)
    f=f'{S}/leaf{cell}.png';sc.render.filepath=f;bpy.ops.render.render(write_still=True);im=cv2.imread(f,-1).astype('f4')/255;y,x=divmod(cell,4);A[y*C:(y+1)*C,x*C:(x+1)*C]=im;print('ます',cell,round(float((im[...,3]>.5).mean()),2),flush=True)
R=random.Random(4)
# 0,1 桜の ふさ：花（日日草の 花だけ）を まるく あつめる
pw=[x for x in objs('periwinkle_plant') if 'LOD' in x];print(sorted(pw)[:12])
def flowers_only():# 絵の ますから 花びらの 面だけ のこす
    o=get('periwinkle_plant',[x for x in pw if '06_LOD0' in x][0]);return o
im=cv2.imread(f'{PH}/m/periwinkle_plant/textures/periwinkle_plant_diff_2k.jpg');al=cv2.imread(f'{PH}/m/periwinkle_plant/textures/periwinkle_plant_opacity_2k.png',0)
def crop(name,x0,y0,x1,y1,m):# 絵の 一部を 1まいの 板に
    k=(x1-x0)/2048;h=(y1-y0)/(x1-x0);v=[(-.5,-.5*h,0),(.5,-.5*h,0),(.5,.5*h,0),(-.5,.5*h,0)];n=6;vs=[];fs=[];uv=[]
    for j in range(n+1):
        for i in range(n+1):u,q=i/n-.5,j/n-.5;vs.append((u,q*h,.32*(u*u+q*q)))
    for j in range(n):
        for i in range(n):
            f=(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i);fs.append(f)
            for a in f:c=a%(n+1)/n;d=a//(n+1)/n;uv.append(((x0+(x1-x0)*c)/2048,1-(y1-(y1-y0)*d)/2048))
    o=mesh(name,vs,fs,None,uv);o.data.materials.append(m);return o
base=get('periwinkle_plant',sorted(pw)[0]);PM=base.data.materials[0]
k=2048/360;fl1=crop('f1',int(103*k),int(86*k),int(192*k),int(178*k),PM);fl2=crop('f2',int(285*k),int(212*k),int(350*k),int(278*k),PM);lf=crop('l1',int(120*k),int(285*k),int(222*k),int(352*k),PM)
def ball(seed,n,r,nl):
    q=random.Random(seed);L=[]
    for i in range(n):
        d=V((q.gauss(0,1),q.gauss(0,1),q.gauss(0,1)*.8)).normalized();p=d*r*(.45+.55*q.random()**.5);e=(d+V((0,-.6,0))).to_track_quat('Z','Y').to_euler();o=inst(q.choice([fl1,fl1,fl2]),p,e,q.uniform(.17,.24)*r*1.5);L.append(o)
    for i in range(nl):
        d=V((q.gauss(0,1),q.gauss(0,1),q.gauss(0,1))).normalized();L.append(inst(lf,d*r*.95,(d+V((0,-.5,0))).to_track_quat('Z','Y').to_euler(),.26*r))
    return L
shot(0,ball(1,170,.44,7),1.0,cz=0);shot(1,ball(5,120,.42,14),1.0,cz=0)
# 2,3 みどりの 枝先
ts=lambda c:get('tree_small_02',f'tree_small_02_leaves_{c}_LOD0')
def spray(seed,n,src,r,s=1):
    q=random.Random(seed);L=[]
    for i in range(n):
        a=q.uniform(-2.4,2.4);d=V((math.sin(a),q.uniform(-.5,.5),math.cos(a)*.8+.1)).normalized();o=q.choice(src);L.append(inst(o,d*r*q.uniform(.1,.62),(q.uniform(-.5,.5)+math.pi/2,q.uniform(-.4,.4),a+math.pi*0),s))
    return L
gl=[ts(c) for c in 'abcd'];shot(2,spray(2,40,gl,.30),.60,cz=.12);shot(3,spray(7,30,gl,.30),.60,cz=.12)
# 4 しだ（横から）5 しだの 葉 1まい 6,7 草むら
o=get('fern_02','fern_02_b');shot(4,[o],1.0)
jc=get('jacaranda_tree','jacaranda_tree_leaves_d_LOD0');shot(5,[jc],max(jc.dimensions[:2])*1.02,0)
G=[get('grass_medium_02','grass_medium_02_'+c) for c in 'abcde'];q=random.Random(3)
def tuft(seed,n,w):q=random.Random(seed);return [inst(q.choice(G[1:]),((q.random()-.5)*w,q.uniform(-.2,.2),0),(0,0,q.random()*6),q.uniform(.8,1.15)) for _ in range(n)]
shot(6,tuft(1,13,.34),.50);shot(7,tuft(2,13,.40),.62)
# 8〜11 花の むれ
def field(cell,name,obs,n,w,size,sc_=1,grass=5,seed=1):
    q=random.Random(seed);O=[get(name,x) for x in obs];L=[inst(q.choice(O),((q.random()-.5)*w,q.uniform(-.15,.15),0),(0,0,q.random()*6),sc_*q.uniform(.8,1.15)) for _ in range(n)]+[inst(q.choice(G[1:]),((q.random()-.5)*w*1.2,q.uniform(-.1,.25),0),(0,0,q.random()*6),q.uniform(.45,.75)) for _ in range(grass)];shot(cell,L,size)
def pick(n,*k):
    L=objs(n);r=[x for x in L if any(q in x for q in k)];print(n,L[:14]);return r or L[:3]
field(8,'periwinkle_plant',sorted([x for x in pw if 'LOD1' in x]),11,.42,.52,1.25)
field(9,'flower_heliophila',['flower_heliophila_medium_LOD1','flower_heliophila_small_LOD1'],6,.2,.40,.8)
field(10,'celandine_01',['celandine_01_geonodes_b_LOD0','celandine_01_geonodes_c_LOD0','celandine_01_geonodes_d_LOD0'],8,.34,.46,1.1,2)
field(11,'dandelion_01',pick('dandelion_01','LOD0'),8,.24,.34,1.,4)
# 12,13 たれる つる（葉を たての 線に そって）14 しげみ 15 花びら
def hang(seed,flower):
    q=random.Random(seed);L=[]
    for s in range(5):
        x=(s-2)*.16+q.uniform(-.04,.04);ln=q.uniform(.6,1.0);n=int(ln*62)
        for i in range(n):
            z=.5-i/62*1.;L.append(inst(fl2 if flower and q.random()<.45 else lf,(x+.05*math.sin(i*.25+s)+q.uniform(-.05,.05),q.uniform(-.05,.05),z),(math.pi/2+q.uniform(-.7,.7),q.uniform(-.8,.8),q.uniform(-1,1)),q.uniform(.07,.11)*(1-.4*i/n)))
    return L
shot(12,hang(1,0),1.0,cz=0);shot(13,hang(2,1),1.0,cz=0)
bl=[get('island_tree_02',f'island_tree_leaves_{c}_LOD0') for c in 'abc'];shot(14,spray(9,60,bl,.42),.66,cz=.10)
shot(15,[inst(fl1,(0,0,.5),(math.pi/2,0,0),.9)],1.0)
# 形の 外へ 色を のばす
lin=lambda a:np.where(a<.04045,a/12.92,((a+.055)/1.055)**2.4);srgb=lambda a:np.where(a<.0031308,a*12.92,1.055*np.clip(a,1e-8,None)**(1/2.4)-.055)
al=A[...,3];d=lin(A[...,:3]);w_=(al>.5).astype('f4')[...,None];q=d*w_;ww=w_.copy()
for k in(2,5,14,40,110):
    a_=cv2.GaussianBlur(q,(0,0),k);b_=cv2.GaussianBlur(ww[...,0],(0,0),k)[...,None];h_=(ww<.5)&(b_>1e-4);q=np.where(h_,a_/np.maximum(b_,1e-4),q);ww=np.where(h_,1,ww)
out=np.dstack([np.clip(srgb(q),0,1),al]);cv2.imwrite(f'{S}/tx/leaf_d.webp',(out*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,86])
g=cv2.GaussianBlur(q.mean(2),(0,0),1.2)*al;gx=(np.roll(g,-1,1)-np.roll(g,1,1))*2.2;gy=(np.roll(g,-1,0)-np.roll(g,1,0))*2.2;l=np.sqrt(gx*gx+gy*gy+1);N=np.dstack([np.full_like(g,.62),gy/l*.5+.5,-gx/l*.5+.5]);cv2.imwrite(f'{S}/tx/leaf_n.webp',(np.clip(cv2.resize(N.astype('f4'),(1024,1024)),0,1)*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,82])
bg=np.full((C*4,C*4,3),.35,'f4');v=out[...,:3]*al[...,None]+bg*(1-al[...,None]);cv2.imwrite(f'{S}/m.jpg',(cv2.resize(v,(1400,1400),interpolation=cv2.INTER_AREA)*255).astype('u1'))
