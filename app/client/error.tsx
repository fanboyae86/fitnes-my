'use client';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ClientError({ error, reset }: ErrorProps) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="text-lg font-semibold text-slate-900">
        Сталася помилка в особистому кабінеті
      </h1>
      <p className="max-w-md text-sm text-slate-600">
        {error.message || "Спробуйте оновити сторінку або повторити дію пізніше."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-2 rounded-full bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-700"
      >
        Оновити сторінку
      </button>
    </div>
  );
}

