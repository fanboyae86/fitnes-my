import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Увійти | ОФККТ Fitness",
};

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen bg-surface">
      {/* Left column – hero image (desktop only) */}
      <div className="relative hidden w-3/5 md:block">
        {/* Background image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={HERO_IMAGE}
          alt="Фітнес тренування в залі"
          className="h-full w-full object-cover"
        />
        {/* Gradient overlay bottom */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

        {/* Logo */}
        <div className="absolute left-8 top-6 flex items-center gap-2">
          <span className="text-2xl font-bold text-white">
            ОФККТ Fitness
          </span>
          <span className="h-2 w-2 rounded-full bg-primary-500" />
        </div>

        {/* Headline and benefits */}
        <div className="absolute bottom-10 left-8 right-8 space-y-4">
          <h1 className="max-w-md text-3xl font-semibold text-white md:text-4xl">
            Досягай більшого кожного дня
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-white/90">
            <p>⚡ Онлайн запис на заняття</p>
            <p>📊 Відстеження прогресу</p>
            <p>🏆 Персональний тренер</p>
          </div>
        </div>
      </div>

      {/* Right column – form */}
      <div className="flex w-full flex-col bg-white/70 backdrop-blur-xl md:w-2/5">
        {/* Mobile banner */}
        <div className="relative h-52 w-full overflow-hidden md:hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HERO_IMAGE}
            alt="Фітнес тренування в залі"
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          <div className="absolute left-4 top-4 flex items-center gap-2">
            <span className="text-xl font-bold text-white">
              ОФККТ Fitness
            </span>
            <span className="h-2 w-2 rounded-full bg-primary-500" />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 py-8">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}

