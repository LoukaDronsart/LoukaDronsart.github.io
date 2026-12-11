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

function createGeolocatedObjects(lat, lon) {
  const pois = [
    { name: "Cube Nord", lat: lat + 0.00015, lon: lon, color: 0xff3b30, type: "box" },
    { name: "Sphère Est", lat: lat, lon: lon + 0.00018, color: 0x34c759, type: "sphere" },
    { name: "Pyramide Sud-Ouest", lat: lat - 0.00012, lon: lon - 0.00012, color: 0x007aff, type: "cone" }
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

    mesh.position.set(dEast, 0, -dNorth);
    mesh.userData.distance = Math.round(Math.hypot(dNorth, dEast));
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
    infoEl.textContent = `${obj.userData.name} — à environ ${obj.userData.distance} m`;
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