"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { Prisma } from "../generated/prisma/client";

export async function confirmAppointment(appointmentId: string) {
  return prisma.$transaction(
    async (tx) => {
      const appointment = await tx.appointment.findUnique({
        where: { id: appointmentId },
        include: { slot: true },
      });

      if (!appointment) {
        throw new Error("Appointment not found");
      }

      if (appointment.status !== "PENDING") {
        throw new Error("Only pending appointments can be confirmed");
      }

      const conflict = await tx.appointment.findFirst({
        where: {
          id: { not: appointmentId },
          doctorId: appointment.doctorId,
          status: "CONFIRMED",
          slot: { startTime: appointment.slot.startTime },
        },
        select: { id: true },
      });

      if (conflict) {
        throw new Error("Time slot already booked");
      }

      return tx.appointment.update({
        where: { id: appointmentId },
        data: { status: "CONFIRMED" },
        include: { slot: true, patient: true, doctor: true },
      });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );
}

export async function rejectAppointment(appointmentId: string) {
  return prisma.$transaction(async (tx) => {
    const appointment = await tx.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment) {
      throw new Error("Appointment not found");
    }

    if (appointment.status !== "PENDING") {
      throw new Error("Only pending appointments can be rejected");
    }

    await tx.slot.update({
      where: { id: appointment.slotId },
      data: { isBooked: false },
    });

    return tx.appointment.update({
      where: { id: appointmentId },
      data: { status: "CANCELLED" },
      include: { slot: true, patient: true, doctor: true },
    });
  });
}

export async function createAppointmentWithConflictCheck(
  doctorId: string,
  patientId: string,
  date: Date
) {
  return prisma.$transaction(
    async (tx) => {
      const conflict = await tx.appointment.findFirst({
        where: {
          doctorId,
          status: { in: ["PENDING", "CONFIRMED"] },
          slot: { startTime: date },
        },
        select: { id: true },
      });

      if (conflict) {
        throw new Error("Time slot already reserved");
      }

      const slot = await tx.slot.findFirst({
        where: { doctorId, startTime: date, isBooked: false },
      });

      if (!slot) {
        throw new Error("Time slot is already booked");
      }

      await tx.slot.update({
        where: { id: slot.id },
        data: { isBooked: true },
      });

      return tx.appointment.create({
        data: { slotId: slot.id, doctorId, patientId, status: "PENDING" },
      });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );
}

export type AppointmentActionState = {
  error?: string;
  success?: boolean;
};

export async function confirmAppointmentAction(
  appointmentId: string
): Promise<AppointmentActionState> {
  try {
    const user = await getAuthUser();
    if (!user || user.role !== "DOCTOR" || !user.doctorId) {
      return { error: "Нет доступа" };
    }
    await confirmAppointment(appointmentId);
    revalidatePath("/doctor");
    revalidatePath("/doctor/appointments");
    return { success: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Не удалось подтвердить запись";
    return { error: msg };
  }
}

export async function rejectAppointmentAction(
  appointmentId: string
): Promise<AppointmentActionState> {
  try {
    const user = await getAuthUser();
    if (!user || user.role !== "DOCTOR" || !user.doctorId) {
      return { error: "Нет доступа" };
    }
    await rejectAppointment(appointmentId);
    revalidatePath("/doctor");
    revalidatePath("/doctor/appointments");
    return { success: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Не удалось отклонить запись";
    return { error: msg };
  }
}

export async function bookAppointmentAction(
  slotId: string,
  doctorId: string,
  notes?: string
): Promise<AppointmentActionState> {
  try {
    const user = await getAuthUser();
    if (!user || user.role !== "PATIENT" || !user.patientId) {
      return { error: "Войдите как пациент, чтобы записаться" };
    }

    const result = await prisma.$transaction(async (tx) => {
      const slot = await tx.slot.findUnique({ where: { id: slotId } });
      if (!slot) return { error: "Слот не найден" };
      if (slot.doctorId !== doctorId) return { error: "Некорректный слот" };

      if (slot.isBooked) return { error: "Этот слот уже занят" };

      const existing = await tx.appointment.findFirst({
        where: { slotId, status: { in: ["PENDING", "CONFIRMED"] } },
        select: { id: true },
      });
      if (existing) return { error: "Этот слот уже занят" };

      const doctor = await tx.doctor.findUnique({ where: { id: doctorId } });
      if (!doctor || doctor.status !== "APPROVED") {
        return { error: "Этот врач сейчас недоступен для записи" };
      }

      await tx.slot.update({ where: { id: slotId }, data: { isBooked: true } });
      await tx.appointment.create({
        data: {
          slotId,
          doctorId,
          patientId: user.patientId!,
          status: "PENDING",
          notes: notes?.trim() || null,
        },
      });

      return { success: true as const };
    });

    revalidatePath(`/patient/doctors/${doctorId}`);
    revalidatePath("/patient/appointments");
    return result;
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      return { error: "Слот уже занят — попробуйте другое время" };
    }
    return { error: "Не удалось записаться. Попробуйте ещё раз." };
  }
}

export async function cancelAppointmentAction(
  appointmentId: string
): Promise<AppointmentActionState> {
  try {
    const user = await getAuthUser();
    if (!user || user.role !== "PATIENT" || !user.patientId) {
      return { error: "Нет доступа" };
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    });
    if (!appointment || appointment.patientId !== user.patientId) {
      return { error: "Запись не найдена" };
    }

    if (appointment.status !== "PENDING" && appointment.status !== "CONFIRMED") {
      return { error: "Отменить можно только активную запись" };
    }

    await prisma.$transaction([
      prisma.appointment.update({
        where: { id: appointmentId },
        data: { status: "CANCELLED" },
      }),
      prisma.slot.update({
        where: { id: appointment.slotId },
        data: { isBooked: false },
      }),
    ]);

    revalidatePath("/patient/appointments");
    return { success: true };
  } catch {
    return { error: "Не удалось отменить запись" };
  }
}

export async function markAppointmentCompletedAction(
  appointmentId: string
): Promise<AppointmentActionState> {
  try {
    const user = await getAuthUser();
    if (!user || user.role !== "DOCTOR" || !user.doctorId) {
      return { error: "Нет доступа" };
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    });
    if (!appointment || appointment.doctorId !== user.doctorId) {
      return { error: "Запись не найдена" };
    }

    if (appointment.status !== "CONFIRMED") {
      return { error: "Завершить можно только подтверждённую запись" };
    }

    await prisma.appointment.update({
      where: { id: appointmentId },
      data: { status: "COMPLETED" },
    });

    revalidatePath("/doctor");
    revalidatePath("/doctor/appointments");
    return { success: true };
  } catch {
    return { error: "Не удалось обновить статус" };
  }
}
