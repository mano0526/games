# よそのファイルが 出している名前を、読みこまずに 使っていないか
import re,glob
E={}; T={f:open(f).read() for f in glob.glob('/home/user/games/salvage/src/*.js') if 'three' not in f}
for f,t in T.items():
    for m in re.finditer(r'export (?:const|let|class|function) ([^;]*)',t):
        for q in re.findall(r'(?:^|, )([A-Za-z_]\w*)(?: = | \{|\()',m[1]): E.setdefault(q,f)
bad=0
for f,t in T.items():
    c=re.sub(r"'(?:\\.|[^'\\\n])*'|//[^\n]*|/\*.*?\*/",'""',t,flags=re.S)
    for n,o in E.items():
        if o==f or len(n)<2 or n in 'under at mix add clamp uv pick join'.split(): continue
        if re.search(r'(?<![\w.$])'+n+r'(?=[.\[(])',c) and not re.search(r'import[^;]*\b'+n+r'\b',t) and not re.search(r'(?:const|let|var|function|class|,|\(|\{|\[)\s*'+n+r'\b\s*(?:=[^=]|\(|\{|,|\)|\}|\]| of | in )',c): print('読みこみ漏れ?',f.split('/')[-1],n); bad=1
print('読みこみ ○' if not bad else '')
