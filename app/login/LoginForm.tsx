'use client';

import { useState } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Mail, Lock } from "lucide-react";
import { login, type LoginFormState } from "./actions";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

const initialState: LoginFormState = {
  error: undefined,
  data: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      fullWidth
      size="md"
      isLoading={pending}
    >
      Увійти
    </Button>
  );
}

export function LoginForm() {
  const [state, formAction] = useActionState(login, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Card
      padding="lg"
      className={cn(
        "card-fade-in w-full max-w-md border border-slate-100 bg-card shadow-xl",
      )}
    >
      <div className="mb-6 space-y-2 text-left">
        <div className="h-1 w-12 rounded-full bg-primary-500" />
        <h1 className="text-2xl font-semibold text-slate-900">
          Ласкаво просимо!
        </h1>
        <p className="text-sm text-slate-500">
          Увійдіть до свого кабінету, щоб почати тренування.
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <Input
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          icon={<Mail className="h-4 w-4" />}
        />

        <div className="flex w-full flex-col gap-1">
          <label
            htmlFor="password"
            className="text-sm font-medium text-slate-700"
          >
            Пароль
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 inline-flex items-center text-slate-400">
              <Lock className="h-4 w-4" />
            </span>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pl-9 pr-20 text-sm shadow-sm outline-none transition-colors focus:border-primary-500 focus:ring-2 focus:ring-primary-100 placeholder:text-slate-400"
              placeholder="Ваш пароль"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-2 inline-flex items-center rounded-full px-2 text-xs font-medium text-slate-500 hover:text-slate-700"
            >
              {showPassword ? "Сховати" : "Показати"}
            </button>
          </div>
        </div>

        {state?.error && (
          <p className="text-sm text-red-600">
            {state.error}
          </p>
        )}

        <SubmitButton />
      </form>

      <p className="mt-6 text-center text-xs text-slate-400">
        ОФККТ Fitness © 2026
      </p>
    </Card>
  );
}

