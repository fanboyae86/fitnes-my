'use client';

import { useEffect } from "react";
import { cn } from "@/lib/utils";

export interface ToastProps {
  message: string;
  type?: "success" | "error";
  onClose?: () => void;
}

export function Toast({ message, type = "success", onClose }: ToastProps) {
  useEffect(() => {
    if (!onClose) return;
    const id = window.setTimeout(() => onClose(), 3000);
    return () => window.clearTimeout(id);
  }, [onClose]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
      <div
        className={cn(
          "pointer-events-auto flex max-w-md items-center gap-2 rounded-full px-4 py-2 text-sm shadow-lg",
          type === "success"
            ? "bg-emerald-600 text-white"
            : "bg-red-600 text-white",
        )}
      >
        <span>{message}</span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="ml-auto text-xs opacity-80"
          >
            Закрити
          </button>
        )}
      </div>
    </div>
  );
}

