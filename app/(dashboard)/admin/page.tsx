import Link from "next/link";
import { getAdminStats, getDoctorRequests } from "@/app/actions/admin";
import { Card, CardHeader, CardTitle } from "@/app/components/ui/Card";
import StatusBadge from "@/app/components/StatusBadge";
import AdminDoctorActions from "./AdminDoctorActions";
import { formatDate } from "@/lib/utils";

interface PageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function AdminDashboardPage({ searchParams }: PageProps) {
  const { status = "ALL" } = await searchParams;
  const [stats, doctors] = await Promise.all([
    getAdminStats(),
    getDoctorRequests(status),
  ]);

  const tabs = [
    { key: "ALL", label: "Все", count: stats.pending + stats.approved + stats.rejected },
    { key: "PENDING", label: "На проверке", count: stats.pending },
    { key: "APPROVED", label: "Одобрены", count: stats.approved },
    { key: "REJECTED", label: "Отклонены", count: stats.rejected },
  ];

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Панель администратора</h1>
        <p className="text-gray-500 text-sm mt-1">Заявки врачей и статистика платформы.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "На проверке", value: stats.pending, color: "text-yellow-600", bg: "bg-yellow-50" },
          { label: "Одобрены", value: stats.approved, color: "text-green-600", bg: "bg-green-50" },
          { label: "Отклонены", value: stats.rejected, color: "text-red-600", bg: "bg-red-50" },
          { label: "Пациенты", value: stats.totalPatients, color: "text-blue-600", bg: "bg-blue-50" },
        ].map((stat) => (
          <Card key={stat.label} padding="md" className={stat.bg}>
            <p className="text-sm text-gray-600">{stat.label}</p>
            <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </Card>
        ))}
      </div>

      <Card padding="none">
        <CardHeader className="px-6 pt-6">
          <CardTitle>Регистрации врачей</CardTitle>
        </CardHeader>

        <div className="flex gap-1 px-6 pb-4 border-b border-gray-100 overflow-x-auto">
          {tabs.map((tab) => (
            <Link
              key={tab.key}
              href={`/admin?status=${tab.key}`}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                status === tab.key
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              }`}
            >
              {tab.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                status === tab.key ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-600"
              }`}>
                {tab.count}
              </span>
            </Link>
          ))}
        </div>

        {doctors.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-500">
            <svg className="w-10 h-10 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            По этому фильтру заявок нет.
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {doctors.map((doctor) => (
              <div key={doctor.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-sm font-bold">
                        {doctor.user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{doctor.user.name}</p>
                      <p className="text-sm text-blue-600">{doctor.specialization}</p>
                      <p className="text-xs text-gray-500">{doctor.clinicName} · {doctor.user.email}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Подано {formatDate(doctor.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <StatusBadge status={doctor.status} />
                    <Link
                      href={`/admin/doctors/${doctor.id}`}
                      className="text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                      Подробнее
                    </Link>
                    {doctor.status === "PENDING" && (
                      <AdminDoctorActions doctorId={doctor.id} />
                    )}
                  </div>
                </div>
                {doctor.rejectionReason && (
                  <div className="mt-2 ml-13 text-xs text-red-500 bg-red-50 rounded px-3 py-1.5">
                    Причина отклонения: {doctor.rejectionReason}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
