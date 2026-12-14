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

const cityGroup = new THREE.Group();
const wallTex = makeMatteTex('#252930', '#181b20', 4, 8);
const bldgMat = new THREE.MeshStandardMaterial({ map: wallTex, bumpMap: wallTex, bumpScale: 0.1, roughness: 0.92 });
const frameMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.9 });
const winLitMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
const winDarkMat = new THREE.MeshStandardMaterial({ color: 0x0c1017, roughness: 0.8 });

for (let i = 0; i < 16; i++) {
  const side = i % 2 === 0 ? -1 : 1;
  const zPos = 55 - Math.floor(i / 2) * 8.5;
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
const room = new THREE.Group();
const woodTex = makeMatteTex('#4a321f', '#332113', 3, 3);
const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, bumpMap: woodTex, bumpScale: 0.08, roughness: 0.85 });
const wallpaperTex = makeMatteTex('#2e2925', '#211d1a', 6, 4);
const rWallMat = new THREE.MeshStandardMaterial({ map: wallpaperTex, roughness: 0.92, side: THREE.DoubleSide });

const rFloor = new THREE.Mesh(new THREE.BoxGeometry(8, 0.2, 8), woodMat); rFloor.position.y = 0.05;
const rBack = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 0.2), rWallMat); rBack.position.set(0, 2, -4);
const rLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4, 8), rWallMat); rLeft.position.set(-4, 2, 0);
const rRight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4, 8), rWallMat); rRight.position.set(4, 2, 0);
const rCeil = new THREE.Mesh(new THREE.BoxGeometry(8, 0.2, 8), rWallMat); rCeil.position.set(0, 4, 0);
const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.18, 0.08), woodMat); plinth.position.set(0, 0.22, -3.86);

const bedGroup = new THREE.Group();
const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.4, 3.1), woodMat); bedFrame.position.y = 0.25;
const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 0.14), woodMat); headboard.position.set(0, 0.62, -1.5);
const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.24, 2.95), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.95 })); mattress.position.y = 0.52;
const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.55), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.95 })); pillow.position.set(0, 0.68, -1.1);
const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.26, 1.95), new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.95 })); blanket.position.set(0, 0.54, 0.45);
bedGroup.add(bedFrame, headboard, mattress, pillow, blanket);
bedGroup.position.set(2.5, 0.1, -2.0);

const deskGroup = new THREE.Group();
const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 1.15), woodMat); tableTop.position.y = 0.85;
for (let lx of [-1.1, 1.1]) {
  for (let lz of [-0.48, 0.48]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.82, 0.08), woodMat);
    leg.position.set(lx, 0.41, lz); deskGroup.add(leg);
  }
}

const plasticMat = new THREE.MeshStandardMaterial({ color: 0xd6d1c4, roughness: 0.85 });
const darkPlastic = new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.8 });

const pcCase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.82, 0.85), plasticMat); pcCase.position.set(0.85, 1.3, 0);
const cdDrive = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.02), darkPlastic); cdDrive.position.set(0.85, 1.55, 0.43);
const pwrLed = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: 0x00ff44 })); pwrLed.position.set(0.75, 1.15, 0.43);

const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.4), plasticMat); monStand.position.set(-0.2, 0.93, -0.1);
const monitorBody = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.72, 0.78), plasticMat); monitorBody.position.set(-0.2, 1.32, -0.12);

const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.04, 0.28), plasticMat); keyboard.position.set(-0.2, 0.91, 0.34);
const keysBlock = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.02, 0.22), darkPlastic); keysBlock.position.set(-0.2, 0.935, 0.34);
const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.18), plasticMat); mouse.position.set(0.36, 0.91, 0.34);
const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 14), new THREE.MeshStandardMaterial({ color: 0x8c2d19, roughness: 0.85 })); mug.position.set(-0.85, 0.97, 0.25);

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

const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.56), new THREE.MeshBasicMaterial({ map: icqTex }));
screenMesh.position.set(-0.2, 1.33, 0.28);
deskGroup.add(tableTop, pcCase, cdDrive, pwrLed, monStand, monitorBody, keyboard, keysBlock, mouse, mug, screenMesh);
deskGroup.position.set(-2.0, 0.1, -3.2);

const screenGlow = new THREE.PointLight(0x66ccff, 6, 6); screenGlow.position.set(-2.2, 1.4, -2.5);
const roomLamp = new THREE.PointLight(0xffb703, 12, 14); roomLamp.position.set(0, 3.6, 0);

room.add(rFloor, rBack, rLeft, rRight, rCeil, plinth, bedGroup, deskGroup, screenGlow, roomLamp);
scene.add(room);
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

const screamer = new THREE.Group();
const sFur = new THREE.MeshStandardMaterial({ color: 0x060606, roughness: 0.85 });
const sWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
const sRed = new THREE.MeshBasicMaterial({ color: 0x800000 });

const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.48, 24, 24), sFur);
const sEarL = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 10), sFur); sEarL.position.set(-0.28, 0.52, 0); sEarL.rotation.z = 0.25;
const sEarR = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 10), sFur); sEarR.position.set(0.28, 0.52, 0); sEarR.rotation.z = -0.25;

const sEyeGeo = new THREE.SphereGeometry(0.15, 14, 14); sEyeGeo.scale(0.85, 1.4, 0.4);
const sEyeL = new THREE.Mesh(sEyeGeo, sWhite); sEyeL.position.set(-0.18, 0.12, 0.42);
const sEyeR = new THREE.Mesh(sEyeGeo, sWhite); sEyeR.position.set(0.18, 0.12, 0.42);
const sPupL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), sFur); sPupL.position.set(-0.18, 0.12, 0.48);
const sPupR = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), sFur); sPupR.position.set(0.18, 0.12, 0.48);

const sMouth = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.16, 16), sRed); sMouth.rotation.x = Math.PI / 2; sMouth.position.set(0, -0.22, 0.38);
const sTeethT = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.08), sWhite); sTeethT.position.set(0, -0.1, 0.45);
const sTeethB = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.08), sWhite); sTeethB.position.set(0, -0.34, 0.45);

const sClawL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 1.2, 10), sFur); sClawL.position.set(-0.55, -0.3, 0.3); sClawL.rotation.x = Math.PI / 2.2;
const sClawR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 1.2, 10), sFur); sClawR.position.set(0.55, -0.3, 0.3); sClawR.rotation.x = Math.PI / 2.2;

screamer.add(sHead, sEarL, sEarR, sEyeL, sEyeR, sPupL, sPupR, sMouth, sTeethT, sTeethB, sClawL, sClawR);
screamer.visible = false;
scene.add(screamer);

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

function playJumpscareSound() {
  if (!actx) return;
  const t = actx.currentTime;
  [110, 145, 290, 580, 920].forEach(freq => {
    const o = actx.createOscillator(), gn = actx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(freq, t);
    o.frequency.linearRampToValueAtTime(freq * 1.4, t + 1.2);
    gn.gain.setValueAtTime(0.38, t); gn.gain.exponentialRampToValueAtTime(0.01, t + 1.4);
    o.connect(gn); gn.connect(actx.destination); o.start(t); o.stop(t + 1.45);
  });
}

const subEl = document.getElementById('sub');
const fadeEl = document.getElementById('fade');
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

  if (sec < 6) {
    const z = 54 - sec * 7.5;
    camera.position.set(0, 1.7 + Math.abs(Math.sin(t * 1.2)) * 0.06, z);
    camera.rotation.set(0, 0, Math.sin(t * 0.6) * 0.015);
    setSub('2000 год. Ночной город. Иду домой спать...', '#adb5bd');
  } else if (sec < 10.5) {
    roomLamp.intensity = 12;
    camera.position.lerp(new THREE.Vector3(2.5, 1.05, -2.0), 0.1);
    camera.rotation.set(0.3, -0.5, 1.3);
    setSub('Наконец-то кровать... Вырубаюсь...', '#8d99ae');
    if (sec > 8.5) fadeEl.style.opacity = '1';
  } else if (sec < 22) {
    fadeEl.style.opacity = '0';
    roomLamp.intensity = 2.0;
    camera.position.lerp(new THREE.Vector3(-2.2, 1.38, -1.85), 0.12);
    camera.rotation.set(-0.04, 0, 0);

    if (sec > 11.0 && !icq1) { icq1 = true; playICQSound(); drawICQScreen(1); setSub('Что за писк?! В ICQ кто-то пишет: «Пожалуйста, помоги мне!!»', '#ff4d4d'); }
    if (sec > 14.0 && !icq2) { icq2 = true; playICQSound(); drawICQScreen(2); setSub('Пишу в ответ: «Ты где?!»', '#90e0ef'); }
    if (sec > 16.5 && !icq3) { icq3 = true; playICQSound(); drawICQScreen(3); setSub('Ответ: «На окраине города, в западной части. Быстрее!»', '#ff4d4d'); }
    if (sec > 19.5 && !icq4) { icq4 = true; playICQSound(); drawICQScreen(4); setSub('«Ладно, я выхожу...»', '#ffd166'); }
  } else if (sec < 26.5) {
    setSub('Западная окраина города... Никого нет, только старый забор...', '#adb5bd');
    camera.position.set(0, 1.7, -65);
    camera.rotation.set(0, Math.sin((sec - 22) * 1.6) * 0.9, 0);
  } else {
    setSub('');
    camera.position.set(0, 1.7, -65);
    camera.rotation.set(0, Math.PI, 0);

    screamer.visible = true;
    const shakeX = (Math.random() - 0.5) * 0.14;
    const shakeY = (Math.random() - 0.5) * 0.14;
    screamer.position.set(shakeX, 1.72 + shakeY, -64.15);
    screamer.rotation.y = 0;

    if (!scarePlayed) {
      scarePlayed = true;
      playJumpscareSound();
      endLamp.color.setHex(0xff0000);
      endLamp.intensity = 45;
      document.getElementById('replayBtn').style.display = 'block';
    }
  }

  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
