export type UserRole = "member" | "collector" | "admin";
export type CooperativeStatus = "active" | "inactive";
export type PeriodType = "biweekly" | "monthly";
export type PeriodStatus = "open" | "calculating" | "closed";
export type CalculationType = "fixed" | "percentage";
export type EntryType = "morning" | "evening";

export interface Cooperative {
  id: string;
  code: string;
  name: string;
  city: string | null;
  district: string | null;
  phone: string | null;
  tax_no: string | null;
  status: CooperativeStatus;
  created_at: string;
}

export interface Profile {
  id: string;
  cooperative_id: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  is_active: boolean;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Member {
  id: string;
  profile_id: string;
  cooperative_id: string;
  member_no: string;
  iban: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
}

export interface Collector {
  id: string;
  profile_id: string;
  cooperative_id: string;
  vehicle_plate: string | null;
  route_name: string | null;
  is_on_duty: boolean;
  created_at: string;
}

export interface MilkPrice {
  id: string;
  cooperative_id: string;
  price_per_kg: number;
  effective_from: string;
  effective_to: string | null;
  created_by: string | null;
  created_at: string;
}

export interface MilkEntry {
  id: string;
  cooperative_id: string;
  member_id: string;
  collector_id: string | null;
  entry_date: string;
  quantity_kg: number;
  unit_price: number;
  total_amount: number;
  entry_type: EntryType;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface DeductionType {
  id: string;
  cooperative_id: string;
  name: string;
  description: string | null;
  calculation_type: CalculationType;
  default_value: number;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface PaymentPeriod {
  id: string;
  cooperative_id: string;
  name: string;
  period_type: PeriodType;
  start_date: string;
  end_date: string;
  status: PeriodStatus;
  created_at: string;
}

export interface MemberPaymentSummary {
  id: string;
  cooperative_id: string;
  payment_period_id: string;
  member_id: string;
  total_entries: number;
  total_milk_kg: number;
  gross_amount: number;
  total_deductions: number;
  net_amount: number;
  calculated_at: string;
}

export interface MemberPaymentDeduction {
  id: string;
  summary_id: string;
  deduction_type_id: string;
  calculation_type: CalculationType;
  rate_or_amount: number;
  calculated_amount: number;
  created_at: string;
}

export interface CollectorLocation {
  id: string;
  cooperative_id: string;
  collector_id: string;
  latitude: number;
  longitude: number;
  heading: number | null;
  speed: number | null;
  recorded_at: string;
}

// View types
export interface CollectorLastLocation {
  id: string;
  cooperative_id: string;
  collector_id: string;
  profile_id: string;
  collector_name: string;
  vehicle_plate: string | null;
  latitude: number;
  longitude: number;
  heading: number | null;
  speed: number | null;
  recorded_at: string;
}

export interface MemberDailySummary {
  member_id: string;
  cooperative_id: string;
  entry_date: string;
  daily_kg: number;
  daily_amount: number;
  entry_count: number;
}

// Joined types
export interface MilkEntryWithMember extends MilkEntry {
  member: Pick<Member, "id" | "member_no"> & {
    profile: Pick<Profile, "full_name">;
  };
}

export interface MemberWithProfile extends Member {
  profile: Profile;
}

export interface CollectorWithProfile extends Collector {
  profile: Profile;
}

export interface PaymentSummaryWithDetails extends MemberPaymentSummary {
  member: MemberWithProfile;
  payment_period: PaymentPeriod;
  deductions: (MemberPaymentDeduction & {
    deduction_type: DeductionType;
  })[];
}

// Supabase Database type for client
export interface Database {
  public: {
    Tables: {
      cooperatives: { Row: Cooperative; Insert: Omit<Cooperative, "id" | "created_at">; Update: Partial<Omit<Cooperative, "id">> };
      profiles: { Row: Profile; Insert: Omit<Profile, "created_at" | "updated_at">; Update: Partial<Omit<Profile, "id" | "created_at">> };
      members: { Row: Member; Insert: Omit<Member, "id" | "created_at">; Update: Partial<Omit<Member, "id">> };
      collectors: { Row: Collector; Insert: Omit<Collector, "id" | "created_at">; Update: Partial<Omit<Collector, "id">> };
      milk_prices: { Row: MilkPrice; Insert: Omit<MilkPrice, "id" | "created_at">; Update: Partial<Omit<MilkPrice, "id">> };
      milk_entries: { Row: MilkEntry; Insert: Omit<MilkEntry, "id" | "total_amount" | "created_at" | "updated_at">; Update: Partial<Omit<MilkEntry, "id" | "total_amount">> };
      deduction_types: { Row: DeductionType; Insert: Omit<DeductionType, "id" | "created_at">; Update: Partial<Omit<DeductionType, "id">> };
      payment_periods: { Row: PaymentPeriod; Insert: Omit<PaymentPeriod, "id" | "created_at">; Update: Partial<Omit<PaymentPeriod, "id">> };
      member_payment_summaries: { Row: MemberPaymentSummary; Insert: Omit<MemberPaymentSummary, "id">; Update: Partial<Omit<MemberPaymentSummary, "id">> };
      member_payment_deductions: { Row: MemberPaymentDeduction; Insert: Omit<MemberPaymentDeduction, "id" | "created_at">; Update: Partial<Omit<MemberPaymentDeduction, "id">> };
      collector_locations: { Row: CollectorLocation; Insert: Omit<CollectorLocation, "id">; Update: Partial<Omit<CollectorLocation, "id">> };
    };
    Views: {
      v_collector_last_location: { Row: CollectorLastLocation };
      v_member_daily_summary: { Row: MemberDailySummary };
    };
    Functions: {
      get_my_cooperative_id: { Args: Record<string, never>; Returns: string };
      get_my_role: { Args: Record<string, never>; Returns: string };
      change_user_role: { Args: { target_user_id: string; new_role: UserRole }; Returns: void };
    };
  };
}
