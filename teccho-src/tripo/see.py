# rig.py の 結果を 絵で 見る：python3 see.py 出力の頭 sol.json 絵.png（左＝もらった姿、中＝ゲームの 立ち姿、右＝重み（骨ごとの 色））
import sys,json,numpy as np,cv2; from scipy.spatial import cKDTree
z=np.load(sys.argv[1]+'.npz'); S=json.load(open(sys.argv[2])); SP=np.array(S['P']).reshape(-1,3); F=z['F']; im=np.full((900,1800,3),245,np.uint8); r=np.random.default_rng(5); col=r.uniform(40,230,(len(S['bones']),3)); C=(col[z['si']]*z['sw'][...,None]/255.).sum(1)
def dr(P,ox,ax=0,c=None,s=1,zs=1):
    A=P[F]; n=np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12); d=A.mean(1)[:,2-ax*2]*zs; k=np.argsort(d); sh=np.clip(n[:,2-ax*2]*zs*.55+n[:,1]*.25+.35,.1,1)
    for i in k:
        if n[i,2-ax*2]*zs<0: continue
        p=np.stack([ox+A[i,:,ax]*s*430,860-A[i,:,1]*450],1).round().astype(np.int32); cv2.fillConvexPoly(im,p,(C[F[i]].mean(0)*sh[i] if c else np.full(3,235*sh[i])).tolist())
dr(z['A'],260); dr(z['P'],720); dr(z['P'],1080,2,None,1,-1) ; dr(z['P'],1480,0,1); cv2.imwrite(sys.argv[3],im)
d=cKDTree(SP).query(z['P'])[0]; print('いまの 兵士の 形との ずれ（まん中・95%・最大 cm）',(np.percentile(d,[50,95,100])*100).round(1))
