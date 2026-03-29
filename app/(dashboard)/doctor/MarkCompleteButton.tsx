"use client";

import { useTransition } from "react";
import { markAppointmentCompletedAction } from "@/app/actions/appointments";
import Button from "@/app/components/ui/Button";

export default function MarkCompleteButton({ appointmentId }: { appointmentId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      size="sm"
      variant="success"
      isLoading={isPending}
      onClick={() => startTransition(() => { void markAppointmentCompletedAction(appointmentId); })}
    >
      Приём завершён
    </Button>
  );
}
