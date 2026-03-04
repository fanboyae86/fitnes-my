'use server';

import { addDays, startOfDay, startOfWeek } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  MembershipStatus,
  Role,
  ScheduleType,
} from "@/lib/types";

// ===== Types for admin actions =====

export interface TrainerInput {
  full_name: string;
  email: string;
  password: string;
  phone?: string;
  avatar_url?: string;
  specialization: string;
  experience_years?: number;
  bio?: string;
}

export interface TrainerUpdateInput {
  full_name?: string;
  phone?: string;
  avatar_url?: string;
  specialization?: string;
  experience_years?: number;
  bio?: string;
}

export interface PlanInput {
  name: string;
  description?: string;
  duration_days: number;
  price: number;
  visits_limit?: number | null;
  is_active?: boolean;
}

export interface PlanUpdateInput extends Partial<PlanInput> {}

export interface ScheduleInput {
  trainer_id: string;
  title: string;
  description?: string;
  starts_at: string;
  ends_at: string;
  capacity: number;
  type: ScheduleType;
  room?: string;
}

export interface ScheduleUpdateInput extends Partial<ScheduleInput> {}

export interface MembershipInput {
  client_id: string;
  plan_id: string;
  start_date: string;
  status?: MembershipStatus;
}

// ===== Stats & reports =====

export async function getStats() {
  const supabase = await createClient();

  const todayStart = startOfDay(new Date());
  const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1);

  // Active memberships
  const { count: activeMemberships = 0 } = await supabase
    .from("memberships")
    .select("id", { count: "exact", head: true })
    .eq("status", "active")
    .gte("end_date", todayStart.toISOString());

  // Classes today
  const { count: classesToday = 0 } = await supabase
    .from("schedule")
    .select("id", { count: "exact", head: true })
    .gte("starts_at", todayStart.toISOString())
    .lt("starts_at", addDays(todayStart, 1).toISOString());

  // New clients this month
  const { count: newClients = 0 } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "client")
    .gte("created_at", monthStart.toISOString());

  // Revenue this month: sum of plan prices for memberships started this month
  const { data: monthMemberships } = await supabase
    .from("memberships")
    .select("plan_id, start_date")
    .gte("start_date", monthStart.toISOString().slice(0, 10))
    .lte("start_date", todayStart.toISOString().slice(0, 10));

  let revenue = 0;

  if (monthMemberships && monthMemberships.length > 0) {
    const planIds = Array.from(
      new Set(monthMemberships.map((m) => m.plan_id).filter(Boolean)),
    ) as string[];

    if (planIds.length > 0) {
      const { data: plans } = await supabase
        .from("plans")
        .select("id, price")
        .in("id", planIds);

      const priceMap = new Map<string, number>();
      plans?.forEach((p: any) => {
        priceMap.set(p.id, Number(p.price) || 0);
      });

      revenue = monthMemberships.reduce((sum, m) => {
        const price = priceMap.get(m.plan_id) ?? 0;
        return sum + price;
      }, 0);
    }
  }

  return {
    activeMemberships,
    classesToday,
    newClients,
    revenue,
  };
}

export async function getReports() {
  const supabase = await createClient();
  const today = startOfDay(new Date());
  const since = addDays(today, -30);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  // Attendance last 30 days
  const { count: totalAttendance = 0 } = await supabase
    .from("attendance")
    .select("id", { count: "exact", head: true })
    .gte("date", since.toISOString().slice(0, 10));

  // Active memberships count
  const { count: activeMemberships = 0 } = await supabase
    .from("memberships")
    .select("id", { count: "exact", head: true })
    .eq("status", "active")
    .gte("end_date", today.toISOString().slice(0, 10));

  // Revenue current month
  const { data: monthMemberships } = await supabase
    .from("memberships")
    .select("plan_id")
    .gte("start_date", monthStart.toISOString().slice(0, 10))
    .lte("start_date", today.toISOString().slice(0, 10));

  let revenue = 0;
  if (monthMemberships?.length) {
    const planIds = [...new Set(monthMemberships.map((m) => m.plan_id).filter(Boolean))] as string[];
    const { data: plans } = await supabase.from("plans").select("id, price").in("id", planIds);
    const priceMap = new Map((plans ?? []).map((p: any) => [p.id, Number(p.price) || 0]));
    revenue = monthMemberships.reduce((sum, m) => sum + (priceMap.get(m.plan_id) ?? 0), 0);
  }

  // Top 5 classes by bookings count (fetch bookings then aggregate in app)
  const { data: bookings } = await supabase
    .from("bookings")
    .select("schedule_id, schedule(id, title, trainer:trainers(profile:profiles!trainers_id_fkey(full_name)))")
    .gte("created_at", since.toISOString());

  const scheduleCounts = new Map<string, { title: string; trainer: string; count: number }>();
  bookings?.forEach((b: any) => {
    const id = b.schedule_id;
    const cur = scheduleCounts.get(id);
    const title = b.schedule?.title ?? "Заняття";
    const trainer = b.schedule?.trainer?.profile?.full_name ?? "—";
    if (cur) {
      cur.count += 1;
    } else {
      scheduleCounts.set(id, { title, trainer, count: 1 });
    }
  });
  const topClasses = Array.from(scheduleCounts.entries())
    .map(([schedule_id, v]) => ({ schedule_id, ...v }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const maxBookings = Math.max(...topClasses.map((c) => c.count), 1);

  // Top 5 clients by attendance count
  const { data: attendanceRows } = await supabase
    .from("attendance")
    .select("client_id")
    .gte("date", since.toISOString().slice(0, 10));

  const clientCounts = new Map<string, number>();
  attendanceRows?.forEach((r: any) => {
    clientCounts.set(r.client_id, (clientCounts.get(r.client_id) ?? 0) + 1);
  });
  const topClientIds = Array.from(clientCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id]) => id);

  const topClients: { id: string; full_name: string; visits: number; subscription: string }[] = [];
  if (topClientIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", topClientIds);
    const { data: mems } = await supabase
      .from("memberships")
      .select("client_id, status, end_date")
      .in("client_id", topClientIds)
      .eq("status", "active");

    const activeByClient = new Map<string, boolean>();
    mems?.forEach((m: any) => {
      const active = m.end_date >= today.toISOString().slice(0, 10);
      activeByClient.set(m.client_id, activeByClient.get(m.client_id) || active);
    });

    topClientIds.forEach((id) => {
      const p = profiles?.find((x: any) => x.id === id);
      const visits = clientCounts.get(id) ?? 0;
      const sub = activeByClient.get(id) ? "активний" : "прострочений";
      topClients.push({
        id,
        full_name: p?.full_name ?? "—",
        visits,
        subscription: sub,
      });
    });
  }

  return {
    totalAttendance,
    activeMemberships,
    revenue,
    topClasses: topClasses.map((c) => ({ ...c, maxBookings })),
    topClients,
  };
}

export async function getReportsCsvData(): Promise<
  { full_name: string; email: string; subscription: string; visits: number; last_date: string }[]
> {
  const supabase = await createClient();
  const today = startOfDay(new Date()).toISOString().slice(0, 10);

  const { data: clients } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("role", "client")
    .order("full_name");

  if (!clients?.length) return [];

  const ids = clients.map((c) => c.id);

  const { data: attendance } = await supabase
    .from("attendance")
    .select("client_id, date")
    .in("client_id", ids);

  const visitsByClient = new Map<string, number>();
  const lastDateByClient = new Map<string, string>();
  attendance?.forEach((a: any) => {
    visitsByClient.set(a.client_id, (visitsByClient.get(a.client_id) ?? 0) + 1);
    const cur = lastDateByClient.get(a.client_id);
    if (!cur || a.date > cur) lastDateByClient.set(a.client_id, a.date);
  });

  const { data: activeMems } = await supabase
    .from("memberships")
    .select("client_id, end_date, plan:plans(name)")
    .in("client_id", ids)
    .eq("status", "active")
    .gte("end_date", today);

  const planByClient = new Map<string, string>();
  activeMems?.forEach((m: any) => {
    const name = (m as any).plan?.name ?? "—";
    planByClient.set(m.client_id, name);
  });

  // Email from auth: we need admin client to list users
  let emailById = new Map<string, string>();
  try {
    const admin = createAdminClient();
    const { data: users } = await admin.auth.admin.listUsers({ perPage: 1000 });
    users?.users?.forEach((u) => emailById.set(u.id, u.email ?? ""));
  } catch {
    // no service role
  }

  return clients.map((c) => ({
    full_name: c.full_name,
    email: emailById.get(c.id) ?? "—",
    subscription: planByClient.get(c.id) ?? "—",
    visits: visitsByClient.get(c.id) ?? 0,
    last_date: lastDateByClient.get(c.id) ?? "—",
  }));
}

// ===== Trainers =====

export async function getTrainers() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("trainers")
    .select(
      `
      id,
      specialization,
      bio,
      experience_years,
      rating,
      profile:profiles!trainers_id_fkey(id, full_name, phone, avatar_url)
    `,
    )
    .order("full_name", { referencedTable: "profiles", ascending: true });

  if (error) {
    console.error("getTrainers error", error);
    return [];
  }

  return data ?? [];
}

export async function createTrainer(input: TrainerInput) {
  const admin = createAdminClient();

  const { full_name, email, password, phone, avatar_url, specialization, experience_years, bio } =
    input;

  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name,
      role: "trainer" satisfies Role,
      phone,
    },
  });

  if (authError || !authData?.user) {
    console.error("createTrainer auth error", authError);
    throw new Error("Не вдалося створити тренера");
  }

  const trainerId = authData.user.id;

  const { error: trainerError } = await admin.from("trainers").insert({
    id: trainerId,
    specialization,
    bio,
    experience_years: experience_years ?? 0,
  });

  if (trainerError) {
    console.error("createTrainer trainer insert error", trainerError);
    throw new Error("Не вдалося зберегти дані тренера");
  }

  if (avatar_url?.trim()) {
    await admin
      .from("profiles")
      .update({ avatar_url: avatar_url.trim() })
      .eq("id", trainerId);
  }
}

export async function updateTrainer(id: string, input: TrainerUpdateInput) {
  const supabase = await createClient();

  const { full_name, phone, avatar_url, specialization, experience_years, bio } = input;

  if (full_name !== undefined || phone !== undefined || avatar_url !== undefined) {
    const { error } = await supabase
      .from("profiles")
      .update({
        ...(full_name !== undefined ? { full_name } : {}),
        ...(phone !== undefined ? { phone } : {}),
        ...(avatar_url !== undefined ? { avatar_url: avatar_url || null } : {}),
      })
      .eq("id", id);

    if (error) {
      console.error("updateTrainer profiles error", error);
      throw new Error("Не вдалося оновити профіль тренера");
    }
  }

  const { error: trainerError } = await supabase
    .from("trainers")
    .update({
      ...(specialization !== undefined ? { specialization } : {}),
      ...(experience_years !== undefined ? { experience_years } : {}),
      ...(bio !== undefined ? { bio } : {}),
    })
    .eq("id", id);

  if (trainerError) {
    console.error("updateTrainer trainers error", trainerError);
    throw new Error("Не вдалося оновити дані тренера");
  }
}

export async function deleteTrainer(id: string) {
  const supabase = await createClient();

  // Видаляємо тренера та повʼязані дані профілю (каскадом)
  const { error } = await supabase.from("profiles").delete().eq("id", id);

  if (error) {
    console.error("deleteTrainer error", error);
    throw new Error("Не вдалося видалити тренера");
  }
}

// ===== Plans =====

export async function getPlans() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("plans")
    .select("*")
    .order("price", { ascending: true });

  if (error) {
    console.error("getPlans error", error);
    return [];
  }

  return data ?? [];
}

export async function createPlan(input: PlanInput) {
  const supabase = await createClient();

  const { error } = await supabase.from("plans").insert({
    name: input.name,
    description: input.description,
    duration_days: input.duration_days,
    price: input.price,
    visits_limit: input.visits_limit ?? null,
    is_active: input.is_active ?? true,
  });

  if (error) {
    console.error("createPlan error", error);
    throw new Error("Не вдалося створити тарифний план");
  }
}

export async function updatePlan(id: string, input: PlanUpdateInput) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("plans")
    .update({
      ...input,
      ...(input.visits_limit === undefined
        ? {}
        : { visits_limit: input.visits_limit }),
    })
    .eq("id", id);

  if (error) {
    console.error("updatePlan error", error);
    throw new Error("Не вдалося оновити тарифний план");
  }
}

export async function deletePlan(id: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("plans").delete().eq("id", id);

  if (error) {
    console.error("deletePlan error", error);
    throw new Error("Не вдалося видалити тарифний план");
  }
}

// ===== Schedule (timetable) =====

export async function getSchedule(weekStartIso?: string) {
  const supabase = await createClient();

  const base = weekStartIso ? new Date(weekStartIso) : new Date();
  const weekStart = startOfWeek(base, { weekStartsOn: 1 });
  const weekEnd = addDays(weekStart, 7);

  const { data, error } = await supabase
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
      created_at,
      trainer:trainers(id, profile:profiles!trainers_id_fkey(full_name))
    `,
    )
    .gte("starts_at", weekStart.toISOString())
    .lt("starts_at", weekEnd.toISOString())
    .order("starts_at", { ascending: true });

  if (error) {
    console.error("getSchedule error", error);
    return [];
  }

  return data ?? [];
}

export async function createSchedule(input: ScheduleInput) {
  const supabase = await createClient();

  const startsAt = new Date(input.starts_at);
  const endsAt = new Date(input.ends_at);
  const now = new Date();

  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
    throw new Error("Невірна дата або час заняття.");
  }

  if (startsAt < now) {
    throw new Error("Дата та час початку не можуть бути в минулому.");
  }

  if (endsAt <= startsAt) {
    throw new Error("Час завершення має бути пізніше часу початку.");
  }

  if (!input.capacity || input.capacity <= 0) {
    throw new Error("Місткість заняття має бути більшою за 0.");
  }

  const { error } = await supabase.from("schedule").insert({
    trainer_id: input.trainer_id,
    title: input.title,
    description: input.description,
    starts_at: input.starts_at,
    ends_at: input.ends_at,
    capacity: input.capacity,
    type: input.type,
    room: input.room,
  });

  if (error) {
    console.error("createSchedule error", error);
    throw new Error("Не вдалося створити заняття");
  }
}

export async function createScheduleEntry(formData: {
  title: string;
  type: "group" | "personal";
  trainer_id: string;
  date: string;
  time_start: string;
  time_end: string;
  room?: string;
  capacity: number;
}) {
  const admin = createAdminClient();
  const {
    title,
    type,
    trainer_id: trainerId,
    date,
    time_start: timeStart,
    time_end: timeEnd,
    room,
    capacity,
  } = formData;

  const starts_at = new Date(`${date}T${timeStart}`).toISOString();
  const ends_at = new Date(`${date}T${timeEnd}`).toISOString();

  const { error } = await admin.from("schedule").insert({
    trainer_id: trainerId,
    title,
    type,
    starts_at,
    ends_at,
    capacity: Number(capacity) || 10,
    room: room || null,
  });

  if (error) throw new Error(error.message);
}

export async function updateSchedule(id: string, input: ScheduleUpdateInput) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("schedule")
    .update(input)
    .eq("id", id);

  if (error) {
    console.error("updateSchedule error", error);
    throw new Error("Не вдалося оновити заняття");
  }
}

export async function deleteSchedule(id: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("schedule").delete().eq("id", id);

  if (error) {
    console.error("deleteSchedule error", error);
    throw new Error("Не вдалося видалити заняття");
  }
}

// ===== Clients & memberships =====

export async function createClientUser(input: {
  full_name: string;
  email: string;
  phone?: string;
}): Promise<{ success: true; email: string; password: string } | { error: string }> {
  const admin = createAdminClient();
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let password = "Fp";
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    password += Array.from(crypto.getRandomValues(new Uint8Array(10)))
      .map((b) => chars[b % chars.length])
      .join("");
  } else {
    for (let i = 0; i < 10; i++) {
      password += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  password += "!";

  const { data, error } = await admin.auth.admin.createUser({
    email: input.email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: input.full_name,
      role: "client" satisfies Role,
      phone: input.phone ?? null,
    },
  });

  if (error || !data.user) {
    console.error("createClientUser error", error);
    return { error: error?.message ?? "Не вдалося створити клієнта" };
  }

  await admin
    .from("profiles")
    .update({
      role: "client",
      ...(input.phone?.trim() ? { phone: input.phone.trim() } : {}),
    })
    .eq("id", data.user.id);

  return {
    success: true,
    email: input.email,
    password,
  };
}

export async function getClients() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select(
      `
      id,
      full_name,
      phone,
      avatar_url,
      created_at,
      assigned_trainer_id,
      memberships:memberships(
        id,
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
      )
    `,
    )
    .eq("role", "client")
    .order("full_name", { ascending: true });

  if (error) {
    console.error("getClients error", error);
    return [];
  }

  const list = data ?? [];
  let emailById = new Map<string, string>();
  try {
    const admin = createAdminClient();
    const { data: users } = await admin.auth.admin.listUsers({ perPage: 1000 });
    users?.users?.forEach((u) => emailById.set(u.id, u.email ?? ""));
  } catch {
    // ignore
  }

  return list.map((row: any) => ({
    ...row,
    email: emailById.get(row.id) ?? "—",
  }));
}

export async function updateClient(
  clientId: string,
  input: {
    full_name?: string;
    phone?: string;
    avatar_url?: string | null;
    assigned_trainer_id?: string | null;
    plan_id?: string | null;
    start_date?: string | null;
  },
) {
  const supabase = await createClient();

  const { full_name, phone, avatar_url, assigned_trainer_id, plan_id, start_date } = input;

  if (full_name !== undefined || phone !== undefined || assigned_trainer_id !== undefined || avatar_url !== undefined) {
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        ...(full_name !== undefined ? { full_name } : {}),
        ...(phone !== undefined ? { phone } : {}),
        ...(assigned_trainer_id !== undefined ? { assigned_trainer_id: assigned_trainer_id || null } : {}),
        ...(avatar_url !== undefined ? { avatar_url: avatar_url || null } : {}),
      })
      .eq("id", clientId);

    if (profileError) {
      console.error("updateClient profiles error", profileError);
      throw new Error("Не вдалося оновити профіль клієнта");
    }
  }

  if (plan_id != null && plan_id !== "" && start_date) {
    const { data: plan } = await supabase
      .from("plans")
      .select("id, duration_days")
      .eq("id", plan_id)
      .maybeSingle();

    if (!plan) {
      throw new Error("План не знайдено");
    }

    const start = new Date(start_date);
    const end = addDays(start, plan.duration_days);
    const endDateStr = end.toISOString().slice(0, 10);
    const startDateStr = start.toISOString().slice(0, 10);

    const { data: existing } = await supabase
      .from("memberships")
      .select("id")
      .eq("client_id", clientId)
      .eq("status", "active")
      .order("start_date", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existing) {
      const { error: updErr } = await supabase
        .from("memberships")
        .update({
          plan_id,
          start_date: startDateStr,
          end_date: endDateStr,
          status: "active",
        })
        .eq("id", existing.id);

      if (updErr) {
        console.error("updateClient membership update error", updErr);
        throw new Error("Не вдалося оновити абонемент");
      }
    } else {
      const { error: insErr } = await supabase.from("memberships").insert({
        client_id: clientId,
        plan_id,
        start_date: startDateStr,
        end_date: endDateStr,
        status: "active",
        visits_used: 0,
      });

      if (insErr) {
        console.error("updateClient membership insert error", insErr);
        throw new Error("Не вдалося створити абонемент");
      }
    }
  }
}

export async function getMemberships(clientId: string) {
  const supabase = await createClient();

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
    .eq("client_id", clientId)
    .order("start_date", { ascending: false });

  if (error) {
    console.error("getMemberships error", error);
    return [];
  }

  return data ?? [];
}

export async function createMembership(input: MembershipInput) {
  const supabase = await createClient();

  // Визначаємо тривалість плану, щоб порахувати end_date
  const { data: plan, error: planError } = await supabase
    .from("plans")
    .select("id, duration_days")
    .eq("id", input.plan_id)
    .maybeSingle();

  if (planError || !plan) {
    console.error("createMembership plan error", planError);
    throw new Error("Не вдалося знайти тарифний план");
  }

  const start = new Date(input.start_date);
  const end = addDays(start, plan.duration_days);

  const { error } = await supabase.from("memberships").insert({
    client_id: input.client_id,
    plan_id: input.plan_id,
    start_date: input.start_date,
    end_date: end.toISOString().slice(0, 10),
    status: input.status ?? ("active" as MembershipStatus),
    visits_used: 0,
  });

  if (error) {
    console.error("createMembership error", error);
    throw new Error("Не вдалося створити абонемент");
  }
}

