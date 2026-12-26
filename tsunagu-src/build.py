# python3 build.py → ../tsunagu.html を つくる。同じ名前の 関数・const が 2つ あったら 止める
import re, glob, os, sys, subprocess
R = os.path.dirname(os.path.abspath(__file__)); src = ''; seen = {}; bad = 0
for f in sorted(glob.glob(R + '/src/*.js')):
    s = open(f, encoding='utf8').read(); src += f'\n// ---- {os.path.basename(f)}\n' + s
    for m in re.finditer(r'^(?:const|let|function|class)\s+([A-Za-z_$][\w$]*)', s, re.M):
        if m[1] in seen: print('同じ名前:', m[1], seen[m[1]], f); bad = 1
        seen[m[1]] = f
    for m in re.finditer(r'^const (\w+) = \{', s, re.M): # 入れ物の 中の 同じ名前の 関数
        b = s[m.end():s.find('\n};', m.end())]; k = {}
        for q in re.finditer(r'(?:^  |, |; |\} )(?:get )?([a-zA-Z]\w*)\([\w, ={}\[\].\'-]*\) \{', b):
            pass
        for q in re.finditer(r'^  ([a-zA-Z]\w*)\(', b, re.M):
            if q[1] in k: print('入れ物の 中で 同じ名前:', m[1], q[1]); bad = 1
            k[q[1]] = 1
if bad: sys.exit(1)
import shutil
os.makedirs(R + '/../tsunagu-assets', exist_ok=True); A = R + '/../tsunagu-assets/'
for f in glob.glob(R + '/assets/*'):
    if f.endswith('.bin'): import gzip; open(A + os.path.basename(f)[:-3] + 'gz', 'wb').write(gzip.compress(open(f, 'rb').read(), 9, mtime=0))
    else: shutil.copy(f, A)
sys.path.insert(0, R); import half; half.run()
h = open(R + '/index.template.html', encoding='utf8').read().replace('/*SRC*/', src); open('/tmp/_ts.js', 'w').write(src); r = subprocess.run(['node', '--check', '/tmp/_ts.js'])
if r.returncode: sys.exit('文法の あやまり：tsunagu.html は 変えていない')
open(R + '/../tsunagu.html', 'w', encoding='utf8').write(h); print('ok', len(h))
