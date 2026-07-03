import { supabase } from "../lib/supabase";
import { CollectorWithProfile } from "../types/database.types";

export async function getCollectors(cooperativeId: string) {
  const { data, error } = await supabase
    .from("collectors")
    .select("*, profile:profiles!inner(*)")
    .eq("cooperative_id", cooperativeId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as CollectorWithProfile[];
}

export async function getCollector(collectorId: string) {
  const { data, error } = await supabase
    .from("collectors")
    .select("*, profile:profiles!inner(*)")
    .eq("id", collectorId)
    .single();

  if (error) throw error;
  return data as CollectorWithProfile;
}

export async function updateCollector(
  collectorId: string,
  updates: { vehicle_plate?: string; route_name?: string; is_on_duty?: boolean }
) {
  const { data, error } = await supabase
    .from("collectors")
    .update(updates)
    .eq("id", collectorId)
    .select("*, profile:profiles!inner(*)")
    .single();

  if (error) throw error;
  return data as CollectorWithProfile;
}

export async function setDutyStatus(collectorId: string, isOnDuty: boolean) {
  const { error } = await supabase
    .from("collectors")
    .update({ is_on_duty: isOnDuty })
    .eq("id", collectorId);

  if (error) throw error;
}
