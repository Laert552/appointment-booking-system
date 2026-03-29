"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export type AdminActionState = {
  error?: string;
  success?: boolean;
};

async function requireAdmin() {
  const user = await getAuthUser();
  if (!user || user.role !== "ADMIN") throw new Error("Нет доступа");
  return user;
}

export async function getDoctorRequests(statusFilter?: string) {
  await requireAdmin();

  const where =
    statusFilter && statusFilter !== "ALL"
      ? { status: statusFilter as "PENDING" | "APPROVED" | "REJECTED" }
      : {};

  return prisma.doctor.findMany({
    where,
    include: { user: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getDoctorRequestById(id: string) {
  await requireAdmin();
  return prisma.doctor.findUnique({
    where: { id },
    include: {
      user: true,
      _count: { select: { slots: true, appointments: true } },
    },
  });
}

export async function approveDoctorAction(doctorId: string): Promise<AdminActionState> {
  try {
    await requireAdmin();
    await prisma.doctor.update({
      where: { id: doctorId },
      data: { status: "APPROVED", rejectionReason: null },
    });
    revalidatePath("/admin");
    return { success: true };
  } catch {
    return { error: "Не удалось одобрить врача" };
  }
}

export async function rejectDoctorAction(
  doctorId: string,
  reason: string
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    if (!reason.trim()) return { error: "Укажите причину отклонения" };

    await prisma.doctor.update({
      where: { id: doctorId },
      data: { status: "REJECTED", rejectionReason: reason.trim() },
    });
    revalidatePath("/admin");
    return { success: true };
  } catch {
    return { error: "Не удалось отклонить заявку" };
  }
}

export async function getAdminStats() {
  await requireAdmin();
  const [pending, approved, rejected, totalPatients] = await Promise.all([
    prisma.doctor.count({ where: { status: "PENDING" } }),
    prisma.doctor.count({ where: { status: "APPROVED" } }),
    prisma.doctor.count({ where: { status: "REJECTED" } }),
    prisma.patient.count(),
  ]);
  return { pending, approved, rejected, totalPatients };
}
