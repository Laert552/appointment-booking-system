import Badge from "@/app/components/ui/Badge";

interface StatusBadgeProps {
  status: string;
}

const statusConfig: Record<
  string,
  { variant: "success" | "warning" | "danger" | "primary" | "gray"; label: string }
> = {
  APPROVED: { variant: "success", label: "Одобрен" },
  REJECTED: { variant: "danger", label: "Отклонён" },
  PENDING: { variant: "warning", label: "Ожидает" },
  CONFIRMED: { variant: "primary", label: "Подтверждён" },
  COMPLETED: { variant: "success", label: "Завершён" },
  CANCELLED: { variant: "danger", label: "Отменён" },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status] ?? { variant: "gray" as const, label: status };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
