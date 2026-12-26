# 全部の 部屋を 書き出す：python3 art/rooms.py uranone/r [名前…]
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
import town,indoor,dark
A=dict(street=town.street,naru=indoor.naru_room,home=indoor.living,hall=indoor.hall,music=indoor.music,gate=indoor.gate,**dark.ALL)
if __name__=='__main__':
    from multiprocessing import Pool
    n=sys.argv[2:] or list(A)
    def go(k):
        A[k]().save(sys.argv[1])
        if k in('street','naru','home','hall','music','gate'): town.NIGHT=1; A[k]().night(sys.argv[1]); town.NIGHT=0
        return k
    with Pool(4) as p: print(p.map(go,n,1))
