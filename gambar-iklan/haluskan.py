"""python haluskan.py <masuk.png> <keluar.png> [batas langit kosong, piksel pada lebar 1080]
Menghaluskan sisa bintik render. Bagian yang berisi tulisan (layar HP dan kartu) dan tepi tajam dipertahankan."""
import sys
import cv2
import numpy as np

a = cv2.imread(sys.argv[1])
s = a.shape[1] / 1080
halus = cv2.fastNlMeansDenoisingColored(a, None, 2.2, 5, 3, 11)
warna = cv2.GaussianBlur(a.astype(np.float32) - halus, (0, 0), 8 * s)  # penghalusan menggeser warna sedikit; kembalikan
halus_w = np.clip(halus + warna, 0, 255)
# Tepi tajam dicari dari versi yang sudah halus, supaya bintik tidak dikira tepi.
g = cv2.GaussianBlur(cv2.cvtColor(halus, cv2.COLOR_BGR2GRAY), (0, 0), 0.8 * s).astype(np.float32)
tepi = np.hypot(cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)) * s
# Sedikit bintik asli (30%) disisakan supaya gradasi langit dan air tidak bergaris.
asli = np.clip((tepi - 14) / 30, 0.3, 1)
asli = cv2.GaussianBlur(cv2.dilate(asli, np.ones((3, 3))), (0, 0), 0.7 * s)[..., None]
hasil = a * asli + halus_w * (1 - asli)
# Langit kosong di atas kartu: ratakan tangga warna 8-bit, lalu taburkan bintik sangat halus supaya tidak bergaris.
batas = int((int(sys.argv[3]) if len(sys.argv) > 3 else 372) * s)
langit = cv2.GaussianBlur(a[: batas + int(8 * s)].astype(np.float32), (0, 0), 9 * s)[:batas]
campur = np.clip((batas - np.arange(batas)) / (30 * s), 0, 1)[:, None, None]
hasil[:batas] = langit * campur + hasil[:batas] * (1 - campur)
acak = np.random.default_rng(1)
hasil += acak.random(hasil.shape) - acak.random(hasil.shape)
cv2.imwrite(sys.argv[2], np.clip(np.rint(hasil), 0, 255).astype(np.uint8))
