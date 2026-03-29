"use client";

import { useTransition } from "react";
import { cancelAppointmentAction } from "@/app/actions/appointments";
import Button from "@/app/components/ui/Button";

export default function CancelAppointmentButton({
  appointmentId,
}: {
  appointmentId: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      size="sm"
      variant="danger"
      isLoading={isPending}
      onClick={() =>
        startTransition(() => { void cancelAppointmentAction(appointmentId); })
      }
    >
      Отменить запись
    </Button>
  );
}
