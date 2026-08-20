"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const FAVORITES_STORAGE_KEY = "getspace_favorite_venues";
const FAVORITES_CHANGED_EVENT = "getspace:favorites-changed";

function readFavoriteIds() {
  if (typeof window === "undefined") return [];

  try {
    const rawValue = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!rawValue) return [];

    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map((value) => Number(value))
      .filter((value) => Number.isInteger(value) && value > 0);
  } catch {
    return [];
  }
}

function writeFavoriteIds(ids: number[]) {
  const uniqueIds = [...new Set(ids)].filter((value) => value > 0);
  window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(uniqueIds));
  window.dispatchEvent(new Event(FAVORITES_CHANGED_EVENT));
}

export function useFavoriteVenueIds() {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);

  useEffect(() => {
    const refresh = () => setFavoriteIds(readFavoriteIds());

    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener(FAVORITES_CHANGED_EVENT, refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(FAVORITES_CHANGED_EVENT, refresh);
    };
  }, []);

  return favoriteIds;
}

export function useFavoriteVenue(venueId: number) {
  const favoriteIds = useFavoriteVenueIds();
  const liked = useMemo(() => favoriteIds.includes(venueId), [favoriteIds, venueId]);

  const toggleLiked = useCallback(() => {
    const nextIds = readFavoriteIds();
    writeFavoriteIds(
      nextIds.includes(venueId)
        ? nextIds.filter((id) => id !== venueId)
        : [venueId, ...nextIds]
    );
  }, [venueId]);

  return { liked, toggleLiked };
}
