# 勝率を 見て、力（TUNE の ひび）と 強さごとの 攻める回数（LV1〜5）を 少しずつ 直す： tune.py くり返し
import re,subprocess,sys,json
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=R+'/js/sim.js';K='kurogane shigure hibana nagi misaki amane iwao tsuzumi touma yosuga'.split()
def meas(lv,seed0=0,n=5):
    ps=[subprocess.Popen(['node','tools/bal.mjs',str(lv),str(n)],cwd=R,env={**os.environ,'SEED':str(seed0+s)},stdout=subprocess.PIPE,text=True) for s in range(4)]
    A={k:0 for k in K}
    for p in ps:
        for k,v in re.findall(r'(\w+) (\d+)%',p.communicate()[0]):A[k]+=int(v)/4
    return A
for it in range(int(sys.argv[1])):
    W={l:meas(l,it*10+int(sys.argv[2]) if len(sys.argv)>2 else it*10) for l in(1,2,3,4,5)}
    for l in W:print(it,'強さ',l,' '.join(f'{k[:5]} {W[l][k]:.0f}' for k in K),flush=True)
    s=open(P).read()
    if len(sys.argv)>3:break
    m=re.search(r'const TUNE=(\{.*?\});',s);T=json.loads(re.sub(r'(\w+):',r'"\1":',re.sub(r'(?<![\d])\.(\d)',r'0.\1',m[1])))
    av={k:sum(W[l][k] for l in(2,3,4,5))/4 for k in K}
    for k in K:T[k][0]=round(T[k][0]*(1+(50-av[k])/100*.45),3)
    s=s.replace(m[0],'const TUNE={'+','.join(f"{k}:[{','.join(str(v) for v in T[k])}]" for k in K)+'};')
    for l in(1,2,3,4,5):
        m=re.search(r'const LV%d=Object\.fromEntries\(Object\.entries\((\{.*?\})\)'%l,s);L=dict((k,float(v)) for k,v in re.findall(r'(\w+):([\d.]+)',m[1]))
        for k in K:
            v=L.get(k,1)*(1+(50-W[l][k]-(50-av[k])*.6)/100*(1.6 if l<5 else 1.0));L[k]=round(min(2.2,max(.45,v)),2)
        s=s.replace(m[1],'{'+','.join(f'{k}:{v}' for k,v in L.items())+'}')
    open(P,'w').write(s)
