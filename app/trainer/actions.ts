'use server';

import { addDays, startOfDay, startOfWeek } from "date-fns";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// ===== Helper to get current trainer id =====

async function getCurrentUserId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("Користувач не авторизований");
  }
  return { supabase, user };
}

// ===== Actions for тренер =====

export async function getTrainerProfile() {
  const { supabase, user } = await getCurrentUserId();

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, phone, avatar_url, role, created_at")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("getTrainerProfile error", error);
    return null;
  }

  return data;
}

export async function updateTrainerAvatar(avatarUrl: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Не авторизований");

  const { error } = await supabase
    .from("profiles")
    .update({ avatar_url: avatarUrl })
    .eq("id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/trainer");
  revalidatePath("/trainer/profile");
}

export async function getTrainerExtended() {
  const { supabase, user } = await getCurrentUserId();

  const { data: trainer, error } = await supabase
    .from("trainers")
    .select("id, specialization, bio, experience_years")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !trainer) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, phone, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  return { ...trainer, profile };
}

export async function getTrainerStats() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { clientsCount: 0, classesThisWeek: 0 };

  const { count: clientsCount } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "client")
    .eq("assigned_trainer_id", user.id);

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekEnd = addDays(weekStart, 7);

  const { count: classesThisWeek } = await supabase
    .from("schedule")
    .select("id", { count: "exact", head: true })
    .eq("trainer_id", user.id)
    .gte("starts_at", weekStart.toISOString())
    .lt("starts_at", weekEnd.toISOString());

  return {
    clientsCount: clientsCount ?? 0,
    classesThisWeek: classesThisWeek ?? 0,
  };
}

export async function getMySchedule(weekStartIso?: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data: trainer } = await supabase
    .from("trainers")
    .select("id")
    .eq("id", user.id)
    .single();

  if (!trainer) return [];

  const base = weekStartIso ? new Date(weekStartIso) : new Date();
  const weekStart = startOfWeek(base, { weekStartsOn: 1 });
  const weekEnd = addDays(weekStart, 7);

  const { data: schedule, error } = await supabase
    .from("schedule")
    .select(
      `
      id,
      trainer_id,
      title,
      description,
      starts_at,
      ends_at,
      capacity,
      type,
      room,
      trainer:trainers(id, profile:profiles!trainers_id_fkey(full_name, avatar_url))
    `,
    )
    .eq("trainer_id", user.id)
    .gte("starts_at", weekStart.toISOString())
    .lt("starts_at", weekEnd.toISOString())
    .order("starts_at", { ascending: true });

  if (error) {
    console.error("getMySchedule error", error);
    return [];
  }

  const scheduleItems = schedule ?? [];
  if (scheduleItems.length === 0) {
    return [];
  }

  const ids = scheduleItems.map((s: any) => s.id);

  const { data: bookings } = await supabase
    .from("bookings")
    .select("schedule_id")
    .in("schedule_id", ids)
    .eq("status", "confirmed");

  const counts = new Map<string, number>();
  (bookings ?? []).forEach((b: any) => {
    const key = b.schedule_id as string;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });

  return scheduleItems.map((s: any) => ({
    ...s,
    bookings_count: counts.get(s.id) ?? 0,
  }));
}

export async function getTodaySchedule() {
  const all = await getMySchedule();
  const today = startOfDay(new Date());
  const dateStr = today.toISOString().slice(0, 10);

  return all.filter((item: any) => {
    const d = new Date(item.starts_at);
    const dayStr = d.toISOString().slice(0, 10);
    return dayStr === dateStr;
  });
}

export async function getMyClients() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select(
      `
      id,
      full_name,
      phone,
      avatar_url,
      assigned_trainer_id,
      memberships(
        id,
        client_id,
        plan_id,
        start_date,
        end_date,
        status,
        visits_used,
        plan:plans(id, name, duration_days, price, visits_limit)
      )
    `,
    )
    .eq("role", "client")
    .eq("assigned_trainer_id", user.id);

  if (profilesError) {
    console.error("getMyClients error", profilesError);
    return [];
  }

  const list = profiles ?? [];
  if (list.length === 0) return [];

  const clientIds = list.map((p: any) => p.id);

  const { data: attendance } = await supabase
    .from("attendance")
    .select(
      `
      id,
      client_id,
      schedule_id,
      attended,
      date,
      created_at,
      schedule:schedule(trainer_id)
    `,
    )
    .eq("attended", true)
    .in("client_id", clientIds)
    .order("created_at", { ascending: false });

  const { data: notes } = await supabase
    .from("progress_notes")
    .select("id, client_id, note, created_at")
    .eq("trainer_id", user.id)
    .in("client_id", clientIds)
    .order("created_at", { ascending: false });

  const lastAttendanceByClient = new Map<string, any>();
  (attendance ?? []).forEach((a: any) => {
    if (a.schedule?.trainer_id === user.id && !lastAttendanceByClient.has(a.client_id)) {
      lastAttendanceByClient.set(a.client_id, a);
    }
  });

  const lastNoteByClient = new Map<string, any>();
  (notes ?? []).forEach((n: any) => {
    if (!lastNoteByClient.has(n.client_id)) {
      lastNoteByClient.set(n.client_id, n);
    }
  });

  return list.map((p: any) => {
    const clientMemberships = Array.isArray(p.memberships) ? p.memberships : [];
    const latestMembership = clientMemberships
      .slice()
      .sort(
        (a: any, b: any) =>
          new Date(b.start_date).getTime() - new Date(a.start_date).getTime(),
      )[0];

    return {
      profile: {
        id: p.id,
        full_name: p.full_name,
        phone: p.phone,
        avatar_url: p.avatar_url,
      },
      memberships: clientMemberships,
      latestMembership,
      lastAttendance: lastAttendanceByClient.get(p.id),
      lastNote: lastNoteByClient.get(p.id),
    };
  });
}

export async function getScheduleBookings(scheduleId: string) {
  const { supabase, user } = await getCurrentUserId();

  const { data, error } = await supabase
    .from("bookings")
    .select(
      `
      id,
      status,
      created_at,
      client:profiles(id, full_name, phone, avatar_url)
    `,
    )
    .eq("schedule_id", scheduleId)
    .eq("status", "confirmed")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("getScheduleBookings error", error);
    return [];
  }

  return data ?? [];
}

export async function getAttendance(scheduleId: string) {
  const { supabase } = await getCurrentUserId();

  const { data, error } = await supabase
    .from("attendance")
    .select("id, client_id, schedule_id, attended, date, created_at")
    .eq("schedule_id", scheduleId);

  if (error) {
    console.error("getAttendance error", error);
    return [];
  }

  return data ?? [];
}

export async function markAttendance(
  scheduleId: string,
  clientId: string,
  attended: boolean,
) {
  const { supabase } = await getCurrentUserId();

  const todayStr = new Date().toISOString().slice(0, 10);

  const { data: existing } = await supabase
    .from("attendance")
    .select("id")
    .eq("schedule_id", scheduleId)
    .eq("client_id", clientId)
    .eq("date", todayStr)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("attendance")
      .update({
        attended,
      })
      .eq("id", existing.id);

    if (error) {
      console.error("markAttendance update error", error);
      throw new Error("Не вдалося оновити відвідуваність");
    }
  } else {
    const { error } = await supabase.from("attendance").insert({
      schedule_id: scheduleId,
      client_id: clientId,
      attended,
      date: todayStr,
    });

    if (error) {
      console.error("markAttendance insert error", error);
      throw new Error("Не вдалося відмітити відвідуваність");
    }
  }
}

export async function addProgressNote(clientId: string, note: string) {
  const { supabase, user } = await getCurrentUserId();

  if (!note.trim()) {
    throw new Error("Нотатка не може бути порожньою");
  }

  const { error } = await supabase.from("progress_notes").insert({
    client_id: clientId,
    trainer_id: user.id,
    note: note.trim(),
  });

  if (error) {
    console.error("addProgressNote error", error);
    throw new Error("Не вдалося додати нотатку");
  }
}

export async function getClientNotes(clientId: string) {
  const { supabase, user } = await getCurrentUserId();

  const { data, error } = await supabase
    .from("progress_notes")
    .select("id, note, created_at")
    .eq("client_id", clientId)
    .eq("trainer_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getClientNotes error", error);
    return [];
  }

  return data ?? [];
}

