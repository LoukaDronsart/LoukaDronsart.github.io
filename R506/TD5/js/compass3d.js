class Compass3D {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.heading = 0; // Cap actuel du téléphone (0 = Nord)
    this.targetBearing = null; // Direction vers la cible

    this.initScene();
    this.buildCompass();
    this.animate();

    window.addEventListener("resize", () => this.onResize());
  }

  initScene() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    this.camera.position.set(0, 3.2, 4.2);
    this.camera.lookAt(0, 0, 0);

    // alpha: true pour voir la caméra en transparence derrière la 3D
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.container.appendChild(this.renderer.domElement);

    // Lumières
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 10, 5);
    this.scene.add(dirLight);
  }

  buildCompass() {
    // Groupe principal qui tourne avec le Nord
    this.compassGroup = new THREE.Group();

    // Socle de la boussole
    const baseGeo = new THREE.CylinderGeometry(1.5, 1.6, 0.25, 48);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      metalness: 0.4,
      roughness: 0.3,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    this.compassGroup.add(baseMesh);

    // Anneau extérieur
    const ringGeo = new THREE.TorusGeometry(1.52, 0.06, 16, 48);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.8 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = 0.12;
    this.compassGroup.add(ringMesh);

    // Aiguille Nord (Rouge)
    const northGeo = new THREE.ConeGeometry(0.18, 1.1, 4);
    const northMat = new THREE.MeshStandardMaterial({ color: 0xef4444 });
    const northMesh = new THREE.Mesh(northGeo, northMat);
    northMesh.rotation.x = -Math.PI / 2;
    northMesh.position.set(0, 0.2, -0.55);
    this.compassGroup.add(northMesh);

    // Aiguille Sud (Blanche)
    const southGeo = new THREE.ConeGeometry(0.18, 1.1, 4);
    const southMat = new THREE.MeshStandardMaterial({ color: 0xf3f4f6 });
    const southMesh = new THREE.Mesh(southGeo, southMat);
    southMesh.rotation.x = Math.PI / 2;
    southMesh.position.set(0, 0.2, 0.55);
    this.compassGroup.add(southMesh);

    this.scene.add(this.compassGroup);

    // Flèche verte flottante qui pointe vers la CIBLE
    this.targetArrowGroup = new THREE.Group();
    const arrowBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.12, 1.0),
      new THREE.MeshStandardMaterial({ color: 0x10b981 })
    );
    arrowBody.position.set(0, 0.55, 0.1);

    const arrowHead = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.6, 4),
      new THREE.MeshStandardMaterial({ color: 0x10b981 })
    );
    arrowHead.rotation.x = -Math.PI / 2;
    arrowHead.position.set(0, 0.55, -0.65);

    this.targetArrowGroup.add(arrowBody, arrowHead);
    this.targetArrowGroup.visible = false;
    this.scene.add(this.targetArrowGroup);
  }

  setHeading(degrees) {
    this.heading = degrees;
  }

  setTargetBearing(degrees) {
    this.targetBearing = degrees;
    this.targetArrowGroup.visible = degrees !== null;
  }

  onResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    // Rotation fluide du cadran vers le Nord
    const targetCompassRot = THREE.MathUtils.degToRad(this.heading);
    this.compassGroup.rotation.y += (targetCompassRot - this.compassGroup.rotation.y) * 0.15;

    // Rotation de la flèche verte vers la cible
    if (this.targetBearing !== null) {
      const relativeAngle = this.heading - this.targetBearing;
      const targetArrowRot = THREE.MathUtils.degToRad(relativeAngle);
      this.targetArrowGroup.rotation.y += (targetArrowRot - this.targetArrowGroup.rotation.y) * 0.15;
    }

    this.renderer.render(this.scene, this.camera);
  }
}