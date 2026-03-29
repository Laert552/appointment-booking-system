"use client";

import { useState, useTransition } from "react";
import { approveDoctorAction, rejectDoctorAction } from "@/app/actions/admin";
import Button from "@/app/components/ui/Button";
import Textarea from "@/app/components/ui/Textarea";

interface AdminDoctorActionsProps {
  doctorId: string;
  onUpdate?: () => void;
}

export default function AdminDoctorActions({ doctorId }: AdminDoctorActionsProps) {
  const [isPending, startTransition] = useTransition();
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  function handleApprove() {
    startTransition(async () => {
      const result = await approveDoctorAction(doctorId);
      if (result.error) setError(result.error);
    });
  }

  function handleReject() {
    if (!reason.trim()) {
      setError("Укажите причину отклонения.");
      return;
    }
    startTransition(async () => {
      const result = await rejectDoctorAction(doctorId, reason);
      if (result.error) setError(result.error);
      else setShowRejectForm(false);
    });
  }

  if (showRejectForm) {
    return (
      <div className="flex flex-col gap-2 min-w-[200px]">
        <Textarea
          placeholder="Причина отклонения…"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={2}
        />
        {error && <p className="text-xs text-red-600">{error}</p>}
        <div className="flex gap-2">
          <Button size="sm" variant="danger" isLoading={isPending} onClick={handleReject}>
            Подтвердить отклонение
          </Button>
          <Button size="sm" variant="ghost" onClick={() => { setShowRejectForm(false); setError(""); }}>
            Отмена
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      {error && <p className="text-xs text-red-600">{error}</p>}
      <Button size="sm" variant="success" isLoading={isPending} onClick={handleApprove}>
        Одобрить
      </Button>
      <Button size="sm" variant="danger" onClick={() => setShowRejectForm(true)}>
        Отклонить
      </Button>
    </div>
  );
}
