# 全部の 部屋を 書き出す：python3 art/rooms.py uranone/r [名前…]
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
import town,indoor,dark,paper,sea,tower,hall,machi,ura,paint
A=dict(street=town.street,naru=indoor.naru_room,home=indoor.living,hall=indoor.hall,music=indoor.music,gate=indoor.gate,**dark.ALL,**paper.ALL,**sea.ALL,**tower.ALL,**hall.ALL,**machi.ALL,**ura.ALL)
if __name__=='__main__':
    from multiprocessing import Pool
    n=sys.argv[2:] or list(A)
    def go(k):
        paint.TONE='dark' if k in dark.ALL or (k in paper.ALL and k not in('plaza','lib')) or (k in sea.ALL and k!='minato') or (k in tower.ALL and k!='yagura') or k in hall.ALL or k in machi.ALL or k in ura.ALL else 'light'
        A[k]().save(sys.argv[1])
        if k in('street','naru','home','hall','music','gate'): town.NIGHT=1; A[k]().night(sys.argv[1]); town.NIGHT=0
        if k in('plaza','lib','minato','yagura'): town.NIGHT=1; A[k]().night(sys.argv[1]); town.NIGHT=0
        if k in('street','naru','home','plaza','lib','minato'):   # 朝の 空と 海
            K=('sky','sea'); o={q:paint.RL[paint.RAMP[q]].copy() for q in K}
            for q,c in(('sky',('#4f86c8','#78b0e0','#a8d4f0','#dcf0f8','#ffffff')),('sea',('#1c4f86','#2f7fb4','#58aed0','#a4dcec','#f4ffff'))):
                a=paint.np.array([paint.hx(z) for z in c]); t=paint.np.linspace(0,4,8); i=paint.np.minimum(t.astype(int),3); f=(t-i)[:,None]; paint.RL[paint.RAMP[q]]=a[i]*(1-f)+a[i+1]*f
            sea.SHIP=1; A[k]().night(sys.argv[1],'_m'); sea.SHIP=0
            for q in K: paint.RL[paint.RAMP[q]]=o[q]
        return k
    with Pool(4) as p: print(p.map(go,n,1))
