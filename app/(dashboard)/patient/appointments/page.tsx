import { getPatientAppointments } from "@/app/actions/patient";
import AppointmentCard from "@/app/components/AppointmentCard";
import CancelAppointmentButton from "./CancelAppointmentButton";

export default async function PatientAppointmentsPage() {
  const appointments = await getPatientAppointments();

  const booked = appointments.filter(
    (a) => a.status === "PENDING" || a.status === "CONFIRMED"
  );
  const past = appointments.filter(
    (a) => a.status === "COMPLETED" || a.status === "CANCELLED"
  );

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Мои записи</h1>
        <p className="text-gray-500 text-sm mt-1">
          Предстоящие приёмы и история.
        </p>
      </div>

      {appointments.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          У вас пока нет записей.
        </div>
      ) : (
        <>
          {booked.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-gray-900">
                Предстоящие ({booked.length})
              </h2>
              {booked.map((appt) => (
                <AppointmentCard
                  key={appt.id}
                  appointment={appt}
                  perspective="patient"
                  actions={<CancelAppointmentButton appointmentId={appt.id} />}
                />
              ))}
            </section>
          )}

          {past.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-gray-700">
                История ({past.length})
              </h2>
              {past.map((appt) => (
                <AppointmentCard
                  key={appt.id}
                  appointment={appt}
                  perspective="patient"
                />
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
