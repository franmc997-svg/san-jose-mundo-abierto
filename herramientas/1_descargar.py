import json,sys,time,os,shapely
import pyarrow.fs as fs, pyarrow.dataset as ds, pyarrow.compute as pc
W,S,E,N=-84.112,9.922,-84.062,9.946
s=fs.S3FileSystem(anonymous=True,region="us-west-2",proxy_options=os.environ.get("HTTPS_PROXY"),tls_ca_file_path="/root/.ccr/ca-bundle.crt") if False else None
try:
  fs.initialize_s3(fs.S3LogLevel.Error)
except Exception: pass
import inspect
kw=dict(anonymous=True,region="us-west-2")
if os.environ.get("HTTPS_PROXY"): kw["proxy_options"]=os.environ["HTTPS_PROXY"]
if "tls_ca_file_path" in (fs.S3FileSystem.__init__.__doc__ or fs.S3FileSystem.__doc__ or ""): kw["tls_ca_file_path"]="/root/.ccr/ca-bundle.crt"
s=fs.S3FileSystem(**kw)
R="overturemaps-us-west-2/release/2026-12-16.0"
f=(pc.field("bbox","xmin")<E)&(pc.field("bbox","xmax")>W)&(pc.field("bbox","ymin")<N)&(pc.field("bbox","ymax")>S)
for k in sys.argv[1:]:
  t=time.time(); th,ty=k.split("/")
  d=ds.dataset(f"{R}/theme={th}/type={ty}/",filesystem=s,format="parquet")
  tb=d.to_table(filter=f)
  n=0
  with open(f"data/{ty}.json","w") as o:
    for r in tb.to_pylist():
      r["geometry"]=shapely.to_wkt(shapely.from_wkb(r["geometry"]),rounding_precision=7); o.write(json.dumps(r,default=str)+"\n"); n+=1
  print(k,n,round(time.time()-t),flush=True)
