import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  padding?: CardPadding;
}

const paddingClasses: Record<CardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export function Card({
  className,
  hoverable,
  padding = "md",
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "card-fade-in rounded-xl bg-white/80 backdrop-blur-sm shadow-sm",
        paddingClasses[padding],
        hoverable && "transition-shadow hover:shadow-md",
        className,
      )}
      {...props}
    />
  );
}

