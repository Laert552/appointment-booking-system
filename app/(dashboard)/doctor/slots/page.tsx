import { getDoctorSlots } from "@/app/actions/doctor";
import { getAuthUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import AddSlotForm from "./AddSlotForm";
import SlotList from "./SlotList";

export default async function DoctorSlotsPage() {
  const user = await getAuthUser();
  if (!user || user.role !== "DOCTOR") redirect("/login");

  if (user.doctorStatus !== "APPROVED") {
    return (
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Слоты</h1>
        <div className="p-6 bg-yellow-50 border border-yellow-200 rounded-xl text-sm text-yellow-800">
          <strong>Аккаунт ещё не одобрен.</strong> После проверки администратором вы сможете
          настраивать расписание.
        </div>
      </div>
    );
  }

  const slots = await getDoctorSlots();

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Слоты приёма</h1>
        <p className="text-gray-500 text-sm mt-1">
          Добавляйте время, в которое пациенты могут записаться.
        </p>
      </div>

      <AddSlotForm />
      <SlotList slots={slots} />
    </div>
  );
}
