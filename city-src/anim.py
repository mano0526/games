"""動画用の連番を描く： python anim.py 名前 倍率% サンプル [開始 終了 間隔]。途中で止まっても、続きから描ける"""
import bpy,sys,os,time
from paths import *
n,p,sm=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); a,b,st=(int(x) for x in (sys.argv[4:7] or (1,240,2)))
bpy.ops.wm.open_mainfile(filepath=OUT+'city.blend'); s=bpy.context.scene; s.render.resolution_percentage=p; s.cycles.samples=sm; s.cycles.adaptive_threshold=.06; s.cycles.adaptive_min_samples=6; s.cycles.use_animated_seed=True; s.render.use_persistent_data=True; d=OUT+n+'/'; os.makedirs(d,exist_ok=True)
s.render.image_settings.file_format='PNG'
for f in range(a,b+1,st):
    q=f'{d}{f:04d}.png'
    if os.path.exists(q): continue
    t=time.time(); s.frame_set(f); s.render.filepath=d+'tmp.png'; bpy.ops.render.render(write_still=True); os.replace(d+'tmp.png',q); print('コマ',f,round(time.time()-t),'秒',flush=True)
