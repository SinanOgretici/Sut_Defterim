import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as offlineService from "../services/offline.service";

export function usePendingEntriesCount() {
  return useQuery({
    queryKey: ["offline-sync", "pending-count"],
    queryFn: () => offlineService.getPendingCount(),
  });
}

export function useLastOfflineSync() {
  return useQuery({
    queryKey: ["offline-sync", "last-sync-at"],
    queryFn: () => offlineService.getLastSyncAt(),
  });
}

export function useSyncPendingEntries() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const result = await offlineService.syncPendingEntries();
      if (result.synced > 0) {
        await offlineService.setLastSyncAt(new Date().toISOString());
      }
      return result;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["offline-sync"] });
      queryClient.invalidateQueries({ queryKey: ["milk-entries"] });
    },
  });
}
