import {
  createTrainer,
  deleteTrainer,
  getTrainers,
  updateTrainer,
} from "../actions";
import { revalidatePath } from "next/cache";
import type { Metadata } from "next";
import { TrainersPageClient } from "./TrainersPageClient";

export const metadata: Metadata = {
  title: "Тренери | ОФККТ Fitness",
  description: "Керування тренерами фітнес-центру.",
};

export default async function AdminTrainersPage() {
  const trainers = await getTrainers();

  async function createTrainerAction(formData: FormData) {
    "use server";
    try {
      const full_name = String(formData.get("full_name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const password = String(formData.get("password") || "");
      const specialization = String(
        formData.get("specialization") || "",
      ).trim();

      if (!full_name || !email || !password || !specialization) {
        return {
          data: null,
          error: "Будь ласка, заповніть усі обовʼязкові поля.",
        };
      }

      if (password.length < 8) {
        return {
          data: null,
          error: "Пароль повинен містити щонайменше 8 символів.",
        };
      }

      const payload = {
        full_name,
        email,
        password,
        phone: String(formData.get("phone") || ""),
        avatar_url: String(formData.get("avatar_url") || "").trim() || undefined,
        specialization,
        experience_years: formData.get("experience_years")
          ? Number(formData.get("experience_years"))
          : undefined,
        bio: String(formData.get("bio") || ""),
      };

      await createTrainer(payload);
      revalidatePath("/admin/trainers");

      return { data: true, error: null };
    } catch (err) {
      console.error("createTrainerAction error", err);
      return {
        data: null,
        error: "Не вдалося створити тренера.",
      };
    }
  }

  async function updateTrainerAction(id: string, formData: FormData) {
    "use server";
    try {
      const payload = {
        full_name: formData.get("full_name")
          ? String(formData.get("full_name"))
          : undefined,
        phone: formData.get("phone")
          ? String(formData.get("phone"))
          : undefined,
        avatar_url: formData.get("avatar_url")
          ? String(formData.get("avatar_url")).trim() || undefined
          : undefined,
        specialization: formData.get("specialization")
          ? String(formData.get("specialization"))
          : undefined,
        experience_years: formData.get("experience_years")
          ? Number(formData.get("experience_years"))
          : undefined,
        bio: formData.get("bio")
          ? String(formData.get("bio"))
          : undefined,
      };
      await updateTrainer(id, payload);
      revalidatePath("/admin/trainers");
      return { data: true, error: null };
    } catch (err) {
      console.error("updateTrainerAction error", err);
      return {
        data: null,
        error: "Не вдалося оновити тренера.",
      };
    }
  }

  async function deleteTrainerAction(id: string) {
    "use server";
    try {
      await deleteTrainer(id);
      revalidatePath("/admin/trainers");
      return { data: true, error: null };
    } catch (err) {
      console.error("deleteTrainerAction error", err);
      return {
        data: null,
        error: "Не вдалося видалити тренера.",
      };
    }
  }

  return (
    <TrainersPageClient
      trainers={trainers}
      createTrainerAction={createTrainerAction}
      updateTrainerAction={updateTrainerAction}
      deleteTrainerAction={deleteTrainerAction}
    />
  );
}

