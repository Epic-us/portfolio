/* =========================================================================
   THREE-KIT — общие помощники для 3D-сцен:
   • createStage(): рендерер + камера + свет, авто-ресайз, пауза вне экрана
   • фабрики примитивов: box(), cyl(), beam() (балка между двумя точками), lattice()
   • математика для анимаций по скроллу: clamp, range, ease, keyframes
   ========================================================================= */
import * as THREE from 'three';
import { COLORS, IS_MOBILE } from './config.js';

/* ---------------- математика ---------------- */
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** нормализует p в диапазон [a,b] → 0..1 */
export const range = (p, a, b) => clamp((p - a) / (b - a));
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const smooth = (t) => t * t * (3 - 2 * t);

/**
 * Интерполяция по ключевым кадрам: keys = [[p, {a:1,b:2}], ...]
 * Возвращает объект с плавно интерполированными полями.
 */
export function keyframes(keys, p, ease = easeInOut) {
  if (p <= keys[0][0]) return { ...keys[0][1] };
  const last = keys[keys.length - 1];
  if (p >= last[0]) return { ...last[1] };
  for (let i = 0; i < keys.length - 1; i++) {
    const [p0, v0] = keys[i];
    const [p1, v1] = keys[i + 1];
    if (p >= p0 && p <= p1) {
      const t = ease((p - p0) / (p1 - p0));
      const out = {};
      for (const k in v0) out[k] = lerp(v0[k], v1[k] ?? v0[k], t);
      return out;
    }
  }
  return { ...last[1] };
}

/**
 * Маятник для груза на тросе. Скролл двигает точку подвеса,
 * а раскачка — вторичная физика: θ'' = −(g/l)·sinθ − (a/l)·cosθ − c·ω
 */
export class Pendulum {
  constructor() { this.theta = 0; this.omega = 0; this.prev = null; this.prevV = 0; this.acc = 0; }
  step(dt, pos, arm, damping = 0.6, maxAngle = 0.3) {
    if (this.prev === null) this.prev = pos;
    if (dt <= 0) return this.theta;
    const v = (pos - this.prev) / dt;
    const a = (v - this.prevV) / dt;
    this.prev = pos; this.prevV = v;
    this.acc = lerp(this.acc, clamp(a, -60, 60), 0.25);
    const alpha = -(9.8 / arm) * Math.sin(this.theta) - (this.acc / arm) * Math.cos(this.theta) - damping * this.omega;
    this.omega += alpha * dt;
    this.theta = clamp(this.theta + this.omega * dt, -maxAngle, maxAngle);
    return this.theta;
  }
}

/** Канвас-текстура, которая перерисуется, когда загрузятся веб-шрифты */
export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const paint = () => { draw(c.getContext('2d'), w, h); tex.needsUpdate = true; };
  paint();
  document.fonts?.ready.then(paint);
  return tex;
}

/* ---------------- материалы (кэш по цвету) ---------------- */
const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.05, ...opts }));
  }
  return matCache.get(key);
}

/* ---------------- примитивы ---------------- */
const unitBox = new THREE.BoxGeometry(1, 1, 1);
const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 18);

/** Коробка w×h×d с центром в (x,y,z) */
export function box(w, h, d, color, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(unitBox, typeof color === 'number' ? mat(color) : color);
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = shadow;
  return m;
}

/** Цилиндр радиуса r, высоты h (ось Y) */
export function cyl(r, h, color, x = 0, y = 0, z = 0, segments) {
  const geo = segments ? new THREE.CylinderGeometry(r, r, h, segments) : unitCyl;
  const m = new THREE.Mesh(geo, typeof color === 'number' ? mat(color) : color);
  if (!segments) m.scale.set(r, h, r);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Прямоугольная балка толщиной t между точками a и b */
const _up = new THREE.Vector3(0, 1, 0);
export function beam(a, b, t, color) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  const m = box(t, len, t, color);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(_up, B.clone().sub(A).normalize());
  return m;
}

/**
 * Решётчатая ферма (мачта/стрела крана) вдоль оси от a до b.
 * w — ширина сечения, n — число секций. Возвращает Group.
 */
export function lattice(a, b, w, n, color, t = 0.08) {
  const g = new THREE.Group();
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const dir = B.clone().sub(A);
  // два перпендикуляра к оси
  const tmp = Math.abs(dir.clone().normalize().y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const u = new THREE.Vector3().crossVectors(dir, tmp).normalize().multiplyScalar(w / 2);
  const v = new THREE.Vector3().crossVectors(dir, u).normalize().multiplyScalar(w / 2);
  const corners = [u.clone().add(v), u.clone().sub(v), u.clone().negate().sub(v), u.clone().negate().add(v)];
  const P = (c, k) => A.clone().add(dir.clone().multiplyScalar(k / n)).add(c).toArray();
  for (let i = 0; i < 4; i++) g.add(beam(P(corners[i], 0), P(corners[i], n), t * 1.6, color));
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < 4; i++) {
      const c0 = corners[i], c1 = corners[(i + 1) % 4];
      g.add(beam(P(c0, k), P(c1, k + 1), t, color));       // диагональ
      if (k === 0) g.add(beam(P(c0, 0), P(c1, 0), t, color));
      g.add(beam(P(c0, k + 1), P(c1, k + 1), t, color));   // пояс
    }
  }
  return g;
}

/* ---------------- коробка Emex (герой истории) ---------------- */

/** Крест из двух чёрных стяжек на грани w×h (в плоскости XY, центр в 0) */
function strapCross(w, h, strap) {
  const g = new THREE.Group();
  const ang = Math.atan2(h, w);
  const len = Math.hypot(w, h) - strap * (w / h + h / w) * 0.5;
  for (const s of [1, -1]) {
    const b = box(len, strap, 0.06, COLORS.ink, 0, 0, 0, false);
    b.rotation.z = s * ang;
    g.add(b);
  }
  return g;
}

/**
 * Коробка с чёрными стяжками крест-накрест — «X» из логотипа.
 * Крест есть на всех гранях, кроме дна, поэтому «X» видно
 * при любом повороте коробки. Начало координат — в центре нижней грани.
 */
export function makeParcel(W = 3.4, H = 4, D = 3, strap = 0.8) {
  const g = new THREE.Group();
  g.add(box(W, H, D, COLORS.yellow, 0, H / 2, 0));
  const off = 0.03; // стяжки чуть над поверхностью
  const faces = [
    // [ширина, высота грани, позиция, поворот]
    [W, H, [0, H / 2, D / 2 + off], [0, 0, 0]],                 // перед
    [W, H, [0, H / 2, -D / 2 - off], [0, Math.PI, 0]],          // зад
    [D, H, [W / 2 + off, H / 2, 0], [0, Math.PI / 2, 0]],       // право
    [D, H, [-W / 2 - off, H / 2, 0], [0, -Math.PI / 2, 0]],     // лево
    [W, D, [0, H + off, 0], [-Math.PI / 2, 0, 0]],              // верх
  ];
  for (const [w, h, pos, rot] of faces) {
    const c = strapCross(w, h, strap);
    c.position.set(...pos);
    c.rotation.set(...rot);
    g.add(c);
  }
  return g;
}

/* ---------------- сцена ---------------- */

/**
 * Создаёт «сцену-холст». Рендер идёт только когда холст на экране.
 * render-функцию сцены вызывает общий тикер в main.js.
 */
export function createStage(canvas, { bg = COLORS.bgLight, fov = 35, fog = null, shadowSize = 40 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !IS_MOBILE, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, IS_MOBILE ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !IS_MOBILE;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  if (fog) scene.fog = new THREE.Fog(bg, fog[0], fog[1]);

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 600);

  // мягкий «продуктовый» свет: небо/земля + солнце с тенью
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9d6cc, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-12, 24, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(IS_MOBILE ? 512 : 2048, IS_MOBILE ? 512 : 2048);
  const s = shadowSize;
  Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 120 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  const stage = { renderer, scene, camera, sun, visible: false, width: 1, height: 1, onResize: null };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    stage.width = Math.max(1, r.width); stage.height = Math.max(1, r.height);
    renderer.setSize(stage.width, stage.height, false);
    camera.aspect = stage.width / stage.height;
    camera.updateProjectionMatrix();
    stage.onResize?.(stage);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  // пауза рендера, когда холст вне экрана
  new IntersectionObserver(([e]) => { stage.visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(canvas);

  return stage;
}

/** Подбирает дистанцию камеры, чтобы ширина `w` (в юнитах) влезла в кадр */
export function fitDistance(camera, w, h) {
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const dh = h / 2 / Math.tan(vFov / 2);
  const dw = w / 2 / (Math.tan(vFov / 2) * camera.aspect);
  return Math.max(dh, dw);
}

export { THREE };
