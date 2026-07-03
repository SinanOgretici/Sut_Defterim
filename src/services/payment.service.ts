import { supabase } from "../lib/supabase";
import { PaymentPeriod, MemberPaymentSummary } from "../types/database.types";

export async function getPaymentPeriods(cooperativeId: string) {
  const { data, error } = await supabase
    .from("payment_periods")
    .select("*")
    .eq("cooperative_id", cooperativeId)
    .order("start_date", { ascending: false });

  if (error) throw error;
  return data as PaymentPeriod[];
}

export async function getPaymentPeriod(periodId: string) {
  const { data, error } = await supabase
    .from("payment_periods")
    .select("*")
    .eq("id", periodId)
    .single();

  if (error) throw error;
  return data as PaymentPeriod;
}

export async function createPaymentPeriod(period: {
  cooperative_id: string;
  name: string;
  period_type: "biweekly" | "monthly";
  start_date: string;
  end_date: string;
}) {
  const { data, error } = await supabase
    .from("payment_periods")
    .insert(period)
    .select()
    .single();

  if (error) throw error;
  return data as PaymentPeriod;
}

export async function updatePaymentPeriodStatus(
  periodId: string,
  status: "open" | "calculating" | "closed"
) {
  const { data, error } = await supabase
    .from("payment_periods")
    .update({ status })
    .eq("id", periodId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getMemberPaymentSummaries(
  periodId: string,
  memberId?: string
) {
  let query = supabase
    .from("member_payment_summaries")
    .select(
      `*, member:members!inner(*, profile:profiles!inner(*)), payment_period:payment_periods!inner(*)`
    )
    .eq("payment_period_id", periodId);

  if (memberId) {
    query = query.eq("member_id", memberId);
  }

  const { data, error } = await query.order("net_amount", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getMyPaymentSummaries(memberId: string) {
  const { data, error } = await supabase
    .from("member_payment_summaries")
    .select(
      `*, payment_period:payment_periods!inner(*)`
    )
    .eq("member_id", memberId)
    .order("calculated_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getPaymentDeductions(summaryId: string) {
  const { data, error } = await supabase
    .from("member_payment_deductions")
    .select("*, deduction_type:deduction_types!inner(*)")
    .eq("summary_id", summaryId);

  if (error) throw error;
  return data;
}

export async function saveMemberPaymentSummary(summary: {
  cooperative_id: string;
  payment_period_id: string;
  member_id: string;
  total_entries: number;
  total_milk_kg: number;
  gross_amount: number;
  total_deductions: number;
  net_amount: number;
  calculated_at: string;
}) {
  const { data, error } = await supabase
    .from("member_payment_summaries")
    .upsert(summary, { onConflict: "payment_period_id,member_id" })
    .select()
    .single();

  if (error) throw error;
  return data as MemberPaymentSummary;
}

export async function savePaymentDeductions(
  summaryId: string,
  deductions: {
    deduction_type_id: string;
    calculation_type: string;
    rate_or_amount: number;
    calculated_amount: number;
  }[]
) {
  await supabase
    .from("member_payment_deductions")
    .delete()
    .eq("summary_id", summaryId);

  if (deductions.length === 0) return;

  const { error } = await supabase
    .from("member_payment_deductions")
    .insert(deductions.map((d) => ({ ...d, summary_id: summaryId })));

  if (error) throw error;
}

export async function clearPeriodCalculations(periodId: string) {
  const { error } = await supabase
    .from("member_payment_summaries")
    .delete()
    .eq("payment_period_id", periodId);

  if (error) throw error;
}
