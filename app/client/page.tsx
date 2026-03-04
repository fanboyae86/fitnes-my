import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { Metadata } from "next";
import {
  cancelBooking,
  getClientProfile,
  getMyBookings,
  getMyMembership,
  getMyTrainer,
  updateClientAvatar,
} from "./actions";
import { ClientProfileHeader } from "./ClientProfileHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Avatar } from "@/components/ui/Avatar";
import { daysLeft, formatDate, formatPrice } from "@/lib/utils";
import Link from "next/link";
import type { MembershipStatus } from "@/lib/types";

export const metadata: Metadata = {
  title: "Кабінет клієнта | ОФККТ Fitness",
  description: "Керуйте своїм абонементом та записами на заняття.",
};

export default async function ClientHomePage() {
  const [profile, membership, bookings, trainer] = await Promise.all([
    getClientProfile(),
    getMyMembership(),
    getMyBookings(),
    getMyTrainer(),
  ]);

  if (!profile) {
    redirect("/login");
  }

  const now = new Date();
  const upcoming = bookings.filter((b: any) => {
    if (b.status !== "confirmed" || !b.schedule) return false;
    const start = new Date(b.schedule.starts_at);
    return start >= now;
  });

  async function cancelBookingAction(formData: FormData) {
    "use server";
    try {
      const bookingId = String(formData.get("booking_id") || "");
      if (!bookingId) {
        return;
      }
      const result = await cancelBooking(bookingId);
      if (!result.ok) {
        console.error(
          "cancelBookingAction business error",
          result.error,
        );
        return;
      }
      revalidatePath("/client");
    } catch (err) {
      console.error("cancelBookingAction error", err);
    }
  }

  async function updateClientAvatarAction(avatarUrl: string) {
    "use server";
    await updateClientAvatar(avatarUrl);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <ClientProfileHeader
          profile={profile}
          updateClientAvatarAction={updateClientAvatarAction}
        />
        <MembershipCard membership={membership as any} />
      </div>

      {trainer && (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-900 mb-3">Мій тренер</h2>
          <div className="flex items-center gap-4">
            <Avatar
              src={(trainer.profile as any)?.avatar_url}
              name={(trainer.profile as any)?.full_name ?? ""}
              size="lg"
            />
            <div>
              <p className="font-semibold text-gray-900">
                {(trainer.profile as any)?.full_name}
              </p>
              <p className="text-sm text-gray-500">{trainer.specialization}</p>
              <p className="text-xs text-gray-400">
                Досвід: {trainer.experience_years ?? 0} років
              </p>
            </div>
          </div>
        </div>
      )}

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Мої найближчі записи
          </h2>
        </div>

        {upcoming.length === 0 ? (
          <Card padding="md" className="space-y-2">
            <p className="text-sm text-slate-600">
              У вас немає майбутніх записів.
            </p>
            <Link href="/client/schedule">
              <Button
                size="sm"
                variant="secondary"
                fullWidth
              >
                Записатися на заняття
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-3">
            {upcoming.map((b: any) => {
              const schedule = b.schedule;
              const start = new Date(schedule.starts_at);
              const diffMs = start.getTime() - now.getTime();
              const diffHours = diffMs / (1000 * 60 * 60);
              const canCancel = diffHours >= 2;

              return (
                <Card
                  key={b.id}
                  padding="md"
                  className="space-y-1"
                >
                  <p className="text-sm font-semibold text-slate-900">
                    {schedule.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {start.toLocaleDateString("uk-UA", {
                      weekday: "short",
                      day: "2-digit",
                      month: "2-digit",
                    })}{" "}
                    ·{" "}
                    {start.toLocaleTimeString("uk-UA", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    · Зал {schedule.room ?? "—"}
                  </p>
                  <p className="text-xs text-slate-500">
                    Тренер:{" "}
                    {schedule.trainer?.profile?.full_name ?? "—"}
                  </p>
                  {canCancel && (
                    <form
                      action={cancelBookingAction}
                      className="pt-2"
                    >
                      <input
                        type="hidden"
                        name="booking_id"
                        value={b.id}
                      />
                      <Button
                        type="submit"
                        size="sm"
                        variant="secondary"
                        fullWidth
                      >
                        Скасувати запис
                      </Button>
                    </form>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

interface MembershipCardProps {
  membership: any | null;
}

function MembershipCard({ membership }: MembershipCardProps) {
  if (!membership) {
    return (
      <Card padding="md" className="bg-slate-50">
        <p className="text-sm font-semibold text-slate-900">
          У вас ще немає абонементу
        </p>
        <p className="mt-1 text-xs text-slate-600">
          Зверніться до адміністратора клубу, щоб обрати відповідний тарифний
          план.
        </p>
      </Card>
    );
  }

  const status = membership.status as MembershipStatus;
  const endDate = membership.end_date as string;
  const days = daysLeft(endDate);
  const duration = membership.plan?.duration_days ?? 0;
  const usedDays =
    duration && days >= 0 ? Math.max(0, duration - days) : 0;
  const ratio =
    duration > 0 ? Math.min(1, Math.max(0, usedDays / duration)) : 0;

  if (status === "expired") {
    return (
      <Card padding="md" className="bg-red-50 border-red-100">
        <p className="text-sm font-semibold text-red-700">
          Абонемент прострочений
        </p>
        <p className="mt-1 text-xs text-red-600">
          Термін дії вашого абонементу закінчився. Зверніться до адміністратора
          для продовження або оформлення нового.
        </p>
      </Card>
    );
  }

  return (
    <Card
      padding="md"
      className="bg-emerald-50 border-emerald-100 space-y-2"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">
            Мій абонемент
          </p>
          <p className="text-sm font-semibold text-emerald-900">
            {membership.plan?.name ?? "План"}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>
      <p className="text-xs text-emerald-800">
        Активний до{" "}
        <span className="font-semibold">
          {formatDate(endDate)}
        </span>{" "}
        {days >= 0 && (
          <> · Залишилось {days} дн.</>
        )}
      </p>
      {duration > 0 && (
        <div className="mt-1">
          <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-100">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{ width: `${ratio * 100}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] text-emerald-800">
            Використано {usedDays} з {duration} днів
          </p>
        </div>
      )}
      {membership.plan?.price && (
        <p className="text-[11px] text-emerald-700">
          План: {formatPrice(Number(membership.plan.price))}
        </p>
      )}
    </Card>
  );
}

