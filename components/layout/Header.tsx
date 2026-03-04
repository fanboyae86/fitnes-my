import type { Role } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";

export interface HeaderUser {
  name: string;
  avatarUrl?: string | null;
  role: Role;
}

export interface HeaderProps {
  title: string;
  user: HeaderUser;
}

export function Header({ title, user }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-gray-100/50 bg-white/80 backdrop-blur-md">
      <div className="flex w-full items-center justify-between px-4 py-3 md:px-6">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-semibold text-white md:hidden">
            FP
          </div>
          <div>
            <h1 className="text-base font-semibold text-slate-900 md:text-lg">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Avatar src={user.avatarUrl} name={user.name} size="sm" />
          <div className="hidden text-right text-sm md:block">
            <p className="max-w-[140px] truncate font-medium text-slate-900">
              {user.name}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

