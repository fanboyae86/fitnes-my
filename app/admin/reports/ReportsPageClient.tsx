'use client';

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface ReportsPageClientProps {
  reports: {
    totalAttendance: number;
    activeMemberships: number;
    revenue: number;
    topClasses: { schedule_id: string; title: string; trainer: string; count: number; maxBookings: number }[];
    topClients: { id: string; full_name: string; visits: number; subscription: string }[];
  };
  exportCsvAction: () => Promise<string>;
}

export function ReportsPageClient({
  reports,
  exportCsvAction,
}: ReportsPageClientProps) {
  async function handleExportCsv() {
    const csv = await exportCsvAction();
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `clients-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const formatRevenue = (n: number) =>
    new Intl.NumberFormat("uk-UA", {
      style: "currency",
      currency: "UAH",
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Звіти</h2>
          <p className="text-sm text-slate-500">
            Огляд відвідуваності та популярності занять.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={handleExportCsv}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Експорт CSV
        </Button>
      </div>

      {/* Top row: 3 stat cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card padding="md">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Загальна відвідуваність за 30 днів
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {reports.totalAttendance}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Кількість активних абонементів
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {reports.activeMemberships}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Дохід за поточний місяць
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {formatRevenue(reports.revenue)}
          </p>
        </Card>
      </div>

      {/* Bottom row: Top-5 classes | Top-5 clients */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card padding="md" className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Топ-5 занять за популярністю
          </h3>
          <div className="space-y-2">
            {reports.topClasses.length === 0 ? (
              <p className="text-sm text-slate-500">
                Поки немає даних про відвідуваність занять.
              </p>
            ) : (
              reports.topClasses.map((item) => (
                <div
                  key={item.schedule_id}
                  className="rounded-lg border border-slate-100 bg-card px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-slate-900">{item.title}</p>
                    <span className="text-xs font-medium text-slate-600">
                      {item.count} записів
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Тренер: {item.trainer}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-brand-500"
                      style={{
                        width: `${Math.round((item.count / item.maxBookings) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card padding="md" className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Активність клієнтів
          </h3>
          <div className="space-y-2">
            {reports.topClients.length === 0 ? (
              <p className="text-sm text-slate-500">
                Поки немає даних про відвідування.
              </p>
            ) : (
              reports.topClients.map((client) => (
                <div
                  key={client.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-card px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium text-slate-900">
                      {client.full_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {client.visits} відвідувань · Абонемент:{" "}
                      {client.subscription === "активний" ? (
                        <span className="text-green-600">активний</span>
                      ) : (
                        <span className="text-slate-500">прострочений</span>
                      )}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
