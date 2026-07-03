import { useEffect, useState, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import * as Location from "expo-location";
import { useAuthStore } from "../stores/authStore";
import * as locationService from "../services/location.service";
import { CollectorLastLocation } from "../types/database.types";

export function useCollectorLocations() {
  const { profile } = useAuthStore();
  const [realtimeLocations, setRealtimeLocations] = useState<
    CollectorLastLocation[]
  >([]);

  const query = useQuery({
    queryKey: ["collector-locations", profile?.cooperative_id],
    queryFn: () =>
      locationService.getCollectorLocations(profile!.cooperative_id),
    enabled: !!profile?.cooperative_id,
    refetchInterval: 30000,
  });

  useEffect(() => {
    if (!profile?.cooperative_id) return;

    const unsubscribe = locationService.subscribeToCollectorLocations(
      profile.cooperative_id,
      (location) => {
        setRealtimeLocations((prev) => {
          const filtered = prev.filter(
            (l) => l.collector_id !== location.collector_id
          );
          return [...filtered, location];
        });
      }
    );

    return unsubscribe;
  }, [profile?.cooperative_id]);

  const locations = query.data ?? [];
  const merged = [...locations];
  for (const rt of realtimeLocations) {
    const idx = merged.findIndex((l) => l.collector_id === rt.collector_id);
    if (idx >= 0) merged[idx] = rt;
    else merged.push(rt);
  }

  return { ...query, data: merged };
}

export function useLocationTracking() {
  const { profile, collectorDetails } = useAuthStore();
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const watchRef = useRef<Location.LocationSubscription | null>(null);

  const startTracking = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Konum izni verilmedi");
        return;
      }

      setIsTracking(true);
      setError(null);

      watchRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 15000,
          distanceInterval: 50,
        },
        async (loc) => {
          if (!profile || !collectorDetails) return;
          try {
            await locationService.updateCollectorLocation({
              cooperative_id: profile.cooperative_id,
              collector_id: collectorDetails.id,
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
              heading: loc.coords.heading ?? undefined,
              speed: loc.coords.speed ?? undefined,
            });
          } catch (e) {
            console.error("Location update error:", e);
          }
        }
      );
    } catch (e) {
      setError("Konum takibi başlatılamadı");
      setIsTracking(false);
    }
  }, [profile, collectorDetails]);

  const stopTracking = useCallback(() => {
    watchRef.current?.remove();
    watchRef.current = null;
    setIsTracking(false);
  }, []);

  useEffect(() => {
    return () => {
      watchRef.current?.remove();
    };
  }, []);

  return { isTracking, error, startTracking, stopTracking };
}
