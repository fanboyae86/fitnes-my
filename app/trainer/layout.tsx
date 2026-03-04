import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Role } from "@/lib/types";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { Header } from "@/components/layout/Header";

interface TrainerLayoutProps {
  children: ReactNode;
}

export default async function TrainerLayout({ children }: TrainerLayoutProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const role = (user?.user_metadata?.role ?? "trainer") as Role;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, avatar_url")
    .eq("id", user?.id ?? "")
    .maybeSingle();

  const userInfo = {
    name: profile?.full_name ?? user?.email ?? "Тренер",
    avatarUrl: profile?.avatar_url ?? null,
    role,
  };

  return (
    <div className="min-h-screen text-slate-900 relative">
      <div className="mx-auto flex max-w-6xl">
        <aside className="hidden w-64 md:block">
          <Sidebar role={role} user={userInfo} />
        </aside>
        <div className="flex min-h-screen flex-1 flex-col">
          <Header title="Кабінет тренера" user={userInfo} />
          <main className="flex-1 px-4 pb-20 pt-4 md:px-6 md:pb-0">
            {children}
          </main>
        </div>
      </div>
      <MobileNav role={role} />
    </div>
  );
}

