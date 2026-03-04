'use client';

import { useState } from "react";
import { CreditCard, Pencil, Plus, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatPrice } from "@/lib/utils";

interface PlansPageClientProps {
  plans: any[];
  createPlanAction: (formData: FormData) => void;
  updatePlanAction: (id: string, formData: FormData) => void;
  deletePlanAction: (id: string) => void;
}

export function PlansPageClient({
  plans,
  createPlanAction,
  updatePlanAction,
  deletePlanAction,
}: PlansPageClientProps) {
  const [openCreate, setOpenCreate] = useState(false);
  const [editingPlan, setEditingPlan] = useState<any | null>(null);
  const [deletingPlan, setDeletingPlan] = useState<any | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Тарифні плани
          </h2>
          <p className="text-sm text-slate-500">
            Налаштуйте абонементи для клієнтів клубу.
          </p>
        </div>
        <Button
          size="sm"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => setOpenCreate(true)}
        >
          Новий план
        </Button>
      </div>

      {plans.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-6 w-6" />}
          title="Поки немає жодного тарифу"
          description="Створіть перший тарифний план, щоб видавати абонементи."
          action={
            <Button size="sm" onClick={() => setOpenCreate(true)}>
              Створити план
            </Button>
          }
        />
      ) : (
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              padding="lg"
              hoverable
              className="flex w-full min-h-[220px] flex-col"
            >
              <div className="flex flex-1 flex-col space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-900">
                    {plan.name}
                  </h3>
                  <Badge variant={plan.is_active ? "active" : "frozen"}>
                    {plan.is_active ? "Активний" : "Неактивний"}
                  </Badge>
                </div>
                <p className="text-2xl font-semibold text-slate-900">
                  {formatPrice(Number(plan.price) || 0)}
                </p>
                <p className="text-sm text-slate-500">
                  {plan.duration_days} днів
                  {plan.visits_limit
                    ? ` · до ${plan.visits_limit} візитів`
                    : " · безліміт"}
                </p>
                {plan.description && (
                  <p className="text-sm text-slate-600">
                    {plan.description}
                  </p>
                )}
              </div>
              <div className="mt-auto flex items-center justify-end gap-2 pt-4">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  leftIcon={<Pencil className="h-4 w-4" />}
                  onClick={() => setEditingPlan(plan)}
                >
                  Редагувати
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  leftIcon={<Trash2 className="h-4 w-4" />}
                  onClick={() => setDeletingPlan(plan)}
                >
                  Видалити
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create plan modal */}
      <Modal
        open={openCreate}
        title="Новий тарифний план"
        onClose={() => setOpenCreate(false)}
        footer={null}
      >
        <form
          action={(formData) => {
            createPlanAction(formData);
            setOpenCreate(false);
          }}
          className="space-y-3"
        >
          <Input name="name" label="Назва" required />
          <Input
            name="price"
            label="Ціна (грн)"
            type="number"
            min={0}
            required
          />
          <Input
            name="duration_days"
            label="Тривалість (днів)"
            type="number"
            min={1}
            required
          />
          <Input
            name="visits_limit"
            label="Ліміт відвідувань (необовʼязково)"
            type="number"
            min={0}
          />
          <Input
            name="description"
            label="Опис"
            placeholder="Короткий опис переваг плану"
          />
          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                name="is_active"
                type="checkbox"
                defaultChecked
                className="h-4 w-4 rounded border-slate-300 text-brand-600"
              />
              Активний
            </label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpenCreate(false)}
              >
                Скасувати
              </Button>
              <Button type="submit">
                Створити
              </Button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Edit plan modal */}
      <Modal
        open={!!editingPlan}
        title="Редагувати план"
        onClose={() => setEditingPlan(null)}
        footer={null}
      >
        {editingPlan && (
          <form
            action={(formData) => {
              updatePlanAction(editingPlan.id, formData);
              setEditingPlan(null);
            }}
            className="space-y-3"
          >
            <Input
              name="name"
              label="Назва"
              defaultValue={editingPlan.name}
              required
            />
            <Input
              name="price"
              label="Ціна (грн)"
              type="number"
              min={0}
              defaultValue={editingPlan.price}
              required
            />
            <Input
              name="duration_days"
              label="Тривалість (днів)"
              type="number"
              min={1}
              defaultValue={editingPlan.duration_days}
              required
            />
            <Input
              name="visits_limit"
              label="Ліміт відвідувань"
              type="number"
              min={0}
              defaultValue={editingPlan.visits_limit ?? ""}
            />
            <Input
              name="description"
              label="Опис"
              defaultValue={editingPlan.description ?? ""}
            />
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                name="is_active"
                type="checkbox"
                defaultChecked={editingPlan.is_active}
                className="h-4 w-4 rounded border-slate-300 text-brand-600"
              />
              Активний
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditingPlan(null)}
              >
                Скасувати
              </Button>
              <Button type="submit">
                Зберегти
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete plan modal */}
      <Modal
        open={!!deletingPlan}
        title="Видалити план?"
        onClose={() => setDeletingPlan(null)}
        size="sm"
        footer={null}
      >
        {deletingPlan && (
          <form
            action={() => {
              deletePlanAction(deletingPlan.id);
              setDeletingPlan(null);
            }}
            className="space-y-4"
          >
            <p className="text-sm text-slate-600">
              Ви дійсно хочете видалити тарифний план{" "}
              <span className="font-semibold">
                {deletingPlan.name}
              </span>
              ?
            </p>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDeletingPlan(null)}
              >
                Скасувати
              </Button>
              <Button type="submit" variant="danger">
                Видалити
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

