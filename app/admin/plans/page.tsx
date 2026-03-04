import {
  createPlan,
  deletePlan,
  getPlans,
  updatePlan,
} from "../actions";
import { revalidatePath } from "next/cache";
import type { Metadata } from "next";
import { PlansPageClient } from "./PlansPageClient";

export const metadata: Metadata = {
  title: "Тарифні плани | ОФККТ Fitness",
  description: "Налаштування тарифних планів фітнес-центру.",
};

export default async function AdminPlansPage() {
  const plans = await getPlans();

  async function createPlanAction(formData: FormData) {
    "use server";
    try {
      const name = String(formData.get("name") || "").trim();
      const price = Number(formData.get("price") || 0);
      const duration_days = Number(formData.get("duration_days") || 0);

      if (!name || price <= 0 || duration_days <= 0) {
        return {
          data: null,
          error: "Перевірте коректність назви, ціни та тривалості.",
        };
      }

      const payload = {
        name,
        price,
        duration_days,
        visits_limit: formData.get("visits_limit")
          ? Number(formData.get("visits_limit"))
          : null,
        description: String(formData.get("description") || ""),
        is_active: formData.get("is_active") === "on",
      };
      await createPlan(payload);
      revalidatePath("/admin/plans");
      return { data: true, error: null };
    } catch (err) {
      console.error("createPlanAction error", err);
      return {
        data: null,
        error: "Не вдалося створити тарифний план.",
      };
    }
  }

  async function updatePlanAction(id: string, formData: FormData) {
    "use server";
    try {
      const payload = {
        name: formData.get("name")
          ? String(formData.get("name"))
          : undefined,
        price: formData.get("price")
          ? Number(formData.get("price"))
          : undefined,
        duration_days: formData.get("duration_days")
          ? Number(formData.get("duration_days"))
          : undefined,
        visits_limit: formData.get("visits_limit")
          ? Number(formData.get("visits_limit"))
          : undefined,
        description: formData.get("description")
          ? String(formData.get("description"))
          : undefined,
        is_active: formData.get("is_active") === "on",
      };
      await updatePlan(id, payload);
      revalidatePath("/admin/plans");
      return { data: true, error: null };
    } catch (err) {
      console.error("updatePlanAction error", err);
      return {
        data: null,
        error: "Не вдалося оновити тарифний план.",
      };
    }
  }

  async function deletePlanAction(id: string) {
    "use server";
    try {
      await deletePlan(id);
      revalidatePath("/admin/plans");
      return { data: true, error: null };
    } catch (err) {
      console.error("deletePlanAction error", err);
      return {
        data: null,
        error: "Не вдалося видалити тарифний план.",
      };
    }
  }

  return (
    <PlansPageClient
      plans={plans}
      createPlanAction={createPlanAction}
      updatePlanAction={updatePlanAction}
      deletePlanAction={deletePlanAction}
    />
  );
}

