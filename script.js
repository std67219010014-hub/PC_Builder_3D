const $ = (s) => document.querySelector(s),
  mk = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
const R = new THREE.WebGLRenderer({ canvas: $("#c"), antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping;
R.toneMappingExposure = 1.15;
R.outputEncoding = THREE.sRGBEncoding;
const S = new THREE.Scene();
S.background = new THREE.Color(0x0b0d10);
S.fog = new THREE.Fog(0x0b0d10, 90, 200);
const C = new THREE.PerspectiveCamera(40, 1, 0.5, 400);
/* environment reflections */
(function () {
  const e = new THREE.Scene(),
    cv = mk(2, 256),
    g = cv.getContext("2d"),
    gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#8aa0b4");
  gr.addColorStop(0.5, "#2a3038");
  gr.addColorStop(1, "#0a0c0e");
  g.fillStyle = gr;
  g.fillRect(0, 0, 2, 256);
  e.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(50, 32, 16),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.BackSide }),
    ),
  );
  [
    [0, 40, 0, 60, 2, 30],
    [-40, 10, 10, 2, 20, 40],
    [40, 15, -10, 2, 15, 30],
  ].forEach((a) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(a[3], a[4], a[5]), new THREE.MeshBasicMaterial());
    m.material.color.setScalar(6);
    m.position.set(a[0], a[1], a[2]);
    e.add(m);
  });
  S.environment = new THREE.PMREMGenerator(R).fromScene(e, 0.02).texture;
})();
S.add(new THREE.HemisphereLight(0x9fb4c8, 0x15110a, 0.35));
const L = new THREE.DirectionalLight(0xfff1dc, 1.6);
L.position.set(14, 45, 26);
L.castShadow = true;
L.shadow.mapSize.set(2048, 2048);
Object.assign(L.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 5, far: 120 });
L.shadow.bias = -0.0005;
S.add(L);
const pl1 = new THREE.PointLight(0x2fd0b0, 0.6, 90);
pl1.position.set(-24, 12, 18);
S.add(pl1);
const pl2 = new THREE.PointLight(0xd8903a, 0.5, 90);
pl2.position.set(28, 12, -14);
S.add(pl2);
const glow = new THREE.PointLight(0x66ccff, 0, 40);
glow.position.set(0, 8, 2);
S.add(glow);
/* helpers */
const MT = (c, m, r, o) =>
  new THREE.MeshStandardMaterial(Object.assign({ color: c, metalness: m, roughness: r }, o || {}));
const sh = (o) => {
  o.castShadow = o.receiveShadow = true;
  return o;
};
const bx = (p, w, h, d, m, x, y, z) => {
  const o = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m));
  o.position.set(x, y, z);
  p.add(o);
  return o;
};
const cy = (p, rt, rb, h, m, x, y, z, s) => {
  const o = sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s || 20), m));
  o.position.set(x, y, z);
  p.add(o);
  return o;
};
const lab = (o, t) => {
  o.userData.label = t;
  return o;
};
const blk = MT(0x15181c, 0.1, 0.6),
  dk = MT(0x08090b, 0, 0.8),
  pls = MT(0x1c2025, 0.1, 0.5),
  steel = MT(0xb8bec6, 1, 0.28),
  gold = MT(0xd8b25a, 1, 0.25),
  alu = MT(0x2b3036, 0.85, 0.33),
  ivory = MT(0xe6e1d2, 0, 0.55);
const RGB = MT(0x111111, 0, 0.4, { emissive: 0x000000, emissiveIntensity: 2 });
const spin = [];
function txMat(t, w, h, fg, bg, o) {
  const c = mk(512, Math.round((512 * h) / w)),
    g = c.getContext("2d");
  if (bg) {
    g.fillStyle = bg;
    g.fillRect(0, 0, c.width, c.height);
  }
  g.fillStyle = fg;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "600 " + c.height * 0.34 + "px Prompt,sans-serif";
  g.fillText(t, 256, c.height / 2);
  const T = new THREE.CanvasTexture(c);
  T.encoding = THREE.sRGBEncoding;
  T.anisotropy = 8;
  return new THREE.MeshStandardMaterial(
    Object.assign({ map: T, metalness: 0.6, roughness: 0.35, transparent: !bg }, o || {}),
  );
}
const flat = (p, w, h, m, x, y, z) => {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  o.rotation.x = -Math.PI / 2;
  o.position.set(x, y, z);
  p.add(o);
  return o;
};
function fan(r, n, m, hub, ring) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.14, 8, 40), ring || m));
  const h = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.26, r * 0.26, 0.4, 24), hub);
  h.rotation.x = Math.PI / 2;
  g.add(h);
  const rot = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(r * 0.74, r * 0.36, 0.05), m),
      pv = new THREE.Group();
    b.position.x = r * 0.6;
    b.rotation.x = 0.55;
    b.castShadow = true;
    pv.rotation.z = (i / n) * 6.283;
    pv.add(b);
    rot.add(pv);
  }
  g.add(rot);
  spin.push(rot);
  return g;
}
/* board texture */
function boardTex() {
  const W = 2048,
    H = 1638,
    k = W / 30.5,
    c = mk(W, H),
    g = c.getContext("2d"),
    X = (x) => (x + 15.25) * k,
    Z = (z) => (z + 12.2) * k;
  g.fillStyle = "#0d1716";
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 7000; i++) {
    g.fillStyle = "rgba(60," + ((90 + Math.random() * 50) | 0) + ",80,.06)";
    g.fillRect(Math.random() * W, Math.random() * H, 4, 4);
  }
  g.lineCap = "round";
  g.lineJoin = "round";
  function bus(x1, z1, x2, z2, n, gp, col) {
    g.strokeStyle = col || "#1f4a42";
    g.lineWidth = 0.09 * k;
    const dz = z2 - z1,
      sx = Math.sign(x2 - x1) || 1,
      ax = Math.min(Math.abs(dz), Math.abs(x2 - x1));
    for (let i = 0; i < n; i++) {
      const o = i * gp;
      g.beginPath();
      g.moveTo(X(x1), Z(z1 + o));
      g.lineTo(X(x2 - sx * ax), Z(z1 + o));
      g.lineTo(X(x2), Z(z2 + o));
      g.stroke();
    }
  }
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) {
    const x1 = -12 + rnd() * 24,
      z1 = -10 + rnd() * 20;
    bus(x1, z1, x1 + (rnd() - 0.5) * 14, z1 + (rnd() - 0.5) * 10, (3 + rnd() * 6) | 0, 0.22);
  }
  bus(-0.5, -4, 3.6, -8, 10, 0.22, "#2f7566");
  bus(-0.5, 0, 3.6, -1, 10, 0.22, "#2f7566");
  bus(-0.5, 0.4, 5, 5.5, 8, 0.22, "#2f7566");
  bus(9, 5, 11, -2, 6, 0.22, "#2f7566");
  g.fillStyle = "#a8863a";
  for (let i = 0; i < 520; i++) {
    g.beginPath();
    g.arc(rnd() * W, rnd() * H, 2 + rnd() * 2, 0, 7);
    g.fill();
  }
  g.strokeStyle = "rgba(232,226,208,.75)";
  g.fillStyle = "rgba(232,226,208,.82)";
  g.lineWidth = 3;
  const T = (t, x, z, sz, r) => {
    g.save();
    g.translate(X(x), Z(z));
    g.rotate(r || 0);
    g.font = sz * k + "px monospace";
    g.fillText(t, 0, 0);
    g.restore();
  };
  g.strokeRect(X(3.7), Z(-10.4), X(8.5) - X(3.7), Z(3.6) - Z(-10.4));
  ["DIMM_A1", "DIMM_A2", "DIMM_B1", "DIMM_B2"].forEach((n, i) =>
    T(n, 3.95 + i * 1.3, 5.6, 0.45, -Math.PI / 2),
  );
  T("PCIEX16_1", -11, 4.55, 0.4);
  T("PCIEX1_1", -11, 7.95, 0.4);
  T("PCIEX16_2", -11, 11.3, 0.4);
  T("M.2_1", -10, 0.45, 0.4);
  T("CPU_FAN", 2.2, -11.9, 0.4);
  T("EATX12V", -14, -11.9, 0.4);
  T("ATX_PWR", 12, -8.4, 0.4);
  T("SATA6G_1-4", 11, 11.6, 0.4);
  T("CMOS", 0.2, 11.9, 0.35);
  T("F_PANEL", 8.4, 11.9, 0.35);
  T("Z790-X", 3, 11.4, 0.9);
  T("AURORA", 11, 2, 1.3, -Math.PI / 2);
  g.lineWidth = 5;
  [
    [-13.5, -10.5],
    [0, -10.5],
    [13, -10.5],
    [-13.5, 2],
    [0, 2],
    [13, 2],
    [-13.5, 10.5],
    [0, 10.5],
    [13, 10.5],
  ].forEach((p) => {
    g.beginPath();
    g.arc(X(p[0]), Z(p[1]), 0.65 * k, 0, 7);
    g.stroke();
  });
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = R.capabilities.getMaxAnisotropy();
  const b = new THREE.CanvasTexture(c);
  b.anisotropy = 8;
  return [t, b];
}
/* desk + tray */
const dc = mk(512, 512),
  dg = dc.getContext("2d");
dg.fillStyle = "#1a1612";
dg.fillRect(0, 0, 512, 512);
for (let i = 0; i < 900; i++) {
  dg.fillStyle = "rgba(" + ((40 + Math.random() * 30) | 0) + ",32,24,.35)";
  dg.fillRect(0, Math.random() * 512, 512, Math.random() * 2);
}
const dt = new THREE.CanvasTexture(dc);
dt.encoding = THREE.sRGBEncoding;
dt.wrapS = dt.wrapT = THREE.RepeatWrapping;
dt.repeat.set(5, 4);
const desk = new THREE.Mesh(new THREE.PlaneGeometry(200, 150), MT(0xffffff, 0.05, 0.7, { map: dt }));
desk.rotation.x = -Math.PI / 2;
desk.position.y = -1.6;
desk.receiveShadow = true;
S.add(desk);
const T0 = 0.085,
  B = new THREE.Group();
S.add(B);
bx(B, 38, 0.4, 32, MT(0x20252a, 0.8, 0.45), 0, -1.4, 0);
const [bt, bb] = boardTex(),
  side = MT(0x0b1210, 0.1, 0.7);
const bd = sh(
  new THREE.Mesh(new THREE.BoxGeometry(30.5, 0.17, 24.4), [
    side,
    side,
    MT(0xffffff, 0.15, 0.5, { map: bt, bumpMap: bb, bumpScale: 0.8 }),
    side,
    side,
    side,
  ]),
);
lab(bd, "เมนบอร์ด AURORA Z790-X (ATX)");
B.add(bd);
[
  [-13.5, -10.5],
  [0, -10.5],
  [13, -10.5],
  [-13.5, 2],
  [0, 2],
  [13, 2],
  [-13.5, 10.5],
  [0, 10.5],
  [13, 10.5],
].forEach((p) => {
  cy(B, 0.3, 0.3, 0.9, MT(0xb08a3a, 1, 0.3), p[0], -0.55, p[1], 12);
  cy(B, 0.4, 0.4, 0.08, gold, p[0], T0 + 0.04, p[1], 16);
  cy(B, 0.22, 0.22, 0.12, steel, p[0], T0 + 0.1, p[1], 6);
});
/* I/O */
const io = lab(new THREE.Group(), "แผงพอร์ต I/O (USB / LAN / เสียง / HDMI)");
B.add(io);
bx(io, 3, 4.6, 8.2, MT(0x14171a, 0.3, 0.5), -13.75, T0 + 2.3, -4.6);
[
  [-7.4, 0.9, 1.5, 0.75, 0x2a62e8],
  [-5.8, 0.9, 1.5, 0.75, 0x2a62e8],
  [-7.4, 2.0, 1.5, 0.75, 0x2a62e8],
  [-5.8, 2.0, 1.5, 0.75, 0x2a62e8],
  [-3.6, 1.5, 1.7, 1.5, 0xb0b6bc],
  [-1.6, 1.0, 1.5, 0.8, 0x111111],
  [-1.6, 2.2, 1.5, 0.8, 0x111111],
].forEach((p) => {
  bx(io, 0.6, p[3], p[2], steel, -15.3, T0 + p[1] + 0.5, p[0]);
  bx(io, 0.62, p[3] * 0.62, p[2] * 0.8, MT(p[4], 0, 0.6), -15.32, T0 + p[1] + 0.5, p[0]);
});
[-7.6, -6.4, -5.2].forEach(
  (z, i) =>
    (cy(io, 0.38, 0.38, 0.5, i ? gold : MT(0x2e9b52, 0.8, 0.4), -15.3, T0 + 3.9, z, 14).rotation.z =
      Math.PI / 2),
);
/* VRM */
const vt = lab(new THREE.Group(), "ฮีตซิงก์ VRM (จ่ายไฟ CPU)"),
  vl = lab(new THREE.Group(), "ฮีตซิงก์ VRM (จ่ายไฟ CPU)");
B.add(vt, vl);
bx(vt, 10, 2.6, 2.4, alu, -4, T0 + 1.3, -10.3);
for (let i = 0; i < 14; i++) bx(vt, 0.12, 0.9, 2.2, alu, -8.7 + i * 0.72, T0 + 3.05, -10.3);
bx(vt, 9.6, 0.05, 0.3, gold, -4, T0 + 2.62, -9.2);
bx(vl, 2.4, 2.6, 9.5, alu, -9.8, T0 + 1.3, -4);
for (let i = 0; i < 12; i++) bx(vl, 2.2, 0.9, 0.12, alu, -9.8, T0 + 3.05, -8.5 + i * 0.72);
bx(vl, 0.3, 0.05, 9, gold, -8.7, T0 + 2.62, -4);
const cp = lab(new THREE.Group(), "ตัวเก็บประจุ + ตัวเหนี่ยวนำ (Choke)");
B.add(cp);
const capI = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.85, 16),
    MT(0x101214, 0.2, 0.4),
    18,
  ),
  topI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 16), steel, 18),
  chI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.95, 0.75, 0.95), MT(0x3a3f45, 0.9, 0.35), 16),
  m4 = new THREE.Matrix4();
for (let i = 0; i < 9; i++) {
  m4.setPosition(-6.9, T0 + 0.43, -7.5 + i * 0.8);
  capI.setMatrixAt(i, m4);
  m4.setPosition(-6.9, T0 + 0.87, -7.5 + i * 0.8);
  topI.setMatrixAt(i, m4);
  m4.setPosition(-6 + i * 0.8, T0 + 0.43, -7.3);
  capI.setMatrixAt(9 + i, m4);
  m4.setPosition(-6 + i * 0.8, T0 + 0.87, -7.3);
  topI.setMatrixAt(9 + i, m4);
  m4.setPosition(-8.0, T0 + 0.4, -8 + i * 0.95);
  chI.setMatrixAt(i, m4);
  if (i < 7) {
    m4.setPosition(-6 + i * 1.1, T0 + 0.4, -8.6);
    chI.setMatrixAt(9 + i, m4);
  }
}
[capI, topI, chI].forEach((o) => {
  o.castShadow = true;
  cp.add(o);
});
/* socket */
const sk = lab(new THREE.Group(), "ซ็อกเก็ต CPU LGA1700"),
  SX = -3.4,
  SZ = -2.2;
sk.position.set(SX, T0, SZ);
B.add(sk);
bx(sk, 5.8, 0.5, 5.8, blk, 0, 0.25, 0);
const pc = mk(256, 256),
  pg = pc.getContext("2d");
pg.fillStyle = "#0a0a0a";
pg.fillRect(0, 0, 256, 256);
pg.fillStyle = "#c9a24a";
for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) pg.fillRect(8 + i * 6, 8 + j * 6, 2.6, 2.6);
const pt = new THREE.CanvasTexture(pc);
pt.encoding = THREE.sRGBEncoding;
flat(sk, 3.9, 3.9, MT(0xffffff, 0.8, 0.3, { map: pt }), 0, 0.52, 0);
[
  [-2.45, 0, 0.4, 5.4],
  [2.45, 0, 0.4, 5.4],
  [0, -2.45, 5.4, 0.4],
  [0, 2.45, 5.4, 0.4],
].forEach((a) => bx(sk, a[2], 0.16, a[3], steel, a[0], 0.62, a[1]));
const lv = cy(sk, 0.1, 0.1, 5, steel, 3.0, 0.7, 0, 10);
lv.rotation.x = Math.PI / 2;
bx(sk, 0.3, 0.1, 0.9, steel, 3.0, 0.7, 2.6);
[
  [-3.1, -3.1],
  [3.1, -3.1],
  [-3.1, 3.1],
  [3.1, 3.1],
].forEach((p) => cy(sk, 0.18, 0.18, 0.5, gold, p[0] * 0.97, 0.5, p[1] * 0.97, 10));
/* slots */
function slot(x, z, len, t, brace) {
  const g = lab(new THREE.Group(), t);
  B.add(g);
  bx(g, len, 1.1, 0.7, pls, x, T0 + 0.55, z);
  bx(g, len - 0.3, 0.05, 0.2, dk, x, T0 + 1.1, z);
  bx(g, len - 0.5, 0.02, 0.08, gold, x, T0 + 1.13, z);
  if (brace) bx(g, len, 0.9, 0.08, steel, x, T0 + 0.5, z + 0.4);
  bx(g, 0.7, 0.5, 0.9, steel, x - len / 2 - 0.2, T0 + 0.3, z);
}
slot(-6.55, 3.6, 8.9, "ช่อง PCIe x16 (สำหรับการ์ดจอ)", 1);
slot(-9.7, 7, 2.6, "ช่อง PCIe x1");
slot(-6.55, 10.4, 8.9, "ช่อง PCIe x16 (สล็อตที่ 2)", 1);
const DX = [4, 5.3, 6.6, 7.9],
  dimm = [];
DX.forEach((x, i) => {
  const g = lab(new THREE.Group(), "ช่อง RAM DDR5 " + ["A1", "A2", "B1", "B2"][i]);
  B.add(g);
  bx(g, 0.65, 0.95, 13.4, i % 2 ? pls : blk, x, T0 + 0.48, -3.4);
  bx(g, 0.2, 0.05, 13, dk, x, T0 + 0.97, -3.4);
  bx(g, 0.08, 0.02, 12.6, gold, x, T0 + 1, -3.4);
  [-10.4, 3.6].forEach((z, j) => {
    const c = bx(g, 0.6, 1.5, 0.5, j ? ivory : MT(0xcfd3d8, 0.2, 0.5), x, T0 + 0.75, z);
    c.rotation.x = j ? 0.12 : -0.12;
  });
});
/* chipset, SATA, power, misc */
const cs = lab(new THREE.Group(), "ฮีตซิงก์ชิปเซ็ต Z790");
B.add(cs);
bx(cs, 5, 1.2, 5, alu, 7.5, T0 + 0.6, 7.5);
flat(cs, 4.4, 4.4, txMat("AURORA Z790", 4, 4, "#d8b25a"), 7.5, T0 + 1.22, 7.5);
const sa = lab(new THREE.Group(), "พอร์ต SATA 6Gb/s");
B.add(sa);
for (let i = 0; i < 4; i++) {
  bx(sa, 2.4, 1.1, 1.4, blk, 12.9, T0 + 0.55, 4.5 + i * 1.9);
  bx(sa, 0.1, 0.6, 1, dk, 11.7, T0 + 0.55, 4.5 + i * 1.9);
}
const at = lab(new THREE.Group(), "ขั้วต่อไฟ 24-pin ATX");
B.add(at);
bx(at, 1.4, 1.6, 5.6, blk, 13.4, T0 + 0.8, -5);
for (let i = 0; i < 12; i++) {
  bx(at, 0.5, 0.05, 0.28, gold, 13.2, T0 + 1.62, -7.4 + i * 0.43);
  bx(at, 0.5, 0.05, 0.28, gold, 13.65, T0 + 1.62, -7.4 + i * 0.43);
}
const ep = lab(new THREE.Group(), "ขั้วต่อไฟ CPU 8-pin EPS");
B.add(ep);
bx(ep, 4.2, 1.6, 1.2, blk, -12.2, T0 + 0.8, -11.2);
["CPU_FAN", "CHA_FAN"].forEach((t, i) => {
  const g = lab(new THREE.Group(), "หัวต่อพัดลม " + t);
  B.add(g);
  bx(g, 1.8, 0.9, 0.8, ivory, 2.8 + i * 3, T0 + 0.45, -11.3);
});
const bt2 = lab(new THREE.Group(), "แบตเตอรี่ CMOS (CR2032)");
B.add(bt2);
bx(bt2, 3.2, 0.8, 3.2, blk, 1.5, T0 + 0.4, 9.8);
cy(bt2, 1, 1, 0.3, steel, 1.5, T0 + 0.95, 9.8, 32);
const fp = lab(new THREE.Group(), "หัวต่อ Front Panel");
B.add(fp);
const pi = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.08, 0.8, 6), gold, 20);
for (let i = 0; i < 10; i++)
  for (let j = 0; j < 2; j++) {
    m4.setPosition(5 + i * 0.254, T0 + 0.4, 10.8 + j * 0.254);
    pi.setMatrixAt(i * 2 + j, m4);
  }
fp.add(pi);
bx(fp, 2.7, 0.3, 0.7, blk, 6.2, T0 + 0.15, 10.93);
const dbg = lab(new THREE.Group(), "ไฟแสดงสถานะ Debug (CPU/DRAM/VGA/BOOT)");
B.add(dbg);
const dm = [0xff3030, 0xffb020, 0xffffff, 0x30ff60].map((c) =>
  MT(0x222222, 0, 0.5, { emissive: 0, emissiveIntensity: 3 }),
);
dm.forEach((m, i) => bx(dbg, 0.5, 0.2, 0.5, m, 10.4 + i * 0.7, T0 + 0.1, -10.8));
/* ===== parts ===== */
function buildCPU() {
  const g = lab(new THREE.Group(), "CPU AURORA R9 14900K"),
    y = T0 + 0.58;
  B.add(g);
  bx(g, 3.75, 0.12, 3.75, MT(0x1f5a46, 0.2, 0.55), SX, y, SZ);
  bx(g, 3.1, 0.2, 3.1, MT(0xc9ccd0, 1, 0.22), SX, y + 0.16, SZ);
  flat(g, 2.8, 2.8, txMat("AURORA\nR9 14900K", 2.8, 2.8, "#222"), SX, y + 0.27, SZ);
  for (let i = 0; i < 14; i++) {
    const a = i < 7;
    bx(
      g,
      0.2,
      0.08,
      0.1,
      MT(0x7a5a2a, 0.6, 0.4),
      SX - 1.5 + (i % 7) * 0.5,
      y + 0.08,
      SZ + (a ? 1.78 : -1.78),
    );
  }
  return g;
}
function buildCooler() {
  const g = lab(new THREE.Group(), "คูลเลอร์ CPU แบบหอคู่ 120mm"),
    y = T0 + 0.6;
  B.add(g);
  bx(g, 4.6, 0.5, 4.6, MT(0xb87333, 1, 0.3), SX, y + 0.25, SZ);
  bx(g, 4.9, 0.5, 4.9, alu, SX, y + 0.75, SZ);
  for (let i = 0; i < 6; i++)
    cy(g, 0.31, 0.31, 12.5, MT(0xb87333, 1, 0.3), SX - 1.5 + i * 0.6, y + 7, SZ + (i % 2 ? 0.9 : -0.9), 10);
  const fi = new THREE.InstancedMesh(new THREE.BoxGeometry(4.6, 13, 0.08), MT(0xc8ced6, 1, 0.3), 30),
    m = new THREE.Matrix4();
  for (let i = 0; i < 30; i++) {
    m.setPosition(SX, y + 7.6, SZ - 5.2 + i * 0.36);
    fi.setMatrixAt(i, m);
  }
  fi.castShadow = true;
  g.add(fi);
  bx(g, 4.7, 0.25, 11, alu, SX, y + 14.2, SZ);
  flat(g, 4, 10, txMat("AURORA", 4, 10, "#d8b25a", "#1c2025"), SX, y + 14.34, SZ).rotation.z = Math.PI / 2;
  const f = fan(5.2, 9, MT(0x0f1114, 0.2, 0.5), MT(0x1b1f24, 0.5, 0.4), RGB);
  f.rotation.y = Math.PI / 2;
  f.position.set(SX + 4.1, y + 7.6, SZ);
  g.add(f);
  bx(g, 0.4, 12.2, 0.4, blk, SX + 3.9, y + 7.6, SZ - 5.9);
  bx(g, 0.4, 12.2, 0.4, blk, SX + 3.9, y + 7.6, SZ + 5.9);
  bx(g, 0.4, 0.4, 12.2, blk, SX + 3.9, y + 1.5, SZ);
  bx(g, 0.4, 0.4, 12.2, blk, SX + 3.9, y + 13.7, SZ);
  return g;
}
function buildRAM(i) {
  const x = DX[i * 2 + 1],
    g = lab(new THREE.Group(), "RAM DDR5-7200 16GB (แท่งที่ " + (i + 1) + ")"),
    y = T0 + 0.55 + 1.65,
    z = -3.4;
  B.add(g);
  bx(g, 0.17, 3.3, 13.3, MT(0x101214, 0.2, 0.5), x, y, z);
  const sp = MT(0x32373d, 0.9, 0.3);
  bx(g, 0.3, 2.7, 13, sp, x - 0.23, y + 0.2, z);
  bx(g, 0.3, 2.7, 13, sp, x + 0.23, y + 0.2, z);
  bx(g, 0.5, 0.35, 12.4, RGB, x, y + 1.7, z);
  bx(g, 0.18, 0.5, 12.6, gold, x, y - 1.55, z);
  bx(g, 0.02, 0.5, 0.2, dk, x, y - 1.55, z + 0.7);
  for (let k = 0; k < 8; k++)
    bx(g, 0.04, 0.8, 1.1, MT(0x050607, 0.3, 0.4), x - 0.4, y - 0.1, z - 5 + k * 1.45);
  flat(g, 0, 0, sp, 0, 0, 0).visible = false;
  return g;
}
function buildSSD() {
  const g = lab(new THREE.Group(), "SSD NVMe M.2 2TB (Gen4)"),
    z = 2.1,
    x0 = -5.7,
    y = T0 + 0.62;
  B.add(g);
  bx(g, 8, 0.1, 2.2, MT(0x0e3a2c, 0.2, 0.5), x0, y, z);
  bx(g, 7.4, 0.16, 2.1, alu, x0, y + 0.16, z);
  flat(g, 6.6, 1.6, txMat("AURORA NV4 2TB", 6.6, 1.6, "#d8b25a", "#15191d"), x0, y + 0.25, z);
  bx(g, 1, 0.3, 0.7, dk, -9.3, y - 0.05, z);
  bx(g, 0.5, 0.5, 0.5, steel, -1.5, y, z);
  return g;
}
function buildGPU() {
  const g = lab(new THREE.Group(), "การ์ดจอ AURORA RX 9900 XT"),
    yb = T0 + 0.4;
  B.add(g);
  bx(g, 27, 10.4, 0.16, MT(0x0d3a2c, 0.3, 0.6), 1.5, yb + 5.2, 3.62);
  bx(g, 27, 10.4, 4.5, MT(0x1b1f24, 0.5, 0.4), 1.5, yb + 5.2, 5.95);
  bx(g, 27, 10.3, 0.15, MT(0x2a2e33, 0.9, 0.35), 1.5, yb + 5.2, 3.42);
  bx(g, 26, 0.25, 0.3, RGB, 1.5, yb + 10.45, 8.3);
  bx(g, 26, 0.08, 0.05, gold, 1.5, yb + 1.3, 8.22);
  bx(g, 26, 0.08, 0.05, gold, 1.5, yb + 9.3, 8.22);
  [-5, 3, 11].forEach((x) => {
    cy(g, 3.9, 3.9, 0.12, dk, x, yb + 5.2, 8.22, 40).rotation.x = Math.PI / 2;
    const f = fan(3.6, 11, MT(0x0f1114, 0.2, 0.5), MT(0x2a2e33, 0.7, 0.3), RGB);
    f.position.set(x, yb + 5.2, 8.35);
    g.add(f);
  });
  bx(g, 0.2, 11, 4.2, steel, -12.2, yb + 5.3, 5.4);
  for (let i = 0; i < 6; i++) bx(g, 0.24, 0.3, 2.8, dk, -12.2, yb + 3 + i * 0.7, 5.4);
  bx(g, 2.6, 1.2, 1.6, blk, 12.5, yb + 10.8, 6);
  bx(g, 8.9, 0.7, 0.1, gold, -6.55, yb + 0.1, 3.62);
  return g;
}
function buildPSU() {
  const g = lab(new THREE.Group(), "PSU 850W 80+ Gold (โมดูลาร์)");
  B.add(g);
  const px = 26,
    py = T0 - 1.6 + 4.3 + 0.1;
  bx(g, 15, 8.6, 14, MT(0x1a1d21, 0.5, 0.5), px, py, -4);
  flat(g, 12, 9, txMat("850W GOLD", 12, 9, "#d8b25a", "#1a1d21"), px, py + 4.32, -4);
  cy(g, 5.5, 5.5, 0.3, dk, px - 7.55, py, -4, 32).rotation.z = Math.PI / 2;
  const sl = MT(0x0b0c0e, 0, 0.7),
    tube = (pts, r, o) => {
      const t = sh(
        new THREE.Mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(
              pts.map((p) => new THREE.Vector3(p[0], p[1] + (o || 0), p[2] + (o || 0))),
            ),
            48,
            r,
            8,
          ),
          sl,
        ),
      );
      g.add(t);
    };
  for (let o = -0.5; o <= 0.5; o += 0.5)
    tube(
      [
        [px - 7.5, py, -4 + o],
        [20, py + 2, -5 + o],
        [16.5, 2.6, -5 + o],
        [13.4, T0 + 1.9, -5 + o],
      ],
      0.22,
    );
  for (let o = -0.4; o <= 0.4; o += 0.4)
    tube(
      [
        [px - 7.5, py + 1, -6 + o],
        [19, 8, -8],
        [0, 10, -13.5],
        [-12.2, T0 + 1.9, -11.2 + o],
      ],
      0.2,
    );
  bx(g, 1.5, 0.4, 5.4, ivory, 13.4, T0 + 1.8, -5);
  bx(g, 4, 0.4, 1.1, ivory, -12.2, T0 + 1.8, -11.2);
  return g;
}
const P = [
  { id: "cpu", n: "CPU AURORA R9 14900K", s: "24 คอร์ · LGA1700", b: buildCPU, req: [] },
  { id: "cool", n: "CPU Cooler 120mm", s: "ต้องมี CPU ก่อน", b: buildCooler, req: ["cpu"] },
  { id: "ram1", n: "RAM DDR5 16GB (1)", s: "ช่อง A2", b: () => buildRAM(0), req: [] },
  { id: "ram2", n: "RAM DDR5 16GB (2)", s: "ช่อง B2", b: () => buildRAM(1), req: [] },
  { id: "ssd", n: "SSD NVMe 2TB", s: "ช่อง M.2_1", b: buildSSD, req: [] },
  { id: "gpu", n: "การ์ดจอ RX 9900 XT", s: "ช่อง PCIe x16_1", b: buildGPU, req: [] },
  { id: "psu", n: "PSU 850W + สายไฟ", s: "จ่ายไฟให้ทั้งเครื่อง", b: buildPSU, req: [] },
];
const ghMat = new THREE.LineBasicMaterial({ color: 0xd8b25a });
P.forEach((p) => {
  p.g = p.b();
  p.g.visible = false;
  p.t = 0;
  p.dir = 0;
  p.on = false;
  const bb = new THREE.Box3().setFromObject(p.g),
    sz = bb.getSize(new THREE.Vector3()),
    c = bb.getCenter(new THREE.Vector3());
  p.gh = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(sz.x, sz.y, sz.z)), ghMat);
  p.gh.position.copy(c);
  p.gh.visible = false;
  S.add(p.gh);
});
/* UI */
let t0 = 0,
  done = false,
  powered = false,
  tmsg;
const tray = $("#tray");
function ui() {
  tray.innerHTML = "";
  P.forEach((p) => {
    const d = document.createElement("div");
    d.className = "it" + (p.on ? " on" : "");
    d.innerHTML = "<div><b>" + p.n + "</b><small>" + p.s + "</small></div>";
    const b = document.createElement("button");
    b.textContent = p.on ? "ถอด" : "ติดตั้ง";
    b.onclick = () => tog(p);
    d.appendChild(b);
    d.onpointerenter = () => (p.gh.visible = !p.on);
    d.onpointerleave = () => (p.gh.visible = false);
    tray.appendChild(d);
  });
  $("#cnt").textContent = "ติดตั้งแล้ว " + P.filter((p) => p.on).length + "/" + P.length;
}
function toast(t) {
  const m = $("#msg");
  m.textContent = t;
  m.style.display = "block";
  clearTimeout(tmsg);
  tmsg = setTimeout(() => (m.style.display = "none"), 3200);
}
let ac;
function beep(f) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.type = "triangle";
    o.frequency.value = f;
    g.gain.value = 0.05 * (window.vol ?? 1) + 0.0001;
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.16);
    o.connect(g);
    g.connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + 0.17);
  } catch (e) {}
}
function tog(p) {
  if (!p.on) {
    if (p.req.some((r) => !P.find((q) => q.id == r).on))
      return toast("ต้องติดตั้ง CPU ก่อนจึงจะใส่คูลเลอร์ได้");
    if (!t0) t0 = performance.now();
    p.on = true;
    p.dir = 1;
    p.g.visible = true;
  } else {
    if (p.id == "cpu" && P[1].on) return toast("ถอดคูลเลอร์ออกก่อนถอด CPU");
    p.on = false;
    p.dir = -1;
    if (powered) off();
  }
  p.gh.visible = false;
  ui();
}
function off() {
  powered = false;
  $("#pwr").textContent = "เปิดเครื่อง";
  $("#pwr").classList.remove("live");
  RGB.emissive.setHex(0);
  glow.intensity = 0;
  dm.forEach((m) => m.emissive.setHex(0));
}
$("#pwr").onclick = () => {
  if (powered) return off();
  const on = (id) => P.find((p) => p.id == id).on,
    miss = [];
  if (!on("cpu")) miss.push("CPU");
  if (!on("cool")) miss.push("คูลเลอร์");
  if (!on("ram1") && !on("ram2")) miss.push("RAM อย่างน้อย 1 แท่ง");
  if (!on("psu")) miss.push("PSU และสายไฟ");
  if (miss.length) return toast("เปิดเครื่องไม่ได้ ยังขาด: " + miss.join(", "));
  powered = true;
  beep(660);
  $("#pwr").textContent = "ปิดเครื่อง";
  $("#pwr").classList.add("live");
  glow.intensity = 1.2;
  const el = Math.floor((performance.now() - t0) / 1000),
    tm = String((el / 60) | 0).padStart(2, "0") + ":" + String(el % 60).padStart(2, "0");
  const rm = (on("ram1") ? 16 : 0) + (on("ram2") ? 16 : 0);
  $("#bt").textContent =
    "AURORA BIOS v1.0\nซีพียู ........ R9 14900K  [OK]\nแรม ........... " +
    rm +
    "GB DDR5  [OK]\nSSD M.2 ....... " +
    (on("ssd") ? "2TB NVMe  [OK]" : "ไม่พบ") +
    "\nการ์ดจอ ....... " +
    (on("gpu") ? "RX 9900 XT  [OK]" : "ใช้กราฟิกในตัว") +
    "\n\nPOST ผ่าน — ประกอบสำเร็จ\nเวลาที่ใช้ " +
    tm +
    "\n";
  setTimeout(() => {
    if (powered) $("#boot").style.display = "grid";
  }, 900);
};
$("#bc").onclick = () => ($("#boot").style.display = "none");
/* camera */
const V = { tg: new THREE.Vector3(0, 3, 0), r: 64, th: -0.35, ph: 0.85 },
  G = { tg: new THREE.Vector3(0, 3, 0), r: 64, th: -0.35, ph: 0.85 };
const views = {
  ภาพรวม: [0, 3, 0, 64, -0.35, 0.85],
  ซ็อกเก็ต: [-3.4, 3, -2, 24, -0.3, 0.8],
  แรม: [6, 2, -3.5, 26, -0.5, 0.9],
  การ์ดจอ: [2, 6, 6, 44, -0.1, 1.15],
};
Object.keys(views).forEach((k) => {
  const b = document.createElement("button");
  b.textContent = k;
  b.onclick = () => {
    const v = views[k];
    G.tg.set(v[0], v[1], v[2]);
    G.r = v[3];
    G.th = v[4];
    G.ph = v[5];
  };
  $("#cams").appendChild(b);
});
const cv = $("#c"),
  ptr = new Map();
let lastD = 0,
  drag = false;
cv.addEventListener("pointerdown", (e) => {
  cv.setPointerCapture(e.pointerId);
  ptr.set(e.pointerId, e);
  drag = false;
  lastD = 0;
});
cv.addEventListener("pointerup", (e) => ptr.delete(e.pointerId));
cv.addEventListener("pointercancel", (e) => ptr.delete(e.pointerId));
cv.addEventListener("contextmenu", (e) => e.preventDefault());
cv.addEventListener("pointermove", (e) => {
  const o = ptr.get(e.pointerId);
  if (o) {
    drag = true;
    if (ptr.size == 2) {
      const a = [...ptr.values()],
        d = Math.hypot(a[0].clientX - a[1].clientX, a[0].clientY - a[1].clientY);
      if (lastD) G.r = Math.min(120, Math.max(8, (G.r * lastD) / d));
      lastD = d;
      ptr.set(e.pointerId, e);
    } else {
      const dx = e.clientX - o.clientX,
        dy = e.clientY - o.clientY;
      if (e.buttons == 2 || e.shiftKey) {
        const k = G.r * 0.0016,
          rt = new THREE.Vector3().setFromMatrixColumn(C.matrix, 0);
        G.tg.addScaledVector(rt, -dx * k);
        G.tg.y = Math.max(0, G.tg.y + dy * k);
      } else {
        G.th -= dx * 0.006;
        G.ph = Math.min(1.5, Math.max(0.12, G.ph - dy * 0.006));
      }
      ptr.set(e.pointerId, e);
    }
    $("#tip").style.display = "none";
  } else hover(e);
});
cv.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    G.r = Math.min(120, Math.max(8, G.r * (1 + e.deltaY * 0.001)));
  },
  { passive: false },
);
const rc = new THREE.Raycaster(),
  mv = new THREE.Vector2();
function hover(e) {
  mv.set((e.clientX / innerWidth) * 2 - 1, (-e.clientY / innerHeight) * 2 + 1);
  rc.setFromCamera(mv, C);
  const h = rc.intersectObjects(B.children, true).find((i) => i.object.visible);
  let t = "";
  if (h) {
    let o = h.object;
    while (o && !o.userData.label) o = o.parent;
    if (o) t = o.userData.label;
  }
  const tp = $("#tip");
  if (t) {
    tp.textContent = t;
    tp.style.display = "block";
    tp.style.left = Math.min(e.clientX + 14, innerWidth - 260) + "px";
    tp.style.top = e.clientY + 14 + "px";
  } else tp.style.display = "none";
}
function size() {
  R.setSize(innerWidth, innerHeight);
  C.aspect = innerWidth / innerHeight;
  C.updateProjectionMatrix();
}
addEventListener("resize", size);
size();
/* loop */
const clk = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clk.getDelta(), 0.05),
    T = clk.elapsedTime,
    k = 1 - Math.pow(0.001, dt);
  V.tg.lerp(G.tg, k);
  V.r += (G.r - V.r) * k;
  V.th += (G.th - V.th) * k;
  V.ph += (G.ph - V.ph) * k;
  C.position.set(
    V.tg.x + V.r * Math.sin(V.ph) * Math.sin(V.th),
    V.tg.y + V.r * Math.cos(V.ph),
    V.tg.z + V.r * Math.sin(V.ph) * Math.cos(V.th),
  );
  C.lookAt(V.tg);
  P.forEach((p) => {
    if (p.dir) {
      p.t = Math.min(1, Math.max(0, p.t + p.dir * dt * 1.5));
      const e = 1 - Math.pow(1 - p.t, 3);
      p.g.position.y = (1 - e) * 30;
      p.g.rotation.y = (1 - e) * 0.6;
      if (p.t >= 1) {
        p.dir = 0;
        p.g.rotation.y = 0;
        beep(520);
      } else if (p.t <= 0) {
        p.dir = 0;
        p.g.visible = false;
      }
    }
  });
  if (powered) {
    spin.forEach((r, i) => (r.rotation.z -= dt * (9 + (i % 3))));
    const c = new THREE.Color().setHSL((T * 0.15) % 1, 0.9, 0.55);
    RGB.emissive.copy(c);
    RGB.color.copy(c);
    dm.forEach((m, i) =>
      m.emissive.setHex([0xff3030, 0xffb020, 0xffffff, 0x30ff60][i]).multiplyScalar(i < 3 ? 0.15 : 1),
    );
    glow.color.copy(c);
  }
  R.render(S, C);
}
/* ===== ส่วนเสริม: โหมดเกม เทศกาล ช่วงเวลา และเพลง ===== */
const hard = () => $("#mode").value == "1";
let score = 100,
  left = 180,
  over = false;
// ซิลิโคน
P.splice(2, 0, {
  id: "paste",
  n: "Thermal Paste",
  s: "ทาบน CPU",
  req: ["cpu"],
  b: () => {
    const g = lab(new THREE.Group(), "Thermal Paste");
    B.add(g);
    cy(g, 0.55, 0.75, 0.12, MT(0x9aa0a6, 0.6, 0.3), SX, T0 + 0.89, SZ, 24);
    return g;
  },
});
{
  const p = P[2];
  p.g = p.b();
  p.g.visible = false;
  p.t = p.dir = 0;
  p.on = false;
  p.gh = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2, 0.4, 2)), ghMat);
  p.gh.position.set(SX, T0 + 0.9, SZ);
  p.gh.visible = false;
  S.add(p.gh);
}
P[1].req = ["cpu", "paste"];
P[1].s = "ต้องทาซิลิโคนก่อน";
function penalty(t) {
  if (hard()) score = Math.max(0, score - 10);
  beep(150);
  toast(t);
}
const baseTog = tog;
tog = (p) => {
  if (over) return;
  if (!p.on) {
    const r = p.req.find((r) => !P.find((q) => q.id == r).on);
    if (r) return penalty("ผิดขั้นตอน ต้องติดตั้ง " + P.find((q) => q.id == r).n + " ก่อน");
  } else if ((p.id == "paste" && P[1].on) || (p.id == "cpu" && P[2].on))
    return toast("ถอดชิ้นที่อยู่ด้านบนออกก่อน");
  baseTog(p);
};
// อุปกรณ์หลอก: [วางต่อจาก, ชื่อ, เหตุผล]
const TRAPS = [
  ["cpu", "CPU AM5", "เมนบอร์ดเป็นซ็อกเก็ต LGA1700 ใส่ CPU AM5 ไม่ได้"],
  ["ram1", "RAM DDR4 16GB", "เมนบอร์ดรองรับ DDR5 ร่องบากของ DDR4 ไม่ตรงกัน"],
  ["psu", "PSU 450W", "กำลังไฟไม่พอสำหรับ CPU และการ์ดจอชุดนี้ ควรใช้ 850W"],
];
const baseUi = ui;
ui = () => {
  baseUi();
  const rows = [...tray.children];
  tray.insertBefore(rows[2], rows[1]);
  P.forEach((p, i) => {
    const d = rows[i],
      name = d.querySelector("b");
    name.onpointerdown = () => {
      if (!p.on)
        addEventListener(
          "pointerup",
          (e) => {
            if (document.elementFromPoint(e.clientX, e.clientY) !== $("#c")) return;
            const v = p.gh.position.clone().project(C);
            if (
              Math.hypot(
                e.clientX - ((v.x + 1) / 2) * innerWidth,
                e.clientY - ((1 - v.y) / 2) * innerHeight,
              ) < 110
            )
              tog(p);
            else penalty("ยังไม่ตรงตำแหน่งติดตั้ง");
          },
          { once: true },
        );
      if (!hard()) p.gh.visible = !p.on;
    };
    if (hard()) d.onpointerenter = null;
    TRAPS.filter((t) => t[0] == p.id).forEach((t) => {
      const x = document.createElement("div");
      x.className = "it";
      x.innerHTML =
        "<div><b>" + t[1] + "</b><small>ตรวจสอบสเปกก่อนเลือก</small></div><button>ติดตั้ง</button>";
      x.lastChild.onclick = () => penalty("ไม่รองรับ: " + t[2]);
      d.after(x);
    });
  });
};
const basePower = $("#pwr").onclick;
$("#pwr").onclick = () => {
  if (over && !powered) return;
  basePower();
  if (powered && hard()) {
    over = true;
    $("#bt").textContent += "คะแนน " + score + " เวลาที่เหลือ " + left + " วินาที\n";
  }
};
function restart() {
  if (powered) off();
  P.forEach((p) => {
    p.on = false;
    p.dir = p.t = 0;
    p.g.visible = p.gh.visible = false;
  });
  score = 100;
  left = 180;
  over = false;
  t0 = 0;
  $("#tm").textContent = "00:00";
  $("#boot").style.display = "none";
  ui();
  toast(
    hard()
      ? "โหมดท้าทาย: มีเวลา 3 นาที ผิดหัก 10 คะแนน"
      : "โหมดฝึก: เริ่มจาก CPU ลากชิ้นส่วนจากชั้นวางหรือรายการไปใส่",
  );
}
setInterval(() => {
  if (hard() && t0 && !over && --left <= 0) {
    over = true;
    toast('หมดเวลา กด "เริ่มใหม่" เพื่อลองอีกครั้ง');
  }
  $("#score").textContent = hard() ? "เหลือ " + left + " วิ คะแนน " + score : "";
}, 1000);
// เทศกาล: สีตกแต่ง โน้ตเพลง (MIDI, 0 = พัก) ความเร็ว
const F = {
  ny: [[0xffd45c, 0xff5d8f, 0x5ce1ff], [72, 76, 79, 84, 79, 76, 81, 84, 88, 84, 81, 0], 230],
  sk: [[0x7fd8ff, 0xff8fc7, 0xffe066], [69, 72, 74, 76, 79, 76, 74, 72, 74, 76, 69, 0], 250],
  lk: [[0xffb347, 0xff7aa2, 0xfff1b8], [64, 67, 69, 0, 72, 69, 67, 64, 62, 64, 67, 0], 420],
  hw: [[0xff7a18, 0x9d4edd, 0x7cff6b], [57, 60, 64, 63, 57, 60, 65, 64, 56, 59, 62, 0], 300],
  xm: [[0xd62839, 0x2a9d4b, 0xffd45c], [79, 83, 86, 83, 81, 78, 74, 0, 76, 79, 83, 79], 280],
  no: [[0xd8b25a, 0x4fd1a5, 0x8899aa], [60, 64, 67, 71, 69, 65, 62, 0], 360],
};
const deco = new THREE.Group();
S.add(deco);
let fall = [];
function decorate() {
  const k = $("#fest").value,
    c = F[k][0];
  deco.clear();
  fall = [];
  const M = (i, e) => MT(c[i % 3], 0.2, 0.5, e ? { emissive: c[i % 3], emissiveIntensity: 0.8 } : {}),
    ball = (r, m, x, y, z, to = deco) => {
      const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m);
      o.position.set(x, y, z);
      to.add(o);
      return o;
    };
  if (k == "no") return;
  for (let i = 0; i < 33; i++)
    ball(0.5, M(i, 1), i * 2 - 32, 36 - Math.sin((i / 32) * Math.PI * 4) ** 2 * 2, -44);
  for (const [x, z] of [
    [-31, -24],
    [42, -24],
    [-31, 23],
    [42, 23],
  ]) {
    const g = new THREE.Group();
    g.position.set(x, -1.6, z);
    deco.add(g);
    if (k == "xm") {
      cy(g, 0.6, 0.6, 2, MT(0x5a3a22, 0, 0.9), 0, 1, 0);
      for (let i = 0; i < 4; i++) {
        cy(g, 0, 4 - i * 0.7, 3.2, M(1), 0, 3 + i * 1.8, 0, 24);
        ball(0.45, M(i, 1), Math.cos(i * 2) * (3 - i * 0.6), 2 + i * 1.8, Math.sin(i * 2) * (3 - i * 0.6), g);
      }
      ball(0.8, M(2, 1), 0, 10.3, 0, g);
    }
    if (k == "hw") {
      ball(2.8, M(0), 0, 2.4, 0, g).scale.y = 0.8;
      cy(g, 0.3, 0.6, 1.4, M(2), 0, 5, 0, 8);
      for (const d of [-1, 1]) ball(0.45, MT(0xfff1b8, 0, 0.5, { emissive: 0xffcc44 }), d, 3, 2.6, g);
    }
    if (k == "sk") {
      for (let i = 0; i < 5; i++)
        cy(g, 3 - i * 0.55, 3.5 - i * 0.55, 1.2, MT(0xd9b779, 0, 0.9), 0, 0.6 + i * 1.2, 0, 24);
      cy(g, 0.08, 0.08, 3, M(0), 0, 7, 0);
      bx(g, 1.6, 1, 0.08, M(1), 0.8, 8, 0);
    }
    if (k == "lk") {
      cy(g, 2.8, 2.4, 1, MT(0x2f8f4e, 0, 0.8), 0, 0.5, 0, 32);
      for (let i = 0; i < 10; i++) {
        const a = i * 0.628;
        cy(g, 0, 0.7, 1.8, M(1), Math.cos(a) * 2.1, 1.8, Math.sin(a) * 2.1, 8);
      }
      cy(g, 0.18, 0.18, 3, M(2), 0, 2.4, 0);
      ball(0.4, M(0, 1), 0, 4.2, 0, g);
    }
    if (k == "ny") {
      for (let i = 0; i < 3; i++) {
        const dx = (i - 1) * 1.9,
          h = 8 + (i % 2) * 2;
        ball(1.4, M(i), dx, h, 0, g).scale.y = 1.2;
        cy(g, 0.04, 0.04, h, MT(0xdddddd, 0, 0.8), dx, h / 2, 0, 6);
      }
      bx(g, 3, 3, 3, M(1), 0, 1.5, 2);
      bx(g, 0.5, 3.1, 3.1, M(0), 0, 1.5, 2);
    }
  }
  if (k != "hw")
    for (let i = 0; i < 140; i++)
      fall.push([
        ball(
          k == "ny" ? 0.25 : 0.18,
          k == "xm" ? MT(0xffffff, 0, 1, { emissive: 0x888888 }) : M(i, 1),
          Math.random() * 70 - 35,
          Math.random() * 30,
          Math.random() * 50 - 28,
        ),
        k == "lk" ? -0.02 : k == "xm" ? 0.04 : 0.1,
      ]);
}
function sky() {
  const t = +$("#time").value;
  S.background.set(["#6b4a63", "#6fa8d0", "#2a1838"][t]);
  S.fog.color.copy(S.background);
  L.color.set(["#ffc996", "#ffffff", "#ff8a4c"][t]);
  L.intensity = [1.3, 1.9, 0.9][t];
  L.position.set([-30, 14, 34][t], [24, 48, 14][t], 26);
  R.toneMappingExposure = [1.1, 1.25, 0.95][t];
}
(function fallLoop() {
  requestAnimationFrame(fallLoop);
  fall.forEach(([o, v]) => {
    o.position.y -= v;
    if (o.position.y < -1) o.position.y = 30;
    if (o.position.y > 30) o.position.y = -1;
  });
})();
let timer,
  playing = false,
  step = 0;
function music() {
  clearInterval(timer);
  $("#music").textContent = playing ? "ปิดเพลง" : "เปิดเพลง";
  if (!playing) return;
  const [, n, ms] = F[$("#fest").value];
  timer = setInterval(() => {
    const x = n[step++ % n.length];
    if (x) beep(440 * 2 ** ((x - 69) / 12));
  }, ms);
}
$("#music").onclick = () => {
  playing = !playing;
  ac = ac || new AudioContext();
  ac.resume();
  music();
};
$("#fest").onchange = () => {
  decorate();
  music();
};
$("#time").onchange = sky;
$("#mode").onchange = $("#again").onclick = restart;
decorate();
sky();
restart();

/* ===== ส่วนเสริม 2: เลือกบอร์ด เคส และอุปกรณ์ ===== */
TRAPS.length = 0;
const OPT = {
  board: [
    "Motherboard",
    [
      { n: "Z790 (LGA1700, DDR5)", sk: "LGA1700", d: "DDR5", c: 0xffffff },
      { n: "B760 (LGA1700, DDR4)", sk: "LGA1700", d: "DDR4", c: 0x8fb4ff },
      { n: "X670 (AM5, DDR5)", sk: "AM5", d: "DDR5", c: 0xff9d9d },
    ],
  ],
  case: [
    "Case",
    [
      { n: "โต๊ะทดสอบ (ไม่มีเคส)", max: 1 },
      { n: "Mid Tower สีดำ", max: 1, c: 0x14171b },
      { n: "Mid Tower สีขาว", max: 1, c: 0xe9edf2 },
      { n: "Compact (การ์ดจอยาวไม่ได้)", max: 0.9, c: 0x5b2a86 },
    ],
  ],
  cpu: [
    "CPU",
    [
      { n: "Core i9-14900K", sk: "LGA1700", w: 250 },
      { n: "Core i5-14600K", sk: "LGA1700", w: 180 },
      { n: "Ryzen 7 7800X3D", sk: "AM5", w: 120 },
    ],
  ],
  ram: [
    "RAM",
    [
      { n: "DDR5-6000 CL30 16GB", d: "DDR5", base: 4800, spd: 6000, cl: 30, v: 1.35 },
      { n: "DDR4-3200 CL16 16GB", d: "DDR4", base: 2400, spd: 3200, cl: 16, v: 1.35 },
    ],
  ],
  ssd: ["SSD", [{ n: "NVMe 1TB" }, { n: "NVMe 2TB" }]],
  gpu: [
    "GPU",
    [
      { n: "RTX 4060", len: 0.75, psu: 550 },
      { n: "RTX 4070 SUPER", len: 0.9, psu: 650 },
      { n: "RTX 4090", len: 1, psu: 850 },
    ],
  ],
  psu: [
    "PSU",
    [
      { n: "550W", w: 550 },
      { n: "650W", w: 650 },
      { n: "850W", w: 850 },
    ],
  ],
};
const pick = {},
  sel = (k) => OPT[k][1][pick[k] || 0],
  part = (id) => P.find((p) => p.id == id);
// เคส 3 มิติ (วางนอน เปิดฝาด้านบน)
const cases = OPT.case[1].map((o) => {
  const g = new THREE.Group();
  g.visible = false;
  S.add(g);
  if (!o.c) return g;
  lab(g, "เคส " + o.n);
  const m = MT(o.c, 0.6, 0.35);
  bx(g, 57, 0.4, 35, m, 7.5, -1.35, -0.5);
  bx(g, 57, 9, 0.6, m, 7.5, 3, -18);
  bx(g, 57, 2.4, 0.6, m, 7.5, -0.2, 17);
  bx(g, 0.6, 9, 35, m, -21, 3, -0.5);
  bx(g, 0.6, 3, 35, m, 36, 0, -0.5);
  for (const z of [-11, 0, 11]) {
    const f = fan(4, 9, MT(0x223344, 0.2, 0.5), m, RGB);
    f.rotation.y = Math.PI / 2;
    f.position.set(36, 5.6, z);
    g.add(f);
  }
  return g;
});
function problems() {
  const b = sel("board"),
    r = [];
  if (sel("cpu").sk != b.sk) r.push("CPU ซ็อกเก็ต " + sel("cpu").sk + " ใส่บอร์ด " + b.sk + " ไม่ได้");
  if (sel("ram").d != b.d) r.push("บอร์ดนี้ใช้ RAM " + b.d + " เท่านั้น");
  if (sel("gpu").len > sel("case").max) r.push("การ์ดจอยาวเกินเคส");
  if (sel("psu").w < sel("gpu").psu) r.push("การ์ดจอรุ่นนี้ควรใช้ PSU " + sel("gpu").psu + "W ขึ้นไป");
  return r;
}
function retex(id, text) {
  part(id).g.traverse((o) => {
    if (o.geometry && o.geometry.type == "PlaneGeometry" && o.material.map)
      o.material = txMat(
        text,
        o.geometry.parameters.width,
        o.geometry.parameters.height,
        "#d8b25a",
        "#1a1d21",
      );
  });
}
function applySpec() {
  const b = sel("board");
  bd.material[2].color.set(b.c);
  bd.userData.label = "เมนบอร์ด " + b.n;
  sk.userData.label = "ซ็อกเก็ต CPU " + b.sk;
  B.children.forEach((o) => {
    if ((o.userData.label || "").startsWith("ช่อง RAM"))
      o.userData.label = o.userData.label.replace(/DDR\d/, b.d);
  });
  cases.forEach((g, i) => (g.visible = i == (pick.case || 0)));
  const set = (id, n, s) => {
    const p = part(id);
    p.n = n;
    if (s) p.s = s;
    p.g.userData.label = n;
  };
  set("cpu", "CPU " + sel("cpu").n, "ซ็อกเก็ต " + sel("cpu").sk);
  retex("cpu", sel("cpu").n);
  set("ram1", "RAM " + sel("ram").n + " (1)");
  set("ram2", "RAM " + sel("ram").n + " (2)");
  set("ssd", "SSD " + sel("ssd").n);
  retex("ssd", sel("ssd").n);
  set("gpu", "GPU " + sel("gpu").n, "แนะนำ PSU " + sel("gpu").psu + "W");
  const g = part("gpu").g,
    len = sel("gpu").len;
  g.scale.x = len;
  g.position.x = -6.55 * (1 - len);
  set("psu", "PSU " + sel("psu").n);
  retex("psu", sel("psu").n);
  G.tg.set(pick.case ? 5 : 0, 3, 0);
  G.r = pick.case ? 82 : 64;
}
// ตรวจตอนติดตั้ง
const specTog = tog;
tog = (p) => {
  if (!p.on) {
    const b = sel("board");
    if (p.id == "cpu" && sel("cpu").sk != b.sk)
      return penalty("ไม่รองรับ: CPU " + sel("cpu").sk + " กับบอร์ด " + b.sk);
    if (p.id.startsWith("ram") && sel("ram").d != b.d) return penalty("ไม่รองรับ: บอร์ดนี้ใช้ " + b.d);
    if (p.id == "gpu" && sel("gpu").len > sel("case").max)
      return penalty("การ์ดจอยาวเกินเคส เลือกเคสหรือการ์ดจอใหม่");
  }
  specTog(p);
};
const specPower = $("#pwr").onclick;
$("#pwr").onclick = () => {
  if (!powered && part("psu").on && part("gpu").on && sel("psu").w < sel("gpu").psu)
    return penalty("POST ไม่ผ่าน: กำลังไฟไม่พอ ถอด PSU แล้วเลือกรุ่น " + sel("gpu").psu + "W ขึ้นไป");
  specPower();
  if (powered)
    $("#bt").textContent =
      "BIOS\nเมนบอร์ด: " +
      sel("board").n +
      "\nCPU: " +
      sel("cpu").n +
      "\nRAM: " +
      (part("ram1").on + part("ram2").on) * (sel("ram").gb || 16) +
      "GB " +
      sel("ram").d +
      "\n  ความเร็ว " +
      sel("ram").base +
      " MT/s (ค่าเริ่มต้น), XMP " +
      sel("ram").spd +
      " CL" +
      sel("ram").cl +
      " " +
      sel("ram").v +
      "V\n  " +
      (part("ram1").on && part("ram2").on ? "Dual Channel" : "Single Channel") +
      "\nSSD: " +
      (part("ssd").on ? sel("ssd").n : "ไม่พบ") +
      "\nการ์ดจอ: " +
      (part("gpu").on ? sel("gpu").n : "กราฟิกในตัว") +
      "\nPSU: " +
      sel("psu").n +
      "\n\nPOST ผ่าน ประกอบสำเร็จ\n" +
      (hard() ? "คะแนน " + score + " เวลาที่เหลือ " + left + " วินาที\n" : "");
};
// หน้าจอเลือกสเปก
const box = $("#spec"),
  list = $("#speclist");
function warn() {
  $("#warn").textContent = hard() ? "" : problems().join("\n") || "อุปกรณ์เข้ากันได้ทั้งหมด";
}
for (const k in OPT) {
  const l = document.createElement("label"),
    s = document.createElement("select");
  l.textContent = OPT[k][0];
  OPT[k][1].forEach((o, i) => s.add(new Option(o.n, i)));
  s.onchange = () => {
    pick[k] = +s.value;
    if (k == "psu" && part("psu").on) {
      const p = part("psu");
      baseTog(p);
    } // เปลี่ยน PSU ได้โดยไม่ต้องเริ่มใหม่
    else if (k != "psu") restart();
    applySpec();
    ui();
    warn();
  };
  l.append(s);
  list.append(l);
}
$("#openspec").onclick = () => {
  warn();
  box.style.display = "grid";
};
$("#go").onclick = () => (box.style.display = "none");
applySpec();
ui();
warn();

/* ===== ส่วนเสริม 3: กราฟิกความละเอียดสูง ===== */
R.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1.5), 2.5));
L.shadow.mapSize.set(4096, 4096);
L.shadow.radius = 3;
Object.assign(L.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, far: 160 });
L.shadow.camera.updateProjectionMatrix();
// ลบมุมกล่องทุกชิ้นให้ขอบรับแสงเหมือนของจริง
function rounded(w, h, d) {
  const r = Math.min(0.14, w * 0.2, h * 0.2, d * 0.2),
    s = new THREE.Shape(),
    x = w / 2 - r,
    y = h / 2 - r;
  s.moveTo(-x, -y);
  s.lineTo(x, -y);
  s.lineTo(x, y);
  s.lineTo(-x, y);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: d - 2 * r,
    bevelThickness: r,
    bevelSize: r,
    bevelSegments: 3,
    curveSegments: 4,
  });
  g.translate(0, 0, -(d / 2 - r));
  return g;
}
S.traverse((o) => {
  const q = o.geometry;
  if (o.isMesh && !o.isInstancedMesh && q.type == "BoxGeometry" && !Array.isArray(o.material)) {
    const { width: w, height: h, depth: d } = q.parameters;
    if (Math.min(w, h, d) > 0.12) o.geometry = rounded(w, h, d);
  }
});
// ชิ้นส่วน SMD ขนาดเล็กบนเมนบอร์ด
{
  let n = 11;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647,
    m = new THREE.Matrix4();
  for (const [w, h, d, mat, c] of [
    [0.34, 0.14, 0.18, MT(0x8a6a45, 0.4, 0.5), 420],
    [0.3, 0.1, 0.16, MT(0x0b0b0d, 0.2, 0.6), 420],
    [0.55, 0.22, 0.55, MT(0x15171a, 0.3, 0.35), 60],
    [0.12, 0.12, 0.12, steel, 300],
  ]) {
    const I = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, d), mat, c);
    for (let i = 0; i < c; i++) {
      m.makeRotationY(rnd() < 0.5 ? 0 : Math.PI / 2);
      m.setPosition(-14.6 + rnd() * 29.2, T0 + h / 2, -11.6 + rnd() * 23.2);
      I.setMatrixAt(i, m);
    }
    I.receiveShadow = true;
    B.add(I);
  }
}
const canvasTex = (w, h, draw) => {
  const c = mk(w, h);
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = 8;
  return t;
};
const add3 = (geo, mat, x, y, z, to = S) => {
  const o = sh(new THREE.Mesh(geo, mat));
  o.position.set(x, y, z);
  to.add(o);
  return o;
};
const rb = (w, h, d, mat, x, y, z, to) => add3(rounded(w, h, d), mat, x, y, z, to);
// แผ่นรองตัดบนโต๊ะ
const matTex = canvasTex(2048, 1400, (g, w, h) => {
  g.fillStyle = "#15564a";
  g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) {
    g.fillStyle = x % 160 ? "#ffffff18" : "#ffffff44";
    g.fillRect(x, 0, 2, h);
  }
  for (let y = 0; y < h; y += 32) {
    g.fillStyle = y % 160 ? "#ffffff18" : "#ffffff44";
    g.fillRect(0, y, w, 2);
  }
  g.fillStyle = "#d8f5e8";
  g.font = "600 34px Prompt,sans-serif";
  g.fillText("PC BUILDER TECH ACADEMY  •  ANTI-STATIC MAT", 60, h - 40);
});
const matMat = MT(0xffffff, 0, 0.9, { map: matTex }),
  pad = add3(new THREE.PlaneGeometry(74, 50), matMat, 6, -1.57, 0);
pad.rotation.x = -Math.PI / 2;
// ห้อง: ผนัง หน้าต่าง จอภาพ คีย์บอร์ด เมาส์ ไขควง
const wallMat = MT(0x39414d, 0, 0.95);
add3(new THREE.PlaneGeometry(220, 80), wallMat, 0, 35, -52);
const skyMat = new THREE.MeshBasicMaterial();
add3(new THREE.PlaneGeometry(34, 22), skyMat, 34, 24, -51.8);
for (const x of [17, 34, 51]) rb(0.9, 23, 0.8, ivory, x, 24, -51.5);
for (const y of [13, 24, 35]) rb(35, 0.9, 0.8, ivory, 34, y, -51.5);
const scr = canvasTex(1024, 576, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, "#0b2a4a");
  gr.addColorStop(1, "#3a1a5c");
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#7ff0ff";
  g.textAlign = "center";
  g.font = "600 70px Prompt,sans-serif";
  g.fillText("PC BUILDER", w / 2, 200);
  g.fillStyle = "#fff";
  g.font = "36px Prompt,sans-serif";
  ["CPU → ซิลิโคน → คูลเลอร์", "RAM → SSD → การ์ดจอ → PSU", "ทดสอบ POST / BIOS"].forEach((t, i) =>
    g.fillText(t, w / 2, 300 + i * 70),
  );
});
rb(34, 20, 1.2, blk, -18, 17, -40);
add3(new THREE.PlaneGeometry(32.4, 18.2), new THREE.MeshBasicMaterial({ map: scr }), -18, 17, -39.35);
rb(3, 9, 1.5, alu, -18, 3, -41);
rb(12, 0.6, 7, alu, -18, -1.2, -40);
rb(30, 1, 10, blk, -2, -1, 32);
for (let r = 0; r < 4; r++)
  for (let c = 0; c < 14; c++) rb(1.7, 0.7, 1.8, pls, -15.6 + c * 2.08, -0.2, 28.6 + r * 2.25);
rb(4.5, 1.8, 7, blk, 20, -0.7, 32).rotation.y = -0.2;
[
  [0xd8453a, 44],
  [0x2f7de0, 48],
].forEach(([c, x]) => {
  cy(S, 1, 1, 8, MT(c, 0.3, 0.35), x, -0.6, 8, 24).rotation.x = Math.PI / 2;
  cy(S, 0.3, 0.3, 8, steel, x, -0.6, 16, 12).rotation.x = Math.PI / 2;
});
// รายละเอียดเคส: กระจกนิรภัย ช่องระบายอากาศ น็อตมุม
const glass = new THREE.MeshPhysicalMaterial({
  color: 0x9fc8ff,
  metalness: 0,
  roughness: 0.05,
  transparent: true,
  opacity: 0.14,
  depthWrite: false,
});
cases.forEach((g) => {
  if (!g.children.length) return;
  const gl = add3(new THREE.BoxGeometry(56, 6.4, 0.2), glass, 7.5, 4.2, 17, g);
  gl.castShadow = false;
  for (let i = 0; i < 30; i++) rb(0.6, 4.5, 0.25, dk, -17 + i * 1.7, 3, -17.65, g);
  for (const [x, z] of [
    [-20, -17],
    [35, -17],
    [-20, 16.5],
    [35, 16.5],
  ]) {
    cy(g, 0.8, 0.8, 0.5, steel, x, x > 0 ? 1.7 : 7.6, z, 20);
    cy(g, 1.3, 1.5, 1, dk, x, -1.2, z, 20);
  }
  rb(20, 0.3, 0.3, RGB, 7.5, 1.2, 17.4, g);
  for (const z of [-17, -5.5, 5.5, 16]) rb(0.7, 9.4, 0.7, dk, 36, 3.5, z, g);
  rb(0.8, 0.7, 33.6, dk, 36, 10.2, -0.5, g);
});
G.tg.x = V.tg.x = pick.case ? -2 : -6;
$("#go").addEventListener("click", () => (G.tg.x = pick.case ? -2 : -6));
// แสงเรืองของไฟประดับ
const halo = canvasTex(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "#ffffffcc");
  r.addColorStop(0.25, "#ffffff55");
  r.addColorStop(1, "#ffffff00");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
});
const lights = new THREE.Group();
S.add(lights);
function festLights() {
  lights.clear();
  const k = $("#fest").value;
  if (k == "no") return;
  const c = F[k][0],
    night = $("#time").value == "2";
  for (let i = 0; i < 41; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: halo,
        color: c[i % 3],
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: night ? 1 : 0.55,
      }),
    );
    s.position.set(i * 2.6 - 52, 42 - Math.abs(Math.sin((i / 40) * Math.PI * 5)) * 4, -50);
    s.scale.setScalar(4.5);
    lights.add(s);
  }
  [
    [-34, c[0]],
    [46, c[1]],
  ].forEach(([x, col]) => {
    const p = new THREE.PointLight(col, night ? 1.1 : 0.5, 70);
    p.position.set(x, 9, 6);
    lights.add(p);
  });
}
function mood() {
  const t = +$("#time").value;
  wallMat.color.set(["#8a6f6a", "#8d9bab", "#2a2440"][t]);
  skyMat.color.set(["#ffc9a0", "#9fdcff", "#241a55"][t]);
  S.fog.near = 120;
  S.fog.far = 260;
  R.toneMappingExposure = [0.82, 0.9, 0.85][t];
  L.intensity = [1.15, 1.5, 0.8][t];
  matMat.color.setScalar([0.7, 0.75, 0.6][t]);
  festLights();
}
$("#fest").addEventListener("change", mood);
$("#time").addEventListener("change", mood);
mood();

/* ===== ส่วนเสริม 4: หยิบอุปกรณ์จากโต๊ะไปใส่ ===== */
[...S.children].forEach((o) => {
  if (o.isMesh && o.position.z > 25 && o.position.y < 1) S.remove(o);
}); // ย้ายคีย์บอร์ดออกจากพื้นที่วางอุปกรณ์
// ชั้นวางขั้นบันได: [x, z, ขนาด, ความสูงผิวชั้น]
const SPOT = {
  cpu: [-23, -33, 1.8, 25],
  paste: [-9, -33, 3, 25],
  ram1: [5, -33, 0.7, 25],
  ram2: [10, -33, 0.7, 25],
  ssd: [26, -33, 1.2, 25],
  cool: [-19, -24, 0.42, 13],
  gpu: [2, -24, 0.55, 13],
  psu: [28, -24, 0.4, 13],
};
const wood = MT(0xb98a57, 0, 0.7),
  frame = MT(0x20252b, 0.7, 0.35);
for (const [z, y] of [
  [-33, 25],
  [-24, 5],
]) {
  rb(66, 0.8, 8.6, wood, 3, y - 0.4, z);
  rb(66, 0.25, 0.25, RGB, 3, y - 0.9, z + 4.3);
}
for (const x of [-30.5, 36.5]) {
  rb(1, 27, 1, frame, x, 11.7, -37);
  rb(1, 15, 1, frame, x, 5.7, -20.5);
  rb(1, 0.8, 17, frame, x, 11.8, -28.5);
}
// ป้ายหมวดอุปกรณ์: [หมวด, สี, x, z, y, ความกว้าง, รหัสชิ้นส่วน]
const SIGNS = [
  ["CPU", "#e2574c", -23, -28.6, 25, 11, "cpu"],
  ["Thermal Paste", "#8b8f98", -9, -28.6, 25, 11, "paste"],
  ["RAM", "#8b5cf6", 7.5, -28.6, 25, 13, "ram1"],
  ["SSD", "#16a368", 26, -28.6, 25, 13, "ssd"],
  ["CPU Cooler", "#2f86d6", -19, -19.6, 13, 15, "cool"],
  ["GPU", "#d98a1f", 2, -19.6, 13, 19, "gpu"],
  ["PSU", "#b23a7a", 28, -19.6, 13, 16, "psu"],
].map(([t, col, x, z, y, w, id]) => {
  const m = new THREE.MeshBasicMaterial({ toneMapped: false }),
    o = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.2), m);
  o.position.set(x, y - 1.7, z + 0.1);
  S.add(o);
  return { t, col, w, id, m, last: "" };
});
function drawSigns() {
  SIGNS.forEach((g) => {
    const n = part(g.id).n;
    if (g.last == n) return;
    g.last = n;
    g.m.map = canvasTex(g.w * 64, 205, (c, w, h) => {
      c.fillStyle = g.col;
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#fff";
      c.textAlign = "center";
      c.font = "700 92px Prompt,sans-serif";
      c.fillText(g.t, w / 2, 105, w - 20);
      c.font = "44px Prompt,sans-serif";
      c.fillText(g.id == "ram1" ? n.replace(" (1)", " ×2") : n, w / 2, 175, w - 20);
    });
    g.m.needsUpdate = true;
  });
}
let held = null;
const off3 = (p) => (p.id == "gpu" ? sel("gpu").len : 1),
  home = (p) => {
    const c = p.gh.position,
      l = off3(p);
    return new THREE.Vector3(c.x * l + (p.id == "gpu" ? -6.55 * (1 - l) : 0), c.y, c.z);
  };
function place(p, at, k) {
  const c = p.gh.position,
    l = off3(p);
  p.gh.geometry.computeBoundingBox();
  const h = p.gh.geometry.boundingBox.max.y;
  p.g.scale.set(k * l, k, k);
  p.g.position.set(
    at.x - c.x * k * l,
    at.y === undefined ? at.f - (c.y - h) * k : at.y - c.y * k,
    at.z - c.z * k,
  );
}
(function stage() {
  requestAnimationFrame(stage);
  drawSigns();
  P.forEach((p) => {
    const [x, z, k, f] = SPOT[p.id];
    if (p.on || p.dir) {
      p.g.scale.set(off3(p), 1, 1);
      p.g.position.x = p.id == "gpu" ? -6.55 * (1 - off3(p)) : 0;
      p.g.position.z = 0;
      if (!p.dir) p.g.position.y = 0;
      return;
    }
    p.g.visible = true;
    if (held != p) place(p, { x, z, f }, k);
  });
})();
function ray(e) {
  mv.set((e.clientX / innerWidth) * 2 - 1, (-e.clientY / innerHeight) * 2 + 1);
  rc.setFromCamera(mv, C);
}
addEventListener(
  "pointerdown",
  (e) => {
    if (e.target !== cv || over) return;
    ray(e);
    let best = 1e9;
    P.forEach((p) => {
      if (p.on || p.dir) return;
      const b = new THREE.Box3().setFromObject(p.g).expandByScalar(0.8),
        h = rc.ray.intersectBox(b, new THREE.Vector3());
      if (h && h.distanceTo(C.position) < best) {
        best = h.distanceTo(C.position);
        held = p;
      }
    });
    if (!held) return;
    e.stopPropagation();
    cv.style.cursor = "grabbing";
    if (!hard()) held.gh.visible = true;
    toast("ถือ " + held.n + " อยู่ ลากไปวางบนตำแหน่งติดตั้ง");
  },
  true,
);
addEventListener(
  "pointermove",
  (e) => {
    if (!held) return;
    e.stopPropagation();
    ray(e);
    const t = home(held),
      at = rc.ray.intersectPlane(
        new THREE.Plane(new THREE.Vector3(0, 1, 0), -(t.y + 2)),
        new THREE.Vector3(),
      );
    if (at) place(held, at, 1);
  },
  true,
);
addEventListener(
  "pointerup",
  (e) => {
    if (!held) return;
    e.stopPropagation();
    const p = held,
      v = home(p).project(C);
    held = null;
    p.gh.visible = false;
    cv.style.cursor = "";
    if (
      Math.hypot(e.clientX - ((v.x + 1) / 2) * innerWidth, e.clientY - ((1 - v.y) / 2) * innerHeight) < 100
    ) {
      tog(p);
      if (p.on) p.t = 0.8;
    } else penalty("ยังไม่ตรงตำแหน่งติดตั้ง วางใหม่อีกครั้ง");
  },
  true,
);
addEventListener(
  "pointercancel",
  () => {
    if (held) held.gh.visible = false;
    held = null;
  },
  true,
);
function deskView() {
  G.tg.set(13, 8, -8);
  G.r = 120;
  G.th = 0;
  G.ph = 0.98;
}
$("#go").addEventListener("click", deskView);
$("#cams").firstChild.onclick = deskView;
deskView();
Object.assign(V, { r: 120, th: 0, ph: 0.98 });
V.tg.copy(G.tg);

/* ===== ส่วนเสริม 5: ขันน็อต ต่อสาย เก็บสาย และลง Windows ===== */
pick.case = 1;
document.querySelectorAll("#speclist select")[1].value = 1;
applySpec();
ui();
// จอภาพ: ย้ายมาด้านขวาและหันเข้าหาผู้เล่น
const mon = new THREE.Group();
S.add(mon);
[...S.children].forEach((o) => {
  if (o.isMesh && o.position.x == -18 && o.position.z < -38) {
    o.position.x = 0;
    o.position.z += 40;
    mon.add(o);
  }
});
mon.position.set(54, 1, -14);
mon.rotation.y = -0.42;
function monitor(a, b, pc) {
  const c = scr.image,
    g = c.getContext("2d");
  g.fillStyle = "#0b3d78";
  g.fillRect(0, 0, 1024, 576);
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.font = "700 76px Prompt,sans-serif";
  g.fillText(a, 512, 240, 980);
  g.font = "44px Prompt,sans-serif";
  g.fillText(b, 512, 330, 980);
  if (pc !== undefined) {
    g.fillStyle = "#ffffff33";
    g.fillRect(212, 400, 600, 22);
    g.fillStyle = "#7ff0ff";
    g.fillRect(212, 400, pc * 6, 22);
  }
  scr.needsUpdate = true;
}
// น็อต (ลากใส่รูได้จริง) → ต่อสาย → ออกไปดูเคสเต็มเพื่อรัดเก็บสาย
const V3 = (a) => new THREE.Vector3(...a),
  top0 = T0 + 0.25,
  sp = part("ssd").gh.position;
const SCREWS = [
    ...[-14, 0, 14].flatMap((x) => [
      [x, top0, -11],
      [x, top0, 11],
    ]),
    [-12.6, 3, 6.5],
    [34, 3, -9],
    [34, 3, 1],
    [sp.x + 3.6, sp.y + 0.4, sp.z],
    [SX - 3.4, T0 + 1, SZ - 2.6],
    [SX + 3.4, T0 + 1, SZ + 2.6],
  ],
  N = SCREWS.length;
const CABLES = [
  [
    "สายการ์ดจอ PCIe",
    0xd8453a,
    [
      [22, 3, -4],
      [18, 13, 9],
      [8, 9, 7],
    ],
    [
      [22, 3, -4],
      [16.1, 0, -7],
      [16.1, 0, 7],
      [16, 0.6, 12],
      [8, 9, 7],
    ],
  ],
  [
    "สายหน้าเคส",
    0x222226,
    [
      [35, 2, 14],
      [24, 9, 4],
      [11, 0.5, 10.5],
    ],
    [
      [35, 2, 14],
      [24, 0, 13],
      [16.8, 0, 7],
      [16.8, 0, 2],
      [17, 0, 9],
      [11, 0.5, 10.5],
    ],
  ],
  [
    "สายพัดลมเคส",
    0x2f86d6,
    [
      [35, 6, -11],
      [20, 12, -2],
      [9, 0.5, -11],
    ],
    [
      [35, 6, -11],
      [25, 0, -13],
      [17.5, 0, -7],
      [17.5, 0, 0],
      [15, 0, -12],
      [9, 0.5, -11],
    ],
  ],
];
const TIES = [
  [16.8, 0, -6],
  [16.8, 0, 0],
  [16.8, 0, 6],
];
let step2 = 0,
  full = false,
  carry = null;
const work = new THREE.Group(),
  holes = new THREE.Group();
S.add(work, holes);
const filled = SCREWS.map(() => false),
  allIn = () => P.every((p) => p.on),
  phase = () => (step2 < N ? 0 : step2 < N + 5 ? 1 : step2 < N + 8 ? 2 : 3);
const jobs = () =>
  phase() == 3
    ? null
    : {
        t: [
          "ใส่น็อต " + step2 + "/" + N,
          "เสียบ" + (CABLES[step2 - N] || [])[0],
          "รัดเก็บสาย " + (step2 - N - 4) + "/3",
        ][phase()],
      };
const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd45c, depthTest: false });
SCREWS.forEach((p) => {
  const r = add3(new THREE.TorusGeometry(0.65, 0.14, 8, 24), ringMat, ...p, holes);
  r.rotation.x = Math.PI / 2;
  r.renderOrder = 9;
  r.castShadow = false;
});
function cable(i, tidy) {
  const o = work.getObjectByName("c" + i);
  if (o) work.remove(o);
  const g = new THREE.Group();
  g.name = "c" + i;
  work.add(g);
  const pts = CABLES[i][tidy ? 3 : 2].map(V3),
    m = MT(CABLES[i][1], 0.1, 0.55);
  for (const d of [-0.3, 0, 0.3])
    add3(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          pts.map((v) => v.clone().add(V3([d, Math.abs(d), 0]))),
          false,
          "centripetal",
        ),
        80,
        0.15,
        8,
      ),
      m,
      0,
      0,
      0,
      g,
    );
  rb(1.4, 0.8, 1, dk, ...CABLES[i][2][2], g);
}
function screwMesh() {
  const s = new THREE.Group();
  cy(s, 0.5, 0.5, 0.3, steel, 0, 0, 0, 16);
  cy(s, 0.18, 0.1, 1.2, steel, 0, -0.7, 0, 10);
  bx(s, 0.7, 0.08, 0.13, dk, 0, 0.18, 0);
  bx(s, 0.13, 0.08, 0.7, dk, 0, 0.18, 0);
  cy(s, 0.62, 0.62, 0.12, MT(0xd8b25a, 0.9, 0.3), 0, -0.2, 0, 6);
  s.scale.setScalar(1.7);
  return s;
}
const driver = new THREE.Group();
S.add(driver);
cy(driver, 0.18, 0.18, 5, steel, 0, 2.5, 0, 10);
cy(driver, 0.8, 0.8, 3.5, MT(0xd8453a, 0.3, 0.35), 0, 6.5, 0, 18);
driver.visible = false;
let busy = false;
function screwIn(i) {
  busy = true;
  filled[i] = true;
  const p = SCREWS[i],
    s = screwMesh();
  s.position.set(p[0], p[1] + 2, p[2]);
  work.add(s);
  driver.visible = true;
  let n = 0;
  const t = setInterval(() => {
    n++;
    s.rotation.y += 0.7;
    s.position.y -= 2 / 18;
    driver.position.set(p[0], s.position.y + 0.2, p[2]);
    driver.rotation.y += 0.7;
    if (n % 5 == 0) beep(300 + n * 25);
    if (n >= 18) {
      clearInterval(t);
      driver.visible = false;
      step2++;
      busy = false;
      toast(
        "ขันน็อตที่ " +
          WHERE[i] +
          " แล้ว" +
          (step2 < N ? " เหลือ " + (N - step2) + " ตัว" : " ครบแล้ว ต่อไปเสียบสาย"),
      );
    }
  }, 40);
}
function btn(css, text) {
  const b = document.createElement("button");
  b.textContent = text || "";
  b.style.cssText =
    "position:fixed;z-index:3;border:2px solid #ffd45c;border-radius:30px;background:#111c;color:#fff;padding:8px 14px;font:inherit;touch-action:none;" +
    css;
  document.body.insertBefore(b, $("#spec"));
  return b;
}
const screwBtn = btn("left:50%;bottom:74px;transform:translateX(-50%);cursor:grab"),
  tip = btn("left:50%;bottom:74px;transform:translateX(-50%)"),
  viewBtn = btn("right:12px;bottom:80px", "🔍 ดูเคสเต็ม ๆ / เก็บสาย");
screwBtn.onpointerdown = (e) => {
  if (busy || carry) return;
  screwBtn.releasePointerCapture(e.pointerId);
  carry = screwMesh();
  carry.scale.setScalar(2.8);
  carry.position.set(0, -99, 0);
  S.add(carry);
  toast("ลากน็อตไปปล่อยที่วงแหวนสีทอง ดูป้ายว่าเป็นส่วนไหน");
};
addEventListener("pointermove", (e) => {
  if (!carry) return;
  ray(e);
  const at = rc.ray.intersectPlane(new THREE.Plane(V3([0, 1, 0]), -4), new THREE.Vector3());
  if (at) carry.position.copy(at);
});
addEventListener("pointerup", (e) => {
  if (!carry || e.target === screwBtn) return;
  let best = 45,
    i = -1;
  SCREWS.forEach((p, j) => {
    if (filled[j]) return;
    const v = V3(p).project(C),
      d = Math.hypot(e.clientX - ((v.x + 1) / 2) * innerWidth, e.clientY - ((1 - v.y) / 2) * innerHeight);
    if (d < best) {
      best = d;
      i = j;
    }
  });
  S.remove(carry);
  carry = null;
  if (i < 0) penalty("น็อตไม่ลงรู ลองใหม่");
  else screwIn(i);
});
function setView(v) {
  full = v;
  ["#tray", "#cams", "#opts"].forEach((q) => ($(q).style.display = v ? "none" : ""));
  if (v) {
    G.tg.set(8, 0, 0);
    G.r = 78;
    G.th = 0;
    G.ph = 0.55;
  } else deskView();
  viewBtn.textContent = v ? "↩ กลับไปโต๊ะทำงาน" : "🔍 ดูเคสเต็ม ๆ / เก็บสาย";
}
viewBtn.onclick = () => setView(!full);
tip.onclick = () => {
  const ph = phase();
  if (ph == 1) {
    cable(step2 - N);
    step2++;
    beep(700);
    return;
  }
  if (ph != 2) return;
  if (!full) return setView(true);
  const k = step2 - N - 5,
    [x, y, z] = TIES[k],
    m = MT(0xf4f4f4, 0.1, 0.4),
    r = add3(new THREE.TorusGeometry(1.35, 0.22, 10, 32), m, x, y + 0.2, z, work);
  r.scale.y = 0.6;
  rb(0.35, 1.8, 0.35, m, x + 1.3, y + 1, z, work);
  CABLES.forEach((c, i) => cable(i, true));
  step2++;
  beep(900);
  if (step2 == N + 8) toast('เก็บสายสวยงามแล้ว กด "เปิดเครื่อง" ได้เลย');
};
function jobLoop() {
  requestAnimationFrame(jobLoop);
  if (!allIn()) {
    if (step2) {
      step2 = 0;
      work.clear();
      filled.fill(false);
      busy = false;
    }
    if (full) setView(false);
  }
  const ok = allIn() && !held && !powered && $("#spec").style.display == "none",
    ph = phase(),
    show = (e, v) => (e.style.display = v ? "block" : "none");
  show(screwBtn, ok && ph == 0);
  screwBtn.textContent = "🔩 หยิบน็อตไปใส่ (" + (N - step2) + " ตัว)";
  holes.visible = ok && ph == 0;
  holes.children.forEach((r, i) => (r.visible = !filled[i]));
  show(tip, ok && (ph == 1 || ph == 2));
  if (ph == 1 || ph == 2)
    tip.textContent = ph == 2 && !full ? "➡ ออกไปดูเคสเต็ม ๆ เพื่อเก็บสาย" : "🔌 " + jobs().t;
  show(viewBtn, allIn());
  winBtn.style.display = powered && $("#win").style.display == "none" ? "block" : "none";
}
const winBtn = document.createElement("button");
winBtn.textContent = "💿 ติดตั้ง Windows";
winBtn.style.cssText =
  "position:fixed;left:50%;top:60px;transform:translateX(-50%);z-index:8;background:#ffd45c;color:#111;font:600 16px inherit;padding:10px 20px;border:0;border-radius:6px;display:none";
document.body.append(winBtn);
const jobPower = $("#pwr").onclick;
$("#pwr").onclick = () => {
  if (!powered && allIn() && jobs()) return penalty("ยังประกอบไม่เสร็จ: " + jobs().t);
  jobPower();
  if (powered) monitor("BIOS / POST ผ่าน", "เสียบ USB ติดตั้ง แล้วกด ติดตั้ง Windows");
};
// จำลองการลง Windows
const win = document.createElement("div");
win.id = "win";
win.style.cssText =
  "position:fixed;inset:0;z-index:9;display:none;place-items:center;background:#061a33;color:#fff;text-align:center;padding:16px;overflow:auto";
document.body.append(win);
let os = "",
  user = "";
function page(title, body, btns, pc) {
  win.innerHTML = '<div style="width:min(620px,100%)"><h2>' + title + "</h2>" + body + "<div></div></div>";
  monitor(os || "Windows Setup", title, pc);
  btns.forEach(([t, f]) => {
    const b = document.createElement("button");
    b.textContent = t;
    b.style.cssText = "margin:6px;padding:10px 18px;font:inherit";
    b.onclick = f;
    win.firstChild.lastChild.append(b);
  });
}
const pickOS = () => {
  os = "";
  page(
    "เลือก Windows ที่จะติดตั้ง",
    "<p>ใช้ USB Installer ที่เตรียมไว้</p>",
    ["Windows 11 Home", "Windows 11 Pro", "Windows 10 Home", "Windows 10 Pro"].map((n) => [
      n,
      () => {
        os = n;
        boot();
      },
    ]),
  );
};
const boot = () =>
  page("Boot Menu (F11)", "<p>เลือกอุปกรณ์สำหรับบูต</p>", [
    ["SSD NVMe", () => toast("SSD ยังไม่มีระบบปฏิบัติการ ให้บูตจาก USB")],
    ["USB: " + "Installer", lang],
  ]);
const lang = () =>
  page(
    "ภาษาและแป้นพิมพ์",
    "<p>ภาษาติดตั้ง: English (United States)<br>รูปแบบเวลา: Thai (Thailand)<br>แป้นพิมพ์: US + ไทยเกษมณี</p>",
    [["ถัดไป → Install now", key]],
  );
const key = () =>
  page(
    "Product Key",
    '<p><input placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX" style="width:90%;padding:8px"></p>',
    [["ฉันไม่มีคีย์ (เปิดใช้ภายหลัง)", license]],
  );
const license = () =>
  page(
    "ข้อตกลงการใช้งาน",
    '<p><label><input type="checkbox" id="ok"> ยอมรับข้อตกลงสิทธิ์การใช้งาน</label></p>',
    [["ถัดไป", () => ($("#ok").checked ? disk() : toast("ต้องยอมรับข้อตกลงก่อน"))]],
  );
let drives = "";
const disk = () => {
  const t = parseInt(sel("ssd").n.match(/\d+/)[0]) * (sel("ssd").n.includes("TB") ? 1000 : 1);
  page(
    "แบ่งไดรฟ์ (Disk Partition)",
    "<p>SSD " +
      t +
      ' GB — เลื่อนเพื่อกำหนดขนาดไดรฟ์ C:</p><input id="cs" type="range" min="100" max="' +
      t +
      '" step="10" value="' +
      Math.round(t * 0.4) +
      '" style="width:90%"><p id="pv"></p>',
    [
      [
        "สร้างพาร์ติชันและติดตั้ง",
        () => {
          const c = +$("#cs").value;
          drives = "💾 Local Disk (C:) " + c + " GB" + (t > c ? "<br>💾 Data (D:) " + (t - c) + " GB" : "");
          copy();
        },
      ],
    ],
  );
  const u = () =>
    ($("#pv").textContent =
      "C: (Windows) " + $("#cs").value + " GB  |  D: (ข้อมูล) " + (t - $("#cs").value) + " GB");
  $("#cs").oninput = u;
  u();
};
function copy() {
  let n = 0;
  const run = () => {
    if (win.style.display == "none") return;
    n += 2;
    const s = ["คัดลอกไฟล์ Windows", "เตรียมไฟล์สำหรับติดตั้ง", "ติดตั้งฟีเจอร์", "ติดตั้งอัปเดต"][
      Math.min(3, (n / 25) | 0)
    ];
    page(
      "กำลังติดตั้ง " + os + " " + n + "%",
      "<p>" + s + '</p><progress max="100" value="' + n + '" style="width:100%"></progress>',
      [],
      n,
    );
    if (n < 100) setTimeout(run, 180);
    else {
      page("กำลังรีสตาร์ต…", "<p>ถอด USB ออกได้</p>", [], 100);
      setTimeout(setup, 2500);
    }
  };
  run();
}
const setup = () =>
  page(
    "ตั้งค่าเครื่องครั้งแรก",
    '<p>ประเทศ: ไทย<br>ชื่อผู้ใช้ <input id="un" value="student" style="padding:6px"></p>',
    [
      [
        "ถัดไป",
        () => {
          user = $("#un").value.replace(/[<>&]/g, "") || "student";
          page("กำลังเตรียมเดสก์ท็อป…", "<p>สวัสดี " + user + "</p>", []);
          setTimeout(() => desktop(false), 2500);
        },
      ],
    ],
  );
/* เดสก์ท็อปที่ใช้งานได้ */
const OSC = { lang: 0, wall: 0, vol: 70, bright: 100, upd: false, app: "" };
const WALLS = [
  "linear-gradient(135deg,#1464b4,#6a3fb5)",
  "linear-gradient(160deg,#ff9a6b,#7a3f78)",
  "linear-gradient(160deg,#0f5d4a,#7fd8a6)",
  "radial-gradient(circle at 70% 30%,#fff6cf 0 6%,#2b1d5e 7%,#070b2a)",
];
function desktop(drv) {
  if (drv) OSC.drv = true;
  const L = OSC.lang,
    t = (th, en) => (L ? en : th),
    A = OSC.app;
  const B = (id, label) =>
    '<button data-a="' + id + '" style="font:inherit;margin:3px;padding:6px 10px">' + label + "</button>";
  const slider = (id, label, min) =>
    "<p>" +
    label +
    ' <span id="' +
    id +
    'v">' +
    OSC[id] +
    '</span>%<br><input data-s="' +
    id +
    '" type="range" min="' +
    min +
    '" max="100" value="' +
    OSC[id] +
    '" style="width:90%"></p>';
  const apps = {
    set:
      "<h3>⚙ " +
      t("การตั้งค่า", "Settings") +
      "</h3>" +
      slider("vol", "🔊 " + t("ระดับเสียง", "Volume"), 0) +
      slider("bright", "☀ " + t("ความสว่าง", "Brightness"), 30) +
      "<p>🌐 " +
      t("ภาษา", "Language") +
      "<br>" +
      B("th", "ไทย") +
      B("en", "English") +
      "</p><p>🖼 " +
      t("ภาพพื้นหลัง", "Wallpaper") +
      "<br>" +
      WALLS.map(
        (w, i) =>
          '<button data-a="w' +
          i +
          '" style="width:56px;height:34px;margin:3px;background:' +
          w +
          ";border:2px solid " +
          (i == OSC.wall ? "#ffd45c" : "#555") +
          '"></button>',
      ).join("") +
      "</p>",
    up:
      "<h3>🔄 " +
      os.replace(/ (Home|Pro)/, "") +
      ' Update</h3><p id="us">' +
      (OSC.upd
        ? t("✅ เครื่องเป็นรุ่นล่าสุดแล้ว", "✅ You’re up to date")
        : t("ยังไม่ได้ตรวจหาอัปเดต", "Not checked yet")) +
      '</p><progress id="ub" max="100" value="' +
      (OSC.upd ? 100 : 0) +
      '" style="width:90%"></progress><p>' +
      B("chk", t("ตรวจหาการอัปเดต", "Check for updates")) +
      "</p>",
    pc:
      "<h3>🖥 " +
      t("พีซีเครื่องนี้", "This PC") +
      "</h3><p>" +
      drives +
      "</p><p>" +
      sel("cpu").n +
      " · " +
      sel("ram").n +
      " · " +
      sel("gpu").n +
      "</p><p>" +
      (OSC.drv
        ? t("✅ ติดตั้งไดรเวอร์แล้ว", "✅ Drivers installed")
        : B("drv", t("ติดตั้งไดรเวอร์", "Install drivers"))) +
      "</p>",
  };
  win.innerHTML =
    '<div style="width:min(760px,100%);height:min(540px,88vh);display:flex;flex-direction:column;text-align:left;border:6px solid #111;border-radius:10px;overflow:hidden;background:' +
    WALLS[OSC.wall] +
    ";filter:brightness(" +
    OSC.bright +
    '%)"><div style="flex:1;overflow:auto;display:flex;gap:10px;padding:12px"><div>' +
    B("pc", "🖥 " + t("พีซีเครื่องนี้", "This PC")) +
    "<br>" +
    B("set", "⚙ " + t("การตั้งค่า", "Settings")) +
    "<br>" +
    B("up", "🔄 " + t("อัปเดต", "Update")) +
    "</div>" +
    (A
      ? '<div style="flex:1;background:#14191ef2;border-radius:8px;padding:12px;overflow:auto">' +
        B("close", "✕ " + t("ปิดหน้าต่าง", "Close")) +
        apps[A] +
        "</div>"
      : "") +
    '</div><div style="display:flex;align-items:center;gap:8px;background:#111d;padding:6px;' +
    (os.includes("11") ? "justify-content:center" : "") +
    '">' +
    B("set", "⊞ " + t("เริ่ม", "Start")) +
    "<span>" +
    user +
    " · " +
    (L ? "ENG" : "ไทย") +
    " · 🔊" +
    OSC.vol +
    "%</span>" +
    B("off", "⏏ " + t("กลับไปดูเครื่อง", "Back to PC")) +
    "</div></div>";
  win.querySelectorAll("[data-a]").forEach(
    (b) =>
      (b.onclick = () => {
        const a = b.dataset.a;
        beep(880);
        if (["set", "up", "pc"].includes(a)) OSC.app = a;
        else if (a == "close") OSC.app = "";
        else if (a == "th" || a == "en") OSC.lang = +(a == "en");
        else if (a[0] == "w") OSC.wall = +a[1];
        else if (a == "drv") OSC.drv = true;
        else if (a == "off") {
          win.style.display = "none";
          return monitor(os, (OSC.lang ? "Welcome " : "ยินดีต้อนรับ ") + user);
        } else if (a == "chk") {
          let n = 0;
          const run = () => {
            const bar = $("#ub");
            if (!bar || win.style.display == "none") return;
            n += 5;
            bar.value = n;
            $("#us").textContent =
              (n < 40
                ? t("กำลังตรวจหา", "Checking")
                : n < 75
                  ? t("กำลังดาวน์โหลด", "Downloading")
                  : t("กำลังติดตั้ง", "Installing")) +
              " " +
              n +
              "%";
            if (n < 100) return setTimeout(run, 200);
            OSC.upd = true;
            desktop();
          };
          return run();
        }
        desktop();
      }),
  );
  win.querySelectorAll("[data-s]").forEach((s) => {
    s.oninput = () => {
      const id = s.dataset.s;
      OSC[id] = +s.value;
      $("#" + id + "v").textContent = s.value;
      if (id == "vol") window.vol = s.value / 70;
      else win.firstChild.style.filter = "brightness(" + s.value + "%)";
    };
    s.onchange = () => {
      beep(660);
      desktop();
    };
  });
  monitor(os, t("พร้อมใช้งาน", "Ready"));
}
winBtn.onclick = () => {
  win.style.display = "grid";
  $("#boot").style.display = "none";
  pickOS();
};
monitor("PC BUILDER", "ประกอบ → ขันน็อต → เก็บสาย → ลง Windows");
jobLoop();

/* ===== ส่วนเสริม 6: หน้าเริ่มเกม กติกา เต็มจอ และพับเมนู ===== */
function fullScreen() {
  if (document.fullscreenElement) return document.exitFullscreen();
  const r = document.documentElement.requestFullscreen;
  if (!r) return toast("อุปกรณ์นี้ไม่รองรับเต็มจอ");
  r.call(document.documentElement).catch(() => toast("เต็มจอไม่ได้ในหน้านี้ ให้เปิดไฟล์ในเบราว์เซอร์โดยตรง"));
}
const start = document.createElement("div");
start.id = "start";
start.style.cssText =
  "position:fixed;inset:0;z-index:20;display:grid;place-items:center;background:radial-gradient(#2a3b6b,#0b0d1c);padding:16px;overflow:auto";
start.innerHTML =
  '<div style="max-width:560px;line-height:1.7;text-align:center"><h1 style="color:#ffd45c;margin:0">PC Builder Simulator</h1><p>เกมจำลองการประกอบคอมพิวเตอร์ 3 มิติ</p><ol style="text-align:left"><li>เลือกสเปกให้เข้ากันได้ (ซ็อกเก็ต, ชนิด RAM, กำลังไฟ, ขนาดเคส)</li><li>หยิบอุปกรณ์จากชั้นวางไปใส่ตามลำดับ: CPU → ซิลิโคน → คูลเลอร์</li><li>หยิบน็อตจากกล่องไปใส่รูให้ครบ แล้วหยิบหัวปลั๊กไปเสียบในพอร์ต</li><li>ออกไปดูเคสเต็ม ๆ แล้วรัดเก็บสาย</li><li>เปิดเครื่อง และติดตั้ง Windows</li></ol><p>โหมดท้าทาย: เวลา 3 นาที ผิดครั้งละ -10 คะแนน</p><button id="play" style="font:600 20px inherit;padding:12px 40px;background:#ffd45c;color:#111;border:0;border-radius:8px">▶ เริ่มเกม</button> <button id="big">⛶ เต็มจอ</button></div>';
document.body.append(start);
$("#play").onclick = () => (start.style.display = "none");
$("#big").onclick = fullScreen;
const fsBtn = btn("left:190px;top:8px;padding:4px 12px", "⛶ เต็มจอ");
fsBtn.onclick = fullScreen;
fsBtn.style.left = "300px";
const menuBtn = btn("left:420px;top:8px;padding:4px 12px", "☰ ซ่อนเมนู");
let shut = false;
menuBtn.onclick = () => {
  shut = !shut;
  ["#tray", "#cams", "#opts"].forEach((q) => ($(q).style.visibility = shut ? "hidden" : ""));
  menuBtn.textContent = shut ? "☰ แสดงเมนู" : "☰ ซ่อนเมนู";
};
const css = document.createElement("style");
css.textContent = "@media(max-width:700px){.fsm{top:auto!important}}";
document.head.append(css);

/* ===== ส่วนเสริม 7: ท้องฟ้า พระอาทิตย์ พระจันทร์ ดาว เมฆ และบรรยากาศเทศกาล ===== */
[...S.children].forEach((o) => {
  if (!o.isMesh) return;
  if (o.position.z < -50) return S.remove(o);
  o.geometry.computeBoundingBox();
  const b = o.geometry.boundingBox;
  if (b.max.x - b.min.x > 100) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(124, 3, 80), o.material);
    d.position.set(8, -3.15, -2);
    d.receiveShadow = true;
    S.remove(o);
    S.add(d);
  }
});
lights.visible = false;
const sc = document.createElement("canvas"),
  g2 = sc.getContext("2d");
let skyTex,
  SW = 0,
  SH = 0;
const rnd = (i) => {
  const v = Math.sin(i * 91.7) * 43758.5;
  return v - Math.floor(v);
};
function glow2(x, y, r, col) {
  const g = g2.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, "transparent");
  g2.fillStyle = g;
  g2.fillRect(x - r, y - r, r * 2, r * 2);
}
function dot(x, y, r, col) {
  g2.fillStyle = col;
  g2.beginPath();
  g2.arc(x, y, r, 0, 7);
  g2.fill();
}
function cloud(x, y, s, col) {
  g2.fillStyle = col;
  g2.beginPath();
  [
    [0, 0, 34],
    [38, -16, 42],
    [84, -4, 34],
    [46, 12, 40],
    [118, 8, 22],
    [-32, 10, 22],
  ].forEach(([a, b, r]) => {
    g2.moveTo(x + a * s + r * s, y + b * s);
    g2.arc(x + a * s, y + b * s, r * s, 0, 7);
  });
  g2.fill();
}
const GREET = {
  ny: "✨ สวัสดีปีใหม่ ✨",
  sk: "💦 สุขสันต์วันสงกรานต์ 💦",
  lk: "🏮 สุขสันต์วันลอยกระทง 🏮",
  hw: "🎃 Happy Halloween 🎃",
  xm: "🎄 Merry Christmas 🎄",
  no: "มาประกอบคอมกันเถอะ!",
};
function paint(ms) {
  const w = 1024,
    h = Math.round((1024 * innerHeight) / innerWidth),
    t = ms / 1000,
    k = $("#fest").value,
    time = +$("#time").value,
    night = time == 2;
  if (w != SW || h != SH) {
    SW = sc.width = w;
    SH = sc.height = h;
    skyTex && skyTex.dispose();
    skyTex = new THREE.CanvasTexture(sc);
    skyTex.encoding = THREE.sRGBEncoding;
    S.background = skyTex;
  }
  C.setViewOffset(innerWidth, innerHeight, 0, -innerHeight * 0.09, innerWidth, innerHeight);
  const col = [
      ["#6fa8dc", "#ffd9b0", "#ffb08a"],
      ["#2f7fd6", "#8fd0ff", "#e4f6ff"],
      ["#070b2a", "#2b1d5e", k == "hw" ? "#b4531f" : "#7a3f78"],
    ][time],
    bg = g2.createLinearGradient(0, 0, 0, h);
  col.forEach((c, i) => bg.addColorStop(i * 0.5, c));
  g2.fillStyle = bg;
  g2.fillRect(0, 0, w, h);
  if (night)
    for (let i = 0; i < 220; i++) {
      g2.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i));
      dot(rnd(i) * w, rnd(i + 300) * h * 0.65, rnd(i + 600) * 1.6 + 0.4, "#fff");
    }
  g2.globalAlpha = 1;
  const cc = night ? "#8f86c044" : time ? "#ffffffee" : "#fff1e6dd";
  for (let i = 0; i < 7; i++)
    cloud(
      ((rnd(i + 9) * 1300 + t * (8 + i * 2)) % 1300) - 160,
      h * (0.08 + rnd(i + 20) * 0.34),
      0.5 + rnd(i + 40) * 0.8,
      cc,
    );
  const x = w * 0.76,
    y = h * (time == 1 ? 0.11 : 0.2);
  if (night || k == "hw") {
    const m = k == "hw" ? "#ffb347" : "#fff6cf",
      r = k == "lk" ? 54 : 40;
    glow2(x, y, r * 3.2, m + "88");
    dot(x, y, r, m);
    [
      [-12, -8, 9],
      [14, 6, 12],
      [-4, 18, 6],
    ].forEach(([a, b, c]) => dot(x + a, y + b, c, "#00000018"));
  } else {
    const R2 = 56,
      Y2 = Math.max(y, h * 0.17);
    glow2(x, Y2, k == "sk" ? 200 : 160, "#fff3a0cc");
    for (let i = 0; i < 10; i++) {
      const q = i * 0.628 + t * 0.25,
        d = R2 + 24 + Math.sin(t * 3 + i) * 4;
      dot(x + Math.cos(q) * d, Y2 + Math.sin(q) * d, 11, "#ffb52e");
      dot(x + Math.cos(q) * (d + 19), Y2 + Math.sin(q) * (d + 19), 5, "#ffd45c");
    }
    dot(x, Y2, R2, "#ffcf33");
    dot(x - 5, Y2 - 6, R2 - 12, "#ffe066");
    dot(x - 32, Y2 + 14, 10, "#ff8a6599");
    dot(x + 32, Y2 + 14, 10, "#ff8a6599");
    g2.strokeStyle = g2.fillStyle = "#6b3d12";
    g2.lineWidth = 5;
    g2.lineCap = "round";
    if (k == "sk") {
      g2.fillRect(x - 33, Y2 - 17, 27, 17);
      g2.fillRect(x + 6, Y2 - 17, 27, 17);
      g2.fillRect(x - 8, Y2 - 15, 16, 4);
    } else
      for (const e of [-19, 19]) {
        g2.beginPath();
        g2.arc(x + e, Y2 - 6, 10, Math.PI * 1.1, Math.PI * 1.9);
        g2.stroke();
      }
    g2.beginPath();
    g2.arc(x, Y2 + 8, 22, 0.15 * Math.PI, 0.85 * Math.PI);
    g2.stroke();
  }
  if (k == "ny" || powered)
    for (let i = 0; i < 5; i++) {
      const p = (t * 0.45 + i * 0.21) % 1,
        n = Math.floor(t * 0.45 + i * 0.21),
        fx = w * (0.15 + rnd(n * 7 + i) * 0.7),
        fy = h * (0.08 + rnd(n * 3 + i) * 0.25);
      g2.globalAlpha = 1 - p;
      for (let j = 0; j < 28; j++) {
        const a = j * 0.2244,
          d = p * (j % 2 ? 95 : 60);
        dot(
          fx + Math.cos(a) * d,
          fy + Math.sin(a) * d + p * p * 30,
          2.8,
          ["#ffd45c", "#ff5d8f", "#5ce1ff", "#9dff8a", "#fff"][i],
        );
      }
      g2.globalAlpha = 1;
    }
  if (k == "lk")
    for (let i = 0; i < 16; i++) {
      const lx = rnd(i) * w + Math.sin(t + i) * 12,
        ly = h * 0.6 - ((t * (9 + rnd(i + 5) * 12) + rnd(i + 9) * 500) % (h * 0.62));
      glow2(lx, ly, 26, "#ffb347aa");
      g2.fillStyle = "#ffd27a";
      g2.fillRect(lx - 6, ly - 9, 12, 17);
    }
  if (k == "sk")
    for (let i = 0; i < 70; i++) {
      const p = (t * 0.5 + rnd(i)) % 1;
      dot(rnd(i + 50) * w, p * h * 0.6, 2 + rnd(i + 80) * 3, "#bfeeffbb");
    }
  if (k == "xm")
    for (let i = 0; i < 120; i++)
      dot(
        (rnd(i) * w + Math.sin(t + i) * 18 + w) % w,
        (t * (18 + rnd(i + 2) * 25) + rnd(i + 4) * h) % h,
        1 + rnd(i + 8) * 2.4,
        "#fff",
      );
  if (k == "hw") {
    g2.strokeStyle = "#150a22";
    g2.lineWidth = 4;
    for (let i = 0; i < 9; i++) {
      const bx0 = (rnd(i) * w + t * (30 + i * 6)) % w,
        by = h * (0.08 + rnd(i + 3) * 0.3) + Math.sin(t * 3 + i) * 10,
        f = Math.sin(t * 9 + i) * 7;
      g2.beginPath();
      g2.moveTo(bx0 - 18, by - f);
      g2.quadraticCurveTo(bx0 - 9, by - 10, bx0, by);
      g2.quadraticCurveTo(bx0 + 9, by - 10, bx0 + 18, by - f);
      g2.stroke();
    }
  }
  g2.font = "700 38px Prompt,sans-serif";
  g2.textAlign = "center";
  g2.shadowColor = "#000a";
  g2.shadowBlur = 10;
  g2.fillStyle = "#ffe9a0";
  g2.fillText(GREET[k], w * 0.5, h * 0.14);
  g2.shadowBlur = 0;
  skyTex.needsUpdate = true;
}
let lastSky = -99;
(function skyLoop(ms = 0) {
  requestAnimationFrame(skyLoop);
  if (ms - lastSky > 60) {
    lastSky = ms;
    paint(ms);
  }
})();
$("#time").onchange = () => {
  S.background = new THREE.Color();
  sky();
  S.background = skyTex;
};
$("#time").value = 2;
$("#time").onchange();
mood();
function skyCam() {
  G.ph = 1.12;
  G.tg.y = 10;
  Object.assign(V, { ph: 1.12 });
  V.tg.y = 10;
}
skyCam();
["#go", "#cams"].forEach((q) =>
  $(q).addEventListener("click", (e) => {
    if (q == "#go" || e.target === $("#cams").firstChild) skyCam();
  }),
);
/* ป้ายบอกตำแหน่งน็อต */
const WHERE = [
  "Motherboard 1",
  "Motherboard 2",
  "Motherboard 3",
  "Motherboard 4",
  "Motherboard 5",
  "Motherboard 6",
  "GPU Bracket",
  "PSU 1",
  "PSU 2",
  "M.2 SSD",
  "CPU Cooler 1",
  "CPU Cooler 2",
];
const holeTags = WHERE.map((n) => {
  const t = document.createElement("div");
  t.textContent = n;
  t.style.cssText =
    "position:fixed;transform:translate(-50%,-140%);pointer-events:none;background:#000d;border:1px solid #ffd45c;border-radius:4px;padding:1px 6px;font-size:11px;white-space:nowrap;display:none";
  if (n == "M.2 SSD") t.style.transform = "translate(-50%,60%)";
  document.body.insertBefore(t, $("#spec"));
  return t;
});
let mx = 0,
  my = 0;
addEventListener("pointermove", (e) => {
  mx = e.clientX;
  my = e.clientY;
});
(function tagLoop() {
  requestAnimationFrame(tagLoop);
  const at = SCREWS.map((p) => {
    const v = V3(p).project(C);
    return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight];
  });
  let near = -1,
    best = 45;
  if (carry)
    at.forEach(([x, y], i) => {
      const d = Math.hypot(mx - x, my - y);
      if (!filled[i] && d < best) {
        best = d;
        near = i;
      }
    });
  holeTags.forEach((t, i) => {
    t.style.display = holes.visible && !filled[i] && (near < 0 || near == i) ? "block" : "none";
    t.style.left = at[i][0] + "px";
    t.style.top = at[i][1] + "px";
    t.style.background = near == i ? "#8a6a00" : "#000d";
    holes.children[i].scale.setScalar(near == i ? 1.7 : 1);
  });
})();

/* ===== ส่วนเสริม 8 ===== */
// ฮาร์ดแวร์หลายรุ่น
const ADD = {
  board: [
    "Z690 (LGA1700, DDR4)|LGA1700|DDR4|b8ffb8",
    "H610 (LGA1700, DDR4)|LGA1700|DDR4|d0d0d0",
    "B650 (AM5, DDR5)|AM5|DDR5|ffd27a",
    "X870E (AM5, DDR5)|AM5|DDR5|c9a0ff",
  ].map((t) => {
    const [n, sk, d, c] = t.split("|");
    return { n, sk, d, c: parseInt(c, 16) };
  }),
  cpu: [
    { n: "Core i7-14700K", sk: "LGA1700" },
    { n: "Core i3-14100", sk: "LGA1700" },
    { n: "Ryzen 5 7600X", sk: "AM5" },
    { n: "Ryzen 9 9950X", sk: "AM5" },
  ],
  ram: [
    { n: "DDR5-6400 CL32 32GB", d: "DDR5", gb: 32, base: 4800, spd: 6400, cl: 32, v: 1.4 },
    { n: "DDR4-3600 CL18 8GB", d: "DDR4", gb: 8, base: 2400, spd: 3600, cl: 18, v: 1.35 },
  ],
  ssd: [{ n: "NVMe 4TB" }, { n: "NVMe 500GB" }],
  gpu: [
    { n: "RX 7800 XT", len: 0.9, psu: 700 },
    { n: "RTX 4070 Ti SUPER", len: 0.95, psu: 700 },
    { n: "RTX 4080 SUPER", len: 1, psu: 750 },
  ],
  psu: [
    { n: "750W", w: 750 },
    { n: "1000W", w: 1000 },
  ],
};
Object.keys(OPT).forEach((k, i) =>
  (ADD[k] || []).forEach((o) => {
    const s = list.querySelectorAll("select")[i];
    s.add(new Option(o.n, OPT[k][1].push(o) - 1));
  }),
);
// รายการอุปกรณ์: ลากไปใส่เท่านั้น พร้อมสถานะ
const ui8 = ui;
ui = () => {
  ui8();
  tray.querySelectorAll(".it").forEach((row) => {
    const p = P.find((p) => p.n == row.querySelector("b").textContent),
      b = row.querySelector("button");
    if (!p || !b) return;
    const s = document.createElement("span");
    s.textContent = p.on ? "✓ ติดตั้งแล้ว" : "✋ ลากไปใส่";
    s.style.cssText = "font-size:12px;white-space:nowrap;color:" + (p.on ? "#5ee6a8" : "#ffd45c");
    b.before(s);
    if (p.on) {
      b.textContent = "ถอด";
      b.style.fontSize = "11px";
    } else b.remove();
  });
};
ui();
// มินิเกมซิลิโคน: 1) บีบจากหลอด 2) เกลี่ยด้วยไม้ปาด
let pasteState = "";
const tog8 = tog;
tog = (p) => {
  if (p.id != "paste" || p.on || !part("cpu").on) return tog8(p);
  if ($("#pst")) return;
  const d = document.createElement("div");
  d.id = "pst";
  d.style.cssText =
    "position:fixed;inset:0;z-index:12;background:#000d;display:grid;place-items:center;text-align:center;overflow:auto";
  d.innerHTML =
    '<div><h3 id="ph"></h3><canvas width="300" height="300" style="position:static;display:block;margin:auto;width:min(300px,80vw);height:min(300px,80vw);touch-action:none;cursor:none"></canvas><p id="pct"></p><button id="pok" style="padding:8px 24px;font:inherit"></button></div>';
  document.body.append(d);
  const c = d.querySelector("canvas"),
    g = c.getContext("2d"),
    n = 24,
    T = new Float32Array(n * n),
    cell = 260 / n;
  let step = 1,
    vol = 0,
    down = false,
    x = 150,
    y = 150,
    timer;
  const cover = () => Math.round((T.filter((v) => v > 0.25).length / T.length) * 100);
  function draw() {
    g.clearRect(0, 0, 300, 300);
    g.fillStyle = "#1f7a4d";
    g.fillRect(0, 0, 300, 300);
    const m = g.createLinearGradient(20, 20, 280, 280);
    m.addColorStop(0, "#e3e7ee");
    m.addColorStop(0.5, "#aab1bd");
    m.addColorStop(1, "#d5dae3");
    g.fillStyle = m;
    g.fillRect(20, 20, 260, 260);
    g.fillStyle = "#555b66";
    g.font = "600 26px Prompt,sans-serif";
    g.textAlign = "center";
    g.fillText("CPU", 150, 60);
    g.filter = "blur(3px)";
    T.forEach((v, i) => {
      if (v < 0.05) return;
      g.fillStyle = "rgba(105,110,120," + Math.min(0.95, 0.25 + v * 0.5) + ")";
      g.beginPath();
      g.arc(
        20 + ((i % n) + 0.5) * cell,
        20 + (((i / n) | 0) + 0.5) * cell,
        cell * (step == 1 ? 0.6 + Math.min(v, 6) * 0.12 : 0.85),
        0,
        7,
      );
      g.fill();
    });
    g.filter = "none";
    g.save();
    g.translate(x, y);
    if (step == 1) {
      g.rotate(0.6);
      const s = down ? 0.86 : 1;
      g.fillStyle = "#5b616c";
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-5, -22);
      g.lineTo(5, -22);
      g.fill();
      g.fillStyle = "#f4f6fa";
      g.fillRect(-15 * s, -112, 30 * s, 90);
      g.fillStyle = "#2f86d6";
      g.fillRect(-15 * s, -85, 30 * s, 30);
      g.fillStyle = "#333";
      g.fillRect(-19, -126, 38, 14);
    } else {
      g.rotate(-0.5);
      g.fillStyle = "#ffd45c";
      g.fillRect(-32, -6, 64, 14);
      g.fillStyle = "#c98f2a";
      g.fillRect(-7, -92, 14, 86);
    }
    g.restore();
    $("#pct").textContent =
      step == 1
        ? "ปริมาณ " + Math.round(vol) + "% (พอดี 70–120%)"
        : "เกลี่ยแล้ว " + cover() + "% (ต้องได้ 80% ขึ้นไป)";
  }
  function squeeze() {
    const cx = Math.floor((x - 20) / cell),
      cy = Math.floor((y - 20) / cell);
    if (cx < 0 || cy < 0 || cx >= n || cy >= n) return;
    vol = Math.min(160, vol + 2);
    T[cy * n + cx] += 11.5;
    const q = [cy * n + cx];
    // กองซิลิโคนแผ่ออกเล็กน้อยเมื่อสูงเกินไป
    while (q.length && q.length < 300) {
      const i = q.shift();
      if (T[i] <= 6) continue;
      const e = (T[i] - 6) / 4;
      T[i] = 6;
      for (const j of [i - 1, i + 1, i - n, i + n])
        if (j >= 0 && j < n * n) {
          T[j] += e;
          q.push(j);
        }
    }
    beep(180 + vol * 2);
    draw();
  }
  function spread() {
    const a = (x - 20) / cell,
      b = (y - 20) / cell,
      ids = [];
    for (let i = 0; i < n * n; i++)
      if (Math.hypot((i % n) + 0.5 - a, ((i / n) | 0) + 0.5 - b) < 3.4) ids.push(i);
    if (!ids.length) return;
    const avg = ids.reduce((s, i) => s + T[i], 0) / ids.length;
    ids.forEach((i) => (T[i] += (avg - T[i]) * 0.7));
  }
  const pos = (e) => {
      const r = c.getBoundingClientRect();
      x = ((e.clientX - r.left) * 300) / r.width;
      y = ((e.clientY - r.top) * 300) / r.height;
    },
    stop = () => {
      down = false;
      clearInterval(timer);
      draw();
    };
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    down = true;
    pos(e);
    if (step == 1) {
      squeeze();
      timer = setInterval(squeeze, 90);
    } else spread();
    draw();
  };
  c.onpointermove = (e) => {
    pos(e);
    if (down && step == 2) spread();
    draw();
  };
  c.onpointerup = c.onpointercancel = stop;
  function phase2() {
    $("#ph").textContent =
      step == 1
        ? "ขั้นที่ 1: กดค้างเพื่อบีบซิลิโคนจากหลอดลงกลาง CPU"
        : "ขั้นที่ 2: ลากไม้ปาดเกลี่ยให้ทั่วหน้า CPU";
    $("#pok").textContent = step == 1 ? "ไปเกลี่ย ▶" : "ติดคูลเลอร์ต่อ";
    draw();
  }
  $("#pok").onclick = () => {
    stop();
    if (step == 1) {
      if (!vol) return toast("บีบซิลิโคนก่อน");
      step = 2;
      return phase2();
    }
    pasteState =
      vol < 70
        ? "ซิลิโคนน้อยเกินไป CPU ร้อนเกิน"
        : vol > 120
          ? "ซิลิโคนมากเกินไป ล้นเข้าซ็อกเก็ต"
          : cover() < 80
            ? "เกลี่ยซิลิโคนไม่ทั่ว CPU ร้อนเกิน"
            : "";
    d.remove();
    tog8(p);
    toast(hard() ? "ทาซิลิโคนแล้ว" : pasteState || "ทาซิลิโคนได้พอดี");
  };
  phase2();
};
// น็อต: กดค้างขันให้พอดีแรง
const screw8 = screwIn;
screwIn = (i) => {
  busy = true;
  const d = document.createElement("div");
  d.id = "tq";
  d.style.cssText =
    "position:fixed;left:50%;top:45%;transform:translate(-50%,-50%);z-index:12;background:#111e;border:2px solid #ffd45c;border-radius:10px;padding:14px;text-align:center;width:280px";
  d.innerHTML =
    "<b>🪛 " +
    WHERE[i] +
    '</b><div style="height:18px;margin:10px 0;background:linear-gradient(90deg,#444 65%,#2fae6b 65% 90%,#d33 90%)"><div id="nd" style="width:4px;height:100%;background:#fff"></div></div><button id="hold" style="padding:12px 20px;font:inherit;touch-action:none">กดค้างเพื่อขัน ปล่อยในช่องสีเขียว</button>';
  document.body.append(d);
  let v = 0,
    t;
  const h = $("#hold");
  h.onpointerdown = (e) => {
    h.setPointerCapture(e.pointerId);
    t = setInterval(() => {
      v = Math.min(100, v + 2);
      $("#nd").style.marginLeft = v * 0.98 + "%";
      if (v % 10 == 0) beep(250 + v * 6);
    }, 40);
  };
  h.onpointerup = h.onpointercancel = () => {
    clearInterval(t);
    if (v > 90) {
      v = 0;
      $("#nd").style.marginLeft = 0;
      penalty("แน่นเกินไป เกลียวอาจเสีย คลายแล้วขันใหม่");
    } else if (v >= 65) {
      d.remove();
      screw8(i);
    } else toast("ยังหลวม กดค้างต่อ");
  };
};
// สายเคเบิลถักหลายเส้นพร้อมหวีจัดสาย
cable = (i, tidy) => {
  const o = work.getObjectByName("c" + i);
  if (o) work.remove(o);
  const g = new THREE.Group();
  g.name = "c" + i;
  work.add(g);
  const curve = new THREE.CatmullRomCurve3(CABLES[i][tidy ? 3 : 2].map(V3), false, "centripetal"),
    a = MT(CABLES[i][1], 0.1, 0.6),
    b = MT(0x111114, 0.1, 0.6);
  for (let j = 0; j < 6; j++) {
    const off = V3([((j % 3) - 1) * 0.36, (j > 2) * 0.34, ((j % 3) - 1) * 0.16]),
      c = new THREE.CatmullRomCurve3(
        curve
          .getPoints(30)
          .map((v, k) => v.add(off.clone().multiplyScalar(tidy ? 1 : 1 + Math.sin(k * 0.5 + j * 2) * 0.9))),
      );
    add3(new THREE.TubeGeometry(c, 90, 0.14, 8), j % 2 ? b : a, 0, 0, 0, g);
  }
  if (tidy)
    for (const u of [0.2, 0.4, 0.6, 0.8]) {
      const q = curve.getPointAt(u);
      rb(1.25, 0.75, 0.3, dk, q.x, q.y + 0.17, q.z, g).lookAt(q.clone().add(curve.getTangentAt(u)));
    }
  rb(2, 1.1, 1.3, blk, ...CABLES[i][2][2], g);
};
// ทำผิดหรือประกอบไม่ครบ = เปิดไม่ติด
const power8 = $("#pwr").onclick;
$("#pwr").onclick = () => {
  if (powered) return power8();
  const bad = P.filter((p) => !p.on).map((p) => "ยังไม่ได้ติดตั้ง " + p.n);
  if (!bad.length) {
    if (jobs()) bad.push("งานยังไม่เสร็จ: " + jobs().t);
    if (pasteState) bad.push(pasteState + " (ถอดคูลเลอร์และซิลิโคนแล้วทาใหม่)");
  }
  if (!bad.length) return power8();
  penalty("เปิดเครื่องไม่ติด");
  monitor("NO SIGNAL", "เปิดเครื่องไม่ติด");
  const d = document.createElement("div");
  d.style.cssText =
    "position:fixed;inset:0;z-index:12;background:#000e;color:#ff7b72;display:grid;place-items:center;text-align:center;padding:20px";
  d.innerHTML =
    "<div><h2>⚠ เปิดเครื่องไม่ติด</h2><p>" +
    bad.join("<br>") +
    '</p><button style="padding:10px 24px;font:inherit">กลับไปแก้ไข</button></div>';
  d.querySelector("button").onclick = () => d.remove();
  document.body.append(d);
};
// เทศกาลละเอียดขึ้น: ธงราว ของตกแต่งรอบโต๊ะ
const deco8 = decorate;
decorate = () => {
  deco8();
  const k = $("#fest").value;
  if (k == "no") return;
  const c = F[k][0],
    M = (i) => MT(c[i % 3], 0.2, 0.5),
    put = (g, m, x, y, z) => add3(g, m, x, y, z, deco),
    ball = (r, m, x, y, z) => put(new THREE.SphereGeometry(r, 20, 14), m, x, y, z);
  for (let i = 0; i < 44; i++) {
    const x = -42 + i * 2.1,
      y = 33 - Math.sin((i / 43) * Math.PI * 3) ** 2 * 3;
    put(new THREE.ConeGeometry(1, 2.2, 3), M(i), x, y, -38).rotation.x = Math.PI;
  }
  [-43, 54].forEach((x) =>
    [-20, -2, 16].forEach((z, n) => {
      if (k == "hw") {
        ball(2.6 - n * 0.4, M(0), x, 0.6, z).scale.y = 0.75;
        put(new THREE.CylinderGeometry(0.3, 0.5, 1.2), M(2), x, 2.8, z);
      } else if (k == "sk") {
        put(new THREE.CylinderGeometry(2.8, 1.8, 2.4, 28), MT(0xd9d9e3, 0.9, 0.25), x, -0.3, z);
        for (let i = 0; i < 9; i++)
          ball(0.6, M(i), x + Math.cos(i * 0.7) * 1.8, 1.1, z + Math.sin(i * 0.7) * 1.8);
      } else if (k == "lk") {
        put(new THREE.CylinderGeometry(3, 2.6, 1.2, 24), MT(0x2f8f4e, 0, 0.7), x, -1, z);
        for (let i = 0; i < 14; i++)
          put(
            new THREE.ConeGeometry(0.6, 2, 8),
            M(i),
            x + Math.cos(i * 0.45) * 2.4,
            0.4,
            z + Math.sin(i * 0.45) * 2.4,
          );
        put(new THREE.CylinderGeometry(0.25, 0.25, 3), M(2), x, 1, z);
        ball(0.45, MT(0xffaa33, 0, 1, { emissive: 0xff8800 }), x, 2.9, z);
      } else {
        const s = 4 - n * 0.6;
        put(new THREE.BoxGeometry(s, s, s), M(n), x, -1.5 + s / 2, z);
        put(new THREE.BoxGeometry(s + 0.1, s + 0.1, 0.6), M(n + 1), x, -1.5 + s / 2, z);
        for (const d of [-0.6, 0.6])
          put(new THREE.TorusGeometry(0.6, 0.2, 8, 20), M(n + 1), x + d, -1.3 + s, z);
      }
    }),
  );
};
decorate();
// ฉากไม่ลอย: ขาโต๊ะ และทิวทัศน์มีพื้นดิน
for (const x of [-50, 66]) for (const z of [-38, 34]) rb(4, 34, 4, MT(0x4a3426, 0, 0.7), x, -21, z);
const paint8 = paint;
paint = (ms) => {
  paint8(ms);
  const w = SW,
    h = SH,
    k = $("#fest").value,
    night = $("#time").value == "2",
    y = h * 0.46;
  const hill = (base, amp, col, f) => {
    g2.fillStyle = col;
    g2.beginPath();
    g2.moveTo(0, h);
    for (let x = 0; x <= w; x += 16)
      g2.lineTo(x, base - Math.abs(Math.sin(x * f) + Math.sin(x * f * 2.7) * 0.4) * amp);
    g2.lineTo(w, h);
    g2.fill();
  };
  hill(y, h * 0.09, night ? "#1b2150" : "#7d9fc4", 0.006);
  for (let i = 0; i < 26; i++) {
    const x = i * 41 + rnd(i) * 14,
      t = h * (0.04 + rnd(i + 7) * 0.09);
    g2.fillStyle = night ? "#0e1233" : "#54708f";
    if (k == "xm" || k == "hw") {
      g2.beginPath();
      g2.moveTo(x, y - t);
      g2.lineTo(x + 18, y + 8);
      g2.lineTo(x - 18, y + 8);
      g2.fill();
    } else if ((k == "lk" || k == "sk") && i % 6 == 2) {
      for (let j = 0; j < 4; j++) {
        g2.beginPath();
        g2.moveTo(x, y - t - 30 + j * 14);
        g2.lineTo(x + 14 + j * 9, y - t + j * 18);
        g2.lineTo(x - 14 - j * 9, y - t + j * 18);
        g2.fill();
      }
      g2.fillRect(x - 30, y - t + 50, 60, t);
    } else {
      g2.fillRect(x, y - t, 30, t + 10);
      g2.fillStyle = night ? "#ffd97a" : "#dcecff";
      for (let j = 0; j < t - 8; j += 10)
        if (rnd(i + j) > 0.4) g2.fillRect(x + 6 + (j % 3) * 7, y - t + 5 + j, 4, 4);
    }
  }
  const gr = g2.createLinearGradient(0, y, 0, h),
    col =
      {
        lk: ["#1d3f73", "#0a1634"],
        sk: ["#4aa9d6", "#1d6f9e"],
        xm: ["#e8f2ff", "#9fb4d0"],
        hw: ["#3a2440", "#160d1d"],
      }[k] || (night ? ["#1f3b34", "#0c1a18"] : ["#79b866", "#3f7a45"]);
  gr.addColorStop(0, col[0]);
  gr.addColorStop(1, col[1]);
  g2.fillStyle = gr;
  g2.fillRect(0, y + 4, w, h);
  if (k == "lk" || k == "sk") {
    g2.fillStyle = "#ffffff33";
    for (let i = 0; i < 50; i++)
      g2.fillRect((rnd(i) * w + ms / 60) % w, y + 12 + rnd(i + 3) * (h - y), 26, 2);
  }
};
// ความละเอียดภาพ
R.setPixelRatio(Math.min(Math.max(devicePixelRatio, 2), 2.5));
R.setSize(innerWidth, innerHeight);
S.traverse((o) => {
  if (o.material && o.material.map) {
    o.material.map.anisotropy = R.capabilities.getMaxAnisotropy();
    o.material.map.needsUpdate = true;
  }
});
/* ===== กล่องน็อต: หยิบน็อตจากกล่องไปใส่ ===== */
screwBtn.id = "scb";
{
  const st = document.createElement("style");
  st.textContent = "#scb{display:none!important}";
  document.head.append(st);
}
const nbox = new THREE.Group();
S.add(nbox);
nbox.position.set(30, -1.4, 22);
{
  const m = MT(0x2b5f9e, 0.3, 0.4);
  rb(11, 0.4, 6.4, m, 0, 0, 0, nbox);
  for (const z of [-3, 3]) rb(11, 2, 0.4, m, 0, 0.9, z, nbox);
  for (const x of [-5.3, 5.3]) rb(0.4, 2, 6, m, x, 0.9, 0, nbox);
  const l = add3(
    new THREE.PlaneGeometry(8, 1.5),
    new THREE.MeshBasicMaterial({
      map: canvasTex(512, 96, (g, w, h) => {
        g.fillStyle = "#ffd45c";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#111";
        g.font = "700 56px Prompt,sans-serif";
        g.textAlign = "center";
        g.fillText("กล่องน็อต", w / 2, 68);
      }),
    }),
    0,
    0.95,
    3.22,
    nbox,
  );
}
const inBox = Array.from({ length: N }, (_, i) => {
  const s = screwMesh();
  s.position.set(-3.8 + (i % 6) * 1.5, 1.3, i < 6 ? -1.2 : 1.2);
  s.rotation.set(0.25 * ((i % 3) - 1), i, 0.3 * (i % 2 ? 1 : -1));
  nbox.add(s);
  return s;
});
const boxTag = document.createElement("div");
boxTag.style.cssText =
  "position:fixed;transform:translate(-50%,-100%);pointer-events:none;background:#000d;border:1px solid #ffd45c;border-radius:4px;padding:2px 8px;font-size:12px;white-space:nowrap;display:none";
document.body.insertBefore(boxTag, $("#spec"));
const onBox = (e) => {
  if (!nbox.visible) return false;
  ray(e);
  return rc.ray.intersectsBox(new THREE.Box3().setFromObject(nbox).expandByScalar(0.8));
};
addEventListener(
  "pointerdown",
  (e) => {
    if (e.target !== cv || carry || busy || !onBox(e)) return;
    e.stopPropagation();
    screwBtn.onpointerdown({ pointerId: e.pointerId });
  },
  true,
);
addEventListener(
  "pointerup",
  (e) => {
    if (carry && onBox(e)) {
      e.stopPropagation();
      toast("ถือน็อตอยู่ แตะหรือลากไปที่วงแหวนสีทอง");
    }
  },
  true,
);
(function boxLoop() {
  requestAnimationFrame(boxLoop);
  nbox.visible = holes.visible;
  const left = N - step2 - (carry || busy ? 1 : 0);
  inBox.forEach((s, i) => (s.visible = i < left));
  boxTag.style.display = nbox.visible ? "block" : "none";
  if (nbox.visible) {
    const v = new THREE.Vector3(30, 2.5, 22).project(C);
    boxTag.textContent = "✋ หยิบน็อตจากกล่อง (เหลือ " + Math.max(0, left) + " ตัว)";
    boxTag.style.left = ((v.x + 1) / 2) * innerWidth + "px";
    boxTag.style.top = ((1 - v.y) / 2) * innerHeight + "px";
  }
})();
/* ===== เสียบสาย: หยิบหัวปลั๊กไปต่อเข้าพอร์ต ===== */
tip.id = "tipb";
{
  const st = document.createElement("style");
  st.textContent = "#tipb.off{display:none!important}";
  document.head.append(st);
}
const PLUG = [
  ["PCIe 8-pin Plug", "GPU Power Port", 4, 2],
  ["Front Panel Plug", "F_PANEL Port", 5, 2],
  ["Fan 4-pin Plug", "SYS_FAN Port", 4, 1],
];
const pinM = MT(0xd8b25a, 0.9, 0.3),
  toPx = (v) => {
    const p = v.clone().project(C);
    return [((p.x + 1) / 2) * innerWidth, ((1 - p.y) / 2) * innerHeight];
  },
  near = (e, v, r = 45) => {
    const [x, y] = toPx(v);
    return Math.hypot(e.clientX - x, e.clientY - y) < r;
  };
function connector(i, isPort) {
  const g = new THREE.Group(),
    [, , cols, rows] = PLUG[i],
    w = cols * 0.55 + 0.3,
    d = rows * 0.55 + 0.3;
  rb(w, isPort ? 0.7 : 1.5, d, isPort ? MT(CABLES[i][1], 0.2, 0.5) : blk, 0, 0, 0, g);
  for (let a = 0; a < cols; a++)
    for (let b = 0; b < rows; b++) {
      const x = (a - (cols - 1) / 2) * 0.55,
        z = (b - (rows - 1) / 2) * 0.55;
      if (isPort) bx(g, 0.32, 0.06, 0.32, blk, x, 0.38, z);
      bx(g, 0.14, isPort ? 0.3 : 0.5, 0.14, pinM, x, isPort ? 0.5 : -0.9, z);
    }
  if (!isPort) {
    rb(w * 0.5, 0.9, 0.3, MT(CABLES[i][1], 0.2, 0.5), 0, 0.2, d / 2 + 0.1, g);
  }
  return g;
}
{
  const h = part("gpu").gh;
  h.geometry.computeBoundingBox();
  const top = [8, h.position.y + h.geometry.boundingBox.max.y + 0.5, h.position.z];
  CABLES[0][2][2] = top;
  CABLES[0][3][CABLES[0][3].length - 1] = top;
} // พอร์ตอยู่สันบนการ์ดจอ
/* สาย 24-pin และ CPU 8-pin จาก PSU ไปเมนบอร์ด */
CABLES.push(
  [
    "สาย 24-pin ATX",
    0x8a5cf6,
    [
      [22, 3, -2],
      [19, 10, 0],
      [14, 0.7, -3],
    ],
    [
      [22, 3, -2],
      [17.5, 0, -6],
      [17.5, 0, -3],
      [14, 0.7, -3],
    ],
  ],
  [
    "สาย CPU 8-pin",
    0xffd45c,
    [
      [22, 3, -6],
      [6, 16, -14],
      [-11, 0.7, -11],
    ],
    [
      [22, 3, -6],
      [16.8, 0, -7],
      [16, 0, -13.5],
      [0, 0, -14],
      [-11, 0.7, -11],
    ],
  ],
);
PLUG.push(["24-pin ATX Plug", "Motherboard 24-pin Port", 12, 2], ["CPU 8-pin Plug", "CPU Power Port", 4, 2]);
part("psu").g.traverse((o) => {
  if (o.geometry && o.geometry.type == "TubeGeometry") o.visible = false;
});
const ports = PLUG.map((_, i) => {
  const p = connector(i, true);
  p.position.copy(V3(CABLES[i][2][2]));
  S.add(p);
  return p;
});
const plugs = PLUG.map((_, i) => {
  const p = connector(i, false);
  p.scale.setScalar(1.3);
  S.add(p);
  return p;
});
const loose = new THREE.Group();
S.add(loose);
let pdrag = -1;
const rest = (i) =>
  V3(
    [
      [-9, 15, 13],
      [20, 8, 15],
      [-4, 8, -12],
      [4, 14, 14],
      [-14, 14, 4],
    ][i],
  );
function wire(i, end) {
  loose.children.forEach((m) => m.geometry.dispose());
  loose.clear();
  const a = V3(CABLES[i][2][0]),
    mid = a.clone().lerp(end, 0.5);
  mid.y = Math.max(a.y, end.y) + 3;
  for (const o of [-0.34, 0, 0.34])
    add3(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          [a, mid, end.clone().add(V3([0, 2.4, 0])), end.clone().add(V3([0, 1, 0]))].map((v) =>
            v.clone().add(V3([o, 0, o])),
          ),
        ),
        48,
        0.16,
        8,
      ),
      MT(CABLES[i][1], 0.1, 0.6),
      0,
      0,
      0,
      loose,
    );
}
const cur = () => step2 - N;
let shown = -1;
const active = () => allIn() && phase() == 1 && !powered && $("#spec").style.display == "none";
addEventListener(
  "pointerdown",
  (e) => {
    if (e.target !== cv || !active()) return;
    const i = cur();
    if (!near(e, plugs[i].position)) return;
    e.stopPropagation();
    pdrag = i;
    toast("ลาก" + PLUG[i][0] + "ไปเสียบที่" + PLUG[i][1]);
  },
  true,
);
addEventListener(
  "pointermove",
  (e) => {
    if (pdrag < 0) return;
    e.stopPropagation();
    ray(e);
    const at = rc.ray.intersectPlane(
      new THREE.Plane(V3([0, 1, 0]), -(CABLES[pdrag][2][2][1] + 1.5)),
      new THREE.Vector3(),
    );
    if (at) {
      plugs[pdrag].position.copy(at);
      wire(pdrag, at);
    }
  },
  true,
);
addEventListener(
  "pointerup",
  (e) => {
    if (pdrag < 0) return;
    e.stopPropagation();
    const i = pdrag;
    pdrag = -1;
    const hit = ports.findIndex((p, j) => j >= i && near(e, p.position));
    if (hit == i) {
      cable(i, false);
      step2++;
      shown = -1;
      beep(1200);
      setTimeout(() => beep(700), 90);
      toast(
        "คลิก! เสียบ" +
          PLUG[i][0] +
          "เข้า" +
          PLUG[i][1] +
          "แน่นแล้ว" +
          (step2 < N + 5 ? "" : " ต่อไปเก็บสาย"),
      );
    } else {
      plugs[i].position.copy(rest(i));
      wire(i, plugs[i].position);
      penalty(hit >= 0 ? "ผิดพอร์ต! หัวปลั๊กไม่ตรงกัน" : "ยังไม่ลงพอร์ต ลองใหม่");
    }
  },
  true,
);
const plugTags = [0, 1].map(() => {
  const t = document.createElement("div");
  t.style.cssText = boxTag.style.cssText;
  document.body.insertBefore(t, $("#spec"));
  return t;
});
(function plugLoop() {
  requestAnimationFrame(plugLoop);
  const on = active(),
    i = cur();
  tip.classList.toggle("off", phase() == 1);
  loose.visible = on;
  plugs.forEach((p, j) => (p.visible = on && j == i));
  ports.forEach((p, j) => {
    p.visible = allIn() && phase() <= 1;
    p.scale.setScalar(on && j == i ? 1.25 + Math.sin(performance.now() / 180) * 0.15 : 1);
  });
  if (on && shown != i) {
    shown = i;
    plugs[i].position.copy(rest(i));
    wire(i, plugs[i].position);
  }
  if (!on) {
    shown = -1;
    pdrag = -1;
  }
  plugTags.forEach((t, k) => {
    t.style.display = on ? "block" : "none";
    if (!on) return;
    const [x, y] = toPx(k ? ports[i].position : plugs[i].position);
    t.textContent = k ? "🎯 " + PLUG[i][1] : "✋ หยิบ" + PLUG[i][0];
    t.style.left = x + "px";
    t.style.top = y + (k ? 48 : -22) + "px";
  });
})();
/* ===== สลักล็อก RAM, ช่อง M.2 และป้ายตำแหน่งติดตั้ง ===== */
const mkTag = (el, css) => {
  const t = document.createElement(el);
  t.style.cssText =
    "position:fixed;transform:translate(-50%,-50%);border:1px solid #ffd45c;border-radius:4px;background:#000d;color:#fff;font:12px Prompt,sans-serif;padding:2px 8px;white-space:nowrap;display:none;z-index:2;" +
    css;
  document.body.insertBefore(t, $("#spec"));
  return t;
};
const put2 = (t, v, dy = 0) => {
  const [x, y] = toPx(v);
  t.style.display = "block";
  t.style.left = Math.min(innerWidth - 150, Math.max(150, x)) + "px";
  t.style.top = Math.min(innerHeight - 110, Math.max(90, y + dy)) + "px";
};
const RAMS = ["ram1", "ram2"].map((id, n) => {
  const p = part(id),
    q = p.gh.geometry;
  q.computeBoundingBox();
  const s = q.boundingBox.getSize(new THREE.Vector3()),
    ax = s.x > s.z ? "x" : "z",
    half = Math.max(s.x, s.z) / 2,
    base = p.gh.position.y - s.y / 2;
  const r = { p, n, lock: [0, 0] };
  r.ends = [-1, 1].map((dir, k) => {
    const at = p.gh.position.clone();
    at[ax] += dir * (half + 0.35);
    at.y = base + 0.2;
    const pivot = new THREE.Group();
    pivot.position.copy(at);
    S.add(pivot);
    rb(0.75, 1.9, 0.75, ivory, 0, 0.9, 0, pivot);
    const b = mkTag("button", "pointer-events:auto;cursor:pointer;padding:5px 10px");
    b.onclick = () => {
      r.lock[k] = 1;
      beep(1400);
      setTimeout(() => beep(500), 70);
      toast(
        r.lock[0] && r.lock[1]
          ? "คลิก! RAM " + (n + 1) + " ล็อกครบทั้งสองข้าง"
          : "ล็อกแล้ว 1 ข้าง กดอีกด้านหนึ่ง",
      );
    };
    return { pivot, b, dir, at };
  });
  return r;
});
// ช่อง M.2 สำหรับ SSD
{
  const m2 = new THREE.Group();
  m2.position.set(sp.x, sp.y - 0.2, sp.z);
  S.add(m2);
  rb(8, 0.12, 2.1, blk, 0, -0.1, 0, m2);
  rb(0.9, 0.7, 2.3, MT(0xf1f1f1, 0.1, 0.5), -3.9, 0.15, 0, m2);
  bx(m2, 0.2, 0.25, 1.9, pinM, -3.45, 0.2, 0);
  cy(m2, 0.45, 0.45, 0.45, pinM, 3.6, 0.1, 0, 6);
  for (const z of [-1.2, 1.2]) rb(8, 0.12, 0.14, MT(0xffd45c, 0.2, 0.4, { emissive: 0xaa7700 }), 0, 0, z, m2);
}
const SLOT = {
  cpu: "CPU Socket",
  paste: "Thermal Paste → CPU",
  cool: "CPU Cooler",
  ram1: "RAM Slot 1",
  ram2: "RAM Slot 2",
  ssd: "M.2 SSD Slot",
  gpu: "GPU Slot (PCIe x16)",
  psu: "PSU Bay",
};
const slotTags = P.map(() => mkTag("div", "pointer-events:none"));
(function ramLoop() {
  requestAnimationFrame(ramLoop);
  const open = $("#spec").style.display == "none" && start.style.display == "none" && !$("#pst") && !powered;
  RAMS.forEach((r) => {
    const on = r.p.on && !r.p.dir;
    if (!r.p.on) r.lock = [0, 0];
    const k = r.lock[0] + r.lock[1];
    if (on) r.p.g.position.y = (2 - k) * 0.55;
    r.ends.forEach((e, i) => {
      e.pivot.rotation[r.p.gh.geometry.boundingBox.max.x > r.p.gh.geometry.boundingBox.max.z ? "z" : "x"] = r
        .lock[i]
        ? 0
        : (r.p.gh.geometry.boundingBox.max.x > r.p.gh.geometry.boundingBox.max.z ? -1 : 1) * e.dir * 0.6;
      e.b.style.display = "none";
      if (open && on && !r.lock[i]) {
        e.b.textContent = "⬇ กดล็อก RAM " + (r.n + 1);
        put2(e.b, e.at, i ? 26 : -34);
        e.b.style.marginLeft = (r.n ? 70 : -70) + "px";
      }
    });
  });
  const nx = ["cpu", "paste", "cool"].find((id) => !part(id).on);
  P.forEach((p, i) => {
    const t = slotTags[i],
      chain = ["cpu", "paste", "cool"].includes(p.id);
    t.style.display = "none";
    if (!open || p.on || (hard() && held != p)) return;
    if (chain && p.id != nx) return;
    t.textContent = "▼ " + SLOT[p.id];
    put2(t, home(p), p.id == "ram2" ? 22 : p.id == "ram1" ? -22 : -16);
  });
})();
const power9 = $("#pwr").onclick;
$("#pwr").onclick = () => {
  const bad = RAMS.filter((r) => r.p.on && r.lock[0] + r.lock[1] < 2);
  if (!powered && bad.length) {
    monitor("NO SIGNAL", "RAM ยังไม่ล็อก");
    return penalty("เปิดเครื่องไม่ติด: RAM " + bad.map((r) => r.n + 1).join(", ") + " ยังไม่ล็อกสลัก");
  }
  power9();
};
/* ===== แผงแสดงการต่อสาย ===== */
const ROUTE = [
  ["PCIe 8-pin", "PSU", "GPU"],
  ["Front Panel", "หน้าเคส", "Motherboard (F_PANEL)"],
  ["Fan 4-pin", "พัดลมเคส", "Motherboard (SYS_FAN)"],
  ["24-pin ATX", "PSU", "Motherboard (ขอบขวา)"],
  ["CPU 8-pin", "PSU", "Motherboard (ข้าง CPU)"],
];
const cabBox = mkTag("div", "pointer-events:none");
cabBox.style.cssText +=
  ";position:fixed;left:auto;right:12px;top:232px;transform:none;width:250px;line-height:1.5;padding:8px 10px;white-space:normal";
const portTags = ROUTE.map((r) => mkTag("div", "pointer-events:none;font-size:10px"));
(function cabLoop() {
  requestAnimationFrame(cabLoop);
  const ph = phase(),
    on = allIn() && !powered && (ph == 1 || ph == 2) && $("#spec").style.display == "none",
    k = step2 - N;
  cabBox.style.display = on ? "block" : "none";
  if (on)
    cabBox.innerHTML =
      "<b>" +
      (ph == 1 ? "🔌 ต่อสาย " + k + "/" + ROUTE.length : "🧵 เก็บสาย") +
      "</b>" +
      ROUTE.map(
        ([n, a, b], i) =>
          '<div style="border-left:5px solid #' +
          CABLES[i][1].toString(16).padStart(6, "0") +
          ";padding-left:6px;margin-top:4px;" +
          (i == k ? "background:#6b5200" : "") +
          '">' +
          (i < k ? "✅" : i == k ? "▶" : "○") +
          " <b>" +
          n +
          "</b><br><small>" +
          a +
          " → " +
          b +
          "</small></div>",
      ).join("");
  portTags.forEach((t, i) => {
    t.style.display = "none";
    if (on && ph == 1 && i > k) {
      t.textContent = PLUG[i][1];
      put2(t, ports[i].position);
    }
  });
})();
loop();
/* ซ่อนป้ายชื่อบนบอร์ด */
{
  const st = document.createElement("style");
  st.textContent =
    "body.nolbl .lbl,body.nolbl #tip{display:none!important}*{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}input{-webkit-user-select:text!important;user-select:text!important}";
  addEventListener("selectstart", (e) => {
    if (!(e.target.closest && e.target.closest("input"))) e.preventDefault();
  });
  addEventListener("dragstart", (e) => e.preventDefault());
  addEventListener("pointerdown", () => getSelection().removeAllRanges(), true);
  document.head.append(st);
  [...slotTags, ...portTags, ...plugTags].forEach((t) => t.classList.add("lbl"));
  document.body.classList.add("nolbl");
  const lb = btn("left:540px;top:8px;padding:4px 12px", "🏷 แสดงป้ายชื่อ");
  lb.onclick = () => {
    const off = document.body.classList.toggle("nolbl");
    lb.textContent = off ? "🏷 แสดงป้ายชื่อ" : "🏷 ซ่อนป้ายชื่อ";
  };
  (function hl() {
    requestAnimationFrame(hl);
    holeTags.forEach((t) => t.classList.toggle("lbl", !t.style.background.includes("138")));
  })();
}
/* ===== รัดเก็บสายแบบละเอียด ===== */
{
  const end = (i) => CABLES[i][2][2]; // สายเรียงเป็นเลนขนานกันด้านหน้าบอร์ด
  CABLES[0][3] = [
    [22, 3, -4],
    [20.5, 0, 6],
    [18, 0, 13.2],
    [12, 0, 13.2],
    [4, 0, 13.2],
    [-1, 0, 13],
    [1, 4, 11],
    end(0),
  ];
  CABLES[4][3] = [
    [22, 3, -6],
    [21.3, 0, 7],
    [18, 0, 14.2],
    [12, 0, 14.2],
    [0, 0, 14.2],
    [-12, 0, 14.2],
    [-16.5, 0, 10],
    [-16.5, 0, -7],
    end(4),
  ];
  CABLES[1][3] = [[35, 2, 14], [26, 0, 15.4], [20, 0, 15.2], [15, 0, 15.2], [12, 0, 13], end(1)];
  CABLES[2][3] = [[35, 6, -11], [32, 0, -15], [24, 0, -15.5], [14, 0, -15.5], end(2)];
  CABLES[3][3] = [[22, 3, -2], [18, 0, -2.5], [16, 0, -3], end(3)];
}
const TIE = [
  [15, 0.3, 14.2, 1.75],
  [5, 0.3, 13.7, 1.2],
  [-8, 0.3, 14.2, 0.85],
]; // x,y,z,ความกว้างมัดสาย
TIE.forEach((t, i) => (TIES[i] = t.slice(0, 3)));
let tieColor = 0xf4f4f4,
  pull = 0,
  timerT = 0,
  ring = null;
const tieUI = document.createElement("div");
tieUI.style.cssText =
  "position:fixed;left:50%;bottom:74px;transform:translateX(-50%);z-index:4;background:#111e;border:2px solid #ffd45c;border-radius:10px;padding:8px 12px;text-align:center;display:none;width:300px";
tieUI.innerHTML =
  '<div id="tn"></div><div style="margin:4px 0">สีเคเบิลไทร์ ' +
  ["f4f4f4", "222222", "e2443a", "2f86d6"]
    .map(
      (c) =>
        '<button data-c="' +
        c +
        '" aria-label="สี ' +
        c +
        '" style="width:26px;height:26px;margin:2px;border-radius:50%;border:2px solid #ffd45c;background:#' +
        c +
        '"></button>',
    )
    .join("") +
  '</div><progress id="tp" max="100" value="0" style="width:100%"></progress><button id="tb" style="font:inherit;padding:8px 16px;touch-action:none">กดค้างเพื่อดึงให้ตึง</button>';
document.body.insertBefore(tieUI, $("#spec"));
tieUI.querySelectorAll("[data-c]").forEach(
  (b) =>
    (b.onclick = () => {
      tieColor = parseInt(b.dataset.c, 16);
      beep(900);
    }),
);
function makeRing(k) {
  const [x, y, z, w] = TIE[k],
    g = new THREE.Group(),
    m = MT(tieColor, 0.1, 0.45);
  g.position.set(x, y + 0.2, z);
  work.add(g);
  const loop = add3(new THREE.TorusGeometry(1, 0.17, 10, 48), m, 0, 0, 0, g);
  loop.rotation.y = Math.PI / 2;
  const head = rb(0.8, 0.6, 0.7, m, 0, 0, 0, g),
    tail = rb(0.45, 0.12, 3, m, 0, 0, 0, g);
  g.set = (p) => {
    const s = 2.4 - 1.4 * p;
    loop.scale.set(w * s, 0.85 * s, 1);
    head.position.set(0, 0.85 * s, 0);
    tail.position.set(0, 0.85 * s, 1.6 + p * 1.6);
    tail.scale.z = 0.5 + p;
  };
  g.set(0);
  g.tail = tail;
  return g;
}
function release() {
  clearInterval(timerT);
  timerT = 0;
  if (ring && pull < 100) {
    work.remove(ring);
    ring = null;
    pull = 0;
    $("#tp").value = 0;
    toast("ดึงยังไม่สุด กดค้างต่อให้เต็มแถบ");
  }
}
$("#tb").onpointerdown = (e) => {
  if (phase() != 2 || timerT || (ring && pull >= 100)) return;
  $("#tb").setPointerCapture(e.pointerId);
  const k = step2 - N - 5;
  ring = makeRing(k);
  pull = 0;
  timerT = setInterval(() => {
    pull = Math.min(100, pull + 4);
    ring.set(pull / 100);
    $("#tp").value = pull;
    if (pull % 12 == 0) beep(500 + pull * 9);
    if (pull < 100) return;
    clearInterval(timerT);
    timerT = 0;
    CABLES.forEach((c, i) => cable(i, true));
    const done2 = ring;
    ring = null;
    setTimeout(() => {
      beep(1800);
      done2.tail.visible = false;
      step2++;
      pull = 0;
      $("#tp").value = 0;
      toast(
        step2 == N + 8
          ? '✨ เก็บสายสวยงามเรียบร้อย กด "เปิดเครื่อง" ได้เลย'
          : "แชะ! ตัดหางเคเบิลไทร์แล้ว จุดต่อไป",
      );
    }, 350);
  }, 45);
};
$("#tb").onpointerup = $("#tb").onpointercancel = release;
const view8 = setView;
setView = (v) => {
  view8(v);
  if (v && phase() == 2) {
    G.tg.set(3, 0, 9);
    G.r = 66;
    G.ph = 0.62;
  }
};
(function tieLoop() {
  requestAnimationFrame(tieLoop);
  const on = allIn() && phase() == 2 && full && !powered;
  tieUI.style.display = on ? "block" : "none";
  tip.classList.toggle("off", phase() == 1 || on);
  if (phase() == 2) {
    cabBox.style.display = "none";
  }
  if (on) $("#tn").textContent = "🧵 มัดสายจุดที่ " + (step2 - N - 4) + " / 3";
  if (!on && timerT) release();
})();
/* ===== ปุ่มเสริมความรู้: ทำไมอุปกรณ์จึงเข้ากันได้หรือไม่ได้ ===== */
{
  const kb = document.createElement("button");
  kb.id = "kbtn";
  kb.textContent = "📘 เสริมความรู้";
  kb.style.marginLeft = "8px";
  $("#go").after(kb);
  const k = document.createElement("div");
  k.id = "know";
  k.style.cssText =
    "position:fixed;inset:0;z-index:13;background:#000d;display:none;place-items:center;padding:12px";
  document.body.append(k);
  kb.onclick = () => {
    const b = sel("board"),
      c = sel("cpu"),
      r = sel("ram"),
      g = sel("gpu"),
      cs = sel("case"),
      p = sel("psu");
    const card = (ok, title, now, why, fix) =>
      '<div style="border-left:5px solid ' +
      (ok ? "#5ee6a8" : "#ff7b72") +
      ';padding:4px 10px;margin:10px 0"><b>' +
      (hard() ? "📌 " : ok ? "✅ " : "❌ ") +
      title +
      "</b>" +
      (hard() ? "" : "<br>" + now) +
      "<br><small>" +
      why +
      "</small>" +
      (ok || hard() ? "" : '<br><span style="color:#ffd45c">วิธีแก้: ' + fix + "</span>") +
      "</div>";
    k.innerHTML =
      '<div style="width:min(560px,100%);max-height:90vh;overflow:auto;background:#14191e;border:1px solid #ffd45c;border-radius:8px;padding:16px;line-height:1.6"><b>📘 ความเข้ากันได้ของอุปกรณ์</b>' +
      (hard() ? "<br><small>โหมดท้าทายแสดงเฉพาะความรู้ ไม่เฉลยสเปกที่เลือก</small>" : "") +
      card(
        c.sk == b.sk,
        "CPU กับเมนบอร์ด (Socket)",
        "CPU " + c.n + " ใช้ " + c.sk + " · บอร์ดเป็น " + b.sk,
        "Socket คือช่องติดตั้ง CPU แต่ละแบบมีขนาด ตำแหน่งขาสัมผัส และการจ่ายไฟต่างกัน เช่น LGA1700 ใช้กับ Intel Core รุ่นที่ 12–14 ส่วน AM5 ใช้กับ AMD Ryzen 7000 และ 9000 จึงใส่ข้ามกันไม่ได้ ถ้าฝืนกดอาจทำให้ขาหรือ CPU เสียหาย",
        "เลือก CPU หรือเมนบอร์ดที่เป็น Socket เดียวกัน",
      ) +
      card(
        r.d == b.d,
        "RAM กับเมนบอร์ด (DDR4 / DDR5)",
        "RAM เป็น " + r.d + " · บอร์ดรองรับ " + b.d,
        "DDR4 และ DDR5 มี 288 ขาเท่ากัน แต่ร่องบากอยู่คนละตำแหน่งและใช้ระบบไฟต่างกัน เมนบอร์ดหนึ่งรุ่นจึงรองรับได้ชนิดเดียว ร่องบากช่วยกันไม่ให้เสียบผิดรุ่น",
        "เปลี่ยน RAM เป็น " + b.d,
      ) +
      card(
        g.len <= cs.max,
        "การ์ดจอกับเคส (ความยาว)",
        g.n + " ใน " + cs.n,
        "การ์ดจอรุ่นแรงมักมีฮีตซิงก์และพัดลมใหญ่จึงยาวกว่า ถ้ายาวเกินพื้นที่ในเคสจะติดโครงหรือพัดลมหน้าเคส ก่อนซื้อต้องดูค่า GPU Clearance ของเคส",
        "ใช้เคสใหญ่ขึ้น หรือการ์ดจอที่สั้นลง",
      ) +
      card(
        p.w >= g.psu,
        "PSU กับการ์ดจอ (กำลังไฟ)",
        g.n + " แนะนำ " + g.psu + "W · เลือกไว้ " + p.w + "W",
        "PSU ต้องจ่ายไฟให้ทั้ง CPU การ์ดจอ และอุปกรณ์อื่น พร้อมเผื่อช่วงที่กินไฟพุ่งสูง ถ้าไม่พอ เครื่องอาจดับ รีสตาร์ตเอง หรือเปิดไม่ติด",
        "เลือก PSU " + g.psu + "W ขึ้นไป",
      ) +
      '<button id="kclose" style="padding:8px 24px;font:inherit">ปิด</button></div>';
    k.style.display = "grid";
    $("#kclose").onclick = () => (k.style.display = "none");
  };
}
/* ===== ปุ่มเสริมความรู้: ทำไมถึงเข้ากันได้หรือไม่ได้ ===== */
{
  const kb = document.createElement("button");
  kb.id = "kb";
  kb.textContent = "📘 เสริมความรู้: ทำไมเข้ากันได้หรือไม่ได้";
  kb.style.cssText = "display:block;margin:0 0 10px;font:inherit;padding:8px 12px";
  $("#go").before(kb);
  const ov = document.createElement("div");
  ov.id = "know";
  ov.style.cssText =
    "position:fixed;inset:0;z-index:11;background:#000d;display:none;place-items:center;padding:16px";
  document.body.append(ov);
  kb.onclick = () => {
    const b = sel("board"),
      c = sel("cpu"),
      r = sel("ram"),
      g = sel("gpu"),
      cs = sel("case"),
      ps = sel("psu");
    const rows = [
      [
        "CPU กับเมนบอร์ด (ซ็อกเก็ต)",
        c.sk == b.sk,
        c.n + " ใช้ซ็อกเก็ต " + c.sk + " ส่วนบอร์ดเป็น " + b.sk,
        "Intel LGA1700 กับ AMD AM5 มีจำนวนและตำแหน่งขาสัมผัสต่างกัน จึงใส่ข้ามกันไม่ได้ ถ้าฝืนกดอาจทำให้ขาในซ็อกเก็ตงอ ของจริงควรเช็กรายการ CPU ที่บอร์ดรองรับและเวอร์ชัน BIOS ด้วย",
      ],
      [
        "RAM กับเมนบอร์ด",
        r.d == b.d,
        "แรมเป็น " + r.d + " ส่วนบอร์ดรองรับ " + b.d,
        "DDR4 กับ DDR5 มีร่องบากคนละตำแหน่งและระบบไฟต่างกัน จึงเสียบข้ามรุ่นไม่ได้",
      ],
      [
        "การ์ดจอกับเคส (ความยาว)",
        g.len <= cs.max,
        g.n + " กับ " + cs.n,
        "การ์ดจอรุ่นใหญ่มีฮีตซิงก์และพัดลมยาว เคสขนาดเล็กอาจไม่มีพื้นที่พอ ของจริงให้เทียบความยาวการ์ดกับค่า GPU Clearance ของเคส",
      ],
      [
        "กำลังไฟของ PSU",
        ps.w >= g.psu,
        "PSU " + ps.w + "W ส่วน " + g.n + " แนะนำ " + g.psu + "W ขึ้นไป",
        "PSU ต้องจ่ายไฟให้ทั้งเครื่อง และเผื่อช่วงที่การ์ดจอกับ CPU กินไฟสูงชั่วขณะ ถ้าไฟไม่พอ เครื่องอาจเปิดไม่ติดหรือดับตอนใช้งานหนัก",
      ],
    ];
    ov.innerHTML =
      '<div style="width:min(560px,100%);max-height:90vh;overflow:auto;background:#14191e;border:1px solid #ffd45c;border-radius:8px;padding:16px;line-height:1.6"><b style="color:#ffd45c">📘 ความรู้เรื่องความเข้ากันได้</b>' +
      (hard() ? "<p>โหมดท้าทายจะไม่เฉลยว่าสเปกที่เลือกถูกหรือผิด</p>" : "") +
      rows
        .map(
          ([t, ok, now, why]) =>
            "<p><b>" +
            (hard() ? "•" : ok ? "✅" : "❌") +
            " " +
            t +
            "</b>" +
            (hard()
              ? ""
              : '<br><span style="color:' +
                (ok ? "#5ee6a8" : "#ff7b72") +
                '">' +
                now +
                " — " +
                (ok ? "เข้ากันได้" : "เข้ากันไม่ได้") +
                "</span>") +
            "<br>" +
            why +
            "</p>",
        )
        .join("") +
      '<button id="kx" style="font:inherit;padding:8px 24px">ปิด</button></div>';
    ov.style.display = "grid";
    $("#kx").onclick = () => (ov.style.display = "none");
  };
}
/* หมดเวลา 3 นาที */
{
  const to = document.createElement("div");
  to.id = "timeout";
  to.style.cssText =
    "position:fixed;inset:0;z-index:13;background:#000d;display:none;place-items:center;text-align:center";
  to.innerHTML =
    '<div><h2 style="color:#ffd45c">⏰ หมดเวลา 3 นาที</h2><p id="tos"></p><button id="tor" style="font:inherit;padding:10px 28px">เริ่มใหม่</button></div>';
  document.body.append(to);
  $("#tor").onclick = () => {
    ["#pst", "#tq"].forEach((q) => $(q) && $(q).remove());
    busy = false;
    to.style.display = "none";
    restart();
  };
  setInterval(() => {
    if (hard() && left <= 0 && !powered && to.style.display == "none") {
      $("#tos").textContent = "คะแนน " + score;
      to.style.display = "grid";
    }
  }, 500);
}
setInterval(() => {
  if (t0 && !powered) {
    const e = Math.floor((performance.now() - t0) / 1000);
    $("#tm").textContent = String((e / 60) | 0).padStart(2, "0") + ":" + String(e % 60).padStart(2, "0");
  }
}, 500);
