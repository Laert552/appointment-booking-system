"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerDoctorAction } from "@/app/actions/auth";
import Input from "@/app/components/ui/Input";
import Textarea from "@/app/components/ui/Textarea";
import Select from "@/app/components/ui/Select";
import Button from "@/app/components/ui/Button";
import { Card } from "@/app/components/ui/Card";
import { SPECIALIZATIONS } from "@/lib/utils";

const specializationOptions = SPECIALIZATIONS.map((s) => ({ value: s, label: s }));

export default function DoctorRegisterPage() {
  const [state, formAction, isPending] = useActionState(registerDoctorAction, {});

  return (
    <Card className="w-full max-w-lg" padding="lg">
      <div className="mb-8">
        <Link
          href="/register"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Назад
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Регистрация врача</h1>
        <p className="text-sm text-gray-500 mt-1">
          Заполните данные для проверки администратором. После одобрения вы сможете принимать записи.
        </p>
      </div>

      {state.error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg text-sm text-red-600">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="ФИО" name="name" placeholder="Иванов И.И." required />
          <Input label="Email" name="email" type="email" placeholder="doctor@clinic.ru" required />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Пароль"
            name="password"
            type="password"
            placeholder="Не менее 6 символов"
            required
          />
          <Input
            label="Телефон"
            name="phone"
            type="tel"
            placeholder="+7 900 000-00-00"
            required
          />
        </div>

        <Select
          label="Специализация"
          name="specialization"
          options={specializationOptions}
          placeholder="Выберите специализацию"
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Номер лицензии / сертификата"
            name="licenseNumber"
            placeholder="Напр. ЛО-12345"
            required
          />
          <Input
            label="Клиника / больница"
            name="clinicName"
            placeholder="Название учреждения"
            required
          />
        </div>

        <Textarea
          label="Кратко о себе"
          name="bio"
          placeholder="Опыт, направления работы…"
          rows={3}
        />

        <div className="pt-2">
          <Button type="submit" isLoading={isPending} className="w-full" size="lg">
            {isPending ? "Отправка…" : "Отправить на проверку"}
          </Button>
          <p className="text-xs text-gray-500 text-center mt-3">
            Аккаунт активируется после проверки администратором.
          </p>
        </div>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Уже есть аккаунт?{" "}
        <Link href="/login" className="text-blue-600 font-medium hover:text-blue-800">
          Войти
        </Link>
      </p>
    </Card>
  );
}
