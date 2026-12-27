P=$(cd "$(dirname "$0")";pwd); mkdir -p $1/ref; cd $1; for v in f fz b; do r=700; [ $2 = hq ] && r=1536; done
(timeout 900 python3 -I $P/ref.py $1 f $r $3 $4; timeout 900 python3 -I $P/ref.py $1 fz ${ZR:-700} $3 $4) >f.log 2>&1 & timeout 900 python3 -I $P/ref.py $1 b $r $3 $4 >b.log 2>&1 & wait
python3 -c "
from PIL import Image
for v in ('f','fz','b'):
    i=Image.open('ref/%s.png'%v); o=Image.new('RGB',i.size,(255,)*3); o.paste(i,mask=i.split()[3]); o.save('ref/%s_w.png'%v)
I=[Image.open('ref/%s_w.png'%v).resize((700,700)) for v in ('f','fz','b')]; o=Image.new('RGB',(2100,700)); [o.paste(i,(700*k,0)) for k,i in enumerate(I)]; o.save('ref/all.png')"
grep -hE 'Error|error' f.log b.log
