import { revalidatePath } from "next/cache";
import type { Metadata } from "next";
import { createClientUser, getClients, getTrainers, getPlans, updateClient } from "../actions";
import { ClientsPageClient } from "./ClientsPageClient";

export const metadata: Metadata = {
  title: "Клієнти | ОФККТ Fitness",
  description: "Перегляд клієнтів та їхніх абонементів.",
};

export default async function AdminClientsPage() {
  const [clients, trainers, plans] = await Promise.all([
    getClients(),
    getTrainers(),
    getPlans(),
  ]);

  async function createClientAction(formData: FormData) {
    "use server";
    const full_name = String(formData.get("full_name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();

    if (!full_name || !email) {
      return { error: "Заповніть ім'я та email." };
    }

    const result = await createClientUser({ full_name, email, phone: phone || undefined });

    if ("error" in result) {
      return { error: result.error };
    }

    revalidatePath("/admin/clients");
    return { data: { email: result.email, password: result.password } };
  }

  async function updateClientAction(clientId: string, formData: FormData) {
    "use server";
    try {
      const full_name = formData.get("full_name") ? String(formData.get("full_name")).trim() : undefined;
      const phone = formData.get("phone") != null ? String(formData.get("phone")).trim() : undefined;
      const avatar_url = formData.get("avatar_url");
      const avatarUrlValue = avatar_url != null && String(avatar_url).trim() !== "" ? String(avatar_url).trim() : null;
      const assigned_trainer_id = formData.get("assigned_trainer_id");
      const atid = assigned_trainer_id === "" || assigned_trainer_id === "none" ? null : String(assigned_trainer_id);
      const plan_id = formData.get("plan_id");
      const pid = plan_id && plan_id !== "" ? String(plan_id) : null;
      const start_date = formData.get("start_date");
      const start = start_date && String(start_date).trim() ? String(start_date).trim() : null;

      await updateClient(clientId, {
        full_name,
        phone,
        avatar_url: avatarUrlValue,
        assigned_trainer_id: atid,
        plan_id: pid,
        start_date: start,
      });
      revalidatePath("/admin/clients");
      return { data: true, error: null };
    } catch (err) {
      console.error("updateClientAction error", err);
      return { data: null, error: (err as Error).message };
    }
  }

  return (
    <ClientsPageClient
      clients={clients}
      trainers={trainers}
      plans={plans}
      createClientAction={createClientAction}
      updateClientAction={updateClientAction}
    />
  );
}
