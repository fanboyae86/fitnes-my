'use client';

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { addDays, startOfWeek, format } from "date-fns";
import { uk } from "date-fns/locale";
import { ChevronDown, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";

const WEEKDAY_LABELS = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "НД"];

function getWeekDays(base: Date) {
  const start = startOfWeek(base, { weekStartsOn: 1 });
  return Array.from({ length: 7 }).map((_, idx) => addDays(start, idx));
}

interface SchedulePageClientProps {
  initialSchedule: any[];
  trainers?: any[];
  getScheduleAction: (weekStartIso: string) => Promise<any[]>;
  createScheduleAction?: (formData: FormData) => Promise<{ data?: true; error?: string }>;
}

export function SchedulePageClient({
  initialSchedule,
  trainers = [],
  getScheduleAction,
  createScheduleAction,
}: SchedulePageClientProps) {
  const router = useRouter();
  const [weekAnchor, setWeekAnchor] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [schedule, setSchedule] = useState<any[]>(initialSchedule);
  const [loading, setLoading] = useState(false);
  const [openDayIndex, setOpenDayIndex] = useState<number | null>(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const weekDays = getWeekDays(weekAnchor);
  const isCurrentWeek =
    weekAnchor.getTime() ===
    startOfWeek(new Date(), { weekStartsOn: 1 }).getTime();

  const goPrev = useCallback(() => {
    const next = addDays(weekAnchor, -7);
    setWeekAnchor(next);
    setLoading(true);
    getScheduleAction(next.toISOString()).then((data) => {
      setSchedule(data ?? []);
      setLoading(false);
    });
  }, [weekAnchor, getScheduleAction]);

  const goNext = useCallback(() => {
    const next = addDays(weekAnchor, 7);
    setWeekAnchor(next);
    setLoading(true);
    getScheduleAction(next.toISOString()).then((data) => {
      setSchedule(data ?? []);
      setLoading(false);
    });
  }, [weekAnchor, getScheduleAction]);

  const goToCurrent = useCallback(() => {
    const now = startOfWeek(new Date(), { weekStartsOn: 1 });
    setWeekAnchor(now);
    setLoading(true);
    getScheduleAction(now.toISOString()).then((data) => {
      setSchedule(data ?? []);
      setLoading(false);
    });
  }, [getScheduleAction]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Розклад занять
          </h2>
          <p className="text-sm text-slate-500">
            Тижневий календар групових та персональних тренувань.
          </p>
        </div>
        <Button
          size="sm"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => {
            setOpenCreate(true);
            setCreateError(null);
          }}
        >
          Додати заняття
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-card px-3 py-2">
        <Button
          type="button"
          size="sm"
          variant="ghost"
          leftIcon={<ChevronLeft className="h-4 w-4" />}
          onClick={goPrev}
          disabled={loading}
        >
          Попередній тиждень
        </Button>
        <Button
          type="button"
          size="sm"
          variant={isCurrentWeek ? "primary" : "ghost"}
          onClick={goToCurrent}
          disabled={loading}
        >
          Поточний тиждень
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          rightIcon={<ChevronRight className="h-4 w-4" />}
          onClick={goNext}
          disabled={loading}
        >
          Наступний
        </Button>
      </div>

      {loading ? (
        <p className="py-8 text-center text-sm text-slate-500">
          Завантаження...
        </p>
      ) : (
        <>
          <div className="hidden space-y-3 md:block">
            {weekDays.map((day) => {
              const dayItems = schedule.filter((item: any) => {
                const d = new Date(item.starts_at);
                return (
                  d.getFullYear() === day.getFullYear() &&
                  d.getMonth() === day.getMonth() &&
                  d.getDate() === day.getDate()
                );
              });
              const dayShort = WEEKDAY_LABELS[day.getDay() === 0 ? 6 : day.getDay() - 1];
              const dateStr = format(day, "d MMM", { locale: uk });

              return (
                <Card key={day.toISOString()} padding="md" className="overflow-hidden">
                  <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <span className="font-semibold text-slate-900">
                      {dayShort}, {dateStr}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {dayItems.length === 0 ? (
                      <p className="text-sm text-slate-400">Немає занять</p>
                    ) : (
                      dayItems.map((item: any) => (
                        <div
                          key={item.id}
                          className="flex min-w-[200px] shrink-0 flex-col gap-1 rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2"
                        >
                          <p className="text-xs font-medium text-slate-500">
                            {new Date(item.starts_at).toLocaleTimeString("uk-UA", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}{" "}
                            –{" "}
                            {new Date(item.ends_at).toLocaleTimeString("uk-UA", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                          <p className="font-semibold text-slate-900">{item.title}</p>
                          <p className="text-xs text-slate-600">
                            {item.trainer?.profile?.full_name ?? "—"}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge
                              variant={item.type === "group" ? "confirmed" : "active"}
                            >
                              {item.type === "group" ? "Групове" : "Персональне"}
                            </Badge>
                            <span className="text-xs text-slate-500">
                              Зал {item.room ?? "—"} · {item.capacity} місць
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="space-y-2 md:hidden">
            {weekDays.map((day, index) => {
              const dayItems = schedule.filter((item: any) => {
                const d = new Date(item.starts_at);
                return (
                  d.getFullYear() === day.getFullYear() &&
                  d.getMonth() === day.getMonth() &&
                  d.getDate() === day.getDate()
                );
              });
              const dayShort = WEEKDAY_LABELS[day.getDay() === 0 ? 6 : day.getDay() - 1];
              const dateStr = format(day, "d MMM", { locale: uk });
              const isOpen = openDayIndex === index;

              return (
                <Card
                  key={day.toISOString()}
                  padding="none"
                  className="overflow-hidden"
                >
                  <button
                    type="button"
                    className="flex w-full items-center justify-between px-4 py-3 text-left"
                    onClick={() =>
                      setOpenDayIndex(isOpen ? null : index)
                    }
                  >
                    <span className="font-semibold text-slate-900">
                      {dayShort}, {dateStr}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 text-slate-500 transition-transform",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-4 pb-3 pt-2">
                      {dayItems.length === 0 ? (
                        <p className="text-sm text-slate-400">Немає занять</p>
                      ) : (
                        <div className="space-y-2">
                          {dayItems.map((item: any) => (
                            <div
                              key={item.id}
                              className="rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2"
                            >
                              <p className="text-xs font-medium text-slate-500">
                                {new Date(item.starts_at).toLocaleTimeString("uk-UA", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}{" "}
                                –{" "}
                                {new Date(item.ends_at).toLocaleTimeString("uk-UA", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                              <p className="font-semibold text-slate-900">
                                {item.title}
                              </p>
                              <p className="text-xs text-slate-600">
                                {item.trainer?.profile?.full_name ?? "—"}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                <Badge
                                  variant={
                                    item.type === "group" ? "confirmed" : "active"
                                  }
                                >
                                  {item.type === "group"
                                    ? "Групове"
                                    : "Персональне"}
                                </Badge>
                                <span className="text-xs text-slate-500">
                                  Зал {item.room ?? "—"} · {item.capacity} місць
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Modal створення заняття */}
      <Modal
        open={openCreate}
        title="Додати заняття"
        onClose={() => {
          setOpenCreate(false);
          setCreateError(null);
        }}
        size="md"
        footer={null}
      >
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!createScheduleAction) return;
            const form = e.currentTarget;
            const formData = new FormData(form);
            setCreateError(null);
            const res = await createScheduleAction(formData);
            if (res.error) {
              setCreateError(res.error);
              return;
            }
            setOpenCreate(false);
            router.refresh();
            getScheduleAction(weekAnchor.toISOString()).then((data) =>
              setSchedule(data ?? []),
            );
          }}
        >
          {createError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {createError}
            </p>
          )}
          <Input name="title" label="Назва заняття" required />
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Тип
            </label>
            <select
              name="type"
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              defaultValue="group"
            >
              <option value="group">Групове</option>
              <option value="personal">Персональне</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Тренер
            </label>
            <select
              name="trainer_id"
              required
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            >
              <option value="">— Оберіть тренера —</option>
              {trainers.map((t: any) => (
                <option key={t.id} value={t.id}>
                  {t.profile?.full_name ?? t.id}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Дата
            </label>
            <input
              type="date"
              name="date"
              required
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              defaultValue={new Date().toISOString().slice(0, 10)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Час початку
              </label>
              <input
                type="time"
                name="time_start"
                required
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Час кінця
              </label>
              <input
                type="time"
                name="time_end"
                required
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>
          </div>
          <Input name="room" label="Зал (необовʼязково)" />
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Місткість
            </label>
            <input
              type="number"
              name="capacity"
              min={1}
              defaultValue={10}
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setOpenCreate(false);
                setCreateError(null);
              }}
            >
              Скасувати
            </Button>
            <Button type="submit">Створити</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
