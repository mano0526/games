# 舞台の 絵の のびさがし：python uvstg.py 場所,…（画面に 出ている形から 計算。のびた面が 固まっている所を 広い順に。rock は 3つの向きから 貼る材質なので 数えなくてよい）
import sys; from shot import *
JS = """()=>{const T=[];__sv.V.sc.updateMatrixWorld();__sv.V.sc.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||!m.visible)return;const g=m.geometry,p=g.attributes.position,u=g.attributes.uv,ix=g.index;if(!p||!u||!ix)return;const n=ix.count;if(n<3000)return;const C={};
 const v=(a,i)=>[a.getX(i),a.getY(i),a.getZ(i)],E=m.matrixWorld.elements,W=q=>[E[0]*q[0]+E[4]*q[1]+E[8]*q[2]+E[12],E[1]*q[0]+E[5]*q[1]+E[9]*q[2]+E[13],E[2]*q[0]+E[6]*q[1]+E[10]*q[2]+E[14]];
 for(let i=0;i<n;i+=3){const I=[0,1,2].map(k=>ix.getX(i+k)),P=I.map(k=>W(v(p,k))),U=I.map(k=>[u.getX(k),u.getY(k)]),a=P[1].map((x,k)=>x-P[0][k]),b=P[2].map((x,k)=>x-P[0][k]),c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],ar=Math.hypot(...c)/2;if(ar<1e-5)continue;
  const la=Math.hypot(...a),bx=(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/la,by=2*ar/la,s=[U[1][0]-U[0][0],U[1][1]-U[0][1]],t=[U[2][0]-U[0][0],U[2][1]-U[0][1]],x=s.map(q=>q/la),y=t.map((q,k)=>(q-x[k]*bx)/by),A=x[0]*x[0]+x[1]*x[1],B=y[0]*y[0]+y[1]*y[1],D=x[0]*y[0]+x[1]*y[1],r=Math.sqrt((A-B)**2+4*D*D),mx=(A+B+r)/2,mn=(A+B-r)/2;
  if(mx>25*Math.max(mn,0)){const o=[0,1,2].map(k=>(P[0][k]+P[1][k]+P[2][k])/3);if(Math.abs(o[0])>34||Math.abs(o[2])>34)continue;const k=o.map(q=>Math.round(q/1.2)).join();const z=C[k]||=[0,0,0,0,0,0,0];z[0]+=ar;for(let j=0;j<3;j++){z[1+j]+=o[j]*ar;z[4+j]+=c[j]/2}}}
 for(const k in C){const z=C[k];if(z[0]>.12)T.push([z[0],(m.name||'')+'/'+(m.material.name||m.material.userData.n||'?'),...z.slice(1,4).map(q=>+(q/z[0]).toFixed(2)),...z.slice(4).map(q=>+(q/z[0]).toFixed(2))])}});return T.sort((a,b)=>b[0]-a[0])}"""
if __name__ == '__main__':
    with sync_playwright() as p:
        for st in sys.argv[1].split(','):
            b, g, errs = open_page(p, f'salvage.html?manual=1&q=mid&st={st}', 960, 600); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000); T = g.evaluate(JS); S = {}
            for t in T: z = S.setdefault(t[1], [0, 0]); z[0] += t[0]; z[1] += 1
            print('場所', st, {k: (round(v[0], 1), v[1]) for k, v in sorted(S.items(), key=lambda q: -q[1][0])[:14]}, flush=True)
            for t in T[:14]: print('  ', round(t[0], 2), t[1:], flush=True)
