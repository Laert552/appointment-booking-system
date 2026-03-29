"use client";

import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import Input from "@/app/components/ui/Input";
import Select from "@/app/components/ui/Select";

interface DoctorSearchProps {
  specializations: string[];
  defaultQ?: string;
  defaultSpecialization?: string;
}

export default function DoctorSearch({
  specializations,
  defaultQ = "",
  defaultSpecialization = "",
}: DoctorSearchProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [q, setQ] = useState(defaultQ);
  const [spec, setSpec] = useState(defaultSpecialization);

  const specOptions = [
    { value: "", label: "Все специализации" },
    ...specializations.map((s) => ({ value: s, label: s })),
  ];

  function applySearch(newQ: string, newSpec: string) {
    const params = new URLSearchParams();
    if (newQ) params.set("q", newQ);
    if (newSpec) params.set("specialization", newSpec);
    startTransition(() => {
      router.push(`/patient/doctors?${params.toString()}`);
    });
  }

  return (
    <div className={`flex flex-col sm:flex-row gap-3 ${isPending ? "opacity-70" : ""}`}>
      <div className="flex-1">
        <Input
          placeholder="Поиск по имени или специализации…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") applySearch(q, spec);
          }}
        />
      </div>
      <div className="sm:w-56">
        <Select
          options={specOptions}
          value={spec}
          onChange={(e) => {
            setSpec(e.target.value);
            applySearch(q, e.target.value);
          }}
        />
      </div>
      <button
        onClick={() => applySearch(q, spec)}
        className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
      >
        Найти
      </button>
    </div>
  );
}
