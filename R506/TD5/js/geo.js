const EARTH_RADIUS_METERS = 6371000;

const GeoUtils = {
  toRadians(degrees) {
    return (degrees * Math.PI) / 180;
  },

  toDegrees(radians) {
    return (radians * 180) / Math.PI;
  },

  /**
   * Calcule la distance en mètres entre deux points GPS (Formule de Haversine)
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(this.toRadians(lat1)) *
        Math.cos(this.toRadians(lat2)) *
        Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return EARTH_RADIUS_METERS * c;
  },

  /**
   * Calcule l'azimut (cap en degrés de 0 à 360) du point 1 vers le point 2
   */
  calculateBearing(lat1, lon1, lat2, lon2) {
    const phi1 = this.toRadians(lat1);
    const phi2 = this.toRadians(lat2);
    const dLambda = this.toRadians(lon2 - lon1);

    const y = Math.sin(dLambda) * Math.cos(phi2);
    const x =
      Math.cos(phi1) * Math.sin(phi2) -
      Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);

    return (this.toDegrees(Math.atan2(y, x)) + 360) % 360;
  },

  /**
   * Formate une distance en m ou km
   */
  formatDistance(meters) {
    if (meters < 1000) return `${Math.round(meters)} m`;
    return `${(meters / 1000).toFixed(2)} km`;
  },

  /**
   * API REST Nominatim (OpenStreetMap) pour chercher un lieu par son nom
   */
  async searchPlace(query) {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
    const response = await fetch(url);
    const data = await response.json();
    if (!data || data.length === 0) return null;

    return {
      lat: parseFloat(data[0].lat),
      lng: parseFloat(data[0].lon),
      name: data[0].display_name.split(",")[0],
    };
  },
};