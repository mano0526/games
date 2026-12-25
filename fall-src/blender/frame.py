# 盤面の わくと、まん中の 台。  python frame.py 出力先 名前(f0..f3,mid) [点の数/マス]
import sys,os,runpy,math
OUT,NAME=sys.argv[1],sys.argv[2];PX=int(sys.argv[3]) if len(sys.argv)>3 else 64
sys.argv=['pieces.py',OUT,'none'];P=runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pieces.py'));import bpy
from mathutils import Vector
s=P['reset']();lin=P['lin'];nodes=P['nodes'];col=s.collection
def rr(x0,y0,x1,y1,r,k=8):
    p=[]
    for cx,cy,a in((x1-r,y1-r,0),(x0+r,y1-r,90),(x0+r,y0+r,180),(x1-r,y0+r,270)):
        for i in range(k+1):t=math.radians(a+90*i/k);p.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return p
def curve(loops,ext,bev,z=0,fill='BOTH'):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='2D' if fill else '3D';c.resolution_u=1
    if fill:c.fill_mode=fill;c.extrude=ext
    c.bevel_depth=bev;c.bevel_resolution=5
    for L in loops:
        sp=c.splines.new('POLY');sp.points.add(len(L)-1);sp.use_cyclic_u=True
        for i,(x,y) in enumerate(L):sp.points[i].co=(x,y,0,1)
    o=bpy.data.objects.new('c',c);o.location.z=z;col.objects.link(o);return o
def smooth(o):
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');bpy.ops.object.shade_auto_smooth(angle=.7);o.select_set(False);return o
def mat(o,c,rough,metal=0,coat=.6,sss=0):
    t,b=nodes(o);N,L=t.nodes,t.links;g=N.new('ShaderNodeNewGeometry');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.55;n.inputs['Detail'].default_value=5;L.new(g.outputs['Position'],n.inputs[0]);r=N.new('ShaderNodeValToRGB')
    k=lin(c);r.color_ramp.elements[0].position=.25;r.color_ramp.elements[1].position=.75;r.color_ramp.elements[0].color=tuple(x*.78 for x in k[:3])+(1,);r.color_ramp.elements[1].color=k;L.new(n.outputs[0],r.inputs[0])
    ao=N.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.35;L.new(r.outputs[0],ao.inputs[0]);mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.6;L.new(ao.outputs[0],mx.inputs[7]);L.new(r.outputs[0],mx.inputs[6]);L.new(mx.outputs[2],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12;b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Scale'].default_value=.2
def bolt(x,y,z,r=.13):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=r,location=(x,y,z));o=bpy.context.object;o.scale.z=.45;bpy.ops.object.shade_smooth();mat(o,'#e8b25a',.28,1,0)
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+r*.42));q=bpy.context.object;q.scale=(r*1.3,r*.22,r*.16);q.rotation_euler.z=x*1.7+y;mat(q,'#7a5220',.5,1,0)
COL={'f0':'#ff5a5f','f1':'#3f86ff','f2':'#36c275','f3':'#ffb52e'}
if NAME!='mid':
    W,H=11.6,23.8;x0,y0=-5.8,-11.9;bx,by=-5,-11.2      # 盤面の 左下
    bw=[rr(bx,by,bx+10,by+20,.28)];tw=[rr(bx,by+20.7,bx+10,by+22.3,.4)]
    a=smooth(curve([rr(x0+.12,y0+.12,-x0-.12,-y0-.12,1.0)]+bw+tw,.16,.13));mat(a,'#fff3df',.32,0,.8,.12)
    for L,z in((bw[0],.26),(tw[0],.26)):b=smooth(curve([L],0,.075,z,None));mat(b,'#f0b860',.25,1,0)
    c=COL[NAME]
    for sx in(-1,1):
        o=smooth(curve([rr(sx*5.37-.16,by+1.2,sx*5.37+.16,by+18.8,.15)],.05,.05,.27));mat(o,c,.2,0,1,.3)
    for sx in(-1,1):
        for y in(by+.35,by+19.9,by+22.2):bolt(sx*5.37,y,.30)
    o=smooth(curve([rr(-2.2,by+20.2,2.2,by+20.5,.14)],.05,.05,.27));mat(o,c,.2,0,1,.3)
else:
    W,H=7.6,21.4;x0,y0=-3.8,-10.7;ws=[]
    for sx in(-1,1):
        xa,xb=(-3.35,-.25) if sx<0 else (.25,3.35)
        ws+=[rr(xa,-1.9,xb,9.2,.45),rr(xa,-5.3,xb,-2.6,.45),rr(xa,-10.2,xb,-6.0,.45)]
    a=smooth(curve([rr(x0+.12,y0+.12,-x0-.12,-y0-.12,1.0)]+ws,.14,.12));mat(a,'#fff3df',.32,0,.8,.12)
    for L in ws:b=smooth(curve([L],0,.06,.24,None));mat(b,'#f0b860',.25,1,0)
    for sx in(-1,1):
        for y in(-10.35,10.3):bolt(sx*3.3,y,.27,.12)
s.camera.data.ortho_scale=max(W,H);s.camera.location=(0,0,30);s.render.resolution_x=round(W*PX);s.render.resolution_y=round(H*PX);s.cycles.samples=48;s.render.threads=2
# 灯りを 大きさに合わせて 引きのばす
for o in bpy.data.objects:
    if o.type=='LIGHT':o.location*=9;o.data.size*=7;o.data.size_y*=7;o.data.energy*=62
s.render.filepath=f'{OUT}/{NAME}.png';bpy.ops.render.render(write_still=True)
