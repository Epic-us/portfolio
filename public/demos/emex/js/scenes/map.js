/* =========================================================================
   КАРТА — «игра масштаба» внутри маршрута.
   Когда корабль выходит в море (и когда тягач выезжает на трассу), камера
   диорамы взлетает, кадр растворяется в 3D-карте Северной Европы,
   камера отдаляется — и метка (корабль / тягач) быстро проходит путь,
   затем камера снова приближается и возвращает нас в диораму.

   Без надписей: города отмечены точками, всё понятно по очертаниям.
   Береговая линия: Natural Earth 1:50m (js/data/map-europe.js).
   ========================================================================= */
import { THREE, createStage, fitDistance, clamp, lerp, range, easeInOut, smooth } from '../three-kit.js';
import { COLORS, IS_MOBILE } from '../config.js';
import { LAND, LAKES } from '../data/map-europe.js';
import { makeShip, makeTruck, makeContainer, makePlane, SHIP_SLOT_X, CL } from './route-props.js';

/* ---------- маршруты (долгота, широта) ---------- */
// Морской: от берега у Амстердама через Северное море, проливы и Балтику в Финский залив
const SEA_ROUTE = [
  [4.55, 52.46], [4.0, 52.6], [4.3, 53.6], [6.5, 54.2], [7.6, 55.4], [7.6, 56.5], [8.0, 57.3],
  [9.8, 57.9], [10.8, 57.95], [11.3, 57.2], [11.6, 56.4], [12.3, 56.3], [12.5, 56.2], [12.6, 56.1],
  [12.66, 56.0], [12.75, 55.8], [12.8, 55.5], [12.7, 55.35], [12.85, 55.22], [13.6, 55.2],
  [15.0, 55.6], [18.0, 56.5], [19.6, 57.6], [20.5, 58.6], [22.0, 59.35], [24.0, 59.6], [26.0, 59.8],
  [27.8, 60.0], [29.0, 60.02], [29.7, 60.0], [30.05, 59.93],
];
// Автомобильный: Петербург → Москва (вдоль трассы М-10/М-11)
const ROAD_ROUTE = [
  [30.15, 59.9], [30.88, 59.54], [31.25, 59.35], [31.68, 59.12], [31.27, 58.52], [32.5, 58.25],
  [33.25, 57.98], [34.56, 57.59], [34.96, 57.04], [35.9, 56.86], [36.73, 56.33], [37.62, 55.75],
];
const CITIES = [[4.9, 52.37], [30.32, 59.94], [37.62, 55.75]];

/* ---------- проекция: Меркатор, 1 юнит ≈ 10 км на экваторе ---------- */
const S = 637.1, DEG = Math.PI / 180;
const LON0 = 20, LAT0 = 57;
const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * DEG) / 2));
const M0 = merc(LAT0);
/** → [x, y] в плоскости карты (y — на север) */
const proj = (lon, lat) => [(lon - LON0) * DEG * S, (merc(lat) - M0) * S];
/** → точка мира: север = −Z */
const world = (lon, lat, h = 0) => { const [x, y] = proj(lon, lat); return new THREE.Vector3(x, h, -y); };

const LAND_H = 0.5;   // толщина «плиты» суши
const ROUTE_Y = LAND_H + 0.05;

function ringToPath(flat, Ctor) {
  const path = new Ctor();
  for (let i = 0; i < flat.length; i += 2) {
    const [x, y] = proj(flat[i], flat[i + 1]);
    if (i === 0) path.moveTo(x, y); else path.lineTo(x, y);
  }
  return path;
}
function toShapes(polys) {
  return polys.map(([outer, ...holes]) => {
    const s = ringToPath(outer, THREE.Shape);
    s.holes = holes.map((h) => ringToPath(h, THREE.Path));
    return s;
  });
}

/** Лента-«пройденный путь», ширину пересчитываем под масштаб */
function makeRibbon(points, color) {
  const n = points.length;
  const pos = new Float32Array(n * 2 * 3);
  const idx = [];
  for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
  mesh.frustumCulled = false;
  const normals = points.map((p, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)];
    const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
    return [-dz / l, dx / l];
  });
  let lastW = -1;
  mesh.userData.update = (width, fraction) => {
    if (Math.abs(width - lastW) > lastW * 0.02) {
      lastW = width;
      for (let i = 0; i < n; i++) {
        const p = points[i], [nx, nz] = normals[i];
        pos.set([p.x + nx * width / 2, p.y, p.z + nz * width / 2, p.x - nx * width / 2, p.y, p.z - nz * width / 2], i * 6);
      }
      geo.attributes.position.needsUpdate = true;
    }
    geo.setDrawRange(0, Math.max(0, Math.floor((n - 1) * fraction)) * 6);
  };
  return mesh;
}

function makeLeg(route, color) {
  const pts = route.map(([lo, la]) => world(lo, la, ROUTE_Y));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const spaced = curve.getSpacedPoints(600);
  const box3 = new THREE.Box3().setFromPoints(spaced);
  const center = box3.getCenter(new THREE.Vector3());
  const size = box3.getSize(new THREE.Vector3());
  // пунктир — предстоящий путь
  const dashGeo = new THREE.BufferGeometry().setFromPoints(spaced);
  const dash = new THREE.Line(dashGeo, new THREE.LineDashedMaterial({ color: 0x111111, dashSize: 1.6, gapSize: 1.2, transparent: true, opacity: 0.45 }));
  dash.computeLineDistances();
  const ribbon = makeRibbon(spaced, color);
  return { curve, center, size, dash, ribbon };
}

export function initMap(canvas) {
  const stage = createStage(canvas, { bg: COLORS.sea, fov: 34 });
  const { scene, camera, renderer, sun } = stage;
  renderer.shadowMap.enabled = false;
  sun.castShadow = false;
  sun.position.set(-40, 120, 60);
  camera.near = 0.2; camera.far = 3000; camera.updateProjectionMatrix();

  // --- суша: экструдированная «плита» с чуть более тёмным торцом ---
  const landGeo = new THREE.ExtrudeGeometry(toShapes(LAND), { depth: LAND_H, bevelEnabled: false, curveSegments: 1 });
  landGeo.rotateX(-Math.PI / 2);
  const land = new THREE.Mesh(landGeo, [
    new THREE.MeshStandardMaterial({ color: COLORS.white, roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: 0xbfc0ba, roughness: 0.9 }),
  ]);
  scene.add(land);
  const lakesGeo = new THREE.ShapeGeometry(toShapes(LAKES), 1);
  lakesGeo.rotateX(-Math.PI / 2);
  const lakes = new THREE.Mesh(lakesGeo, new THREE.MeshStandardMaterial({ color: COLORS.sea, roughness: 0.6 }));
  lakes.position.y = LAND_H + 0.01;
  scene.add(lakes);

  // --- инженерная сетка: меридианы и параллели через 2° ---
  const gp = [];
  for (let lon = -2; lon <= 44; lon += 2) for (let la = 47; la < 66; la += 0.5) gp.push(world(lon, la, LAND_H + 0.02), world(lon, la + 0.5, LAND_H + 0.02));
  for (let la = 48; la <= 66; la += 2) gp.push(world(-3, la, LAND_H + 0.02), world(45, la, LAND_H + 0.02));
  const grid = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gp), new THREE.LineBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.07 }));
  scene.add(grid);

  // --- города: точки без подписей ---
  const dotGeo = new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2);
  const ringGeo = new THREE.RingGeometry(1.6, 2.1, 32).rotateX(-Math.PI / 2);
  const dots = CITIES.map(([lo, la]) => {
    const g = new THREE.Group();
    g.position.copy(world(lo, la, LAND_H + 0.06));
    g.add(new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: COLORS.ink })));
    g.add(new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: COLORS.ink, transparent: true, opacity: 0.35 })));
    scene.add(g);
    return g;
  });

  // --- два плеча маршрута ---
  const sea = makeLeg(SEA_ROUTE, COLORS.yellowDeep);
  const road = makeLeg(ROAD_ROUTE, COLORS.yellowDeep);
  scene.add(sea.dash, sea.ribbon, road.dash, road.ribbon);

  // --- метки: корабль с нашим контейнером, тягач с контейнером, самолёт ---
  const ship = makeShip();
  const c1 = makeContainer(); c1.position.set(SHIP_SLOT_X, 2.2, 0); ship.add(c1);
  const truckObj = makeTruck();
  const truck = truckObj.group;
  const c2 = makeContainer(); c2.position.set(0, 1.4, 0); truck.add(c2);
  const plane = makePlane();
  scene.add(ship, truck, plane);

  const pa = world(2, 57.5), pb = world(33, 61.5);
  const PLANE_HEADING = Math.atan2(-(pb.z - pa.z), pb.x - pa.x);
  const tmp = new THREE.Vector3(), tan = new THREE.Vector3(), target = new THREE.Vector3();
  const state = { opacity: 0, leg: 'sea', q: 0 };
  let time = 0;

  /** Профиль высоты камеры: отдаление → полёт → приближение (лог-шкала) */
  function heightFor(leg, q) {
    const H0 = 26;   // старт: видно побережье (~150 км)
    const H1 = 26;
    const pad = leg === sea ? 1.15 : 1.35;
    const hMax = fitDistance(camera, leg.size.x * pad + 30, leg.size.z * pad + 30);
    const out = smooth(range(q, 0, 0.32));
    const inn = smooth(range(q, 0.7, 1));
    const lnH = lerp(lerp(Math.log(H0), Math.log(hMax), out), Math.log(H1), inn);
    const zoom = clamp((lnH - Math.log(H0)) / (Math.log(hMax) - Math.log(H0)));
    return { h: Math.exp(lnH), zoom };
  }

  function placeMarker(obj, curve, m, scale) {
    curve.getPointAt(clamp(m, 0, 1), tmp);
    curve.getTangentAt(clamp(m, 0, 0.999), tan);
    obj.position.copy(tmp);
    obj.rotation.set(0, Math.atan2(-tan.z, tan.x), 0);
    obj.scale.setScalar(scale);
  }

  function update(dt) {
    time += dt;
    const isSea = state.leg === 'sea';
    const leg = isSea ? sea : road;
    const q = state.q;
    const m = easeInOut(q);                       // где метка на пути (0..1)
    const { h, zoom } = heightFor(leg, q);

    // метки: размер на экране почти постоянный
    ship.visible = isSea;
    truck.visible = !isSea;
    if (isSea) {
      placeMarker(ship, sea.curve, m, h * 0.0024);
      ship.position.y = Math.sin(time * 1.4) * 0.002 * h;
    } else {
      placeMarker(truck, road.curve, m, h * 0.0062);
      truck.position.y = LAND_H + 0.02;
    }
    // пройденный путь
    sea.ribbon.userData.update(h * 0.006, isSea ? m : 1);
    road.ribbon.userData.update(h * 0.006, isSea ? 0 : m);
    sea.dash.visible = isSea;
    road.dash.visible = !isSea;
    road.ribbon.visible = !isSea;
    // самолёт над морем — намёк на авиадоставку
    const pl = range(q, 0.25, 0.85);
    plane.visible = isSea && pl > 0 && pl < 1;
    if (plane.visible) {
      plane.position.copy(world(lerp(2, 33, pl), lerp(57.5, 61.5, pl), h * 0.25));
      plane.rotation.set(0, PLANE_HEADING, 0.05);
      plane.scale.setScalar(h * 0.0045);
    }
    for (const d of dots) d.scale.setScalar(h * 0.006);

    // камера: близко — следим за меткой, далеко — показываем весь путь
    const marker = isSea ? ship.position : truck.position;
    target.copy(marker).lerp(leg.center, smooth(range(zoom, 0.3, 1)));
    target.y = 0;
    camera.position.set(target.x, h, target.z + h * 0.32);
    camera.lookAt(target);
  }

  /** opacity — видимость карты (0..1), leg — 'sea' | 'road', q — прогресс плеча 0..1 */
  function setState(opacity, legName, q) {
    state.opacity = opacity; state.leg = legName; state.q = clamp(q);
    canvas.style.opacity = opacity;
    canvas.style.visibility = opacity > 0.001 ? 'visible' : 'hidden';
  }

  function render(dt) {
    if (state.opacity <= 0.001 || !stage.visible) return;
    update(Math.min(dt, 1 / 20));
    renderer.render(scene, camera);
  }

  return { setState, render, stage };
}
