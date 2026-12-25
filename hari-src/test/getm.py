import json,subprocess,os,sys
from concurrent.futures import ThreadPoolExecutor
D=sys.argv[1];R=sys.argv[2]
def cu(u,o=None): return subprocess.run(['curl','-sSf','--retry','3','-A','asset-fetch/1.0',u]+(['--create-dirs','-o',o] if o else []),capture_output=not o).stdout
def one(n):
    try:
        d=json.loads(cu('https://api.polyhaven.com/files/'+n))['gltf'][R]['gltf']; cu(d['url'],f'{D}/{n}/{n}.gltf')
        for k,v in d['include'].items():
            assert '..' not in k and not k.startswith('/'); cu(v['url'],f'{D}/{n}/{k}')
        return n+' ok'
    except Exception as e: return n+' '+repr(e)[:80]
with ThreadPoolExecutor(8) as p:
    for r in p.map(one,sys.argv[3:]): print(r)
