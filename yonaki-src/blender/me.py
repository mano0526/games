# 店主の 手と そで：そでは 布の計算を した形に、手は くぼみの 影を 焼く
# S=… MH=… python me.py prep → S=… python fold.py mec → python me.py out
import bpy, sys, os, json, numpy as np
S = os.environ['S']; sc = bpy.context.scene
def sel(L): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]
if sys.argv[1] == 'prep':
    bpy.ops.wm.open_mainfile(filepath=S + '/ppl/me.blend'); L = [bpy.data.objects['sleeveL'], bpy.data.objects['sleeveR']]; sel(L); bpy.ops.object.join(); o = L[0]; o.name = 'cloth'; m = o.modifiers.new('s', 'SUBSURF'); m.levels = 1; o.modifiers.move(len(o.modifiers) - 1, 0); bpy.ops.object.modifier_apply(modifier='s'); print(len(o.data.vertices)); bpy.ops.wm.save_as_mainfile(filepath=S + '/ppl/mec.blend')
else:
    bpy.ops.wm.open_mainfile(filepath=S + '/ppl/mec.blend'); sc = bpy.context.scene; o = bpy.data.objects['cloth']; d = np.load(S + '/fold/mec_d.npy'); X = np.zeros(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', X); o.data.vertices.foreach_set('co', (X.reshape(-1, 3) + d * 1.0).astype('f4').ravel()); o.data.update()
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.use_denoising = False; sc.world = sc.world or bpy.data.worlds.new('w'); sc.world.light_settings.distance = .035; sc.render.bake.margin = 12; k = bpy.data.objects['skin']; im = bpy.data.images.new('ao', 1024, 1024, float_buffer=True); m = k.data.materials[0]; nt = m.node_tree; b = nt.nodes.new('ShaderNodeOutputMaterial') if not nt.nodes else None; nd = nt.nodes.new('ShaderNodeTexImage'); nd.image = im; nt.nodes.active = nd; o.hide_render = True; sel([k]); bpy.ops.object.bake(type='AO'); q = np.zeros(1024 * 1024 * 4, 'f4'); im.pixels.foreach_get(q); a = q.reshape(1024, 1024, 4)[::-1, :, 0]; np.save(S + '/fold/me_ao.npy', a.astype('f2')); print('AO', a[a > 0].mean())
    o.name = 'sleeve'; [x.node_tree.nodes.clear() for x in bpy.data.materials]; bpy.ops.export_scene.gltf(filepath=S + '/ppl/me.glb', export_format='GLB', export_yup=True, export_skins=True, export_animations=False, export_normals=True); print(os.path.getsize(S + '/ppl/me.glb') >> 10, 'KB')
