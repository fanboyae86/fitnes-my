import { startOfWeek } from "date-fns";
import { revalidatePath } from "next/cache";
import { getSchedule, getTrainers, createScheduleEntry } from "../actions";
import { SchedulePageClient } from "./SchedulePageClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Розклад занять | ОФККТ Fitness (адмін)",
  description: "Тижневий розклад занять у фітнес-центрі.",
};

export default async function AdminSchedulePage() {
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const [initialSchedule, trainers] = await Promise.all([
    getSchedule(weekStart.toISOString()),
    getTrainers(),
  ]);

  async function createScheduleAction(formData: FormData) {
    "use server";
    try {
      const title = String(formData.get("title") || "").trim();
      const type = (formData.get("type") === "personal" ? "personal" : "group") as "group" | "personal";
      const trainer_id = String(formData.get("trainer_id") || "").trim();
      const date = String(formData.get("date") || "").trim();
      const time_start = String(formData.get("time_start") || "").trim();
      const time_end = String(formData.get("time_end") || "").trim();
      const room = String(formData.get("room") || "").trim();
      const capacity = Number(formData.get("capacity")) || 10;

      if (!title || !trainer_id || !date || !time_start || !time_end) {
        return { error: "Заповніть обовʼязкові поля." };
      }

      await createScheduleEntry({
        title,
        type,
        trainer_id,
        date,
        time_start,
        time_end,
        room: room || undefined,
        capacity,
      });
      revalidatePath("/admin/schedule");
      return { data: true as const };
    } catch (err) {
      console.error("createScheduleAction error", err);
      return { error: (err as Error).message };
    }
  }

  return (
    <SchedulePageClient
      initialSchedule={initialSchedule}
      trainers={trainers}
      getScheduleAction={getSchedule}
      createScheduleAction={createScheduleAction}
    />
  );
}
