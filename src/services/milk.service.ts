import { supabase } from "../lib/supabase";
import { MilkEntry, EntryType } from "../types/database.types";

export async function getMilkEntries(
  cooperativeId: string,
  params?: {
    memberId?: string;
    startDate?: string;
    endDate?: string;
    collectorId?: string;
  }
) {
  let query = supabase
    .from("milk_entries")
    .select(
      `*, member:members!inner(id, member_no, profile:profiles!inner(full_name))`
    )
    .eq("cooperative_id", cooperativeId)
    .order("entry_date", { ascending: false })
    .order("entry_type", { ascending: true });

  if (params?.memberId) {
    query = query.eq("member_id", params.memberId);
  }
  if (params?.startDate) {
    query = query.gte("entry_date", params.startDate);
  }
  if (params?.endDate) {
    query = query.lte("entry_date", params.endDate);
  }
  if (params?.collectorId) {
    query = query.eq("collector_id", params.collectorId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getMemberMilkEntries(
  memberId: string,
  params?: { startDate?: string; endDate?: string }
) {
  let query = supabase
    .from("milk_entries")
    .select("*")
    .eq("member_id", memberId)
    .order("entry_date", { ascending: false })
    .order("entry_type", { ascending: true });

  if (params?.startDate) {
    query = query.gte("entry_date", params.startDate);
  }
  if (params?.endDate) {
    query = query.lte("entry_date", params.endDate);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function createMilkEntry(entry: {
  cooperative_id: string;
  member_id: string;
  collector_id?: string;
  entry_date: string;
  quantity_kg: number;
  unit_price: number;
  entry_type: EntryType;
  notes?: string;
  created_by?: string;
}) {
  const { data, error } = await supabase
    .from("milk_entries")
    .insert(entry)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateMilkEntry(
  id: string,
  updates: Partial<Pick<MilkEntry, "quantity_kg" | "unit_price" | "entry_type" | "notes">>
) {
  const { data, error } = await supabase
    .from("milk_entries")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteMilkEntry(id: string) {
  const { error } = await supabase.from("milk_entries").delete().eq("id", id);
  if (error) throw error;
}

export async function getTodayEntries(cooperativeId: string, date: string) {
  const { data, error } = await supabase
    .from("milk_entries")
    .select(
      `*, member:members!inner(id, member_no, profile:profiles!inner(full_name))`
    )
    .eq("cooperative_id", cooperativeId)
    .eq("entry_date", date)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}
