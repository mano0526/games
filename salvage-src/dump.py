# ゲームの ある瞬間（キャラ・敵・インク・うき桟橋・水位・カメラ）を そのまま書き出す：python dump.py 出力.npz '手順の JS'   → still.py で Cycles の静止画にする
import sys, json, base64, io, numpy as np; sys.path.insert(0, 'test'); from shot import *; from PIL import Image
JS = r'''()=>{ const V=__sv.V,sc=V.sc,out=[],tx=new Map(),b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
 const tid=t=>{ if(!t||!t.image) return null; if(!tx.has(t.uuid)){ const c=document.createElement('canvas'),im=t.image; c.width=im.width; c.height=im.height; c.getContext('2d').drawImage(im,0,0); tx.set(t.uuid,[c.toDataURL(im.width<900?'image/png':'image/jpeg',.95),t.flipY]); } return t.uuid; };
 sc.updateMatrixWorld(true); const v=__sv.cam.p.clone(),m4=V.cam.matrixWorld.clone(),mi=m4.clone();
 sc.traverseVisible(x=>{ if(!x.isMesh||x.material.type==='ShaderMaterial') return; const M=x.material,D=M.defines||{},g=x.geometry,at=g.attributes,ud=M.userData.u; const id=x.matrixWorld.elements.every((e,i)=>Math.abs(e-(i%5?0:1))<1e-6);
  if(!x.isInstancedMesh&&id&&(at.uv2||D.STATIC||(D.LIT&&!D.DYN))) return; if(M.color&&M.color.getHex()===0x0b0908) return;
  const n=at.position.count,cnt=x.isInstancedMesh?x.count:1; if(!cnt) return; const P=new Float32Array(n*3*cnt),op=at.position;
  for(let k=0;k<cnt;k++){ m4.copy(x.matrixWorld); if(x.isInstancedMesh){ x.getMatrixAt(k,mi); m4.multiply(mi); } let q=null; if(at.iC){ const f=(a)=>[a.getX(k),a.getY(k),a.getZ(k),a.getW(k)]; q=[f(at.iA),f(at.iC)]; }
   for(let i=0;i<n;i++){ if(x.isSkinnedMesh) x.getVertexPosition(i,v); else v.fromBufferAttribute(op,i);
    if(q){ const [A,C]=q,px=op.getX(i),z=op.getZ(i),X=at.x.getX(i),Y=at.x.getY(i); let w=Math.min(1,Math.max(0,(z+.7)/1.25)); w=1-w*w*(3-2*w); v.x+=Math.sin(z*5.2+A[0])*C[0]*(.18+w*1.1); const an=-C[1]*.62,ca=Math.cos(an*X),sa=Math.sin(an*X),ry=v.y+.055,rz=v.z-.45; v.y=-.055+ry*ca-rz*sa; v.z=.45+ry*sa+rz*ca;
     if(C[2]>1.01){ const sg=Math.sign(px),f=Math.sin(C[3]+Math.abs(px)*2.5)*Y,o=[sg*.075,-.05,.30],d=[v.x-o[0],v.y-o[1],v.z-o[2]]; let t=Math.min(1,Math.max(0,(Y-.02)/.28)); t=t*t*(3-2*t); const e=[o[0]+sg*Math.hypot(d[0],d[1])*C[2]*.92,o[1]+Math.abs(d[0])*f*2.2+.10*Y,o[2]+d[2]*1.9]; v.x+=(e[0]-v.x)*t; v.y+=(e[1]-v.y)*t; v.z+=(e[2]-v.z)*t; } }
    v.applyMatrix4(m4); P.set([v.x,v.y,v.z],(k*n+i)*3); } }
  const ix=g.index?g.index.array:Uint32Array.from({length:n},(_,i)=>i); let st=0,en=ix.length; if(g.drawRange.count<1e9){ st=g.drawRange.start; en=Math.min(en,st+g.drawRange.count); }
  const tint=at.tint&&D.TINT?new Float32Array(Array.from({length:n*3},(_,i)=>[at.tint.getX,at.tint.getY,at.tint.getZ][i%3].call(at.tint,i/3|0))):null; const c=k=>k?[k.r,k.g,k.b]:null;
  out.push({ ob: at.iC?b64(new Float32Array(Array.from({length:n*3},(_,i)=>[op.getX,op.getY,op.getZ][i%3].call(op,i/3|0)))):null, eye: at.iC&&ud?ud.uEye.value.toArray():null, kind: at.iC?'fish':x.isSkinnedMesh||(D.XATT&&!at.iC)?'squid':ud?'surf':M.type, name:M.name||x.name, n, cnt, P:b64(P), uv:at.uv?b64(new Float32Array(Array.from({length:n*2},(_,i)=>i%2?at.uv.getY(i>>1):at.uv.getX(i>>1)))):null, I:b64(Uint32Array.from(ix.slice(st,en))), tint:tint&&b64(tint), cx:ud?tid(ud.uC.value):tid(M.map), nx:ud?tid(ud.uN.value):null, mx:ud?tid(ud.uM.value):null, mul:ud?c(ud.uMul.value):c(M.color), p:ud?ud.uP.value.toArray():null, coat:ud?c(ud.uCoat.value):null, soak:ud?ud.uSoak.value:-1, rough:M.roughness, op:M.opacity, em:c(M.emissive), ei:M.emissiveIntensity, clear:M.clearcoat||0, dbl:M.side===2 }); });
 const rt=__sv.INK.rt,w=rt.width,H=V.r; const a=new Float32Array(w*w*4); let half=null; try{ H.readRenderTargetPixels(rt,0,0,w,w,a); }catch(e){} if(!a.some(q=>q)){ const u=new Uint16Array(w*w*4); H.readRenderTargetPixels(rt,0,0,w,w,u); for(let i=0;i<u.length;i++){ const h=u[i],e=(h>>10)&31,f=h&1023; a[i]=e?Math.pow(2,e-15)*(1+f/1024):f/16777216; } }
 const ink=new Uint8Array(w*w*3),now=__sv.sim.t; for(let i=0;i<w*w;i++){ ink[i*3]=Math.min(1,a[i*4])*255; ink[i*3+1]=Math.min(1,a[i*4+1])*255; ink[i*3+2]=Math.max(0,1-Math.max(0,now-a[i*4+2])/60)*255; }
 const c=V.cam,e=c.matrixWorld.elements; return { M:out, tx:[...tx], ink:b64(ink), iw:w, water:__sv.sim.water, pos:[e[12],e[13],e[14]], dir:[-e[8],-e[9],-e[10]], fov:c.fov, goal:__sv.sim.goal }; }'''
if __name__ == '__main__':
    out, step = sys.argv[1:3]
    with sync_playwright() as p:
        b, g, errs = open_page(p, 'salvage.html?manual=1&q=high', 1120, 630); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
        g.evaluate('''()=>{ window.adv=(n,f)=>{ const V=__sv.V,r=V.render.bind(V); V.render=()=>{}; for(let i=0;i<n;i++){ f&&f(i); __sv.step(1/60); } delete V.render; } }''')
        print(g.evaluate('()=>{' + step + '}')); r = g.evaluate(JS); print(len(r['M']), 'こ', r['pos'], r['water'], errs[:3])
        if len(sys.argv) > 3: g.evaluate('()=>{__sv.V.Q=Object.assign({},__sv.V.Q,{ms:0,sc:.6});__sv.V.w=0;__sv.V.cut=1;for(let i=0;i<5;i++)__sv.V.render(1/60)}'); g.screenshot(path=sys.argv[3], timeout=60000)
        b.close()
    import pickle; pickle.dump(r, open(out, 'wb'))
