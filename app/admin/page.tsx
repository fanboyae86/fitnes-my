import { Users, CalendarDays, UserPlus, CreditCard } from "lucide-react";
import type { Metadata } from "next";
import { getStats, getSchedule, getClients } from "./actions";
import { Card } from "@/components/ui/Card";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeadCell,
  TableRow,
} from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { daysLeft } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Адмін-панель | ОФККТ Fitness",
  description: "Панель адміністратора фітнес-центру з основною статистикою.",
};

export default async function AdminDashboardPage() {
  const [stats, weeklySchedule, clients] = await Promise.all([
    getStats(),
    getSchedule(),
    getClients(),
  ]);

  const today = new Date();
  const todayClasses = weeklySchedule.filter((item: any) => {
    const d = new Date(item.starts_at);
    return (
      d.getFullYear() === today.getFullYear() &&
      d.getMonth() === today.getMonth() &&
      d.getDate() === today.getDate()
    );
  });

  const expiringClients = clients
    .flatMap((client: any) => {
      const activeMemberships =
        client.memberships?.filter(
          (m: any) => m.status === "active",
        ) ?? [];
      if (!activeMemberships.length) return [];

      const nearest = activeMemberships.reduce((prev: any, curr: any) =>
        prev.end_date < curr.end_date ? prev : curr,
      );

      const remaining = daysLeft(nearest.end_date);
      if (remaining <= 7 && remaining >= 0) {
        return [
          {
            client,
            membership: nearest,
            daysLeft: remaining,
          },
        ];
      }
      return [];
    })
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Users className="h-5 w-5 text-brand-600" />}
          label="Активні абонементи"
          value={stats.activeMemberships}
        />
        <StatCard
          icon={<CalendarDays className="h-5 w-5 text-emerald-600" />}
          label="Занять сьогодні"
          value={stats.classesToday}
        />
        <StatCard
          icon={<UserPlus className="h-5 w-5 text-sky-600" />}
          label="Нові клієнти цього місяця"
          value={stats.newClients}
        />
        <StatCard
          icon={<CreditCard className="h-5 w-5 text-amber-600" />}
          label="Дохід за місяць"
          value={stats.revenue}
          format="currency"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card padding="md" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Заняття сьогодні
            </h2>
            <span className="text-xs text-slate-500">
              {today.toLocaleDateString("uk-UA")}
            </span>
          </div>

          {todayClasses.length === 0 ? (
            <EmptyState
              title="Сьогодні занять немає"
              description="Заплануйте нові групові або персональні тренування."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHeadCell>Час</TableHeadCell>
                  <TableHeadCell>Назва</TableHeadCell>
                  <TableHeadCell>Тренер</TableHeadCell>
                  <TableHeadCell>Тип</TableHeadCell>
                  <TableHeadCell>Зал</TableHeadCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {todayClasses.map((item: any) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      {new Date(item.starts_at).toLocaleTimeString("uk-UA", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </TableCell>
                    <TableCell>{item.title}</TableCell>
                    <TableCell>
                      {item.trainer?.profile?.full_name ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={item.type === "group" ? "confirmed" : "active"}
                      >
                        {item.type === "group" ? "Групове" : "Персональне"}
                      </Badge>
                    </TableCell>
                    <TableCell>{item.room ?? "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>

        <Card padding="md" className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Абонементи, що закінчуються
          </h2>
          <p className="text-xs text-slate-500">
            Клієнти, у яких абонемент закінчується протягом 7 днів.
          </p>

          {expiringClients.length === 0 ? (
            <EmptyState
              title="Немає абонементів, що скоро закінчуються"
              description="У найближчий тиждень усі абонементи залишаються активними."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHeadCell>Клієнт</TableHeadCell>
                  <TableHeadCell>План</TableHeadCell>
                  <TableHeadCell>Залишилось днів</TableHeadCell>
                  <TableHeadCell>Закінчується</TableHeadCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expiringClients.map(({ client, membership, daysLeft }) => (
                  <TableRow key={membership.id}>
                    <TableCell>{client.full_name}</TableCell>
                    <TableCell>{membership.plan?.name ?? "—"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={daysLeft <= 3 ? "expired" : "warning"}
                      >
                        {daysLeft} дн.
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(membership.end_date).toLocaleDateString(
                        "uk-UA",
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | null | undefined;
  format?: "currency";
}

function StatCard({ icon, label, value, format }: StatCardProps) {
  const display =
    format === "currency"
      ? new Intl.NumberFormat("uk-UA", {
          style: "currency",
          currency: "UAH",
          maximumFractionDigits: 0,
        }).format(value || 0)
      : value ?? 0;

  return (
    <Card padding="md" className="flex items-center justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <p className="mt-2 text-2xl font-semibold text-slate-900">
          {display}
        </p>
      </div>
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
        {icon}
      </div>
    </Card>
  );
}

