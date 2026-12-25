# 見本の絵： view.py 出力 はば サンプル x,y,z,tx,ty,tz レンズ 明るさ
import bpy,sys,os; from mathutils import Vector
a=sys.argv; S=os.environ['TS']; bpy.ops.wm.open_mainfile(filepath=f'{S}/scene.blend'); sc=bpy.context.scene; q=[float(x) for x in a[4].split(',')]
c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(c); sc.camera=c; c.location=q[:3]; c.rotation_euler=(Vector(q[3:])-Vector(q[:3])).to_track_quat('-Z','Y').to_euler(); c.data.lens=float(a[5]); c.data.clip_end=2000
bpy.data.objects['probe__pv'].hide_render=True; sc.render.engine='CYCLES'; k=sc.cycles; k.samples=int(a[3]); k.use_denoising=True; k.max_bounces=5; k.transparent_max_bounces=16; sc.render.resolution_x=int(a[2]); sc.render.resolution_y=int(a[2])*9//16; sc.view_settings.view_transform='AgX'; sc.view_settings.exposure=float(a[6]); sc.render.filepath=a[1]; bpy.ops.render.render(write_still=True)
