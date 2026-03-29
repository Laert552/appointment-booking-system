"use client";

import { useActionState } from "react";
import { addSlotAction } from "@/app/actions/doctor";
import Input from "@/app/components/ui/Input";
import Button from "@/app/components/ui/Button";
import { Card, CardHeader, CardTitle } from "@/app/components/ui/Card";

export default function AddSlotForm() {
  const [state, formAction, isPending] = useActionState(addSlotAction, {});

  return (
    <Card padding="lg">
      <CardHeader>
        <CardTitle>Новый слот</CardTitle>
      </CardHeader>

      {state.success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-100 rounded-lg text-sm text-green-700">
          Слот добавлен.
        </div>
      )}
      {state.error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-600">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Начало"
            name="startTime"
            type="datetime-local"
            required
            hint="Время начала приёма"
          />
          <Input
            label="Окончание"
            name="endTime"
            type="datetime-local"
            required
            hint="Время окончания приёма"
          />
        </div>
        <Button type="submit" isLoading={isPending}>
          {isPending ? "Добавление…" : "Добавить слот"}
        </Button>
      </form>
    </Card>
  );
}
