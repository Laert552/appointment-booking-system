import Link from "next/link";
import { Card } from "@/app/components/ui/Card";
import Badge from "@/app/components/ui/Badge";

interface DoctorCardProps {
  doctor: {
    id: string;
    specialization: string;
    clinicName: string;
    bio?: string | null;
    user: { name: string };
    _count?: { slots?: number };
  };
  basePath?: string;
  statusBadge?: React.ReactNode;
  actions?: React.ReactNode;
}

export default function DoctorCard({
  doctor,
  basePath = "/patient/doctors",
  statusBadge,
  actions,
}: DoctorCardProps) {
  return (
    <Card className="flex flex-col gap-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
            <span className="text-white text-lg font-bold">
              {doctor.user.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{doctor.user.name}</h3>
            <p className="text-sm text-blue-600 font-medium">{doctor.specialization}</p>
          </div>
        </div>
        {statusBadge}
      </div>

      <div className="space-y-1 text-sm text-gray-600">
        <div className="flex items-center gap-1.5">
          <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <span>{doctor.clinicName}</span>
        </div>
        {doctor.bio && (
          <p className="text-gray-500 text-xs line-clamp-2 leading-relaxed">{doctor.bio}</p>
        )}
      </div>

      <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100">
        {doctor._count?.slots !== undefined ? (
          <Badge variant="info">Свободных слотов: {doctor._count.slots}</Badge>
        ) : (
          <div />
        )}
        {actions ?? (
          <Link
            href={`${basePath}/${doctor.id}`}
            className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
          >
            Профиль →
          </Link>
        )}
      </div>
    </Card>
  );
}
