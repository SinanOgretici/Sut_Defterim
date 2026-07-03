import { DeductionType, MilkEntry } from "../types/database.types";

export interface DeductionResult {
  deduction_type_id: string;
  name: string;
  calculation_type: "fixed" | "percentage";
  rate_or_amount: number;
  calculated_amount: number;
}

function toNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function calculateGrossAmount(entries: Pick<MilkEntry, "quantity_kg" | "unit_price">[]): number {
  return entries.reduce(
    (sum, e) => sum + toNumber(e.quantity_kg) * toNumber(e.unit_price),
    0
  );
}

export function calculateTotalKg(entries: Pick<MilkEntry, "quantity_kg">[]): number {
  return entries.reduce((sum, e) => sum + toNumber(e.quantity_kg), 0);
}

export function calculateDeductions(
  grossAmount: number,
  deductionTypes: DeductionType[]
): DeductionResult[] {
  return deductionTypes
    .filter((d) => d.is_active)
    .map((d) => {
      const calculated_amount =
        d.calculation_type === "percentage"
          ? (grossAmount * toNumber(d.default_value)) / 100
          : toNumber(d.default_value);

      return {
        deduction_type_id: d.id,
        name: d.name,
        calculation_type: d.calculation_type,
        rate_or_amount: toNumber(d.default_value),
        calculated_amount: Math.round(calculated_amount * 100) / 100,
      };
    });
}

export function calculateNetAmount(
  grossAmount: number,
  deductions: DeductionResult[]
): number {
  const totalDeductions = deductions.reduce((sum, d) => sum + d.calculated_amount, 0);
  return Math.round((grossAmount - totalDeductions) * 100) / 100;
}

export function calculatePeriodSummary(
  entries: Pick<MilkEntry, "quantity_kg" | "unit_price">[],
  deductionTypes: DeductionType[]
) {
  const totalKg = calculateTotalKg(entries);
  const grossAmount = calculateGrossAmount(entries);
  const deductions = calculateDeductions(grossAmount, deductionTypes);
  const totalDeductions = deductions.reduce((sum, d) => sum + d.calculated_amount, 0);
  const netAmount = calculateNetAmount(grossAmount, deductions);

  return {
    total_entries: entries.length,
    total_milk_kg: totalKg,
    gross_amount: grossAmount,
    total_deductions: Math.round(totalDeductions * 100) / 100,
    net_amount: netAmount,
    deductions,
  };
}
