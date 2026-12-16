"""LPC-Flüstern: ersetzt die Stimmanregung durch Rauschen, Formanten bleiben. Aufruf: python werkzeug/fluestern.py ein.wav aus.wav"""
import sys, numpy as np, soundfile as sf
from scipy.linalg import solve_toeplitz
from scipy.signal import lfilter, butter
x, sr = sf.read(sys.argv[1]); x = x.mean(1) if x.ndim > 1 else x
N, H, P = int(.032*sr), int(.008*sr), 24
w = np.hanning(N); y = np.zeros(len(x)+N); norm = np.zeros(len(x)+N)
rng = np.random.default_rng(0)
for s in range(0, len(x)-N, H):
    f = x[s:s+N]*w
    r = np.correlate(f, f, 'full')[N-1:N+P]
    if r[0] < 1e-9: continue
    r[0] *= 1.0001
    a = np.concatenate([[1], -solve_toeplitz(r[:P], r[1:P+1])])
    e = lfilter(a, [1], f); g = np.sqrt(np.mean(e**2))
    y[s:s+N] += lfilter([1], a, rng.standard_normal(N)*g)*w; norm[s:s+N] += w**2
y = y[:len(x)]/np.maximum(norm[:len(x)], 1e-3)
y = lfilter(*butter(2, 300/(sr/2), 'high'), y)
sf.write(sys.argv[2], y/np.abs(y).max()*0.5, sr)
