"use client";

import { useTransition } from "react";
import { deleteSlotAction } from "@/app/actions/doctor";
import { Card } from "@/app/components/ui/Card";
import Badge from "@/app/components/ui/Badge";
import Button from "@/app/components/ui/Button";
import { formatDateTimeRange } from "@/lib/utils";

interface Slot {
  id: string;
  startTime: Date;
  endTime: Date;
  isBooked: boolean;
}

function SlotItem({ slot }: { slot: Slot }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-gray-50 last:border-0">
      <div className="flex items-center gap-3">
        <div
          className={`w-2 h-2 rounded-full flex-shrink-0 ${
            slot.isBooked ? "bg-red-400" : "bg-green-400"
          }`}
        />
        <span className="text-sm text-gray-900">
          {formatDateTimeRange(slot.startTime, slot.endTime)}
        </span>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <Badge variant={slot.isBooked ? "danger" : "success"}>
          {slot.isBooked ? "Занят" : "Свободен"}
        </Badge>
        {!slot.isBooked && (
          <Button
            size="sm"
            variant="ghost"
            isLoading={isPending}
            onClick={() => startTransition(() => { void deleteSlotAction(slot.id); })}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            Удалить
          </Button>
        )}
      </div>
    </div>
  );
}

export default function SlotList({ slots }: { slots: Slot[] }) {
  if (slots.length === 0) {
    return (
      <Card padding="md" className="text-center py-10 text-gray-500">
        <svg className="w-10 h-10 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        Слотов пока нет. Добавьте первый выше.
      </Card>
    );
  }

  const upcoming = slots.filter((s) => new Date(s.startTime) >= new Date());
  const past = slots.filter((s) => new Date(s.startTime) < new Date());

  return (
    <div className="space-y-4">
      {upcoming.length > 0 && (
        <Card padding="md">
          <h3 className="font-semibold text-gray-900 mb-3">
            Предстоящие ({upcoming.length})
          </h3>
          {upcoming.map((slot) => (
            <SlotItem key={slot.id} slot={slot} />
          ))}
        </Card>
      )}
      {past.length > 0 && (
        <Card padding="md" className="opacity-60">
          <h3 className="font-semibold text-gray-700 mb-3">
            Прошедшие ({past.length})
          </h3>
          {past.map((slot) => (
            <SlotItem key={slot.id} slot={slot} />
          ))}
        </Card>
      )}
    </div>
  );
}
