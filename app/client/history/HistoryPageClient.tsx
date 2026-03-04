'use client';

import { useMemo, useState } from "react";
import { CalendarCheck, FileText } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/utils";

interface HistoryItem {
  id: string;
  date: string;
  schedule: {
    id: string;
    title: string;
    starts_at: string;
    trainer?: {
      profile?: {
        full_name?: string;
      } | null;
    } | null;
  } | null;
}

interface ProgressNoteItem {
  id: string;
  note: string;
  created_at: string;
  trainer?: {
    profile?: {
      full_name?: string;
      avatar_url?: string | null;
    } | null;
  } | null;
}

interface HistoryPageClientProps {
  history: HistoryItem[];
  notes: ProgressNoteItem[];
}

export function HistoryPageClient({
  history,
  notes,
}: HistoryPageClientProps) {
  const [tab, setTab] = useState<"history" | "notes">("history");

  const grouped = useMemo(() => {
    const groups: Record<string, HistoryItem[]> = {};
    history.forEach((item) => {
      const key = item.date.slice(0, 7); // YYYY-MM
      groups[key] = groups[key] || [];
      groups[key].push(item);
    });
    return groups;
  }, [history]);

  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const currentMonthCount =
    grouped[currentMonthKey]?.length ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTab("history")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
            tab === "history"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-700"
          }`}
        >
          <CalendarCheck className="h-4 w-4" />
          Відвідані заняття
        </button>
        <button
          type="button"
          onClick={() => setTab("notes")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
            tab === "notes"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-700"
          }`}
        >
          <FileText className="h-4 w-4" />
          Нотатки тренера
        </button>
      </div>

      {tab === "history" ? (
        <HistoryTab
          grouped={grouped}
          currentMonthCount={currentMonthCount}
        />
      ) : (
        <NotesTab notes={notes} />
      )}
    </div>
  );
}

function HistoryTab({
  grouped,
  currentMonthCount,
}: {
  grouped: Record<string, HistoryItem[]>;
  currentMonthCount: number;
}) {
  const keys = Object.keys(grouped).sort().reverse();

  if (keys.length === 0) {
    return (
      <EmptyState
        title="Поки немає відвіданих занять"
        description="Почніть відвідувати тренування, щоб відстежувати прогрес."
      />
    );
  }

  return (
    <div className="space-y-3">
      <Card padding="sm">
        <p className="text-xs text-slate-600">
          Відвіданих занять цього місяця:{" "}
          <span className="font-semibold">
            {currentMonthCount}
          </span>
        </p>
      </Card>

      {keys.map((key) => {
        const items = grouped[key];
        const [year, month] = key.split("-");
        const monthDate = new Date(Number(year), Number(month) - 1, 1);

        return (
          <Card
            key={key}
            padding="sm"
            className="space-y-2"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {monthDate.toLocaleDateString("uk-UA", {
                month: "long",
                year: "numeric",
              })}
            </p>
            <div className="space-y-2">
              {items.map((item) => {
                const d = new Date(item.date);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-white px-2.5 py-2 text-xs shadow-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {item.schedule?.title ?? "Заняття"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {d.toLocaleDateString("uk-UA")} ·{" "}
                        {item.schedule?.trainer?.profile?.full_name ??
                          "Тренер"}
                      </p>
                    </div>
                    <Badge variant="active">Присутній</Badge>
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function NotesTab({ notes }: { notes: ProgressNoteItem[] }) {
  if (notes.length === 0) {
    return (
      <EmptyState
        title="Немає нотаток від тренера"
        description="Коли тренер залишить для вас рекомендації, вони зʼявляться тут."
      />
    );
  }

  return (
    <div className="space-y-3">
      {notes.map((note) => (
        <Card
          key={note.id}
          padding="md"
          className="flex gap-3"
        >
          <Avatar
            src={note.trainer?.profile?.avatar_url}
            name={note.trainer?.profile?.full_name ?? "Тренер"}
            size="md"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-medium text-slate-900">
              {note.trainer?.profile?.full_name ?? "Тренер"}
            </p>
            <p className="text-xs text-slate-500">
              {formatDate(note.created_at)}
            </p>
            <p className="text-sm text-slate-800 whitespace-pre-wrap">
              {note.note}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
}

