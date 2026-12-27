# rig.py の 結果を ゲーム用に つめる：python3 pack.py 出力の頭 名前（kairi など。hero.js の k） teccho の場所 → teccho/h/名前.{json,bin}・名前_c.webp・名前_n.webp（でこぼこ＋粗さ）
# そのあと web/model.js の MDL に 名前を 足す
import sys,os,json,numpy as np; from PIL import Image; H,K,D=sys.argv[1:4]; os.makedirs(D+'/h',exist_ok=True); z=np.load(H+'.npz'); P=z['P']; F=z['F']; n=len(P); s=float(np.abs(P).max())
b=[(P/s*32767).round().astype('<i2'),(z['N']*32767).round().astype('<i2'),(np.clip(z['U'],0,1)*65535).round().astype('<u2'),z['si'].astype('u1'),z['sw'].astype('u1'),F.astype('<u2' if n<65536 else '<u4')]
P4=lambda a:np.c_[a,np.zeros((len(a),1),a.dtype)]; b[0]=P4(b[0]); b[1]=P4(b[1]); open(f'{D}/h/{K}.bin','wb').write(b''.join(a.tobytes() for a in b)); c=Image.open(H+'_c.png').convert('RGB'); c.save(f'{D}/h/{K}_c.webp',quality=88,method=6)
nm=Image.open(H+'_n.png').convert('RGB') if os.path.exists(H+'_n.png') else Image.new('RGB',c.size,(128,128,255)); r=Image.open(H+'_r.png').convert('RGB').resize(nm.size).split()[1] if os.path.exists(H+'_r.png') else Image.new('L',nm.size,200); a=nm.split(); Image.merge('RGB',(a[0],a[1],r)).save(f'{D}/h/{K}_n.webp',quality=90,method=6)
json.dump(dict(n=n,f=len(F)*3,s=s,w=2 if n<65536 else 4),open(f'{D}/h/{K}.json','w')); print(K,n,len(F),[round(os.path.getsize(f'{D}/h/{K}{e}')/1e3) for e in('.bin','_c.webp','_n.webp')],'KB')
