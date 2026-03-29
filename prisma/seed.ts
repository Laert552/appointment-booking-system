import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱  Заполнение базы…");

  await prisma.appointment.deleteMany();
  await prisma.slot.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.user.deleteMany();

  const hash = (pw: string) => bcrypt.hash(pw, 12);

  await prisma.user.create({
    data: {
      name: "Администратор",
      email: "admin@medibook.com",
      passwordHash: await hash("admin123"),
      phone: "+7 800 000-00-00",
      role: "ADMIN",
    },
  });
  console.log("  ✓  Администратор создан");

  const approvedDoctorUser = await prisma.user.create({
    data: {
      name: "д.р. Елена Волкова",
      email: "elena.volkova@medibook.com",
      passwordHash: await hash("password123"),
      phone: "+7 555 010-00-01",
      role: "DOCTOR",
      doctor: {
        create: {
          specialization: "Кардиология",
          licenseNumber: "MD-CARD-001",
          clinicName: "Городской кардиологический центр",
          bio: "Врач-кардиолог, 12 лет опыта в профилактике и лечении сердечной недостаточности.",
          status: "APPROVED",
        },
      },
    },
    include: { doctor: true },
  });
  const approvedDoctor = approvedDoctorUser.doctor!;

  const slotData: { doctorId: string; startTime: Date; endTime: Date }[] = [];
  const baseDate = new Date();
  baseDate.setHours(0, 0, 0, 0);

  for (let day = 1; day <= 7; day++) {
    for (const hour of [9, 11, 14, 16]) {
      const start = new Date(baseDate);
      start.setDate(start.getDate() + day);
      start.setHours(hour, 0, 0, 0);

      const end = new Date(start);
      end.setHours(hour + 1, 0, 0, 0);

      slotData.push({ doctorId: approvedDoctor.id, startTime: start, endTime: end });
    }
  }

  const createdSlots = await Promise.all(
    slotData.map((s) => prisma.slot.create({ data: s }))
  );
  console.log(`  ✓  Врач (Волкова) создан, слотов: ${createdSlots.length}`);

  const doctor2User = await prisma.user.create({
    data: {
      name: "д.р. Дмитрий Соколов",
      email: "dmitry.sokolov@medibook.com",
      passwordHash: await hash("password123"),
      phone: "+7 555 020-00-02",
      role: "DOCTOR",
      doctor: {
        create: {
          specialization: "Неврология",
          licenseNumber: "MD-NEUR-002",
          clinicName: "Клиника «Мозг и позвоночник»",
          bio: "Невролог: головные боли, эпилепсия, нейродегенеративные заболевания. 8 лет практики.",
          status: "APPROVED",
        },
      },
    },
    include: { doctor: true },
  });

  const d2Base = new Date();
  d2Base.setHours(0, 0, 0, 0);
  for (let day = 2; day <= 5; day++) {
    for (const hour of [10, 15]) {
      const start = new Date(d2Base);
      start.setDate(start.getDate() + day);
      start.setHours(hour, 0, 0, 0);
      const end = new Date(start);
      end.setHours(hour + 1, 0, 0, 0);
      await prisma.slot.create({ data: { doctorId: doctor2User.doctor!.id, startTime: start, endTime: end } });
    }
  }
  console.log("  ✓  Второй врач (Соколов) создан");

  await prisma.user.create({
    data: {
      name: "д.р. Анна Кузнецова",
      email: "anna.kuznetsova@medibook.com",
      passwordHash: await hash("password123"),
      phone: "+7 555 030-00-03",
      role: "DOCTOR",
      doctor: {
        create: {
          specialization: "Дерматология",
          licenseNumber: "MD-DERM-003",
          clinicName: "Центр здоровья кожи",
          bio: "Дерматолог: акне, экзема, эстетическая дерматология.",
          status: "PENDING",
        },
      },
    },
  });
  console.log("  ✓  Врач на проверке (Кузнецова)");

  await prisma.user.create({
    data: {
      name: "д.р. Пётр Зайцев",
      email: "petr.zaytsev@medibook.com",
      passwordHash: await hash("password123"),
      phone: "+7 555 040-00-04",
      role: "DOCTOR",
      doctor: {
        create: {
          specialization: "Терапия",
          licenseNumber: "MD-GP-004",
          clinicName: "Семейная клиника",
          bio: "Терапевт, акцент на профилактике.",
          status: "REJECTED",
          rejectionReason: "Не удалось проверить номер лицензии. Пришлите актуальные документы.",
        },
      },
    },
  });
  console.log("  ✓  Отклонённый врач (Зайцев)");

  const patient1 = await prisma.user.create({
    data: {
      name: "Мария Смирнова",
      email: "maria.smirnova@medibook.com",
      passwordHash: await hash("password123"),
      phone: "+7 555 100-00-01",
      role: "PATIENT",
      patient: {
        create: {
          dateOfBirth: new Date("1992-03-15"),
          gender: "FEMALE",
          medicalNote: "Аллергии на лекарства неизвестны.",
        },
      },
    },
    include: { patient: true },
  });

  const patient2 = await prisma.user.create({
    data: {
      name: "Андрей Лебедев",
      email: "andrey.lebedev@medibook.com",
      passwordHash: await hash("password123"),
      phone: "+7 555 100-00-02",
      role: "PATIENT",
      patient: {
        create: {
          dateOfBirth: new Date("1985-07-22"),
          gender: "MALE",
          medicalNote: "В анамнезе — повышенное давление.",
        },
      },
    },
    include: { patient: true },
  });
  console.log("  ✓  Пациенты созданы");

  const slotForBooking1 = createdSlots[0];
  const slotForBooking2 = createdSlots[1];
  const slotForBookingPending = createdSlots[2];

  await prisma.slot.update({
    where: { id: slotForBooking1.id },
    data: { isBooked: true },
  });
  await prisma.appointment.create({
    data: {
      slotId: slotForBooking1.id,
      doctorId: approvedDoctor.id,
      patientId: patient1.patient!.id,
      status: "CONFIRMED",
      notes: "Плановый осмотр у кардиолога",
    },
  });

  await prisma.slot.update({
    where: { id: slotForBooking2.id },
    data: { isBooked: true },
  });
  await prisma.appointment.create({
    data: {
      slotId: slotForBooking2.id,
      doctorId: approvedDoctor.id,
      patientId: patient2.patient!.id,
      status: "CONFIRMED",
      notes: "Повторная консультация",
    },
  });

  await prisma.slot.update({
    where: { id: slotForBookingPending.id },
    data: { isBooked: true },
  });
  await prisma.appointment.create({
    data: {
      slotId: slotForBookingPending.id,
      doctorId: approvedDoctor.id,
      patientId: patient1.patient!.id,
      status: "PENDING",
      notes: "Новая заявка — проверьте кнопки «Подтвердить» / «Отклонить»",
    },
  });

  console.log("  ✓  Примеры записей: 2 подтверждённые + 1 на рассмотрении");

  console.log("\n✅  Готово!\n");
  console.log("  Учётные записи (email / пароль):");
  console.log("  Админ: admin@medibook.com / admin123");
  console.log("  Врач Волкова (одобрен): elena.volkova@medibook.com / password123");
  console.log("  Врач Соколов (одобрен): dmitry.sokolov@medibook.com / password123");
  console.log("  Врач Кузнецова (ожидает): anna.kuznetsova@medibook.com / password123");
  console.log("  Врач Зайцев (отклонён): petr.zaytsev@medibook.com / password123");
  console.log("  Пациент Смирнова: maria.smirnova@medibook.com / password123");
  console.log("  Пациент Лебедев: andrey.lebedev@medibook.com / password123\n");
}

main()
  .catch((e) => {
    console.error("❌  Ошибка seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
