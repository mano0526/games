# python packbg.py 名前 … ：EXR → kagari/bg/名前_{f,e,d}.webp（明るさは √(c/4) で入れる）
import OpenEXR,numpy as np,cv2,sys,os,shutil
O=os.environ['OUT'];Q=os.environ.get('Q','hi');D=os.path.join(os.path.dirname(__file__),'../../kagari/bg');os.makedirs(D,exist_ok=True)
R=lambda n,k:OpenEXR.File(f'{O}/{n}_{k}_{Q}.exr').channels()['RGB'].pixels.astype(np.float32)
rng=np.random.default_rng(1)
for n in sys.argv[1:]:
    for k,t in(('fire','f'),('env','e')):
        c=np.sqrt(np.clip(R(n,k),0,4)/4)*255;c=c+rng.random(c.shape)-.5;cv2.imwrite(f'{D}/{n}_{t}.webp',np.clip(c,0,255).round().astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,93])
    d=R(n,'dep')[:,:,0];d=np.where(d<=0,1,d);d=cv2.resize(d,(1280,720),interpolation=cv2.INTER_AREA);d=cv2.GaussianBlur(cv2.erode(d,np.ones((3,3))),(0,0),2.2);cv2.imwrite(f'{D}/{n}_d.webp',np.repeat((np.clip(d,0,1)*255).round().astype(np.uint8)[:,:,None],3,2),[cv2.IMWRITE_WEBP_QUALITY,95]);shutil.copy(f'{O}/{n}.json',f'{D}/{n}.json')
    print(n,[os.path.getsize(f'{D}/{n}_{t}.webp')//1024 for t in'fed'])
