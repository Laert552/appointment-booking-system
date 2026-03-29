import { getDoctorAppointments } from "@/app/actions/doctor";
import AppointmentCard from "@/app/components/AppointmentCard";
import MarkCompleteButton from "../MarkCompleteButton";
import DoctorAppointmentActions from "../DoctorAppointmentActions";

export default async function DoctorAppointmentsPage() {
  const appointments = await getDoctorAppointments();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Приёмы</h1>
        <p className="text-gray-500 text-sm mt-1">
          Все записи к вам.
        </p>
      </div>

      {appointments.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          Записей пока нет.
        </div>
      ) : (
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
      )}
    </div>
  );
}
