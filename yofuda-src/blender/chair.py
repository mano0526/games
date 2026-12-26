# 卓の いす（Poly Haven、CC0）を 書き出す
import bpy,os;W=os.environ['W'];bpy.ops.wm.read_factory_settings(use_empty=True)
for n in('dining_chair_02','GreenChair_01','chinese_armchair'):
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{W}/ph/{n}/{n}.gltf');L=[o for o in bpy.data.objects if o not in b]
    for o in L:
        if o.type=='MESH':o.data.transform(o.matrix_world);o.parent=None;o.matrix_world.identity();o.name=n
bpy.ops.object.select_all(action='SELECT');bpy.ops.export_scene.gltf(filepath=W+'/rchair.glb',export_yup=True)
