import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../stores/authStore";
import * as authService from "../services/auth.service";
import { ProfileFormData } from "../utils/validation";

export function useProfile() {
  const { profile, setProfile } = useAuthStore();
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      if (!profile) throw new Error("Profil bulunamadı");
      return authService.updateProfile(profile.id, data);
    },
    onSuccess: (data) => {
      setProfile(data);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  return {
    profile,
    updateProfile: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
  };
}
