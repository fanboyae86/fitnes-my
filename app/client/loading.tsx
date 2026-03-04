import { Card } from "@/components/ui/Card";

export default function ClientLoading() {
  return (
    <div className="space-y-4 px-4 py-6">
      <Card padding="md" className="animate-pulse space-y-3">
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="h-3 w-24 rounded bg-slate-200" />
        <div className="h-2 w-full rounded bg-emerald-100" />
      </Card>
      <Card padding="md" className="animate-pulse space-y-2">
        <div className="h-4 w-40 rounded bg-slate-200" />
        <div className="h-3 w-full rounded bg-slate-100" />
      </Card>
    </div>
  );
}

