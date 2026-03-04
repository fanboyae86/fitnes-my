import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <div>
        <p className="text-sm font-medium text-brand-600">
          404
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          Сторінку не знайдено
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Можливо, сторінка була переміщена або ви ввели неправильну адресу.
        </p>
      </div>
      <Link href="/login">
        <Button size="md">
          Повернутися до входу
        </Button>
      </Link>
    </div>
  );
}

