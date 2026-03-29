import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Укажите корректный email"),
  password: z.string().min(6, "Пароль не короче 6 символов"),
});

export const doctorRegisterSchema = z.object({
  name: z.string().min(2, "ФИО не короче 2 символов"),
  email: z.string().email("Укажите корректный email"),
  password: z.string().min(6, "Пароль не короче 6 символов"),
  phone: z.string().min(7, "Телефон не короче 7 символов"),
  specialization: z.string().min(2, "Укажите специализацию"),
  licenseNumber: z.string().min(3, "Укажите номер лицензии / сертификата"),
  clinicName: z.string().min(2, "Укажите название клиники"),
  bio: z.string().optional(),
});

export const patientRegisterSchema = z.object({
  name: z.string().min(2, "ФИО не короче 2 символов"),
  email: z.string().email("Укажите корректный email"),
  password: z.string().min(6, "Пароль не короче 6 символов"),
  phone: z.string().min(7, "Телефон не короче 7 символов"),
  dateOfBirth: z.string().min(1, "Укажите дату рождения"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  medicalNote: z.string().optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, "Имя не короче 2 символов"),
  phone: z.string().optional(),
  specialization: z.string().min(2, "Укажите специализацию"),
  clinicName: z.string().min(2, "Укажите название клиники"),
  bio: z.string().optional(),
});

export const slotSchema = z.object({
  startTime: z.string().min(1, "Укажите время начала"),
  endTime: z.string().min(1, "Укажите время окончания"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type DoctorRegisterInput = z.infer<typeof doctorRegisterSchema>;
export type PatientRegisterInput = z.infer<typeof patientRegisterSchema>;
export type SlotInput = z.infer<typeof slotSchema>;
