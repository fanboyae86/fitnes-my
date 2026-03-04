'use server';

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Role } from "@/lib/types";

export interface LoginFormState {
  data?: null;
  error?: string;
}

export async function login(
  _prevState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  try {
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    if (!email || !password) {
      return {
        data: null,
        error: "Будь ласка, заповніть email та пароль.",
      };
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      return {
        data: null,
        error: "Некоректний формат email.",
      };
    }

    if (password.length < 3) {
      return {
        data: null,
        error: "Некоректні дані для входу.",
      };
    }

    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      return { data: null, error: "Невірний email або пароль." };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    const role = (profile?.role ?? "client") as Role;

    revalidatePath("/");

    if (role === "admin") {
      redirect("/admin");
    }

    if (role === "trainer") {
      redirect("/trainer");
    }

    redirect("/client");
  } catch (err) {
    // Пропускаємо redirect — це не помилка
    if (err instanceof Error && err.message === "NEXT_REDIRECT") throw err;
    if ((err as { digest?: string })?.digest?.startsWith("NEXT_REDIRECT")) throw err;

    console.error("login error", err);
    return {
      data: null,
      error: "Сталася помилка під час входу. Спробуйте ще раз.",
    };
  }
}

