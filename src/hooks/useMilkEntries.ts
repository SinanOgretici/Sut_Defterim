import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../stores/authStore";
import * as milkService from "../services/milk.service";
import * as offlineService from "../services/offline.service";
import { EntryType } from "../types/database.types";

export function useMemberMilkEntries(params?: {
  startDate?: string;
  endDate?: string;
}) {
  const { memberDetails } = useAuthStore();

  return useQuery({
    queryKey: ["milk-entries", "member", memberDetails?.id, params],
    queryFn: () =>
      milkService.getMemberMilkEntries(memberDetails!.id, params),
    enabled: !!memberDetails?.id,
  });
}

export function useCooperativeMilkEntries(params?: {
  memberId?: string;
  startDate?: string;
  endDate?: string;
  collectorId?: string;
}) {
  const { profile } = useAuthStore();

  return useQuery({
    queryKey: ["milk-entries", "cooperative", profile?.cooperative_id, params],
    queryFn: () =>
      milkService.getMilkEntries(profile!.cooperative_id, params),
    enabled: !!profile?.cooperative_id,
  });
}

export function useTodayEntries(date: string) {
  const { profile } = useAuthStore();

  return useQuery({
    queryKey: ["milk-entries", "today", profile?.cooperative_id, date],
    queryFn: () => milkService.getTodayEntries(profile!.cooperative_id, date),
    enabled: !!profile?.cooperative_id,
  });
}

export function useCreateMilkEntry() {
  const queryClient = useQueryClient();
  const { profile, collectorDetails } = useAuthStore();

  return useMutation({
    mutationFn: async (data: {
      member_id: string;
      entry_date: string;
      quantity_kg: number;
      unit_price: number;
      entry_type: EntryType;
      notes?: string;
    }) => {
      const payload = {
        ...data,
        cooperative_id: profile!.cooperative_id,
        collector_id: collectorDetails?.id,
        created_by: profile!.id,
      };

      try {
        const created = await milkService.createMilkEntry(payload);
        return { savedOffline: false as const, entry: created };
      } catch (error: any) {
        if (!shouldQueueOffline(error)) {
          throw error;
        }

        await offlineService.savePendingEntry({
          id: createPendingEntryId(),
          ...payload,
          created_at: new Date().toISOString(),
        });

        return { savedOffline: true as const, entry: null };
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offline-sync"] });
      queryClient.invalidateQueries({ queryKey: ["milk-entries"] });
    },
  });
}

export function useUpdateMilkEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      ...updates
    }: {
      id: string;
      quantity_kg?: number;
      unit_price?: number;
      entry_type?: EntryType;
      notes?: string;
    }) => milkService.updateMilkEntry(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["milk-entries"] });
    },
  });
}

export function useDeleteMilkEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => milkService.deleteMilkEntry(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["milk-entries"] });
    },
  });
}

function createPendingEntryId() {
  return `pending-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function shouldQueueOffline(error: any) {
  const message = String(
    error?.message ?? error?.details ?? error?.hint ?? ""
  ).toLowerCase();
  const code = String(error?.code ?? "").toLowerCase();

  if (code === "23505") {
    return false;
  }

  return [
    "network request failed",
    "failed to fetch",
    "fetch failed",
    "networkerror",
    "connection",
    "timeout",
    "offline",
  ].some((part) => message.includes(part));
}
