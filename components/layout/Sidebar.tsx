'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Avatar } from "@/components/ui/Avatar";
import {
  BarChart3,
  CalendarDays,
  Dumbbell,
  FileText,
  Home,
  LayoutDashboard,
  Users,
} from "lucide-react";

type SidebarUser = {
  name: string;
  email?: string | null;
  role: Role;
  avatarUrl?: string | null;
};

export interface SidebarProps {
  role: Role;
  user: SidebarUser;
}

type Item = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};

const adminItems: Item[] = [
  { label: "Панель", href: "/admin", icon: LayoutDashboard },
  { label: "Тренери", href: "/admin/trainers", icon: Dumbbell },
  { label: "Плани", href: "/admin/plans", icon: FileText },
  { label: "Розклад", href: "/admin/schedule", icon: CalendarDays },
  { label: "Клієнти", href: "/admin/clients", icon: Users },
  { label: "Звіти", href: "/admin/reports", icon: BarChart3 },
];

const trainerItems: Item[] = [
  { label: "Мій розклад", href: "/trainer", icon: CalendarDays },
  { label: "Мої клієнти", href: "/trainer/clients", icon: Users },
];

const clientItems: Item[] = [
  { label: "Головна", href: "/client", icon: Home },
  { label: "Розклад", href: "/client/schedule", icon: CalendarDays },
  { label: "Моя історія", href: "/client/history", icon: FileText },
];

function getItems(role: Role): Item[] {
  if (role === "admin") return adminItems;
  if (role === "trainer") return trainerItems;
  return clientItems;
}

export function Sidebar({ role, user }: SidebarProps) {
  const pathname = usePathname();
  const items = getItems(role);

  return (
    <div className="flex h-full min-h-screen flex-col justify-between border-r border-gray-100/50 bg-white/90 backdrop-blur-md px-4 py-5">
      <div>
        <div className="mb-6 flex items-center gap-2 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white">
            FP
          </div>
          <p className="text-sm font-semibold text-slate-900">
            ОФККТ Fitness
          </p>
        </div>

        <nav className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4",
                    active ? "text-brand-600" : "text-slate-400",
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 border-t border-slate-200 pt-4">
        <div className="flex items-center gap-3 px-1">
          <Avatar src={user.avatarUrl} name={user.name} size="md" />
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium text-slate-900">
              {user.name}
            </p>
            {user.email && (
              <p className="truncate text-xs text-slate-500">
                {user.email}
              </p>
            )}
          </div>
        </div>
        <div className="mt-3 px-1">
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}

