import * as THREE from 'three';

const mount = document.querySelector('#game');
const speedEl = document.querySelector('#speed');
const timeEl = document.querySelector('#time');
const startScreen = document.querySelector('#startScreen');
const startButton = document.querySelector('#startButton');
const mapCanvas = document.querySelector('#map');
const mapCtx = mapCanvas.getContext('2d');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x79bde6);
scene.fog = new THREE.Fog(0x79bde6, 90, 230);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 400);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff3ff, 0x7a8b52, 2.2));
const sun = new THREE.DirectionalLight(0xfff1c4, 3);
sun.position.set(-60, 90, 40);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -120;
sun.shadow.camera.right = 120;
sun.shadow.camera.top = 120;
sun.shadow.camera.bottom = -120;
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(260, 260),
  new THREE.MeshStandardMaterial({ color: 0x6f9d62, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const roadPositions = [-80, -40, 0, 40, 80];
const blockSize = 40;

for (const x of roadPositions) {
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 260),
    new THREE.MeshStandardMaterial({ color: 0x3d4346, roughness: 0.9 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(x, 0.012, 0);
  road.receiveShadow = true;
  scene.add(road);
  addRoadMarkings(x, true);
}
for (const z of roadPositions) {
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 13),
    new THREE.MeshStandardMaterial({ color: 0x3d4346, roughness: 0.9 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.014, z);
  road.receiveShadow = true;
  scene.add(road);
  addRoadMarkings(z, false);
}

function addRoadMarkings(pos, vertical) {
  const mat = new THREE.MeshBasicMaterial({ color: 0xe9e3cb });
  for (let i = -120; i <= 120; i += 12) {
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(vertical ? 0.25 : 5, vertical ? 5 : 0.25), mat);
    mark.rotation.x = -Math.PI / 2;
    mark.position.set(vertical ? pos : i, 0.025, vertical ? i : pos);
    scene.add(mark);
  }
}

const buildingColors = [0xd9ab82, 0xc8bfc0, 0xb5c5bd, 0xe2cda8, 0xbba08d, 0x9eafb8];
for (let gx = -2; gx < 2; gx++) {
  for (let gz = -2; gz < 2; gz++) {
    const cx = gx * blockSize + 20;
    const cz = gz * blockSize + 20;
    for (let n = 0; n < 3; n++) {
      const ox = (n % 2 ? -7 : 7) + (Math.random() - 0.5) * 3;
      const oz = (n < 2 ? -7 : 7) + (Math.random() - 0.5) * 3;
      addBuilding(cx + ox, cz + oz, 8 + Math.random() * 4, 8 + Math.random() * 5, 5 + Math.random() * 12);
    }
  }
}

function addBuilding(x, z, w, d, h) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: buildingColors[Math.floor(Math.random() * buildingColors.length)], roughness: 0.82 })
  );
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const windowMat = new THREE.MeshStandardMaterial({ color: 0x26384a, roughness: 0.35 });
  for (let yy = 3; yy < h - 1; yy += 3) {
    for (let xx = -w / 2 + 2; xx < w / 2 - 1; xx += 3) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.25), windowMat);
      win.position.set(xx, yy, d / 2 + 0.01);
      group.add(win);
    }
  }
  group.position.set(x, 0, z);
  scene.add(group);
}

// A few recognizable Dhaka-style street details.
addShop(-16, -8, 'চা');
addShop(16, 32, 'মোড়');
addRickshaw(0, 8, 0x187d52);
addRickshaw(-40, -30, 0xe05a3f);

function addShop(x, z, label) {
  const shop = new THREE.Mesh(
    new THREE.BoxGeometry(12, 4, 7),
    new THREE.MeshStandardMaterial({ color: 0x5b8f73 })
  );
  shop.position.set(x, 2, z); shop.castShadow = true; scene.add(shop);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(7, 1.2, 0.15), new THREE.MeshBasicMaterial({ color: 0xf8ca58 }));
  sign.position.set(x, 3.2, z + 3.58); scene.add(sign);
}

function addRickshaw(x, z, color) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1, 3.3), new THREE.MeshStandardMaterial({ color }));
  base.position.y = 0.8; base.castShadow = true; group.add(base);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.15, 2.8), new THREE.MeshStandardMaterial({ color: 0xeee3bd }));
  canopy.position.y = 2.2; group.add(canopy);
  for (const px of [-1.25, 1.25]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.12, 16), new THREE.MeshStandardMaterial({ color: 0x222222 }));
    wheel.rotation.z = Math.PI / 2; wheel.position.set(px, 0.65, 0); group.add(wheel);
  }
  group.position.set(x, 0, z); scene.add(group);
}

function makeCar() {
  const group = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: 0xf06445, metalness: 0.25, roughness: 0.45 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 6.2), paint);
  body.position.y = 1.05; body.castShadow = true; group.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.25, 3.1), new THREE.MeshStandardMaterial({ color: 0x24384a, metalness: 0.2, roughness: 0.25 }));
  cabin.position.set(0, 2.05, -0.45); cabin.castShadow = true; group.add(cabin);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.82, 2.7), new THREE.MeshStandardMaterial({ color: 0x9fd1df, transparent: true, opacity: 0.72 }));
  glass.position.set(0, 2.12, -0.45); group.add(glass);
  for (const x of [-1.75, 1.75]) for (const z of [-2, 2]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.5, 20), new THREE.MeshStandardMaterial({ color: 0x171717 }));
    wheel.rotation.z = Math.PI / 2; wheel.position.set(x, 0.72, z); wheel.castShadow = true; group.add(wheel);
  }
  return group;
}

const car = makeCar(); car.position.set(-80, 0, 0); scene.add(car);

const traffic = [];
function addTrafficCar(x, z, axis, color) {
  const vehicle = makeCar();
  vehicle.scale.setScalar(0.78);
  vehicle.traverse(o => { if (o.isMesh && o.material && o.material.color && o.geometry.type === 'BoxGeometry') o.material = o.material.clone(); });
  vehicle.children.forEach(o => { if (o.geometry && o.geometry.type === 'BoxGeometry' && o.position.y === 1.05) o.material.color.setHex(color); });
  vehicle.position.set(x, 0, z);
  if (axis === 'z') vehicle.rotation.y = Math.PI / 2;
  traffic.push({ group: vehicle, axis, speed: 5 + Math.random() * 5, dir: Math.random() > 0.5 ? 1 : -1 });
  scene.add(vehicle);
}
addTrafficCar(-80, 38, 'z', 0x2f80ed);
addTrafficCar(40, -82, 'z', 0xf6c445);
addTrafficCar(82, 38, 'x', 0xf3f4ec);
addTrafficCar(-38, -82, 'x', 0x1d9b69);
addTrafficCar(0, 82, 'z', 0xa855f7);

const keys = {};
let started = false;
let speed = 0;
let heading = 0;
let elapsed = 0;

startButton.addEventListener('click', () => { started = true; startScreen.style.display = 'none'; });
window.addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'KeyR') resetCar(); });
window.addEventListener('keyup', e => { keys[e.code] = false; });

document.querySelectorAll('.mobile-controls button').forEach(button => {
  const code = button.dataset.key;
  button.addEventListener('pointerdown', e => { e.prevent.prevent(); keys[code] = true; button.setPointerCapture(e.pointerId); });
  button.addEventListener('pointerup', () => { keys[code] = false; });
  button.addEventListener('pointercancel', () => { keys[code] = false; });
});

function resetCar() { car.position.set(-80, 0, 0); heading = 0; speed = 0; car.rotation.set(0, 0, 0); }

function isOnRoad(pos) {
  return roadPositions.some(p => Math.abs(pos.x - p) < 7 || Math.abs(pos.z - p) < 7);
}

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (started) {
    elapsed += dt;
    const throttle = keys.KeyW || keys.ArrowUp;
    const reverse = keys.KeyS || keys.ArrowDown;
    const left = keys.KeyA || keys.ArrowLeft;
    const right = keys.KeyD || keys.ArrowRight;
    const brake = keys.Space;

    if (throttle) speed += 18 * dt;
    else if (reverse) speed -= 12 * dt;
    else speed *= Math.pow(0.985, dt * 60);
    if (brake) speed *= Math.pow(0.90, dt * 60);
    speed = THREE.MathUtils.clamp(speed, -12, 25);

    const steer = (left ? 1 : 0) - (right ? 1 : 0);
    if (Math.abs(speed) > 0.5) heading += steer * 1.45 * dt * THREE.MathUtils.clamp(Math.abs(speed) / 8, 0.35, 1.2) * (speed >= 0 ? 1 : -1);

    car.rotation.y = heading;
    car.position.x -= Math.sin(heading) * speed * dt;
    car.position.z -= Math.cos(heading) * speed * dt;

    if (!isOnRoad(car.position)) {
      car.position.x = THREE.MathUtils.clamp(car.position.x, -118, 118);
      car.position.z = THREE.MathUtils.clamp(car.position.z, -118, 118);
      speed *= 0.88;
    } else {
      car.position.x = THREE.MathUtils.clamp(car.position.x, -124, 124);
      car.position.z = THREE.MathUtils.clamp(car.position.z, -124, 124);
    }

    for (const t of traffic) {
      if (t.axis === 'z') {
        t.group.position.z += t.speed * t.dir * dt;
        t.group.rotation.y = t.dir > 0 ? Math.PI : 0;
        if (t.group.position.z > 120) t.group.position.z = -120;
        if (t.group.position.z < -120) t.group.position.z = 120;
      } else {
        t.group.position.x += t.speed * t.dir * dt;
        t.group.rotation.y = t.dir > 0 ? -Math.PI / 2 : Math.PI / 2;
        if (t.group.position.x > 120) t.group.position.x = -120;
        if (t.group.position.x < -120) t.group.position.x = 120;
      }
    }
  }

  const behind = new THREE.Vector3(Math.sin(heading) * 10, 6.2, Math.cos(heading) * 10);
  const desired = car.position.clone().add(behind);
  camera.position.lerp(desired, 0.08);
  const look = car.position.clone().add(new THREE.Vector3(-Math.sin(heading) * 4, 1.5, -Math.cos(heading) * 4));
  camera.lookAt(look);

  speedEl.textContent = Math.round(Math.abs(speed * 3.6));
  const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
  const seconds = Math.floor(elapsed % 60).toString().padStart(2, '0');
  timeEl.textContent = `${minutes}:${seconds}`;
  drawMap();
  renderer.render(scene, camera);
}

function drawMap() {
  const w = mapCanvas.width, h = mapCanvas.height;
  mapCtx.clearRect(0, 0, w, h);
  mapCtx.fillStyle = '#738c63'; mapCtx.fillRect(0, 0, w, h);
  mapCtx.fillStyle = '#454b4d';
  roadPositions.forEach(p => {
    const q = (p + 130) / 260 * w;
    mapCtx.fillRect(q - 5, 0, 10, h);
    mapCtx.fillRect(0, q - 5, w, 10);
  });
  traffic.forEach(t => {
    mapCtx.fillStyle = '#ffd166';
    mapCtx.beginPath(); mapCtx.arc((t.group.position.x + 130) / 260 * w, (t.group.position.z + 130) / 260 * h, 3, 0, Math.PI * 2); mapCtx.fill();
  });
  mapCtx.fillStyle = '#f06445';
  mapCtx.beginPath(); mapCtx.arc((car.position.x + 130) / 260 * w, (car.position.z + 130) / 260 * h, 5, 0, Math.PI * 2); mapCtx.fill();
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

animate();
