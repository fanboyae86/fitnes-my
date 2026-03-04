import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Role } from "@/lib/types";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { Header } from "@/components/layout/Header";

interface ClientLayoutProps {
  children: ReactNode;
}

export default async function ClientLayout({ children }: ClientLayoutProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const role = (user?.user_metadata?.role ?? "client") as Role;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, avatar_url")
    .eq("id", user?.id ?? "")
    .maybeSingle();

  const userInfo = {
    name: profile?.full_name ?? user?.email ?? "Клієнт",
    avatarUrl: profile?.avatar_url ?? null,
    role,
  };

  return (
    <div className="text-slate-900">
      <div className="flex min-h-screen mx-auto max-w-6xl">
        {/* Sidebar — тільки десктоп */}
        <aside className="hidden md:flex w-64">
          <Sidebar role={role} user={userInfo} />
        </aside>

        {/* Основний контент */}
        <div className="flex-1 flex flex-col">
          <Header title="Особистий кабінет" user={userInfo} />
          <main className="flex-1 overflow-y-auto px-4 pt-4 pb-16 md:pb-0 md:px-6">
            {children}
          </main>
        </div>
      </div>

      {/* Нижня навігація — тільки мобільний, fixed */}
      <MobileNav role={role} />
    </div>
  );
}

