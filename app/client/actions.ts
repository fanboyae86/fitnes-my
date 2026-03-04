'use server';

import { addDays, startOfDay } from "date-fns";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { MembershipStatus } from "@/lib/types";

async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Користувач не авторизований");
  }

  return { supabase, user };
}

export async function getClientEmail() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.email ?? null;
}

export async function getClientProfile() {
  const { supabase, user } = await getCurrentUser();

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, phone, avatar_url, role, created_at")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("getClientProfile error", error);
    return null;
  }

  return data;
}

export async function getClientStats() {
  const { supabase, user } = await getCurrentUser();

  const { data: memberships, error: membershipsError } = await supabase
    .from("memberships")
    .select(
      `
      id,
      plan_id,
      start_date,
      end_date,
      status,
      visits_used,
      plan:plans(id, name, duration_days, price, visits_limit)
    `,
    )
    .eq("client_id", user.id)
    .order("start_date", { ascending: false });

  if (membershipsError) {
    console.error("getClientStats memberships error", membershipsError);
    return { memberships: [], totalAttended: 0, attendedThisMonth: 0 };
  }

  const { count: totalAttended } = await supabase
    .from("attendance")
    .select("id", { count: "exact", head: true })
    .eq("client_id", user.id)
    .eq("attended", true);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .slice(0, 10);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    .toISOString()
    .slice(0, 10);

  const { count: attendedThisMonth } = await supabase
    .from("attendance")
    .select("id", { count: "exact", head: true })
    .eq("client_id", user.id)
    .eq("attended", true)
    .gte("date", monthStart)
    .lte("date", monthEnd);

  return {
    memberships: memberships ?? [],
    totalAttended: totalAttended ?? 0,
    attendedThisMonth: attendedThisMonth ?? 0,
  };
}

export async function updateClientAvatar(avatarUrl: string) {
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
  revalidatePath("/client");
}

export async function updateClientProfile(input: { phone?: string }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Не авторизований");

  if (input.phone === undefined) return;

  const { error } = await supabase
    .from("profiles")
    .update({ phone: input.phone ?? null })
    .eq("id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/client");
  revalidatePath("/client/profile");
}

export async function getMyMembership() {
  const { supabase, user } = await getCurrentUser();

  const today = startOfDay(new Date())
    .toISOString()
    .slice(0, 10);

  const { data, error } = await supabase
    .from("memberships")
    .select(
      `
      id,
      client_id,
      plan_id,
      start_date,
      end_date,
      status,
      visits_used,
      plan:plans(
        id,
        name,
        duration_days,
        price,
        visits_limit
      )
    `,
    )
    .eq("client_id", user.id)
    .order("start_date", { ascending: false })
    .limit(1);

  if (error) {
    console.error("getMyMembership error", error);
    return null;
  }

  const membership = data?.[0] ?? null;
  if (!membership) return null;

  const isExpired = membership.end_date < today;
  if (isExpired && membership.status === "active") {
    membership.status = "expired" as MembershipStatus;
  }

  return membership;
}

export async function getAvailableSchedule(dateIso: string) {
  const { supabase, user } = await getCurrentUser();

  const day = startOfDay(new Date(dateIso));
  const dayEnd = addDays(day, 1);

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
      trainer:trainers(
        id,
        profile:profiles!trainers_id_fkey(full_name, avatar_url)
      )
    `,
    )
    .gte("starts_at", day.toISOString())
    .lt("starts_at", dayEnd.toISOString())
    .order("starts_at", { ascending: true });

  if (error) {
    console.error("getAvailableSchedule error", error);
    return [];
  }

  const scheduleItems = schedule ?? [];
  if (scheduleItems.length === 0) return [];

  const ids = scheduleItems.map((s: any) => s.id);

  const { data: bookings } = await supabase
    .from("bookings")
    .select("id, client_id, schedule_id, status")
    .in("schedule_id", ids);

  const counts = new Map<string, number>();
  const bookedByMe = new Set<string>();

  (bookings ?? []).forEach((b: any) => {
    if (b.status === "confirmed") {
      counts.set(
        b.schedule_id,
        (counts.get(b.schedule_id) ?? 0) + 1,
      );
      if (b.client_id === user.id) {
        bookedByMe.add(b.schedule_id);
      }
    }
  });

  return scheduleItems.map((s: any) => {
    const confirmed = counts.get(s.id) ?? 0;
    const free = Math.max(0, (s.capacity ?? 0) - confirmed);
    return {
      ...s,
      confirmed_count: confirmed,
      free_spots: free,
      is_booked_by_me: bookedByMe.has(s.id),
    };
  });
}

export async function getMyTrainer() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("assigned_trainer_id")
    .eq("id", user.id)
    .single();

  if (profileError || !profile?.assigned_trainer_id) return null;

  const { data: trainer, error: trainerError } = await supabase
    .from("trainers")
    .select(
      `id, specialization, bio, experience_years, profile:profiles!trainers_id_fkey(full_name, avatar_url, phone)`,
    )
    .eq("id", profile.assigned_trainer_id)
    .single();

  if (trainerError || !trainer) return null;

  return trainer;
}

export async function getMyBookings() {
  const { supabase, user } = await getCurrentUser();

  const { data, error } = await supabase
    .from("bookings")
    .select(
      `
      id,
      client_id,
      schedule_id,
      status,
      created_at,
      schedule:schedule(
        id,
        title,
        starts_at,
        ends_at,
        room,
        trainer:trainers(id, profile:profiles!trainers_id_fkey(full_name, avatar_url))
      )
    `,
    )
    .eq("client_id", user.id)
    .order("schedule(starts_at)", { ascending: true });

  if (error) {
    console.error("getMyBookings error", error);
    return [];
  }

  return data ?? [];
}

export async function bookSchedule(scheduleId: string) {
  const { supabase, user } = await getCurrentUser();

  const today = startOfDay(new Date())
    .toISOString()
    .slice(0, 10);

  const { data: membership } = await supabase
    .from("memberships")
    .select("id, status, end_date")
    .eq("client_id", user.id)
    .eq("status", "active")
    .gte("end_date", today)
    .maybeSingle();

  if (!membership) {
    return {
      ok: false,
      error: "У вас немає активного абонементу.",
    };
  }

  const { data: schedule, error: scheduleError } = await supabase
    .from("schedule")
    .select("id, capacity, starts_at")
    .eq("id", scheduleId)
    .maybeSingle();

  if (scheduleError || !schedule) {
    return {
      ok: false,
      error: "Заняття не знайдено.",
    };
  }

  const startsAt = new Date(schedule.starts_at);
  if (startsAt < new Date()) {
    return {
      ok: false,
      error: "Не можна записатися на минуле заняття.",
    };
  }

  const { data: bookings } = await supabase
    .from("bookings")
    .select("id, client_id, status")
    .eq("schedule_id", scheduleId);

  const existing = (bookings ?? []).find(
    (b: any) =>
      b.client_id === user.id &&
      b.status === "confirmed",
  );

  if (existing) {
    return {
      ok: false,
      error: "Ви вже записані на це заняття.",
    };
  }

  const confirmedCount =
    bookings?.filter((b: any) => b.status === "confirmed").length ?? 0;

  if (confirmedCount >= (schedule.capacity ?? 0)) {
    return {
      ok: false,
      error: "Місця на цьому занятті закінчилися.",
    };
  }

  const { error: insertError } = await supabase.from("bookings").insert({
    client_id: user.id,
    schedule_id: scheduleId,
    status: "confirmed",
  });

  if (insertError) {
    console.error("bookSchedule insert error", insertError);
    return {
      ok: false,
      error: "Не вдалося записатися на заняття.",
    };
  }

  return { ok: true };
}

export async function cancelBooking(bookingId: string) {
  const { supabase, user } = await getCurrentUser();

  const { data: booking, error } = await supabase
    .from("bookings")
    .select(
      `
      id,
      client_id,
      status,
      schedule:schedule(
        id,
        starts_at
      )
    `,
    )
    .eq("id", bookingId)
    .maybeSingle();

  if (error || !booking || booking.client_id !== user.id) {
    return {
      ok: false,
      error: "Запис не знайдено.",
    };
  }

  const schedule = (booking as any).schedule;
  const startsAt = new Date(schedule.starts_at);
  const diffMs = startsAt.getTime() - new Date().getTime();
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffHours < 2) {
    return {
      ok: false,
      error:
        "Скасувати запис можна не пізніше ніж за 2 години до початку.",
    };
  }

  const { error: updateError } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", bookingId);

  if (updateError) {
    console.error("cancelBooking update error", updateError);
    return {
      ok: false,
      error: "Не вдалося скасувати запис.",
    };
  }

  return { ok: true };
}

export async function getMyHistory() {
  const { supabase, user } = await getCurrentUser();

  const { data, error } = await supabase
    .from("attendance")
    .select(
      `
      id,
      date,
      attended,
      schedule:schedule(
        id,
        title,
        starts_at,
        trainer:trainers(id, profile:profiles!trainers_id_fkey(full_name))
      )
    `,
    )
    .eq("client_id", user.id)
    .eq("attended", true)
    .order("date", { ascending: false });

  if (error) {
    console.error("getMyHistory error", error);
    return [];
  }

  return data ?? [];
}

export async function getMyProgress() {
  const { supabase, user } = await getCurrentUser();

  const { data, error } = await supabase
    .from("progress_notes")
    .select(
      `
      id,
      note,
      created_at,
      trainer:trainers(id, profile:profiles!trainers_id_fkey(full_name, avatar_url))
    `,
    )
    .eq("client_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getMyProgress error", error);
    return [];
  }

  return data ?? [];
}

