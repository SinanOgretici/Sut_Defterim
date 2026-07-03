import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Geçerli bir email adresi girin"),
  password: z.string().min(6, "Şifre en az 6 karakter olmalı"),
});

export const registerSchema = z
  .object({
    full_name: z.string().min(2, "Ad soyad en az 2 karakter olmalı"),
    phone: z.string().min(10, "Geçerli bir telefon numarası girin"),
    email: z.string().email("Geçerli bir email adresi girin"),
    password: z.string().min(6, "Şifre en az 6 karakter olmalı"),
    password_confirm: z.string(),
    cooperative_code: z.string().length(6, "Kooperatif kodu 6 haneli olmalı"),
  })
  .refine((data) => data.password === data.password_confirm, {
    message: "Şifreler eşleşmiyor",
    path: ["password_confirm"],
  });

export const milkEntrySchema = z.object({
  member_id: z.string().min(1, "Üye seçimi gerekli"),
  entry_date: z.string().min(1, "Tarih gerekli"),
  quantity_kg: z
    .number({ invalid_type_error: "Geçerli bir miktar girin" })
    .positive("Miktar 0'dan büyük olmalı")
    .max(9999, "Miktar çok büyük"),
  entry_type: z.enum(["morning", "evening"]),
  notes: z.string().optional(),
});

export const pricingSchema = z.object({
  price_per_kg: z
    .number({ invalid_type_error: "Geçerli bir fiyat girin" })
    .positive("Fiyat 0'dan büyük olmalı"),
  effective_from: z.string().min(1, "Başlangıç tarihi gerekli"),
});

export const deductionTypeSchema = z.object({
  name: z.string().min(1, "Kesinti adı gerekli"),
  calculation_type: z.enum(["fixed", "percentage"]),
  default_value: z
    .number({ invalid_type_error: "Geçerli bir değer girin" })
    .positive("Değer 0'dan büyük olmalı"),
});

export const memberSchema = z.object({
  full_name: z.string().min(2, "Ad soyad en az 2 karakter olmalı"),
  member_no: z.string().min(1, "Üye numarası gerekli"),
  phone: z.string().optional(),
  iban: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

export const profileSchema = z.object({
  full_name: z.string().min(2, "Ad soyad en az 2 karakter olmalı"),
  phone: z.string().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type MilkEntryFormData = z.infer<typeof milkEntrySchema>;
export type PricingFormData = z.infer<typeof pricingSchema>;
export type DeductionTypeFormData = z.infer<typeof deductionTypeSchema>;
export type MemberFormData = z.infer<typeof memberSchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
