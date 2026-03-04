'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface ClientPhoneFormProps {
  initialPhone: string | null | undefined;
  updateClientProfileAction: (input: { phone?: string }) => Promise<void>;
}

export function ClientPhoneForm({
  initialPhone,
  updateClientProfileAction,
}: ClientPhoneFormProps) {
  const router = useRouter();
  const [phone, setPhone] = useState(initialPhone ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await updateClientProfileAction({ phone: phone.trim() || undefined });
    setSaving(false);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <Input
        label="Телефон"
        name="phone"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="+38..."
      />
      <Button type="submit" size="sm" disabled={saving}>
        {saving ? "Збереження..." : "Зберегти зміни"}
      </Button>
    </form>
  );
}
