import * as THREE from "three";

// Tüm dokular kodla (canvas) üretilir — indirme yok, ilk açılış hızlı.

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function finish(c: HTMLCanvasElement, repeat: [number, number] = [1, 1], srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Asfalt: gri gren, kenarda beyaz şerit, ortada kesikli sarı çizgi. v ekseni yol boyunca. */
export function asphaltTexture() {
  const [c, g] = canvas(256, 512);
  g.fillStyle = "#3b3c40";
  g.fillRect(0, 0, 256, 512);
  const img = g.getImageData(0, 0, 256, 512);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 38;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
  // tekerlek izi koyulukları
  g.fillStyle = "rgba(0,0,0,0.12)";
  g.fillRect(52, 0, 34, 512);
  g.fillRect(170, 0, 34, 512);
  // kenar çizgileri
  g.fillStyle = "#e9e7df";
  g.fillRect(10, 0, 7, 512);
  g.fillRect(239, 0, 7, 512);
  // orta kesikli çizgi
  g.fillStyle = "#f2c94c";
  g.fillRect(124, 40, 8, 180);
  g.fillRect(124, 296, 8, 180);
  return finish(c);
}

/** Çim/toprak detay dokusu — köşe renkleri vertex color'dan gelir, bu sadece gren ve leke ekler. */
export function groundDetailTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = Math.random() * 2.2 + 0.4;
    const v = 200 + Math.random() * 55;
    g.fillStyle = `rgba(${v - 30},${v},${v - 50},0.55)`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const grd = g.createRadialGradient(x, y, 0, x, y, 30);
    grd.addColorStop(0, "rgba(150,140,100,0.22)");
    grd.addColorStop(1, "rgba(150,140,100,0)");
    g.fillStyle = grd;
    g.fillRect(x - 30, y - 30, 60, 60);
  }
  return finish(c, [40, 46]);
}

/** Balon kumaşı: dikey dilimler (gore) iki renk + üstte koyu bant. */
export function balloonTexture(a: string, b: string) {
  const [c, g] = canvas(256, 128);
  const gores = 12;
  for (let i = 0; i < gores; i++) {
    g.fillStyle = i % 2 ? a : b;
    g.fillRect((i * 256) / gores, 0, 256 / gores + 1, 128);
  }
  g.fillStyle = "rgba(255,255,255,0.85)";
  g.fillRect(0, 70, 256, 8);
  // dikiş çizgileri
  g.strokeStyle = "rgba(0,0,0,0.25)";
  for (let i = 0; i <= gores; i++) {
    g.beginPath();
    g.moveTo((i * 256) / gores, 0);
    g.lineTo((i * 256) / gores, 128);
    g.stroke();
  }
  const t = finish(c);
  t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

/** Deniz yüzeyi için normal map benzeri dalgacık dokusu (renk değil, normal). */
export function waterNormalTexture() {
  const [c, g] = canvas(256, 256);
  const img = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const nx = Math.sin((x / 256) * Math.PI * 8 + Math.sin((y / 256) * Math.PI * 6) * 1.5) * 0.5;
      const ny = Math.cos((y / 256) * Math.PI * 10 + Math.cos((x / 256) * Math.PI * 4) * 1.2) * 0.5;
      const i = (y * 256 + x) * 4;
      img.data[i] = 128 + nx * 90;
      img.data[i + 1] = 128 + ny * 90;
      img.data[i + 2] = 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return finish(c, [14, 14], false);
}

/** Otobüs yan yazısı. */
export function busSideTexture() {
  const [c, g] = canvas(1024, 256);
  g.clearRect(0, 0, 1024, 256);
  g.fillStyle = "#e10600";
  g.font = "italic 900 150px Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("TYANA", 512, 112);
  g.fillStyle = "#1a1715";
  g.font = "700 44px Arial, sans-serif";
  g.fillText("TURİZM · SEYAHAT ACENTASI", 512, 214);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Ön tabela (LED). */
export function busSignTexture() {
  const [c, g] = canvas(512, 96);
  g.fillStyle = "#120c06";
  g.fillRect(0, 0, 512, 96);
  g.fillStyle = "#ffb020";
  g.font = "700 60px Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("NİĞDE · TYANA", 256, 50);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
