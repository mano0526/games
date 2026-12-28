# ヤシの木
from base import *
bk=tinted('pbark','brown_planks_03',.7,'#a07a50',.8,uv=True,dirt=.5,st=1.4);fr=leafmat('frond','#79b84a','#3f8440',.35,.35);nut=flat('nut','#7a4a24',.6)
def palm(seed,h=6.2,lean=1.6):
    r=np.random.RandomState(seed);a=r.uniform(0,6.28);K=14;n=12;v=[];f=[];uv=[];c=lambda u:np.array([math.cos(a)*lean*u*u,math.sin(a)*lean*u*u,h*u])
    for i in range(K):
        u=i/(K-1);rr=.30*(1-u*.42)+.20*(1-u)**8+(.035 if i%2 else 0);p=c(u);v+=[(p[0]+math.cos(t)*rr,p[1]+math.sin(t)*rr,p[2]) for t in np.arange(n)/n*6.283]
    for i in range(K-1):
        for j in range(n):p,q=i*n+j,i*n+(j+1)%n;f.append((p,q,q+n,p+n));uv+=[(j/n*2,i*.5),((j+1)/n*2,i*.5),((j+1)/n*2,(i+1)*.5),(j/n*2,(i+1)*.5)]
    o=[obj('t',mesh('pt',v,f,uv),'tmp',bk)];top=c(1.);v=[];f=[];uv=[]
    for k in range(17):
        an=k*2.4+r.uniform(-.2,.2);el=.95-(k/17)*1.25+r.uniform(-.1,.1);ln=r.uniform(2.6,3.3);d=np.array([math.cos(an),math.sin(an),0]);s=np.array([-math.sin(an),math.cos(an),0]);pp=top+np.array([0,0,.05]);M_=11;pts=[pp]
        for i in range(M_):e=el-1.75*((i+1)/M_)**1.35;pp=pp+(d*math.cos(e)+np.array([0,0,math.sin(e)]))*ln/M_;pts.append(pp)
        for i in range(1,M_+1):
            u=i/M_;w=.62*math.sin(min(1,u*1.12+.10)*math.pi)**.6+.05;tg=pts[i]-pts[i-1];tg/=np.linalg.norm(tg)
            for sd in(-1,1):
                for q in(0,.5):b_=pts[i-1]*(1-q)+pts[i]*q;tp=b_+s*sd*w+tg*w*.65-np.array([0,0,w*.42]);b=len(v);v+=[b_-tg*.075,b_+tg*.075,tp];f.append((b,b+1,b+2));h_=.45+.5*u;uv+=[(0,h_)]*3
    m=mesh('fr',v,f,uv,True);m.materials.append(fr);o.append(obj('f',m,'tmp'))
    for k in range(4):an=k*1.6+.4;o.append(obj('n',lathe([(.24*math.sin(t)+.0001,-.24*math.cos(t)) for t in np.linspace(0,math.pi,10)],12),'tmp',nut,top+np.array([math.cos(an)*.30,math.sin(an)*.30,-.24])))
    return join(o,f'palm{seed}','tmp')
