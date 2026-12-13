/* =========================================================================
   ROUTE-PROPS — «реквизит» 3D-маршрута, собранный из примитивов:
   контейнер, груз, погрузчик, краны, корабль, тягач, самолёт, склад, автозавод.
   Используется и в диораме (route.js), и как метки на карте (map.js).
   ========================================================================= */
import { THREE, box, cyl, beam, lattice, makeParcel, canvasTexture, Pendulum } from '../three-kit.js';
import { COLORS } from '../config.js';

export const SHIP_SLOT_X = 5.8;     // место нашего контейнера на палубе (локально)
// контейнер
export const CL = 6, CH = 2.6, CW = 2.4;
// портальный кран
export const PIVOT_Y = 15.9, SPREADER_H = 0.36;

/* ======================================================================= */
/*                              ФАБРИКИ                                    */
/* ======================================================================= */

/** Морской контейнер: полый, с распашными дверями сзади (−X) */
export function makeContainer() {
  const g = new THREE.Group();
  const Y = COLORS.yellow;
  const t = 0.08;
  g.add(box(CL, 0.18, CW, COLORS.graphite, 0, 0.09, 0));          // пол
  g.add(box(CL, t, CW, Y, 0, CH - t / 2, 0));                     // крыша
  g.add(box(t, CH, CW, Y, CL / 2 - t / 2, CH / 2, 0));            // передняя стенка
  const sideTex = canvasTexture(1024, 440, (x, w, h) => {
    x.fillStyle = '#ffd20f'; x.fillRect(0, 0, w, h);
    // гофра
    for (let i = 0; i < 44; i++) { x.fillStyle = i % 2 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.08)'; x.fillRect(i * (w / 44), 0, w / 44, h); }
    x.fillStyle = '#111';
    x.font = '700 210px Oswald, "Arial Narrow", sans-serif';
    x.fillText('EMEX', 60, 300);
    x.font = '600 34px "JetBrains Mono", monospace';
    x.fillText('EMXU 000000 0', 64, 380);
  });
  const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.6 });
  for (const s of [1, -1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(CL, CH, t), [mat(Y), mat(Y), mat(Y), mat(Y), s > 0 ? sideMat : mat(Y), s > 0 ? mat(Y) : sideMat]);
    wall.position.set(0, CH / 2, s * (CW / 2 - t / 2));
    if (s < 0) wall.scale.x = -1; // чтобы надпись читалась и с обратной стороны
    wall.castShadow = wall.receiveShadow = true;
    g.add(wall);
  }
  // двери: две створки на петлях
  const doors = [];
  for (const s of [1, -1]) {
    const hinge = new THREE.Group();
    hinge.position.set(-CL / 2, 0, s * CW / 2);
    const leaf = box(t, CH - 0.1, CW / 2, COLORS.yellowDeep, 0, CH / 2, -s * CW / 4);
    hinge.add(leaf);
    // запорные штанги
    hinge.add(box(0.06, CH - 0.3, 0.06, COLORS.graphite, -0.07, CH / 2, -s * CW * 0.12));
    g.add(hinge);
    doors.push({ hinge, s });
  }
  g.userData.setDoors = (open) => { // 0 — закрыты, 1 — открыты
    for (const d of doors) d.hinge.rotation.y = d.s * open * 1.75;
  };
  return g;
}
export const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 });

/** Обычный контейнер-«массовка» */
const fillerColors = [COLORS.white, 0xcfcfca, COLORS.graphite, 0x9ea3a6, COLORS.white];
export function filler(i, x, y, z) {
  const c = box(CL, CH, CW, fillerColors[i % fillerColors.length], x, y + CH / 2, z);
  return c;
}

export const CARGO_SCALE = 0.34;
export const CARGO_H = 0.14 + 4 * CARGO_SCALE; // высота груза с поддоном

/** Груз: поддон + коробка Emex (уменьшенная копия той, что в hero) */
export function makeCargo() {
  const g = new THREE.Group();
  g.add(box(1.4, 0.14, 1.2, 0xc9c3b4, 0, 0.07, 0));
  const p = makeParcel(3.4, 4, 3, 0.8);
  p.scale.setScalar(CARGO_SCALE);
  p.position.y = 0.14;
  g.add(p);
  return g;
}

/** Колесо: шина + диск + спица (чтобы было видно вращение). Ось — Z. */
export function wheel(r, w) {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 20).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: COLORS.ink, roughness: 0.9 }));
  tire.castShadow = true;
  g.add(tire);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.6, r * 0.6, w + 0.04, 16).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: COLORS.steel, metalness: 0.4, roughness: 0.4 }));
  g.add(rim);
  g.add(box(r * 1.1, r * 0.16, w + 0.08, COLORS.graphite, 0, 0, 0, false));
  g.add(box(r * 0.16, r * 1.1, w + 0.08, COLORS.graphite, 0, 0, 0, false));
  return g;
}

/** Вилочный погрузчик, смотрит в +X. carriage.position.y — высота вил. */
export function makeForklift() {
  const g = new THREE.Group();
  g.add(box(2.0, 1.0, 1.3, COLORS.white, -0.35, 0.85, 0));              // корпус
  g.add(box(0.7, 1.1, 1.3, COLORS.graphite, -1.55, 0.9, 0));             // противовес
  g.add(box(0.72, 0.18, 1.32, COLORS.yellow, -1.55, 1.38, 0, false));    // жёлтая полоса
  g.add(box(0.5, 0.5, 0.6, COLORS.graphite, -0.6, 1.6, 0));              // сиденье
  for (const [x, z] of [[0.45, 0.58], [0.45, -0.58], [-1.2, 0.58], [-1.2, -0.58]]) g.add(box(0.07, 1.5, 0.07, COLORS.graphite, x, 2.05, z));
  g.add(box(1.8, 0.08, 1.3, COLORS.graphite, -0.38, 2.8, 0));            // защитная крыша
  for (const z of [0.42, -0.42]) g.add(box(0.12, 2.9, 0.12, COLORS.steel, 0.82, 1.45, z)); // мачта
  const carriage = new THREE.Group();
  carriage.add(box(0.1, 0.8, 1.05, COLORS.graphite, 0.95, 0.4, 0));
  for (const z of [0.3, -0.3]) carriage.add(box(1.3, 0.08, 0.14, COLORS.graphite, 1.65, 0, z));
  g.add(carriage);
  for (const [x, z] of [[0.45, 0.62], [0.45, -0.62], [-1.25, 0.6], [-1.25, -0.6]]) {
    const w = wheel(0.36, 0.3); w.position.set(x, 0.36, z); g.add(w);
  }
  return { group: g, carriage };
}

/** Портальный кран (STS): стрела вдоль Z, нависает над водой (−Z) */
export function makeSTS(cx) {
  const g = new THREE.Group();
  g.position.x = cx;
  const C = COLORS.graphite;
  for (const lx of [-3.5, 3.5]) {
    for (const lz of [-2.5, 6.5]) {
      g.add(box(0.6, 12.6, 0.6, C, lx, 6.3, lz));
      g.add(box(1.4, 0.6, 1.4, COLORS.steel, lx, 0.3, lz));
    }
    g.add(box(0.7, 0.7, 9.7, C, lx, 12.6, 2));
    g.add(beam([lx, 1.2, 6.5], [lx, 11.8, -2.5], 0.22, C));
  }
  for (const lz of [-2.5, 6.5]) g.add(box(7.6, 0.7, 0.7, C, 0, 12.6, lz));
  for (const bx of [-1.4, 1.4]) {
    g.add(box(0.5, 0.9, 34, C, bx, 16.9, -5));                           // стрела
    g.add(beam([bx * 2.5, 12.9, -2.5], [bx, 23, 2], 0.3, C));             // A-рама
    g.add(beam([bx * 2.5, 12.9, 6.5], [bx, 23, 2], 0.3, C));
    g.add(beam([bx, 23, 2], [bx, 17.3, -21], 0.1, C));                   // ванты
    g.add(beam([bx, 23, 2], [bx, 17.3, 11.5], 0.1, C));
  }
  g.add(box(3.4, 2.6, 5, COLORS.white, 0, 18.7, 9));                      // машинное отделение
  g.add(box(3.6, 0.3, 0.6, COLORS.yellow, 0, 17.5, -21.6, false));         // жёлтый торец стрелы

  const trolley = box(3.4, 0.8, 2.4, COLORS.yellow, 0, 16.3, 0);
  g.add(trolley);
  const pivot = new THREE.Group();
  g.add(pivot);
  const cables = [];
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 5), mat(0x222222));
    c.position.set(sx * 1.2, 0, sz * 0.8);
    pivot.add(c); cables.push(c);
  }
  const spreader = box(CL + 0.2, SPREADER_H, CW + 0.1, COLORS.graphite, 0, 0, 0);
  pivot.add(spreader);
  const hang = new THREE.Group(); // сюда цепляется контейнер
  pivot.add(hang);

  const pend = new Pendulum();
  function set(z, L, dt, swayWindow) {
    trolley.position.z = z;
    pivot.position.set(0, PIVOT_Y, z);
    const th = pend.step(dt, z, L + 1.5, 0.9, 0.18) * swayWindow;
    pivot.rotation.x = -th;
    for (const c of cables) { c.scale.y = L; c.position.y = -L / 2; }
    spreader.position.y = -L;
    hang.position.y = -L - SPREADER_H / 2 - CH;
  }
  return { group: g, hang, set };
}

/** Контейнеровоз. Начало координат — ватерлиния, нос в +X */
export function makeShip() {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-17, -2.6); shape.lineTo(13, -2.6); shape.lineTo(18.5, 2.2); shape.lineTo(-17.6, 2.2); shape.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(shape, { depth: 8, bevelEnabled: false });
  hullGeo.translate(0, 0, -4);
  const hull = new THREE.Mesh(hullGeo, mat(COLORS.graphite));
  hull.castShadow = hull.receiveShadow = true;
  g.add(hull);
  g.add(box(35.6, 0.3, 8.04, COLORS.white, 0.3, 1.6, 0, false));          // белая полоса
  g.add(box(4.2, 7, 7, COLORS.white, -13.4, 2.2 + 3.5, 0));                // надстройка
  g.add(box(4.25, 0.55, 7.05, COLORS.ink, -13.4, 8.1, 0, false));          // окна мостика
  g.add(box(1.4, 0.3, 9.6, COLORS.white, -11.9, 8.5, 0));                  // крылья мостика
  g.add(box(1.6, 2.4, 1.8, COLORS.graphite, -15, 10.9, 0));                // труба
  g.add(box(1.62, 0.4, 1.82, COLORS.yellow, -15, 11.6, 0, false));
  // контейнеры-«массовка»: 4 ряда по длине × 3 по ширине, 1–2 яруса
  const slots = [-6.6, -0.4, SHIP_SLOT_X, 12.0];
  let i = 0;
  for (const sx of slots) {
    for (const sz of [-2.5, 0, 2.5]) {
      const tiers = sx === SHIP_SLOT_X && sz === 0 ? 0 : 1 + ((i * 5) % 3 === 0 ? 1 : 0);
      for (let k = 0; k < tiers; k++) g.add(filler(i + k, sx, 2.2 + k * CH, sz));
      i++;
    }
  }
  return g;
}

/** Тягач с полуприцепом, смотрит в +X. Начало — центр прицепа на земле */
export function makeTruck() {
  const g = new THREE.Group();
  g.add(box(6.8, 0.3, 2.2, COLORS.graphite, 0, 1.25, 0));                  // рама прицепа
  g.add(box(0.2, 0.9, 2.0, COLORS.graphite, -3.2, 0.7, 0));                // задний отбойник
  g.add(box(3.6, 0.5, 2.2, COLORS.graphite, 4.6, 0.9, 0));                 // рама тягача
  g.add(box(1.9, 2.5, 2.4, COLORS.white, 5.5, 2.35, 0));                   // кабина
  g.add(box(0.05, 0.9, 2.1, COLORS.ink, 6.46, 2.85, 0, false));            // лобовое
  g.add(box(1.92, 0.2, 2.42, COLORS.yellow, 5.5, 1.35, 0, false));         // полоса
  g.add(box(1.6, 0.9, 2.3, COLORS.white, 5.3, 4.0, 0));                    // спойлер
  const wheels = [];
  for (const x of [-2.4, -1.4, 3.8, 5.6]) {
    for (const z of [1.0, -1.0]) {
      const w = wheel(0.52, 0.42);
      w.position.set(x, 0.52, z);
      g.add(w); wheels.push(w);
    }
  }
  return { group: g, wheels, radius: 0.52 };
}

/** Самолёт: пролетает над океаном как намёк на авиадоставку */
export function makePlane() {
  const g = new THREE.Group();
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 14, 16).rotateZ(Math.PI / 2), mat(COLORS.white));
  g.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), mat(COLORS.white));
  nose.scale.set(1.8, 1, 1); nose.position.x = 7; g.add(nose);
  g.add(box(3.2, 0.16, 17, COLORS.white, 0.6, -0.3, 0));
  g.add(box(2.2, 3, 0.18, COLORS.yellow, -6.2, 1.6, 0));
  g.add(box(1.8, 0.12, 6, COLORS.white, -6.3, 0.4, 0));
  for (const z of [3.2, -3.2]) g.add(cyl(0.45, 2, COLORS.graphite, 1.2, -0.9, z, 12).rotateZ(Math.PI / 2));
  g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return g;
}

/** Склад в конце маршрута */
export function makeHub() {
  const g = new THREE.Group();
  g.add(box(40, 10, 26, COLORS.white, 20, 5, 9));
  g.add(box(40.1, 1.2, 26.1, COLORS.yellow, 20, 8.6, 9, false));
  for (let i = 0; i < 5; i++) g.add(box(0.1, 4, 3.2, COLORS.graphite, -0.05, 2, -1 + i * 4.6, false)); // доки
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.2), new THREE.MeshBasicMaterial({
    map: canvasTexture(1024, 236, (x, w, h) => {
      x.fillStyle = '#111'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#ffd20f'; x.font = '700 150px Oswald, "Arial Narrow", sans-serif'; x.fillText('EMEX', 40, 180);
      x.fillStyle = '#f1f0eb'; x.font = '600 40px "JetBrains Mono", monospace'; x.fillText('WAREHOUSE', 560, 160);
    }),
  }));
  sign.position.set(-0.08, 6.6, 9); sign.rotation.y = -Math.PI / 2;
  g.add(sign);
  return g;
}

/** Склад: стеллажи с коробками (сейчас не используется, оставлен как заготовка) */
export function makeRacks() {
  const g = new THREE.Group();
  const C = COLORS.graphite;
  const x0 = -8.6, x1 = -7.4;
  for (const z of [-3.5, -0.5, 2.5, 5.5]) for (const x of [x0, x1]) g.add(box(0.1, 4.6, 0.1, C, x, 2.3, z));
  for (const y of [1.55, 3.05, 4.5]) for (const x of [x0, x1]) g.add(box(0.08, 0.12, 9.1, COLORS.yellow, x, y, 1));
  // коробки на полках (кроме места нашего груза)
  let i = 0;
  for (const y of [0, 1.61, 3.11]) {
    for (const z of [-2, 1, 4]) {
      i++;
      if (y === 1.61 && z === 1) continue;
      g.add(box(1.0, 0.14, 0.9, 0xc9c3b4, -8, y + 0.07, z));
      g.add(box(0.9, 0.8 + (i % 2) * 0.3, 0.8, i % 3 ? 0xd9cfb6 : COLORS.white, -8, y + 0.14 + (0.8 + (i % 2) * 0.3) / 2, z));
    }
  }
  return g;
}

/** Легковой автомобиль-«массовка» для площадки завода. Смотрит в +X */
export function makeCar(color) {
  const g = new THREE.Group();
  g.add(box(4.2, 0.75, 1.8, color, 0, 0.72, 0));
  g.add(box(2.2, 0.62, 1.62, color, -0.25, 1.4, 0));
  g.add(box(2.24, 0.42, 1.64, COLORS.ink, -0.25, 1.42, 0, false)); // стёкла
  for (const x of [1.35, -1.35]) for (const z of [0.82, -0.82]) {
    const w = wheel(0.36, 0.24); w.position.set(x, 0.36, z); g.add(w);
  }
  return g;
}

/**
 * Автозавод: цех с пилообразной крышей, труба, площадка с готовыми машинами
 * и ящиками на поддонах. Начало координат — центр площадки отгрузки.
 */
export function makeFactory() {
  const g = new THREE.Group();
  const W = COLORS.white, C = COLORS.graphite;
  // цех: x −20..−4 относительно площадки, вдоль берега
  g.add(box(16.5, 6, 12, W, -11.75, 3, 2));
  // пилообразная крыша (shed roof) — узнаваемый силуэт завода
  const tooth = new THREE.Shape();
  tooth.moveTo(0, 0); tooth.lineTo(2.75, 0); tooth.lineTo(0, 2.2); tooth.closePath();
  const toothGeo = new THREE.ExtrudeGeometry(tooth, { depth: 12, bevelEnabled: false });
  toothGeo.translate(0, 0, -6);
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(toothGeo, mat(i % 2 ? 0xe9e8e2 : W));
    m.position.set(-20 + i * 2.75, 6, 2);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    g.add(box(0.06, 2.1, 11.6, COLORS.ink, -20 + i * 2.75 + 0.04, 7.05, 2, false)); // световой фонарь
  }
  g.add(box(16.6, 0.5, 12.1, C, -11.75, 0.25, 2, false));                // цоколь
  g.add(box(4.5, 4.2, 0.1, C, -8, 2.1, 8.06, false));                // ворота
  g.add(box(4.6, 0.3, 0.12, COLORS.yellow, -8, 4.35, 8.08, false));
  g.add(cyl(0.7, 14, 0xcfcfca, -18, 7, -1.5, 16));                     // труба
  g.add(cyl(0.72, 0.6, COLORS.yellow, -18, 12.6, -1.5, 16));
  // готовые машины на площадке
  const colors = [COLORS.white, COLORS.graphite, 0xb9bcbe, COLORS.white, 0x6e7276];
  let k = 0;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    const car = makeCar(colors[k++ % colors.length]);
    car.position.set(-17 + c * 2.6, 0, 11 + r * 5);
    car.rotation.y = Math.PI / 2;
    g.add(car);
  }
  // ящики с деталями на поддонах возле точки захвата
  for (const [x, z, h] of [[-2.4, -1.2, 1.1], [-2.4, 1.6, 1.4], [2.6, -1.2, 1.2], [2.6, 1.8, 0.9], [-2.4, 4.4, 1.2]]) {
    g.add(box(1.4, 0.14, 1.2, 0xc9c3b4, x, 0.07, z));
    g.add(box(1.2, h, 1.0, 0xd9cfb6, x, 0.14 + h / 2, z));
  }
  // разметка площадки
  g.add(box(2.4, 0.03, 2.2, COLORS.yellow, 0, 0.015, 0, false));
  g.add(box(2.0, 0.035, 1.8, 0xdedcd5, 0, 0.02, 0, false));
  return g;
}

/**
 * Башенный кран, который поворачивается (slew) вокруг мачты.
 * set(φ, L, dt, sway): φ — угол поворота стрелы (0 — стрела смотрит в +X),
 * L — длина троса. Груз цепляется в .hang (начало — низ груза).
 */
export const TOWER = { H: 12.6, R: 11, HOOK: 0.5, SLING: 1.0 };
export function makeTowerCrane() {
  const g = new THREE.Group();
  const C = COLORS.graphite;
  const { H, R, HOOK, SLING } = TOWER;
  g.add(box(2.6, 0.6, 2.6, 0xcfcfca, 0, 0.3, 0));
  g.add(lattice([0, 0.6, 0], [0, H - 0.6, 0], 1.1, 10, C, 0.06));
  const slew = new THREE.Group();
  slew.position.y = H;
  g.add(slew);
  slew.add(box(1.5, 0.5, 1.5, C, 0, -0.25, 0));
  slew.add(box(1.4, 1.3, 1.4, COLORS.white, 0.2, -1.0, 1.2));                 // кабина
  slew.add(lattice([-4.5, 0.4, 0], [R + 2, 0.4, 0], 0.9, 14, C, 0.05));       // стрела
  slew.add(box(1.8, 1.4, 1.2, 0xcfcfca, -4, -0.4, 0));                        // противовес
  slew.add(lattice([0, 0, 0], [0, 3.2, 0], 0.8, 3, C, 0.05));                 // оголовок
  slew.add(beam([0, 3.2, 0], [R - 1, 0.8, 0], 0.06, C));
  slew.add(beam([0, 3.2, 0], [-4.4, 0.8, 0], 0.06, C));
  slew.add(box(0.2, 0.2, 0.94, COLORS.yellow, R + 1.95, 0.4, 0, false));
  slew.add(box(1, 0.35, 1, C, R, -0.25, 0));                                  // тележка
  const pivot = new THREE.Group();
  pivot.position.set(R, -0.4, 0);
  slew.add(pivot);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 5), mat(0x222222));
  pivot.add(cable);
  const rig = new THREE.Group();
  pivot.add(rig);
  rig.add(box(0.5, HOOK, 0.35, COLORS.yellow, 0, -HOOK / 2, 0));
  const hx = 0.5, hz = 0.42;
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) rig.add(beam([0, -HOOK, 0], [sx * hx, -HOOK - SLING, sz * hz], 0.03, 0x333333));
  const hang = new THREE.Group();
  hang.position.y = -HOOK - SLING - CARGO_H;
  rig.add(hang);

  const pend = new Pendulum();
  function set(phi, L, dt, sway) {
    slew.rotation.y = phi;
    const th = pend.step(dt, phi * R, L + HOOK + SLING + CARGO_H / 2, 0.8, 0.25) * sway;
    pivot.rotation.x = th;
    cable.scale.y = L; cable.position.y = -L / 2;
    rig.position.y = -L;
  }
  return { group: g, hang, set };
}
