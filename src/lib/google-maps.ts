import type { Libraries } from "@react-google-maps/api";

export const GOOGLE_MAPS_API_KEY = "AIzaSyARtyy7xCHPO4-TDS0zVgOxrMZmtEKfP1A";
export const GOOGLE_MAPS_LOADER_ID = "google-maps-script";
export const GOOGLE_MAPS_LIBRARIES: Libraries = ["places"];

export const TASHKENT_CENTER = { lat: 41.311, lng: 69.279 };

export const GOOGLE_MAP_STYLES: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#EDF0F5" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#EDF0F5" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#6B7C93" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#FFFFFF" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#D5DAE3" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#F7F7F5" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#C5CDD6" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#C5D5E8" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#8896A6" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ visibility: "on" }, { color: "#D6E5D6" }],
  },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#3D4F66" }],
  },
  { featureType: "road", elementType: "labels", stylers: [{ visibility: "simplified" }] },
];
