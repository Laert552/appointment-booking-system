import Link from "next/link";
import { getDoctorDashboardData } from "@/app/actions/doctor";
import { Card } from "@/app/components/ui/Card";
import AppointmentCard from "@/app/components/AppointmentCard";
import MarkCompleteButton from "./MarkCompleteButton";
import DoctorAppointmentActions from "./DoctorAppointmentActions";

export default async function DoctorDashboardPage() {
  const { doctor, totalSlots, bookedSlots, appointments } =
    await getDoctorDashboardData();

  if (!doctor) {
    return <div className="text-gray-500">Профиль врача не найден.</div>;
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {doctor.status !== "APPROVED" && (
        <div
          className={`rounded-xl p-5 border ${
            doctor.status === "PENDING"
              ? "bg-yellow-50 border-yellow-200"
              : "bg-red-50 border-red-200"
          }`}
        >
          {doctor.status === "PENDING" ? (
            <>
              <h2 className="font-semibold text-yellow-800">Заявка на проверке</h2>
              <p className="text-sm text-yellow-700 mt-1">
                Администратор рассматривает вашу регистрацию. После одобрения вы сможете
                настраивать слоты и принимать записи.
              </p>
            </>
          ) : (
            <>
              <h2 className="font-semibold text-red-800">Регистрация отклонена</h2>
              <p className="text-sm text-red-700 mt-1">
                Заявка не одобрена.{" "}
                {doctor.rejectionReason && (
                  <span>
                    Причина: <strong>{doctor.rejectionReason}</strong>
                  </span>
                )}
              </p>
              <p className="text-sm text-red-600 mt-1">
                Если это ошибка, свяжитесь с поддержкой.
              </p>
            </>
          )}
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Здравствуйте, {doctor.user.name}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {doctor.specialization} · {doctor.clinicName}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: "Всего слотов", value: totalSlots, color: "text-blue-600" },
          { label: "Занято", value: bookedSlots, color: "text-green-600" },
          { label: "Свободно", value: totalSlots - bookedSlots, color: "text-purple-600" },
        ].map((stat) => (
          <Card key={stat.label} padding="md">
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </Card>
        ))}
      </div>

      {doctor.status === "APPROVED" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/doctor/slots"
            className="flex items-center gap-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-xl border border-blue-100 transition-colors"
          >
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-gray-900">Добавить слоты</p>
              <p className="text-xs text-gray-500">Открыть время для записи</p>
            </div>
          </Link>
          <Link
            href="/doctor/profile"
            className="flex items-center gap-3 p-4 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-100 transition-colors"
          >
            <div className="w-10 h-10 bg-gray-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-gray-900">Редактировать профиль</p>
              <p className="text-xs text-gray-500">Обновить данные</p>
            </div>
          </Link>
        </div>
      )}

      {appointments.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Недавние приёмы</h2>
            <Link href="/doctor/appointments" className="text-sm text-blue-600 hover:text-blue-800">
              Все →
            </Link>
          </div>
          <div className="space-y-3">
            {appointments.map((appt) => (
              <AppointmentCard
                key={appt.id}
                appointment={appt}
                perspective="doctor"
                actions={
                  appt.status === "PENDING" ? (
                    <DoctorAppointmentActions appointmentId={appt.id} />
                  ) : appt.status === "CONFIRMED" ? (
                    <MarkCompleteButton appointmentId={appt.id} />
                  ) : undefined
                }
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
