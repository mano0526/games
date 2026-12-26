# 緋の間の 丸い 床：点ごとに 焼いた 光の ざらつきが 放射状の 筋に 見えるので ならす。 W= python3 disc.py（bake.py 2 の あと、pack.sh の 前）
import json,struct,os,numpy as np
p=os.environ['W']+'/r2.glb';d=bytearray(open(p,'rb').read());n=struct.unpack('<I',d[12:16])[0];j=json.loads(bytes(d[20:20+n]));b=20+n+8
def g(k,q):a=j['accessors'][q['attributes'][k]];o=b+j['bufferViews'][a['bufferView']].get('byteOffset',0)+a.get('byteOffset',0);c={'VEC3':3,'VEC2':2,'VEC4':4}[a['type']];return o,np.array(np.frombuffer(bytes(d[o:o+a['count']*c*4]),np.float32)).reshape(-1,c)
for m in j['meshes']:
    for q in m['primitives']:
        if not j['materials'][q['material']]['name'].startswith('marble') or '_LM' not in q['attributes']:continue
        P=g('POSITION',q)[1];o,L=g('_LM',q);x,z=P[:,0]-6.55,P[:,2]-1.15;r=np.hypot(x,z);h=np.nonzero((r<1.63)&(P[:,1]<.03))[0];a=np.arctan2(z,x);N=L.copy();E=h[(r[h]>1.5)&(P[h,1]>.016)] # うらや 側面の 暗い点は 使わない
        for i in h:
            if r[i]<.05:N[i]=np.median(L[h[r[h]<.05]],0)
            else:w=np.exp(-((np.angle(np.exp(1j*(a[E]-a[i]))))/.45)**2);N[i]=(L[E]*w[:,None]).sum(0)/w.sum()
        print('点',len(h),'ふち',L[E].mean(0),'まん中',N[h[r[h]<.05]][:1]);t=N.astype(np.float32).tobytes();d[o:o+len(t)]=t
open(p,'wb').write(d)
