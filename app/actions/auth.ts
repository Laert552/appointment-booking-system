"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setAuthCookie, clearAuthCookie } from "@/lib/auth";
import { loginSchema, doctorRegisterSchema, patientRegisterSchema } from "@/lib/validations";

export type ActionState = {
  error?: string;
  success?: boolean;
  message?: string;
};

export async function loginAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const raw = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    include: { doctor: true, patient: true },
  });

  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return { error: "Неверный email или пароль" };
  }

  await setAuthCookie({
    userId: user.id,
    email: user.email,
    role: user.role as "ADMIN" | "DOCTOR" | "PATIENT",
    doctorId: user.doctor?.id,
    patientId: user.patient?.id,
    doctorStatus: user.doctor?.status as "PENDING" | "APPROVED" | "REJECTED" | undefined,
  });

  const dest =
    user.role === "ADMIN" ? "/admin" : user.role === "DOCTOR" ? "/doctor" : "/patient";
  redirect(dest);
}

export async function registerDoctorAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const raw = Object.fromEntries(formData.entries());
  const parsed = doctorRegisterSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });
  if (existingUser) {
    return { error: "Аккаунт с таким email уже существует" };
  }

  const existingLicense = await prisma.doctor.findUnique({
    where: { licenseNumber: parsed.data.licenseNumber },
  });
  if (existingLicense) {
    return { error: "Врач с таким номером лицензии уже зарегистрирован" };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      phone: parsed.data.phone,
      role: "DOCTOR",
      doctor: {
        create: {
          specialization: parsed.data.specialization,
          licenseNumber: parsed.data.licenseNumber,
          clinicName: parsed.data.clinicName,
          bio: parsed.data.bio ?? null,
          status: "PENDING",
        },
      },
    },
  });

  redirect("/login?registered=doctor");
}

export async function registerPatientAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const raw = Object.fromEntries(formData.entries());
  const parsed = patientRegisterSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });
  if (existingUser) {
    return { error: "Аккаунт с таким email уже существует" };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      phone: parsed.data.phone,
      role: "PATIENT",
      patient: {
        create: {
          dateOfBirth: parsed.data.dateOfBirth ? new Date(parsed.data.dateOfBirth) : null,
          gender: parsed.data.gender,
          medicalNote: parsed.data.medicalNote ?? null,
        },
      },
    },
    include: { patient: true },
  });

  await setAuthCookie({
    userId: user.id,
    email: user.email,
    role: "PATIENT",
    patientId: user.patient?.id,
  });

  redirect("/patient");
}

export async function logoutAction(): Promise<void> {
  await clearAuthCookie();
  redirect("/");
}
