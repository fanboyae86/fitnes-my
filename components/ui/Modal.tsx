'use client';

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ModalProps {
  open: boolean;
  title?: string;
  children?: ReactNode;
  footer?: ReactNode;
  onClose?: () => void;
  size?: "sm" | "md" | "lg";
}

const sizeClasses: Record<NonNullable<ModalProps["size"]>, string> = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
};

export function Modal({
  open,
  title,
  children,
  footer,
  onClose,
  size = "md",
}: ModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 px-4"
      aria-modal="true"
      role="dialog"
    >
      <div
        className={cn(
          "w-full rounded-2xl bg-white shadow-xl transition-all",
          sizeClasses[size],
        )}
      >
        {title && (
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              {title}
            </h2>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Закрити"
              >
                ×
              </button>
            )}
          </div>
        )}
        {children && (
          <div className="px-6 py-4">
            {children}
          </div>
        )}
        {footer && (
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

