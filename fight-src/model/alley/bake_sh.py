"""神社の絵を 詰める。 python bake_sh.py 描いたフォルダ ../../assets （道具は bake.py と同じ）"""
import os,shutil
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bake.py')).read();exec(src[:src.index("b,z=rd('L_back_sky.exr')")])
exec(src[src.index('def un(c)'):src.index("p,z=rd('L_props_sky.exr')")])
def mist(c,z,A=np.array([.62,.60,.58])):   # 山の もや：木立ちから 奥
    k=1-np.exp(-np.clip(np.minimum(z,170)-20,0,None)*.012);k=np.where(z>900,.25,k)[...,None];return c*(1-k)+A*k
b,z=rd('L_back_sky.exr');save('sh_back.jpg',enc(mist(b[...,:3],z)),86)
p,z=rd('L_props_sky.exr');save('sh_props.webp',np.concatenate([bleed(enc(un(p)),p[...,3]),p[...,3:]*255],-1),84)
save('sh_back_fire.jpg',enc(rd('L_back_fire.exr')[0][...,:3]),82);save('sh_props_fire.jpg',enc(rd('L_props_fire.exr')[0][...,:3]),80)
save('sh_mask.jpg',np.clip(rd('L_mask.exr')[0][...,:3],0,1)*255,80);shutil.copy(f'{I}/env.hdr',f'{O}/sh_env.hdr')
