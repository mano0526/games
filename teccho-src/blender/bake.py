# 間接光の焼きこみ： bake.py lm|pv サンプル … 太陽と作業灯の「直接の光」は ゲーム側で その場で計算するので ここには入れない
import bpy,sys,os,numpy as np,time; S=os.environ['TS']; W=sys.argv[1]; X=os.environ.get('TOD',''); SPP=int(sys.argv[2]); R=int(os.environ.get('LMR',4096)); t0=time.time()
bpy.ops.wm.open_mainfile(filepath=f'{S}/scene.blend'); sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.samples=SPP; c.max_bounces=5; c.diffuse_bounces=4; c.glossy_bounces=1; c.transparent_max_bounces=6; c.sample_clamp_indirect=4; c.caustics_reflective=False; c.caustics_refractive=False; c.use_adaptive_sampling=False; sc.render.use_persistent_data=True
if X=='n': # 月夜：太陽を 月に、空を 夜の雲に
    import math; from mathutils import Vector; J=__import__('json').load(open(f'{S}/tod_n.json')); o=bpy.data.objects['sun']; o.data.energy=J['e']; o.data.color=J['c']; o.data.angle=.02; o.rotation_euler=(-Vector(J['sun'])).to_track_quat('-Z','Y').to_euler(); nt=sc.world.node_tree; [setattr(n,'image',bpy.data.images.load(f'{S}/hdrn/sky_n.hdr')) for n in nt.nodes if n.type=='TEX_ENVIRONMENT']; nt.nodes['Background'].inputs[1].default_value=J['sky']
E=['decal','decal2','glass','glass2','mesh','lampw','lampc','lampr','black']; ob=[o for o in bpy.data.objects if o.type=='MESH' and '__' in o.name]; ob=[o for o in ob if o.name.endswith('__lm' if W=='lm' else '__pv')]; ls=[o for o in bpy.data.objects if o.type=='LIGHT']
def sel():
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ob]; bpy.context.view_layer.objects.active=ob[0]
if W=='lm':
    im=bpy.data.images.new('lm',R,R,float_buffer=True,alpha=False)
    for o in ob:
        nt=o.data.materials[0].node_tree; n=nt.nodes.new('ShaderNodeTexImage'); n.image=im; nt.nodes.active=n; o.data.uv_layers.active=o.data.uv_layers['LM']; [setattr(l,'active_render',l.name=='UVMap') for l in o.data.uv_layers]
    def go(f): sel(); im.pixels.foreach_set(np.zeros(R*R*4,np.float32)); bpy.ops.object.bake(type='DIFFUSE',pass_filter=f,uv_layer='LM',margin=2,use_clear=False); a=np.zeros(R*R*4,np.float32); im.pixels.foreach_get(a); return a.reshape(R,R,4)[...,:3]
    fa=f'{S}/lmA{X}.npy'; A=np.load(fa) if os.path.exists(fa) and os.path.getmtime(fa)>os.path.getmtime(f'{S}/scene.blend') else go({'INDIRECT'}); np.save(fa,A); print('間接',time.time()-t0,flush=True)   # 途中で止まっても 半分は残す。形（scene.blend）より 古い物は 使わない（第37版：前の形の光が 混ざった）
    [setattr(o,'hide_render',True) for o in ls]; B=go({'DIRECT'}); np.save(f'{S}/lm{X}.npy',(A+B).astype(np.float32)); print('終わり',time.time()-t0,A.mean(),B.mean(),flush=True)
else:
    for o in ob: a=o.data.color_attributes.new('bk','FLOAT_COLOR','POINT'); o.data.color_attributes.active_color=a
    def go(f):
        sel(); bpy.ops.object.bake(type='DIFFUSE',pass_filter=f,target='VERTEX_COLORS'); r={}
        for o in ob: a=o.data.color_attributes['bk']; q=np.zeros(len(a.data)*4,np.float32); a.data.foreach_get('color',q); r[o.name]=q.reshape(-1,4)[:,:3].copy()
        return r
    A=go({'INDIRECT'}); pI=bpy.data.objects['probe__pv']; print('間接',time.time()-t0,flush=True); [setattr(o,'hide_render',True) for o in ls]; B=go({'DIRECT'}); np.savez(f'{S}/pv{X}.npz',**{k:A[k]+B[k] for k in A}); print('終わり',time.time()-t0,flush=True)
