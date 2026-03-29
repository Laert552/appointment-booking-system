import Link from "next/link";
import { Card } from "@/app/components/ui/Card";

export default function RegisterPage() {
  return (
    <div className="w-full max-w-2xl">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Создать аккаунт</h1>
        <p className="text-gray-500 mt-1 text-sm">Выберите роль</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Link href="/register/patient" className="group block">
          <Card className="h-full cursor-pointer border-2 border-transparent group-hover:border-blue-300 group-hover:shadow-md transition-all">
            <div className="flex flex-col items-center text-center gap-4 py-4">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Пациент</h2>
                <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                  Запись к врачам и история приёмов.
                </p>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-blue-600 group-hover:text-blue-800">
                Зарегистрироваться как пациент
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </div>
          </Card>
        </Link>

        <Link href="/register/doctor" className="group block">
          <Card className="h-full cursor-pointer border-2 border-transparent group-hover:border-green-300 group-hover:shadow-md transition-all">
            <div className="flex flex-col items-center text-center gap-4 py-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center group-hover:bg-green-200 transition-colors">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Врач</h2>
                <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                  Расписание слотов и приёмы пациентов.
                </p>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-green-600 group-hover:text-green-800">
                Зарегистрироваться как врач
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </div>
          </Card>
        </Link>
      </div>

      <p className="text-center text-sm text-gray-500 mt-8">
        Уже есть аккаунт?{" "}
        <Link href="/login" className="text-blue-600 font-medium hover:text-blue-800">
          Войти
        </Link>
      </p>
    </div>
  );
}
