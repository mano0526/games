# 下見： python look.py 名前 出力 [火の強さ 環境の強さ]
import OpenEXR,numpy as np,cv2,sys,os
O=os.environ['OUT'];Q=os.environ.get('Q','lo');n,o=sys.argv[1:3];f,e=[float(x) for x in (sys.argv[3:5] or(1,1))]
R=lambda k:OpenEXR.File(f'{O}/{n}_{k}_{Q}.exr').channels()['RGB'].pixels.astype(np.float32)
c=R('fire')*f+R('env')*e;c=c*1.0;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);cv2.imwrite(o,(np.clip(c,0,1)**(1/2.2)*255)[:,:,::-1])
