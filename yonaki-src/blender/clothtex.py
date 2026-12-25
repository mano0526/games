# 服の 絵：しわ（fold.py の 結果）＋ 服の 元の 凹凸 → p_fold_名前 ／ 織り目（Poly Haven の 写し取り）→ fab_〜
# S=… MH=… FAB=布の絵の置き場 python clothtex.py 出力先 [fab]
import sys, os, json, glob, numpy as np, cv2; from PIL import Image
S, D = os.environ['S'], sys.argv[1]; TX = os.environ['MH'].rstrip('/') + '/textures/'; R = 1024
def fill(a, ok):
    L = [(a * ok[..., None], ok.astype(np.float32))]
    while min(L[-1][1].shape) > 2: x, w = L[-1]; h, k = w.shape; L.append((cv2.resize(x, (k // 2, h // 2), interpolation=cv2.INTER_AREA), cv2.resize(w, (k // 2, h // 2), interpolation=cv2.INTER_AREA)))
    x, w = L[-1]; f = x / np.maximum(w, 1e-6)[..., None]
    for x, w in L[-2::-1]: u = cv2.resize(f, w.shape[::-1], interpolation=cv2.INTER_LINEAR); f = np.where(w[..., None] > .999, x, x + u * (1 - w[..., None]))
    return f
if 'fab' in sys.argv:
    F = os.environ['FAB'] + '/'
    for o, n, k in (('wool', 'poly_wool_herringbone', 1.), ('knit', 'jogging_melange', 1.), ('twill', 'denim_fabric_05', 1.), ('plain', 'terlenka', 1.)):
        nn = np.asarray(Image.open(f'{F}{n}_n.jpg').convert('RGB').resize((R, R), 1), float) / 127.5 - 1; h = np.asarray(Image.open(f'{F}{n}_d.jpg').convert('L').resize((R, R), 1), float); c = np.asarray(Image.open(f'{F}{n}_c.jpg').convert('RGB').resize((R, R), 1), float) @ [.3, .59, .11]
        sl = nn[..., :2] / np.maximum(nn[..., 2:], .3); sl -= sl.mean((0, 1)); sd = sl.std(); sl *= .16 / sd   # 織りの 強さを そろえる
        c = c / c.mean(); h = (h - cv2.GaussianBlur(h, (0, 0), 12)); h /= h.std() + 1e-6; a = np.clip(1 + (c - 1) * 1.2 + h * .06, .4, 1.6) / 2; Image.fromarray((np.clip(np.stack([sl[..., 0] * .5 + .5, sl[..., 1] * .5 + .5, a], -1), 0, 1) * 255 + .5).astype('u1')).save(f'{D}/t/fab_{o}.webp', quality=88, method=5); print(o, round(float(sd), 3), round(float(c.std()), 3))
J = json.load(open(S + '/pp.json')); 
for f in sorted(glob.glob(f'{S}/fold/*.npz')):
    if 'mec' in f: continue
    w = os.path.basename(f)[:-4]; q = np.load(f); a, k = q['a'][::-1], q['w'][::-1]; ok = k > 0; a = np.where(ok[..., None], a / np.maximum(k, 1)[..., None], 0).astype(np.float32); a[..., :2] = np.clip(a[..., :2], -1.6, 1.6); a = fill(a, ok); a = cv2.GaussianBlur(a, (0, 0), .8)
    nt = json.load(open(f'{S}/ppl/{w}.json'))['cloth']['nt']; sl = a[..., :2].copy(); sl[..., 1] *= 1   # 上向き＋
    if nt and os.path.exists(TX + nt): n = np.asarray(Image.open(TX + nt).convert('RGB').resize((R, R), Image.LANCZOS), np.float32) / 127.5 - 1; sl += n[..., :2] / np.maximum(n[..., 2:], .3) * .8
    cv = np.clip(a[..., 2] / 5, -1, 1) * .5; v = sl / np.sqrt(1 + (sl ** 2).sum(-1, keepdims=True)); im = np.stack([v[..., 0] * .5 + .5, v[..., 1] * .5 + .5, .5 + cv * .5], -1); Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype('u1')).save(f'{D}/t/p_fold_{w}.webp', quality=88, method=5); J[w]['cloth']['f'] = 1; J[w]['cloth']['den'] = round(float(q['den']), 3); J[w]['cloth'].pop('n', None); print(w, os.path.getsize(f'{D}/t/p_fold_{w}.webp') >> 10, 'KB')
# 顔：影（焼きこみ）＋ 肌の 絵から 起こした しわ・毛穴
for w in J:
    f = f'{S}/fold/{w}_ao.npy'
    if not os.path.exists(f): continue
    sn = json.load(open(f'{S}/ppl/{w}.json'))['skin']['tex']; age = .55 if w == 'me' else .68 if '_old_asian_f' in sn else .82 if '_old' in sn else .42 if 'middle' in sn else .20   # 若い肌に しわを 強く出さない
    ao = np.load(f).astype(np.float32); ao = cv2.GaussianBlur(np.clip(ao, 0, 1), (0, 0), .8); t = np.asarray(Image.open(TX + json.load(open(f'{S}/ppl/{w}.json'))['skin']['tex']).convert('RGB').resize((2048, 2048), 1), np.float32) @ [.3, .5, .2]; t = t.astype(np.float32); G_ = lambda s: cv2.GaussianBlur(t, (0, 0), s); h = np.clip((G_(1.) - G_(9)) / 9, -1.2, 1.2) * 1.3 * age; rg = np.random.default_rng(5); n = cv2.GaussianBlur(rg.standard_normal((2048, 2048)).astype(np.float32), (0, 0), 1.1); n /= n.std(); h += -np.maximum(n - .6, 0) * .10   # 毛穴＝小さな くぼみ
    gx = cv2.Sobel(h, cv2.CV_32F, 1, 0) / 8; gy = cv2.Sobel(h, cv2.CV_32F, 0, 1) / 8; sl = np.stack([-gx, gy], -1) * 2.2; use = cv2.resize((np.load(f) > .001).astype(np.float32), (2048, 2048)); sl *= cv2.GaussianBlur(cv2.dilate(use, np.ones((9, 9))), (0, 0), 3)[..., None]; sl = cv2.resize(np.clip(sl, -.9, .9), (1536, 1536), interpolation=cv2.INTER_AREA); ao = cv2.resize(ao, (1536, 1536)); im = np.stack([sl[..., 0] * .5 + .5, sl[..., 1] * .5 + .5, ao], -1); Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype('u1')).save(f'{D}/t/p_face_{w}.webp', quality=86, method=5); J[w]['skin']['g'] = 1; J[w]['lock'] = 0 if w == 'me' else dict(col=J[w]['hair']['col'], t='p_hair_toigo_curled_under_bob_with_bangs_dye'); print(w, '顔', os.path.getsize(f'{D}/t/p_face_{w}.webp') >> 10, 'KB')
json.dump(J, open(S + '/pp.json', 'w')); W = json.load(open(D + '/world.json')); W['ppl'] = J; json.dump(W, open(D + '/world.json', 'w'), ensure_ascii=False, separators=(',', ':'))
