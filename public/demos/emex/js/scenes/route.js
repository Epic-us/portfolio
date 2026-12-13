/* =========================================================================
   СЦЕНЫ 2–5 — МАРШРУТ ДЕТАЛИ (главная 3D-история).
   Экран поделён: сверху 3D, снизу тёмная панель (линия маршрута,
   карточки этапов, бегущая строка).

   Сюжет:
     01 Автозавод: башенный кран берёт ящик с площадки слева,
        поворачивается на 180° и ставит его в зону отгрузки у причала
     02 Погрузка: погрузчик завозит ящик в контейнер, портальный кран
        ставит контейнер на корабль
     03 Море: корабль отходит, камера взлетает → 3D-карта, масштаб
        растёт, корабль идёт от берега у Амстердама до Петербурга
     04 Порт прибытия: кран ставит контейнер на тягач
     05 Трасса: снова карта, тягач быстро идёт до Москвы
     06 Склад: тягач у склада, двери открываются, камера влетает внутрь

   Диорама вытянута вдоль оси X. На время карты корабль/тягач в диораме
   незаметно «перескакивают» во вторую часть мира.
   Всё состояние — чистая функция прогресса p (0..1): прокрутка назад
   «отматывает» историю без ошибок.
   ========================================================================= */
import {
  THREE, createStage, box, clamp, lerp, range, keyframes, easeInOut, easeOut, smooth,
} from '../three-kit.js';
import { COLORS } from '../config.js';
import { t, onLangChange } from '../i18n.js';
import {
  makeContainer, makeCargo, makeForklift, makeSTS, makeShip, makeTruck, makeHub, makeFactory,
  makeTowerCrane, TOWER, CARGO_H, SHIP_SLOT_X, CL, CH, PIVOT_Y, SPREADER_H,
} from './route-props.js';
import { initMap } from './map.js';

/* ---------- таймлайн (доли прогресса секции) ---------- */
// Границы этапов для HUD и карточек: 01 завод, 02 погрузка, 03 море, 04 порт, 05 трасса, 06 склад
const STAGES = [0, 0.124, 0.315, 0.558, 0.68, 0.86, 1];

const T = {
  tower: { down: [0, 0.022], lift: [0.025, 0.045], slew: [0.045, 0.095], lower: [0.095, 0.112], up: [0.112, 0.124] },
  forkPick: 0.139,          // вилы подхватили ящик
  forkDrop: 0.178,          // ящик поставлен в контейнер
  doorsClose: [0.192, 0.212],
  crane1: { down: [0.2, 0.218], lift: [0.218, 0.238], move: [0.238, 0.275], lower: [0.275, 0.3], up: [0.3, 0.315] },
  depart: [0.315, 0.35],    // корабль отходит от причала
  mapSea: { in: [0.335, 0.36], run: [0.345, 0.54], out: [0.525, 0.55] },
  shipJump: 0.44,           // корабль в диораме «перескакивает» ко второму порту (карта закрывает кадр)
  arrive: [0.53, 0.558],
  crane2: { down: [0.558, 0.576], lift: [0.578, 0.6], move: [0.6, 0.635], lower: [0.635, 0.66], up: [0.66, 0.672] },
  drive1: [0.68, 0.712],
  mapRoad: { in: [0.7, 0.72], run: [0.71, 0.835], out: [0.825, 0.845] },
  truckJump: 0.77,
  drive2: [0.832, 0.875],
  doorsOpen: [0.885, 0.93],
  fade: [0.965, 1],
};

/* ---------- раскладка мира ---------- */
const CARGO_Z = 1.5;                // линия, по которой едет груз на суше
const TOWER_X = -3;                 // башенный кран завода
const PICK_X = TOWER_X - TOWER.R;   // площадка завода (слева от крана)
const DROP_X = TOWER_X + TOWER.R;   // зона отгрузки у причала (справа)
const CRANE1_X = 20, CRANE2_X = 170;
const SHIP_Z = -8;
const SHIP_X0 = CRANE1_X - SHIP_SLOT_X, SHIP_X1 = CRANE2_X - SHIP_SLOT_X;
const TRUCK_X0 = CRANE2_X, TRUCK_X1 = 252;

// портальный кран: длина троса под нужную высоту низа контейнера
const cableFor = (bottomY) => PIVOT_Y - SPREADER_H / 2 - CH - bottomY;
const DECK_Y = 1.4, TRAILER_Y = 1.4;
const L_PARK = 6, L_GROUND = cableFor(0), L_HIGH = cableFor(9), L_DECK = cableFor(DECK_Y);
// башенный кран
const towerCable = (bottomY) => TOWER.H - 0.4 - TOWER.HOOK - TOWER.SLING - CARGO_H - bottomY;
const LT_PARK = 3, LT_GROUND = towerCable(0), LT_HIGH = towerCable(5.5);

const easeIn = (x) => x * x;

/* ======================================================================= */
/*                              СЦЕНА                                      */
/* ======================================================================= */

export function initRoute(canvas) {
  const stage = createStage(canvas, { fog: [90, 300], fov: 34, shadowSize: 34 });
  const { scene, camera, sun } = stage;
  const SUN_OFFSET = new THREE.Vector3(-16, 30, 20);
  const map = initMap(document.getElementById('map-canvas'));

  // --- земля и море ---
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1200, 800), new THREE.MeshStandardMaterial({ color: COLORS.sea, roughness: 0.35, metalness: 0.1 }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.8; sea.receiveShadow = true;
  scene.add(sea);
  const land1 = box(110, 2, 60, COLORS.concrete, -10, -1, 27); // x: −65..45
  const land2 = box(220, 2, 60, COLORS.concrete, 260, -1, 27); // x: 150..370
  scene.add(land1, land2);
  // разметка причалов
  for (const [x0, x1] of [[-60, 44], [151, 370]]) scene.add(box(x1 - x0, 0.04, 0.3, COLORS.yellow, (x0 + x1) / 2, 0.02, -2.6, false));
  // дорога на втором берегу
  scene.add(box(170, 0.03, 4.4, 0x3a3a3a, 265, 0.015, CARGO_Z, false));
  for (let x = 185; x < 350; x += 6) scene.add(box(2.6, 0.04, 0.16, COLORS.white, x, 0.035, CARGO_Z, false));

  // --- объекты ---
  const factory = makeFactory();
  factory.position.set(PICK_X, 0, CARGO_Z);
  scene.add(factory);
  const tower = makeTowerCrane();
  tower.group.position.set(TOWER_X, 0, CARGO_Z);
  scene.add(tower.group);
  // зона отгрузки у причала
  scene.add(box(2.4, 0.03, 2.2, COLORS.yellow, DROP_X, 0.015, CARGO_Z, false));
  scene.add(box(2.0, 0.035, 1.8, COLORS.concrete, DROP_X, 0.02, CARGO_Z, false));

  const fork = makeForklift();
  scene.add(fork.group);
  const cargo = makeCargo();
  const container = makeContainer();
  scene.add(container);
  // свет внутри контейнера — включается, когда открываются двери
  const interior = new THREE.PointLight(0xfff3d6, 0, 6, 1.6);
  interior.position.set(-1.6, 2.1, 0);
  container.add(interior);
  const crane1 = makeSTS(CRANE1_X);
  const crane2 = makeSTS(CRANE2_X);
  scene.add(crane1.group, crane2.group);
  const ship = makeShip();
  ship.position.set(SHIP_X0, -0.8, SHIP_Z);
  scene.add(ship);
  const truck = makeTruck();
  scene.add(truck.group);
  const hub = makeHub();
  hub.position.set(262, 0, -6);
  scene.add(hub);

  // далёкий корабль на горизонте
  const far = makeShip();
  far.position.set(90, -0.8, -70); far.scale.setScalar(0.9);
  scene.add(far);

  /* ---------- DOM: линия маршрута, карточки, бегущая строка ---------- */
  const track = document.getElementById('route-track');
  const bar = document.getElementById('routebar');
  const ticker = document.getElementById('route-ticker');
  const stageNum = document.getElementById('route-stage-num');
  const statusEl = document.getElementById('route-status');
  const fadeEl = document.getElementById('route-fade');
  let cards = [], nodes = [], fill, tickerW = 1;

  function buildDom() {
    track.innerHTML = '';
    cards = [1, 2, 3, 4, 5, 6].map((n) => {
      const el = document.createElement('article');
      el.className = 'rcard';
      el.innerHTML = `<span class="rcard__n">0${n}</span><h3 class="rcard__t">${t(`route.s${n}.title`)}</h3>
        <p class="rcard__d">${t(`route.s${n}.text`)}</p>
        <div class="rcard__s mono"><span class="chip">${t(`route.s${n}.status`)}</span></div>`;
      track.appendChild(el);
      return el;
    });
    const names = t('route.nodes').split('|');
    bar.innerHTML = `<div class="rb-line"><i></i></div>` + names.map((nm, i) =>
      `<span class="rb-node" style="left:${(i / (names.length - 1)) * 100}%">${nm}</span>`).join('');
    nodes = [...bar.querySelectorAll('.rb-node')];
    fill = bar.querySelector('.rb-line i');
    ticker.innerHTML = Array(6).fill(`<span>${t('route.ticker').split(' • ').filter(Boolean).join('</span><span>')}</span>`).join('');
    requestAnimationFrame(() => { tickerW = ticker.scrollWidth / 6 || 1; });
    lastStage = -1;
    updateDom();
  }

  /* ---------- состояние ---------- */
  let p = 0, time = 0, lastStage = -1, mapOpacity = 0;
  const focus = new THREE.Vector3(), focusSmooth = new THREE.Vector3(), base = new THREE.Vector3(), tmp = new THREE.Vector3();
  let first = true;

  // погрузчик: x и высота вил (смотрит в +X, едет по линии CARGO_Z)
  const FORK_KEYS = [
    [0.000, { x: DROP_X - 4.8, f: -0.03 }],
    [0.124, { x: DROP_X - 4.8, f: -0.03 }],
    [0.137, { x: DROP_X - 1.65, f: -0.03 }],
    [0.147, { x: DROP_X - 1.65, f: 0.45 }],
    [0.172, { x: 16, f: 0.45 }],
    [0.178, { x: 16, f: 0.16 }],
    [0.192, { x: 11, f: 0.16 }],
  ];

  // камера: o — смещение от точки интереса, t — смещение взгляда,
  // a — насколько точка интереса «прибита» к якорю an (1 — статичный общий план)
  const K = (pp, o, tt = [0, 0, 0], a = 0, an = [0, 0, 0]) =>
    [pp, { ox: o[0], oy: o[1], oz: o[2], tx: tt[0], ty: tt[1], tz: tt[2], a, ax: an[0], ay: an[1], az: an[2] }];
  const ANCHOR = [-3, 6.5, CARGO_Z];
  const TOP = [0, 110, 34];          // вид сверху — им диорама «стыкуется» с картой
  const CAM_KEYS = [
    K(0.000, [1, 7, 44], [0, 0, 0], 1, ANCHOR),
    K(0.100, [1, 7, 44], [0, 0, 0], 1, ANCHOR),
    K(0.132, [4, 5.5, 15], [1, 1, 0], 0, ANCHOR),
    K(0.175, [-5, 5.5, 15], [1.5, 1, 0]),
    K(0.225, [20, 11, 36], [0, 5, -4]),
    K(0.300, [26, 13, 40], [-2, 3, -2]),
    K(0.325, [-6, 30, 44], [4, 0, -2]),
    K(0.350, TOP),
    K(0.535, TOP),
    K(0.565, [-24, 12, 36], [0, 5, 0]),
    K(0.670, [-26, 12, 36], [0, 3, 0]),
    K(0.688, [-8, 4.5, 13], [3, 1, 0]),
    K(0.705, [-4, 50, 30], [2, 0, 0]),
    K(0.720, TOP),
    K(0.830, TOP),
    K(0.860, [-10, 4.2, 12], [5, 1, 0]),
    K(0.900, [-13, 1.6, 0.01], [2, 0.6, 0]),
    K(1.000, [-1.5, 0.62, 0.01], [1, 0.55, 0]),
  ];

  const sway = (pp, a, b) => smooth(range(pp, a, a + 0.012)) * (1 - smooth(range(pp, b - 0.02, b)));

  function craneState(phases, zFrom, zTo, Lfrom, Lto) {
    // спуск → подъём → перенос → опускание → подъём пустого спредера
    let L = L_PARK, z = zFrom;
    if (p < phases.down[0]) L = L_PARK;
    else if (p < phases.lift[0]) L = lerp(L_PARK, Lfrom, easeInOut(range(p, ...phases.down)));
    else if (p < phases.move[0]) L = lerp(Lfrom, L_HIGH, easeInOut(range(p, ...phases.lift)));
    else if (p < phases.lower[0]) { L = L_HIGH; z = lerp(zFrom, zTo, easeInOut(range(p, ...phases.move))); }
    else if (p < phases.up[0]) { z = zTo; L = lerp(L_HIGH, Lto, easeInOut(range(p, ...phases.lower))); }
    else { z = zTo; L = lerp(Lto, L_PARK, easeInOut(range(p, ...phases.up))); }
    return { z, L };
  }

  function towerState() {
    // крюк над площадкой → спуск → подъём → поворот на 180° → опускание → крюк вверх
    const P = T.tower;
    let phi = Math.PI, L = LT_PARK;
    if (p < P.lift[0]) L = lerp(LT_PARK, LT_GROUND, easeInOut(range(p, ...P.down)));
    else if (p < P.slew[0]) L = lerp(LT_GROUND, LT_HIGH, easeInOut(range(p, ...P.lift)));
    else if (p < P.lower[0]) { L = LT_HIGH; phi = lerp(Math.PI, 0, easeInOut(range(p, ...P.slew))); }
    else if (p < P.up[0]) { phi = 0; L = lerp(LT_HIGH, LT_GROUND, easeInOut(range(p, ...P.lower))); }
    else { phi = 0; L = lerp(LT_GROUND, LT_PARK, easeInOut(range(p, ...P.up))); }
    return { phi, L };
  }

  function shipX() {
    if (p < T.depart[1]) return lerp(SHIP_X0, SHIP_X0 + 30, easeIn(range(p, ...T.depart)));
    if (p < T.shipJump) return SHIP_X0 + 30;
    return lerp(SHIP_X1 - 30, SHIP_X1, easeOut(range(p, ...T.arrive)));
  }

  function truckX() {
    if (p < T.truckJump) {
      const x = lerp(TRUCK_X0, TRUCK_X0 + 22, easeIn(range(p, ...T.drive1)));
      return { x, dist: x - TRUCK_X0 };
    }
    const x = lerp(TRUCK_X1 - 24, TRUCK_X1, easeOut(range(p, ...T.drive2)));
    return { x, dist: 22 + 640 + x - (TRUCK_X1 - 24) };
  }

  function update(dt) {
    time += dt;

    /* --- башенный кран завода --- */
    const tw = towerState();
    tower.set(tw.phi, tw.L, dt, sway(p, T.tower.lift[0], T.tower.lower[1]));

    /* --- погрузчик --- */
    const fk = keyframes(FORK_KEYS, p);
    fork.group.position.set(fk.x, 0, CARGO_Z);
    fork.carriage.position.y = fk.f;

    /* --- кран 1 --- */
    const c1 = craneState(T.crane1, CARGO_Z, SHIP_Z, L_GROUND, L_DECK);
    crane1.set(c1.z, c1.L, dt, sway(p, T.crane1.lift[0], T.crane1.lower[1]));
    /* --- корабль --- */
    ship.position.x = shipX();
    ship.rotation.x = Math.sin(time * 0.8) * 0.006;
    ship.rotation.z = Math.sin(time * 0.6) * 0.004;
    ship.position.y = -0.8 + Math.sin(time * 0.9) * 0.05;
    /* --- кран 2 --- */
    const c2 = craneState(T.crane2, SHIP_Z, CARGO_Z, L_DECK, cableFor(TRAILER_Y));
    crane2.set(c2.z, c2.L, dt, sway(p, T.crane2.lift[0], T.crane2.lower[1]));
    /* --- тягач: колёса вращаются пропорционально пути --- */
    const tr = truckX();
    truck.group.position.set(tr.x, 0, CARGO_Z);
    for (const w of truck.wheels) w.rotation.z = -tr.dist / truck.radius;

    /* --- кто несёт контейнер --- */
    let holder, local;
    if (p < T.crane1.lift[0]) { holder = scene; local = [CRANE1_X, 0, CARGO_Z]; }
    else if (p < T.crane1.up[0]) { holder = crane1.hang; local = [0, 0, 0]; }
    else if (p < T.crane2.lift[0]) { holder = ship; local = [SHIP_SLOT_X, 2.2, 0]; }
    else if (p < T.crane2.up[0]) { holder = crane2.hang; local = [0, 0, 0]; }
    else { holder = truck.group; local = [0, TRAILER_Y, 0]; }
    if (container.parent !== holder) holder.add(container);
    container.position.set(...local);
    // двери
    const open = p < T.doorsClose[0] ? 1 : p < T.doorsOpen[0]
      ? 1 - easeInOut(range(p, ...T.doorsClose))
      : easeInOut(range(p, ...T.doorsOpen));
    container.userData.setDoors(open);

    /* --- кто несёт груз (ящик) --- */
    let cHolder, cLocal;
    if (p < T.tower.lift[0]) { cHolder = scene; cLocal = [PICK_X, 0, CARGO_Z]; }
    else if (p < T.tower.up[0]) { cHolder = tower.hang; cLocal = [0, 0, 0]; }
    else if (p < T.forkPick) { cHolder = scene; cLocal = [DROP_X, 0, CARGO_Z]; }
    else if (p < T.forkDrop) { cHolder = fork.carriage; cLocal = [1.65, 0.04, 0]; }
    else { cHolder = container; cLocal = [-CL / 2 + 0.65, 0.2, 0]; }
    if (cargo.parent !== cHolder) cHolder.add(cargo);
    cargo.position.set(...cLocal);
    // в контейнере разворачиваем ящик «крестом» к дверям — его увидит камера в финале
    cargo.rotation.set(0, cHolder === container ? -Math.PI / 2 : 0, 0);
    interior.intensity = 14 * range(p, T.doorsOpen[0], T.doorsOpen[1]);

    /* --- камера следует за грузом --- */
    cargo.getWorldPosition(focus);
    if (first) { focusSmooth.copy(focus); first = false; }
    // пока кадр закрыт картой (или в финале) — без сглаживания, чтобы не было «пролёта» через мир
    const follow = p > 0.88 || mapOpacity > 0.98 ? 1 : 1 - Math.exp(-dt * 5);
    focusSmooth.lerp(focus, follow);
    const ck = keyframes(CAM_KEYS, p);
    base.copy(focusSmooth).lerp(tmp.set(ck.ax, ck.ay, ck.az), ck.a);
    // на узком экране отодвигаем камеру (кроме финального пролёта)
    const narrow = clamp(2.1 / Math.max(stage.width / stage.height, 0.5), 1, 2.6);
    const sc = lerp(narrow, 1, smooth(range(p, 0.86, 0.92)));
    camera.position.set(base.x + ck.ox * sc, base.y + ck.oy * sc, base.z + ck.oz * sc);
    tmp.set(base.x + ck.tx, base.y + ck.ty, base.z + ck.tz);
    camera.lookAt(tmp);

    // солнце и тени едут вместе с действием
    sun.target.position.copy(base);
    sun.position.copy(base).add(SUN_OFFSET);
  }

  /* --- карта: когда видна и какое плечо показывает --- */
  function updateMap() {
    const fade = (m) => smooth(range(p, ...m.in)) * (1 - smooth(range(p, ...m.out)));
    const seaO = fade(T.mapSea), roadO = fade(T.mapRoad);
    if (p < 0.62) map.setState(seaO, 'sea', range(p, ...T.mapSea.run));
    else map.setState(roadO, 'road', range(p, ...T.mapRoad.run));
    mapOpacity = Math.max(seaO, roadO);
  }

  /* --- HUD и нижняя панель --- */
  function stageIndex() {
    for (let i = STAGES.length - 2; i >= 0; i--) if (p >= STAGES[i]) return i;
    return 0;
  }
  function updateDom() {
    if (!cards.length) return;
    const i = stageIndex();
    // карточки стоят, пока идёт этап, и съезжают влево в последние 3% этапа
    const slide = i + easeInOut(range(p, STAGES[i + 1] - 0.035, STAGES[i + 1]));
    const cw = cards[0].offsetWidth;
    const maxShift = Math.max(0, track.scrollWidth - track.parentElement.offsetWidth);
    track.style.transform = `translate3d(${-Math.min(slide * cw, maxShift)}px,0,0)`;
    fill.style.width = (p * 100).toFixed(2) + '%';
    ticker.style.transform = `translate3d(${-((p * 4200) % tickerW)}px,0,0)`;
    fadeEl.style.opacity = range(p, ...T.fade);
    if (i !== lastStage) {
      lastStage = i;
      cards.forEach((c, k) => c.classList.toggle('is-active', k === i));
      nodes.forEach((n, k) => { n.classList.toggle('is-done', k <= i); n.classList.toggle('is-current', k === i); });
      stageNum.textContent = String(i + 1).padStart(2, '0');
      statusEl.textContent = t(`route.s${i + 1}.status`);
    }
  }

  function setProgress(v) { p = clamp(v); updateDom(); updateMap(); }

  function render(dt) {
    dt = Math.min(dt, 1 / 20);
    if (stage.visible) {
      update(dt);
      // пока карта полностью закрывает кадр, диораму не рисуем
      if (mapOpacity < 0.999) stage.renderer.render(scene, camera);
    }
    map.render(dt);
  }

  buildDom();
  onLangChange(buildDom);
  window.addEventListener('resize', () => requestAnimationFrame(() => { tickerW = ticker.scrollWidth / 6 || 1; updateDom(); }));
  updateMap();

  return { setProgress, render, stage };
}
