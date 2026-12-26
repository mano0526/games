# 焼いた光の ざらつきを OIDN で 取って 書き出す。 W= OUT= python3 lm.py 部屋
import numpy as np,os,sys;from dn import oidn;from PIL import Image
W,O,k=os.environ['W'],os.environ['OUT'],sys.argv[1];x=np.nan_to_num(np.clip(np.load(f'{W}/lm{k}.npy'),0,60));y=oidn(x);v=np.sqrt(np.clip(y,0,4)/4)[::-1];Image.fromarray((v*255+np.random.rand(*v.shape)*.99).clip(0,255).astype(np.uint8)).save(f'{O}/lm{k}.webp',quality=94,method=6);print(k,x.mean(),y.mean(),os.path.getsize(f'{O}/lm{k}.webp')>>10,'KB')
