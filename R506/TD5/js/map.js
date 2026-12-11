class GeoMap {
  constructor(containerId, onTargetSelected) {
    this.onTargetSelected = onTargetSelected;
    // Position par défaut : Sophia Antipolis / Biot
    this.userPos = { lat: 43.6155, lng: 7.0718 };
    this.targetPos = null;

    this.map = L.map(containerId).setView([this.userPos.lat, this.userPos.lng], 14);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(this.map);

    this.userMarker = L.circleMarker([this.userPos.lat, this.userPos.lng], {
      radius: 8,
      fillColor: "#2563eb",
      color: "#ffffff",
      weight: 2,
      fillOpacity: 1,
    })
      .addTo(this.map)
      .bindPopup("Votre position");

    this.targetMarker = null;
    this.routeLine = null;

    this.map.on("click", (e) => {
      this.setTarget(e.latlng.lat, e.latlng.lng, "Point sur la carte");
    });
  }

  updateUserPosition(lat, lng) {
    this.userPos = { lat, lng };
    this.userMarker.setLatLng([lat, lng]);
    this.updateRouteLine();
  }

  centerOnUser() {
    this.map.setView([this.userPos.lat, this.userPos.lng], 15);
  }

  setTarget(lat, lng, label = "Cible") {
    this.targetPos = { lat, lng, name: label };

    if (this.targetMarker) {
      this.targetMarker.setLatLng([lat, lng]).setPopupContent(label);
    } else {
      this.targetMarker = L.marker([lat, lng]).addTo(this.map).bindPopup(label);
    }

    this.targetMarker.openPopup();
    this.updateRouteLine();
    this.onTargetSelected(this.targetPos);
  }

  updateRouteLine() {
    if (!this.targetPos) return;
    const coords = [
      [this.userPos.lat, this.userPos.lng],
      [this.targetPos.lat, this.targetPos.lng],
    ];

    if (this.routeLine) {
      this.routeLine.setLatLngs(coords);
    } else {
      this.routeLine = L.polyline(coords, {
        color: "#10b981",
        weight: 4,
        dashArray: "8, 8",
      }).addTo(this.map);
    }
  }

  zoomIn() { this.map.zoomIn(); }
  zoomOut() { this.map.zoomOut(); }
}