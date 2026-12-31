# 音づくりの 道具。録音は VSCO 2 CE（CC0）＝ env VS。水の音は 泡の ふるえ（大きさで 高さが 決まる）を 重ねて 作る
import numpy as np, os, glob, subprocess, warnings
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
warnings.filterwarnings('ignore'); SR = 44100; VS = os.environ['VS']; R = np.random.default_rng(7)
def seed(k): global R; R = np.random.default_rng(k)
def rng(): return R
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x, axis=0)
def lp(x, a, o=2): return sosfilt(butter(o, a, fs=SR, output='sos'), x, axis=0)
def hp(x, a, o=2): return sosfilt(butter(o, a, 'high', fs=SR, output='sos'), x, axis=0)
def T(s): return np.arange(int(s * SR)) / SR
def nz(n): return R.normal(size=int(n))
def nrm(x): return x / (np.abs(x).max() + 1e-9)
def ds(x, k): return np.tanh(x * k) / np.tanh(k)
def env(t, a, d): return np.minimum(1, t / a) * np.exp(-np.maximum(t - a, 0) / d)
def sw(f): return 2 * np.pi * np.cumsum(f) / SR
CA = {}
def rec(p):  # 録音を 1つ（モノラル・頭の 無音を けずる・最大1）
    if p not in CA:
        g = sorted(glob.glob(f'{VS}/{p}')); assert g, p
        r, x = wavfile.read(g[0]); x = x.astype(np.float32); x = x.mean(1) if x.ndim > 1 else x; x /= np.abs(x).max() + 1e-9
        if r != SR: x = np.interp(np.arange(int(len(x) * SR / r)) * r / SR, np.arange(len(x)), x)
        i = int(np.argmax(np.abs(x) > .02)); CA[p] = x[max(0, i - 40):]
    return CA[p]
def rt(x, k): return np.interp(np.arange(int(len(x) / k)) * k, np.arange(len(x)), x)   # 速さ（高さ）を かえる
def cut(x, s, f=.05): n = min(len(x), int(s * SR)); y = x[:n].copy(); m = min(n, int(f * SR)); y[n - m:] *= np.linspace(1, 0, m) ** 1.5; return y
def mix(*q):  # (音, 大きさ, おくれ秒) を 重ねる
    n = max(int(d * SR) + len(x) for x, g, d in q); y = np.zeros(n)
    for x, g, d in q: i = int(d * SR); y[i:i + len(x)] += x * g
    return y
def bub(l, n, lo, hi, dl=.5, up=.35, q=1.):  # 泡：n 個を l 秒の 中に。小さい泡ほど 高く 短く 鳴り、鳴りながら 高くなる
    y = np.zeros(int((l + .25) * SR))
    for _ in range(n):
        f = np.exp(R.uniform(np.log(lo), np.log(hi))); a = R.beta(1, 2.2) * l * dl * 2; a = min(a, l); d = (.13 / (f * .0011) + .0009 * f) ** -1 * 2.2 / q; m = int(min(.22, 6 / d) * SR); t = np.arange(m) / SR
        s = np.sin(2 * np.pi * f * (t + up * d * t * t * .5 * R.uniform(.2, 1))) * np.exp(-t * d) * np.minimum(1, t * 900); g = (lo / f) ** .45 * R.uniform(.35, 1); i = int(a * SR); y[i:i + m] += s[:len(y[i:i + m])] * g
    return y
def spit(l, lo, hi, d, a=.002): t = T(l); return bp(nz(len(t)), lo, hi) * env(t, a, d)
def thump(f0, f1, l, k=30, d=None): t = T(l); return np.sin(sw(f1 + (f0 - f1) * np.exp(-t * k))) * env(t, .002, d or l / 4)
def growl(l, f0, f1, form, rough=38, br=.35, a=.06, r=.15, jit=.03):  # のど：波の荒れた 低い声 → 口の形の 共鳴
    t = T(l); n = len(t); u = t / l; w = lp(nz(n), 18); w /= np.abs(w).max(); f = (f0 + (f1 - f0) * u) * (1 + jit * 4 * w); p = np.cumsum(f) / SR; s = 2 * (p % 1) - 1; s = s + .5 * np.sin(np.pi * p) + br * nz(n) * (.4 + .6 * (p % 1 < .3)); s *= 1 + .55 * np.sin(sw(rough * (1 + .5 * w))); y = np.zeros(n)
    for fa, fb, bw, g in form:
        m = 6; seg = np.zeros(n)
        for i in range(m + 1): c = fa + (fb - fa) * i / m; e = np.clip(1 - np.abs(u * m - i), 0, 1); seg += bp(s, c * (1 - bw), c * (1 + bw), 1) * e
        y += seg * g
    return ds(nrm(y), 1.8) * np.minimum(1, t / a) * np.minimum(1, (l - t) / r)
def mp3(x, br='96k', ch=1):
    x = np.asarray(x, np.float32); return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-c:a', 'libmp3lame', '-b:a', br, '-f', 'mp3', '-'], input=x.tobytes(), capture_output=True, check=True).stdout
def loud(x):  # 耳の 感じ方に 近い 大きさ（高い音を 強め・低い音を 弱め）。いちばん 大きい 0.12秒
    x = np.asarray(x, float); x = x.mean(1) if x.ndim > 1 else x; F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-3; f2 = f * f; A = 12194 ** 2 * f2 * f2 / ((f2 + 20.6 ** 2) * np.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2)) * 1.26; y = np.fft.irfft(F * A, len(x)) ** 2; m = int(.12 * SR); c = np.cumsum(np.r_[0, y]); return 10 * np.log10((c[m:] - c[:-m]).max() / m + 1e-12) if len(y) > m else 10 * np.log10(y.sum() / m + 1e-12)
