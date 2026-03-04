'use client';

import { useRef, useState, type ChangeEvent } from "react";
import { Camera } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

interface AvatarUploadProps {
  value?: string | null;
  onUpload: (url: string) => void;
}

export function AvatarUpload({ value, onUpload }: AvatarUploadProps) {
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(value ?? null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Підтримуються лише JPG, PNG та WebP.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Розмір файлу не повинен перевищувати 2MB.");
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `avatar-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${ext}`;

      const { error: uploadError } = await supabase
        .storage
        .from("avatars")
        .upload(path, file);

      if (uploadError) {
        console.error("avatar upload error", uploadError);
        setError("Не вдалося завантажити фото. Спробуйте ще раз.");
        return;
      }

      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      const publicUrl = data.publicUrl;

      setPreviewUrl(publicUrl);
      onUpload(publicUrl);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-slate-400">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Аватар"
              className="h-full w-full object-cover"
            />
          ) : (
            <Camera className="h-5 w-5" />
          )}
        </div>
        <div className="space-y-1 text-xs text-slate-500">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? "Завантаження..." : "Завантажити фото"}
          </Button>
          <p>JPG, PNG або WebP до 2MB.</p>
        </div>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />
      {error && (
        <p className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

