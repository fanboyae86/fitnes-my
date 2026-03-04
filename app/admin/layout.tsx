import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Role } from "@/lib/types";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { Header } from "@/components/layout/Header";

interface AdminLayoutProps {
  children: ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const role = (user?.user_metadata?.role ?? "admin") as Role;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, avatar_url")
    .eq("id", user?.id ?? "")
    .maybeSingle();

  const userInfo = {
    name: "Адміністратор",
    avatarUrl: profile?.avatar_url ?? null,
    email: user?.email ?? null,
    role,
  };

  return (
    <div className="min-h-screen text-slate-900 relative">
      <div className="flex w-full">
        <aside className="hidden w-56 md:block">
          <Sidebar role={role} user={userInfo} />
        </aside>
        <div className="flex min-h-screen flex-1 flex-col">
          <Header title="Панель керування" user={userInfo} />
          <main className="flex-1 px-6 py-6 pb-20 md:pb-8">
            {children}
          </main>
        </div>
      </div>
      <MobileNav role={role} />
    </div>
  );
}

