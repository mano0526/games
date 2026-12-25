# ラーメンの 見本写真（Cycles）
import bpy, os, sys, math; from mathutils import Vector
S = os.environ['S']; bpy.ops.wm.open_mainfile(filepath=f'{S}/food.blend'); sc = bpy.context.scene; use = sys.argv[2].split(','); 
for o in bpy.data.objects: o.hide_render = o.name not in use
m = bpy.data.materials.new('soup'); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.62, .26, .07, 1); b.inputs['Transmission Weight'].default_value = .9; b.inputs['Roughness'].default_value = .02; b.inputs['IOR'].default_value = 1.33
bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.0932, depth=.0005, location=(0, 0, .0705)); bpy.context.object.data.materials.append(m)
for m in bpy.data.materials:
    N = m.node_tree.nodes; b = N.get('Principled BSDF')
    if b and m.name not in ('soup',):
        a = N.new('ShaderNodeVertexColor'); a.layer_name = 'col'; l = b.inputs['Base Color'].links; x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1
        if l: m.node_tree.links.new(l[0].from_socket, x.inputs[6])
        else: x.inputs[6].default_value = b.inputs['Base Color'].default_value
        m.node_tree.links.new(a.outputs[0], x.inputs[7]); m.node_tree.links.new(x.outputs[2], b.inputs['Base Color'])
bpy.ops.mesh.primitive_plane_add(size=2); g = bpy.data.materials.new('g'); bpy.context.object.data.materials.append(g); b = g.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.12, .06, .03, 1); b.inputs['Roughness'].default_value = .4
for p, e, c, s in (((-.4, .5, .7), 9, (1, .72, .45), .12), ((.6, -.2, .5), 3, (.8, .88, 1), .3)): L = bpy.data.lights.new('l', 'AREA'); L.energy = e; L.color = c; L.size = s; o = bpy.data.objects.new('l', L); o.location = p; o.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.05, .045, .04, 1); k = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(k); sc.camera = k; k.location = (.04, -.30, .30); k.rotation_euler = (Vector((0, -.004, .055)) - k.location).to_track_quat('-Z', 'Y').to_euler(); k.data.lens = 58; k.data.clip_start = .01; sc.cycles.samples = 40; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 8; sc.render.resolution_x = 1000; sc.render.resolution_y = 750; sc.view_settings.view_transform = 'AgX'; sc.view_settings.exposure = .6; sc.render.image_settings.file_format = 'JPEG'; sc.render.filepath = sys.argv[1]; bpy.ops.render.render(write_still=True)
