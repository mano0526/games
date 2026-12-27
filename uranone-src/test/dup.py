# 同じ 台詞が 2回 以上 出ていないか
import sys,collections
for f in sys.argv[1:]:
    L=[l for l in open(f).read().replace('\n「','「').split('\n') if ':' in l]; c=collections.Counter(L); d=[(n,l) for l,n in c.items() if n>1]; print(f.split('/')[-1],len(L),'行　くり返し',len(d)); [print('  ',n,l) for n,l in d[:12]]
