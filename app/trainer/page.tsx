import type { Metadata } from "next";
import { getMySchedule, getTodaySchedule } from "./actions";
import { SchedulePageClient } from "./SchedulePageClient";

interface TrainerHomePageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export const metadata: Metadata = {
  title: "Мій розклад | ОФККТ Fitness",
  description: "Розклад занять тренера на сьогодні та тиждень.",
};

export default async function TrainerHomePage({
  searchParams,
}: TrainerHomePageProps) {
  const [todaySchedule, weekSchedule] = await Promise.all([
    getTodaySchedule(),
    getMySchedule(),
  ]);

  const params = await searchParams;
  const success = params?.attendance === "success";

  return (
    <SchedulePageClient
      todaySchedule={todaySchedule as any[]}
      weekSchedule={weekSchedule as any[]}
      successMessage={
        success
          ? "Відвідуваність успішно збережено."
          : undefined
      }
    />
  );
}

