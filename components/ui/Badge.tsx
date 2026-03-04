import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant =
  | "active"
  | "expired"
  | "frozen"
  | "confirmed"
  | "cancelled"
  | "warning";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  active: "bg-green-100 text-green-700",
  expired: "bg-red-100 text-red-700",
  frozen: "bg-slate-100 text-slate-700",
  confirmed: "bg-brand-100 text-brand-700",
  cancelled: "bg-amber-100 text-amber-800",
  warning: "bg-amber-50 text-amber-700",
};

export function Badge({
  variant,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {children ?? variant}
    </span>
  );
}

