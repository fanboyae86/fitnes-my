'use client';

import { useState } from "react";

export interface AvatarProps {
  src?: string | null;
  name: string;
  size?: "sm" | "md" | "lg";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";
}

export function Avatar({ src, name, size = "md" }: AvatarProps) {
  const [imageError, setImageError] = useState(false);
  const sizeClass = {
    sm: "w-8 h-8 text-xs",
    md: "w-9 h-9 text-sm",
    lg: "w-14 h-14 text-lg",
  }[size];

  const initials = getInitials(name);
  const showFallback = !src || imageError;

  if (showFallback) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-orange-500 flex items-center justify-center text-white font-bold flex-shrink-0`}
      >
        {initials}
      </div>
    );
  }

  return (
    <div className={`${sizeClass} rounded-full overflow-hidden flex-shrink-0`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={name}
        className="w-full h-full object-cover"
        onError={() => setImageError(true)}
      />
    </div>
  );
}
