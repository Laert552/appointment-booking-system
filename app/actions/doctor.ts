"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export type DoctorActionState = {
  error?: string;
  success?: boolean;
};

async function requireDoctor() {
  const user = await getAuthUser();
  if (!user || user.role !== "DOCTOR" || !user.doctorId) {
    throw new Error("Нет доступа");
  }
  return user;
}

export async function getDoctorProfile() {
  const user = await requireDoctor();
  return prisma.doctor.findUnique({
    where: { id: user.doctorId! },
    include: { user: true },
  });
}

export async function getDoctorDashboardData() {
  const user = await requireDoctor();
  const [doctor, totalSlots, bookedSlots, appointments] = await Promise.all([
    prisma.doctor.findUnique({
      where: { id: user.doctorId! },
      include: { user: true },
    }),
    prisma.slot.count({ where: { doctorId: user.doctorId! } }),
    prisma.slot.count({ where: { doctorId: user.doctorId!, isBooked: true } }),
    prisma.appointment.findMany({
      where: { doctorId: user.doctorId! },
      include: {
        patient: { include: { user: { select: { name: true } } } },
        slot: true,
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);
  return { doctor, totalSlots, bookedSlots, appointments };
}

export async function updateDoctorProfileAction(
  _prevState: DoctorActionState,
  formData: FormData
): Promise<DoctorActionState> {
  try {
    const user = await requireDoctor();

    const name = (formData.get("name") as string)?.trim();
    const phone = (formData.get("phone") as string)?.trim();
    const specialization = (formData.get("specialization") as string)?.trim();
    const clinicName = (formData.get("clinicName") as string)?.trim();
    const bio = (formData.get("bio") as string)?.trim();

    if (!name) return { error: "Укажите ФИО" };
    if (!specialization) return { error: "Укажите специализацию" };
    if (!clinicName) return { error: "Укажите название клиники" };

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.userId },
        data: { name, phone: phone || null },
      }),
      prisma.doctor.update({
        where: { id: user.doctorId! },
        data: { specialization, clinicName, bio: bio || null },
      }),
    ]);

    revalidatePath("/doctor/profile");
    revalidatePath("/doctor");
    return { success: true };
  } catch {
    return { error: "Не удалось сохранить профиль" };
  }
}

export async function addSlotAction(
  _prevState: DoctorActionState,
  formData: FormData
): Promise<DoctorActionState> {
  try {
    const user = await requireDoctor();

    const startTime = formData.get("startTime") as string;
    const endTime = formData.get("endTime") as string;

    if (!startTime || !endTime) {
      return { error: "Укажите время начала и окончания" };
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return { error: "Некорректный формат даты и времени" };
    }
    if (start >= end) {
      return { error: "Время окончания должно быть позже начала" };
    }
    if (start <= new Date()) {
      return { error: "Слот должен быть в будущем" };
    }

    const overlap = await prisma.slot.findFirst({
      where: {
        doctorId: user.doctorId!,
        OR: [
          { startTime: { gte: start, lt: end } },
          { endTime: { gt: start, lte: end } },
          { startTime: { lte: start }, endTime: { gte: end } },
        ],
      },
    });
    if (overlap) {
      return { error: "Это время пересекается с другим слотом" };
    }

    await prisma.slot.create({
      data: { doctorId: user.doctorId!, startTime: start, endTime: end },
    });

    revalidatePath("/doctor/slots");
    return { success: true };
  } catch {
    return { error: "Не удалось добавить слот" };
  }
}

export async function deleteSlotAction(slotId: string): Promise<DoctorActionState> {
  try {
    const user = await requireDoctor();
    const slot = await prisma.slot.findUnique({ where: { id: slotId } });

    if (!slot || slot.doctorId !== user.doctorId) {
      return { error: "Слот не найден" };
    }
    if (slot.isBooked) {
      return { error: "Нельзя удалить занятый слот" };
    }

    await prisma.slot.delete({ where: { id: slotId } });
    revalidatePath("/doctor/slots");
    return { success: true };
  } catch {
    return { error: "Не удалось удалить слот" };
  }
}

export async function getDoctorSlots() {
  const user = await requireDoctor();
  return prisma.slot.findMany({
    where: { doctorId: user.doctorId! },
    orderBy: { startTime: "asc" },
  });
}

export async function getDoctorAppointments() {
  const user = await requireDoctor();
  return prisma.appointment.findMany({
    where: { doctorId: user.doctorId! },
    include: {
      patient: { include: { user: { select: { name: true, email: true } } } },
      slot: true,
    },
    orderBy: { slot: { startTime: "asc" } },
  });
}
