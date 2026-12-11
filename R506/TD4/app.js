const video = document.getElementById("camera");
const canvas = document.getElementById("ar-canvas");
const capEl = document.getElementById("cap");
const gpsEl = document.getElementById("gps");
const infoEl = document.getElementById("info");
const startBtn = document.getElementById("start-btn");

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
dirLight.position.set(10, 20, 10);
scene.add(dirLight);

let userLat = null;
let userLon = null;
let heading = 0;
let objectsCreated = false;
const arObjects = [];

function createGeolocatedObjects() {
  const pois = [
    { name: "IUT Sophia Antipolis", lat: 43.61517, lon: 7.07151, color: 0xff3b30, type: "box" },
    { name: "Nice (Place Masséna)", lat: 43.69705, lon: 7.27026, color: 0x007aff, type: "sphere" },
    { name: "Musée Fernand Léger (Biot)", lat: 43.62720, lon: 7.08212, color: 0x34c759, type: "cone" },
    { name: "Fort Carré (Antibes)", lat: 43.59029, lon: 7.12719, color: 0xffcc00, type: "box" }
  ];

  pois.forEach((poi) => {
    let geometry;
    if (poi.type === "box") geometry = new THREE.BoxGeometry(2, 2, 2);
    else if (poi.type === "sphere") geometry = new THREE.SphereGeometry(1.3, 24, 24);
    else geometry = new THREE.ConeGeometry(1.5, 3, 4);

    const material = new THREE.MeshStandardMaterial({ color: poi.color });
    const mesh = new THREE.Mesh(geometry, material);

    mesh.userData = { name: poi.name, lat: poi.lat, lon: poi.lon };
    scene.add(mesh);
    arObjects.push(mesh);
  });

  objectsCreated = true;
  updateObjectsPositions();
}

function updateObjectsPositions() {
  if (userLat === null || userLon === null) return;

  arObjects.forEach((mesh) => {
    const dNorth = (mesh.userData.lat - userLat) * 111320;
    const dEast = (mesh.userData.lon - userLon) * 111320 * Math.cos(userLat * Math.PI / 180);
    const realDistance = Math.hypot(dNorth, dEast);

    const displayDistance = Math.min(realDistance, 20);
    const ratio = realDistance > 0 ? displayDistance / realDistance : 0;

    mesh.position.set(dEast * ratio, 0, -dNorth * ratio);
    mesh.userData.distance = Math.round(realDistance);
  });
}

async function startAR() {
  startBtn.style.display = "none";

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
      audio: false
    });
    video.srcObject = stream;
  } catch (err) {
    infoEl.textContent = "Erreur caméra : " + err.message;
  }

  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
    try {
      const response = await DeviceOrientationEvent.requestPermission();
      if (response === "granted") {
        window.addEventListener("deviceorientation", handleOrientation);
      }
    } catch (err) {
      infoEl.textContent = "Erreur capteurs : " + err.message;
    }
  } else {
    window.addEventListener("deviceorientationabsolute", handleOrientation, true);
    window.addEventListener("deviceorientation", handleOrientation, true);
  }

  if ("geolocation" in navigator) {
    navigator.geolocation.watchPosition(
      (pos) => {
        userLat = pos.coords.latitude;
        userLon = pos.coords.longitude;
        gpsEl.textContent = `GPS : ${userLat.toFixed(5)}, ${userLon.toFixed(5)}`;

        if (!objectsCreated) {
          createGeolocatedObjects(userLat, userLon);
        } else {
          updateObjectsPositions();
        }
      },
      (err) => {
        gpsEl.textContent = "Erreur GPS : " + err.message;
      },
      { enableHighAccuracy: true }
    );
  } else {
    gpsEl.textContent = "Géolocalisation non supportée";
  }
}

function handleOrientation(event) {
  let cap = null;

  if (event.webkitCompassHeading !== undefined) {
    cap = event.webkitCompassHeading;
  } else if (event.alpha !== null) {
    cap = (360 - event.alpha) % 360;
  }

  if (cap !== null) {
    heading = cap;
    capEl.textContent = `Cap : ${heading.toFixed(1)}°`;
    camera.rotation.y = -THREE.MathUtils.degToRad(heading);
  }
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

window.addEventListener("pointerdown", (event) => {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(arObjects);

  if (hits.length > 0) {
    const obj = hits[0].object;
    obj.material.color.setHex(Math.random() * 0xffffff);
    const d = obj.userData.distance;
    const distText = d >= 1000 ? `${(d / 1000).toFixed(2)} km` : `${d} m`;
    infoEl.textContent = `${obj.userData.name} — à ${distText}`;
  }
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  arObjects.forEach((obj) => {
    obj.rotation.y += 0.01;
  });
  renderer.render(scene, camera);
}

startBtn.addEventListener("click", startAR);
animate();