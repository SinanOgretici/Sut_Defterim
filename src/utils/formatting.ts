import { format, parseISO, isToday, isYesterday } from "date-fns";
import { tr } from "date-fns/locale";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatLt(lt: number): string {
  return `${lt.toFixed(1)} lt`;
}

export function formatDate(dateStr: string): string {
  const date = parseISO(dateStr);
  return format(date, "dd MMMM yyyy", { locale: tr });
}

export function formatDateShort(dateStr: string): string {
  const date = parseISO(dateStr);
  return format(date, "dd.MM.yyyy", { locale: tr });
}

export function formatDateRelative(dateStr: string): string {
  const date = parseISO(dateStr);
  if (isToday(date)) return "Bugün";
  if (isYesterday(date)) return "Dün";
  return format(date, "dd MMMM", { locale: tr });
}

export function formatDayWithWeekday(dateStr: string): string {
  const date = parseISO(dateStr);
  return format(date, "dd MMMM EEEE", { locale: tr });
}

export function formatTimeAgo(dateStr: string): string {
  const date = parseISO(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return "şimdi";
  if (diffMin < 60) return `${diffMin} dk önce`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} saat önce`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay} gün önce`;
}

export function formatPeriodName(startDate: string, endDate: string): string {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  return `${format(start, "dd", { locale: tr })}-${format(end, "dd MMMM yyyy", { locale: tr })}`;
}

export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 10) {
    return `0${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6, 8)} ${cleaned.slice(8)}`;
  }
  if (cleaned.length === 11 && cleaned.startsWith("0")) {
    return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7, 9)} ${cleaned.slice(9)}`;
  }
  return phone;
}

export function maskIban(iban: string): string {
  if (iban.length < 10) return iban;
  return `${iban.slice(0, 4)} **** **** **${iban.slice(-2)}`;
}
