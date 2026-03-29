"use client";

import { useActionState } from "react";
import { updateDoctorProfileAction } from "@/app/actions/doctor";
import Input from "@/app/components/ui/Input";
import Textarea from "@/app/components/ui/Textarea";
import Select from "@/app/components/ui/Select";
import Button from "@/app/components/ui/Button";
import { Card } from "@/app/components/ui/Card";
import { SPECIALIZATIONS } from "@/lib/utils";

interface Doctor {
  specialization: string;
  clinicName: string;
  bio?: string | null;
  licenseNumber: string;
  user: {
    name: string;
    email: string;
    phone?: string | null;
  };
}

const specializationOptions = SPECIALIZATIONS.map((s) => ({ value: s, label: s }));

export default function DoctorProfileForm({ doctor }: { doctor: Doctor }) {
  const [state, formAction, isPending] = useActionState(updateDoctorProfileAction, {});

  return (
    <Card padding="lg">
      {state.success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-100 rounded-lg text-sm text-green-700">
          Профиль сохранён.
        </div>
      )}
      {state.error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg text-sm text-red-600">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="ФИО"
            name="name"
            defaultValue={doctor.user.name}
            required
          />
          <Input
            label="Телефон"
            name="phone"
            type="tel"
            defaultValue={doctor.user.phone ?? ""}
          />
        </div>

        <Input
          label="Email (только просмотр)"
          name="email"
          type="email"
          defaultValue={doctor.user.email}
          readOnly
          className="bg-gray-50 cursor-not-allowed"
        />

        <Select
          label="Специализация"
          name="specialization"
          options={specializationOptions}
          defaultValue={doctor.specialization}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Клиника / больница"
            name="clinicName"
            defaultValue={doctor.clinicName}
            required
          />
          <Input
            label="Номер лицензии (только просмотр)"
            defaultValue={doctor.licenseNumber}
            readOnly
            className="bg-gray-50 cursor-not-allowed"
          />
        </div>

        <Textarea
          label="О себе"
          name="bio"
          defaultValue={doctor.bio ?? ""}
          rows={4}
          placeholder="Опыт, направления работы…"
        />

        <Button type="submit" isLoading={isPending} size="lg">
          {isPending ? "Сохранение…" : "Сохранить"}
        </Button>
      </form>
    </Card>
  );
}
