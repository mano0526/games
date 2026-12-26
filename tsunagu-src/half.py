# 弱い機械 WEAK 用の 半分の 絵を ../tsunagu-assets/s/ に つくる（build.py が よぶ。元が 変わった 物だけ）
import glob, hashlib, io, json, os, struct
R = os.path.dirname(os.path.abspath(__file__)); O = R + '/../tsunagu-assets/s/'
def half(im, q=86):
    a = 'A' in im.mode; im = im.convert('RGBa' if a else 'RGB'); im = im.resize((im.width // 2, im.height // 2), 4).convert('RGBA' if a else 'RGB') # 4＝BOX（ますの 平均。地面の 9枚の さかい目が まざらない）
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=5); return b.getvalue()
def glb(b):
    from PIL import Image
    n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bn = b[28 + n:28 + n + struct.unpack('<I', b[20 + n:24 + n])[0]]; im = {}
    for i in j['images']:
        v = j['bufferViews'][i['bufferView']]; p = Image.open(io.BytesIO(bn[v.get('byteOffset', 0):][:v['byteLength']])); 
        if p.width >= 1024: im[i['bufferView']] = half(p)
    o = bytearray()
    for k, v in enumerate(j['bufferViews']): # 圧縮した 形は 拡張の 中の 場所を 直す
        m = v.get('extensions', {}).get('EXT_meshopt_compression'); t = m or v
        if t['buffer'] != 0: raise SystemExit('half.py：buffer が 0でない')
        d = im.get(k) or bn[t.get('byteOffset', 0):][:t['byteLength']]
        while len(o) % 8: o.append(0)
        t['byteOffset'] = len(o); t['byteLength'] = len(d); o += d
    while len(o) % 4: o.append(0)
    j['buffers'][0]['byteLength'] = len(o); s = json.dumps(j, separators=(',', ':')).encode(); s += b' ' * (-len(s) % 4)
    return struct.pack('<4sII', b'glTF', 2, 28 + len(s) + len(o)) + struct.pack('<I4s', len(s), b'JSON') + s + struct.pack('<I4s', len(o), b'BIN\0') + bytes(o)
def run():
    os.makedirs(O, exist_ok=True); F = R + '/half.json'; old = json.load(open(F)) if os.path.exists(F) else {}; new = {}
    for f in sorted(glob.glob(R + '/assets/*.webp') + [R + '/assets/props.glb']):
        k = os.path.basename(f); b = open(f, 'rb').read(); 
        if k == 'cards.webp': continue # 葉の ふちが 切れるので 半分に しない
        new[k] = h = hashlib.sha1(b).hexdigest()
        if old.get(k) == h and os.path.exists(O + k): continue
        from PIL import Image
        if k == 'props.glb': d = glb(b)
        else:
            i = Image.open(f); d = half(i) if i.width >= 1024 else b
        open(O + k, 'wb').write(d); print('半分', k, len(b), '→', len(d))
    json.dump(new, open(F, 'w'), indent=0, sort_keys=True)
if __name__ == '__main__': run()
