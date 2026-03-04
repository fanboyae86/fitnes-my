'use client';

import { useMemo, useState, useEffect } from "react";
import { Search, Pencil } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { Avatar } from "@/components/ui/Avatar";
import { formatDate } from "@/lib/utils";

interface TrainerClient {
  profile: {
    id: string;
    full_name: string;
    phone?: string | null;
    avatar_url?: string | null;
  };
  memberships: any[];
  latestMembership?: any;
  lastAttendance?: any;
  lastNote?: any;
}

interface ClientsPageClientProps {
  clients: TrainerClient[];
  addNoteAction: (clientId: string, formData: FormData) => void;
  getClientNotesAction: (clientId: string) => Promise<{ id: string; note: string; created_at: string }[]>;
}

export function ClientsPageClient({
  clients,
  addNoteAction,
  getClientNotesAction,
}: ClientsPageClientProps) {
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [noteClientId, setNoteClientId] = useState<string | null>(null);
  const [notesForClient, setNotesForClient] = useState<{ id: string; note: string; created_at: string }[]>([]);

  const noteClient = noteClientId ? clients.find((c) => c.profile.id === noteClientId) : null;

  useEffect(() => {
    if (!noteClientId) {
      setNotesForClient([]);
      return;
    }
    getClientNotesAction(noteClientId).then(setNotesForClient);
  }, [noteClientId, getClientNotesAction]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((c) =>
      c.profile.full_name.toLowerCase().includes(q),
    );
  }, [clients, query]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Мої клієнти
        </h2>
        <p className="text-sm text-slate-500">
          Переглядайте абонементи, відвідуваність та залишайте нотатки.
        </p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Пошук за імʼям клієнта..."
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm shadow-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Клієнтів не знайдено"
          description="Спробуйте змінити критерії пошуку або перевірте записи на заняття."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const { profile, latestMembership, lastAttendance, lastNote } =
              item;

            const status = latestMembership?.status as
              | "active"
              | "expired"
              | "frozen"
              | undefined;

            const isExpanded = expandedId === profile.id;

            return (
              <Card
                key={profile.id}
                padding="md"
                hoverable
                className="space-y-2"
              >
                <button
                  type="button"
                  className="flex w-full items-center gap-3 text-left"
                  onClick={() =>
                    setExpandedId(isExpanded ? null : profile.id)
                  }
                >
                  <Avatar
                    src={profile.avatar_url}
                    name={profile.full_name}
                    size="md"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900">
                      {profile.full_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {profile.phone ?? "Телефон не вказаний"}
                    </p>
                  </div>
                  {status && (
                    <Badge
                      variant={
                        status === "active"
                          ? "active"
                          : status === "frozen"
                          ? "frozen"
                          : "expired"
                      }
                    >
                      {status === "active"
                        ? "Активний"
                        : status === "frozen"
                        ? "Заморожений"
                        : "Неактивний"}
                    </Badge>
                  )}
                </button>

                {isExpanded && (
                  <div className="space-y-2 pt-2 text-xs text-slate-600">
                    {latestMembership ? (
                      <div>
                        <p className="font-semibold text-slate-800">
                          Поточний абонемент
                        </p>
                        <p>
                          План:{" "}
                          <span className="font-medium">
                            {latestMembership.plan?.name ?? "—"}
                          </span>
                        </p>
                        <p>
                          З{" "}
                          {formatDate(
                            latestMembership.start_date as string,
                          )}{" "}
                          до{" "}
                          {formatDate(
                            latestMembership.end_date as string,
                          )}
                        </p>
                      </div>
                    ) : (
                      <p>Немає активних абонементів.</p>
                    )}

                    {lastAttendance && (
                      <p>
                        Останнє відвідування:{" "}
                        <span className="font-medium">
                          {formatDate(lastAttendance.date as string)}
                        </span>
                      </p>
                    )}

                    {lastNote ? (
                      <div>
                        <p className="font-semibold text-slate-800">
                          Остання нотатка
                        </p>
                        <p className="whitespace-pre-wrap">
                          {lastNote.note}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {formatDate(lastNote.created_at as string)}
                        </p>
                      </div>
                    ) : (
                      <p>Нотаток ще немає.</p>
                    )}

                    <div className="pt-1">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setNoteClientId(profile.id)}
                      >
                        Нотатка ✏️
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={!!noteClientId}
        title={noteClient ? `Нотатка для ${noteClient.profile.full_name}` : "Нотатка"}
        onClose={() => setNoteClientId(null)}
        footer={null}
      >
        {noteClientId && (
          <form
            action={(formData) => {
              addNoteAction(noteClientId, formData);
              getClientNotesAction(noteClientId).then(setNotesForClient);
            }}
            className="space-y-3"
          >
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Нова нотатка
              </label>
              <textarea
                name="note"
                rows={3}
                placeholder="Опишіть прогрес, рекомендації або спостереження..."
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setNoteClientId(null)}
              >
                Скасувати
              </Button>
              <Button type="submit">
                Додати нотатку
              </Button>
            </div>
          </form>
        )}
        {notesForClient.length > 0 && (
          <div className="mt-4 border-t border-slate-200 pt-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Попередні нотатки
            </p>
            <ul className="max-h-48 space-y-2 overflow-y-auto">
              {notesForClient.map((n) => (
                <li
                  key={n.id}
                  className="rounded-lg border border-slate-100 bg-slate-50/50 px-2.5 py-2 text-xs"
                >
                  <p className="text-slate-500">{formatDate(n.created_at)}</p>
                  <p className="mt-0.5 whitespace-pre-wrap text-slate-800">
                    {n.note}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>
    </div>
  );
}

