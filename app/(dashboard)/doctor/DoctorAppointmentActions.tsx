"use client";

import { useState, useTransition } from "react";
import {
  confirmAppointmentAction,
  rejectAppointmentAction,
} from "@/app/actions/appointments";
import Button from "@/app/components/ui/Button";

interface DoctorAppointmentActionsProps {
  appointmentId: string;
}

export default function DoctorAppointmentActions({
  appointmentId,
}: DoctorAppointmentActionsProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleConfirm() {
    setError("");
    startTransition(async () => {
      const result = await confirmAppointmentAction(appointmentId);
      if (result.error) setError(result.error);
    });
  }

  function handleReject() {
    setError("");
    startTransition(async () => {
      const result = await rejectAppointmentAction(appointmentId);
      if (result.error) setError(result.error);
    });
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="success"
          isLoading={isPending}
          onClick={handleConfirm}
        >
          Подтвердить
        </Button>
        <Button
          size="sm"
          variant="danger"
          disabled={isPending}
          onClick={handleReject}
        >
          Отклонить
        </Button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
