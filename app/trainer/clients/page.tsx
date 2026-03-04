import { addProgressNote, getMyClients, getClientNotes } from "../actions";
import { revalidatePath } from "next/cache";
import type { Metadata } from "next";
import { ClientsPageClient } from "./ClientsPageClient";

export const metadata: Metadata = {
  title: "Мої клієнти | ОФККТ Fitness",
  description: "Список клієнтів тренера та нотатки про прогрес.",
};

export default async function TrainerClientsPage() {
  const clients = await getMyClients();

  async function addNoteAction(clientId: string, formData: FormData) {
    "use server";
    try {
      const note = String(formData.get("note") || "");
      if (!note.trim()) {
        return { data: null, error: "Нотатка не може бути порожньою." };
      }
      await addProgressNote(clientId, note);
      revalidatePath("/trainer/clients");
      return { data: true, error: null };
    } catch (err) {
      console.error("addNoteAction error", err);
      return { data: null, error: "Не вдалося зберегти нотатку." };
    }
  }

  async function getClientNotesAction(clientId: string) {
    "use server";
    return getClientNotes(clientId);
  }

  return (
    <ClientsPageClient
      clients={clients as any[]}
      addNoteAction={addNoteAction}
      getClientNotesAction={getClientNotesAction}
    />
  );
}

