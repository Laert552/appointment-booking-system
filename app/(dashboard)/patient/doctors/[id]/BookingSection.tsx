"use client";

import { useState, useTransition } from "react";
import { bookAppointmentAction } from "@/app/actions/appointments";
import { Card, CardHeader, CardTitle } from "@/app/components/ui/Card";
import Button from "@/app/components/ui/Button";
import Textarea from "@/app/components/ui/Textarea";

interface Slot {
  id: string;
  startTime: Date;
  endTime: Date;
  isBooked: boolean;
}

interface BookingSectionProps {
  doctorId: string;
  slots: Slot[];
}

const WEEK_DAYS = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
const MONTHS = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];

function toDayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatTime(d: Date): string {
  return new Date(d).toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function BookingSection({ doctorId, slots }: BookingSectionProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const slotsByDay = new Map<string, Slot[]>();
  for (const slot of slots) {
    const key = toDayKey(new Date(slot.startTime));
    if (!slotsByDay.has(key)) slotsByDay.set(key, []);
    slotsByDay.get(key)!.push(slot);
  }

  const freeSlotDays = new Set<string>();
  for (const slot of slots) {
    if (!slot.isBooked) freeSlotDays.add(toDayKey(new Date(slot.startTime)));
  }

  const [calendarDate, setCalendarDate] = useState<Date>(() => {
    const first = slots[0];
    if (first) {
      const d = new Date(first.startTime);
      return new Date(d.getFullYear(), d.getMonth(), 1);
    }
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const [selectedDate, setSelectedDate] = useState<Date | null>(() => {
    const firstFree = slots.find((s) => !s.isBooked);
    if (firstFree) {
      const d = new Date(firstFree.startTime);
      d.setHours(0, 0, 0, 0);
      return d;
    }
    return null;
  });

  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  const firstWeekDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const calendarCells: (number | null)[] = [
    ...Array<null>(firstWeekDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);

  const slotsForDay = selectedDate
    ? (slotsByDay.get(toDayKey(selectedDate)) ?? []).slice().sort(
        (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      )
    : [];

  function handleDayClick(day: number) {
    const d = new Date(year, month, day);
    d.setHours(0, 0, 0, 0);
    if (!slotsByDay.has(toDayKey(d))) return;
    setSelectedDate(d);
    setSelectedSlotId(null);
    setError("");
  }

  function handleBook() {
    if (!selectedSlotId) {
      setError("Выберите время приёма.");
      return;
    }
    setError("");
    startTransition(async () => {
      const result = await bookAppointmentAction(selectedSlotId, doctorId, notes);
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(true);
        setSelectedSlotId(null);
        setNotes("");
      }
    });
  }

  if (success) {
    return (
      <Card padding="lg" className="text-center">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">Вы записаны</h3>
        <p className="text-sm text-gray-500 mb-4">
          Запись создана. Смотрите раздел «Мои записи».
        </p>
        <Button onClick={() => setSuccess(false)} variant="secondary">
          Записаться ещё
        </Button>
      </Card>
    );
  }

  return (
    <Card padding="none">
      <CardHeader className="px-6 pt-6">
        <CardTitle>Запись на приём</CardTitle>
      </CardHeader>

      {slots.length === 0 || slots.every((s) => s.isBooked) ? (
        <div className="px-6 pb-6 text-center py-8 text-gray-400">
          <svg className="w-10 h-10 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Загляните позже — появятся новые слоты.
        </div>
      ) : (
        <div className="px-6 pb-6 space-y-5">

          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">

            <div className="flex items-center justify-between mb-3">
              <button
                onClick={() => setCalendarDate(new Date(year, month - 1, 1))}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors text-gray-500"
                aria-label="Предыдущий месяц"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <span className="text-sm font-semibold text-gray-800">
                {MONTHS[month]} {year}
              </span>

              <button
                onClick={() => setCalendarDate(new Date(year, month + 1, 1))}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors text-gray-500"
                aria-label="Следующий месяц"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-7 mb-1">
              {WEEK_DAYS.map((d) => (
                <div key={d} className="text-center text-xs font-medium text-gray-400 py-1 select-none">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1">
              {calendarCells.map((day, i) => {
                if (!day) return <div key={`empty-${i}`} />;

                const cellDate = new Date(year, month, day);
                cellDate.setHours(0, 0, 0, 0);
                const dayKey = toDayKey(cellDate);
                const hasAnySlot = slotsByDay.has(dayKey);
                const hasFreeSlot = freeSlotDays.has(dayKey);
                const isSelected = selectedDate ? sameDay(cellDate, selectedDate) : false;
                const isToday = sameDay(cellDate, today);

                return (
                  <button
                    key={day}
                    onClick={() => handleDayClick(day)}
                    disabled={!hasAnySlot}
                    className={[
                      "relative mx-auto flex flex-col items-center justify-center w-8 h-8 rounded-full text-xs font-medium transition-all select-none",
                      isSelected
                        ? "bg-teal-600 text-white shadow-sm"
                        : hasFreeSlot
                          ? "text-gray-800 hover:bg-teal-100 cursor-pointer"
                          : hasAnySlot
                            ? "text-gray-400 hover:bg-gray-100 cursor-pointer"
                            : "text-gray-300 cursor-default",
                      isToday && !isSelected ? "ring-1 ring-teal-500" : "",
                    ].join(" ")}
                  >
                    {day}
                    {hasAnySlot && !isSelected && (
                      <span
                        className={[
                          "absolute bottom-0.5 w-1 h-1 rounded-full",
                          hasFreeSlot ? "bg-teal-500" : "bg-red-400",
                        ].join(" ")}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedDate && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                {selectedDate.toLocaleDateString("ru-RU", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </p>

              {slotsForDay.length === 0 ? (
                <p className="text-sm text-gray-400">На этот день слотов нет.</p>
              ) : (
                <>
                  <div className="flex items-center gap-4 mb-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded border-2 border-gray-200 bg-white inline-block" />
                      Свободно
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded border-2 border-red-200 bg-red-50 inline-block" />
                      Занято
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {slotsForDay.map((slot) => {
                      const isSelected = selectedSlotId === slot.id;
                      if (slot.isBooked) {
                        return (
                          <button
                            key={slot.id}
                            disabled
                            title="Этот слот уже занят"
                            className="py-3 px-4 rounded-xl border-2 border-red-200 bg-red-50 text-sm font-semibold text-red-400 cursor-not-allowed flex items-center justify-center gap-1.5 select-none opacity-100"
                          >
                            <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            <span className="line-through">{formatTime(slot.startTime)}</span>
                          </button>
                        );
                      }
                      return (
                        <button
                          key={slot.id}
                          onClick={() => {
                            setSelectedSlotId(slot.id);
                            setError("");
                          }}
                          className={[
                            "py-3 px-4 rounded-xl border-2 text-sm font-semibold transition-all",
                            isSelected
                              ? "bg-teal-600 border-teal-600 text-white shadow-sm"
                              : "bg-white border-gray-200 text-gray-700 hover:border-teal-400 hover:bg-teal-50",
                          ].join(" ")}
                        >
                          {formatTime(slot.startTime)}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {selectedSlotId && (
            <Textarea
              label="Комментарий (необязательно)"
              placeholder="Пожелания для врача…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          )}

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <Button
            onClick={handleBook}
            isLoading={isPending}
            disabled={!selectedSlotId}
            size="lg"
            className="w-full"
          >
            {isPending ? "Запись…" : "Подтвердить запись"}
          </Button>
        </div>
      )}
    </Card>
  );
}
