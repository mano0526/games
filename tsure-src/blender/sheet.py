# 部品の 見本：python3 sheet.py 名（kit/名.glb）→ kit/名.jpg
from lib import *
reset();t=sys.argv[1];bpy.ops.import_scene.gltf(filepath=f'{OUT}/{t}.glb');O=[o for o in bpy.data.objects if o.type=='MESH' and not o.name.endswith('_lo')];[bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.name.endswith('_lo')]
O.sort(key=lambda o:o.name);n=6;TX=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/tex.json'))
for m in bpy.data.materials:
    m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];e=TX.get(m.name)
    if e and os.path.exists(f'{S}/tx/{m.name}_d.webp'):
        for s,i,cs in(('d','Base Color','sRGB'),('n','Normal','Non-Color')):
            if s=='n' and m.name in('ice','snow'):continue
            x=m.node_tree.nodes.new('ShaderNodeTexImage');x.image=bpy.data.images.load(f'{S}/tx/{m.name}_{s}.webp');x.image.colorspace_settings.name=cs
            if s=='n':
                q=m.node_tree.nodes.new('ShaderNodeNormalMap');m.node_tree.links.new(x.outputs[0],q.inputs['Color']);m.node_tree.links.new(q.outputs[0],b.inputs['Normal'])
            else:
                m.node_tree.links.new(x.outputs[0],b.inputs[i])
                if e.get('leaf'):m.node_tree.links.new(x.outputs[1],b.inputs['Alpha'])
        b.inputs['Alpha'].default_value=1;b.inputs['Metallic'].default_value=e.get('me',0);b.inputs['Roughness'].default_value=.4 if e.get('me') else .85
for i,o in enumerate(O):
    a=bb(o);d=(a.max(0)-a.min(0)).max();k=1.7/d;c=(a.max(0)+a.min(0))/2;o.parent=None;o.matrix_world=Matrix.Translation(((i%n)*2.1,-(i//n)*2.3,0))@Matrix.Scale(k,4)@Matrix.Translation(-V(c))
    bpy.ops.object.text_add(location=((i%n)*2.1-.9,-(i//n)*2.3-.95,-.6));q=bpy.context.object;q.data.body=f'{o.name} {d:.1f}m';q.data.size=.2;q.rotation_euler=(.5,0,0)
r=(len(O)-1)//n+1;sc=bpy.context.scene;cam=link(bpy.data.objects.new('c',bpy.data.cameras.new('c')));sc.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=max(n*2.1,r*2.3*1.35);c=V(((n-1)*1.05,-(r-1)*1.15,0));cam.location=c+V((0,-14,20));cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler()
s=link(bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')));s.data.energy=4;s.rotation_euler=(.7,.35,.3);w=bpy.data.worlds.new('w');w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.42,.55,1);sc.world=w
sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=True;sc.render.resolution_x=1400;sc.render.resolution_y=int(1400*max(.4,min(1.2,r*2.3*.86/(n*2.1))));sc.view_settings.view_transform='AgX';sc.render.image_settings.file_format='JPEG';sc.render.filepath=f'{OUT}/{t}.jpg';bpy.ops.render.render(write_still=True)
