import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070a);
scene.fog = new THREE.FogExp2(0x05070a, 0.022);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.05, 180);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);

function makeMatteTex(c1, c2, rx, ry) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = c1; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) {
    g.fillStyle = Math.random() > 0.5 ? c2 : 'rgba(255,255,255,0.04)';
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  return t;
}

scene.add(new THREE.HemisphereLight(0x283c54, 0x0d1014, 0.85));
const moon = new THREE.DirectionalLight(0x8bb8e8, 1.4);
moon.position.set(35, 65, 30); moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048);
scene.add(moon);

// Дорога и тротуары
const roadTex = makeMatteTex('#1b1d21', '#111215', 20, 40);
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(360, 360),
  new THREE.MeshStandardMaterial({ map: roadTex, bumpMap: roadTex, bumpScale: 0.12, roughness: 0.95 })
);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

const curbMat = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.95 });
const stripeMat = new THREE.MeshStandardMaterial({ color: 0x8a8d91, roughness: 0.9 });
for (let s = -12; s <= 12; s++) {
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 2.2), stripeMat);
  stripe.rotation.x = -Math.PI / 2; stripe.position.set(0, 0.01, s * 5);
  scene.add(stripe);
}

// 1. НОЧНОЙ ГОРОД (2000 год) — дома вдоль улицы
const cityGroup = new THREE.Group();
const wallTex = makeMatteTex('#252930', '#181b20', 4, 8);
const bldgMat = new THREE.MeshStandardMaterial({ map: wallTex, bumpMap: wallTex, bumpScale: 0.1, roughness: 0.92 });
const frameMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.9 });
const winLitMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
const winDarkMat = new THREE.MeshStandardMaterial({ color: 0x0c1017, roughness: 0.8 });

for (let i = 0; i < 12; i++) {
  const side = i % 2 === 0 ? -1 : 1;
  const zPos = 55 - Math.floor(i / 2) * 8.5;
  if (side === -1 && Math.abs(zPos - 14) < 6) continue; // оставляем место для дома с подъездом!
  const h = 11 + (i % 3) * 3.5;

  const curb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 8.5), curbMat);
  curb.position.set(side * 4.5, 0.11, zPos);
  cityGroup.add(curb);

  const bldg = new THREE.Mesh(new THREE.BoxGeometry(8, h, 7.6), bldgMat);
  bldg.position.set(side * 9.5, h / 2, zPos); bldg.castShadow = true; bldg.receiveShadow = true;
  cityGroup.add(bldg);

  for (let floor = 1; floor <= 3; floor++) {
    for (let w = -1; w <= 1; w += 2) {
      const winGrp = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.7, 1.3), frameMat);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 1.45), curbMat); sill.position.y = -0.85;
      const isLit = (i + floor + w) % 4 === 0;
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), isLit ? winLitMat : winDarkMat);
      glass.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      glass.position.x = side > 0 ? -0.09 : 0.09;
      winGrp.add(frame, sill, glass);
      winGrp.position.set(side * 5.48, floor * 3.1, zPos + w * 1.8);
      cityGroup.add(winGrp);
    }
  }
}

for (let f = 0; f < 4; f++) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 5.5), frameMat);
  pole.position.set(-4.6, 2.75, 50 - f * 11);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.08), frameMat);
  arm.position.set(-4.2, 5.45, 50 - f * 11);
  const lamp = new THREE.PointLight(0xffb703, 18, 20, 1.5); lamp.position.set(-3.9, 5.2, 50 - f * 11);
  cityGroup.add(pole, arm, lamp);
}
scene.add(cityGroup);

// 2. ЖИЛОЙ ДОМ С ПОДЪЕЗДОМ, ЛЕСТНИЦЕЙ И КВАРТИРОЙ НА 2-М ЭТАЖЕ (слева от дороги, x = -11, z = 14)
const aptBuilding = new THREE.Group();
const concreteTex = makeMatteTex('#33383d', '#222529', 6, 6);
const concreteMat = new THREE.MeshStandardMaterial({ map: concreteTex, bumpMap: concreteTex, bumpScale: 0.12, roughness: 0.92, side: THREE.DoubleSide });
const stairsMat = new THREE.MeshStandardMaterial({ color: 0x454a50, roughness: 0.95 });

// Фасад дома с входом в подъезд (x = -6.0 в мировых координатах, проём по центру z = 14)
const facadeL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 12, 4.5), bldgMat); facadeL.position.set(5, 6, -3.25);
const facadeR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 12, 4.5), bldgMat); facadeR.position.set(5, 6, 3.25);
const facadeTop = new THREE.Mesh(new THREE.BoxGeometry(0.5, 9.2, 2.0), bldgMat); facadeTop.position.set(5, 7.4, 0);
const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 2.6), curbMat); canopy.position.set(5.8, 2.9, 0);
const porchLight = new THREE.PointLight(0xffcf70, 14, 12); porchLight.position.set(5.5, 2.7, 0);

// Стены и пол первого этажа подъезда
const hallFloor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 11), concreteMat); hallFloor.position.set(0, 0.05, 0);
const hallWallL = new THREE.Mesh(new THREE.BoxGeometry(10, 8, 0.3), concreteMat); hallWallL.position.set(0, 4, -5.3);
const hallWallR = new THREE.Mesh(new THREE.BoxGeometry(10, 8, 0.3), concreteMat); hallWallR.position.set(0, 4, 5.3);
const hallBack = new THREE.Mesh(new THREE.BoxGeometry(0.3, 8, 11), concreteMat); hallBack.position.set(-5, 4, 0);
const hallLamp = new THREE.PointLight(0xd8e2dc, 10, 14); hallLamp.position.set(2, 3.2, 0);

// Почтовые ящики на стене подъезда
const mailBox = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.1, 1.4), new THREE.MeshStandardMaterial({ color: 0x2b4c6f, roughness: 0.7 }));
mailBox.position.set(2.5, 1.5, -5.0);

// Лестничный марш на 2-й этаж (подъём по Y от 0 до 3.5)
for (let st = 0; st < 14; st++) {
  const step = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.25, 2.2), stairsMat);
  step.position.set(1.2 - st * 0.32, 0.12 + st * 0.25, 0);
  aptBuilding.add(step);
}

// Лестничная площадка 2-го этажа и входная дверь в квартиру
const landing2 = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.25, 10.6), concreteMat);
landing2.position.set(-3.2, 3.5, 0);
const doorFrameL = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.6, 0.25), concreteMat); doorFrameL.position.set(-3.2, 5.3, -2.5);
const doorFrameR = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.6, 0.25), concreteMat); doorFrameR.position.set(-4.0, 5.3, -2.5);

aptBuilding.add(facadeL, facadeR, facadeTop, canopy, porchLight, hallFloor, hallWallL, hallWallR, hallBack, hallLamp, mailBox, landing2, doorFrameL, doorFrameR);
aptBuilding.position.set(-11, 0, 14);
scene.add(aptBuilding);

// КВАРТИРА ГЕРОЯ НА 2-М ЭТАЖЕ (внутри здания: x = -14.2, y = 3.6, z = 8.5)
const woodTex = makeMatteTex('#4a321f', '#332113', 3, 3);
const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, bumpMap: woodTex, bumpScale: 0.08, roughness: 0.85 });
const wallpaperTex = makeMatteTex('#2e2925', '#211d1a', 6, 4);
const rWallMat = new THREE.MeshStandardMaterial({ map: wallpaperTex, roughness: 0.92, side: THREE.DoubleSide });

const room = new THREE.Group();
const rFloor = new THREE.Mesh(new THREE.BoxGeometry(7, 0.2, 7), woodMat); rFloor.position.y = 0;
const rBack = new THREE.Mesh(new THREE.BoxGeometry(7, 3.8, 0.2), rWallMat); rBack.position.set(0, 1.9, -3.5);
const rLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.8, 7), rWallMat); rLeft.position.set(-3.5, 1.9, 0);
const rRight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.8, 7), rWallMat); rRight.position.set(3.5, 1.9, 0);
const rCeil = new THREE.Mesh(new THREE.BoxGeometry(7, 0.2, 7), rWallMat); rCeil.position.set(0, 3.8, 0);

// Кровать в квартире
const bedGroup = new THREE.Group();
const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.4, 3.0), woodMat); bedFrame.position.y = 0.25;
const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 0.14), woodMat); headboard.position.set(0, 0.6, -1.45);
const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.22, 2.85), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.95 })); mattress.position.y = 0.5;
const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.15, 0.5), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.95 })); pillow.position.set(0, 0.65, -1.05);
const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.24, 1.85), new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.95 })); blanket.position.set(0, 0.52, 0.42);
bedGroup.add(bedFrame, headboard, mattress, pillow, blanket);
bedGroup.position.set(2.1, 0.1, -1.7);

// Компьютерный стол 2000 года с ICQ в квартире
const deskGroup = new THREE.Group();
const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.1), woodMat); tableTop.position.y = 0.85;
for (let lx of [-1.0, 1.0]) {
  for (let lz of [-0.45, 0.45]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.82, 0.08), woodMat);
    leg.position.set(lx, 0.41, lz); deskGroup.add(leg);
  }
}
const plasticMat = new THREE.MeshStandardMaterial({ color: 0xd6d1c4, roughness: 0.85 });
const darkPlastic = new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.8 });

const pcCase = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.8, 0.82), plasticMat); pcCase.position.set(0.8, 1.29, 0);
const cdDrive = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.02), darkPlastic); cdDrive.position.set(0.8, 1.54, 0.42);
const monitorBody = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.7, 0.75), plasticMat); monitorBody.position.set(-0.2, 1.31, -0.1);
const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.26), plasticMat); keyboard.position.set(-0.2, 0.91, 0.34);
const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.18), plasticMat); mouse.position.set(0.35, 0.91, 0.34);

const icqCanvas = document.createElement('canvas'); icqCanvas.width = 512; icqCanvas.height = 384;
const icqCtx = icqCanvas.getContext('2d');
const icqTex = new THREE.CanvasTexture(icqCanvas);

function drawICQScreen(step) {
  icqCtx.fillStyle = '#008080'; icqCtx.fillRect(0, 0, 512, 384);
  icqCtx.fillStyle = '#c0c0c0'; icqCtx.fillRect(45, 25, 422, 320);
  icqCtx.fillStyle = '#000080'; icqCtx.fillRect(49, 29, 414, 28);
  icqCtx.fillStyle = '#fff'; icqCtx.font = 'bold 18px monospace';
  icqCtx.fillText('ICQ 2000b - Сообщение (UIN: 7491028)', 58, 49);
  icqCtx.fillStyle = '#00ff44'; icqCtx.beginPath(); icqCtx.arc(445, 43, 8, 0, Math.PI * 2); icqCtx.fill();

  icqCtx.fillStyle = '#fff'; icqCtx.fillRect(55, 66, 402, 220);
  icqCtx.font = 'bold 20px monospace';
  if (step >= 1) {
    icqCtx.fillStyle = '#b30000'; icqCtx.fillText('Неизвестный [23:58]:', 65, 98);
    icqCtx.fillStyle = '#000'; icqCtx.fillText('Пожалуйста, помоги мне!!', 65, 126);
  }
  if (step >= 2) {
    icqCtx.fillStyle = '#0044aa'; icqCtx.fillText('Ты [23:59]: Где ты?!', 65, 166);
  }
  if (step >= 3) {
    icqCtx.fillStyle = '#b30000'; icqCtx.fillText('Неизвестный [23:59]:', 65, 206);
    icqCtx.fillText('Западная окраина города. Быстрее!', 65, 234);
  }
  if (step >= 4) {
    icqCtx.fillStyle = '#006600'; icqCtx.fillText('Ты [00:00]: Ладно, я выхожу.', 65, 272);
  }
  icqTex.needsUpdate = true;
}
drawICQScreen(0);

const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.54), new THREE.MeshBasicMaterial({ map: icqTex }));
screenMesh.position.set(-0.2, 1.32, 0.28);
deskGroup.add(tableTop, pcCase, cdDrive, monitorBody, keyboard, mouse, screenMesh);
deskGroup.position.set(-1.7, 0.1, -2.7);

const roomLamp = new THREE.PointLight(0xffb703, 12, 14); roomLamp.position.set(0, 3.4, 0);
room.add(rFloor, rBack, rLeft, rRight, rCeil, bedGroup, deskGroup, roomLamp);
room.position.set(-14.2, 3.6, 8.2);
scene.add(room);

// 3. ЗАПАДНАЯ ОКРАИНА ГОРОДА (z = -65)
const outskirts = new THREE.Group();
for (let f = -7; f <= 7; f++) {
  const plank = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.3, 0.08), woodMat);
  plank.position.set(f * 1.6, 1.15, -8);
  outskirts.add(plank);
}
const railTop = new THREE.Mesh(new THREE.BoxGeometry(24, 0.14, 0.1), woodMat); railTop.position.set(0, 1.8, -7.92);
const railBot = new THREE.Mesh(new THREE.BoxGeometry(24, 0.14, 0.1), woodMat); railBot.position.set(0, 0.6, -7.92);
const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.15, 14), new THREE.MeshStandardMaterial({ color: 0x4a2511, roughness: 0.9 }));
barrel.position.set(2.8, 0.58, -6.8);
const endLamp = new THREE.PointLight(0xff9e00, 18, 22, 1.5); endLamp.position.set(-4, 4.5, -4);
outskirts.add(railTop, railBot, barrel, endLamp);
outskirts.position.set(0, 0, -65);
scene.add(outskirts);

// Звуки: шаги в подъезде, "О-о!" из ICQ и страшный скример
let actx = null;
function unlockAudio() {
  if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === 'suspended') actx.resume();
}
window.addEventListener('pointerdown', unlockAudio);
window.addEventListener('keydown', unlockAudio);

function playICQSound() {
  if (!actx) return;
  const t = actx.currentTime;
  const o = actx.createOscillator(), gn = actx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(520, t); o.frequency.setValueAtTime(680, t + 0.14);
  gn.gain.setValueAtTime(0.3, t); gn.gain.exponentialRampToValueAtTime(0.01, t + 0.35);
  o.connect(gn); gn.connect(actx.destination); o.start(t); o.stop(t + 0.36);
}

function playScaryScream() {
  if (!actx) return;
  const t = actx.currentTime;
  // Резкий низкий удар + пронзительный визг
  const sub = actx.createOscillator(), subG = actx.createGain();
  sub.type = 'sawtooth'; sub.frequency.setValueAtTime(85, t); sub.frequency.exponentialRampToValueAtTime(18, t + 1.4);
  subG.gain.setValueAtTime(0.8, t); subG.gain.exponentialRampToValueAtTime(0.01, t + 1.5);
  sub.connect(subG); subG.connect(actx.destination); sub.start(t); sub.stop(t + 1.5);

  [320, 480, 740, 1180, 1650].forEach((freq, idx) => {
    const o = actx.createOscillator(), gn = actx.createGain();
    o.type = idx % 2 === 0 ? 'sawtooth' : 'square';
    o.frequency.setValueAtTime(freq, t);
    o.frequency.linearRampToValueAtTime(freq * 1.45, t + 0.4);
    o.frequency.linearRampToValueAtTime(freq * 0.85, t + 1.5);
    gn.gain.setValueAtTime(0.35, t); gn.gain.exponentialRampToValueAtTime(0.005, t + 1.6);
    o.connect(gn); gn.connect(actx.destination); o.start(t); o.stop(t + 1.65);
  });
}

const subEl = document.getElementById('sub');
const fadeEl = document.getElementById('fade');
const screamerOverlay = document.getElementById('screamerOverlay');
const screamerImg = document.getElementById('screamerImg');

function setSub(txt, col) {
  if (!txt) { subEl.style.display = 'none'; return; }
  subEl.style.display = 'block'; subEl.style.color = col || '#fff'; subEl.innerText = txt;
}

const startTime = performance.now();
let icq1 = false, icq2 = false, icq3 = false, icq4 = false, scarePlayed = false;

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

function animate(now) {
  requestAnimationFrame(animate);
  const sec = (now - startTime) / 1000;
  const t = now * 0.01;
  camera.rotation.order = 'YXZ';

  // ЭТАП 1 (0 - 5 сек): Идёт по улице к своему подъезду (до z = 14)
  if (sec < 5) {
    const z = 54 - sec * 8.0;
    camera.position.set(0, 1.7 + Math.abs(Math.sin(t * 1.2)) * 0.06, z);
    camera.rotation.set(0, 0, Math.sin(t * 0.6) * 0.015);
    setSub('2000 год. Ночной город. Подхожу к своему дому...', '#adb5bd');
  }
  // ЭТАП 2 (5 - 8.5 сек): Заходит в подъезд (x от 0 до -9.8, z = 14)
  else if (sec < 8.5) {
    const p = (sec - 5) / 3.5;
    camera.position.set(-p * 9.8, 1.7 + Math.abs(Math.sin(t * 1.2)) * 0.05, 14);
    camera.rotation.set(0, Math.PI / 2, 0);
    setSub('Захожу в подъезд...', '#adb5bd');
  }
  // ЭТАП 3 (8.5 - 12 сек): Поднимается по лестнице на 2-й этаж и входит в квартиру
  else if (sec < 12) {
    const p = (sec - 8.5) / 3.5;
    if (p < 0.6) {
      const sp = p / 0.6;
      camera.position.set(-9.8 - sp * 4.4, 1.7 + sp * 3.6, 14);
      camera.rotation.set(0.15, Math.PI / 2, 0);
      setSub('Поднимаюсь по лестнице на второй этаж...', '#adb5bd');
    } else {
      const sp = (p - 0.6) / 0.4;
      camera.position.set(-14.2, 5.3, 14 - sp * 5.2);
      camera.rotation.set(0, 0, 0);
      setSub('Открываю дверь и захожу в квартиру...', '#fff');
    }
  }
  // ЭТАП 4 (12 - 16 сек): Ложится в кровать в квартире и засыпает
  else if (sec < 16) {
    roomLamp.intensity = 12;
    camera.position.lerp(new THREE.Vector3(-12.1, 4.65, 6.5), 0.12);
    camera.rotation.set(0.3, -0.5, 1.3);
    setSub('Ложусь спать... Вырубаюсь...', '#8d99ae');
    if (sec > 14.2) fadeEl.style.opacity = '1';
  }
  // ЭТАП 5 (16 - 27.5 сек): Резко просыпается от ICQ и садится за стол с компом
  else if (sec < 27.5) {
    fadeEl.style.opacity = '0';
    roomLamp.intensity = 2.0;
    camera.position.lerp(new THREE.Vector3(-15.9, 4.98, 6.8), 0.14);
    camera.rotation.set(-0.04, 0, 0);

    if (sec > 16.5 && !icq1) { icq1 = true; playICQSound(); drawICQScreen(1); setSub('Что за звук?! В ICQ пишут: «Пожалуйста, помоги мне!!»', '#ff4d4d'); }
    if (sec > 19.5 && !icq2) { icq2 = true; playICQSound(); drawICQScreen(2); setSub('Отвечаю: «Где ты?!»', '#90e0ef'); }
    if (sec > 22.0 && !icq3) { icq3 = true; playICQSound(); drawICQScreen(3); setSub('Ответ: «Западная окраина города. Быстрее!»', '#ff4d4d'); }
    if (sec > 25.0 && !icq4) { icq4 = true; playICQSound(); drawICQScreen(4); setSub('«Ладно, я выхожу...»', '#ffd166'); }
  }
  // ЭТАП 6 (27.5 - 32 сек): Приехал на западную окраину города, оглядывается
  else if (sec < 32) {
    setSub('Западная окраина города... Никого нет...', '#adb5bd');
    camera.position.set(0, 1.7, -65);
    camera.rotation.set(0, Math.sin((sec - 27.5) * 1.6) * 0.9, 0);
  }
  // ЭТАП 7 (32+ сек): ОБОРАЧИВАЕТСЯ — РЕЗКИЙ СКРИМЕР С ТВОИМ ФОТО!
  else {
    setSub('');
    camera.position.set(0, 1.7, -65);
    camera.rotation.set(0, Math.PI, 0);

    screamerOverlay.style.display = 'flex';
    const sx = (Math.random() - 0.5) * 34;
    const sy = (Math.random() - 0.5) * 34;
    screamerImg.style.transform = `translate(${sx}px, ${sy}px) scale(1.08)`;

    if (!scarePlayed) {
      scarePlayed = true;
      playScaryScream();
      document.getElementById('replayBtn').style.display = 'block';
    }
  }

  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
