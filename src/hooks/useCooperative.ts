import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../stores/authStore";
import * as cooperativeService from "../services/cooperative.service";
import { UserRole } from "../types/database.types";

export function useCurrentMilkPrice() {
  const { profile } = useAuthStore();

  return useQuery({
    queryKey: ["milk-price", "current", profile?.cooperative_id],
    queryFn: () =>
      cooperativeService.getCurrentMilkPrice(profile!.cooperative_id),
    enabled: !!profile?.cooperative_id,
  });
}

export function useMilkPrices() {
  const { profile } = useAuthStore();

  return useQuery({
    queryKey: ["milk-prices", profile?.cooperative_id],
    queryFn: () => cooperativeService.getMilkPrices(profile!.cooperative_id),
    enabled: !!profile?.cooperative_id,
  });
}

export function useDeductionTypes() {
  const { profile } = useAuthStore();

  return useQuery({
    queryKey: ["deduction-types", profile?.cooperative_id],
    queryFn: () =>
      cooperativeService.getDeductionTypes(profile!.cooperative_id),
    enabled: !!profile?.cooperative_id,
  });
}

export function useCreateMilkPrice() {
  const queryClient = useQueryClient();
  const { profile } = useAuthStore();

  return useMutation({
    mutationFn: (data: { price_per_kg: number; effective_from: string }) =>
      cooperativeService.createMilkPrice({
        ...data,
        cooperative_id: profile!.cooperative_id,
        created_by: profile!.id,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["milk-price"] });
      queryClient.invalidateQueries({ queryKey: ["milk-prices"] });
    },
  });
}

export function useCreateDeductionType() {
  const queryClient = useQueryClient();
  const { profile } = useAuthStore();

  return useMutation({
    mutationFn: (data: {
      name: string;
      description?: string;
      calculation_type: "fixed" | "percentage";
      default_value: number;
    }) =>
      cooperativeService.createDeductionType({
        ...data,
        cooperative_id: profile!.cooperative_id,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deduction-types"] });
    },
  });
}

export function useUpdateDeductionType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      ...updates
    }: {
      id: string;
      name?: string;
      description?: string;
      calculation_type?: "fixed" | "percentage";
      default_value?: number;
      is_active?: boolean;
    }) => cooperativeService.updateDeductionType(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deduction-types"] });
    },
  });
}

export function useDeleteDeductionType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cooperativeService.deleteDeductionType(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deduction-types"] });
    },
  });
}

export function useChangeUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      targetUserId,
      newRole,
    }: {
      targetUserId: string;
      newRole: UserRole;
    }) => cooperativeService.changeUserRole(targetUserId, newRole),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["collectors"] });
    },
  });
}
