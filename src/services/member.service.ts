import { supabase } from "../lib/supabase";
import { MemberWithProfile } from "../types/database.types";

export async function getMembers(cooperativeId: string) {
  const { data, error } = await supabase
    .from("members")
    .select("*, profile:profiles!inner(*)")
    .eq("cooperative_id", cooperativeId)
    .order("member_no", { ascending: true });

  if (error) throw error;
  return data as MemberWithProfile[];
}

export async function getMember(memberId: string) {
  const { data, error } = await supabase
    .from("members")
    .select("*, profile:profiles!inner(*)")
    .eq("id", memberId)
    .single();

  if (error) throw error;
  return data as MemberWithProfile;
}

export async function createMember(member: {
  profile_id: string;
  cooperative_id: string;
  member_no: string;
  iban?: string;
  address?: string;
  notes?: string;
}) {
  const { data, error } = await supabase
    .from("members")
    .insert(member)
    .select("*, profile:profiles!inner(*)")
    .single();

  if (error) throw error;
  return data as MemberWithProfile;
}

export async function updateMember(
  memberId: string,
  updates: {
    member_no?: string;
    iban?: string;
    address?: string;
    notes?: string;
  }
) {
  const { data, error } = await supabase
    .from("members")
    .update(updates)
    .eq("id", memberId)
    .select("*, profile:profiles!inner(*)")
    .single();

  if (error) throw error;
  return data as MemberWithProfile;
}

export async function deleteMember(memberId: string) {
  const { error } = await supabase.from("members").delete().eq("id", memberId);
  if (error) throw error;
}

export async function searchMembers(cooperativeId: string, query: string) {
  const { data, error } = await supabase
    .from("members")
    .select("*, profile:profiles!inner(*)")
    .eq("cooperative_id", cooperativeId)
    .or(`member_no.ilike.%${query}%,profile.full_name.ilike.%${query}%`)
    .order("member_no", { ascending: true })
    .limit(20);

  if (error) throw error;
  return data as MemberWithProfile[];
}
