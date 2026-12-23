import * as THREE from "three";

export interface ProceduralTextures {
  walnutMap: THREE.CanvasTexture;
  walnutBump: THREE.CanvasTexture;
  plasterMap: THREE.CanvasTexture;
  clockDial: THREE.CanvasTexture;
  sigilMap: THREE.CanvasTexture;
  blueprintMap: THREE.CanvasTexture;
  floorOverlayMap: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

export function createProceduralTextures(): ProceduralTextures {
  // 1. Rich Walnut Wood Grain (Color + Bump)
  const [wc, wctx] = makeCanvas(1024, 1024);
  const [wb, wbctx] = makeCanvas(512, 512);
  wctx.fillStyle = "#2b1910";
  wctx.fillRect(0, 0, 1024, 1024);
  wbctx.fillStyle = "#808080";
  wbctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 480; i++) {
    const y = Math.random() * 1024;
    const h = 1 + Math.random() * 6;
    const shade = 22 + Math.floor(Math.random() * 44);
    const warm = Math.floor(shade * 0.56);
    const blue = Math.floor(shade * 0.34);
    wctx.fillStyle = `rgba(${shade + 22}, ${warm + 8}, ${blue}, ${0.22 + Math.random() * 0.38})`;
    wctx.beginPath();
    wctx.moveTo(0, y);
    for (let x = 0; x <= 1024; x += 64) {
      wctx.lineTo(x, y + Math.sin(x * 0.008 + i * 0.4) * (4 + (i % 7)));
    }
    wctx.lineTo(1024, y + h);
    wctx.lineTo(0, y + h);
    wctx.closePath();
    wctx.fill();

    wbctx.fillStyle = `rgba(${100 + Math.floor(Math.random() * 90)},${100 + Math.floor(Math.random() * 90)},${100 + Math.floor(Math.random() * 90)},0.18)`;
    wbctx.fillRect(0, y * 0.5, 512, Math.max(1, h * 0.5));
  }
  const walnutMap = new THREE.CanvasTexture(wc);
  walnutMap.colorSpace = THREE.SRGBColorSpace;
  walnutMap.wrapS = walnutMap.wrapT = THREE.RepeatWrapping;
  const walnutBump = new THREE.CanvasTexture(wb);
  walnutBump.wrapS = walnutBump.wrapT = THREE.RepeatWrapping;

  // 2. Architectural Mineral Slate Plaster
  const [pc, pctx] = makeCanvas(512, 512);
  pctx.fillStyle = "#181d27";
  pctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 0.6 + Math.random() * 2.2;
    const v = 20 + Math.floor(Math.random() * 26);
    pctx.fillStyle = `rgba(${v}, ${v + 5}, ${v + 12}, 0.25)`;
    pctx.fillRect(x, y, r, r);
  }
  // Subtle panel seam lines
  pctx.strokeStyle = "rgba(255,255,255,0.035)";
  pctx.lineWidth = 1;
  pctx.strokeRect(2, 2, 508, 508);
  const plasterMap = new THREE.CanvasTexture(pc);
  plasterMap.colorSpace = THREE.SRGBColorSpace;
  plasterMap.wrapS = plasterMap.wrapT = THREE.RepeatWrapping;

  // 3. Brass Clock Dial (Roman numerals, coordinates engraved)
  const [cc, cctx] = makeCanvas(1024, 1024);
  const cx = 512,
    cy = 512;
  const grad = cctx.createRadialGradient(cx, cy, 40, cx, cy, 500);
  grad.addColorStop(0, "#191c25");
  grad.addColorStop(0.75, "#10131a");
  grad.addColorStop(1, "#090b10");
  cctx.fillStyle = grad;
  cctx.beginPath();
  cctx.arc(cx, cy, 500, 0, Math.PI * 2);
  cctx.fill();

  cctx.strokeStyle = "#d9aa6a";
  cctx.lineWidth = 8;
  cctx.beginPath();
  cctx.arc(cx, cy, 466, 0, Math.PI * 2);
  cctx.stroke();

  cctx.strokeStyle = "rgba(217,170,106,0.45)";
  cctx.lineWidth = 3;
  cctx.beginPath();
  cctx.arc(cx, cy, 326, 0, Math.PI * 2);
  cctx.stroke();

  // Subtle tick ring
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 5 === 0;
    const r1 = isMajor ? 412 : 434;
    const r2 = 452;
    cctx.strokeStyle = isMajor ? "#f2cfa0" : "rgba(217,170,106,0.5)";
    cctx.lineWidth = isMajor ? 6 : 2;
    cctx.beginPath();
    cctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    cctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    cctx.stroke();
  }

  const numerals = [
    "XII",
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
    "VII",
    "VIII",
    "IX",
    "X",
    "XI",
  ];
  cctx.fillStyle = "#f2cfa0";
  cctx.font = "500 58px Georgia, serif";
  cctx.textAlign = "center";
  cctx.textBaseline = "middle";
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    cctx.fillText(n, cx + Math.cos(a) * 368, cy + Math.sin(a) * 368);
  });

  cctx.fillStyle = "rgba(217,170,106,0.55)";
  cctx.font = "400 20px monospace";
  cctx.fillText("12.9126° N · 77.6278° E", cx, cy + 160);
  cctx.fillText("REALITY ZERO", cx, cy - 150);

  const clockDial = new THREE.CanvasTexture(cc);
  clockDial.colorSpace = THREE.SRGBColorSpace;
  clockDial.anisotropy = 4;

  // 4. The Observer Sigil (geometric iris / fractured monolith emblem)
  const [sc, sctx] = makeCanvas(512, 512);
  sctx.clearRect(0, 0, 512, 512);
  sctx.strokeStyle = "#f5d79b";
  sctx.shadowColor = "#ffaa58";
  sctx.shadowBlur = 24;
  sctx.lineWidth = 5;
  sctx.beginPath();
  sctx.arc(256, 256, 170, 0.2, Math.PI * 2 - 0.35);
  sctx.stroke();

  sctx.strokeStyle = "#9ae8ff";
  sctx.shadowColor = "#58d4ff";
  sctx.shadowBlur = 18;
  sctx.lineWidth = 4;
  // Diamond eye
  sctx.beginPath();
  sctx.moveTo(256, 108);
  sctx.lineTo(368, 256);
  sctx.lineTo(256, 404);
  sctx.lineTo(144, 256);
  sctx.closePath();
  sctx.stroke();

  // Inner monolith slit
  sctx.fillStyle = "#fff1c9";
  sctx.fillRect(247, 176, 18, 160);

  // Orbit dots (7 fragments!)
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
    sctx.beginPath();
    sctx.arc(256 + Math.cos(a) * 204, 256 + Math.sin(a) * 204, 6, 0, Math.PI * 2);
    sctx.fillStyle = i === 0 ? "#a980ff" : "#d8e6ff";
    sctx.fill();
  }
  const sigilMap = new THREE.CanvasTexture(sc);
  sigilMap.colorSpace = THREE.SRGBColorSpace;

  // 5. Architectural Desk Notebook / Blueprint Sketch
  const [bc, bctx] = makeCanvas(512, 512);
  bctx.fillStyle = "#ebe4d6";
  bctx.fillRect(0, 0, 512, 512);
  bctx.strokeStyle = "rgba(25,35,55,0.12)";
  bctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 32) {
    bctx.beginPath();
    bctx.moveTo(i, 0);
    bctx.lineTo(i, 512);
    bctx.stroke();
    bctx.beginPath();
    bctx.moveTo(0, i);
    bctx.lineTo(512, i);
    bctx.stroke();
  }
  bctx.strokeStyle = "rgba(24,38,68,0.75)";
  bctx.lineWidth = 2;
  bctx.beginPath();
  bctx.arc(256, 230, 108, 0, Math.PI * 2);
  bctx.stroke();
  bctx.beginPath();
  bctx.arc(256, 230, 62, 0.3, Math.PI * 1.7);
  bctx.stroke();
  bctx.beginPath();
  bctx.moveTo(120, 230);
  bctx.lineTo(392, 230);
  bctx.stroke();
  bctx.fillStyle = "rgba(24,38,68,0.75)";
  bctx.font = "18px monospace";
  bctx.fillText("FRAG. 01 — IDENTITY", 148, 390);
  bctx.fillText("RECONSTRUCT // DK", 160, 422);
  const blueprintMap = new THREE.CanvasTexture(bc);
  blueprintMap.colorSpace = THREE.SRGBColorSpace;

  // 6. Reflection World Subtle Architectural Obsidian Glass Seam Overlay
  const [fc, fctx] = makeCanvas(512, 512);
  fctx.clearRect(0, 0, 512, 512);
  fctx.strokeStyle = "rgba(180,220,255,0.08)";
  fctx.lineWidth = 1.5;
  fctx.strokeRect(0, 0, 512, 512);
  fctx.strokeStyle = "rgba(180,220,255,0.03)";
  fctx.beginPath();
  fctx.moveTo(256, 0);
  fctx.lineTo(256, 512);
  fctx.moveTo(0, 256);
  fctx.lineTo(512, 256);
  fctx.stroke();
  // Faint surface micro-texture
  for (let i = 0; i < 650; i++) {
    fctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`;
    fctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const floorOverlayMap = new THREE.CanvasTexture(fc);
  floorOverlayMap.wrapS = floorOverlayMap.wrapT = THREE.RepeatWrapping;
  floorOverlayMap.repeat.set(36, 36);

  // 7. Soft Radial Glow Sprite (for dust & embers)
  const [gc, gctx] = makeCanvas(128, 128);
  const rg = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, "rgba(255,255,255,1)");
  rg.addColorStop(0.28, "rgba(255,250,235,0.72)");
  rg.addColorStop(0.65, "rgba(160,215,255,0.18)");
  rg.addColorStop(1, "rgba(0,0,0,0)");
  gctx.fillStyle = rg;
  gctx.fillRect(0, 0, 128, 128);
  const glowSprite = new THREE.CanvasTexture(gc);

  return {
    walnutMap,
    walnutBump,
    plasterMap,
    clockDial,
    sigilMap,
    blueprintMap,
    floorOverlayMap,
    glowSprite,
    dispose: () => {
      walnutMap.dispose();
      walnutBump.dispose();
      plasterMap.dispose();
      clockDial.dispose();
      sigilMap.dispose();
      blueprintMap.dispose();
      floorOverlayMap.dispose();
      glowSprite.dispose();
    },
  };
}
