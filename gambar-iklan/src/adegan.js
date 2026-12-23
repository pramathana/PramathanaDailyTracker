import * as THREE from "three/webgpu";
import { WebGPUPathTracer } from "three-gpu-pathtracer/webgpu";
import { SETELAN, FORMAT } from "./setelan.js";

const LAYAR = "../video-iklan/public/layar/";
const rad = THREE.MathUtils.degToRad;
const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const campur = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const halus = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Gambar 360 derajat dari rumus: arah pandang -> warna. */
function langit(w, h, rumus) {
  const data = new Float32Array(w * h * 4);
  const d = new THREE.Vector3();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const phi = ((i + 0.5) / w - 0.5) * 2 * Math.PI, th = ((j + 0.5) / h - 0.5) * Math.PI;
    d.set(Math.cos(th) * Math.cos(phi), Math.sin(th), Math.cos(th) * Math.sin(phi));
    data.set([...rumus(d), 1], (j * w + i) * 4);
  }
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

async function gambar(nama) {
  const im = new Image();
  im.src = LAYAR + nama;
  await im.decode();
  return im;
}

function tekstur(sumber) {
  const t = new THREE.CanvasTexture(sumber);
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  return t;
}

function kotakBulat(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

function lempeng(w, h, r, tebal, lengkung) {
  const g = new THREE.ExtrudeGeometry(kotakBulat(w - 2 * lengkung, h - 2 * lengkung, r - lengkung), {
    depth: tebal - 2 * lengkung, bevelSize: lengkung, bevelThickness: lengkung, bevelSegments: 8, curveSegments: 40,
  });
  g.translate(0, 0, -tebal / 2 + lengkung);
  return g;
}

function permukaan(w, h, r) {
  const g = new THREE.ShapeGeometry(kotakBulat(w, h, r), 40);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

/** Bahan yang menampilkan gambar apa adanya, tidak terpengaruh cahaya adegan. */
const apaAdanya = (peta, opsi = {}) => new THREE.MeshPhysicalMaterial({ color: 0, roughness: 1, specularIntensity: 0, emissive: 0xffffff, emissiveMap: peta, ...opsi });

/** Menghapus gambar batu dari layar, karena batunya "sudah keluar" menjadi batu 3D. Tulisan dan angkanya tidak diubah. */
function tanpaBatu(im) {
  const c = Object.assign(document.createElement("canvas"), { width: im.width, height: im.height }), x = c.getContext("2d");
  x.drawImage(im, 0, 0);
  const x0 = 675, x1 = 1068, y0 = 985, y1 = 1340, d = x.getImageData(0, 0, im.width, im.height), b = d.data;
  const rata = (px, y) => [0, 1, 2].map((k) => { let n = 0, j = 0; for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { j += b[((y + v) * im.width + px + u) * 4 + k]; n++; } return j / n; });
  for (let y = y0; y < y1; y++) {
    const a = rata(x0 - 6, y), z = rata(x1 + 6, y);
    for (let i = x0; i < x1; i++) for (let k = 0; k < 3; k++) b[(y * im.width + i) * 4 + k] = a[k] + (z[k] - a[k]) * (i - x0) / (x1 - x0);
  }
  x.putImageData(d, 0, 0);
  return c;
}

async function buatHP(s) {
  const g = new THREE.Group();
  const lw = 0.72, lh = lw * 2532 / 1170, tepi = 0.022;
  const badan = new THREE.Mesh(lempeng(lw + 2 * tepi, lh + 2 * tepi, 0.115, 0.075, 0.016), new THREE.MeshPhysicalMaterial({ color: "#16303d", metalness: 0.75, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.12 }));
  const layar = new THREE.Mesh(permukaan(lw, lh, 0.095), apaAdanya(tekstur(tanpaBatu(await gambar("tema-terang.png")))));
  layar.position.z = 0.0385;
  g.add(badan, layar);
  g.children.forEach((m) => (m.position.y = s.tampak - lh / 2));
  g.position.set(s.x, 0, s.z);
  g.rotation.set(rad(s.rebah), rad(s.putar), 0);
  return g;
}

async function buatKartu(s, nama, jarakTepi) {
  const im = await gambar(nama);
  const cw = im.width + 2 * jarakTepi, ch = im.height + 2 * jarakTepi, r = 110;
  const c = Object.assign(document.createElement("canvas"), { width: cw, height: ch });
  const x = c.getContext("2d");
  x.fillStyle = "#f3f8fa";
  x.fillRect(0, 0, cw, ch);
  x.drawImage(im, jarakTepi, jarakTepi);
  const w = s.lebar, h = w * ch / cw, rr = r / cw * w, b = 0.012;
  const g = new THREE.Group();
  const kaca = new THREE.Mesh(lempeng(w + 2 * b, h + 2 * b, rr + b, 0.034, 0.012), new THREE.MeshPhysicalMaterial({ color: "#f2fafd", roughness: 0.32, transmission: 0.7, thickness: 0.03, ior: 1.45, attenuationColor: new THREE.Color("#bfe3ef"), attenuationDistance: 0.25 }));
  const isi = new THREE.Mesh(permukaan(w, h, rr), apaAdanya(tekstur(c), { transparent: true, opacity: 0.9 }));
  isi.position.z = 0.0185;
  g.add(kaca, isi);
  g.position.set(s.x, s.y, s.z);
  g.rotation.set(0, rad(s.putar), rad(s.miring));
  return g;
}

/** Empat batu dari bawah ke atas, ukuran dan warnanya mengikuti gambar di aplikasi. */
const BATU = [
  { warna: "#2f7598", a: 0.3, b: 0.117, geser: 0, miring: 1 },
  { warna: "#62b8cf", a: 0.236, b: 0.098, geser: -0.012, miring: -2 },
  { warna: "#e39178", a: 0.193, b: 0.086, geser: 0.01, miring: 3 },
  { warna: "#c8b48f", a: 0.142, b: 0.074, geser: -0.002, miring: -4 },
];

function buatBatu(s) {
  const g = new THREE.Group();
  let y = -s.tenggelam;
  BATU.forEach((k, n) => {
    const geo = new THREE.SphereGeometry(1, 160, 100);
    const p = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const lekuk = 1 + 0.018 * Math.sin(2.3 * v.x + n * 1.7) * Math.cos(1.9 * v.z + n) + 0.012 * Math.sin(3.1 * v.z + 2 * n + v.x);
      const datar = Math.sign(v.y) * Math.pow(Math.abs(v.y), 0.9);
      p.setXYZ(i, v.x * k.a * lekuk, datar * k.b, v.z * k.a * 0.86 * lekuk);
    }
    geo.computeVertexNormals();
    // Jahitan bola: samakan arah permukaan di kolom pertama dan terakhir.
    const nr = geo.attributes.normal, kol = 161;
    for (let j = 0; j <= 100; j++) {
      const a = j * kol, z = a + 160;
      v.set(nr.getX(a) + nr.getX(z), nr.getY(a) + nr.getY(z), nr.getZ(a) + nr.getZ(z)).normalize();
      nr.setXYZ(a, v.x, v.y, v.z); nr.setXYZ(z, v.x, v.y, v.z);
    }
    const bahan = new THREE.MeshPhysicalMaterial({ color: k.warna, roughness: 0.5, clearcoat: 0.55, clearcoatRoughness: 0.22 });
    if (n === 3) {
      const c = Object.assign(document.createElement("canvas"), { width: 1024, height: 512 }), x = c.getContext("2d");
      x.fillStyle = k.warna; x.fillRect(0, 0, 1024, 512);
      let acak = 7; const r = () => (acak = (acak * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 90; i++) { x.fillStyle = `rgb(110 88 56 / ${0.35 + 0.4 * r()})`; x.beginPath(); x.ellipse(r() * 1024, 110 + r() * 290, 2 + 4 * r(), 2 + 4 * r(), 0, 0, 7); x.fill(); }
      bahan.map = tekstur(c); bahan.color.set(0xffffff);
    }
    const m = new THREE.Mesh(geo, bahan);
    y += k.b;
    m.position.set(k.geser, y, 0);
    m.rotation.set(0, n * 0.9, rad(k.miring));
    y += k.b - 0.006;
    g.add(m);
  });
  g.position.set(s.x, 0, s.z);
  return g;
}

function buatAir(S) {
  const N = 760, k = 6.2, c = 0.075;
  const sumbu = (u) => c * Math.sinh(k * u);
  const geo = new THREE.PlaneGeometry(1, 1, N, N);
  const p = geo.attributes.position, { batu, hp, air } = S;
  const tinggi = (x, z) => {
    const r = Math.hypot(x - batu.x, z - batu.z) - 0.2;
    const q = Math.hypot(Math.max(0, Math.abs(x - hp.x) - 0.36), z - hp.z);
    const jauh = Math.exp(-Math.hypot(x, z) / 5);
    return air.riak * Math.cos(r * 46) * Math.exp(-Math.max(0, r) / 0.42) + air.riak * 0.35 * Math.cos(q * 60) * Math.exp(-q / 0.25)
      + 0.004 * jauh * Math.sin(1.7 * x + 2.9 * z) + 0.0025 * jauh * Math.sin(4.1 * x - 3.3 * z + 1);
  };
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = 0.1 + sumbu(i / N * 2 - 1), z = 0.35 + sumbu(j / N * 2 - 1);
    p.setXYZ(j * (N + 1) + i, x, tinggi(x, z), z);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: air.warna, roughness: air.kasar, ior: 1.33 }));
}

window.siapkan = async (w, h, format) => {
  const S = structuredClone(SETELAN);
  for (const [k, v] of Object.entries(FORMAT[format].ubah)) Object.assign(S[k], v);
  const renderer = new THREE.WebGPURenderer({ antialias: false });
  renderer.setPixelRatio(1);
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.NoToneMapping;
  await renderer.init();
  document.body.append(renderer.domElement);

  const scene = new THREE.Scene();
  const atas = lin("#cfe3ec"), ufuk = lin("#e9f1f4"), bawah = lin("#c2d6df");
  const utama = new THREE.Vector3(-0.62, 0.72, 0.55).normalize(), tepi = new THREE.Vector3(0.75, 0.42, -0.75).normalize();
  scene.environment = langit(1024, 512, (d) => {
    const dasar = d.y > 0 ? campur(ufuk, atas, halus(0, 0.9, d.y)) : campur(ufuk, bawah, halus(0, 0.5, -d.y));
    const u = S.cahaya.utama * halus(0.9, 0.955, d.dot(utama)), t = S.cahaya.tepi * halus(0.93, 0.97, d.dot(tepi));
    // Langit di dekat ufuk tetap terang supaya menyatu dengan latar; di atasnya diredupkan supaya bentuk benda terbaca.
    const l = S.cahaya.langit * (1 + (S.cahaya.redup - 1) * halus(0.2, 0.6, Math.abs(d.y)));
    return [dasar[0] * l + u + t * 0.92, dasar[1] * l + u * 0.97 + t * 0.98, dasar[2] * l + u * 0.92 + t];
  });
  const latarAtas = lin("#d3e6ee");
  scene.background = langit(1024, 2048, (d) => campur(lin(S.cahaya.kabut), campur(ufuk, latarAtas, halus(0.03, 0.13, d.y)), halus(0, 0.055, d.y)));

  scene.add(await buatHP(S.hp), buatBatu(S.batu), await buatKartu(S.kartuTren, "tren-isi.png", 70), await buatKartu(S.kartuAir, "air-8.png", 60), buatAir(S));

  const { fov, jarak, tunduk, garisAir, geser } = S.kamera;
  const kamera = new THREE.PerspectiveCamera(fov, w / h, 0.1, 500);
  const turun = rad(tunduk) + Math.atan((garisAir * 2 - 1) * Math.tan(rad(fov / 2)));
  kamera.position.set(geser, jarak * Math.tan(turun), jarak);
  kamera.rotation.x = -rad(tunduk);
  kamera.updateMatrixWorld();
  scene.updateMatrixWorld(true);
  window.__ = { renderer, scene, kamera };
  return "siap";
};

window.render = async (sampel) => {
  const { renderer, scene, kamera } = window.__;
  const pt = new WebGPUPathTracer(renderer);
  pt.maxBounces = 7;
  pt.frameBudget = 1e6;
  pt.maxSamples = sampel;
  pt.setScene(scene, kamera);
  window.__.pt = pt;
  window.kemajuan = null;
  pt.addEventListener("progress", (e) => (window.kemajuan = { tahap: e.stage, p: e.progress, s: e.samples }));
  const t0 = performance.now();
  await new Promise((ok) => {
    pt.addEventListener("complete", ok, { once: true });
    const putar = () => { pt.renderSample(); if (!window.berhenti) requestAnimationFrame(putar); };
    putar();
  });
  return Math.round((performance.now() - t0) / 1000);
};
