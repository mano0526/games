# 加速の 点火・減速の 空気の音 だけを 作る（sfx.py の 道具を 使う。ほかの音は 作り直さない）
import os
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sfx.py')).read();exec(s[:s.index("def boom(")])
t=T(1.5);n=len(t);x=lp(nz(n),110)*np.exp(-t*5)*7+bp(nz(n),120,2600)*np.exp(-t*3.6)*np.minimum(1,t*60)*1.3+1.2*np.sin(2*np.pi*np.cumsum(46+60*np.exp(-t*12))/SR)*np.exp(-t*4.5);x*=np.minimum(1,t*300);sv('abon',room(ds(x/np.abs(x).max(),2.6),.8,.22,2200),.9)
t=T(1.1);n=len(t);e=np.minimum(1,t/.06)*np.exp(-np.maximum(t-.12,0)*3.4);x=bp(nz(n),240,2400)*e+lp(nz(n),130)*e*2.6;x*=1+.55*np.sin(2*np.pi*23*t);sv('brake',ds(x/np.abs(x).max(),2),.85)
