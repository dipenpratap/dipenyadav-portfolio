import * as THREE from 'three';

/**
 * Isometric architectural-model diorama of a Queuella floor: check-in, service and checkout zones
 * on a floating slab. Pieces assemble with the scroll value passed to update().
 */

const COLORS = {
  slab: '#0f1a2b',
  mat: ['#17243a', '#1a2943', '#17243a'],
  wall: '#1d2c43',
  model: '#d8dee8',
  modelDim: '#8e9bb0',
  dark: '#26364f',
  red: '#e0513f',
  glass: '#a9bcd8',
  leaf: '#7f9a8c',
};

const SPEED = 0.9;

// Walk path through the floor (world units, floor at y = 0). Indices in STOPS are where guests linger.
const PATH = [
  new THREE.Vector3(-8.1, 0, 3.4),
  new THREE.Vector3(-7.7, 0, 1.0),
  new THREE.Vector3(-5.3, 0, 1.0),
  new THREE.Vector3(-5.6, 0, -0.9),
  new THREE.Vector3(-3.2, 0, 0.7),
  new THREE.Vector3(0, 0, 0.15),
  new THREE.Vector3(2.7, 0, 0.7),
  new THREE.Vector3(5.0, 0, -0.65),
  new THREE.Vector3(6.9, 0, 1.4),
  new THREE.Vector3(8.1, 0, 3.4),
];
const STOPS = [3, 5, 7];

type Piece = { obj: THREE.Object3D; delay: number; y: number };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t: number) => {
  const c1 = 1.5, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export function buildDiorama(fontFamily: string, lowPower: boolean) {
  const root = new THREE.Group();
  const pieces: Piece[] = [];
  const mats = new Map<string, THREE.MeshStandardMaterial>();

  const std = (color: string, rough = 0.7, metal = 0.05) => {
    const key = `${color}|${rough}|${metal}`;
    let m = mats.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
      mats.set(key, m);
    }
    return m;
  };

  const mesh = (geo: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  // Box sitting on y (its bottom), centred on x/z.
  const box = (w: number, h: number, d: number, material: THREE.Material, x = 0, y = 0, z = 0) =>
    mesh(new THREE.BoxGeometry(w, h, d), material, x, y + h / 2, z);
  const cyl = (rTop: number, rBot: number, h: number, material: THREE.Material, x = 0, y = 0, z = 0, seg = 20) =>
    mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), material, x, y + h / 2, z);

  const add = (obj: THREE.Object3D, delay: number) => {
    root.add(obj);
    obj.visible = false;
    pieces.push({ obj, delay, y: obj.position.y });
    return obj;
  };

  // ---------- Screens (canvas textures) ----------
  const textures: { tex: THREE.CanvasTexture; ctx: CanvasRenderingContext2D; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; w: number; h: number }[] = [];
  const screen = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D, cw: number, ch: number) => void) => {
    const canvas = document.createElement('canvas');
    const scale = lowPower ? 220 : 320;
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    draw(ctx, canvas.width, canvas.height);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    textures.push({ tex, ctx, draw, w: canvas.width, h: canvas.height });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    return { mesh: m, redraw: (fn: (ctx: CanvasRenderingContext2D, cw: number, ch: number) => void) => { fn(ctx, canvas.width, canvas.height); tex.needsUpdate = true; } };
  };
  const font = (weight: number, px: number) => `${weight} ${px}px ${fontFamily}`;
  const bg = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = '#0b1422';
    ctx.fillRect(0, 0, w, h);
  };
  const pill = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };

  // ---------- Base ----------
  const W = 17, D = 7.6;
  add(box(W, 0.6, D, std(COLORS.slab, 0.85), 0, -0.6, 0), 0);
  const edge = box(W, 0.035, 0.035, new THREE.MeshBasicMaterial({ color: COLORS.red, toneMapped: false }), 0, -0.05, D / 2 + 0.005);
  edge.castShadow = false;
  add(edge, 0.02);
  [-5.6, 0, 5.6].forEach((x, i) => {
    const mat = mesh(new THREE.PlaneGeometry(5.5, D - 0.3), std(COLORS.mat[i], 0.9), x, 0.004, 0);
    mat.rotation.x = -Math.PI / 2;
    mat.castShadow = false;
    add(mat, 0.05 + i * 0.03);
  });

  // Walls (cutaway: back and left only)
  add(box(W, 2.3, 0.18, std(COLORS.wall, 0.9), 0, 0, -D / 2 - 0.09), 0.1);
  add(box(0.18, 2.3, D, std(COLORS.wall, 0.9), -W / 2 - 0.09, 0, 0), 0.12);
  const capMat = new THREE.MeshBasicMaterial({ color: COLORS.red, toneMapped: false });
  add(box(W + 0.18, 0.03, 0.2, capMat, -0.09, 2.3, -D / 2 - 0.09), 0.16);
  add(box(0.2, 0.03, D, capMat, -W / 2 - 0.09, 2.3, 0), 0.16);

  // Glass partitions between zones
  const glass = new THREE.MeshStandardMaterial({ color: COLORS.glass, transparent: true, opacity: 0.16, roughness: 0.1, metalness: 0.2, depthWrite: false });
  [-2.8, 2.8].forEach((x, i) => {
    const g = new THREE.Group();
    g.position.set(x, 0, -2.4);
    const pane = box(0.04, 1.35, 2.4, glass);
    pane.castShadow = false;
    g.add(pane, box(0.07, 0.05, 2.44, std(COLORS.modelDim, 0.4, 0.5), 0, 1.35, 0));
    add(g, 0.18 + i * 0.02);
  });

  const plant = (x: number, z: number, delay: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.add(cyl(0.2, 0.16, 0.38, std(COLORS.model, 0.6)));
    const leaves = mesh(new THREE.IcosahedronGeometry(0.42, 0), std(COLORS.leaf, 0.8), 0, 0.82, 0);
    leaves.scale.set(1, 1.25, 1);
    g.add(leaves);
    add(g, delay);
  };

  const chair = (seat: string) => {
    const g = new THREE.Group();
    g.add(cyl(0.26, 0.26, 0.04, std(COLORS.dark, 0.5, 0.4)));
    g.add(cyl(0.035, 0.035, 0.36, std(COLORS.modelDim, 0.4, 0.6), 0, 0.04, 0));
    g.add(box(0.52, 0.09, 0.5, std(seat, 0.6), 0, 0.4, 0));
    g.add(box(0.5, 0.52, 0.07, std(seat, 0.6), 0, 0.5, -0.24));
    return g;
  };

  const wallScreen = (x: number, y: number, w: number, h: number, delay: number, draw: (ctx: CanvasRenderingContext2D, cw: number, ch: number) => void) => {
    const g = new THREE.Group();
    g.position.set(x, y, -D / 2 + 0.02);
    g.add(box(w + 0.1, h + 0.1, 0.06, std('#0a0f18', 0.4, 0.3), 0, -(h + 0.1) / 2, 0.03));
    const s = screen(w, h, draw);
    s.mesh.position.set(0, 0, 0.065);
    g.add(s.mesh);
    add(g, delay);
    return s;
  };

  // ---------- 1. Check-in (x ≈ -5.6) ----------
  const CX = -5.6;
  // Kiosk
  {
    const g = new THREE.Group();
    g.position.set(CX, 0, -1.75);
    g.add(box(0.72, 0.06, 0.52, std(COLORS.dark, 0.5, 0.3)));
    g.add(box(0.15, 1.08, 0.15, std(COLORS.model, 0.45, 0.1), 0, 0.06, 0));
    g.add(box(0.155, 0.12, 0.155, std(COLORS.red, 0.5), 0, 0.82, 0));
    const head = new THREE.Group();
    head.position.set(0, 1.38, 0.02);
    head.rotation.x = -0.32;
    head.add(box(0.84, 0.58, 0.08, std(COLORS.model, 0.45, 0.1), 0, -0.29, 0));
    const s = screen(0.76, 0.5, (ctx, w, h) => {
      bg(ctx, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.font = font(700, h * 0.12);
      ctx.fillText('Join the line', w * 0.08, h * 0.2);
      ctx.fillStyle = COLORS.red;
      ctx.font = font(800, h * 0.3);
      ctx.fillText('A14', w * 0.08, h * 0.55);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = font(500, h * 0.085);
      ctx.fillText('About 12 min wait', w * 0.08, h * 0.7);
      pill(ctx, w * 0.08, h * 0.78, w * 0.84, h * 0.14, h * 0.04, COLORS.red);
      ctx.fillStyle = '#fff';
      ctx.font = font(700, h * 0.08);
      ctx.fillText('Check in', w * 0.4, h * 0.875);
    });
    s.mesh.position.set(0, 0, 0.042);
    head.add(s.mesh);
    g.add(head);
    add(g, 0.24);
  }
  // Queue lane posts and ropes
  {
    const g = new THREE.Group();
    const metal = std(COLORS.model, 0.3, 0.7);
    const rope = std(COLORS.red, 0.6);
    [0.45, 1.55].forEach((z) => {
      for (let i = 0; i < 3; i++) {
        const x = CX - 2.1 + i * 1.05;
        g.add(cyl(0.13, 0.13, 0.03, metal, x, 0, z));
        g.add(cyl(0.035, 0.035, 0.85, metal, x, 0.03, z));
        g.add(mesh(new THREE.SphereGeometry(0.055, 12, 10), metal, x, 0.9, z));
        if (i < 2) g.add(box(1.05, 0.035, 0.035, rope, x + 0.525, 0.74, z));
      }
    });
    add(g, 0.28);
  }
  const queueBoard = wallScreen(CX + 0.6, 2.0, 1.9, 1.0, 0.3, () => undefined);
  const drawQueue = (serving: number) => (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    bg(ctx, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = font(700, h * 0.085);
    ctx.fillText('LIVE QUEUE', w * 0.05, h * 0.14);
    pill(ctx, w * 0.86, h * 0.09, h * 0.05, h * 0.05, h * 0.025, COLORS.red);
    const rows = [0, 1, 2];
    rows.forEach((r) => {
      const y = h * (0.22 + r * 0.25);
      pill(ctx, w * 0.05, y, w * 0.9, h * 0.2, h * 0.04, r === 0 ? 'rgba(224,81,63,0.22)' : 'rgba(255,255,255,0.06)');
      ctx.fillStyle = '#fff';
      ctx.font = font(700, h * 0.09);
      ctx.fillText(`A${serving + r}`, w * 0.09, y + h * 0.13);
      ctx.fillStyle = r === 0 ? COLORS.red : 'rgba(255,255,255,0.6)';
      ctx.font = font(600, h * 0.08);
      const label = r === 0 ? 'Now serving' : `~${r * 6} min`;
      ctx.fillText(label, w * 0.92 - ctx.measureText(label).width, y + h * 0.13);
    });
  };
  queueBoard.redraw(drawQueue(12));
  // Waiting bench
  {
    const g = new THREE.Group();
    g.position.set(CX + 1.6, 0, 2.75);
    g.add(box(1.7, 0.08, 0.48, std(COLORS.model, 0.6), 0, 0.4, 0));
    g.add(box(0.08, 0.4, 0.42, std(COLORS.dark, 0.5, 0.3), -0.7, 0, 0));
    g.add(box(0.08, 0.4, 0.42, std(COLORS.dark, 0.5, 0.3), 0.7, 0, 0));
    add(g, 0.32);
  }
  plant(-7.9, -3.2, 0.36);

  // ---------- 2. Service (x ≈ 0) ----------
  {
    const g = new THREE.Group();
    g.position.set(0, 0, -1.75);
    g.add(box(2.3, 0.07, 0.95, std(COLORS.model, 0.5), 0, 0.72, 0));
    g.add(box(0.07, 0.72, 0.88, std(COLORS.dark, 0.5, 0.3), -1.08, 0, 0));
    g.add(box(0.07, 0.72, 0.88, std(COLORS.dark, 0.5, 0.3), 1.08, 0, 0));
    g.add(box(2.1, 0.42, 0.04, std(COLORS.dark, 0.5, 0.3), 0, 0.3, 0.4));
    // Monitor facing the guest side
    g.add(box(0.3, 0.02, 0.2, std(COLORS.dark, 0.4, 0.5), 0.35, 0.79, -0.15));
    g.add(box(0.06, 0.32, 0.06, std(COLORS.dark, 0.4, 0.5), 0.35, 0.79, -0.18));
    g.add(box(0.96, 0.58, 0.04, std('#0a0f18', 0.4, 0.3), 0.35, 1.0, -0.15));
    const s = screen(0.9, 0.52, (ctx, w, h) => {
      bg(ctx, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = font(700, h * 0.09);
      ctx.fillText('NEXT UP', w * 0.07, h * 0.18);
      ctx.fillStyle = '#fff';
      ctx.font = font(700, h * 0.16);
      ctx.fillText('Guest A13', w * 0.07, h * 0.4);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = font(500, h * 0.08);
      ctx.fillText('Consultation · 30 min', w * 0.07, h * 0.53);
      pill(ctx, w * 0.07, h * 0.64, w * 0.5, h * 0.2, h * 0.05, COLORS.red);
      ctx.fillStyle = '#fff';
      ctx.font = font(700, h * 0.085);
      ctx.fillText('Start service', w * 0.12, h * 0.77);
    });
    s.mesh.position.set(0.35, 1.29, -0.128);
    g.add(s.mesh);
    // Keyboard
    g.add(box(0.5, 0.02, 0.16, std(COLORS.modelDim, 0.5), 0.35, 0.79, 0.15));
    add(g, 0.32);
  }
  {
    const staff = chair(COLORS.dark);
    staff.position.set(0, 0, -2.65);
    add(staff, 0.36);
    [-0.6, 0.6].forEach((x, i) => {
      const c = chair(COLORS.red);
      c.position.set(x, 0, -0.75);
      c.rotation.y = Math.PI;
      add(c, 0.38 + i * 0.02);
    });
  }
  const serving = wallScreen(0, 2.05, 1.7, 0.95, 0.4, () => undefined);
  const drawServing = (n: number) => (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    bg(ctx, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = font(700, h * 0.1);
    ctx.fillText('NOW SERVING', w * 0.07, h * 0.2);
    ctx.fillStyle = COLORS.red;
    ctx.font = font(800, h * 0.42);
    ctx.fillText(`A${n}`, w * 0.07, h * 0.66);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = font(600, h * 0.09);
    ctx.fillText(`Next: A${n + 1}, A${n + 2}`, w * 0.07, h * 0.86);
  };
  serving.redraw(drawServing(12));
  plant(2.3, -3.2, 0.44);

  // ---------- 3. Checkout (x ≈ 5.6) ----------
  const KX = 5.6;
  {
    const g = new THREE.Group();
    g.position.set(KX, 0, -1.6);
    g.add(box(2.8, 0.95, 0.75, std(COLORS.dark, 0.6, 0.2)));
    g.add(box(2.95, 0.06, 0.86, std(COLORS.model, 0.45), 0, 0.95, 0));
    g.add(box(2.8, 0.07, 0.01, std(COLORS.red, 0.5), 0, 0.55, 0.38));
    // POS tablet on a stand, angled to the cashier side
    g.add(box(0.07, 0.2, 0.07, std(COLORS.modelDim, 0.4, 0.6), -0.55, 1.01, -0.05));
    const pos = new THREE.Group();
    pos.position.set(-0.55, 1.36, -0.05);
    pos.rotation.x = -0.5;
    pos.add(box(0.74, 0.5, 0.04, std('#0a0f18', 0.4, 0.3), 0, -0.25, 0));
    const ps = screen(0.68, 0.44, (ctx, w, h) => {
      bg(ctx, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = font(700, h * 0.09);
      ctx.fillText('CHECKOUT', w * 0.07, h * 0.17);
      const row = (label: string, value: string, y: number, bold = false) => {
        ctx.fillStyle = bold ? '#fff' : 'rgba(255,255,255,0.7)';
        ctx.font = font(bold ? 800 : 500, h * (bold ? 0.11 : 0.085));
        ctx.fillText(label, w * 0.07, y);
        ctx.fillText(value, w * 0.93 - ctx.measureText(value).width, y);
      };
      row('Service', '$40.00', h * 0.33);
      row('Tax', '$3.30', h * 0.46);
      row('Total', '$43.30', h * 0.63, true);
      pill(ctx, w * 0.07, h * 0.72, w * 0.5, h * 0.19, h * 0.05, COLORS.red);
      pill(ctx, w * 0.6, h * 0.72, w * 0.33, h * 0.19, h * 0.05, 'rgba(255,255,255,0.1)');
      ctx.fillStyle = '#fff';
      ctx.font = font(700, h * 0.08);
      ctx.fillText('Card reader', w * 0.11, h * 0.84);
      ctx.fillText('QR', w * 0.71, h * 0.84);
    });
    ps.mesh.position.set(0, 0, 0.022);
    pos.add(ps.mesh);
    g.add(pos);
    // Card reader, customer side
    const reader = new THREE.Group();
    reader.position.set(0.3, 1.01, 0.18);
    reader.rotation.x = -0.35;
    reader.add(box(0.22, 0.34, 0.07, std('#111a28', 0.4, 0.3)));
    const rs = screen(0.18, 0.2, (ctx, w, h) => {
      bg(ctx, w, h);
      ctx.fillStyle = '#fff';
      ctx.font = font(800, h * 0.2);
      ctx.fillText('$43.30', w * 0.08, h * 0.42);
      ctx.fillStyle = COLORS.red;
      ctx.font = font(600, h * 0.13);
      ctx.fillText('Tap card', w * 0.08, h * 0.72);
    });
    rs.mesh.position.set(0, 0.22, 0.037);
    reader.add(rs.mesh);
    g.add(reader);
    // Receipt printer
    g.add(box(0.32, 0.2, 0.3, std(COLORS.model, 0.5), 0.95, 1.01, -0.1));
    g.add(box(0.2, 0.012, 0.02, std('#0a0f18', 0.5), 0.95, 1.21, 0.0));
    add(g, 0.42);
  }
  {
    const staff = chair(COLORS.dark);
    staff.position.set(KX - 0.55, 0, -2.45);
    add(staff, 0.46);
  }
  // Retail shelves on the back wall
  {
    const g = new THREE.Group();
    g.position.set(KX + 0.4, 0, -D / 2 + 0.2);
    const shelf = std(COLORS.model, 0.5);
    [0.95, 1.55].forEach((y, si) => {
      g.add(box(2.2, 0.05, 0.36, shelf, 0, y, 0));
      let x = -0.98;
      const rand = [0.22, 0.3, 0.18, 0.26, 0.2, 0.28, 0.24];
      const cols = [COLORS.modelDim, COLORS.red, COLORS.model, COLORS.dark, COLORS.modelDim, COLORS.model, COLORS.red];
      for (let i = 0; i < 6 && x < 0.9; i++) {
        const w = rand[(i + si) % rand.length];
        const h = 0.18 + ((i * 7 + si * 3) % 4) * 0.05;
        g.add(box(w, h, 0.26, std(cols[(i + si * 2) % cols.length], 0.6), x + w / 2, y + 0.05, 0));
        x += w + 0.08;
      }
    });
    add(g, 0.48);
  }
  plant(8.0, -3.2, 0.5);

  // ---------- Guests ----------
  const segLen: number[] = [];
  let pathLen = 0;
  for (let i = 0; i < PATH.length - 1; i++) {
    const l = PATH[i].distanceTo(PATH[i + 1]);
    segLen.push(l);
    pathLen += l;
  }
  const stopU = STOPS.map((s) => segLen.slice(0, s).reduce((a, b) => a + b, 0) / pathLen);
  const path = (u: number, out: THREE.Vector3) => {
    let d = clamp01(u) * pathLen;
    for (let i = 0; i < segLen.length; i++) {
      if (d <= segLen[i] || i === segLen.length - 1) return out.lerpVectors(PATH[i], PATH[i + 1], Math.min(1, d / segLen[i]));
      d -= segLen[i];
    }
    return out;
  };

  const guestCount = lowPower ? 7 : 10;
  const bodyGeo = new THREE.CapsuleGeometry(0.16, 0.4, 4, 12);
  const headGeo = new THREE.SphereGeometry(0.13, 16, 12);
  const tones = [COLORS.model, '#b9c4d4', COLORS.modelDim, '#e7ebf1', COLORS.red];
  const guests = Array.from({ length: guestCount }, (_, i) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, std(tones[i % tones.length], 0.6));
    body.position.y = 0.37;
    const head = new THREE.Mesh(headGeo, std('#eef1f5', 0.55));
    head.position.y = 0.83;
    body.castShadow = head.castShadow = true;
    g.add(body, head);
    g.visible = false;
    root.add(g);
    return { g, u: i / guestCount, lane: ((i % 3) - 1) * 0.28, wait: 0, stop: -1 };
  });

  // Staff figurines (static)
  const staffFigs = [
    { x: 0, z: -2.35 },
    { x: KX - 0.55, z: -2.2 },
  ].map(({ x, z }) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const body = new THREE.Mesh(bodyGeo, std('#3b4d69', 0.6));
    body.position.y = 0.37;
    const head = new THREE.Mesh(headGeo, std('#eef1f5', 0.55));
    head.position.y = 0.83;
    body.castShadow = head.castShadow = true;
    g.add(body, head);
    add(g, 0.5);
    return g;
  });
  void staffFigs;

  // ---------- Labels ----------
  const labelSprite = (n: number, text: string) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    const px = 56;
    ctx.font = font(600, px);
    const tw = ctx.measureText(text).width;
    canvas.width = Math.ceil(tw + px * 2.6);
    canvas.height = Math.ceil(px * 1.9);
    const h = canvas.height;
    pill(ctx, 2, 2, canvas.width - 4, h - 4, (h - 4) / 2, 'rgba(10,17,29,0.88)');
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(2, 2, canvas.width - 4, h - 4, (h - 4) / 2);
    ctx.stroke();
    ctx.fillStyle = COLORS.red;
    ctx.beginPath();
    ctx.arc(h / 2 + 4, h / 2, h * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'middle';
    ctx.font = font(700, px * 0.72);
    ctx.fillText(String(n), h / 2 + 4 - ctx.measureText(String(n)).width / 2, h / 2 + 2);
    ctx.font = font(600, px);
    ctx.fillText(text, h + 14, h / 2 + 2);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 });
    const s = new THREE.Sprite(mat);
    const height = lowPower ? 0.75 : 0.55;
    s.scale.set((canvas.width / canvas.height) * height, height, 1);
    s.renderOrder = 10;
    root.add(s);
    return s;
  };
  const labels = [labelSprite(1, 'Check-in'), labelSprite(2, 'Service'), labelSprite(3, 'Checkout')];
  labels[0].position.set(CX, 3.6, -1.6);
  labels[1].position.set(0, 3.6, -1.6);
  labels[2].position.set(KX, 3.6, -1.6);

  // Soft glow under the floating slab
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 256;
  {
    const ctx = glowCanvas.getContext('2d') as CanvasRenderingContext2D;
    const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(224,81,63,0.55)');
    grad.addColorStop(1, 'rgba(224,81,63,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const glowTex = new THREE.CanvasTexture(glowCanvas);
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 16),
    new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false }),
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = -0.62;
  root.add(glow);

  // ---------- Per-frame ----------
  let servingNo = 12;
  let tick = 0;
  const tmp = new THREE.Vector3();
  const ahead = new THREE.Vector3();

  const update = (a: number, dt: number) => {
    for (const p of pieces) {
      const t = clamp01((a - p.delay) / 0.3);
      p.obj.visible = t > 0;
      if (!p.obj.visible) continue;
      p.obj.scale.setScalar(Math.max(0.001, easeOutBack(t)));
      p.obj.position.y = p.y + (1 - easeOutCubic(t)) * 1.6;
    }
    (glow.material as THREE.MeshBasicMaterial).opacity = smoothstep(0, 0.4, a) * 0.6;
    const la = smoothstep(0.82, 1, a);
    labels.forEach((l) => ((l.material as THREE.SpriteMaterial).opacity = la));

    const ga = smoothstep(0.72, 0.95, a);
    for (const gu of guests) {
      gu.g.visible = ga > 0;
      if (!gu.g.visible) continue;
      if (gu.wait > 0) gu.wait -= dt;
      else {
        const prev = gu.u;
        gu.u = (gu.u + (SPEED * dt) / pathLen) % 1;
        stopU.forEach((su, si) => {
          if (prev < su && gu.u >= su && gu.stop !== si) {
            gu.stop = si;
            gu.wait = 1.2 + ((gu.lane + 1) * 1.7 + si) % 2.2;
          }
        });
        if (gu.u < prev) gu.stop = -1;
      }
      path(gu.u, tmp);
      path(Math.min(1, gu.u + 0.004), ahead);
      const dx = ahead.x - tmp.x, dz = ahead.z - tmp.z;
      const len = Math.hypot(dx, dz) || 1;
      gu.g.position.set(tmp.x - (dz / len) * gu.lane, gu.wait > 0 ? 0 : Math.abs(Math.sin(gu.u * pathLen * 3)) * 0.04, tmp.z + (dx / len) * gu.lane);
      if (len > 1e-4) gu.g.rotation.y = Math.atan2(dx, dz);
      const edgeFade = smoothstep(0, 0.035, gu.u) * smoothstep(1, 0.965, gu.u);
      gu.g.scale.setScalar(Math.max(0.001, ga * edgeFade));
    }

    if (a > 0.95) {
      tick += dt;
      if (tick > 4) {
        tick = 0;
        servingNo = servingNo >= 30 ? 12 : servingNo + 1;
        serving.redraw(drawServing(servingNo));
        queueBoard.redraw(drawQueue(servingNo));
      }
    }
  };

  return { root, update, path };
}
