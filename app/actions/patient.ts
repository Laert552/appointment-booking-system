"use server";

import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

async function requirePatient() {
  const user = await getAuthUser();
  if (!user || user.role !== "PATIENT" || !user.patientId) {
    throw new Error("Unauthorized");
  }
  return user;
}

export async function getApprovedDoctors(specialization?: string) {
  return prisma.doctor.findMany({
    where: {
      status: "APPROVED",
      ...(specialization
        ? {
            specialization: {
              contains: specialization,
              mode: "insensitive" as const,
            },
          }
        : {}),
    },
    include: { user: { select: { name: true } } },
    orderBy: { user: { name: "asc" } },
  });
}

export async function getDoctorPublicProfile(doctorId: string) {
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId, status: "APPROVED" },
    include: {
      user: { select: { name: true, email: true, phone: true } },
      slots: {
        where: { startTime: { gte: new Date() } },
        orderBy: { startTime: "asc" },
        include: {
          appointment: { select: { status: true } },
        },
      },
    },
  });

  if (!doctor) return null;

  const slots = doctor.slots.map((slot) => ({
    ...slot,
    isBooked:
      slot.isBooked ||
      (slot.appointment?.status === "PENDING" ||
        slot.appointment?.status === "CONFIRMED"),
  }));

  return { ...doctor, slots };
}

export async function getPatientAppointments() {
  const user = await requirePatient();
  return prisma.appointment.findMany({
    where: { patientId: user.patientId! },
    include: {
      doctor: {
        include: { user: { select: { name: true } } },
      },
      slot: true,
    },
    orderBy: { slot: { startTime: "desc" } },
  });
}

export async function getPatientDashboardData() {
  const user = await requirePatient();

  const [patient, upcoming, total] = await Promise.all([
    prisma.patient.findUnique({
      where: { id: user.patientId! },
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.appointment.count({
      where: {
        patientId: user.patientId!,
        status: { in: ["PENDING", "CONFIRMED"] },
        slot: { startTime: { gte: new Date() } },
      },
    }),
    prisma.appointment.count({ where: { patientId: user.patientId! } }),
  ]);

  return { patient, upcoming, total };
}
