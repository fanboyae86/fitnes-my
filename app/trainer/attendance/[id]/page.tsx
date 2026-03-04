import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { Metadata } from "next";
import {
  getAttendance,
  getMySchedule,
  getScheduleBookings,
  markAttendance,
} from "../../actions";
import { AttendancePageClient } from "./AttendancePageClient";

interface AttendancePageProps {
  params: { id: string };
}

export const metadata: Metadata = {
  title: "Відвідуваність заняття | ОФККТ Fitness",
  description: "Відмітка відвідуваності клієнтів на занятті.",
};

export default async function AttendancePage({ params }: AttendancePageProps) {
  const scheduleId = params.id;

  const [scheduleAll, bookings, attendance] = await Promise.all([
    getMySchedule(),
    getScheduleBookings(scheduleId),
    getAttendance(scheduleId),
  ]);

  const schedule = (scheduleAll as any[]).find(
    (s) => s.id === scheduleId,
  );

  if (!schedule) {
    redirect("/trainer");
  }

  const attendanceByClient = new Map<string, boolean>();
  (attendance as any[]).forEach((a) => {
    if (typeof a.attended === "boolean") {
      attendanceByClient.set(a.client_id, a.attended);
    }
  });

  const clients = (bookings as any[]).map((b) => ({
    client: {
      id: b.client.id as string,
      full_name: b.client.full_name as string,
      phone: b.client.phone as string | null,
    },
    attended: attendanceByClient.get(b.client.id as string),
  }));

  async function saveAction(formData: FormData) {
    "use server";
    try {
      const entries = Array.from(formData.entries()).filter(([key]) =>
        key.startsWith("client_"),
      );

      for (const [key, value] of entries) {
        const clientId = key.replace("client_", "");
        const val = String(value);

        if (!val) continue;

        const attended = val === "present";
        await markAttendance(scheduleId, clientId, attended);
      }

      revalidatePath("/trainer");
      revalidatePath(`/trainer/attendance/${scheduleId}`);
      redirect("/trainer?attendance=success");
    } catch (err) {
      console.error("saveAction attendance error", err);
      redirect("/trainer?attendance=error");
    }
  }

  return (
    <AttendancePageClient
      schedule={schedule as any}
      clients={clients}
      saveAction={saveAction}
    />
  );
}

