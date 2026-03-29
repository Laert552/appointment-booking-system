import { getApprovedDoctors } from "@/app/actions/patient";
import DoctorCard from "@/app/components/DoctorCard";
import DoctorSearch from "./DoctorSearch";
import { SPECIALIZATIONS } from "@/lib/utils";

interface PageProps {
  searchParams: Promise<{ q?: string; specialization?: string }>;
}

export default async function PatientDoctorsPage({ searchParams }: PageProps) {
  const { q, specialization } = await searchParams;
  const doctors = await getApprovedDoctors(specialization);

  const filtered = q
    ? doctors.filter((d) =>
        d.user.name.toLowerCase().includes(q.toLowerCase()) ||
        d.specialization.toLowerCase().includes(q.toLowerCase())
      )
    : doctors;

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Врачи</h1>
        <p className="text-gray-500 text-sm mt-1">
          Запись к проверенным специалистам.
        </p>
      </div>

      <DoctorSearch
        specializations={[...SPECIALIZATIONS]}
        defaultQ={q}
        defaultSpecialization={specialization}
      />

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          Врачи не найдены. Измените поиск.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} basePath="/patient/doctors" />
          ))}
        </div>
      )}
    </div>
  );
}
