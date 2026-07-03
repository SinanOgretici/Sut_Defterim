import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "../lib/supabase";
import { EntryType } from "../types/database.types";

const PENDING_ENTRIES_KEY = "@pending_milk_entries";
const LAST_SYNC_AT_KEY = "@pending_milk_entries_last_sync_at";

export interface PendingMilkEntry {
  id: string;
  cooperative_id: string;
  member_id: string;
  collector_id?: string;
  entry_date: string;
  quantity_kg: number;
  unit_price: number;
  entry_type: EntryType;
  notes?: string;
  created_by?: string;
  created_at: string;
}

export async function savePendingEntry(entry: PendingMilkEntry) {
  const existing = await getPendingEntries();
  existing.push(entry);
  await AsyncStorage.setItem(PENDING_ENTRIES_KEY, JSON.stringify(existing));
}

export async function getPendingEntries(): Promise<PendingMilkEntry[]> {
  const raw = await AsyncStorage.getItem(PENDING_ENTRIES_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function removePendingEntry(id: string) {
  const entries = await getPendingEntries();
  const filtered = entries.filter((e) => e.id !== id);
  await AsyncStorage.setItem(PENDING_ENTRIES_KEY, JSON.stringify(filtered));
}

export async function syncPendingEntries(): Promise<{
  synced: number;
  failed: number;
}> {
  const entries = await getPendingEntries();
  if (entries.length === 0) return { synced: 0, failed: 0 };

  let synced = 0;
  let failed = 0;

  for (const entry of entries) {
    try {
      const { id, created_at, ...insertData } = entry;
      const { error } = await supabase.from("milk_entries").insert(insertData);

      if (error) {
        failed++;
      } else {
        await removePendingEntry(entry.id);
        synced++;
      }
    } catch {
      failed++;
    }
  }

  return { synced, failed };
}

export async function getPendingCount(): Promise<number> {
  const entries = await getPendingEntries();
  return entries.length;
}

export async function clearPendingEntries() {
  await AsyncStorage.removeItem(PENDING_ENTRIES_KEY);
}

export async function setLastSyncAt(value: string) {
  await AsyncStorage.setItem(LAST_SYNC_AT_KEY, value);
}

export async function getLastSyncAt(): Promise<string | null> {
  return AsyncStorage.getItem(LAST_SYNC_AT_KEY);
}

const CACHE_PREFIX = "@cache_";

export async function cacheData(key: string, data: any, ttlMs: number = 300000) {
  const cacheEntry = {
    data,
    expiresAt: Date.now() + ttlMs,
  };
  await AsyncStorage.setItem(CACHE_PREFIX + key, JSON.stringify(cacheEntry));
}

export async function getCachedData<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(CACHE_PREFIX + key);
  if (!raw) return null;
  try {
    const entry = JSON.parse(raw);
    if (Date.now() > entry.expiresAt) {
      await AsyncStorage.removeItem(CACHE_PREFIX + key);
      return null;
    }
    return entry.data as T;
  } catch {
    return null;
  }
}
