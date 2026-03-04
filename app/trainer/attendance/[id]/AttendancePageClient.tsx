'use client';

import { useState } from "react";
import { Check, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface AttendanceClient {
  client: {
    id: string;
    full_name: string;
    phone?: string | null;
  };
  attended?: boolean;
}

interface AttendancePageClientProps {
  schedule: {
    id: string;
    title: string;
    starts_at: string;
    ends_at: string;
    room?: string | null;
    type: "group" | "personal";
  };
  clients: AttendanceClient[];
  saveAction: (formData: FormData) => void;
}

export function AttendancePageClient({
  schedule,
  clients,
  saveAction,
}: AttendancePageClientProps) {
  const [state, setState] = useState<Record<string, boolean | null>>(() => {
    const initial: Record<string, boolean | null> = {};
    clients.forEach((c) => {
      initial[c.client.id] =
        typeof c.attended === "boolean" ? c.attended : null;
    });
    return initial;
  });

  const total = clients.length;
  const present = Object.values(state).filter((v) => v === true).length;

  const start = new Date(schedule.starts_at);
  const end = new Date(schedule.ends_at);

  return (
    <div className="space-y-4">
      <Card padding="md" className="space-y-2">
        <h2 className="text-base font-semibold text-slate-900">
          {schedule.title}
        </h2>
        <p className="text-sm text-slate-600">
          {start.toLocaleDateString("uk-UA", {
            weekday: "long",
            day: "2-digit",
            month: "2-digit",
          })}{" "}
          ·{" "}
          {start.toLocaleTimeString("uk-UA", {
            hour: "2-digit",
            minute: "2-digit",
          })}
          {" – "}
          {end.toLocaleTimeString("uk-UA", {
            hour: "2-digit",
            minute: "2-digit",
          })}{" "}
          · Зал {schedule.room ?? "—"}
        </p>
        <Badge variant="frozen">
          Присутні {present} з {total}
        </Badge>
      </Card>

      <form
        action={saveAction}
        className="space-y-3"
      >
        {clients.map(({ client }) => {
          const value = state[client.id] ?? null;

          return (
            <Card
              key={client.id}
              padding="sm"
              className="flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {client.full_name}
                </p>
                <p className="text-xs text-slate-500">
                  {client.phone ?? "Телефон не вказаний"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      [client.id]:
                        value === true ? null : true,
                    }))
                  }
                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-lg ${
                    value === true
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-slate-300 bg-white text-emerald-600"
                  }`}
                >
                  <Check className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      [client.id]:
                        value === false ? null : false,
                    }))
                  }
                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-lg ${
                    value === false
                      ? "border-red-500 bg-red-500 text-white"
                      : "border-slate-300 bg-white text-red-600"
                  }`}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <input
                type="hidden"
                name={`client_${client.id}`}
                value={
                  value === null
                    ? ""
                    : value
                    ? "present"
                    : "absent"
                }
              />
            </Card>
          );
        })}

        <div className="pt-2">
          <Button type="submit" fullWidth>
            Підтвердити
          </Button>
        </div>
      </form>
    </div>
  );
}

