import type { Metadata } from "next";
import { getMyHistory, getMyProgress } from "../actions";
import { HistoryPageClient } from "./HistoryPageClient";

export const metadata: Metadata = {
  title: "Історія та прогрес | ОФККТ Fitness",
  description: "Перегляд відвіданих занять та нотаток тренера.",
};

export default async function ClientHistoryPage() {
  const [history, notes] = await Promise.all([
    getMyHistory(),
    getMyProgress(),
  ]);

  return (
    <HistoryPageClient
      history={history as any[]}
      notes={notes as any[]}
    />
  );
}

