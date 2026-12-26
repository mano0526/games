# sculpt.py で 作った 一部の 体を、いまの assets/body.bin に 足す（同じ 名前は 入れかえ。ほかの 体は 1バイトも 変えない）： python joinbody.py 新しいbody.bin assets/body.bin
import sys, json
def rd(p):
    b = open(p, 'rb').read(); n = int.from_bytes(b[:4], 'little'); h = json.loads(b[4:4 + n]); d = b[4 + n:]; ks = sorted(h, key=lambda k: h[k]['o']); ends = [h[k]['o'] for k in ks[1:]] + [len(d)]
    return {k: (h[k], d[h[k]['o']:e]) for k, e in zip(ks, ends)}
old = rd(sys.argv[2]); new = rd(sys.argv[1]); keep = {k: v[1] for k, v in old.items() if k not in new}; old.update(new); head, out, off = {}, [], 0
for k, (h, b) in old.items(): head[k] = dict(h, o=off); out.append(b); off += len(b)
j = json.dumps(head, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(sys.argv[2], 'wb').write(len(j).to_bytes(4, 'little') + j + b''.join(out)); z = rd(sys.argv[2]); assert all(z[k][1] == b for k, b in keep.items()); print(len(z), '体', (len(j) + off) >> 10, 'KB')
