'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  CalendarDays,
  Home,
  LayoutDashboard,
  Users,
  User,
  Clock,
} from "lucide-react";

type Item = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};

const adminItems: Item[] = [
  { label: "Панель", href: "/admin", icon: LayoutDashboard },
  { label: "Розклад", href: "/admin/schedule", icon: CalendarDays },
  { label: "Клієнти", href: "/admin/clients", icon: Users },
  { label: "Звіти", href: "/admin/reports", icon: BarChart3 },
];

const trainerItems: Item[] = [
  { label: "Розклад", href: "/trainer", icon: CalendarDays },
  { label: "Клієнти", href: "/trainer/clients", icon: Users },
  { label: "Профіль", href: "/trainer/profile", icon: User },
];

const clientItems: Item[] = [
  { label: "Головна", href: "/client", icon: Home },
  { label: "Розклад", href: "/client/schedule", icon: CalendarDays },
  { label: "Історія", href: "/client/history", icon: Clock },
  { label: "Профіль", href: "/client/profile", icon: User },
];

function getItems(role: Role): Item[] {
  if (role === "admin") return adminItems;
  if (role === "trainer") return trainerItems;
  return clientItems;
}

export function MobileNav({ role }: { role: Role }) {
  const pathname = usePathname();
  const items = getItems(role);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[100] bg-white border-t border-gray-200 md:hidden pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around px-2 py-2 max-w-lg mx-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-medium transition",
                active ? "text-orange-500" : "text-gray-400",
              )}
            >
              <Icon
                className={cn(
                  "w-5 h-5",
                  active ? "text-orange-500" : "text-gray-400",
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

