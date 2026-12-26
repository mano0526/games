# pic.py 出力 "幅x高さ,幅x高さ" 手順.json [追加]：古い絵を消してから撮り、横に並べる。失敗は 失敗と出す
import sys, subprocess, os; from PIL import Image
S='/tmp/claude-0/s/856406335250/scratchpad'; os.chdir('/home/user/games'); out,sz,js=sys.argv[1:4]; ex=sys.argv[4:]; A=[]
if os.path.exists(out+'.jpg'): os.remove(out+'.jpg')
for z in sz.split(','):
    w,h=z.split('x'); t=f'{out}_{z}'
    if os.path.exists(t+'.jpg'): os.remove(t+'.jpg')
    r=subprocess.run([S+'/venv/bin/python','salvage-src/test/play.py',t,w,h,open(js).read()]+ex,capture_output=True,text=True); print(z,r.stdout[-900:],r.stderr[-300:])
    if not os.path.exists(t+'.jpg'): sys.exit('撮影 失敗 '+z)
    A.append(Image.open(t+'.jpg'))
I=Image.new('RGB',(sum(a.width for a in A),max(a.height for a in A))); x=0
for a in A: I.paste(a,(x,0)); x+=a.width
I.save(out+'.jpg',quality=88)
