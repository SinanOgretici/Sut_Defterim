import { supabase } from "../lib/supabase";
import { CollectorLastLocation } from "../types/database.types";

export async function updateCollectorLocation(params: {
  cooperative_id: string;
  collector_id: string;
  latitude: number;
  longitude: number;
  heading?: number;
  speed?: number;
}) {
  const { error } = await supabase.from("collector_locations").insert({
    ...params,
    recorded_at: new Date().toISOString(),
  });

  if (error) throw error;
}

export async function getCollectorLocations(cooperativeId: string) {
  const { data, error } = await supabase
    .from("v_collector_last_location")
    .select("*")
    .eq("cooperative_id", cooperativeId);

  if (error) throw error;
  return data as CollectorLastLocation[];
}

export async function getCollectorLocation(collectorId: string) {
  const { data, error } = await supabase
    .from("v_collector_last_location")
    .select("*")
    .eq("collector_id", collectorId)
    .single();

  if (error && error.code !== "PGRST116") throw error;
  return data as CollectorLastLocation | null;
}

export function subscribeToCollectorLocations(
  cooperativeId: string,
  onUpdate: (location: CollectorLastLocation) => void
) {
  const channel = supabase
    .channel(`collector-locations-${cooperativeId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "collector_locations",
        filter: `cooperative_id=eq.${cooperativeId}`,
      },
      async (payload) => {
        const location = payload.new as CollectorLastLocation;
        onUpdate(location);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
