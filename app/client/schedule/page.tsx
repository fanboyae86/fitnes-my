import { addDays, startOfDay } from "date-fns";
import {
  getAvailableSchedule,
  getMyMembership,
  getClientProfile,
  bookSchedule,
} from "../actions";
import { SchedulePageClient } from "./SchedulePageClient";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { Metadata } from "next";

interface ClientSchedulePageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export const metadata: Metadata = {
  title: "Розклад занять | ОФККТ Fitness",
  description: "Запишіться на групові та персональні заняття.",
};

export default async function ClientSchedulePage({
  searchParams,
}: ClientSchedulePageProps) {
  const profile = await getClientProfile();
  if (!profile) {
    redirect("/login");
  }

  const [membership] = await Promise.all([getMyMembership()]);

  const base = startOfDay(new Date());
  const days = await Promise.all(
    Array.from({ length: 7 }).map(async (_, idx) => {
      const d = addDays(base, idx);
      const iso = d.toISOString().slice(0, 10);
      const items = await getAvailableSchedule(iso);
      return { date: iso, items };
    }),
  );

  async function bookAction(formData: FormData) {
    "use server";
    try {
      const scheduleId = String(formData.get("schedule_id") || "");
      if (!scheduleId) {
        return { data: null, error: "Невірне заняття." };
      }
      const result = await bookSchedule(scheduleId);
      if (result.ok) {
        revalidatePath("/client");
        revalidatePath("/client/schedule");
        redirect("/client/schedule?status=booked");
      } else {
        const message =
          result.error ?? "Помилка запису на заняття";
        redirect(
          `/client/schedule?error=${encodeURIComponent(
            message,
          )}`,
        );
      }
    } catch (err) {
      console.error("bookAction error", err);
      redirect(
        `/client/schedule?error=${encodeURIComponent(
          "Сталася помилка під час запису.",
        )}`,
      );
    }
  }

  const params = await searchParams;
  const statusMessage =
    typeof params?.status === "string" &&
    params.status === "booked"
      ? "Ви успішно записалися на заняття."
      : undefined;
  const errorMessage =
    typeof params?.error === "string"
      ? params.error
      : undefined;

  return (
    <SchedulePageClient
      days={days as any}
      hasActiveMembership={!!membership && membership.status === "active"}
      statusMessage={statusMessage}
      errorMessage={errorMessage}
      bookAction={bookAction}
    />
  );
}

