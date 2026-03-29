"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerPatientAction } from "@/app/actions/auth";
import Input from "@/app/components/ui/Input";
import Textarea from "@/app/components/ui/Textarea";
import Select from "@/app/components/ui/Select";
import Button from "@/app/components/ui/Button";
import { Card } from "@/app/components/ui/Card";

const genderOptions = [
  { value: "MALE", label: "Мужской" },
  { value: "FEMALE", label: "Женский" },
  { value: "OTHER", label: "Другое / не указывать" },
];

export default function PatientRegisterPage() {
  const [state, formAction, isPending] = useActionState(registerPatientAction, {});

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
        <h1 className="text-2xl font-bold text-gray-900">Регистрация пациента</h1>
        <p className="text-sm text-gray-500 mt-1">
          Создайте аккаунт и сразу записывайтесь к врачам.
        </p>
      </div>

      {state.error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg text-sm text-red-600">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="ФИО" name="name" placeholder="Иванов Иван" required />
          <Input label="Email" name="email" type="email" placeholder="you@example.com" required />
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Дата рождения" name="dateOfBirth" type="date" required />
          <Select
            label="Пол"
            name="gender"
            options={genderOptions}
            placeholder="Выберите"
            required
          />
        </div>

        <Textarea
          label="Медицинская справка (необязательно)"
          name="medicalNote"
          placeholder="Аллергии, хронические заболевания…"
          rows={3}
        />

        <Button type="submit" isLoading={isPending} className="w-full" size="lg">
          {isPending ? "Создание…" : "Создать аккаунт"}
        </Button>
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
