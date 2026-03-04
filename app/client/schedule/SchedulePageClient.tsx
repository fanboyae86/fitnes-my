'use client';

import { useMemo, useState } from "react";
import { Calendar, CalendarX } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Toast } from "@/components/ui/Toast";

interface TrainerInfo {
  profile?: {
    full_name?: string;
    avatar_url?: string | null;
  } | null;
}

interface ScheduleItem {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string;
  room?: string | null;
  type: "group" | "personal";
  capacity: number;
  trainer?: TrainerInfo | null;
  confirmed_count?: number;
  free_spots?: number;
  is_booked_by_me?: boolean;
}

interface DayData {
  date: string;
  items: ScheduleItem[];
}

interface SchedulePageClientProps {
  days: DayData[];
  hasActiveMembership: boolean;
  statusMessage?: string;
  errorMessage?: string;
  bookAction: (formData: FormData) => void;
}

const DAY_NAMES = ["Нд", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

function formatDayName(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return DAY_NAMES[d.getDay()] ?? "";
}

function formatDayNum(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").getDate().toString();
}

export function SchedulePageClient({
  days,
  hasActiveMembership,
  statusMessage,
  errorMessage,
  bookAction,
}: SchedulePageClientProps) {
  const [selectedDate, setSelectedDate] = useState(days[0]?.date ?? "");
  const [pendingScheduleId, setPendingScheduleId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(() =>
    statusMessage
      ? { type: "success", message: statusMessage }
      : errorMessage
        ? { type: "error", message: errorMessage }
        : null,
  );

  const selectedDayItems = useMemo(() => {
    return days.find((d) => d.date === selectedDate)?.items ?? [];
  }, [days, selectedDate]);

  const handleBookClick = (id: string) => {
    setPendingScheduleId(id);
  };

  const handleConfirm = () => {
    if (!pendingScheduleId) return;
    const formData = new FormData();
    formData.set("schedule_id", pendingScheduleId);
    bookAction(formData);
    setPendingScheduleId(null);
  };

  return (
    <>
      {/* Головний контейнер — мобільний без зайвого скролу, на десктопі звичайний flow */}
      <div className="flex flex-col min-h-0 pb-4 bg-gray-50">
        {/* Заголовок — фіксований вгорі */}
        <div className="flex-shrink-0 bg-white px-4 pt-4 pb-2 border-b border-gray-100">
          <h1 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-orange-500" />
            Розклад занять
          </h1>
        </div>

        {/* Вибір дня — фіксований під заголовком */}
        <div className="flex-shrink-0 bg-white px-3 py-3 border-b border-gray-100">
          <div className="flex gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [scrollbar-width:none] [-ms-overflow-style:none]">
            {days.map((day) => {
              const isSelected = selectedDate === day.date;
              const dayName = formatDayName(day.date);
              const dayNum = formatDayNum(day.date);

              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDate(day.date)}
                  className={`flex-shrink-0 flex flex-col items-center justify-center w-11 h-12 rounded-xl transition-all text-sm ${
                    isSelected
                      ? "bg-orange-500 text-white font-bold shadow-sm"
                      : "bg-gray-50 text-gray-600 border border-gray-200"
                  }`}
                >
                  <span className="text-[9px] uppercase leading-none mb-0.5">
                    {dayName}
                  </span>
                  <span className="text-base font-bold leading-none">
                    {dayNum}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Список занять — скролиться тільки ця частина */}
        <div className="flex-1 overflow-y-auto px-3 py-3 md:overflow-visible md:max-w-4xl md:mx-auto md:w-full">
          {selectedDayItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-gray-400">
              <CalendarX className="w-10 h-10 mb-2 opacity-40" />
              <p className="text-sm">На цей день занять немає</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2 md:grid md:grid-cols-2 md:gap-4 pb-4">
              {selectedDayItems.map((item) => {
                const start = new Date(item.starts_at);
                const end = new Date(item.ends_at);
                const time = `${start.toLocaleTimeString("uk-UA", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}–${end.toLocaleTimeString("uk-UA", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}`;
                const free = item.free_spots ?? 0;
                const booked = item.is_booked_by_me;
                const trainerName = item.trainer?.profile?.full_name ?? "—";
                const room = item.room ?? "—";
                const spots = free;

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl p-3 shadow-sm border border-gray-100"
                  >
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-orange-500 font-bold text-sm">
                        {time}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full ${
                          item.type === "group"
                            ? "bg-blue-50 text-blue-500"
                            : "bg-purple-50 text-purple-500"
                        }`}
                      >
                        {item.type === "group" ? "Групове" : "Персональне"}
                      </span>
                    </div>

                    <p className="font-semibold text-gray-900 text-sm mb-1.5">
                      {item.title}
                    </p>

                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <Avatar
                          src={item.trainer?.profile?.avatar_url}
                          name={trainerName}
                          size="sm"
                        />
                        <span className="text-xs text-gray-400">
                          {trainerName}
                        </span>
                      </div>

                      {booked ? (
                        <span className="text-[11px] text-green-600 font-medium bg-green-50 px-2.5 py-1 rounded-full">
                          ✓ Записані
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={free <= 0 || !hasActiveMembership}
                          onClick={() => handleBookClick(item.id)}
                          className="bg-orange-500 text-white text-xs font-medium px-3 py-1.5 rounded-full active:scale-95 transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {free <= 0 ? "Немає місць" : "Записатись"}
                        </button>
                      )}
                    </div>

                    <div className="mt-2 flex justify-between items-center">
                      <span className="text-[11px] text-gray-400">
                        Зал {room} · {spots} місць
                      </span>
                      {!hasActiveMembership && (
                        <p className="text-[11px] text-red-600">
                          Потрібен активний абонемент
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={!!pendingScheduleId}
        title="Підтвердити запис?"
        description="Ви впевнені, що хочете записатися на це заняття?"
        onCancel={() => setPendingScheduleId(null)}
        onConfirm={handleConfirm}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
}
