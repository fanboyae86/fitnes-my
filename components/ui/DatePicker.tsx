'use client';

import { cn } from "@/lib/utils";

export interface DatePickerProps {
  dates: Date[];
  selected: string; // ISO date (YYYY-MM-DD)
  onSelect: (isoDate: string) => void;
}

export function DatePicker({
  dates,
  selected,
  onSelect,
}: DatePickerProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {dates.map((d) => {
        const key = d.toISOString().slice(0, 10);
        const isSelected = key === selected;

        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelect(key)}
            className={cn(
              "flex min-w-[70px] flex-col items-center rounded-xl border px-2 py-1.5 text-xs font-medium transition",
              isSelected
                ? "border-brand-600 bg-brand-50 text-brand-700"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
            )}
          >
            <span className="uppercase text-[10px] text-slate-500">
              {d.toLocaleDateString("uk-UA", { weekday: "short" })}
            </span>
            <span className="text-sm">
              {d.getDate()}
            </span>
          </button>
        );
      })}
    </div>
  );
}

