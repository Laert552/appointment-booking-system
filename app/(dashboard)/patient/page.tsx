import Link from "next/link";
import { getPatientDashboardData } from "@/app/actions/patient";
import { getPatientAppointments } from "@/app/actions/patient";
import { Card } from "@/app/components/ui/Card";
import AppointmentCard from "@/app/components/AppointmentCard";
import CancelAppointmentButton from "./appointments/CancelAppointmentButton";

export default async function PatientDashboardPage() {
  const [{ patient, upcoming, total }, appointments] = await Promise.all([
    getPatientDashboardData(),
    getPatientAppointments(),
  ]);

  const recentAppointments = appointments.slice(0, 3);

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          С возвращением, {patient?.user.name ?? "пациент"}!
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Записи к врачам и напоминания в одном месте.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card padding="md" className="bg-blue-50">
          <p className="text-sm text-gray-600">Предстоящие приёмы</p>
          <p className="text-3xl font-bold text-blue-600 mt-1">{upcoming}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-gray-500">Всего записей</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{total}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/patient/doctors"
          className="flex items-center gap-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-xl border border-blue-100 transition-colors"
        >
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <div>
            <p className="font-medium text-gray-900">Найти врача</p>
            <p className="text-xs text-gray-500">Проверенные специалисты</p>
          </div>
        </Link>
        <Link
          href="/patient/appointments"
          className="flex items-center gap-3 p-4 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-100 transition-colors"
        >
          <div className="w-10 h-10 bg-gray-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div>
            <p className="font-medium text-gray-900">Мои записи</p>
            <p className="text-xs text-gray-500">История и отмена</p>
          </div>
        </Link>
      </div>

      {recentAppointments.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Недавние записи</h2>
            <Link href="/patient/appointments" className="text-sm text-blue-600 hover:text-blue-800">
              Все →
            </Link>
          </div>
          <div className="space-y-3">
            {recentAppointments.map((appt) => (
              <AppointmentCard
                key={appt.id}
                appointment={appt}
                perspective="patient"
                actions={
                  (appt.status === "PENDING" || appt.status === "CONFIRMED") ? (
                    <CancelAppointmentButton appointmentId={appt.id} />
                  ) : undefined
                }
              />
            ))}
          </div>
        </div>
      )}

      {appointments.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-gray-500 mb-4">Пока нет записей.</p>
          <Link
            href="/patient/doctors"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            Записаться на приём
          </Link>
        </div>
      )}
    </div>
  );
}
