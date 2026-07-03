import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { MilkEntry, MemberPaymentSummary } from "../types/database.types";

function escapeCSV(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function exportMilkEntriesToCSV(
  entries: any[],
  filename?: string
) {
  const headers = ["Tarih", "Üye", "Üye No", "Öğün", "Miktar (lt)", "Birim Fiyat", "Toplam", "Not"];
  const rows = entries.map((e) => [
    e.entry_date,
    e.member?.profile?.full_name ?? "",
    e.member?.member_no ?? "",
    e.entry_type === "morning" ? "Sabah" : "Akşam",
    e.quantity_kg,
    e.unit_price,
    e.total_amount,
    e.notes ?? "",
  ]);

  const csv = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) => row.map(escapeCSV).join(",")),
  ].join("\n");

  const name = filename ?? `sut_kayitlari_${new Date().toISOString().split("T")[0]}`;
  return await saveAndShareCSV(csv, name);
}

export async function exportPaymentSummariesToCSV(
  summaries: any[],
  periodName: string
) {
  const headers = ["Üye", "Üye No", "Toplam Kayıt", "Toplam Süt (lt)", "Brüt Tutar", "Kesintiler", "Net Tutar"];
  const rows = summaries.map((s) => [
    s.member?.profile?.full_name ?? "",
    s.member?.member_no ?? "",
    s.total_entries,
    s.total_milk_kg,
    s.gross_amount,
    s.total_deductions,
    s.net_amount,
  ]);

  const csv = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) => row.map(escapeCSV).join(",")),
  ].join("\n");

  const safeName = periodName.replace(/[^a-zA-Z0-9_-]/g, "_");
  return await saveAndShareCSV(csv, `odeme_${safeName}`);
}

export async function exportMemberHistoryToCSV(
  entries: MilkEntry[],
  memberName: string
) {
  const headers = ["Tarih", "Öğün", "Miktar (lt)", "Birim Fiyat", "Toplam", "Not"];
  const rows = entries.map((e) => [
    e.entry_date,
    e.entry_type === "morning" ? "Sabah" : "Akşam",
    e.quantity_kg,
    e.unit_price,
    e.total_amount,
    e.notes ?? "",
  ]);

  const csv = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) => row.map(escapeCSV).join(",")),
  ].join("\n");

  const safeName = memberName.replace(/[^a-zA-Z0-9_-]/g, "_");
  return await saveAndShareCSV(csv, `sut_gecmisi_${safeName}`);
}

async function saveAndShareCSV(csv: string, name: string) {
  const bom = "\uFEFF";
  const file = new File(Paths.cache, `${name}.csv`);
  file.create({ overwrite: true, intermediates: true });
  file.write(bom + csv, {
    encoding: "utf8",
  });

  const filePath = file.uri;

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(filePath, {
      mimeType: "text/csv",
      UTI: "public.comma-separated-values-text",
    });
  }
  return filePath;
}
