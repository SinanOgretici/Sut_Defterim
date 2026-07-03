import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../stores/authStore";
import * as memberService from "../services/member.service";

export function useMembers() {
  const { profile } = useAuthStore();

  return useQuery({
    queryKey: ["members", profile?.cooperative_id],
    queryFn: () => memberService.getMembers(profile!.cooperative_id),
    enabled: !!profile?.cooperative_id,
  });
}

export function useMember(memberId: string) {
  return useQuery({
    queryKey: ["members", memberId],
    queryFn: () => memberService.getMember(memberId),
    enabled: !!memberId,
  });
}

export function useSearchMembers(query: string) {
  const { profile } = useAuthStore();

  return useQuery({
    queryKey: ["members", "search", profile?.cooperative_id, query],
    queryFn: () => memberService.searchMembers(profile!.cooperative_id, query),
    enabled: !!profile?.cooperative_id && query.length >= 1,
  });
}

export function useUpdateMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      ...updates
    }: {
      id: string;
      member_no?: string;
      iban?: string;
      address?: string;
      notes?: string;
    }) => memberService.updateMember(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
    },
  });
}
