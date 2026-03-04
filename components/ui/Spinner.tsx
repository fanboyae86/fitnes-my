import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type SpinnerProps = HTMLAttributes<HTMLDivElement>;

export function Spinner({ className, ...props }: SpinnerProps) {
  return (
    <div
      className={cn(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-brand-500 border-t-transparent",
        className,
      )}
      aria-label="Завантаження"
      {...props}
    />
  );
}

