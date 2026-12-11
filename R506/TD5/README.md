# GeoCompass AR 3D

Application web multimédia réalisée dans le cadre du **TD5 (Programmation Multimédia avec IA)**.

## Fonctionnalités
- **Réalité Augmentée :** Flux caméra en arrière-plan (`getUserMedia`).
- **Boussole 3D (Three.js) :** Compas 3D orienté en temps réel via les capteurs du smartphone (`DeviceOrientationEvent`) + flèche directionnelle vers la cible.
- **Carte Interactive (Leaflet.js) :** Géolocalisation GPS, sélection de cible au clic, calcul de distance (Haversine) et d'azimut.
- **Contrôle Vocal & REST API :** Commandes vocales (*"Aller à [lieu]"*, *"Zoomer"*, *"Dézoomer"*, *"Recentrer"*) couplées à l'API Nominatim d'OpenStreetMap.
- **Mode Simulation PC :** Curseur permettant de simuler la rotation du cap sur ordinateur.

## Démo en ligne
Déployé via GitHub Pages (HTTPS requis pour l'accès à la caméra, au GPS et aux capteurs).