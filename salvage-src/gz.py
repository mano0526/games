# 形のファイル（.bin）を 縮めた .bin.gz を 作る。.bin を 作り直したら 必ず（古い .gz が 残ると 古い形が 出る）。python gz.py
import glob, gzip, os
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/../salvage'); a = b = n = 0
for f in glob.glob('**/*.bin', recursive=True):
    if f.startswith('snd/'): continue  # 中身は mp3 なので 縮まない
    d = open(f, 'rb').read(); z = gzip.compress(d, 9, mtime=0); a += len(d); b += len(z)
    if not os.path.exists(f + '.gz') or open(f + '.gz', 'rb').read() != z: open(f + '.gz', 'wb').write(z); n += 1
print('作り直した', n, f'{a / 1e6:.1f}MB → {b / 1e6:.1f}MB')
