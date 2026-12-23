"""Mengukur suara dari MP4 jadi: kapan tiap bunyi benar-benar terdengar dibanding frame gambarnya.
Jalankan: python ambil/cek_suara.py out/<berkas>.mp4"""
import subprocess, sys
import numpy as np

SR = 48000
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
a = np.frombuffer(raw, dtype="<f4")
halus = lambda x, n: np.sqrt(np.convolve(x * x, np.ones(n) / n, "same"))
d = np.diff(np.diff(a, prepend=0), prepend=0)
tajam = halus(d, 48)  # awal bunyi yang keras: klik, percik, ketukan
lowpass = np.convolve(a, np.ones(160) / 160, "same")
nada = halus(a - lowpass, 144)  # nada lembut (di atas kira-kira 300 Hz), jauh dari gemuruh ombak
CUES = {"batu 1": 90, "centang 1": 354, "centang 2": 396, "centang 3": 438, "batu 2": 540, **{f"hari {i+1}": 564 + 12 * i for i in range(7)},
        **{f"tetes {i+1}": 654 + 12 * i for i in range(5)}, "kibas kalender": 720, "ketik": 872, "batu 3": 960, "sakelar": 1230, "batu 4": 1320, "centang HP": 1374, "tiba laptop": 1416,
        **{f"label {i+1}": 1436 + 15 * i for i in range(3)}, **{f"tumpuk {i+1}": 1536 + 14 * i for i in range(4)}, "penutup": 1588}
buruk = 0
for nama, c in CUES.items():
    lembut = nama.startswith(("hari", "tetes", "label", "tiba", "penutup"))
    e = nada if lembut else tajam
    s = int((c - 5) / 60 * SR); z = e[s:s + int(11 / 60 * SR)]
    dasar = np.percentile(e[s - 1200:s], 80)
    kena = np.argmax(z > max(dasar * (1.6 if lembut else 2.5), z.max() * (0.4 if lembut else 0.2)))
    selisih = (s + kena) / SR * 60 - c
    tanda = "" if abs(selisih) <= 2 else "  <-- periksa"
    buruk += bool(tanda)
    print(f"{nama:15} frame {c:5} selisih {selisih:+.2f}  +{20 * np.log10(z.max() / dasar):.0f} dB di atas sebelumnya{tanda}")
print("di luar 2 frame:", buruk, "| panjang", round(len(a) / SR, 3), "dtk")
