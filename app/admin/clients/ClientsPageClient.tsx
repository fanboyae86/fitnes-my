'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, UserPlus, Pencil, CreditCard } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeadCell,
  TableRow,
} from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { AvatarUpload } from "@/components/ui/AvatarUpload";
import { Avatar } from "@/components/ui/Avatar";
import { daysLeft, formatDate } from "@/lib/utils";

interface ClientsPageClientProps {
  clients: any[];
  trainers: any[];
  plans: any[];
  createClientAction: (formData: FormData) => Promise<
    | { data: { email: string; password: string } }
    | { error: string }
  >;
  updateClientAction: (clientId: string, formData: FormData) => Promise<
    | { data: boolean; error: null }
    | { data: null; error: string }
  >;
}

export function ClientsPageClient({
  clients,
  trainers,
  plans,
  createClientAction,
  updateClientAction,
}: ClientsPageClientProps) {
  const router = useRouter();
  const [openCreate, setOpenCreate] = useState(false);
  const [editingClient, setEditingClient] = useState<any | null>(null);
  const [editAvatarUrl, setEditAvatarUrl] = useState<string | null>(null);
  const [result, setResult] = useState<{
    data?: { email: string; password: string };
    error?: string;
  } | null>(null);

  async function handleCreate(formData: FormData) {
    const res = await createClientAction(formData);
    setResult(res);
    if ("data" in res) {
      setOpenCreate(false);
      router.refresh();
    }
  }

  async function handleUpdate(clientId: string, formData: FormData) {
    const res = await updateClientAction(clientId, formData);
    if (res.error) {
      setResult({ error: res.error });
    } else {
      setEditingClient(null);
      router.refresh();
    }
  }

  function closeCreateAndClear() {
    setOpenCreate(false);
    setResult(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Клієнти</h2>
          <p className="text-sm text-slate-500">
            Керуйте клієнтами та їх абонементами.
          </p>
        </div>
        <Button
          size="sm"
          leftIcon={<UserPlus className="h-4 w-4" />}
          onClick={() => setOpenCreate(true)}
        >
          Додати клієнта
        </Button>
      </div>

      <Card padding="md" className="space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              placeholder="Пошук за імʼям або телефоном..."
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 shadow-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
          </div>
        </div>

        {clients.length === 0 ? (
          <EmptyState
            title="Поки немає жодного клієнта"
            description="Клієнти з'являться тут після реєстрації в системі."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHeadCell>Клієнт</TableHeadCell>
                <TableHeadCell>Email</TableHeadCell>
                <TableHeadCell>Призначений тренер</TableHeadCell>
                <TableHeadCell>Статус абонементу</TableHeadCell>
                <TableHeadCell>Закінчення</TableHeadCell>
                <TableHeadCell />
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((client: any) => {
                const activeMemberships =
                  client.memberships?.filter((m: any) => m.status === "active") ?? [];
                const current =
                  activeMemberships.length > 0
                    ? activeMemberships.reduce((prev: any, curr: any) =>
                        prev.end_date > curr.end_date ? prev : curr,
                      )
                    : null;
                const status: "active" | "expired" | "frozen" | "none" = current
                  ? (current.status as any)
                  : "none";
                const endDate = current?.end_date;
                const remaining = endDate ? daysLeft(endDate) : null;
                const trainerName =
                  client.assigned_trainer_id
                    ? (trainers.find((t: any) => t.id === client.assigned_trainer_id)?.profile?.full_name ?? "—")
                    : "—";

                return (
                  <TableRow key={client.id}>
                    <TableCell className="text-sm font-medium text-slate-900">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={client.avatar_url}
                          name={client.full_name ?? ""}
                          size="sm"
                        />
                        {client.full_name}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-700">
                      {client.email ?? "—"}
                    </TableCell>
                    <TableCell className="text-sm text-slate-700">
                      {trainerName}
                    </TableCell>
                    <TableCell>
                      {status === "none" ? (
                        <span className="text-sm text-slate-500">Немає</span>
                      ) : (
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
                            : "Прострочений"}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-slate-700">
                      {endDate
                        ? `${formatDate(endDate)}${
                            remaining !== null && remaining >= 0
                              ? ` (${remaining} дн.)`
                              : ""
                          }`
                        : "—"}
                    </TableCell>
                    <TableCell className="w-0 whitespace-nowrap text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          leftIcon={<Pencil className="h-4 w-4" />}
                          onClick={() => {
                            setEditingClient(client);
                            setEditAvatarUrl(null);
                          }}
                        >
                          Редагувати
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          leftIcon={<CreditCard className="h-4 w-4" />}
                          onClick={() => setEditingClient(client)}
                        >
                          Видати абонемент
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Create client modal */}
      <Modal
        open={openCreate}
        title="Новий клієнт"
        onClose={closeCreateAndClear}
        size="md"
        footer={null}
      >
        <form action={handleCreate} className="space-y-3">
          {result?.error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {result.error}
            </p>
          )}
          <Input name="full_name" label="Ім'я та прізвище" required />
          <Input name="email" label="Email" type="email" required />
          <Input name="phone" label="Телефон" />
          <p className="text-xs text-slate-500">
            Пароль буде згенеровано автоматично та показано після створення.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={closeCreateAndClear}>
              Скасувати
            </Button>
            <Button type="submit">Створити</Button>
          </div>
        </form>
      </Modal>

      {/* Edit client modal */}
      <Modal
        open={!!editingClient}
        title="Редагувати клієнта"
        onClose={() => {
          setEditingClient(null);
          setResult(null);
          setEditAvatarUrl(null);
        }}
        size="md"
        footer={null}
      >
        {editingClient && (
          <form
            action={(formData) => handleUpdate(editingClient.id, formData)}
            className="space-y-3"
          >
            {result?.error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {result.error}
              </p>
            )}
            <Input
              name="full_name"
              label="Ім'я та прізвище"
              defaultValue={editingClient.full_name}
              required
            />
            <Input
              name="phone"
              label="Телефон"
              defaultValue={editingClient.phone ?? ""}
            />
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Фото профілю
              </label>
              <AvatarUpload
                value={editAvatarUrl ?? editingClient.avatar_url ?? null}
                onUpload={(url) => setEditAvatarUrl(url)}
              />
              <input
                type="hidden"
                name="avatar_url"
                value={(editAvatarUrl ?? editingClient.avatar_url) ?? ""}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Призначений тренер
              </label>
              <select
                name="assigned_trainer_id"
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                defaultValue={editingClient.assigned_trainer_id ?? "none"}
              >
                <option value="none">Без тренера</option>
                {trainers.map((t: any) => (
                  <option key={t.id} value={t.id}>
                    {t.profile?.full_name ?? t.id}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Активний абонемент
              </label>
              <select
                name="plan_id"
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                defaultValue={
                  (() => {
                    const cur = (editingClient.memberships ?? []).find(
                      (m: any) => m.status === "active",
                    );
                    return cur?.plan_id ?? "";
                  })()
                }
              >
                <option value="">— Без плану —</option>
                {plans.filter((p: any) => p.is_active).map((p: any) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Дата початку абонементу
              </label>
              <input
                type="date"
                name="start_date"
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                defaultValue={
                  (() => {
                    const cur = (editingClient.memberships ?? []).find(
                      (m: any) => m.status === "active",
                    );
                    return cur?.start_date ?? new Date().toISOString().slice(0, 10);
                  })()
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setEditingClient(null);
                  setResult(null);
                }}
              >
                Скасувати
              </Button>
              <Button type="submit">Зберегти</Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Password after create */}
      <Modal
        open={!!result?.data}
        title="Клієнта створено"
        onClose={closeCreateAndClear}
        size="sm"
        footer={null}
      >
        {result?.data && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              Збережіть пароль для входу клієнта. Він більше не буде показаний.
            </p>
            <div className="rounded-lg bg-slate-100 p-3 font-mono text-sm">
              <p className="text-slate-500">Email: {result.data.email}</p>
              <p className="mt-1 font-semibold text-slate-900">
                Пароль: {result.data.password}
              </p>
            </div>
            <div className="flex justify-end">
              <Button onClick={closeCreateAndClear}>Закрити</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
