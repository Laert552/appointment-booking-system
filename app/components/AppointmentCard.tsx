import { Card } from "@/app/components/ui/Card";
import StatusBadge from "@/app/components/StatusBadge";
import { formatDateTimeRange } from "@/lib/utils";

interface AppointmentCardProps {
  appointment: {
    id: string;
    status: string;
    notes?: string | null;
    slot: { startTime: Date | string; endTime: Date | string };
    doctor?: { user: { name: string }; specialization?: string } | null;
    patient?: { user: { name: string } } | null;
  };
  perspective?: "patient" | "doctor";
  actions?: React.ReactNode;
}

export default function AppointmentCard({
  appointment,
  perspective = "patient",
  actions,
}: AppointmentCardProps) {
  const personName =
    perspective === "patient"
      ? appointment.doctor?.user.name
      : appointment.patient?.user.name;

  const personLabel = perspective === "patient" ? "Врач" : "Пациент";

  return (
    <Card padding="md" className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-900">
            {formatDateTimeRange(appointment.slot.startTime, appointment.slot.endTime)}
          </p>
          {personName && (
            <p className="text-sm text-gray-600 mt-0.5">
              {personLabel}: <span className="font-medium">{personName}</span>
            </p>
          )}
          {perspective === "patient" && appointment.doctor?.specialization && (
            <p className="text-xs text-blue-600 mt-0.5">
              {appointment.doctor.specialization}
            </p>
          )}
        </div>
        <StatusBadge status={appointment.status} />
      </div>

      {appointment.notes && (
        <p className="text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2 border border-gray-100">
          <span className="font-medium text-gray-700">Комментарий: </span>
          {appointment.notes}
        </p>
      )}

      {actions && <div className="pt-1 border-t border-gray-100">{actions}</div>}
    </Card>
  );
}
