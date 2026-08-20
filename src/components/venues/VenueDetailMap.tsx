"use client";

import { GoogleMap, MarkerF, useJsApiLoader } from "@react-google-maps/api";
import { LoaderCircle } from "lucide-react";
import {
  GOOGLE_MAPS_API_KEY,
  GOOGLE_MAPS_LIBRARIES,
  GOOGLE_MAPS_LOADER_ID,
  GOOGLE_MAP_STYLES,
} from "@/lib/google-maps";

const MAP_OPTIONS: google.maps.MapOptions = {
  styles: GOOGLE_MAP_STYLES,
  disableDefaultUI: true,
  zoomControl: true,
  mapTypeControl: false,
  streetViewControl: false,
  fullscreenControl: false,
  clickableIcons: false,
  gestureHandling: "greedy",
  minZoom: 11,
  maxZoom: 19,
};

interface VenueDetailMapProps {
  lat: number;
  lng: number;
}

export default function VenueDetailMap({ lat, lng }: VenueDetailMapProps) {
  const { isLoaded } = useJsApiLoader({
    id: GOOGLE_MAPS_LOADER_ID,
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  return (
    <div className="rounded-xl overflow-hidden bg-surface-map h-[240px] sm:h-[320px]">
      {!isLoaded ? (
        <div className="w-full h-full flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-txt-placeholder font-jakarta">
            <LoaderCircle size={20} className="animate-spin" />
            <span className="text-caption">Xarita yuklanmoqda...</span>
          </div>
        </div>
      ) : (
        <GoogleMap
          mapContainerClassName="w-full h-full"
          center={{ lat, lng }}
          zoom={15}
          options={MAP_OPTIONS}
        >
          <MarkerF position={{ lat, lng }} title="Joylashuv" />
        </GoogleMap>
      )}
    </div>
  );
}
