import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 2.5;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
scene.add(ambientLight);

const textureLoader = new THREE.TextureLoader();
const earthTexture = textureLoader.load('./textures/earth.jpg');

const earthGeometry = new THREE.SphereGeometry(1, 64, 64);
const earthMaterial = new THREE.MeshStandardMaterial({ map: earthTexture });
const earth = new THREE.Mesh(earthGeometry, earthMaterial);
scene.add(earth);

function latLonToVector3(lat, lon, radius) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
}

if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        const pos = latLonToVector3(lat, lon, 1.02);

        const markerGeo = new THREE.SphereGeometry(0.025, 16, 16);
        const markerMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
        const userMarker = new THREE.Mesh(markerGeo, markerMat);
        userMarker.position.copy(pos);
        scene.add(userMarker);
    });
}

async function loadCountries() {
    const apiKey = 'rc_live_3c016bda6b3d41239f68bcac382a955a';
    const response = await fetch(`https://api.restcountries.com/countries/v5?limit=50&api_key=${apiKey}`);
    const data = await response.json();
    const countries = data.data.objects;

    countries.forEach((country) => {
        if (country.coordinates && country.coordinates.lat !== undefined && country.coordinates.lng !== undefined) {
            const flagUrl = (country.flag && (country.flag.png || country.flag.url))
                || (country.codes && country.codes.alpha_2 ? `https://flagcdn.com/w80/${country.codes.alpha_2.toLowerCase()}.png` : null);

            if (flagUrl) {
                const lat = country.coordinates.lat;
                const lon = country.coordinates.lng;
                const pos = latLonToVector3(lat, lon, 1.015);

                const flagTexture = textureLoader.load(flagUrl);
                const flagGeo = new THREE.SphereGeometry(0.015, 16, 16);
                const flagMat = new THREE.MeshBasicMaterial({ map: flagTexture });
                const flagMesh = new THREE.Mesh(flagGeo, flagMat);

                flagMesh.position.copy(pos);
                scene.add(flagMesh);
            }
        }
    });
}

loadCountries();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
    controls.update();
    renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);