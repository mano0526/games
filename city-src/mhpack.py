"""MakeHuman由来(CC0)の .pack を読むだけの小さな部品。外部コードは実行しない。"""
import gzip, json, struct, numpy as np
T={'Uint32Array':'<u4','Uint16Array':'<u2','Uint8Array':'u1','Int32Array':'<i4','Int16Array':'<i2','Int8Array':'i1','Float32Array':'<f4'}
def load(path):
    d=gzip.decompress(open(path,'rb').read()); assert d[:4]==b'MHP1'
    n=struct.unpack('<I',d[4:8])[0]; h=json.loads(d[8:8+n]); body=8+n
    body=len(d)-max((a['offset']+a['length']*np.dtype(T[a['type']]).itemsize for a in h['arrays']),default=0) if h['arrays'] else body
    out={}
    for a in h['arrays']:
        t=np.dtype(T[a['type']]); out[a['name']]=np.frombuffer(d,t,a['length'],body+a['offset']).copy()
    return h['meta'],out
