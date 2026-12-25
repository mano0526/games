import pyarrow.fs as fs,pyarrow.dataset as ds,pyarrow.compute as pc,pyarrow.parquet as pq,numpy as np,time,concurrent.futures as F,struct,pickle,os
s3=fs.S3FileSystem(anonymous=True,region='us-west-2',proxy_options=os.environ['HTTPS_PROXY'],tls_ca_file_path='/root/.ccr/ca-bundle.crt') if 1 else 0
X0,X1,Y0,Y1=140.66,140.86,41.74,41.86
fl=[f.path for f in s3.get_file_info(fs.FileSelector('overturemaps-us-west-2/release/2026-12-16.0/theme=buildings/type=building/')) if f.size]
print(len(fl),flush=True)
def scan(p):
    f=pq.ParquetFile(p,filesystem=s3);m=f.metadata;ix={m.schema.column(i).path:i for i in range(m.num_columns)};o=[]
    g=[]
    for r in range(m.num_row_groups):
        R=m.row_group(r);st=lambda c:R.column(ix['bbox.'+c]).statistics
        if st('xmin').min<X1 and st('xmax').max>X0 and st('ymin').min<Y1 and st('ymax').max>Y0: g.append(r)
    if not g:return None
    t=f.read_row_groups(g,columns=['geometry','height','num_floors','class','bbox','sources']);b=t['bbox'].combine_chunks()
    k=np.asarray(b.field('xmin'))
    k=(np.asarray(b.field('xmin'))>X0)&(np.asarray(b.field('xmax'))<X1)&(np.asarray(b.field('ymin'))>Y0)&(np.asarray(b.field('ymax'))<Y1)
    import pyarrow as pa
    t=t.filter(pa.array(k));return t
t=time.time();R=[]
with F.ThreadPoolExecutor(24) as ex:
    for r in ex.map(scan,fl):
        if r is not None and len(r):R.append(r.to_pylist());print(len(r),time.time()-t,flush=True)
pickle.dump(sum(R,[]),open('geo/hako_b.pkl','wb'))
