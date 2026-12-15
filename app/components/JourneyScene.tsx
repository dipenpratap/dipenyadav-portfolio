'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildDiorama } from './diorama';

/**
 * Hero WebGL scene. Scroll progress through #top morphs a 3D pipeline of the data stack into an
 * isometric diorama of a Queuella floor that assembles piece by piece.
 */

const NODES = [
  { x: 0.06, y: 0.14, label: 'Kafka' },
  { x: 0.1, y: 0.36, label: 'PostgreSQL' },
  { x: 0.06, y: 0.58, label: 'MySQL' },
  { x: 0.1, y: 0.8, label: 'REST APIs' },
  { x: 0.27, y: 0.08, label: 'PySpark' },
  { x: 0.22, y: 0.29, label: 'AWS Glue' },
  { x: 0.24, y: 0.51, label: 'Hive' },
  { x: 0.19, y: 0.72, label: 'MapReduce' },
  { x: 0.26, y: 0.91, label: 'Airflow' },
  { x: 0.42, y: 0.06, label: 'AWS EMR' },
  { x: 0.54, y: 0.04, label: 'Lambda' },
  { x: 0.64, y: 0.07, label: 'SQS' },
  { x: 0.38, y: 0.94, label: 'EventBridge' },
  { x: 0.6, y: 0.93, label: 'ECS Fargate' },
  { x: 0.74, y: 0.13, label: 'S3' },
  { x: 0.78, y: 0.37, label: 'Redshift' },
  { x: 0.74, y: 0.6, label: 'Data Lake' },
  { x: 0.72, y: 0.82, label: 'Cognito' },
  { x: 0.87, y: 0.18, label: 'Tableau' },
  { x: 0.92, y: 0.4, label: 'Power BI' },
  { x: 0.88, y: 0.61, label: 'Bedrock' },
  { x: 0.91, y: 0.82, label: 'ML Models' },
];

const EDGES: [number, number][] = [
  [0, 4], [1, 5], [2, 5], [3, 10], [4, 9], [4, 14], [5, 14], [5, 15], [6, 9], [7, 9], [8, 4],
  [9, 14], [9, 15], [9, 21], [10, 11], [11, 12], [11, 13], [14, 15], [14, 16], [15, 18], [15, 19],
  [16, 21], [17, 13], [20, 21], [6, 16], [1, 17], [12, 13], [16, 20],
];

const RED = new THREE.Color('#e0513f');
const RED_HOT = new THREE.Color('#ff6a52');
const STEEL = new THREE.Color('#8b9bb2');
const GROUND_Y = -0.62;

const VERT = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (14.0 / -mv.z);
    vColor = aColor;
    vAlpha = aAlpha;
  }
`;

const FRAG = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = pow(smoothstep(0.5, 0.0, d), 1.6);
    gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
  }
`;

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smoothstep = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function labelSprite(text: string, color: string, height: number, fontFamily: string) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const px = 64;
  const font = `600 ${px}px ${fontFamily}`;
  ctx.font = font;
  canvas.width = Math.ceil(ctx.measureText(text).width) + 32;
  canvas.height = px + 32;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 16, canvas.height / 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, toneMapped: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set((canvas.width / canvas.height) * height, height, 1);
  return sprite;
}

export default function JourneyScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = document.getElementById('top');
    if (!canvas || !host) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 768;
    const rand = mulberry32(7);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const fog = new THREE.Fog(0x080f1a, 16, 34);
    scene.fog = fog;
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
    const world = new THREE.Group();
    scene.add(world);

    const fontFamily = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';

    // Lights (only the diorama's standard materials use them)
    scene.add(new THREE.HemisphereLight(0xcfd9ff, 0x0b1220, 1.15));
    const sun = new THREE.DirectionalLight(0xfff1e2, 2.4);
    sun.position.set(-6, 14, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 8, bottom: -8, near: 1, far: 40 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);
    const warm = new THREE.PointLight(0xe0513f, 5, 7, 2);
    warm.position.set(0, 1.8, -2.6);
    scene.add(warm);

    // Pipeline graph
    const nodePos = NODES.map((n) => new THREE.Vector3((n.x - 0.5) * 17, (0.5 - n.y) * 8.4, (rand() - 0.5) * 5));
    const edgeGeo = new THREE.BufferGeometry();
    const edgeArr = new Float32Array(EDGES.length * 6);
    edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgeArr, 3));
    const edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false });
    world.add(new THREE.LineSegments(edgeGeo, edgeMat));

    const makePointsMaterial = () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: { uPixelRatio: { value: dpr }, uOpacity: { value: 1 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

    const nodeGeo = new THREE.BufferGeometry();
    const nodeArr = new Float32Array(NODES.length * 3);
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodeArr, 3));
    nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(NODES.length).fill(22), 1));
    nodeGeo.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(NODES.length).fill(0.85), 1));
    const nodeColors = new Float32Array(NODES.length * 3);
    for (let i = 0; i < NODES.length; i++) nodeColors.set([0.92, 0.95, 1], i * 3);
    nodeGeo.setAttribute('aColor', new THREE.BufferAttribute(nodeColors, 3));
    const nodeMat = makePointsMaterial();
    world.add(new THREE.Points(nodeGeo, nodeMat));

    const labels = NODES.map((n) => {
      const s = labelSprite(n.label, 'rgba(255,255,255,0.75)', small ? 0.42 : 0.34, fontFamily);
      world.add(s);
      return s;
    });

    // Floor: ground grid + diorama
    const grid = new THREE.GridHelper(48, 48, 0x2a3a52, 0x1a273a);
    grid.position.y = GROUND_Y - 0.01;
    const gridMats = (Array.isArray(grid.material) ? grid.material : [grid.material]) as THREE.Material[];
    gridMats.forEach((m) => { m.transparent = true; m.opacity = 0; m.depthWrite = false; });
    world.add(grid);

    const dio = buildDiorama(fontFamily, small);
    world.add(dio.root);

    // Particles: data packets on the graph → a glowing route through the floor + dust on the ground
    const COUNT = small ? 1000 : 1900;
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const size = new Float32Array(COUNT);
    const alpha = new Float32Array(COUNT);
    const edge = new Uint16Array(COUNT);
    const t = new Float32Array(COUNT);
    const speed = new Float32Array(COUNT);
    const route = new Uint8Array(COUNT);
    const ru = new Float32Array(COUNT);
    const lane = new Float32Array(COUNT);
    const dust = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      edge[i] = Math.floor(rand() * EDGES.length);
      t[i] = rand();
      speed[i] = 0.12 + rand() * 0.25;
      route[i] = rand() < 0.42 ? 1 : 0;
      ru[i] = rand();
      lane[i] = (rand() - 0.5) * 0.5;
      const r = 10 + rand() * 14;
      const ang = rand() * Math.PI * 2;
      dust.set([Math.cos(ang) * r, GROUND_Y + 0.02, Math.sin(ang) * r * 0.7], i * 3);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    pGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    pGeo.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));
    const pMat = makePointsMaterial();
    const points = new THREE.Points(pGeo, pMat);
    points.frustumCulled = false;
    points.renderOrder = 5;
    world.add(points);

    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const g = new THREE.Vector3();
    const f = new THREE.Vector3();
    const tmpColor = new THREE.Color();

    // Camera keyframes: straight-on graph → high isometric three-quarter view of the diorama
    const camGraph = new THREE.Vector3(0, 0.4, small ? 22 : 15.5);
    const camIso = small ? new THREE.Vector3(26, 35, 34) : new THREE.Vector3(13, 16.5, 22.5);
    const fovGraph = 45, fovIso = small ? 40 : 30;
    const lookGraph = new THREE.Vector3(0, 0, 0);
    const lookIso = small ? new THREE.Vector3(0.4, 5.6, -0.6) : new THREE.Vector3(0.4, 3.1, 0);
    const look = new THREE.Vector3();
    let pointerX = 0, pointerY = 0, smX = 0, smY = 0;
    let time = 0;

    const progress = () => {
      const r = host.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    };

    const update = (dt: number) => {
      time += dt;
      const p = progress();
      const m = smoothstep(0.14, 0.62, p);
      const gm = 1 - m;
      const build = smoothstep(0.36, 0.9, p);

      for (let i = 0; i < NODES.length; i++) {
        const n = nodePos[i];
        nodeArr.set([n.x + Math.sin(time * 0.6 + i) * 0.12, n.y + Math.cos(time * 0.5 + i * 1.3) * 0.12, n.z], i * 3);
        labels[i].position.set(nodeArr[i * 3], nodeArr[i * 3 + 1] + 0.42, nodeArr[i * 3 + 2]);
        (labels[i].material as THREE.SpriteMaterial).opacity = 0.6 * gm * gm;
      }
      nodeGeo.attributes.position.needsUpdate = true;
      nodeMat.uniforms.uOpacity.value = gm;
      EDGES.forEach(([i0, i1], k) => {
        edgeArr.set([nodeArr[i0 * 3], nodeArr[i0 * 3 + 1], nodeArr[i0 * 3 + 2], nodeArr[i1 * 3], nodeArr[i1 * 3 + 1], nodeArr[i1 * 3 + 2]], k * 6);
      });
      edgeGeo.attributes.position.needsUpdate = true;
      edgeMat.opacity = 0.11 * gm;

      for (let i = 0; i < COUNT; i++) {
        t[i] += speed[i] * dt;
        if (t[i] > 1) { t[i] = 0; edge[i] = Math.floor(rand() * EDGES.length); }
        const [e0, e1] = EDGES[edge[i]];
        a.set(nodeArr[e0 * 3], nodeArr[e0 * 3 + 1], nodeArr[e0 * 3 + 2]);
        b.set(nodeArr[e1 * 3], nodeArr[e1 * 3 + 1], nodeArr[e1 * 3 + 2]);
        g.lerpVectors(a, b, t[i]);

        let fs: number, fa: number;
        if (route[i]) {
          ru[i] = (ru[i] + dt * 0.05) % 1;
          dio.path(ru[i], f);
          f.x += lane[i] * 0.5;
          f.z += lane[i];
          f.y = 0.05;
          fs = 5.5; fa = 0.7;
          tmpColor.copy(RED_HOT);
        } else {
          f.set(dust[i * 3], dust[i * 3 + 1], dust[i * 3 + 2]);
          fs = 4; fa = 0.3;
          tmpColor.copy(STEEL);
        }
        pos[i * 3] = g.x + (f.x - g.x) * m;
        pos[i * 3 + 1] = g.y + (f.y - g.y) * m;
        pos[i * 3 + 2] = g.z + (f.z - g.z) * m;
        const c = tmpColor.lerp(RED, gm);
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
        size[i] = 8 + (fs - 8) * m;
        alpha[i] = 0.85 + (fa - 0.85) * m;
      }
      pGeo.attributes.position.needsUpdate = true;
      pGeo.attributes.aColor.needsUpdate = true;
      pGeo.attributes.aSize.needsUpdate = true;
      pGeo.attributes.aAlpha.needsUpdate = true;

      gridMats.forEach((mat) => { mat.opacity = 0.45 * m; });
      dio.update(build, dt);

      // Graph drifts; the diorama does a slow settle-in turn while it assembles
      world.rotation.y = gm * Math.sin(time * 0.15) * 0.32 + (1 - build) * m * 0.5 + smX * (0.12 * gm + 0.06 * m);
      world.rotation.x = gm * Math.cos(time * 0.11) * 0.06;

      smX += (pointerX - smX) * 0.05;
      smY += (pointerY - smY) * 0.05;
      camera.position.lerpVectors(camGraph, camIso, m);
      camera.position.x += smX * (1.4 * gm + 0.8 * m);
      camera.position.y += -smY * 0.8;
      camera.fov = lerp(fovGraph, fovIso, m);
      camera.updateProjectionMatrix();
      look.lerpVectors(lookGraph, lookIso, m);
      camera.lookAt(look);
      fog.near = lerp(16, 50, m);
      fog.far = lerp(34, 100, m);
    };

    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const onPointer = (e: PointerEvent) => {
      pointerX = e.clientX / window.innerWidth - 0.5;
      pointerY = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    let raf = 0, last = 0, inView = true;
    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      update(dt);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    const sync = () => {
      const run = inView && !document.hidden && !reduced;
      if (run && !raf) { last = 0; raf = requestAnimationFrame(frame); }
      else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const io = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); });
    io.observe(host);
    document.addEventListener('visibilitychange', sync);

    if (reduced) {
      update(0);
      renderer.render(scene, camera);
    } else sync();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((mm) => {
          (mm as THREE.SpriteMaterial).map?.dispose();
          mm.dispose();
        });
      });
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
