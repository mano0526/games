# 使う字だけを 書体から取り出す： python font.py 書体の置き場
import sys, glob, os, subprocess
H = os.path.dirname(os.path.abspath(__file__)); R = H + '/..'; F = sys.argv[1]; t = ''.join(open(f, encoding='utf8').read() for f in [R + '/salvage.html', *[f for f in glob.glob(R + '/salvage/src/*.js') if 'three' not in f]])
ch = sorted(set(c for c in t if ord(c) > 32) | set(map(chr, range(0x20, 0x7f))) | set(map(chr, range(0x3041, 0x30ff))) | set('０１２３４５６７８９％，。、「」！？／')); os.makedirs(R + '/salvage/font', exist_ok=True); open('/tmp/_ch.txt', 'w').write(''.join(ch))
for a, b in [('ofl_delagothicone_DelaGothicOne-Regular', 'dela'), ('ofl_zenkakugothicnew_ZenKakuGothicNew-Bold', 'zkg-b'), ('ofl_zenkakugothicnew_ZenKakuGothicNew-Black', 'zkg-k')]: subprocess.check_call([sys.executable, '-m', 'fontTools.subset', f'{F}/{a}.ttf', '--text-file=/tmp/_ch.txt', '--flavor=woff2', f'--output-file={R}/salvage/font/{b}.woff2'])
for a in ['delagothicone', 'zenkakugothicnew']: open(f'{R}/salvage/font/{a}-OFL.txt', 'w').write(open(f'{F}/ofl_{a}_OFL.txt').read())
os.remove('/tmp/_ch.txt'); print(len(ch), '字')
