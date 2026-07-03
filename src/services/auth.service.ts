import { supabase } from "../lib/supabase";
import { Profile, Member, Collector } from "../types/database.types";

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

export async function signUp(
  email: string,
  password: string,
  metadata: { full_name: string; phone: string; cooperative_id: string }
) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: metadata.full_name,
        phone: metadata.phone,
        cooperative_id: metadata.cooperative_id,
      },
    },
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw error;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw error;
  return data;
}

export async function updateProfile(
  userId: string,
  updates: Partial<Pick<Profile, "full_name" | "phone" | "avatar_url">>
) {
  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getMemberDetails(profileId: string): Promise<Member | null> {
  const { data, error } = await supabase
    .from("members")
    .select("*")
    .eq("profile_id", profileId)
    .single();

  if (error && error.code !== "PGRST116") throw error;
  return data;
}

export async function getCollectorDetails(profileId: string): Promise<Collector | null> {
  const { data, error } = await supabase
    .from("collectors")
    .select("*")
    .eq("profile_id", profileId)
    .single();

  if (error && error.code !== "PGRST116") throw error;
  return data;
}

export async function lookupCooperativeByCode(code: string) {
  const { data, error } = await supabase
    .from("cooperatives")
    .select("id, name, city, code")
    .eq("code", code.trim())
    .eq("status", "active")
    .single();

  if (error) throw new Error("Kooperatif bulunamadı. 6 haneli kodu kontrol edin.");
  return data;
}
