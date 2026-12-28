# もらった 立体を 明るい 灰色で 6方向から 見る：python3 -I clay.py seg.npz 絵.jpg
import numpy as np,cv2,sys
z=np.load(sys.argv[1]); V,F=z['V'],z['F']; R=1000
def v(a,e,c,sc):
    a,e=np.radians(a),np.radians(e); d=np.array([np.sin(a)*np.cos(e),-np.cos(a)*np.cos(e),np.sin(e)]); r=np.array([np.cos(a),np.sin(a),0]); u=np.cross(r,-d)
    u=-u if u[2]<0 else u; P=V-c; x=P@r; y=P@u; dep=P@d; n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
    L=np.array(d*.5+u*.7-r*.5); L/=np.linalg.norm(L); sh=(.25+.7*np.clip(n@L,0,1)+.12*np.clip(n@d,0,1))*235
    im=np.full((R,R,3),250,np.uint8); k=R/sc; p=np.stack([x*k+R/2,R/2-y*k],1)
    for i in np.argsort(dep[F].mean(1)):
        if n[i]@d<=0: continue
        cv2.fillConvexPoly(im,(p[F[i]]*16).round().astype(np.int32),(float(sh[i]),)*3,cv2.LINE_AA,4)
    return im
C=lambda z:np.array([0,0,z])
cv2.imwrite(sys.argv[2],np.vstack([np.hstack([v(0,0,C(.9),1.85),v(180,0,C(.9),1.85),v(90,0,C(.9),1.85)]),np.hstack([v(0,0,C(1.6),.45),v(180,10,np.array([0,0,1.35]),.9),v(0,60,np.array([.68,0,1.27]),.28)])]))
