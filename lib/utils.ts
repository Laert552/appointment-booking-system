/** Merge class names, filtering out falsy values. */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

const dateLocale = "ru-RU";

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat(dateLocale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

export function formatTime(date: Date | string): string {
  return new Intl.DateTimeFormat(dateLocale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(date));
}

export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat(dateLocale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(date));
}

export function formatDateTimeRange(start: Date | string, end: Date | string): string {
  const s = new Date(start);
  const e = new Date(end);
  const date = new Intl.DateTimeFormat(dateLocale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(s);
  const startTime = new Intl.DateTimeFormat(dateLocale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(s);
  const endTime = new Intl.DateTimeFormat(dateLocale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(e);
  return `${date} · ${startTime}–${endTime}`;
}

export const SPECIALIZATIONS = [
  "Кардиология",
  "Дерматология",
  "Эндокринология",
  "Гастроэнтерология",
  "Терапия",
  "Гинекология",
  "Неврология",
  "Онкология",
  "Офтальмология",
  "Ортопедия",
  "Педиатрия",
  "Психиатрия",
  "Пульмонология",
  "Радиология",
  "Ревматология",
  "Хирургия",
  "Урология",
] as const;
