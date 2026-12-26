"""武道場の絵を 詰める。 python bake_dj.py 描いたフォルダ ../../assets （道具は bake.py と同じ）"""
import os,shutil
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bake.py')).read();exec(src[:src.index("b,z=rd('L_back_sky.exr')")])
exec(src[src.index('def un(c)'):src.index("p,z=rd('L_props_sky.exr')")])
def mist(c,z,A=np.array([.78,.80,.74])):   # 庭の 朝もや（14m より 奥）
    k=1-np.exp(-np.clip(np.minimum(z,60)-15.5,0,None)*.030);k=np.where(z>900,.35,k)[...,None];return c*(1-k)+A*k
b,z=rd('L_back_sky.exr');save('dj_back.jpg',enc(mist(b[...,:3],z)),86)
p,z=rd('L_props_sky.exr');save('dj_props.webp',np.concatenate([bleed(enc(un(p)),p[...,3]),p[...,3:]*255],-1),84)
save('dj_back_fire.jpg',enc(rd('L_back_fire.exr')[0][...,:3]),82);save('dj_props_fire.jpg',enc(rd('L_props_fire.exr')[0][...,:3]),80)
save('dj_mask.jpg',np.clip(rd('L_mask.exr')[0][...,:3],0,1)*255,80);shutil.copy(f'{I}/env.hdr',f'{O}/dj_env.hdr')
