export const ROLES = {
  MEMBER: "member",
  COLLECTOR: "collector",
  ADMIN: "admin",
} as const;

export const PERIOD_TYPES = {
  BIWEEKLY: "biweekly",
  MONTHLY: "monthly",
} as const;

export const CALCULATION_TYPES = {
  FIXED: "fixed",
  PERCENTAGE: "percentage",
} as const;

export const ENTRY_TYPES = {
  MORNING: "morning",
  EVENING: "evening",
} as const;

export const PERIOD_STATUS = {
  OPEN: "open",
  CALCULATING: "calculating",
  CLOSED: "closed",
} as const;

export const ROLE_LABELS: Record<string, string> = {
  member: "Üye",
  collector: "Toplayıcı",
  admin: "Yönetici",
};

export const ENTRY_TYPE_LABELS: Record<string, string> = {
  morning: "Sabah",
  evening: "Akşam",
};

export const PERIOD_STATUS_LABELS: Record<string, string> = {
  open: "Açık",
  calculating: "Hesaplanıyor",
  closed: "Kapalı",
};

export const CALCULATION_TYPE_LABELS: Record<string, string> = {
  fixed: "Sabit Tutar",
  percentage: "Yüzde",
};
