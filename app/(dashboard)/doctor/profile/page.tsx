import { getDoctorProfile } from "@/app/actions/doctor";
import { redirect } from "next/navigation";
import DoctorProfileForm from "./DoctorProfileForm";

export default async function DoctorProfilePage() {
  const doctor = await getDoctorProfile();
  if (!doctor) redirect("/doctor");

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Мой профиль</h1>
        <p className="text-gray-500 text-sm mt-1">
          Актуальные данные видят пациенты.
        </p>
      </div>
      <DoctorProfileForm doctor={doctor} />
    </div>
  );
}
