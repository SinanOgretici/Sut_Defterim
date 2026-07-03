import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../stores/authStore";
import * as paymentService from "../services/payment.service";

export function usePaymentPeriods() {
  const { profile } = useAuthStore();

  return useQuery({
    queryKey: ["payment-periods", profile?.cooperative_id],
    queryFn: () => paymentService.getPaymentPeriods(profile!.cooperative_id),
    enabled: !!profile?.cooperative_id,
  });
}

export function useMyPaymentSummaries() {
  const { memberDetails } = useAuthStore();

  return useQuery({
    queryKey: ["payment-summaries", "my", memberDetails?.id],
    queryFn: () => paymentService.getMyPaymentSummaries(memberDetails!.id),
    enabled: !!memberDetails?.id,
  });
}

export function usePeriodPaymentSummaries(periodId: string) {
  return useQuery({
    queryKey: ["payment-summaries", "period", periodId],
    queryFn: () => paymentService.getMemberPaymentSummaries(periodId),
    enabled: !!periodId,
  });
}

export function usePaymentDeductions(summaryId: string) {
  return useQuery({
    queryKey: ["payment-deductions", summaryId],
    queryFn: () => paymentService.getPaymentDeductions(summaryId),
    enabled: !!summaryId,
  });
}

export function useCreatePaymentPeriod() {
  const queryClient = useQueryClient();
  const { profile } = useAuthStore();

  return useMutation({
    mutationFn: (data: {
      name: string;
      period_type: "biweekly" | "monthly";
      start_date: string;
      end_date: string;
    }) =>
      paymentService.createPaymentPeriod({
        ...data,
        cooperative_id: profile!.cooperative_id,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-periods"] });
    },
  });
}

export function useUpdatePaymentPeriodStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      periodId,
      status,
    }: {
      periodId: string;
      status: "open" | "calculating" | "closed";
    }) => paymentService.updatePaymentPeriodStatus(periodId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-periods"] });
      queryClient.invalidateQueries({ queryKey: ["payment-summaries"] });
    },
  });
}

export function useSaveMemberPaymentSummary() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (summary: Parameters<typeof paymentService.saveMemberPaymentSummary>[0]) =>
      paymentService.saveMemberPaymentSummary(summary),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-summaries"] });
    },
  });
}

export function useSavePaymentDeductions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      summaryId,
      deductions,
    }: {
      summaryId: string;
      deductions: Parameters<typeof paymentService.savePaymentDeductions>[1];
    }) => paymentService.savePaymentDeductions(summaryId, deductions),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-deductions"] });
    },
  });
}

export function useClearPeriodCalculations() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (periodId: string) => paymentService.clearPeriodCalculations(periodId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-summaries"] });
      queryClient.invalidateQueries({ queryKey: ["payment-deductions"] });
    },
  });
}
