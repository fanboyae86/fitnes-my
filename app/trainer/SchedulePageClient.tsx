'use client';

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Clock3 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

interface ScheduleItem {
  id: string;
  title: string;
  description?: string | null;
  starts_at: string;
  ends_at: string;
  capacity: number;
  type: "group" | "personal";
  room?: string | null;
  bookings_count?: number;
}

interface SchedulePageClientProps {
  todaySchedule: ScheduleItem[];
  weekSchedule: ScheduleItem[];
  successMessage?: string;
}

export function SchedulePageClient({
  todaySchedule,
  weekSchedule,
  successMessage,
}: SchedulePageClientProps) {
  const [tab, setTab] = useState<"today" | "week">("today");

  const daysGrouped = weekSchedule.reduce<Record<string, ScheduleItem[]>>(
    (acc, item) => {
      const d = new Date(item.starts_at);
      const key = d.toISOString().slice(0, 10);
      acc[key] = acc[key] || [];
      acc[key].push(item);
      return acc;
    },
    {},
  );

  const dayKeys = Object.keys(daysGrouped).sort();

  return (
    <div className="space-y-4">
      {successMessage && (
        <Card padding="sm" className="border-emerald-200 bg-emerald-50">
          <p className="text-sm font-medium text-emerald-800">
            {successMessage}
          </p>
        </Card>
      )}

      <div className="inline-flex rounded-full bg-slate-100 p-1 text-xs font-medium">
        <button
          type="button"
          onClick={() => setTab("today")}
          className={`flex items-center gap-1 rounded-full px-3 py-1 transition ${
            tab === "today"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500"
          }`}
        >
          <Clock3 className="h-3.5 w-3.5" />
          Сьогодні
        </button>
        <button
          type="button"
          onClick={() => setTab("week")}
          className={`flex items-center gap-1 rounded-full px-3 py-1 transition ${
            tab === "week"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500"
          }`}
        >
          <CalendarDays className="h-3.5 w-3.5" />
          Тиждень
        </button>
      </div>

      {tab === "today" ? (
        <TodayView items={todaySchedule} />
      ) : (
        <WeekView grouped={daysGrouped} dayKeys={dayKeys} />
      )}
    </div>
  );
}

function TodayView({ items }: { items: ScheduleItem[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="На сьогодні занять немає"
        description="Заплануйте групові або персональні тренування для клієнтів."
      />
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const start = new Date(item.starts_at);
        const end = new Date(item.ends_at);
        const booked = item.bookings_count ?? 0;

        return (
          <Card
            key={item.id}
            padding="md"
            className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
          >
            <div className="flex flex-1 flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">
                  {item.title}
                </p>
                <Badge
                  variant={item.type === "group" ? "confirmed" : "active"}
                >
                  {item.type === "group" ? "Групове" : "Персональне"}
                </Badge>
              </div>
              <p className="text-xs text-slate-500">
                {start.toLocaleTimeString("uk-UA", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                {" – "}
                {end.toLocaleTimeString("uk-UA", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                · Зал {item.room ?? "—"}
              </p>
              <p className="text-xs text-slate-500">
                Записано {booked} з {item.capacity}
              </p>
            </div>
            <div className="md:w-[150px]">
              <Link href={`/trainer/attendance/${item.id}`}>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  fullWidth
                >
                  Відмітити відвідуваність
                </Button>
              </Link>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function WeekView({
  grouped,
  dayKeys,
}: {
  grouped: Record<string, ScheduleItem[]>;
  dayKeys: string[];
}) {
  if (dayKeys.length === 0) {
    return (
      <EmptyState
        title="На цьому тижні занять немає"
        description="Заплануйте заняття для клієнтів у розкладі адміністратора."
      />
    );
  }

  return (
    <div className="space-y-3">
      {dayKeys.map((key) => {
        const dayDate = new Date(key);
        const items = grouped[key] ?? [];

        return (
          <Card
            key={key}
            padding="sm"
            className="space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  {dayDate.toLocaleDateString("uk-UA", {
                    weekday: "short",
                  })}
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {dayDate.toLocaleDateString("uk-UA")}
                </p>
              </div>
              <Badge variant="frozen">
                {items.length} занять
              </Badge>
            </div>
            <div className="space-y-2">
              {items.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Немає занять
                </p>
              ) : (
                items.map((item) => {
                  const start = new Date(item.starts_at);
                  const booked = item.bookings_count ?? 0;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-white px-2.5 py-2 text-xs shadow-sm"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          {start.toLocaleTimeString("uk-UA", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          · {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Зал {item.room ?? "—"} · Записано {booked} з{" "}
                          {item.capacity}
                        </p>
                      </div>
                      <Link href={`/trainer/attendance/${item.id}`}>
                        <Button type="button" variant="ghost" size="sm">
                          Відмітити
                        </Button>
                      </Link>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

