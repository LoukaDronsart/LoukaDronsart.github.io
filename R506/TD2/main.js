import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1a2e);
scene.fog = new THREE.Fog(0x1a1a2e, 5, 25);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 2, 7);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(5, 10, 5);
scene.add(dirLight);

const axesHelper = new THREE.AxesHelper(5);
scene.add(axesHelper);

const textureLoader = new THREE.TextureLoader();
const maTexture = textureLoader.load('./assets/texture.jpg');

const cubeGeo = new THREE.BoxGeometry(1.5, 1.5, 1.5);
const cubeMat = new THREE.MeshStandardMaterial({ color: 0xaa0000 });
const cube = new THREE.Mesh(cubeGeo, cubeMat);
cube.position.set(-2.5, 0, 0);
scene.add(cube);

const sphereGeo = new THREE.SphereGeometry(1, 32, 32);
const sphereMat = new THREE.MeshStandardMaterial({ map: maTexture });
const sphere = new THREE.Mesh(sphereGeo, sphereMat);
sphere.position.set(0, 0, 0);
scene.add(sphere);

let monModele = null;
const loader = new GLTFLoader();
loader.load('./assets/modele.glb', (gltf) => {
  monModele = gltf.scene;
  monModele.position.set(2.5, 0, 0);
  monModele.scale.set(15, 15, 15);
  scene.add(monModele);
}, undefined, (error) => {
  console.error(error);
});

const nbParticules = 400;
const positions = new Float32Array(nbParticules * 3);
for (let i = 0; i < nbParticules * 3; i += 3) {
  positions[i] = (Math.random() - 0.5) * 20;
  positions[i + 1] = Math.random() * 15;
  positions[i + 2] = (Math.random() - 0.5) * 20;
}
const particulesGeo = new THREE.BufferGeometry();
particulesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particulesMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.1 });
const particules = new THREE.Points(particulesGeo, particulesMat);
scene.add(particules);

let rotX = 0;
let rotY = 0;
let capteurActif = false;

function handleOrientation(event) {
  if (event.beta !== null && event.gamma !== null) {
    capteurActif = true;
    rotX = THREE.MathUtils.degToRad(event.beta);
    rotY = THREE.MathUtils.degToRad(event.gamma);
  }
}

const btn = document.getElementById('btn-capteur');
btn.addEventListener('click', () => {
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
    DeviceOrientationEvent.requestPermission().then((state) => {
      if (state === 'granted') {
        window.addEventListener('deviceorientation', handleOrientation);
        btn.style.display = 'none';
      }
    });
  } else {
    window.addEventListener('deviceorientation', handleOrientation);
    btn.style.display = 'none';
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  if (capteurActif) {
    cube.rotation.x = rotX;
    cube.rotation.y = rotY;
    sphere.rotation.x = rotX;
    sphere.rotation.y = rotY;
    if (monModele) {
      monModele.rotation.y = rotY;
    }
  } else {
    cube.rotation.x += 0.01;
    cube.rotation.y += 0.01;
    sphere.rotation.y += 0.01;
    if (monModele) {
      monModele.rotation.y += 0.01;
    }
  }

  const pos = particules.geometry.attributes.position.array;
  for (let i = 1; i < pos.length; i += 3) {
    pos[i] -= 0.05;
    if (pos[i] < -5) {
      pos[i] = 10;
    }
  }
  particules.geometry.attributes.position.needsUpdate = true;

  renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);