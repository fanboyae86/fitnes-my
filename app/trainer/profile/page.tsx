import { redirect } from "next/navigation";
import type { Metadata } from "next";
import {
  getTrainerExtended,
  getTrainerStats,
  updateTrainerAvatar,
} from "../actions";
import { TrainerProfileForm } from "./TrainerProfileForm";
import { Card } from "@/components/ui/Card";
import { LogoutButton } from "@/components/auth/LogoutButton";

export const metadata: Metadata = {
  title: "Профіль тренера | ОФККТ Fitness",
  description: "Особистий профіль тренера.",
};

export default async function TrainerProfilePage() {
  const [trainer, stats] = await Promise.all([
    getTrainerExtended(),
    getTrainerStats(),
  ]);

  if (!trainer) {
    redirect("/login");
  }

  const profile = trainer.profile ?? { full_name: "", avatar_url: null };

  async function updateTrainerAvatarAction(avatarUrl: string) {
    "use server";
    await updateTrainerAvatar(avatarUrl);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-semibold text-slate-900">Профіль</h1>

      {/* 1. Аватар + ім'я */}
      <Card padding="md" className="text-center">
        <TrainerProfileForm
          profile={profile as any}
          updateTrainerAvatarAction={updateTrainerAvatarAction}
        />
        <p className="mt-3 font-semibold text-slate-900">
          {profile.full_name}
        </p>
      </Card>

      {/* 2. Спеціалізація, досвід, біо */}
      <section>
        <h2 className="text-sm font-semibold text-slate-900 mb-2">
          Про себе
        </h2>
        <Card padding="md" className="space-y-2">
          <p className="text-sm">
            <span className="text-slate-500">Спеціалізація:</span>{" "}
            <span className="font-medium">{trainer.specialization ?? "—"}</span>
          </p>
          <p className="text-sm">
            <span className="text-slate-500">Досвід:</span>{" "}
            <span className="font-medium">
              {trainer.experience_years ?? 0} років
            </span>
          </p>
          {trainer.bio && (
            <p className="text-sm text-slate-700 mt-2">{trainer.bio}</p>
          )}
        </Card>
      </section>

      {/* 3. Статистика */}
      <section>
        <h2 className="text-sm font-semibold text-slate-900 mb-2">
          Статистика
        </h2>
        <Card padding="md">
          <div className="flex gap-6">
            <div>
              <p className="text-2xl font-bold text-orange-500">
                {stats.clientsCount}
              </p>
              <p className="text-xs text-slate-500">Клієнтів</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-orange-500">
                {stats.classesThisWeek}
              </p>
              <p className="text-xs text-slate-500">Занять цього тижня</p>
            </div>
          </div>
        </Card>
      </section>

      {/* 4. Кнопка виходу */}
      <Card padding="md" className="border-red-100">
        <LogoutButton variant="danger" />
      </Card>
    </div>
  );
}
