# 人体の 元データ（MakeHuman の CC0 素材。npm の ara3d-data 1.4.0 を ひらいて 使う。環境変数 MH ＝ assets の 場所）を 読む
import gzip,json,struct,os,numpy as np
MHD=os.environ['MH'].rstrip('/')+'/'
def pack_(f):
    b=gzip.decompress(open(MHD+f,'rb').read()); n=struct.unpack('<I',b[4:8])[0]; h=json.loads(b[8:8+n]); o=8+n; o+=-o%4 if False else 0; A={}
    T={'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1','Uint16Array':'<u2','Int16Array':'<i2','Int32Array':'<i4','Int8Array':'i1'}
    for a in h['arrays']: A[a['name']]=np.frombuffer(b,T[a['type']],a['length'],o+a['offset'])
    return h['meta'],A
_t=None
def targets():
    global _t
    if _t is None: _t=pack_('targets.pack')
    return _t
def base():
    m,A=pack_('base.pack'); return m,A,A['positions'].reshape(-1,3).astype(float).copy()
def add(V,k,w=1.):
    m,B=targets(); o,n,s=m['targets'][k]; i=np.cumsum(B['idx'][o:o+n].astype(int))
    for a,c in enumerate('xyz'):
        q=(B[c+'lo'][o:o+n].astype(int)|(B[c+'hi'][o:o+n].astype(int)<<8)); q=np.cumsum(np.where(q>32767,q-65536,q)); V[i,a]+=q*s*w
def fit(V,f):
    m,A=pack_('proxies/'+f+'.pack'); r=A['refs'].reshape(-1,3); w=A['weights'].reshape(-1,3); o=A['offsets'].reshape(-1,3).astype(float)
    sc=np.array([1. if q is None else abs(V[q[0]][i]-V[q[1]][i])/q[2] for i,q in enumerate(m.get('scale') or [None]*3)])
    P=(V[r]*w[...,None]).sum(1)+o*sc; return m,A,P,r,w
def faces(A):
    s=A['faceSizes'] if 'faceSizes' in A else np.full(len(A['faceVerts'])//4,4); o=0; F=[];U=[]
    for k in s.astype(int).tolist(): F.append(A['faceVerts'][o:o+k].tolist()); U.append(A['faceUVs'][o:o+k].tolist()); o+=k
    return F,U
