import { notFound } from "next/navigation";
import Link from "next/link";
import { getDoctorRequestById } from "@/app/actions/admin";
import { Card } from "@/app/components/ui/Card";
import StatusBadge from "@/app/components/StatusBadge";
import AdminDoctorActions from "../../AdminDoctorActions";
import { formatDate } from "@/lib/utils";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminDoctorDetailPage({ params }: PageProps) {
  const { id } = await params;
  const doctor = await getDoctorRequestById(id);
  if (!doctor) notFound();

  const infoFields = [
    { label: "ФИО", value: doctor.user.name },
    { label: "Email", value: doctor.user.email },
    { label: "Телефон", value: doctor.user.phone ?? "—" },
    { label: "Специализация", value: doctor.specialization },
    { label: "Лицензия / сертификат", value: doctor.licenseNumber },
    { label: "Клиника", value: doctor.clinicName },
    { label: "Дата регистрации", value: formatDate(doctor.createdAt) },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          К панели
        </Link>
      </div>

      <Card>
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
              <span className="text-white text-2xl font-bold">
                {doctor.user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{doctor.user.name}</h1>
              <p className="text-blue-600 font-medium">{doctor.specialization}</p>
              <p className="text-sm text-gray-500">{doctor.clinicName}</p>
            </div>
          </div>
          <StatusBadge status={doctor.status} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {infoFields.map(({ label, value }) => (
            <div key={label} className="bg-gray-50 rounded-lg px-4 py-3">
              <p className="text-xs text-gray-500 mb-0.5">{label}</p>
              <p className="text-sm font-medium text-gray-900 break-all">{value}</p>
            </div>
          ))}
        </div>

        {doctor.bio && (
          <div className="mb-6">
            <p className="text-sm font-medium text-gray-700 mb-2">О себе</p>
            <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 rounded-lg p-4">
              {doctor.bio}
            </p>
          </div>
        )}

        {doctor.status === "REJECTED" && doctor.rejectionReason && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg">
            <p className="text-sm font-semibold text-red-700 mb-1">Причина отклонения</p>
            <p className="text-sm text-red-600">{doctor.rejectionReason}</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 mb-6 border-t border-gray-100 pt-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{doctor._count.slots}</p>
            <p className="text-sm text-gray-500">Всего слотов</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{doctor._count.appointments}</p>
            <p className="text-sm text-gray-500">Приёмов</p>
          </div>
        </div>

        {doctor.status === "PENDING" && (
          <div className="border-t border-gray-100 pt-6">
            <p className="text-sm font-medium text-gray-700 mb-3">Решение</p>
            <AdminDoctorActions doctorId={doctor.id} />
          </div>
        )}
      </Card>
    </div>
  );
}
