"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GoogleMap, MarkerF, useJsApiLoader } from "@react-google-maps/api";
import { Crosshair, LoaderCircle, MapPin, Search, Trash2, X } from "lucide-react";
import {
  GOOGLE_MAPS_API_KEY,
  GOOGLE_MAPS_LIBRARIES,
  GOOGLE_MAPS_LOADER_ID,
  GOOGLE_MAP_STYLES,
  TASHKENT_CENTER,
} from "@/lib/google-maps";

interface VenueLocationPickerProps {
  address: string;
  latitude: string;
  longitude: string;
  onChange: (latitude: string, longitude: string) => void;
}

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

function parseCoordinate(value: string) {
  const normalized = value.trim();
  if (normalized.length === 0) return null;
  const numericValue = Number(normalized);
  return Number.isFinite(numericValue) ? numericValue : null;
}

function formatCoordinate(value: number) {
  return value.toFixed(6).replace(/\.?0+$/, "");
}

interface PlaceSuggestion {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

export default function VenueLocationPicker({
  address,
  latitude,
  longitude,
  onChange,
}: VenueLocationPickerProps) {
  const mapRef = useRef<google.maps.Map | null>(null);
  const geocoderRef = useRef<google.maps.Geocoder | null>(null);
  const autocompleteRef = useRef<google.maps.places.AutocompleteService | null>(null);
  const placesRef = useRef<google.maps.places.PlacesService | null>(null);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isResolvingAddress, setIsResolvingAddress] = useState(false);
  const [geocodeError, setGeocodeError] = useState<string | null>(null);
  const [resolvedName, setResolvedName] = useState<string | null>(null);
  const lastSyncedAddressRef = useRef("");
  const lastAutoResolvedAddressRef = useRef("");
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const parsedLatitude = parseCoordinate(latitude);
  const parsedLongitude = parseCoordinate(longitude);

  const selectedPoint = useMemo(() => {
    if (parsedLatitude === null || parsedLongitude === null) return null;
    if (parsedLatitude < -90 || parsedLatitude > 90 || parsedLongitude < -180 || parsedLongitude > 180) return null;
    return { lat: parsedLatitude, lng: parsedLongitude };
  }, [parsedLatitude, parsedLongitude]);

  const { isLoaded } = useJsApiLoader({
    id: GOOGLE_MAPS_LOADER_ID,
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  // Initialize services once loaded
  useEffect(() => {
    if (!isLoaded || !window.google?.maps) return;
    if (!autocompleteRef.current) {
      autocompleteRef.current = new window.google.maps.places.AutocompleteService();
    }
    if (!geocoderRef.current) {
      geocoderRef.current = new window.google.maps.Geocoder();
    }
  }, [isLoaded]);

  // Close suggestions on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const moveToPoint = useCallback((point: { lat: number; lng: number }) => {
    onChange(formatCoordinate(point.lat), formatCoordinate(point.lng));
  }, [onChange]);

  const handleMapClick = useCallback((event: google.maps.MapMouseEvent) => {
    if (!event.latLng) return;
    moveToPoint({ lat: event.latLng.lat(), lng: event.latLng.lng() });
    setResolvedName(null);
  }, [moveToPoint]);

  const handleMarkerDragEnd = useCallback((event: google.maps.MapMouseEvent) => {
    if (!event.latLng) return;
    moveToPoint({ lat: event.latLng.lat(), lng: event.latLng.lng() });
    setResolvedName(null);
  }, [moveToPoint]);

  const handleSetCenter = useCallback(() => {
    moveToPoint(TASHKENT_CENTER);
    mapRef.current?.panTo(TASHKENT_CENTER);
    mapRef.current?.setZoom(13);
    setGeocodeError(null);
    setResolvedName(null);
  }, [moveToPoint]);

  const handleClear = useCallback(() => {
    onChange("", "");
    mapRef.current?.panTo(TASHKENT_CENTER);
    mapRef.current?.setZoom(12);
    setGeocodeError(null);
    setResolvedName(null);
    setSearchQuery("");
    setSuggestions([]);
  }, [onChange]);

  // Autocomplete search with debounce
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setGeocodeError(null);

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (!value.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    searchTimeoutRef.current = setTimeout(() => {
      if (!autocompleteRef.current) return;
      setIsSearching(true);

      autocompleteRef.current.getPlacePredictions(
        {
          input: value,
          componentRestrictions: { country: "uz" },
          types: ["establishment", "geocode"],
        },
        (predictions, status) => {
          setIsSearching(false);
          if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
            setSuggestions(
              predictions.map((p) => ({
                placeId: p.place_id,
                description: p.description,
                mainText: p.structured_formatting.main_text,
                secondaryText: p.structured_formatting.secondary_text || "",
              }))
            );
            setShowSuggestions(true);
          } else {
            setSuggestions([]);
          }
        }
      );
    }, 300);
  };

  // Select a suggestion
  const selectSuggestion = (suggestion: PlaceSuggestion) => {
    setSearchQuery(suggestion.mainText);
    setSuggestions([]);
    setShowSuggestions(false);

    // Initialize PlacesService if needed
    if (!placesRef.current && mapRef.current) {
      placesRef.current = new google.maps.places.PlacesService(mapRef.current);
    }

    if (placesRef.current) {
      placesRef.current.getDetails(
        { placeId: suggestion.placeId, fields: ["geometry", "name"] },
        (place, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && place?.geometry?.location) {
            const point = {
              lat: place.geometry.location.lat(),
              lng: place.geometry.location.lng(),
            };
            moveToPoint(point);
            mapRef.current?.panTo(point);
            mapRef.current?.setZoom(17);
            setResolvedName(suggestion.mainText);
          }
        }
      );
    } else {
      // Fallback to geocoder
      geocoderRef.current?.geocode(
        { placeId: suggestion.placeId },
        (results, status) => {
          if (status === "OK" && results?.[0]?.geometry.location) {
            const loc = results[0].geometry.location;
            const point = { lat: loc.lat(), lng: loc.lng() };
            moveToPoint(point);
            mapRef.current?.panTo(point);
            mapRef.current?.setZoom(17);
            setResolvedName(suggestion.mainText);
          }
        }
      );
    }
  };

  // Resolve from address field
  const handleResolveAddress = useCallback(async () => {
    const normalizedAddress = address.trim();
    if (!normalizedAddress) {
      setGeocodeError("Avval manzilni kiriting.");
      return;
    }
    if (!window.google?.maps) {
      setGeocodeError("Google Maps yuklanmadi.");
      return;
    }

    const queryParts = [normalizedAddress];
    const lowerAddress = normalizedAddress.toLowerCase();
    if (
      !lowerAddress.includes("uzbekistan") &&
      !lowerAddress.includes("uzbekiston") &&
      !lowerAddress.includes("o‘zbekiston") &&
      !lowerAddress.includes("ўзбекистон") &&
      !lowerAddress.includes("узбекистан")
    ) {
      queryParts.push("Uzbekistan");
    }

    try {
      setIsResolvingAddress(true);
      setGeocodeError(null);
      const geocoder = geocoderRef.current ?? new window.google.maps.Geocoder();
      geocoderRef.current = geocoder;
      const result = await geocoder.geocode({ address: queryParts.join(", "), componentRestrictions: { country: "UZ" } });
      const location = result.results[0]?.geometry.location;
      if (!location) {
        setGeocodeError("Manzil topilmadi.");
        return;
      }
      const point = { lat: location.lat(), lng: location.lng() };
      moveToPoint(point);
      mapRef.current?.panTo(point);
      mapRef.current?.setZoom(16);
      setResolvedName(normalizedAddress);
    } catch {
      setGeocodeError("Manzilni xaritada topib bo'lmadi.");
    } finally {
      setIsResolvingAddress(false);
    }
  }, [address, moveToPoint]);

  useEffect(() => {
    const normalizedAddress = address.trim();
    if (!normalizedAddress || normalizedAddress === lastSyncedAddressRef.current) return;

    lastSyncedAddressRef.current = normalizedAddress;
    setSearchQuery(normalizedAddress);
    setResolvedName(null);
    setGeocodeError(null);
    setSuggestions([]);
    setShowSuggestions(false);
  }, [address]);

  useEffect(() => {
    const normalizedAddress = address.trim();
    if (
      !isLoaded ||
      selectedPoint ||
      !normalizedAddress ||
      normalizedAddress === lastAutoResolvedAddressRef.current
    ) {
      return;
    }

    lastAutoResolvedAddressRef.current = normalizedAddress;
    void handleResolveAddress();
  }, [address, handleResolveAddress, isLoaded, selectedPoint]);

  useEffect(() => {
    if (!mapRef.current) return;
    if (selectedPoint) {
      mapRef.current.panTo(selectedPoint);
      if ((mapRef.current.getZoom() ?? 0) < 15) mapRef.current.setZoom(15);
      return;
    }
    mapRef.current.panTo(TASHKENT_CENTER);
    if ((mapRef.current.getZoom() ?? 0) !== 12) mapRef.current.setZoom(12);
  }, [selectedPoint]);

  return (
    <div className="rounded-2xl border border-line-dark bg-[#F8FAFC] overflow-hidden">
      {/* Header with search */}
      <div className="px-4 py-3 border-b border-line-dark bg-white space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-body-sm font-semibold text-txt-primary font-jakarta">
              Xaritadan joy tanlang
            </div>
	            <div className="text-caption text-txt-placeholder font-jakarta mt-0.5">
	              Asosiy bo‘limdagi manzil avtomatik ishlatiladi. Kerak bo‘lsa xaritadan aniqlashtiring.
	            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void handleResolveAddress()}
              disabled={isResolvingAddress || !isLoaded}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-line-dark bg-white text-micro font-semibold text-txt-muted font-jakarta cursor-pointer hover:border-navy hover:text-navy transition-colors disabled:opacity-50 disabled:cursor-default"
            >
	              {isResolvingAddress ? <LoaderCircle size={13} className="animate-spin" /> : <MapPin size={13} />}
	              Topish
            </button>
            <button
              type="button"
              onClick={handleSetCenter}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-line-dark bg-white text-micro font-semibold text-txt-muted font-jakarta cursor-pointer hover:border-navy hover:text-navy transition-colors"
            >
              <Crosshair size={13} />
              Markaz
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-line-dark bg-white text-micro font-semibold text-txt-muted font-jakarta cursor-pointer hover:border-danger hover:text-danger transition-colors"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {/* Search input with autocomplete */}
        <div ref={searchContainerRef} className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-txt-placeholder/60 z-10 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
	            placeholder={address.trim() ? "Manzil asosida qidirilmoqda..." : "Avval asosiy bo‘limda manzil kiriting yoki shu yerda qidiring"}
            className="w-full h-10 pl-9 pr-9 rounded-xl border-[1.5px] border-line-dark bg-surface-light/30 text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy/40 focus:bg-white transition-all placeholder:text-txt-placeholder/50"
          />
          {isSearching && (
            <LoaderCircle size={14} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-txt-placeholder" />
          )}
          {!isSearching && searchQuery && (
            <button
              type="button"
              onClick={() => { setSearchQuery(""); setSuggestions([]); setShowSuggestions(false); }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-txt-placeholder hover:text-txt-primary border-none bg-transparent cursor-pointer"
            >
              <X size={14} />
            </button>
          )}

          {/* Suggestions dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl border border-line-dark shadow-[0_8px_30px_rgba(6,45,96,0.12)] z-50 py-1 max-h-[240px] overflow-y-auto">
              {suggestions.map((s) => (
                <button
                  key={s.placeId}
                  type="button"
                  onClick={() => selectSuggestion(s)}
                  className="w-full text-left px-3.5 py-2.5 flex items-start gap-2.5 hover:bg-surface-light/60 transition-colors border-none bg-transparent cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-navy/[0.05] flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin size={14} className="text-navy/60" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-body-sm font-semibold text-txt-primary font-outfit truncate">
                      {s.mainText}
                    </div>
                    <div className="text-micro text-txt-placeholder font-jakarta truncate mt-0.5">
                      {s.secondaryText}
                    </div>
                  </div>
                </button>
              ))}
              <div className="px-3.5 py-1.5 border-t border-line/50">
                <span className="text-[10px] text-txt-disabled font-jakarta">Powered by Google</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {geocodeError && (
        <div className="px-4 py-2.5 border-b border-danger/15 bg-danger/5 text-body-sm text-danger font-jakarta">
          {geocodeError}
        </div>
      )}

      {/* Map */}
      <div className="h-[280px] sm:h-[340px]">
        {!isLoaded ? (
          <div className="w-full h-full flex items-center justify-center bg-surface-map">
            <div className="flex flex-col items-center gap-3 text-txt-placeholder font-jakarta">
              <LoaderCircle size={20} className="animate-spin" />
              <span className="text-caption">Xarita yuklanmoqda...</span>
            </div>
          </div>
        ) : (
          <GoogleMap
            mapContainerClassName="w-full h-full"
            center={selectedPoint ?? TASHKENT_CENTER}
            zoom={selectedPoint ? 15 : 12}
            options={MAP_OPTIONS}
            onLoad={(map) => {
              mapRef.current = map;
              placesRef.current = new google.maps.places.PlacesService(map);
            }}
            onUnmount={() => { mapRef.current = null; }}
            onClick={handleMapClick}
          >
            {selectedPoint && (
              <MarkerF
                position={selectedPoint}
                draggable
                onDragEnd={handleMarkerDragEnd}
                title="Joy joylashuvi"
              />
            )}
          </GoogleMap>
        )}
      </div>

      {/* Footer: coordinates display */}
      <div className="flex items-center gap-2 px-4 py-3 bg-white border-t border-line-dark text-body-sm font-jakarta">
        <MapPin size={14} className="shrink-0 text-txt-placeholder" />
        {selectedPoint ? (
          <div className="flex items-center gap-2 min-w-0">
            <span className="tabular-nums text-txt-muted">
              {selectedPoint.lat.toFixed(6)}, {selectedPoint.lng.toFixed(6)}
            </span>
            {resolvedName && (
              <>
                <span className="text-line-muted">·</span>
                <span className="text-navy font-semibold truncate">{resolvedName}</span>
              </>
            )}
          </div>
        ) : (
          <span className="text-txt-placeholder">Joy tanlanmagan</span>
        )}
      </div>
    </div>
  );
}
