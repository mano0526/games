# 使い方: python build.py [名前…]  造形→AO焼き→himori/data/{env,char}.bin
import sys,os,pickle,subprocess
C=os.environ.get('HC',os.path.join(os.path.dirname(os.path.abspath(__file__)),'.cache'));os.makedirs(C,exist_ok=True)
CH=['hero','bandit','spear','brute','boss'];WP=['katana','nodachi','yari','kanabo','yumi']
ENV={ # 名前:(式, AO距離, 遠景の軽い形)
'minkaA':("env.minka(seed=1,ruin=.05)",1.4,"D.18"),'minkaB':("env.minka(W=3.6,D=2.7,seed=5,lit=True,ruin=.03)",1.4,"D.18"),'minkaC':("env.minka(W=4.8,D=3.2,seed=9,ruin=.22)",1.4,"D.18"),
'kura':("env.kura()",1.4,"D.2"),'shed':("env.shed()",1,"D.25"),'shrine':("env.shrine()",1.4,"D.25"),'torii':("env.torii()",1.2,None),'toro':("env.toro()",.6,None),'lampost':("env.lampost()",.6,None),'well':("env.well()",.8,None),
'barrel':("env.barrel()",.5,None),'cart':("env.cart()",.7,None),'fence':("env.fence()",.7,None),'bfence':("env.bfence()",.4,None),'swall':("env.swall()",.7,"D.25"),'jizo':("env.jizo()",.5,None),'nobori':("env.nobori()",.5,None),'stepst':("env.stepst()",.8,None),
'rockA':("rk(11,(.9,.62,.7))",.8,None),'rockB':("rk(23,(.6,.5,.8))",.8,None),'rockC':("rk(37,(.35,.22,.3),2)",.5,None),'pebble':("rk(41,(.12,.07,.1),0)",.2,None),
'slabA':("rk(51,(.46,.10,.36),2)",.3,None),'slabB':("rk(57,(.36,.10,.44),2)",.3,None),'slabC':("rk(63,(.52,.09,.42),2)",.3,None),
'mapleA':("trees.maple(1)",2.2,"trees.maple(1,cards=260,cs=1.75,lv=4)"),'mapleB':("trees.maple(4,h=1.7,cards=700,r=.15)",2.2,"trees.maple(4,h=1.7,cards=220,r=.15,cs=1.75,lv=4)"),'mapleBig':("trees.maple(7,h=2.9,cards=1900,r=.42)",3,None),
'cedarA':("trees.cedar(1,16)",2,"trees.cedar(1,16,.45)"),'cedarB':("trees.cedar(2,12.5)",2,"trees.cedar(2,12.5,.45)"),'bambooA':("trees.bamboo(1)",1.5,"trees.bamboo(1,q_=9,lo=1)"),'bambooB':("trees.bamboo(2,7)",1.5,"trees.bamboo(2,7,q_=9,lo=1)"),
'shrubA':("trees.shrub(1)",.8,"trees.shrub(1,16,.8)"),'shrubB':("trees.shrub(2,34,.45)",.6,"trees.shrub(2,13,.55)"),'fern':("trees.fern(1)",.4,None),'susuki':("trees.susuki(1)",.5,None),'grassA':("trees.grass(1)",0,None),'grassB':("trees.grass(2,4,.30)",0,None),'log':("trees.log()",.5,None)}
def job(n):
    import env,trees,char
    from blib import M,setup,bake_ao,decimate,rng
    import blib,numpy as np
    def rk(s,r,d=3):m=M();env.stones(m,[0,0,0],r,det=d,seed=s);return m
    blib.rng.bit_generator.state=np.random.default_rng(sum(map(ord,n))).bit_generator.state;setup(40);G=dict(env=env,trees=trees,char=char,rk=rk);out={}
    if n in CH:
        m=char.build(n);bake_ao(m,.22,False)
        if n=='hero': # 笠のかげで 目もとが つぶれないように
            i=(m.P[:,1]>1.56)&(m.P[:,2]>.05)&(np.abs(m.P[:,0])<.085)&(m.P[:,1]<1.74);print('顔',i.sum(),m.C[i,0].mean());m.C[i,0]=.55+.45*m.C[i,0]
        out[n]=m
    elif n in WP:out[n]=bake_ao(dict(katana=char.katana,nodachi=lambda:char.katana(1.02,.036),yari=char.yari,kanabo=char.kanabo,yumi=char.yumi)[n](),.05,False)
    else:
        e,d,l=ENV[n];m=eval(e,G);fl=n not in('rockA','rockB','rockC','pebble','slabA','slabB','slabC')
        if d:bake_ao(m,d,fl,skip=('leaf','lantern'))
        else:m.fin()
        out[n]=m
        if l:out[n+'_l']=decimate(m,float(l[1:])) if l[0]=='D' else bake_ao(eval(l,G),d,True,skip=('leaf',))
    pickle.dump({k:(v.P,v.N,v.UV,v.C,v.JJ,v.WW,v.FF) for k,v in out.items()},open(f'{C}/{n}.pkl','wb'))
def pack():
    from blib import M,write
    def ld(ns):
        r={}
        for n in ns:
            if not os.path.exists(f'{C}/{n}.pkl'):print('なし',n);continue
            for k,v in pickle.load(open(f'{C}/{n}.pkl','rb')).items():
                m=M();m.p=[v[0]];m.n=[v[1]];m.uv=[v[2]];m.c=[v[3]];m.j=[v[4]];m.w=[v[5]];m.f={a:[b] for a,b in v[6].items()};m.k=len(v[0]);r[k]=m
        return r
    write('../himori/data/env',ld(ENV));write('../himori/data/char',ld(CH),True);write('../himori/data/weapon',ld(WP))
if __name__=='__main__':
    a=sys.argv[1:]
    if a and a[0]=='-j':job(a[1])
    elif a==['pack']:pack()
    else:
        ns=a or CH+WP+list(ENV);ps=[]
        from concurrent.futures import ThreadPoolExecutor as T
        def go(n):
            r=subprocess.run([sys.executable,__file__,'-j',n],capture_output=True,text=True);
            if r.returncode:print('失敗',n,r.stderr[-700:])
        with T(4) as ex:list(ex.map(go,ns))
        pack()
