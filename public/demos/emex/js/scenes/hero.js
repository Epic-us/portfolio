/* =========================================================================
   СЦЕНА 1 — HERO.
   Башенный кран везёт коробку Emex и опускает её в слово «EME_»:
   коробка с чёрными стяжками крест-накрест становится буквой «X».
   • положение тележки и длина троса — функции прогресса скролла (scrub)
   • раскачивание груза — физика маятника, её «толкает» ускорение тележки
   ========================================================================= */
import { THREE, createStage, box, lattice, beam, makeParcel, fitDistance, clamp, lerp, range, easeInOut, easeOut } from '../three-kit.js';
import { COLORS, IS_MOBILE } from '../config.js';

// --- размеры логотипа (юниты ≈ метры) ---
const H = 4;        // высота букв
const D = 1.6;      // толщина букв
const S = 0.85;     // толщина штриха
const GAP = 0.55;
const W_E = 2.6, W_M = 3.6, W_X = 3.4;
const PARCEL_D = 3;

// --- кран ---
const JIB_Y = 20.6;          // высота стрелы
const MAST_X = 12;
const TROLLEY_Y = JIB_Y - 1; // точка подвеса троса
const HOOK_H = 0.8, SLING_H = 1.6;

// --- ключевые моменты таймлайна (0..1 прогресса секции) ---
const P_MOVE_END = 0.45;   // тележка пришла
const P_LOWER = [0.28, 0.8]; // опускание
const P_LAND = 0.8;        // коробка встала в слот

export function initHero(canvas, { onProgressText } = {}) {
  const stage = createStage(canvas, { fog: [40, 110], shadowSize: 22 });
  const { scene, camera, sun } = stage;
  sun.position.set(-10, 26, 18);

  // ---------- земля + инженерная сетка ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: COLORS.bgLight, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const grid = new THREE.GridHelper(120, 60, 0xd2d0c8, 0xdfddd6);
  grid.position.y = 0.002;
  scene.add(grid);

  // ---------- логотип из примитивов ----------
  const logo = new THREE.Group();
  scene.add(logo);
  const total = W_E + GAP + W_M + GAP + W_E + GAP + W_X;
  let x = -total / 2;

  const letterE = (x0, W) => {
    logo.add(box(S, H, D, COLORS.ink, x0 + S / 2, H / 2, 0));
    logo.add(box(W, S, D, COLORS.ink, x0 + W / 2, H - S / 2, 0));
    logo.add(box(W * 0.82, S, D, COLORS.ink, x0 + (W * 0.82) / 2, H / 2, 0));
    logo.add(box(W, S, D, COLORS.ink, x0 + W / 2, S / 2, 0));
  };
  const diag = (ax, ay, bx, by) => {
    const len = Math.hypot(bx - ax, by - ay);
    const m = box(S * 1.08, len, D, COLORS.ink, (ax + bx) / 2, (ay + by) / 2, 0);
    m.rotation.z = Math.atan2(-(bx - ax), by - ay);
    logo.add(m);
  };
  const letterM = (x0, W) => {
    logo.add(box(S, H, D, COLORS.ink, x0 + S / 2, H / 2, 0));
    logo.add(box(S, H, D, COLORS.ink, x0 + W - S / 2, H / 2, 0));
    diag(x0 + S * 0.55, H - S * 0.45, x0 + W / 2, H * 0.36);
    diag(x0 + W - S * 0.55, H - S * 0.45, x0 + W / 2, H * 0.36);
  };

  letterE(x, W_E); x += W_E + GAP;
  letterM(x, W_M); x += W_M + GAP;
  letterE(x, W_E); x += W_E + GAP;
  const SLOT_X = x + W_X / 2;               // центр «X»
  const SLOT_Z = D / 2 - PARCEL_D / 2;      // лицевые грани в одной плоскости

  // пунктирный контур слота на земле — «здесь будет X»
  const slotMark = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.PlaneGeometry(W_X, PARCEL_D)),
    new THREE.LineDashedMaterial({ color: 0x111111, dashSize: 0.25, gapSize: 0.18, transparent: true, opacity: 0.6 })
  );
  slotMark.computeLineDistances();
  slotMark.rotation.x = -Math.PI / 2;
  slotMark.position.set(SLOT_X, 0.01, SLOT_Z);
  scene.add(slotMark);

  // ---------- башенный кран ----------
  const crane = new THREE.Group();
  crane.position.z = SLOT_Z;
  scene.add(crane);
  const C = COLORS.graphite;
  crane.add(box(3, 0.8, 3, COLORS.concrete, MAST_X, 0.4, 0));                      // фундамент
  crane.add(lattice([MAST_X, 0.8, 0], [MAST_X, JIB_Y - 0.6, 0], 1.2, 14, C, 0.07)); // мачта
  crane.add(box(1.6, 1.4, 1.6, COLORS.white, MAST_X + 1.3, JIB_Y - 1.1, 0.9));       // кабина
  crane.add(box(1.7, 0.6, 1.7, C, MAST_X, JIB_Y - 0.3, 0));                         // поворотный круг
  crane.add(lattice([MAST_X + 5.5, JIB_Y + 0.3, 0], [-7.5, JIB_Y + 0.3, 0], 1.0, 22, C, 0.06)); // стрела
  crane.add(box(2.2, 1.6, 1.4, COLORS.concrete, MAST_X + 4.6, JIB_Y - 0.6, 0));      // противовес
  crane.add(lattice([MAST_X, JIB_Y, 0], [MAST_X, JIB_Y + 4.2, 0], 0.9, 4, C, 0.06)); // оголовок
  crane.add(beam([MAST_X, JIB_Y + 4.2, 0], [-1, JIB_Y + 0.8, 0], 0.07, C));          // ванты
  crane.add(beam([MAST_X, JIB_Y + 4.2, 0], [MAST_X + 5.2, JIB_Y + 0.8, 0], 0.07, C));
  // жёлтая полоса на стреле — фирменный акцент
  crane.add(box(0.2, 0.2, 1.04, COLORS.yellow, -7.4, JIB_Y + 0.3, 0, false));

  const trolley = box(1.1, 0.4, 1.1, C, 0, JIB_Y - 0.4, 0);
  crane.add(trolley);

  // ---------- подвес: трос → крюковая обойма → стропы → коробка ----------
  const pivot = new THREE.Group();  // точка подвеса на тележке, вращается при раскачке
  crane.add(pivot);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), new THREE.MeshStandardMaterial({ color: 0x222222 }));
  cable.castShadow = true;
  pivot.add(cable);
  const rig = new THREE.Group();    // всё, что ниже троса
  pivot.add(rig);
  rig.add(box(0.7, HOOK_H, 0.45, COLORS.yellow, 0, -HOOK_H / 2, 0));
  const hx = W_X / 2 - 0.25, hz = PARCEL_D / 2 - 0.25;
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    rig.add(beam([0, -HOOK_H, 0], [sx * hx, -HOOK_H - SLING_H, sz * hz], 0.04, 0x333333));
  }
  const parcel = makeParcel(W_X, H, PARCEL_D, S);
  const PARCEL_LOCAL_Y = -HOOK_H - SLING_H - H;

  // ---------- камера ----------
  const camTarget = new THREE.Vector3();
  const camDir = new THREE.Vector3(0.16, 0.1, 1).normalize();
  let baseDist = 40;
  stage.onResize = () => {
    baseDist = IS_MOBILE || camera.aspect < 0.9 ? fitDistance(camera, 17, 26) : fitDistance(camera, 30, 27);
  };
  stage.onResize();

  // ---------- состояние ----------
  const L_START = 4;
  const L_FINAL = TROLLEY_Y - HOOK_H - SLING_H - H; // нижняя грань коробки на земле
  const X_START = -1.5;
  let p = 0;
  // маятник
  let theta = 0, omega = 0, prevX = X_START, prevV = 0, accSmooth = 0;

  function setProgress(v) { p = clamp(v); }

  function update(dt) {
    dt = Math.min(dt, 1 / 30);
    // 1) тележка
    const tx = lerp(X_START, SLOT_X, easeInOut(range(p, 0, P_MOVE_END)));
    trolley.position.x = tx;
    pivot.position.set(tx, TROLLEY_Y, 0);

    // 2) трос
    const landed = p >= P_LAND;
    let L = lerp(L_START, L_FINAL, easeInOut(range(p, P_LOWER[0], P_LOWER[1])));
    if (landed) L = lerp(L_FINAL, 7, easeOut(range(p, P_LAND + 0.02, 1)));

    // 3) физика маятника: θ'' = −(g/l)·sinθ − (a/l)·cosθ − c·ω
    const v = (tx - prevX) / Math.max(dt, 1e-4);
    const a = (v - prevV) / Math.max(dt, 1e-4);
    prevX = tx; prevV = v;
    accSmooth = lerp(accSmooth, clamp(a, -60, 60), 0.25);
    const arm = L + HOOK_H + SLING_H + H / 2;
    const nearGround = range(L, L_FINAL - 2.2, L_FINAL); // у земли гасим раскачку
    const damping = 0.55 + nearGround * 6;
    if (dt > 0) {
      const alpha = -(9.8 / arm) * Math.sin(theta) - (accSmooth / arm) * Math.cos(theta) - damping * omega;
      omega += alpha * dt;
      theta += omega * dt;
      theta = clamp(theta, -0.32, 0.32);
    }
    if (landed) { theta *= 0.85; omega *= 0.85; }
    pivot.rotation.z = theta;

    cable.scale.y = L;
    cable.position.y = -L / 2;
    rig.position.y = -L;

    // 4) коробка: на стропах или уже в слове
    if (!landed) {
      if (parcel.parent !== rig) rig.add(parcel);
      parcel.position.set(0, PARCEL_LOCAL_Y, 0);
      parcel.scale.set(1, 1, 1);
    } else {
      if (parcel.parent !== scene) scene.add(parcel);
      parcel.position.set(SLOT_X, 0, SLOT_Z);
      // лёгкое «приседание» при касании
      const k = range(p, P_LAND, P_LAND + 0.05);
      const squash = Math.sin(k * Math.PI) * 0.035;
      parcel.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
    }
    slotMark.material.opacity = 0.6 * (1 - range(p, P_LOWER[1] - 0.12, P_LAND));

    // 5) камера: медленный наезд и смещение к логотипу
    const k = easeInOut(range(p, 0.55, 1));
    const narrow = camera.aspect < 0.9;
    camTarget.set(lerp(narrow ? 2.5 : 3.5, narrow ? 0 : 0.8, k), lerp(11, narrow ? 1.2 : -0.6, k), 0);
    const dist = baseDist * lerp(1, narrow ? 0.98 : 0.74, k);
    camera.position.copy(camTarget).addScaledVector(camDir, dist);
    camera.lookAt(camTarget);

    onProgressText?.(range(p, P_LAND, 0.96));
  }

  function render(dt) {
    if (!stage.visible) return;
    update(dt);
    stage.renderer.render(scene, camera);
  }

  return { setProgress, render, stage };
}
