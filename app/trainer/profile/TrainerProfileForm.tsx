'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { Avatar } from "@/components/ui/Avatar";
import { AvatarUpload } from "@/components/ui/AvatarUpload";
import { Button } from "@/components/ui/Button";

interface TrainerProfileFormProps {
  profile: { full_name: string; avatar_url?: string | null };
  updateTrainerAvatarAction: (avatarUrl: string) => Promise<void>;
}

export function TrainerProfileForm({
  profile,
  updateTrainerAvatarAction,
}: TrainerProfileFormProps) {
  const router = useRouter();
  const [openUpload, setOpenUpload] = useState(false);

  async function handleUpload(url: string) {
    await updateTrainerAvatarAction(url);
    setOpenUpload(false);
    router.refresh();
  }

  return (
    <>
      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={() => setOpenUpload(true)}
          className="shrink-0 rounded-full ring-2 ring-orange-200 transition hover:ring-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
          aria-label="Змінити фото"
        >
          <Avatar
            src={profile.avatar_url}
            name={profile.full_name}
            size="lg"
          />
        </button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-2 text-orange-600"
          onClick={() => setOpenUpload(true)}
        >
          Змінити фото
        </Button>
      </div>

      <Modal
        open={openUpload}
        title="Фото профілю"
        onClose={() => setOpenUpload(false)}
        size="sm"
        footer={null}
      >
        <AvatarUpload
          value={profile.avatar_url}
          onUpload={handleUpload}
        />
      </Modal>
    </>
  );
}
