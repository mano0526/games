# 使う字だけの 書体を作る。文を変えたら やり直す
import sys,glob,subprocess,os
S=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__));t=''.join(open(f,encoding='utf8').read() for f in glob.glob(here+'/web/*.js')+glob.glob(here+'/web/*.html'))
c=set(t)|set(chr(i) for i in range(32,127))|set(chr(i) for i in range(0x3041,0x30ff))|set('、。・「」『』（）！？…―ー～〜＋−×％：／◀▶✓○×→←↑↓　０１２３４５６７８９ＡＢＸＹＬＲ')
open('/tmp/kg_c.txt','w',encoding='utf8').write(''.join(sorted(x for x in c if ord(x)>31)))
o=here+'/../kagari/f';os.makedirs(o,exist_ok=True)
for a,b in(('ShipporiMinchowght700','m'),('ZenKakuGothicNewwght500','g5'),('ZenKakuGothicNewwght700','g7')):
  subprocess.run(['pyftsubset',f'{S}/{a}.ttf','--text-file=/tmp/kg_c.txt','--flavor=woff2',f'--output-file={o}/{b}.woff2','--layout-features=*'],check=True);print(b,os.path.getsize(f'{o}/{b}.woff2')//1024,'KB')
