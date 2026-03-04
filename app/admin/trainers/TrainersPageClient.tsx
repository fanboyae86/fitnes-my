'use client';

import { useState } from "react";
import { Dumbbell, Pencil, Trash2, UserPlus } from "lucide-react";
import type {
  TrainerInput,
  TrainerUpdateInput,
} from "../actions";
import { Modal } from "@/components/ui/Modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeadCell,
  TableRow,
} from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { AvatarUpload } from "@/components/ui/AvatarUpload";
import { Avatar } from "@/components/ui/Avatar";

interface TrainersPageClientProps {
  trainers: any[];
  createTrainerAction: (formData: FormData) => void;
  updateTrainerAction: (id: string, formData: FormData) => void;
  deleteTrainerAction: (id: string) => void;
}

export function TrainersPageClient({
  trainers,
  createTrainerAction,
  updateTrainerAction,
  deleteTrainerAction,
}: TrainersPageClientProps) {
  const [openCreate, setOpenCreate] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<any | null>(null);
  const [deletingTrainer, setDeletingTrainer] = useState<any | null>(null);
  const [newAvatarUrl, setNewAvatarUrl] = useState<string | null>(null);
  const [editAvatarUrl, setEditAvatarUrl] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Тренери
          </h2>
          <p className="text-sm text-slate-500">
            Керуйте тренерським складом фітнес-центру.
          </p>
        </div>
        <Button
          size="sm"
          leftIcon={<UserPlus className="h-4 w-4" />}
          onClick={() => setOpenCreate(true)}
        >
          Додати тренера
        </Button>
      </div>

      {trainers.length === 0 ? (
        <EmptyState
          icon={<Dumbbell className="h-6 w-6" />}
          title="Поки немає жодного тренера"
          description="Створіть першого тренера, щоб призначати заняття."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeadCell>Тренер</TableHeadCell>
              <TableHeadCell>Спеціалізація</TableHeadCell>
              <TableHeadCell>Досвід</TableHeadCell>
              <TableHeadCell>Рейтинг</TableHeadCell>
              <TableHeadCell />
            </TableRow>
          </TableHeader>
          <TableBody>
            {trainers.map((trainer) => (
              <TableRow key={trainer.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={trainer.profile?.avatar_url}
                      name={trainer.profile?.full_name ?? "—"}
                      size="sm"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {trainer.profile?.full_name ?? "—"}
                      </p>
                      {trainer.profile?.phone && (
                        <p className="text-xs text-slate-500">
                          {trainer.profile.phone}
                        </p>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-slate-700">
                  {trainer.specialization}
                </TableCell>
                <TableCell className="text-sm text-slate-700">
                  {trainer.experience_years ?? 0} років
                </TableCell>
                <TableCell className="text-sm text-slate-700">
                  <Badge variant="confirmed">
                    {trainer.rating ? trainer.rating.toFixed(1) : "—"}
                  </Badge>
                </TableCell>
                <TableCell className="w-0 whitespace-nowrap text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingTrainer(trainer)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => setDeletingTrainer(trainer)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* Create trainer modal */}
      <Modal
        open={openCreate}
        title="Новий тренер"
        onClose={() => {
          setOpenCreate(false);
          setNewAvatarUrl(null);
        }}
        size="md"
        footer={null}
      >
        <form
          action={(formData) => {
            createTrainerAction(formData);
            setOpenCreate(false);
          }}
          className="space-y-3"
        >
          <Input name="full_name" label="Імʼя та прізвище" required />
          <Input name="email" label="Email" type="email" required />
          <Input name="password" label="Пароль" type="password" required />
          <Input name="phone" label="Телефон" />
          <AvatarUpload onUpload={(url) => setNewAvatarUrl(url)} />
          <input type="hidden" name="avatar_url" value={newAvatarUrl ?? ""} />
          <Input name="specialization" label="Спеціалізація" required />
          <Input
            name="experience_years"
            label="Досвід (років)"
            type="number"
            min={0}
          />
          <Input
            name="bio"
            label="Біографія"
            placeholder="Короткий опис досвіду"
          />
          <div className="flex justify-end gap-2 pt-2">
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
        </form>
      </Modal>

      {/* Edit trainer modal */}
      <Modal
        open={!!editingTrainer}
        title="Редагувати тренера"
        onClose={() => {
          setEditingTrainer(null);
          setEditAvatarUrl(null);
        }}
        size="md"
        footer={null}
      >
        {editingTrainer && (
          <form
            action={(formData) => {
              updateTrainerAction(editingTrainer.id, formData);
              setEditingTrainer(null);
            }}
            className="space-y-3"
          >
            <Input
              name="full_name"
              label="Імʼя та прізвище"
              defaultValue={editingTrainer.profile?.full_name ?? ""}
              required
            />
            <Input
              name="phone"
              label="Телефон"
              defaultValue={editingTrainer.profile?.phone ?? ""}
            />
            <AvatarUpload
              value={editAvatarUrl ?? editingTrainer.profile?.avatar_url ?? null}
              onUpload={(url) => setEditAvatarUrl(url)}
            />
            <input
              type="hidden"
              name="avatar_url"
              value={(editAvatarUrl ?? editingTrainer.profile?.avatar_url) ?? ""}
            />
            <Input
              name="specialization"
              label="Спеціалізація"
              defaultValue={editingTrainer.specialization ?? ""}
              required
            />
            <Input
              name="experience_years"
              label="Досвід (років)"
              type="number"
              min={0}
              defaultValue={editingTrainer.experience_years ?? 0}
            />
            <Input
              name="bio"
              label="Біографія"
              defaultValue={editingTrainer.bio ?? ""}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setEditingTrainer(null);
                  setEditAvatarUrl(null);
                }}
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

      {/* Delete confirmation modal */}
      <Modal
        open={!!deletingTrainer}
        title="Видалити тренера?"
        onClose={() => setDeletingTrainer(null)}
        size="sm"
        footer={null}
      >
        {deletingTrainer && (
          <form
            action={() => {
              deleteTrainerAction(deletingTrainer.id);
              setDeletingTrainer(null);
            }}
            className="space-y-4"
          >
            <p className="text-sm text-slate-600">
              Ви дійсно хочете видалити тренера{" "}
              <span className="font-semibold">
                {deletingTrainer.profile?.full_name}
              </span>
              ? Цю дію не можна буде скасувати.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDeletingTrainer(null)}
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

