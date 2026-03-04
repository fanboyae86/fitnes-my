import { redirect } from "next/navigation";
import type { Metadata } from "next";
import {
  getClientProfile,
  getClientStats,
  getClientEmail,
  getMyTrainer,
  updateClientAvatar,
  updateClientProfile,
} from "../actions";
import { logout } from "@/components/auth/actions";
import { ClientProfileForm } from "./ClientProfileForm";
import { ClientPhoneForm } from "./ClientPhoneForm";
import { Avatar } from "@/components/ui/Avatar";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Профіль | ОФККТ Fitness",
  description: "Особистий профіль клієнта.",
};

export default async function ClientProfilePage() {
  const [profile, stats, email, trainer] = await Promise.all([
    getClientProfile(),
    getClientStats(),
    getClientEmail(),
    getMyTrainer(),
  ]);

  if (!profile) {
    redirect("/login");
  }

  async function updateClientAvatarAction(avatarUrl: string) {
    "use server";
    await updateClientAvatar(avatarUrl);
  }

  async function updateClientProfileAction(input: { phone?: string }) {
    "use server";
    await updateClientProfile(input);
  }

  const activeMemberships =
    stats.memberships.filter((m: any) => m.status === "active").length;

  return (
    <div className="w-full max-w-2xl mx-auto px-3 sm:px-6 pb-24 space-y-6">
      <h1 className="text-lg font-semibold text-slate-900">Профіль</h1>

      {/* 1. Коротка статистика (3 колонки) */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-6">
        <div className="bg-white rounded-xl p-2 sm:p-4 text-center shadow-sm border border-gray-100">
          <p className="text-xl sm:text-3xl font-bold text-orange-500">
            {activeMemberships}
          </p>
          <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5 leading-tight">
            Активні абонементи
          </p>
        </div>
        <div className="bg-white rounded-xl p-2 sm:p-4 text-center shadow-sm border border-gray-100">
          <p className="text-xl sm:text-3xl font-bold text-orange-500">
            {stats.totalAttended}
          </p>
          <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5 leading-tight">
            Всього відвідано занять
          </p>
        </div>
        <div className="bg-white rounded-xl p-2 sm:p-4 text-center shadow-sm border border-gray-100">
          <p className="text-xl sm:text-3xl font-bold text-orange-500">
            {stats.attendedThisMonth}
          </p>
          <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5 leading-tight">
            Занять цього місяця
          </p>
        </div>
      </div>

      {/* 2. Аватар + ім'я */}
      <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-5 shadow-sm border border-gray-100 mb-3 text-center">
        <ClientProfileForm
          profile={profile}
          updateClientAvatarAction={updateClientAvatarAction}
        />
        <p className="mt-3 font-semibold text-slate-900">{profile.full_name}</p>
        {email && <p className="text-sm text-slate-500">{email}</p>}
      </div>

      {/* 3. Статистика абонементів */}
      <section>
        <h2 className="text-sm font-semibold text-slate-900 mb-2">
          Статистика абонементів
        </h2>
        <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-5 shadow-sm border border-gray-100 mb-3">
          <div className="space-y-3">
            {stats.memberships.length === 0 ? (
              <p className="text-sm text-slate-500">
                У вас ще немає абонементів.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-slate-500">
                      <th className="pb-2 pr-2">План</th>
                      <th className="pb-2 pr-2">Початок</th>
                      <th className="pb-2 pr-2">Кінець</th>
                      <th className="pb-2 pr-2">Статус</th>
                      <th className="pb-2">Відвідувань</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.memberships.map((m: any) => (
                      <tr key={m.id} className="border-b border-slate-100">
                        <td className="py-2 pr-2 font-medium">
                          {m.plan?.name ?? "—"}
                        </td>
                        <td className="py-2 pr-2">
                          {formatDate(m.start_date)}
                        </td>
                        <td className="py-2 pr-2">
                          {formatDate(m.end_date)}
                        </td>
                        <td className="py-2 pr-2">{m.status}</td>
                        <td className="py-2">{m.visits_used ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="text-xs sm:text-sm text-slate-600 pt-2">
              Всього відвідано занять: <strong>{stats.totalAttended}</strong>
              {stats.attendedThisMonth > 0 && (
                <>
                  {" "}
                  · Цього місяця: <strong>{stats.attendedThisMonth}</strong>
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* 4. Мій тренер */}
      <section>
        <h2 className="text-sm font-semibold text-slate-900 mb-2">
          Мій тренер
        </h2>
        {trainer ? (
          <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-5 shadow-sm border border-gray-100 mb-3">
            <div className="flex items-center gap-4">
              <Avatar
                src={(trainer.profile as any)?.avatar_url}
                name={(trainer.profile as any)?.full_name ?? ""}
                size="lg"
              />
              <div>
                <p className="font-semibold text-slate-900">
                  {(trainer.profile as any)?.full_name}
                </p>
                <p className="text-sm text-slate-500">
                  {trainer.specialization}
                </p>
                <p className="text-xs text-slate-400">
                  Досвід: {trainer.experience_years ?? 0} років
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-5 shadow-sm border border-gray-100 mb-3">
            <p className="text-sm text-slate-600">Тренер не призначений</p>
          </div>
        )}
      </section>

      {/* 5. Особисті дані */}
      <section>
        <h2 className="text-sm font-semibold text-slate-900 mb-2">
          Особисті дані
        </h2>
        <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-5 shadow-sm border border-gray-100 mb-3">
          <ClientPhoneForm
            initialPhone={profile.phone}
            updateClientProfileAction={updateClientProfileAction}
          />
        </div>
      </section>

      {/* 6. Кнопка виходу */}
      <form action={logout} className="mt-4 w-full">
        <button
          type="submit"
          className="w-full mt-4 py-3 rounded-xl bg-red-50 text-red-500 border border-red-100 font-medium text-sm active:scale-[0.99] transition"
        >
          Вийти з акаунту
        </button>
      </form>
    </div>
  );
}
