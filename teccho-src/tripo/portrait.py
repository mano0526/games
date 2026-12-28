# 人の 顔写真（選択・試合中・ウルト・結果で 使う）：python3 portrait.py 名前,… teccho 出力先 [大きさ] [枚数] → 名前_f.webp（すきとおる 背景）
# 公開している 体（teccho/h/）から Cycles で 撮る。体か 色を 変えたら 撮り直して model.js の MV_ を 上げる
import bpy,sys,json,math,numpy as np
from mathutils import Vector
a=sys.argv[1:];H,OUT=a[1]+'/h/',a[2];R=int(a[3]) if len(a)>3 else 768;SP=int(a[4]) if len(a)>4 else 96
RIM={'kairi':(1,.45,.18),'nagisa':(.2,.85,.8),'shion':(.5,.4,1),'iwato':(1,.72,.25),'hibari':(1,.35,.55)}
YAW={'kairi':16,'nagisa':-16,'shion':16,'iwato':-16,'hibari':16}
for k in a[0].split(','):
    J=json.load(open(H+k+'.json'));B=open(H+k+'.bin','rb').read();n=J['n'];p=0
    pos=np.frombuffer(B,np.int16,n*4,0).reshape(-1,4)[:,:3]/32767*J['s'];nor=np.frombuffer(B,np.int16,n*4,n*8).reshape(-1,4)[:,:3]/32767;uv=np.frombuffer(B,np.uint16,n*2,n*16).reshape(-1,2)/65535
    F=np.frombuffer(B,np.uint16 if J['w']==2 else np.uint32,J['f'],n*28).reshape(-1,3).astype(int)
    P=np.c_[pos[:,0],-pos[:,2],pos[:,1]];N=np.c_[nor[:,0],-nor[:,2],nor[:,1]]
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
    m=bpy.data.meshes.new(k);m.from_pydata(P.tolist(),[],F.tolist());u=m.uv_layers.new();t=uv[F.ravel()].copy();t[:,1]=1-t[:,1];u.data.foreach_set('uv',t.ravel().astype(np.float32));m.normals_split_custom_set_from_vertices((N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)).tolist())
    o=bpy.data.objects.new(k,m);S.collection.objects.link(o)
    M=bpy.data.materials.new(k);M.use_nodes=True;T=M.node_tree;b=T.nodes['Principled BSDF'];L=T.links.new
    c=T.nodes.new('ShaderNodeTexImage');c.image=bpy.data.images.load(H+k+'_c.webp');d=T.nodes.new('ShaderNodeTexImage');d.image=bpy.data.images.load(H+k+'_n.webp');d.image.colorspace_settings.name='Non-Color';s=T.nodes.new('ShaderNodeSeparateColor');L(d.outputs[0],s.inputs[0])
    ao=T.nodes.new('ShaderNodeMix');ao.data_type='RGBA';ao.blend_type='MULTIPLY';ao.inputs[0].default_value=.35;L(c.outputs[0],ao.inputs[6]);L(s.outputs[2],ao.inputs[7]);L(ao.outputs[2],b.inputs['Base Color']);L(s.outputs[0],b.inputs['Roughness'])
    g=T.nodes.new('ShaderNodeMath');g.operation='GREATER_THAN';g.inputs[1].default_value=.85;L(s.outputs[1],g.inputs[0]);L(g.outputs[0],b.inputs['Metallic']);m.materials.append(M)
    top=P[:,2].max();fc=P[(P[:,2]>top-.26)&(abs(P[:,0])<.08)];q=np.array([0,fc[:,1].mean(),top-.17])
    fr=-1 if N[(P[:,2]<.1)][:,1].size and P[P[:,2]<.06][:,1].mean()<P[(P[:,2]>.9)&(P[:,2]<1.1)&(abs(P[:,0])<.15)][:,1].mean() else 1   # つま先の 向き＝前
    y=math.radians(YAW[k]);D=2.3;at=Vector(q);C=bpy.data.cameras.new('c');C.lens=50;C.sensor_width=36
    C.angle=2*math.atan(.25/D);co=bpy.data.objects.new('c',C);S.collection.objects.link(co);S.camera=co
    f=lambda ang,dist,h:at+Vector((math.sin(ang)*dist,fr*math.cos(ang)*dist,h))
    look=lambda ob,to:setattr(ob,'rotation_euler',(Vector(to)-ob.location).to_track_quat('-Z','Y').to_euler())
    aim=at+Vector((0,0,-.03));co.location=f(y,D,-.62 if k=='iwato' else -.08);look(co,aim)
    def lamp(ang,dist,h,e,size,col):
        l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=size;l.color=col;x=bpy.data.objects.new('l',l);S.collection.objects.link(x);x.location=f(ang,dist,h);look(x,at)
    sg=1 if y>0 else -1
    lamp(y+sg*.75,1.6,.75,34,.7,(1,.88,.76));lamp(y-sg*.6,1.7,-.25 if k=='iwato' else .05,20 if k=='iwato' else 14,1.4,(1,.86,.76));lamp(y-sg*2.45,1.3,.45,48,.35,RIM[k]);lamp(y+sg*2.6,1.4,.5,26,.4,(1,.86,.7))
    W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.40,.38,.37,1);W.node_tree.nodes['Background'].inputs[1].default_value=.55
    S.render.engine='CYCLES';S.cycles.samples=SP;S.cycles.use_denoising=True;S.render.film_transparent=True;S.render.resolution_x=S.render.resolution_y=R;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
    S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.render.filepath=f'{OUT}/{k}_f.png';bpy.ops.render.render(write_still=True)
    from PIL import Image,ImageEnhance;i=Image.open(S.render.filepath);al=i.getchannel('A');i=ImageEnhance.Color(i.convert('RGB')).enhance(1.18);i.putalpha(al);i.save(f'{OUT}/{k}_f.webp',quality=88,method=6)
    print(k,'前',fr,'高さ',round(top,3))
