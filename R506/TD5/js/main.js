document.addEventListener("DOMContentLoaded", () => {
  const headingEl = document.getElementById("heading-val");
  const distanceEl = document.getElementById("distance-val");
  const targetNameEl = document.getElementById("target-name");
  const simSlider = document.getElementById("sim-heading");
  const btnSensors = document.getElementById("btn-sensors");
  const btnVoice = document.getElementById("btn-voice");

  const compass = new Compass3D("three-container");

  const updateNavigationData = () => {
    if (!geoMap.targetPos) return;
    const { lat: uLat, lng: uLng } = geoMap.userPos;
    const { lat: tLat, lng: tLng, name } = geoMap.targetPos;

    const dist = GeoUtils.calculateDistance(uLat, uLng, tLat, tLng);
    const bearing = GeoUtils.calculateBearing(uLat, uLng, tLat, tLng);

    distanceEl.textContent = GeoUtils.formatDistance(dist);
    targetNameEl.textContent = `Cible : ${name}`;
    compass.setTargetBearing(bearing);
  };

  const geoMap = new GeoMap("map", () => updateNavigationData());

  // 1. Géolocalisation GPS
  if ("geolocation" in navigator) {
    navigator.geolocation.watchPosition(
      (pos) => {
        geoMap.updateUserPosition(pos.coords.latitude, pos.coords.longitude);
        updateNavigationData();
      },
      (err) => console.warn("GPS non disponible :", err.message),
      { enableHighAccuracy: true }
    );
  }

  // 2. Caméra AR + Capteurs d'orientation (avec gestion iOS 13+)
  btnSensors.addEventListener("click", async () => {
    // Caméra
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      document.getElementById("camera-feed").srcObject = stream;
    } catch (err) {
      console.warn("Caméra refusée ou indisponible :", err.message);
    }

    // Orientation smartphone
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      try {
        const permission = await DeviceOrientationEvent.requestPermission();
        if (permission === "granted") startOrientationListener();
      } catch (err) {
        console.warn("Permission orientation refusée :", err);
      }
    } else {
      startOrientationListener();
    }

    btnSensors.textContent = "AR Active";
    btnSensors.disabled = true;
  });

  function startOrientationListener() {
    window.addEventListener("deviceorientation", (event) => {
      let heading = event.webkitCompassHeading ?? (event.alpha ? 360 - event.alpha : null);
      if (heading !== null) {
        heading = Math.round(heading);
        headingEl.textContent = `${heading}°`;
        compass.setHeading(heading);
      }
    });
  }

  // 3. Mode Simulation PC
  simSlider.addEventListener("input", (e) => {
    const val = parseInt(e.target.value, 10);
    headingEl.textContent = `${val}°`;
    compass.setHeading(val);
  });

  // 4. Contrôle Vocal IA
  const voice = new VoiceController(async (text) => {
    console.log("Commande vocale :", text);
    if (text.includes("zoomer")) {
      geoMap.zoomIn();
    } else if (text.includes("dézoomer")) {
      geoMap.zoomOut();
    } else if (text.includes("recentrer")) {
      geoMap.centerOnUser();
    } else {
      // Extraction du lieu après "aller à" ou recherche directe
      const query = text.replace(/aller à|destination|cherche/g, "").trim();
      if (!query) return;
      targetNameEl.textContent = `Recherche : ${query}...`;
      const place = await GeoUtils.searchPlace(query);
      if (place) {
        geoMap.setTarget(place.lat, place.lng, place.name);
        geoMap.map.setView([place.lat, place.lng], 13);
      } else {
        targetNameEl.textContent = `Lieu introuvable : ${query}`;
      }
    }
  });

  btnVoice.addEventListener("click", () => {
    voice.start(
      () => {
        btnVoice.classList.add("listening");
        btnVoice.textContent = "🔴 Écoute...";
      },
      () => {
        btnVoice.classList.remove("listening");
        btnVoice.textContent = "🎤 Commande Vocale";
      }
    );
  });
});