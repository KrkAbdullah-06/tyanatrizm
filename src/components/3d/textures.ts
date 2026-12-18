import * as THREE from "three";

// Dokular kodla (canvas) üretilir — indirme yok, ilk açılış hızlı.
// Sabit tohumlu rastgele sayı: her açılışta aynı desen.

export function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function finish(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 16;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Piksel düzeyinde gren (aşınmış yüzey). */
function grain(g: CanvasRenderingContext2D, w: number, h: number, amount: number, r: () => number) {
  const img = g.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * amount;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
}

function blotches(g: CanvasRenderingContext2D, w: number, h: number, n: number, rad: [number, number], color: (r: () => number) => string, r: () => number) {
  for (let i = 0; i < n; i++) {
    const x = r() * w;
    const y = r() * h;
    const rr = rad[0] + r() * (rad[1] - rad[0]);
    const grd = g.createRadialGradient(x, y, 0, x, y, rr);
    const col = color(r);
    grd.addColorStop(0, col);
    grd.addColorStop(1, col.replace(/[\d.]+\)$/, "0)"));
    g.fillStyle = grd;
    // dikişsiz tekrar için kenarlardan taşanı karşı tarafa da çiz
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) g.fillRect(x - rr + dx, y - rr + dy, rr * 2, rr * 2);
  }
}

/** Yol ölçüleri (metre). Doku yolun enine tam oturur: [ROAD_LEFT, ROAD_RIGHT]. */
// sağdan trafik: +z yönünde giden otobüsün sağı -x — otobüs x=0 şeridinde, karşı şerit +x tarafında
export const ROAD_LEFT = -3.4;
export const ROAD_RIGHT = 7.2;
export const ROAD_TILE = 18; // doku her 18 m'de bir tekrar (kesik çizgi 3 m + 6 m boşluk ×2)

/**
 * Asfalt + banketler: solda/sağda çakıllı banket, beyaz kenar çizgileri, ortada kesikli çizgi,
 * tekerlek izlerinde koyu yağ lekeleri, yamalar ve çatlaklar.
 */
export function roadTexture() {
  const W = 512;
  const H = 1024;
  const [c, g] = canvas(W, H);
  const r = rng(11);
  const span = ROAD_RIGHT - ROAD_LEFT;
  const px = (x: number) => ((x - ROAD_LEFT) / span) * W;
  const py = (m: number) => (m / ROAD_TILE) * H;

  // banket (çakıl/toprak)
  g.fillStyle = "#7d7264";
  g.fillRect(0, 0, W, H);
  // asfalt
  const aL = px(-1.75);
  const aR = px(5.45);
  g.fillStyle = "#3d3d3f";
  g.fillRect(aL, 0, aR - aL, H);

  // asfalt agregası: küçük açık/koyu taneler
  for (let i = 0; i < 26000; i++) {
    const x = aL + r() * (aR - aL);
    const y = r() * H;
    const v = 40 + r() * 70;
    g.fillStyle = `rgba(${v},${v},${v + 3},${0.35 + r() * 0.4})`;
    g.fillRect(x, y, 1 + r() * 1.5, 1 + r() * 1.5);
  }
  // banket çakılı
  for (let i = 0; i < 9000; i++) {
    const left = r() < 0.5;
    const x = left ? r() * aL : aR + r() * (W - aR);
    const y = r() * H;
    const v = 90 + r() * 90;
    g.fillStyle = `rgba(${v + 10},${v},${v - 15},0.7)`;
    g.fillRect(x, y, 1 + r() * 2.5, 1 + r() * 2.5);
  }

  // tekerlek izleri (her iki şeritte) — biraz daha koyu ve pürüzsüz
  for (const lane of [0, 3.6]) {
    for (const off of [-0.95, 0.95]) {
      const x = px(lane + off);
      const grd = g.createLinearGradient(x - 18, 0, x + 18, 0);
      grd.addColorStop(0, "rgba(0,0,0,0)");
      grd.addColorStop(0.5, "rgba(10,10,12,0.28)");
      grd.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grd;
      g.fillRect(x - 18, 0, 36, H);
    }
    // şerit ortasında yağ izi
    const xm = px(lane);
    const grd = g.createLinearGradient(xm - 12, 0, xm + 12, 0);
    grd.addColorStop(0, "rgba(0,0,0,0)");
    grd.addColorStop(0.5, "rgba(8,8,8,0.22)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(xm - 12, 0, 24, H);
  }

  // yama (tamir) parçaları
  for (let i = 0; i < 5; i++) {
    const x = aL + r() * (aR - aL - 60);
    const y = r() * (H - 120);
    g.fillStyle = `rgba(${r() < 0.5 ? "20,20,22" : "80,80,82"},0.35)`;
    g.fillRect(x, y, 30 + r() * 60, 40 + r() * 90);
  }
  // çatlaklar
  g.strokeStyle = "rgba(15,15,15,0.55)";
  g.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    let x = aL + r() * (aR - aL);
    let y = r() * H;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 8; k++) {
      x += (r() - 0.5) * 16;
      y += r() * 14;
      g.lineTo(x, y);
    }
    g.stroke();
  }

  // asfalt kenarı — banketle yumuşak geçiş
  for (const [x0, dir] of [[aL, -1], [aR, 1]] as const) {
    const grd = g.createLinearGradient(x0, 0, x0 + dir * 10, 0);
    grd.addColorStop(0, "rgba(45,44,44,0.9)");
    grd.addColorStop(1, "rgba(45,44,44,0)");
    g.fillStyle = grd;
    g.fillRect(Math.min(x0, x0 + dir * 10), 0, 10, H);
  }

  // çizgiler: aşınmış beyaz boya
  const paint = (x0: number, y0: number, w: number, h: number) => {
    g.fillStyle = "rgba(236,234,226,0.92)";
    g.fillRect(x0, y0, w, h);
    for (let i = 0; i < (w * h) / 6; i++) {
      g.fillStyle = `rgba(60,60,60,${r() * 0.5})`;
      g.fillRect(x0 + r() * w, y0 + r() * h, 1, 1);
    }
  };
  const lw = Math.max(3, px(0.15) - px(0));
  paint(px(-1.6), 0, lw, H);
  paint(px(5.3) - lw, 0, lw, H);
  // orta kesikli çizgi: 3 m çizgi, 6 m boşluk
  for (const start of [0, 9]) paint(px(1.75) - lw / 2, py(start + 1), lw, py(3));

  grain(g, W, H, 14, r);
  const t = finish(c);
  t.wrapS = THREE.ClampToEdgeWrapping;
  return t;
}

/** Bozkır: kuru altın sarısı otlar, yer yer yeşil ve toprak. Her 12 m'de bir tekrar. */
export function steppeTexture() {
  const S = 512;
  const [c, g] = canvas(S, S);
  const r = rng(23);
  g.fillStyle = "#9c8a5a";
  g.fillRect(0, 0, S, S);
  blotches(g, S, S, 30, [40, 120], (r) => (r() < 0.5 ? `rgba(120,118,70,${0.35 + r() * 0.3})` : `rgba(170,140,90,${0.3 + r() * 0.3})`), r);
  blotches(g, S, S, 18, [20, 60], () => "rgba(110,92,70,0.35)", r);
  // ot telleri
  for (let i = 0; i < 32000; i++) {
    const x = r() * S;
    const y = r() * S;
    const l = 2 + r() * 6;
    const a = -Math.PI / 2 + (r() - 0.5) * 1.2;
    const hue = r();
    const col =
      hue < 0.55
        ? `rgba(${190 + r() * 40},${160 + r() * 30},${90 + r() * 30},0.55)`
        : hue < 0.8
          ? `rgba(${120 + r() * 30},${120 + r() * 30},${60 + r() * 20},0.5)`
          : `rgba(${80 + r() * 20},${70 + r() * 20},${50},0.5)`;
    g.strokeStyle = col;
    g.lineWidth = 0.8 + r() * 0.6;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  grain(g, S, S, 18, r);
  return finish(c);
}

/** Otobüs alt yan paneli: bagaj kapağı çizgileri + firma logosu. Şeffaf zemin. */
export function coachSideTexture(logo: HTMLImageElement | ImageBitmap | null, mirrored: boolean) {
  const W = 2048;
  const H = 256;
  const [c, g] = canvas(W, H);
  // panel 12 m × 1.5 m
  const mx = (z: number) => {
    const u = (z + 6) / 12;
    return (mirrored ? 1 - u : u) * W;
  };
  const my = (y: number) => H - ((y - 0.35) / 1.5) * H;
  g.strokeStyle = "rgba(40,42,46,0.55)";
  g.lineWidth = 2;
  // bagaj kapakları (iki aks arası)
  const doors: [number, number][] = [
    [-1.9, -0.35],
    [-0.3, 1.25],
    [1.3, 2.55],
  ];
  for (const [a, b] of doors) {
    const x0 = mx(a);
    const x1 = mx(b);
    g.strokeRect(Math.min(x0, x1), my(1.25), Math.abs(x1 - x0), my(0.55) - my(1.25));
    // kilit
    g.fillStyle = "rgba(60,60,64,0.6)";
    g.fillRect((x0 + x1) / 2 - 10, my(0.68), 20, 5);
  }
  // motor kapağı (arka)
  g.strokeRect(Math.min(mx(-5.5), mx(-4.0)), my(1.35), Math.abs(mx(-4.0) - mx(-5.5)), my(0.6) - my(1.35));
  // logo — bagaj kapaklarının üstünde, tekerlekler arasında
  if (logo) {
    const lw = 2.7;
    const lh = (lw * logo.height) / logo.width;
    const zc = 0.3;
    const yb = 1.32;
    const x0 = mx(zc - lw / 2);
    const x1 = mx(zc + lw / 2);
    g.drawImage(logo, Math.min(x0, x1), my(Math.min(1.84, yb + lh)), Math.abs(x1 - x0), my(yb) - my(Math.min(1.84, yb + lh)));
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

/** Ön üst LED tabela. */
export function signTexture(text: string) {
  const [c, g] = canvas(1024, 128);
  g.fillStyle = "#050505";
  g.fillRect(0, 0, 1024, 128);
  g.font = "800 84px Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  // LED noktaları
  g.fillStyle = "#ffd08a";
  g.shadowColor = "#ff9a2e";
  g.shadowBlur = 14;
  g.fillText(text, 512, 68);
  g.shadowBlur = 0;
  g.globalCompositeOperation = "destination-in";
  for (let y = 0; y < 128; y += 5) for (let x = 0; x < 1024; x += 5) g.fillRect(x, y, 4, 4);
  g.globalCompositeOperation = "destination-over";
  g.fillStyle = "#050505";
  g.fillRect(0, 0, 1024, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Plaka. */
export function plateTexture(text: string) {
  const [c, g] = canvas(512, 112);
  g.fillStyle = "#f7f7f2";
  g.fillRect(0, 0, 512, 112);
  g.fillStyle = "#1d4fb8";
  g.fillRect(0, 0, 54, 112);
  g.fillStyle = "#fff";
  g.font = "700 26px Arial";
  g.textAlign = "center";
  g.fillText("TR", 27, 92);
  g.fillStyle = "#111";
  g.font = "700 78px Arial";
  g.textBaseline = "middle";
  g.fillText(text, 285, 60);
  g.strokeStyle = "#111";
  g.lineWidth = 6;
  g.strokeRect(3, 3, 506, 106);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Yumuşak yuvarlak gölge (temas gölgesi). */
export function softShadowTexture() {
  const [c, g] = canvas(256, 256);
  const grd = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grd.addColorStop(0, "rgba(0,0,0,0.75)");
  grd.addColorStop(0.55, "rgba(0,0,0,0.35)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/**
 * Ağaç silüeti (çapraz düzlemler için): binlerce yaprak lekesi, güneş sağdan → sağ ve tepe açık,
 * iç ve alt koyu. Şeffaf zemin.
 */
export function treeTexture(kind: "poplar" | "round", seed: number) {
  const W = kind === "poplar" ? 192 : 320;
  const H = kind === "poplar" ? 640 : 320;
  const [c, g] = canvas(W, H);
  const r = rng(seed);
  const cx = W / 2;
  // gövde
  g.fillStyle = "#3b2e24";
  const trunkTop = kind === "poplar" ? H * 0.8 : H * 0.62;
  g.beginPath();
  g.moveTo(cx - W * 0.025, H);
  g.lineTo(cx + W * 0.025, H);
  g.lineTo(cx + W * 0.01, trunkTop - H * 0.1);
  g.lineTo(cx - W * 0.01, trunkTop - H * 0.1);
  g.fill();

  // taç: alt-kümeler
  const clusters: [number, number, number, number][] = [];
  if (kind === "poplar") {
    for (let i = 0; i < 26; i++) {
      const t = i / 25; // 0 alt, 1 tepe
      const y = H * 0.86 - t * H * 0.82;
      const w = W * (0.16 + 0.24 * Math.sin(Math.min(1, t * 1.25 + 0.08) * Math.PI) * (1 - t * 0.35));
      clusters.push([cx + (r() - 0.5) * w * 0.5, y, w * (0.55 + r() * 0.4), H * 0.06]);
    }
  } else {
    for (let i = 0; i < 14; i++) {
      const a = r() * Math.PI * 2;
      const d = r() * 0.28;
      clusters.push([cx + Math.cos(a) * d * W, H * 0.4 + Math.sin(a) * d * H * 0.7, W * (0.12 + r() * 0.1), H * (0.12 + r() * 0.08)]);
    }
  }
  const leaves = kind === "poplar" ? 5200 : 6500;
  for (let i = 0; i < leaves; i++) {
    const [x0, y0, rx, ry] = clusters[Math.floor(r() * clusters.length)];
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    const x = x0 + Math.cos(a) * d * rx;
    const y = y0 + Math.sin(a) * d * ry;
    // ışık: sağ-üst açık, sol-alt ve iç koyu
    const lx = (x - cx) / (W * 0.4);
    const ly = 1 - y / H;
    const lit = THREE.MathUtils.clamp(0.35 + lx * 0.35 + ly * 0.35 + d * 0.25 + (r() - 0.5) * 0.25, 0, 1);
    const R = Math.round(38 + lit * 120 + r() * 15);
    const G = Math.round(52 + lit * 110 + r() * 15);
    const B = Math.round(24 + lit * 45);
    g.fillStyle = `rgb(${R},${G},${B})`;
    const s = (kind === "poplar" ? 1.6 : 2.2) + r() * 2.4;
    g.beginPath();
    g.ellipse(x, y, s, s * 0.7, r() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Kuru ot öbeği. */
export function grassTuftTexture() {
  const [c, g] = canvas(256, 128);
  const r = rng(5);
  for (let i = 0; i < 260; i++) {
    // ortada yoğun ve uzun, kenarlara doğru seyrek ve kısa — yuvarlak öbek
    const u = (r() + r() + r()) / 3;
    const x = 28 + u * 200;
    const center = 1 - Math.abs(u - 0.5) * 2;
    const h = (18 + r() * 60) * (0.35 + center * 0.9);
    const lean = (u - 0.5) * 90 + (r() - 0.5) * 20;
    const v = r();
    g.strokeStyle = v < 0.6 ? `rgb(${185 + r() * 50},${150 + r() * 40},${85 + r() * 30})` : `rgb(${120 + r() * 30},${115 + r() * 25},${60 + r() * 20})`;
    g.lineWidth = 1 + r() * 1.6;
    g.beginPath();
    g.moveTo(x, 128);
    g.quadraticCurveTo(x + lean * 0.3, 128 - h * 0.6, x + lean, 128 - h);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Balon kumaşı: dikey dilimler. */
export function balloonTexture(a: string, b: string) {
  const [c, g] = canvas(256, 64);
  const gores = 16;
  for (let i = 0; i < gores; i++) {
    g.fillStyle = i % 2 ? a : b;
    g.fillRect((i * 256) / gores, 0, 256 / gores + 1, 64);
  }
  return finish(c);
}
