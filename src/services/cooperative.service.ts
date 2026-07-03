import { supabase } from "../lib/supabase";
import { Cooperative, MilkPrice, DeductionType, UserRole } from "../types/database.types";

export async function getCooperative(cooperativeId: string) {
  const { data, error } = await supabase
    .from("cooperatives")
    .select("*")
    .eq("id", cooperativeId)
    .single();

  if (error) throw error;
  return data as Cooperative;
}

export async function updateCooperative(
  cooperativeId: string,
  updates: Partial<Pick<Cooperative, "name" | "city" | "district" | "phone" | "tax_no">>
) {
  const { data, error } = await supabase
    .from("cooperatives")
    .update(updates)
    .eq("id", cooperativeId)
    .select()
    .single();

  if (error) throw error;
  return data as Cooperative;
}

export async function getCurrentMilkPrice(cooperativeId: string) {
  const today = new Date().toISOString().split("T")[0];
  const { data, error } = await supabase
    .from("milk_prices")
    .select("*")
    .eq("cooperative_id", cooperativeId)
    .lte("effective_from", today)
    .order("effective_from", { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== "PGRST116") throw error;
  return data as MilkPrice | null;
}

export async function getMilkPrices(cooperativeId: string) {
  const { data, error } = await supabase
    .from("milk_prices")
    .select("*")
    .eq("cooperative_id", cooperativeId)
    .order("effective_from", { ascending: false });

  if (error) throw error;
  return data as MilkPrice[];
}

export async function createMilkPrice(price: {
  cooperative_id: string;
  price_per_kg: number;
  effective_from: string;
  created_by?: string;
}) {
  const { data, error } = await supabase
    .from("milk_prices")
    .insert(price)
    .select()
    .single();

  if (error) throw error;
  return data as MilkPrice;
}

export async function getDeductionTypes(cooperativeId: string) {
  const { data, error } = await supabase
    .from("deduction_types")
    .select("*")
    .eq("cooperative_id", cooperativeId)
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return data as DeductionType[];
}

export async function createDeductionType(deduction: {
  cooperative_id: string;
  name: string;
  description?: string;
  calculation_type: "fixed" | "percentage";
  default_value: number;
  sort_order?: number;
}) {
  const { data, error } = await supabase
    .from("deduction_types")
    .insert(deduction)
    .select()
    .single();

  if (error) throw error;
  return data as DeductionType;
}

export async function updateDeductionType(
  id: string,
  updates: Partial<Pick<DeductionType, "name" | "description" | "calculation_type" | "default_value" | "is_active" | "sort_order">>
) {
  const { data, error } = await supabase
    .from("deduction_types")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as DeductionType;
}

export async function deleteDeductionType(id: string) {
  const { error } = await supabase.from("deduction_types").delete().eq("id", id);
  if (error) throw error;
}

export async function changeUserRole(targetUserId: string, newRole: UserRole) {
  const { error } = await supabase.rpc("change_user_role", {
    target_user_id: targetUserId,
    new_role: newRole,
  });

  if (error) throw error;
}

export async function toggleUserActive(userId: string, isActive: boolean) {
  const { error } = await supabase
    .from("profiles")
    .update({ is_active: isActive })
    .eq("id", userId);

  if (error) throw error;
}
