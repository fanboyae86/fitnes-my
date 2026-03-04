import { Card } from "@/components/ui/Card";

export default function AdminLoading() {
  return (
    <div className="space-y-4 px-4 py-6">
      <div className="grid gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card
            key={idx}
            padding="md"
            className="animate-pulse space-y-2"
          >
            <div className="h-3 w-24 rounded bg-slate-200" />
            <div className="h-6 w-16 rounded bg-slate-200" />
          </Card>
        ))}
      </div>
      <Card padding="md" className="animate-pulse space-y-3">
        <div className="h-4 w-40 rounded bg-slate-200" />
        <div className="h-32 w-full rounded bg-slate-100" />
      </Card>
    </div>
  );
}

