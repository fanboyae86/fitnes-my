'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { Avatar } from "@/components/ui/Avatar";
import { AvatarUpload } from "@/components/ui/AvatarUpload";

interface ClientProfileHeaderProps {
  profile: { full_name: string; avatar_url?: string | null };
  updateClientAvatarAction: (avatarUrl: string) => Promise<void>;
}

export function ClientProfileHeader({
  profile,
  updateClientAvatarAction,
}: ClientProfileHeaderProps) {
  const router = useRouter();
  const [openUpload, setOpenUpload] = useState(false);
  const avatarUrl = profile?.avatar_url ?? null;
  const fullName = profile?.full_name ?? "";

  async function handleUpload(url: string) {
    await updateClientAvatarAction(url);
    setOpenUpload(false);
    router.refresh();
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setOpenUpload(true)}
          className="shrink-0 rounded-full ring-2 ring-orange-200 transition hover:ring-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
          aria-label="Змінити фото профілю"
        >
          <Avatar src={avatarUrl} name={fullName} size="lg" />
        </button>
        <p className="text-sm text-slate-600">
          Привіт, <span className="font-semibold text-slate-900">{fullName}</span>
        </p>
      </div>

      <Modal
        open={openUpload}
        title="Фото профілю"
        onClose={() => setOpenUpload(false)}
        size="sm"
        footer={null}
      >
        <AvatarUpload
          value={avatarUrl}
          onUpload={handleUpload}
        />
      </Modal>
    </>
  );
}
